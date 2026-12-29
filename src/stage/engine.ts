import * as THREE from "three";
import { COLORS, getShape, type Shape, type ShapeName } from "./shapes";

// Um único corpo de pontos, fixo na tela. Cada seção com data-stage="forma"
// pede uma forma; a transição acompanha a borda da seção que está entrando.

THREE.ColorManagement.enabled = false;

type Pose = { x: number; y: number; r: number; rx: number; ry: number; rz: number; alpha: number; wave: number; spin: number };
// x, y: centro na tela (0..1) | r: raio em fração do menor lado útil

const base = { rx: 0, ry: 0, rz: 0, alpha: 1, wave: 0, spin: 0 };
const WIDE: Record<string, Pose> = {
  mar: { ...base, x: 0.5, y: 1.05, r: 0.72, rx: 0.17, alpha: 0.6, wave: 1 },
  maca: { ...base, x: 0.27, y: 0.56, r: 0.4, rx: 0.42, rz: -0.12, ry: 0.4 },
  rosto: { ...base, x: 0.73, y: 0.56, r: 0.5, ry: -0.42, rx: 0.06 },
  labirinto: { ...base, x: 0.275, y: 0.475, r: 0.36, rx: 0.98, ry: 0.42 },
  rede: { ...base, x: 0.735, y: 0.56, r: 0.38, rx: 0.2, ry: -0.5 },
  alfaia: { ...base, x: 0.265, y: 0.56, r: 0.38, rx: 0.42, rz: 0.12, ry: 0.4 },
  nada: { ...base, x: 0.5, y: 0.5, r: 0.5, alpha: 0 },
  "bola:contato": { ...base, x: 0.665, y: 0.8, r: 0.16, rx: 0.35, rz: -0.25, spin: 0.22 },
};
const TALL: Record<string, Pose> = {
  mar: { ...base, x: 0.5, y: 1.0, r: 0.9, rx: 0.2, alpha: 0, wave: 1 },
  maca: { ...base, x: 0.5, y: 0.3, r: 0.37, rx: 0.42, rz: -0.12, ry: 0.4 },
  rosto: { ...base, x: 0.5, y: 0.305, r: 0.42, ry: -0.42, rx: 0.04 },
  labirinto: { ...base, x: 0.5, y: 0.29, r: 0.36, rx: 0.98, ry: 0.5 },
  rede: { ...base, x: 0.5, y: 0.305, r: 0.36, rx: 0.2, ry: -0.5 },
  alfaia: { ...base, x: 0.5, y: 0.29, r: 0.36, rx: 0.42, rz: 0.12, ry: 0.4 },
  nada: { ...base, x: 0.5, y: 0.5, r: 0.5, alpha: 0 },
  "bola:contato": { ...base, x: 0.27, y: 0.8, r: 0.19, rx: 0.35, rz: -0.25, spin: 0.22 },
};

const vert = /* glsl */ `
attribute vec3 pA; attribute vec3 pB;
attribute vec4 nA; attribute vec4 nB;
attribute vec4 cA; attribute vec4 cB;
attribute float aR;
uniform mat4 uA; uniform mat4 uB;
uniform float uMix, uTime, uSize, uWaveA, uWaveB, uAlphaA, uAlphaB, uAspect, uPush, uIntro, uBurst, uMotion;
uniform vec2 uPointer;
uniform vec3 uLight;
varying vec4 vC;

float sea(vec3 p){
  return (sin(p.x*2.1 + uTime*.7) + sin(p.x*3.7 - p.z*3. + uTime*.9)*.6 + sin(p.z*5. + uTime*1.1)*.5) * .06;
}
void main(){
  float m = smoothstep(0., 1., clamp(uMix*1.45 - aR*.45, 0., 1.));
  vec3 a = pA; vec3 b = pB;
  float hA = sea(a)*uWaveA; float hB = sea(b)*uWaveB;
  a.y += hA; b.y += hB;
  vec3 wa = (uA*vec4(a,1.)).xyz;
  vec3 wb = (uB*vec4(b,1.)).xyz;
  vec3 w = mix(wa, wb, m);
  float mid = sin(m*3.14159);
  vec3 drift = vec3(sin(aR*91.+uTime*.6), cos(aR*57.+uTime*.5), sin(aR*133.));
  w += drift * mid * .16 * uMotion;
  w += drift * uBurst * .35;
  w += drift * (1.-uIntro) * (1.5 + aR*2.);

  vec3 na = normalize(mat3(uA)*nA.xyz);
  vec3 nb = normalize(mat3(uB)*nB.xyz);
  vec3 n = normalize(mix(na, nb, m) + 1e-4);
  float solid = mix(nA.w, nB.w, m) * (1.-mid) * uIntro;

  vec4 mv = viewMatrix*vec4(w,1.);
  vec3 view = normalize(cameraPosition - w);
  float facing = dot(n, view);
  float vis = mix(1., smoothstep(-.02, .22, facing), smoothstep(0., .5, solid));
  float lit = max(dot(n, normalize(uLight - w)), 0.);
  float shade = mix(.72, .22 + 1.05*lit*lit, solid);
  shade += (hA + hB) * 5.;

  float f = mix(cA.w, cB.w, step(.5, m));
  float pulse = f > 0. ? smoothstep(.93, 1., 1. - abs(fract(uTime*.13) - f)) : 0.;

  vec4 clip = projectionMatrix*mv;
  vec2 d = (clip.xy/clip.w - uPointer) * vec2(uAspect, 1.);
  float push = exp(-dot(d,d)*34.) * uPush;
  clip.xy += normalize(d+1e-4) * push * .075 * clip.w * vec2(1./uAspect, 1.);

  gl_Position = clip;
  gl_PointSize = uSize * (.42 + shade*.95 + pulse*1.7 + push*.5) * mix(.55, 1., vis);
  vC = vec4(mix(cA.rgb, cB.rgb, m), vis * mix(uAlphaA, uAlphaB, m) * clamp(uIntro*1.6-aR*.6,0.,1.));
}`;

const frag = /* glsl */ `
varying vec4 vC;
void main(){
  float d = length(gl_PointCoord - .5);
  float a = (1. - smoothstep(.40, .5, d)) * vC.a;
  if (a < .01) discard;
  gl_FragColor = vec4(vC.rgb, a);
}`;

type Section = { el: HTMLElement; demo: boolean; key: string; shape: ShapeName; top: number };

export class StageEngine {
  private renderer: THREE.WebGLRenderer;
  private scene = new THREE.Scene();
  private camera = new THREE.PerspectiveCamera(24, 1, 0.1, 100);
  private geo = new THREE.BufferGeometry();
  private mat: THREE.ShaderMaterial;
  private cover: THREE.Mesh<THREE.SphereGeometry, THREE.ShaderMaterial>;
  private sections: Section[] = [];
  private labels: { el: HTMLElement; shape: ShapeName; key: string }[] = [];
  private pair = "";
  private N: number;
  private w = 1;
  private h = 1;
  private raf = 0;
  private last = 0;
  private time = 0;
  private spin = 0;
  private spinV = 0;
  private burst = 0;
  private intro: number;
  private ptr = new THREE.Vector2(9, 9);
  private ptrT = new THREE.Vector2(9, 9);
  private pushV = 0;
  private lightT = new THREE.Vector3(-2, 2.4, 4);
  private ro: ResizeObserver;
  private mA = new THREE.Matrix4();
  private mB = new THREE.Matrix4();
  private v = new THREE.Vector3();

  constructor(canvas: HTMLCanvasElement, private still: boolean) {
    this.renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: false, powerPreference: "high-performance" });
    this.renderer.outputColorSpace = THREE.LinearSRGBColorSpace;
    this.N = Math.min(innerWidth, innerHeight) < 700 ? 9000 : 17000;
    this.intro = still ? 1 : 0;

    const seeds = new Float32Array(this.N);
    for (let i = 0; i < this.N; i++) seeds[i] = (i * 0.61803398875) % 1;
    this.geo.setAttribute("aR", new THREE.BufferAttribute(seeds, 1));
    this.geo.setAttribute("position", new THREE.BufferAttribute(new Float32Array(this.N * 3), 3));

    this.mat = new THREE.ShaderMaterial({
      vertexShader: vert,
      fragmentShader: frag,
      transparent: true,
      depthTest: false,
      depthWrite: false,
      uniforms: {
        uA: { value: this.mA }, uB: { value: this.mB },
        uMix: { value: 0 }, uTime: { value: 0 }, uSize: { value: 4 },
        uWaveA: { value: 0 }, uWaveB: { value: 0 }, uAlphaA: { value: 1 }, uAlphaB: { value: 1 },
        uAspect: { value: 1 }, uPush: { value: 0 }, uIntro: { value: 0 }, uBurst: { value: 0 }, uMotion: { value: still ? 0 : 1 },
        uPointer: { value: this.ptr }, uLight: { value: new THREE.Vector3(-2, 2.4, 4) },
      },
    });
    const points = new THREE.Points(this.geo, this.mat);
    points.frustumCulled = false;
    points.renderOrder = 1;

    // Esfera lisa na cor do fundo: esconde o que estiver atrás da bola
    this.cover = new THREE.Mesh(
      new THREE.SphereGeometry(0.992, 48, 32),
      new THREE.ShaderMaterial({
        uniforms: { c: { value: new THREE.Color(COLORS.noite) } },
        vertexShader: "void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}",
        fragmentShader: "uniform vec3 c;void main(){gl_FragColor=vec4(c,1.);}",
      }),
    );
    this.scene.add(this.cover, points);

    this.ro = new ResizeObserver(() => this.measure());
    this.ro.observe(document.body);
    addEventListener("resize", this.measure);
    addEventListener("pointermove", this.onMove, { passive: true });
    addEventListener("pointerdown", this.onDown, { passive: true });
    document.addEventListener("pointerleave", this.onLeave);
    this.measure();
    document.fonts?.ready.then(this.measure);
    this.raf = requestAnimationFrame(this.tick);
  }

  measure = () => {
    this.w = document.documentElement.clientWidth;
    this.h = innerHeight;
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75));
    this.renderer.setSize(this.w, this.h, false);
    this.camera.aspect = this.w / this.h;
    this.camera.position.z = 10;
    this.camera.updateProjectionMatrix();
    this.mat.uniforms.uAspect.value = this.w / this.h;
    this.sections = [...document.querySelectorAll<HTMLElement>("[data-stage]")].map((el) => {
      const key = el.dataset.stage!;
      return { el, demo: !!el.querySelector(".scene-demo"), key, shape: key.split(":")[0] as ShapeName, top: el.getBoundingClientRect().top + scrollY };
    });
    this.labels = [...document.querySelectorAll<HTMLElement>("[data-anchor]")].map((el) => {
      const [shape, key] = el.dataset.anchor!.split(":");
      return { el, shape: shape as ShapeName, key };
    });
  };

  private get tall() {
    return this.w < 900;
  }

  private pose(key: string): Pose {
    return (this.tall ? TALL : WIDE)[key];
  }

  /** px por unidade do mundo em z = 0 */
  private get ppu() {
    return this.h / (2 * 10 * Math.tan((24 * Math.PI) / 360));
  }

  private radius(p: Pose) {
    return p.r * (this.tall ? Math.min(this.w, this.h * 0.52) : Math.min(this.h, this.w * 0.53));
  }

  /** Em telas estreitas a forma rola junto com a seção, para não cobrir o texto */
  private centerY(sec: Section) {
    return this.pose(sec.key).y * this.h + (this.tall ? sec.top - scrollY : 0);
  }

  private matrix(out: THREE.Matrix4, sec: Section) {
    const p = this.pose(sec.key);
    const k = this.ppu;
    const wob = this.still ? 0 : Math.sin(this.time * 0.35) * 0.16;
    const ry = p.ry + (p.spin ? this.spin : p.wave ? 0 : wob);
    const tilt = this.still || p.wave ? 0 : (this.ptr.y > 2 ? 0 : -this.ptr.y * 0.1);
    const s = this.radius(p) / k;
    out.compose(
      this.v.set(((p.x - 0.5) * this.w) / k, (0.5 * this.h - this.centerY(sec)) / k, 0),
      new THREE.Quaternion().setFromEuler(new THREE.Euler(p.rx + tilt, ry, p.rz, "ZXY")),
      new THREE.Vector3(s, s, s),
    );
  }

  private load(a: Shape, b: Shape) {
    const set = (n: string, arr: Float32Array, size: number) => {
      const cur = this.geo.getAttribute(n) as THREE.BufferAttribute | undefined;
      if (cur) {
        (cur.array as Float32Array).set(arr);
        cur.needsUpdate = true;
      } else {
        this.geo.setAttribute(n, new THREE.BufferAttribute(arr.slice(), size).setUsage(THREE.DynamicDrawUsage));
      }
    };
    set("pA", a.p, 3); set("nA", a.n, 4); set("cA", a.c, 4);
    set("pB", b.p, 3); set("nB", b.n, 4); set("cB", b.c, 4);
  }

  private onMove = (e: PointerEvent) => {
    if (e.pointerType === "touch") return;
    this.ptrT.set((e.clientX / this.w) * 2 - 1, 1 - (e.clientY / this.h) * 2);
    if (this.ptr.x > 2) this.ptr.copy(this.ptrT);
    this.lightT.set((this.ptrT.x * this.w) / this.ppu / 2, (this.ptrT.y * this.h) / this.ppu / 2 + 0.6, 2.6);
  };
  private onLeave = () => this.lightT.set(-2, 2.4, 4);
  private onDown = (e: PointerEvent) => {
    if ((e.target as Element).closest("a,button")) return;
    const cur = this.current();
    const sec = cur.mix > 0.5 ? cur.b : cur.a;
    const key = sec.key;
    if (!key.startsWith("bola")) return;
    const p = this.pose(key);
    if (Math.hypot(e.clientX - p.x * this.w, e.clientY - this.centerY(sec)) > this.radius(p)) return;
    this.spinV = 9;
    this.burst = this.still ? 0 : 1;
  };

  /** No desktop, a forma some enquanto o vídeo da cena sobe por cima dela (mesmo trecho de scroll de Scenes.tsx) */
  private fade(sec: Section) {
    if (!sec.demo || !matchMedia("(min-width: 900px)").matches) return 1;
    if (this.still) return 0;
    const t = Math.max(0, Math.min(1, ((scrollY - sec.top) / this.h - 0.27) / 0.33));
    return 1 - t * t * (3 - 2 * t);
  }

  private current() {
    const y = scrollY;
    const s = this.sections;
    let i = 0;
    while (i < s.length - 1 && s[i + 1].top - y < this.h) i++;
    // i é a última seção visível; enquanto a borda dela sobe, misturamos com a anterior
    const cur = s[i];
    const enter = i === 0 ? 1 : 1 - (cur.top - y) / this.h;
    if (enter >= 1) return { a: cur, b: s[Math.min(i + 1, s.length - 1)], mix: 0 };
    return { a: s[i - 1], b: cur, mix: Math.max(0, Math.min(1, (enter - 0.12) / 0.76)) };
  }

  private tick = (now: number) => {
    this.raf = requestAnimationFrame(this.tick);
    if (document.hidden || !this.sections.length) return;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    if (!this.still) this.time += dt;
    this.spinV *= Math.exp(-dt * 1.1);
    this.burst *= Math.exp(-dt * 3.2);
    this.intro = Math.min(1, this.intro + dt / 1.9);
    this.spin += dt * ((this.still ? 0 : 0.22) + this.spinV);

    const { a, b, mix } = this.current();
    const m = this.still ? Math.round(mix) : mix;
    const id = `${a.shape}>${b.shape}`;
    if (id !== this.pair) {
      this.load(getShape(a.shape, this.N), getShape(b.shape, this.N));
      this.pair = id;
    }
    const k = 1 - Math.exp(-dt * 7);
    if (this.ptrT.x < 2) this.ptr.lerp(this.ptrT, k);
    this.pushV += ((this.ptrT.x < 2 && !this.still ? 1 : 0) - this.pushV) * k;

    const [fa, fb] = [this.fade(a), this.fade(b)];
    const u = this.mat.uniforms;
    (u.uLight.value as THREE.Vector3).lerp(this.lightT, k * 0.6);
    this.matrix(this.mA, a);
    this.matrix(this.mB, b);
    const [pa, pb] = [this.pose(a.key), this.pose(b.key)];
    u.uMix.value = m;
    u.uTime.value = this.time;
    u.uWaveA.value = pa.wave;
    u.uWaveB.value = pb.wave;
    // sem animação, o mar ficaria parado atrás do texto dos clientes
    // em telas estreitas os pontos cruzam o texto: ficam quase transparentes no meio da troca
    const dim = this.tall ? 1 - 0.8 * Math.sin(Math.PI * Math.min(1, m * 1.15)) : 1;
    u.uAlphaA.value = dim * (this.still && pa.wave ? 0 : pa.alpha) * fa;
    u.uAlphaB.value = dim * (this.still && pb.wave ? 0 : pb.alpha) * fb;
    u.uPush.value = this.pushV;
    u.uBurst.value = this.burst;
    u.uIntro.value = 1 - Math.pow(1 - this.intro, 3);
    u.uSize.value = (this.tall ? 3.1 : Math.max(3.2, this.h * 0.0049)) * this.renderer.getPixelRatio();

    // tampa da bola
    const onA = a.shape === "bola";
    const ball = onA ? a : b.shape === "bola" ? b : null;
    const show = ball ? (onA ? 1 - m * 5 : (m - 0.8) * 5) * (this.intro > 0.55 ? Math.min(1, (this.intro - 0.55) * 4) : 0) - this.burst * 0.9 : 0;
    this.cover.visible = show > 0.02;
    if (ball && this.cover.visible) {
      this.cover.position.setFromMatrixPosition(onA ? this.mA : this.mB);
      this.cover.scale.setScalar((this.radius(this.pose(ball.key)) / this.ppu) * Math.min(1, show));
    }

    // rótulos presos a pontos da forma
    for (const l of this.labels) {
      const side = l.shape === a.shape ? 1 - m * 4 : l.shape === b.shape ? m * 4 - 3 : 0;
      const o = Math.max(0, Math.min(1, side)) * (l.shape === a.shape ? fa : fb);
      l.el.style.opacity = String(o);
      if (!o) continue;
      const anchor = getShape(l.shape, this.N).anchors?.[l.key];
      if (!anchor) continue;
      this.v.set(...anchor).applyMatrix4(l.shape === a.shape ? this.mA : this.mB).project(this.camera);
      l.el.style.transform = `translate(${(((this.v.x + 1) / 2) * this.w).toFixed(1)}px, ${(((1 - this.v.y) / 2) * this.h).toFixed(1)}px) translate(-50%, -50%)`;
    }
    this.renderer.render(this.scene, this.camera);
  };

  /** Monta as formas aos poucos, sem travar a abertura */
  warm() {
    const names = [...new Set(this.sections.map((s) => s.shape))];
    const step = () => {
      const n = names.shift();
      if (!n) return;
      getShape(n, this.N);
      setTimeout(step, 60);
    };
    setTimeout(step, 400);
  }

  dispose() {
    cancelAnimationFrame(this.raf);
    this.ro.disconnect();
    removeEventListener("resize", this.measure);
    removeEventListener("pointermove", this.onMove);
    removeEventListener("pointerdown", this.onDown);
    document.removeEventListener("pointerleave", this.onLeave);
    this.geo.dispose();
    this.mat.dispose();
    this.renderer.dispose();
  }
}
