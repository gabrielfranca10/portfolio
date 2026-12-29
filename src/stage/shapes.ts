import { buildMaze, rng } from "./maze";

// Cada forma é uma nuvem com exatamente N pontos.
// p: posição (raio ~1) | n: normal + "solidez" (1 esconde os pontos de trás)
// c: cor RGB + posição no fluxo (0 = parado, 0..1 = pulso que percorre a forma)

export type Vec = [number, number, number];
export type Shape = {
  p: Float32Array;
  n: Float32Array;
  c: Float32Array;
  anchors?: Record<string, Vec>;
};
export type ShapeName = "bola" | "mar" | "rosto" | "labirinto" | "rede" | "alfaia" | "maca" | "nada";

export const COLORS = {
  azul: "#1737d6",
  vermelho: "#cf2a30",
  amarelo: "#ffc629",
  verde: "#067a46",
  tinta: "#0b1238",
  noite: "#0c0c0c",
  gelo: "#f3f6fc",
  branco: "#ffffff",
};

const rgb = (hex: string): Vec => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255) as Vec;
const C = Object.fromEntries(Object.entries(COLORS).map(([k, v]) => [k, rgb(v)])) as Record<keyof typeof COLORS, Vec>;

const DARK_RED = rgb("#8e1219");
// tons mais claros para aparecer sobre a cor tinta
const [FOGO, CEU, MATA] = [rgb("#ff5a52"), rgb("#6d8bff"), rgb("#2fd08a")];

type Dot = { p: Vec; n: Vec; solid: number; c: Vec; flow: number };
type Prim = { weight: number; at: (u: number, v: number, i: number, count: number) => Dot };

const len = (v: Vec) => Math.hypot(v[0], v[1], v[2]);
const norm = (v: Vec): Vec => {
  const l = len(v) || 1;
  return [v[0] / l, v[1] / l, v[2] / l];
};
const dot = (a: Vec, b: Vec) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const lerp = (a: Vec, b: Vec, t: number): Vec => [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t) as Vec;

function pack(dots: Dot[], N: number, seed: number, anchors?: Record<string, Vec>): Shape {
  const rand = rng(seed);
  while (dots.length < N) dots.push({ ...dots[Math.floor(rand() * dots.length)] });
  if (dots.length > N) {
    for (let i = dots.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [dots[i], dots[j]] = [dots[j], dots[i]];
    }
    dots.length = N;
  }
  // Ordenar de cima para baixo faz a nuvem escorrer de uma forma para outra
  dots.sort((a, b) => b.p[1] + b.p[0] * 0.25 - (a.p[1] + a.p[0] * 0.25));
  const s: Shape = { p: new Float32Array(N * 3), n: new Float32Array(N * 4), c: new Float32Array(N * 4), anchors };
  dots.forEach((d, i) => {
    s.p.set(d.p, i * 3);
    s.n.set([...d.n, d.solid], i * 4);
    s.c.set([...d.c, d.flow], i * 4);
  });
  return s;
}

function fromPrims(prims: Prim[], N: number, seed: number, anchors?: Record<string, Vec>, extra: Dot[] = []) {
  const total = prims.reduce((t, p) => t + p.weight, 0);
  const dots: Dot[] = [...extra];
  for (const prim of prims) {
    const count = Math.ceil((prim.weight / total) * (N - extra.length));
    for (let i = 0; i < count; i++) {
      // sequência R2: espalha os pontos sem formar grumos
      dots.push(prim.at((0.5 + i * 0.7548776662) % 1, (0.5 + i * 0.5698402909) % 1, i, count));
    }
  }
  return pack(dots, N, seed, anchors);
}

const box = (c: Vec, h: Vec, color: Vec, density = 1, solid = 0.6): Prim[] => {
  const out: Prim[] = [];
  for (let axis = 0; axis < 3; axis++)
    for (const sign of [-1, 1]) {
      const [a, b] = [(axis + 1) % 3, (axis + 2) % 3];
      out.push({
        weight: h[a] * h[b] * 4 * density,
        at: (u, v) => {
          const p: Vec = [...c];
          p[axis] += h[axis] * sign;
          p[a] += (u * 2 - 1) * h[a];
          p[b] += (v * 2 - 1) * h[b];
          const n: Vec = [0, 0, 0];
          n[axis] = sign;
          return { p, n, solid, c: color, flow: 0 };
        },
      });
    }
  return out;
};

const line = (a: Vec, b: Vec, color: Vec, weight: number, f0 = 0, f1 = 0, thick = 0.008): Prim => ({
  weight,
  at: (u, v, i, count) => {
    const t = (i + 0.5) / count;
    const p = lerp(a, b, t);
    p[0] += (u - 0.5) * thick * 2;
    p[1] += (v - 0.5) * thick * 2;
    return { p, n: [0, 0, 1], solid: 0, c: color, flow: f0 || f1 ? f0 + (f1 - f0) * t : 0 };
  },
});

/* ---------- bola: icosaedro truncado ---------- */
function bola(N: number): Shape {
  const g = (1 + Math.sqrt(5)) / 2;
  const pent: Vec[] = [];
  for (const s of [-1, 1]) for (const t of [-g, g]) pent.push(norm([0, s, t]), norm([s, t, 0]), norm([t, 0, s]));
  const hex: Vec[] = [];
  for (let a = 0; a < 12; a++)
    for (let b = a + 1; b < 12; b++)
      for (let c = b + 1; c < 12; c++)
        if (dot(pent[a], pent[b]) > 0.4 && dot(pent[b], pent[c]) > 0.4 && dot(pent[a], pent[c]) > 0.4)
          hex.push(norm([0, 1, 2].map((i) => pent[a][i] + pent[b][i] + pent[c][i]) as Vec));
  const faces = [...pent.map((v) => ({ v, d: 2.3274, p: true })), ...hex.map((v) => ({ v, d: 2.2673, p: false }))];

  const dots: Dot[] = [];
  const total = Math.round(N * 1.16);
  for (let i = 0; i < total; i++) {
    const y = 1 - (2 * (i + 0.5)) / total;
    const r = Math.sqrt(1 - y * y);
    const a = i * Math.PI * (3 - Math.sqrt(5));
    const p: Vec = [Math.cos(a) * r, y, Math.sin(a) * r];
    let b1 = -9;
    let b2 = -9;
    let isPent = false;
    for (const f of faces) {
      const k = dot(p, f.v) / f.d;
      if (k > b1) {
        b2 = b1;
        b1 = k;
        isPent = f.p;
      } else if (k > b2) b2 = k;
    }
    if (b1 - b2 < 0.0085) continue; // costura
    dots.push({ p, n: p, solid: 1, c: isPent ? C.amarelo : C.branco, flow: 0 });
  }
  return pack(dots, N, 11);
}

/* ---------- mar: superfície que ondula no shader ---------- */
function mar(N: number): Shape {
  const cols = Math.round(Math.sqrt(N * 2.6));
  const rows = Math.ceil(N / cols);
  const dots: Dot[] = [];
  for (let r = 0; r < rows; r++)
    for (let c = 0; c < cols; c++) {
      const z = 1 - (r / rows) * 2;
      dots.push({ p: [((c + (r % 2) * 0.5) / cols - 0.5) * 5.2, 0, z * 1.15], n: [0, 1, 0], solid: 0, c: C.azul, flow: 0 });
    }
  return pack(dots, N, 5);
}

/* ---------- rosto: campo de distância fatiado em curvas de nível ---------- */
const smin = (a: number, b: number, k: number) => {
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - h * h * k * 0.25;
};
const smax = (a: number, b: number, k: number) => -smin(-a, -b, k);
const ell = (p: Vec, c: Vec, r: Vec) => {
  const q: Vec = [(p[0] - c[0]) / r[0], (p[1] - c[1]) / r[1], (p[2] - c[2]) / r[2]];
  const k0 = len(q);
  const k1 = Math.hypot(q[0] / r[0], q[1] / r[1], q[2] / r[2]);
  return k1 === 0 ? -Math.min(...r) : (k0 * (k0 - 1)) / k1;
};
const cap = (p: Vec, a: Vec, b: Vec, r1: number, r2 = r1) => {
  const pa: Vec = [p[0] - a[0], p[1] - a[1], p[2] - a[2]];
  const ba: Vec = [b[0] - a[0], b[1] - a[1], b[2] - a[2]];
  const h = Math.min(1, Math.max(0, dot(pa, ba) / dot(ba, ba)));
  return Math.hypot(pa[0] - ba[0] * h, pa[1] - ba[1] * h, pa[2] - ba[2] * h) - (r1 + (r2 - r1) * h);
};

function headSdf(q: Vec): number {
  const p: Vec = [Math.abs(q[0]), q[1], q[2]]; // simétrico
  let d = ell(p, [0, 0.28, -0.08], [0.68, 0.78, 0.8]);
  d = smin(d, ell(p, [0, -0.28, 0.16], [0.5, 0.72, 0.56]), 0.22);
  d = smin(d, ell(p, [0.36, -0.12, 0.42], [0.17, 0.14, 0.16]), 0.2); // maçã do rosto
  d = smin(d, ell(p, [0, -0.84, 0.46], [0.17, 0.13, 0.15]), 0.2); // queixo
  d = smin(d, cap(p, [0.1, 0.3, 0.66], [0.38, 0.29, 0.5], 0.075), 0.14); // sobrancelha
  d = smax(d, -ell(p, [0.27, 0.13, 0.82], [0.2, 0.13, 0.24]), 0.12); // órbita
  d = smin(d, ell(p, [0.265, 0.115, 0.52], [0.145, 0.075, 0.125]), 0.02); // olho
  d = smin(d, cap(p, [0, 0.24, 0.7], [0, -0.14, 0.96], 0.055, 0.085), 0.08); // nariz
  d = smin(d, ell(p, [0.09, -0.18, 0.82], [0.065, 0.055, 0.08]), 0.05); // asa do nariz
  d = smin(d, cap(p, [0, -0.435, 0.79], [0.16, -0.475, 0.68], 0.05, 0.025), 0.035); // lábio superior
  d = smin(d, cap(p, [0, -0.555, 0.775], [0.13, -0.53, 0.68], 0.062, 0.03), 0.035); // lábio inferior
  d = smax(d, -cap(p, [0, -0.492, 0.87], [0.18, -0.492, 0.74], 0.03), 0.02); // linha da boca
  d = smin(d, ell(p, [0.7, 0.08, -0.1], [0.07, 0.19, 0.12]), 0.05); // orelha
  d = smin(d, cap(p, [0, -0.85, -0.12], [0, -1.7, -0.22], 0.36, 0.42), 0.16); // pescoço
  return d;
}

function rosto(N: number): Shape {
  const rows = Math.round(Math.sqrt(N) * 0.98);
  const [top, bottom] = [1.05, -1.42];
  const A = 220;
  const rings: { y: number; pts: Vec[]; acc: number[] }[] = [];
  let total = 0;
  for (let r = 0; r < rows; r++) {
    const y = top + ((bottom - top) * (r + 0.5)) / rows;
    const cz = y < -0.75 ? -0.1 : 0.02;
    const pts: Vec[] = [];
    for (let a = 0; a <= A; a++) {
      const t = (a / A) * Math.PI * 2;
      const [dx, dz] = [Math.sin(t), Math.cos(t)];
      let d = 1.4;
      let hit = false;
      for (let s = 0; s < 70 && d > 0; s++) {
        const h = headSdf([dx * d, y, cz + dz * d]);
        if (h < 0.0015) {
          hit = true;
          break;
        }
        d -= h * 0.8;
      }
      if (hit) pts.push([dx * d, y, cz + dz * d]);
    }
    if (pts.length < A * 0.6) continue;
    const acc = [0];
    for (let i = 1; i < pts.length; i++) acc.push(acc[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][2] - pts[i - 1][2]));
    total += acc[acc.length - 1];
    rings.push({ y, pts, acc });
  }

  // Pontos de marcação do faceograma, espelhados
  const marks: Vec[] = [];
  const raw: Vec[] = [
    [0.24, 0.62, 0.62], [0, 0.4, 0.72], [0.56, 0.2, 0.36], [0.4, -0.13, 0.55],
    [0.24, -0.34, 0.66], [0.44, -0.55, 0.3], [0, -0.88, 0.6],
  ];
  for (const m of raw) {
    marks.push(m);
    if (m[0]) marks.push([-m[0], m[1], m[2]]);
  }

  const dots: Dot[] = [];
  const e = 0.004;
  rings.forEach((ring, ri) => {
    const L = ring.acc[ring.acc.length - 1];
    const count = Math.round((L / total) * N * 1.01);
    let j = 0;
    for (let i = 0; i < count; i++) {
      const s = ((i + (ri % 2) * 0.5) / count) * L;
      while (j < ring.acc.length - 2 && ring.acc[j + 1] < s) j++;
      const f = (s - ring.acc[j]) / (ring.acc[j + 1] - ring.acc[j] || 1);
      const p = lerp(ring.pts[j], ring.pts[j + 1], Math.min(1, f));
      const n = norm([
        headSdf([p[0] + e, p[1], p[2]]) - headSdf([p[0] - e, p[1], p[2]]),
        headSdf([p[0], p[1] + e, p[2]]) - headSdf([p[0], p[1] - e, p[2]]),
        headSdf([p[0], p[1], p[2] + e]) - headSdf([p[0], p[1], p[2] - e]),
      ]);
      let near = 9;
      if (p[2] > 0) for (const m of marks) near = Math.min(near, Math.hypot(p[0] - m[0], p[1] - m[1]));
      const on = near < 0.062;
      // sombra das dobras (olhos, nariz, boca), embutida na cor
      let ao = 1;
      for (const h of [0.05, 0.11, 0.2]) ao = Math.min(ao, headSdf([p[0] + n[0] * h, p[1] + n[1] * h, p[2] + n[2] * h]) / h);
      ao = Math.max(0, Math.min(1, (ao - 0.35) / 0.55));
      dots.push({ p, n, solid: 1, c: on ? C.amarelo : lerp(DARK_RED, C.branco, ao), flow: on ? 0.5 : 0 });
    }
  });
  for (const d of dots) d.p = [d.p[0] * 0.82, (d.p[1] + 0.14) * 0.82, d.p[2] * 0.82];
  return pack(dots, N, 3);
}

/* ---------- labirinto ---------- */
function labirinto(N: number): Shape {
  const m = buildMaze();
  const u = 1.9 / m.size;
  const at = (x: number, y: number, h = 0): Vec => [(x - m.size / 2) * u, h, (y - m.size / 2) * u];
  const H = 0.055;
  const T = 0.011;
  const prims: Prim[] = [];
  const fence: Dot[] = [];
  const SOFT = lerp(C.tinta, C.amarelo, 0.35);
  // cada parede é uma cerca: fileira de cima forte, duas mais leves embaixo
  const perWall = Math.floor((N * 0.8) / m.walls.length / 3);
  for (const w of m.walls) {
    const a = at(w.x, w.y);
    const b = w.dir === "h" ? at(w.x + 1, w.y) : at(w.x, w.y + 1);
    for (let i = 0; i < perWall; i++)
      for (let r = 0; r < 3; r++) {
        const p = lerp(a, b, (i + 0.5) / perWall);
        p[1] = H * 2 * (1 - r * 0.45);
        fence.push({ p, n: r ? [0, -0.6, 0.8] : [0, 1, 0], solid: r ? 0.45 : 0.4, c: r ? SOFT : C.tinta, flow: 0 });
      }
  }
  const steps = m.path.length - 1;
  for (let i = 0; i < steps; i++) {
    const a = m.path[i];
    const b = m.path[i + 1];
    prims.push(line(at(a[0] + 0.5, a[1] + 0.5, 0.03), at(b[0] + 0.5, b[1] + 0.5, 0.03), C.vermelho, 0.0042, i / steps + 0.001, (i + 1) / steps, 0.009));
  }
  const ring = (c: Vec, r: number, color: Vec, weight: number): Prim => ({
    weight,
    at: (a, b) => ({
      p: [c[0] + Math.cos(a * 6.2832) * r * (0.7 + b * 0.3), c[1], c[2] + Math.sin(a * 6.2832) * r * (0.7 + b * 0.3)],
      n: [0, 1, 0], solid: 0, c: color, flow: 0,
    }),
  });
  const s = at(m.start[0] + 0.5, m.start[1] + 0.5, 0.04);
  const x = at(m.exit[0] + 0.5, m.exit[1] + 0.5, 0.04);
  const k = at(m.key[0] + 0.5, m.key[1] + 0.5, 0.06);
  prims.push(ring(s, 0.055, C.vermelho, 0.008), ring(x, 0.055, C.vermelho, 0.008), ring(k, 0.05, C.azul, 0.012));
  const up = (v: Vec): Vec => [v[0], v[1] + 0.12, v[2]];
  const d = m.door;
  const dc = d.dir === "h" ? at(d.x + 0.5, d.y, H * 1.3) : at(d.x, d.y + 0.5, H * 1.3);
  box(dc, d.dir === "h" ? [u / 2.2, H * 1.3, T * 1.4] : [T * 1.4, H * 1.3, u / 2.2], C.azul, 1.6, 0).forEach((b) => prims.push(b));
  return fromPrims(prims, N, 21, { inicio: up(s), chave: up(k), porta: up(dc), saida: up(x) }, fence);
}

/* ---------- rede: os serviços do Rota ---------- */
function rede(N: number): Shape {
  const nodes: Record<string, { at: Vec; h: Vec; c: Vec }> = {
    nginx: { at: [0, 0.92, 0], h: [0.15, 0.1, 0.15], c: C.amarelo },
    "gateway-1": { at: [-0.42, 0.46, 0.1], h: [0.13, 0.1, 0.13], c: C.branco },
    "gateway-2": { at: [0.42, 0.46, -0.1], h: [0.13, 0.1, 0.13], c: C.branco },
    "rabbit-1": { at: [-0.4, -0.12, 0.2], h: [0.12, 0.12, 0.12], c: C.amarelo },
    "rabbit-2": { at: [0, -0.12, -0.36], h: [0.12, 0.12, 0.12], c: C.amarelo },
    "rabbit-3": { at: [0.4, -0.12, 0.2], h: [0.12, 0.12, 0.12], c: C.amarelo },
    pedidos: { at: [-0.52, -0.84, 0], h: [0.18, 0.12, 0.15], c: C.branco },
    frota: { at: [0.52, -0.84, 0], h: [0.18, 0.12, 0.15], c: C.branco },
  };
  const edges: [string, string, number][] = [
    ["nginx", "gateway-1", 0], ["nginx", "gateway-2", 0],
    ["gateway-1", "rabbit-1", 1], ["gateway-1", "rabbit-2", 1], ["gateway-2", "rabbit-2", 1], ["gateway-2", "rabbit-3", 1],
    ["rabbit-1", "pedidos", 2], ["rabbit-2", "pedidos", 2], ["rabbit-2", "frota", 2], ["rabbit-3", "frota", 2],
    ["rabbit-1", "rabbit-2", -1], ["rabbit-2", "rabbit-3", -1], ["rabbit-1", "rabbit-3", -1],
  ];
  const prims: Prim[] = Object.values(nodes).flatMap((n) => box(n.at, n.h, n.c, 1, 0.9));
  for (const [a, b, layer] of edges) {
    const f = layer < 0 ? [0, 0] : [layer / 3 + 0.001, (layer + 1) / 3];
    prims.push(line(nodes[a].at, nodes[b].at, C.branco, layer < 0 ? 0.018 : 0.03, f[0], f[1], 0.006));
  }
  const above = (id: string, dy = 0.2): Vec => [nodes[id].at[0], nodes[id].at[1] + dy, nodes[id].at[2]];
  return fromPrims(prims, N, 33, {
    nginx: above("nginx", 0.2),
    "gateway-1": above("gateway-1"),
    "gateway-2": above("gateway-2"),
    rabbit: [0, -0.38, 0.2],
    pedidos: above("pedidos", -0.22),
    frota: above("frota", -0.22),
  });
}

/* ---------- alfaia: o tambor do Maracatu ---------- */
function alfaia(N: number): Shape {
  const R = 0.78;
  const H = 0.52;
  const side = (y0: number, y1: number, r: number, weight: number, color: (a: number, y: number) => Vec): Prim => ({
    weight,
    at: (_u, _v, i, count) => {
      const cols = Math.round(Math.sqrt((count * Math.PI * 2 * r) / (y1 - y0)));
      const row = Math.floor(i / cols);
      const v = (row + 0.5) / Math.ceil(count / cols);
      const u = ((i % cols) + (row % 2) * 0.5) / cols;
      const a = u * Math.PI * 2;
      const y = y0 + (y1 - y0) * v;
      return { p: [Math.cos(a) * r, y, Math.sin(a) * r], n: [Math.cos(a), 0, Math.sin(a)], solid: 0.55, c: color(a, v), flow: 0 };
    },
  });
  const stripes = [FOGO, CEU, MATA];
  const prims: Prim[] = [
    side(-H, H, R, 5.5, (a) => stripes[Math.floor((a / (Math.PI * 2)) * 12) % 3]),
    side(H, H + 0.17, R + 0.05, 2, () => C.amarelo),
    side(-H - 0.17, -H, R + 0.05, 1.6, () => C.amarelo),
    {
      weight: 2.7, // pele, em anéis
      at: (_u, _v, i, count) => {
        const rings = Math.round(Math.sqrt(count / Math.PI));
        const ring = Math.min(rings - 1, Math.floor(Math.sqrt((i + 0.5) / count) * rings));
        const from = ((ring / rings) ** 2) * count;
        const size = (((ring + 1) / rings) ** 2) * count - from;
        const r = (ring + 0.5) / rings;
        const a = ((i - from) / size) * Math.PI * 2;
        return { p: [Math.cos(a) * r * R, H + 0.12, Math.sin(a) * r * R], n: [0, 1, 0], solid: 1, c: C.branco, flow: 0 };
      },
    },
  ];
  // corda em zigue-zague
  const Z = 14;
  prims.push({
    weight: 2.2,
    at: (u, v, i, count) => {
      const t = ((i + 0.5) / count) * Z * 2;
      const seg = Math.floor(t);
      const f = t - seg;
      const a = (t / (Z * 2)) * Math.PI * 2;
      const y = (seg % 2 ? 1 - f : f) * 2 * H - H;
      const r = R + 0.035 + (u - 0.5) * 0.02;
      return { p: [Math.cos(a) * r, y + (v - 0.5) * 0.03, Math.sin(a) * r], n: [Math.cos(a), 0, Math.sin(a)], solid: 1, c: C.branco, flow: 0 };
    },
  });
  // baquetas
  const stick = (a: Vec, b: Vec): Prim[] => [
    {
      weight: 0.5,
      at: (u, v) => {
        const p = lerp(a, b, v);
        return { p: [p[0] + Math.cos(u * 6.28) * 0.03, p[1], p[2] + Math.sin(u * 6.28) * 0.03], n: norm([Math.cos(u * 6.28), 0.3, Math.sin(u * 6.28)]), solid: 1, c: C.amarelo, flow: 0 };
      },
    },
    {
      weight: 0.35,
      at: (u, v) => {
        const y = 1 - 2 * v;
        const r = Math.sqrt(1 - y * y);
        const n: Vec = [Math.cos(u * 6.28) * r, y, Math.sin(u * 6.28) * r];
        return { p: [b[0] + n[0] * 0.075, b[1] + n[1] * 0.075, b[2] + n[2] * 0.075], n, solid: 1, c: C.amarelo, flow: 0 };
      },
    },
  ];
  prims.push(...stick([0.95, 1.25, 0.35], [0.14, 0.76, 0.12]), ...stick([-0.95, 1.36, 0.3], [-0.2, 0.86, 0.02]));
  const s = fromPrims(prims, N, 8);
  for (let i = 0; i < s.p.length; i++) s.p[i] *= 0.9;
  for (let i = 1; i < s.p.length; i += 3) s.p[i] -= 0.22;
  return s;
}

/* ---------- maçã: o NutriChoice ---------- */
function maca(N: number): Shape {
  // perfil girado em torno do eixo y, com covinha em cima e embaixo
  const at = (t: number, a: number): Vec => {
    const r = Math.sin(t) * (0.8 + 0.13 * Math.cos(t));
    const y = 0.74 * Math.cos(t);
    const dip = y > 0 ? 0.36 * Math.exp(-((r / 0.24) ** 2)) : -0.16 * Math.exp(-((r / 0.2) ** 2));
    const lobes = y < 0 ? 1 + 0.035 * Math.cos(a * 5) * -y : 1;
    return [Math.cos(a) * r * lobes, y - dip, Math.sin(a) * r * lobes];
  };
  const skin: Prim = {
    weight: 9,
    at: (_u, _v, i, count) => {
      const t = Math.acos(1 - (2 * (i + 0.5)) / count);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      const p = at(t, a);
      const [q, w] = [at(t + 0.01, a), at(t, a + 0.01)];
      const [e, f] = [q.map((x, k) => x - p[k]) as Vec, w.map((x, k) => x - p[k]) as Vec];
      const n = norm([f[1] * e[2] - f[2] * e[1], f[2] * e[0] - f[0] * e[2], f[0] * e[1] - f[1] * e[0]]);
      // amarelo perto do cabinho, escorrendo em riscos
      const streak = Math.max(0, Math.cos(t) - 0.35 + 0.16 * Math.sin(a * 9));
      return { p, n, solid: 1, c: lerp(FOGO, C.amarelo, Math.min(1, streak * 1.5)), flow: 0 };
    },
  };
  const stem: Prim = {
    weight: 0.35,
    at: (u, v) => {
      const b = u * Math.PI * 2;
      return { p: [v * v * 0.12 + Math.cos(b) * 0.032, 0.38 + v * 0.56, Math.sin(b) * 0.032], n: [Math.cos(b), 0, Math.sin(b)], solid: 1, c: C.branco, flow: 0 };
    },
  };
  const leaf: Prim = {
    weight: 0.9,
    at: (u, v) => {
      const w = Math.sin(Math.PI * u) * 0.17 * (v * 2 - 1);
      return { p: [0.08 + u * 0.56, 0.78 + 0.26 * Math.sin(u * 2.2) - Math.abs(w) * 0.25, w + u * 0.12], n: norm([-0.2, 1, 0.35]), solid: 0, c: MATA, flow: 0 };
    },
  };
  const s = fromPrims([skin, stem, leaf], N, 13);
  for (let i = 1; i < s.p.length; i += 3) s.p[i] -= 0.08;
  return s;
}

/* ---------- nada: poeira que some atrás do conteúdo ---------- */
function nada(N: number): Shape {
  const rand = rng(2);
  const dots: Dot[] = Array.from({ length: N }, () => ({
    p: [(rand() - 0.5) * 6, (rand() - 0.5) * 4, (rand() - 0.5) * 2] as Vec,
    n: [0, 0, 1] as Vec, solid: 0, c: C.azul, flow: 0,
  }));
  return pack(dots, N, 2);
}

const builders: Record<ShapeName, (n: number) => Shape> = { bola, mar, rosto, labirinto, rede, alfaia, maca, nada };
const cache = new Map<string, Shape>();
export function getShape(name: ShapeName, N: number): Shape {
  const id = `${name}:${N}`;
  let s = cache.get(id);
  if (!s) cache.set(id, (s = builders[name](N)));
  return s;
}
