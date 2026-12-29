import { useId, useLayoutEffect, useRef } from "react";
import gsap from "gsap";
import { hero } from "../content";
import { useLang, useReducedMotion } from "../hooks";

// O retrato é uma imagem só. Por cima de cada olho vai um recorte com o branco
// do olho e a íris solta, que se mexe por trás das pálpebras.

const W = 925;
const H = 1167;
const EYE_LINE = 597; // altura dos olhos na imagem
const REACH = { x: 20, up: 9, down: 8 }; // até onde a íris anda, em px da imagem

// x, y, size: onde a íris fica | opening: contorno da abertura do olho
// top, bottom: de onde a pálpebra sai e onde ela fecha | outer: lado do canto de fora
const EYES = [
  {
    id: "e",
    x: 267,
    y: 540,
    size: 113,
    opening: "M218.8 612.0Q217.5 610.0 218.2 605.0Q219.0 600.0 223.5 593.0Q228.0 586.0 234.0 581.0Q240.0 576.0 247.5 572.5Q255.0 569.0 263.5 566.2Q272.0 563.5 279.5 561.8Q287.0 560.0 293.5 559.5Q300.0 559.0 307.5 559.0Q315.0 559.0 322.5 559.5Q330.0 560.0 337.5 561.8Q345.0 563.5 352.5 567.8Q360.0 572.0 367.0 580.0Q374.0 588.0 379.0 596.5Q384.0 605.0 388.0 613.5Q392.0 622.0 393.0 628.0Q394.0 634.0 392.5 638.0Q391.0 642.0 386.5 642.8Q382.0 643.5 376.0 642.8Q370.0 642.0 360.0 641.5Q350.0 641.0 340.0 641.0Q330.0 641.0 320.0 640.2Q310.0 639.5 301.0 638.0Q292.0 636.5 281.0 633.8Q270.0 631.0 260.0 628.0Q250.0 625.0 240.0 621.5Q230.0 618.0 225.0 616.0Q220.0 614.0 218.8 612.0Z",
    top: [[197, 588], [200, 581], [210, 566], [230, 552], [250, 546], [270, 543], [290, 542], [310, 544], [330, 547], [350, 558], [365, 569], [380, 586], [390, 599], [400, 627], [403, 640]],
    bottom: [[197, 608.5], [205, 612.5], [219, 617.5], [250, 628.5], [292, 640.5], [330, 644.5], [370, 646], [403, 648.5]],
    outer: 0,
  },
  {
    id: "d",
    x: 560,
    y: 541,
    size: 113,
    opening: "M553.5 642.2Q550.0 641.0 548.0 637.0Q546.0 633.0 548.5 624.5Q551.0 616.0 554.8 608.5Q558.5 601.0 562.8 594.0Q567.0 587.0 572.5 580.2Q578.0 573.5 584.0 569.0Q590.0 564.5 597.5 561.8Q605.0 559.0 615.0 558.0Q625.0 557.0 633.5 557.0Q642.0 557.0 648.5 558.5Q655.0 560.0 663.5 562.5Q672.0 565.0 681.0 568.5Q690.0 572.0 697.5 577.0Q705.0 582.0 710.5 587.5Q716.0 593.0 718.8 598.5Q721.5 604.0 721.2 606.5Q721.0 609.0 715.5 612.0Q710.0 615.0 700.0 619.2Q690.0 623.5 680.0 626.8Q670.0 630.0 660.0 632.2Q650.0 634.5 637.5 636.5Q625.0 638.5 612.5 639.2Q600.0 640.0 587.5 640.8Q575.0 641.5 566.0 642.5Q557.0 643.5 553.5 642.2Z",
    top: [[536, 638], [541, 617], [550, 597], [562, 577], [575, 564], [590, 552], [610, 544], [630, 541], [650, 542], [670, 545], [690, 549], [710, 559], [725, 571], [737, 585], [743, 593]],
    bottom: [[536, 648.5], [557, 647.5], [600, 644], [650, 638.5], [690, 627.5], [710, 619.5], [722, 614.5], [735, 610.5], [743, 605.5]],
    outer: 1,
  },
];

const at = (line: number[][], x: number) => {
  const i = Math.max(1, line.findIndex((p) => p[0] >= x));
  const [[ax, ay], [bx, by]] = [line[i - 1], line[i]];
  return ay + ((by - ay) * (x - ax)) / (bx - ax);
};

/** Contornos da pálpebra e dos cílios; closed vai de 0 (aberto) a 1 (fechado) */
function lid(eye: (typeof EYES)[number], closed: number) {
  const [from, to] = [eye.top[0][0], eye.top[eye.top.length - 1][0]];
  const skin: string[] = [];
  const edge: string[] = [];
  const lash: string[] = [];
  for (let i = 0; i <= 40; i++) {
    const u = i / 40;
    const x = from + (to - from) * u;
    const top = at(eye.top, x);
    // cílios mais grossos para o lado de fora, afinando nas pontas
    const thick = Math.sin(Math.PI * u) ** 0.6 * (eye.outer ? 4 + 6 * u : 10 - 6 * u);
    const y = top + thick + (at(eye.bottom, x) - top - thick) * closed;
    skin.push(`${x.toFixed(1)} ${top.toFixed(1)}`);
    edge.unshift(`${x.toFixed(1)} ${y.toFixed(1)}`);
    lash.push(`${x.toFixed(1)} ${(y - thick).toFixed(1)}`);
  }
  return { skin: `M${[...skin, ...edge].join("L")}Z`, lash: `M${[...lash, ...edge].join("L")}Z` };
}

export function Face({ className, decorative }: { className: string; decorative?: boolean }) {
  const uid = useId();
  const { t } = useLang();
  const still = useReducedMotion();
  const face = useRef<SVGSVGElement>(null);

  useLayoutEffect(() => {
    const svg = face.current;
    if (still || !svg || !matchMedia("(hover: hover)").matches) return;
    const area = svg.parentElement!;
    const irises = svg.querySelectorAll(".iris");
    gsap.set(svg, { transformPerspective: 900 });
    const to = (target: gsap.TweenTarget, prop: string, duration: number) => gsap.quickTo(target, prop, { duration, ease: "power3.out" });
    const [x, y, turn, tilt] = ["x", "y", "rotationY", "rotationX"].map((p) => to(svg, p, 0.6));
    const look = [...irises].map((iris) => ({ x: to(iris, "x", 0.25), y: to(iris, "y", 0.25) }));

    const move = (e: PointerEvent) => {
      if (e.pointerType === "touch") return;
      const r = area.getBoundingClientRect();

      // a cabeça só reage com o mouse por perto
      const dx = e.clientX - (r.left + r.width / 2);
      const dy = e.clientY - (r.top + r.height / 2);
      const near = Math.abs(dx) < r.width / 2 + 150 && Math.abs(dy) < r.height / 2 + 150;
      x(near ? dx / 9 : 0);
      y(near ? Math.max(-8, dy / 18) : 0);
      turn(near ? dx / 24 : 0);
      tilt(near ? -dy / 36 : 0);

      // os olhos seguem o mouse pela tela toda
      const scale = Math.min(r.width / W, r.height / H);
      const ey = e.clientY - (r.bottom - (H - EYE_LINE) * scale);
      const far = Math.hypot(dx, ey) + 100;
      for (const iris of look) {
        iris.x((dx / far) * REACH.x);
        iris.y((ey / far) * (ey < 0 ? REACH.up : REACH.down));
      }
    };
    const leave = () => {
      for (const go of [x, y, turn, tilt, ...look.flatMap((i) => [i.x, i.y])]) go(0);
    };
    addEventListener("pointermove", move, { passive: true });
    document.documentElement.addEventListener("pointerleave", leave);
    return () => {
      removeEventListener("pointermove", move);
      document.documentElement.removeEventListener("pointerleave", leave);
      gsap.killTweensOf([svg, ...irises]);
      gsap.set([svg, ...irises], { clearProps: "transform" });
    };
  }, [still]);

  // pisca de vez em quando, em intervalos irregulares
  useLayoutEffect(() => {
    const svg = face.current;
    if (still || !svg) return;
    const parts = EYES.map((eye) => ({
      eye,
      group: svg.querySelector<SVGGElement>(`.palpebra-${eye.id}`)!,
      skin: svg.querySelector(`.pele-${eye.id} path`)!,
      lash: svg.querySelector(`.palpebra-${eye.id} path`)!,
    }));
    const state = { closed: 0 };
    const draw = () => {
      for (const p of parts) {
        p.group.style.display = state.closed > 0.01 ? "" : "none";
        const d = lid(p.eye, state.closed);
        p.skin.setAttribute("d", d.skin);
        p.lash.setAttribute("d", d.lash);
      }
    };
    let next: gsap.core.Tween;
    let blink: gsap.core.Timeline | undefined;
    const wait = (seconds: number) => {
      next = gsap.delayedCall(seconds, () => {
        const later = () => wait(Math.random() < 0.15 ? 0.12 : 2.5 + Math.random() * 3.5);
        if (svg.getBoundingClientRect().bottom < 0 || svg.getBoundingClientRect().top > innerHeight) return later();
        blink = gsap
          .timeline({ onUpdate: draw, onComplete: later })
          .to(state, { closed: 1, duration: 0.08, ease: "power2.in" })
          .to(state, { closed: 0, duration: 0.17, ease: "power2.out" }, "+=0.04");
      });
    };
    wait(2.5);
    return () => {
      next.kill();
      blink?.kill();
      state.closed = 0;
      draw();
    };
  }, [still]);

  return (
    <div className={className}>
      <svg ref={face} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="xMidYMax meet" role="img" aria-label={decorative ? undefined : t(hero.portrait)} aria-hidden={decorative}>
        <image href="./gabriel-3d.webp" width={W} height={H} />
        {/* camada solta: apague esta linha para tirar os fones */}
        <image href="./retrato/fones.webp" width={W} height={H} />
        {EYES.map((eye) => (
          <g key={eye.id}>
            <mask id={`${uid}olho-${eye.id}`} maskUnits="userSpaceOnUse" x="205" y="545" width="530" height="110">
              <path d={eye.opening} fill="#fff" style={{ filter: "blur(0.7px)" }} />
            </mask>
            <g mask={`url(#${uid}olho-${eye.id})`}>
              <image href="./retrato/olhos.webp" x="205" y="545" width="530" height="110" />
              <image className="iris" href={`./retrato/iris-${eye.id}.webp`} x={eye.x} y={eye.y} width={eye.size} height={eye.size} />
            </g>
            <clipPath id={`${uid}pele-${eye.id}`} className={`pele-${eye.id}`}>
              <path />
            </clipPath>
            <g className={`palpebra-${eye.id}`} style={{ display: "none" }}>
              <image href="./retrato/palpebras.webp" x="185" y="530" width="570" height="130" clipPath={`url(#${uid}pele-${eye.id})`} />
              <path fill="#1c0e09" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}
