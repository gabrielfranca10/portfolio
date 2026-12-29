// Labirinto com uma chave e uma porta, resolvido por BFS sobre o grafo de
// estados (célula, tem a chave?) — a mesma ideia do projeto de Grafos.

export type Cell = [number, number];
export type Maze = {
  size: number;
  walls: { x: number; y: number; dir: "h" | "v" }[]; // h: borda de cima, v: borda da esquerda
  path: Cell[];
  start: Cell;
  exit: Cell;
  key: Cell;
  door: { x: number; y: number; dir: "h" | "v" };
};

export function rng(seed: number) {
  let s = seed >>> 0;
  return () => {
    s = (s + 0x6d2b79f5) >>> 0;
    let t = s;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const DIRS: Cell[] = [
  [1, 0],
  [-1, 0],
  [0, 1],
  [0, -1],
];

const edgeId = (a: Cell, b: Cell) => {
  const [x, y] = [Math.max(a[0], b[0]), Math.max(a[1], b[1])];
  return a[1] === b[1] ? `v${x},${y}` : `h${x},${y}`;
};

export function buildMaze(size = 11, seed = 7): Maze {
  const rand = rng(seed);
  const open = new Set<string>();
  const seen = new Set<string>(["0,0"]);
  const stack: Cell[] = [[0, 0]];
  while (stack.length) {
    const cur = stack[stack.length - 1];
    const next = DIRS.map(([dx, dy]) => [cur[0] + dx, cur[1] + dy] as Cell).filter(
      ([x, y]) => x >= 0 && y >= 0 && x < size && y < size && !seen.has(`${x},${y}`),
    );
    if (!next.length) {
      stack.pop();
      continue;
    }
    const pick = next[Math.floor(rand() * next.length)];
    seen.add(`${pick[0]},${pick[1]}`);
    open.add(edgeId(cur, pick));
    stack.push(pick);
  }

  const start: Cell = [0, size - 1];
  const exit: Cell = [size - 1, 0];

  const bfs = (from: Cell, to: Cell, key?: Cell, door?: string): Cell[] => {
    type State = { c: Cell; k: boolean; prev: State | null };
    const first: State = { c: from, k: !key, prev: null };
    const visited = new Set<string>([`${from}|${first.k}`]);
    const queue: State[] = [first];
    for (let i = 0; i < queue.length; i++) {
      const s = queue[i];
      if (s.c[0] === to[0] && s.c[1] === to[1]) {
        const out: Cell[] = [];
        for (let p: State | null = s; p; p = p.prev) out.push(p.c);
        return out.reverse();
      }
      for (const [dx, dy] of DIRS) {
        const n: Cell = [s.c[0] + dx, s.c[1] + dy];
        const e = edgeId(s.c, n);
        if (!open.has(e) || (e === door && !s.k)) continue;
        const k = s.k || (!!key && n[0] === key[0] && n[1] === key[1]);
        const id = `${n}|${k}`;
        if (visited.has(id)) continue;
        visited.add(id);
        queue.push({ c: n, k, prev: s });
      }
    }
    return [];
  };

  // Porta a ~65% do caminho direto; chave na célula mais distante do caminho,
  // entre as que dá para alcançar antes da porta.
  const direct = bfs(start, exit);
  const at = Math.floor(direct.length * 0.65);
  const door = edgeId(direct[at], direct[at + 1]);
  const onPath = new Set(direct.map(String));
  let key: Cell = start;
  let best = -1;
  for (let x = 0; x < size; x++)
    for (let y = 0; y < size; y++) {
      if (onPath.has(`${x},${y}`)) continue;
      const route = bfs(start, [x, y], [-1, -1], door);
      const detour = route.filter((c) => !onPath.has(String(c))).length;
      if (route.length && detour > best && detour < 14) {
        best = detour;
        key = [x, y];
      }
    }

  const walls: Maze["walls"] = [];
  for (let x = 0; x <= size; x++)
    for (let y = 0; y <= size; y++) {
      if (x < size && !open.has(`h${x},${y}`)) walls.push({ x, y, dir: "h" });
      if (y < size && !open.has(`v${x},${y}`)) walls.push({ x, y, dir: "v" });
    }
  const [dx, dy] = door.slice(1).split(",").map(Number);
  return {
    size,
    walls,
    path: bfs(start, exit, key, door),
    start,
    exit,
    key,
    door: { x: dx, y: dy, dir: door[0] as "h" | "v" },
  };
}
