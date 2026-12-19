"use client";

/* /play: "Super Soconn", the game behind the studio pass's code (user asks 2026-12-16: fun, "same as Mario": the
   points, the obstacles, the coins and the rewards, and three lives). A side-scrolling platformer in pixel art, all
   drawn here: run to the flagpole at the end of each level, World 1-1, 1-2 and on (the second level of every world is
   underground). Stomp the bugs, kick the snails' shells, keep clear of the biting plants in the pipes and the gaps.
   Hit ? blocks and bricks from below for coins, a mushroom (grow), a fire flower (throw fire), a star (nothing hurts
   you) and now and then a green 1-UP. Points as in Mario: stomps chain 100, 200, 400, 500, 800 ... 1-UP, coins 200,
   100 coins an extra life, the flagpole 100 to 5000 by height, and the time left counts into the score.
   Arrow keys or A / D to move, Space / ↑ / Z to jump (hold for higher), Shift / X to run and throw fire; on a touch
   screen, the buttons under the game. The sky follows the site's time of day (html[data-sky]). There is no screen
   shake (user ask 2026-12-16: the scene behind the result card must be still). */
import { useCallback, useEffect, useRef, useState } from "react";
import { okName, NAME_HINT } from "@/lib/playerName";
import Link from "next/link";
import Arrow from "@/components/ui/Arrow";

/* ---------- the rules ---------- */
const T = 16;                       // a tile, in world pixels
const ROWS = 14, GR = 12;           // rows in a level; the ground's top row
const G = 1500, G_HOLD = 560, FALL = 430;
const WALK = 86, RUN = 150, ACC = 320, ACC_RUN = 420, FRIC = 400, SKID = 900;
const JUMP = 300, JUMP_RUN = 330;
const TICK = 0.4;                   // seconds per unit on the TIME counter
const STOMP = [100, 200, 400, 500, 800, 1000, 2000, 4000, 5000, 8000];
const BEST = "super-soconn-best", SOUND = "soconn-run-sound";

// tile kinds
const AIR = 0, GROUND = 1, BRICK = 2, QBOX = 3, USED = 4, STONE = 5, PIPE_TL = 6, PIPE_TR = 7, PIPE_L = 8, PIPE_R = 9;

/* ---------- pixel art: each string a row, each letter a colour ---------- */
const PAL: Record<string, string> = {
  K: "#17171c", S: "#F2C29B", H: "#3A2414", B: "#2F55FF", b: "#1E3BC4", W: "#FFFFFF", D: "#2B2B33",
  G: "#3BAA4A", g: "#24753A", L: "#A6E37A", R: "#E5322D", Y: "#FFC81A", O: "#FF8A1A", N: "#8C5A2B", P: "#F5E2C0",
};
const HEAD = ["...bbbbbb...", "..bbbbbbbbbb", "..HHSSSSS...", "..HSSKSSK...", "..SSSSSSS...", "...SSSSS...."];
const BODY = ["...BBBBBB...", "..BBBBBBBB..", ".SBBBWWBBBS.", ".SBBBBBBBBS.", "..BBBBBBBB.."];
const STAND = [...HEAD, ...BODY, "...DDDDDD...", "...DD..DD...", "...DD..DD...", "..KKK..KKK.."];
const RUN_A = [...HEAD, ...BODY, "...DDDDDD...", "..DD....DD..", ".DD......DD.", "KKK......KKK"];
const RUN_B = [...HEAD, ...BODY, "...DDDDDD...", "....DDDD....", "....DD.DD...", "...KKK.KKK.."];
const JUMP_F = [...HEAD, "...BBBBBB..S", "S.BBBBBBBBS.", ".SBBBWWBBB..", "..BBBBBBBB..", "..BBBBBBBB..",
  "...DDDDDD...", "..DD...DD...", "..KKK..DD...", ".......KKK.."];
/* the big runner: the same, with a longer body and legs */
const tall = (f: string[]) => [...f.slice(0, 11), f[8], f[9], f[10], ...f.slice(11).flatMap((r) => [r, r])];

const BUG_A = ["..K.......K...", "...K.....K....", "....GGGGGG....", "..GWKGGgGGGG..", ".GGGGGGGGGgGG.",
  ".GgGGGGGGGGGG.", ".GGGGGgGGGGGG.", "..GGGGGGGGGG..", ".K.K..K..K.K..", "K...K.....K..K"];
const BUG_B = [...BUG_A.slice(0, 8), "..K.K.K..K.K..", ".K...K...K...K"];
const BUG_FLAT = ["....GGGGGG....", ".GGWKGGGGgGGG.", "GGGGGGGGGGGGGG", "KK.K.K..K.K.KK"];
const SNAIL_A = ["..K.K.........", "..K.K.........", ".LLLL...NNNN..", ".LKLL..NOOOON.", ".LLLL.NOONNOON",
  "..LL..NONOONON", "..LL..NONNNOON", "..LL..NOOOOONN", "..LLLLNNNNNNN.", "..LLLLLLLLLLLL", ".LLLLLLLLLLLLL", "L.L.L.L.L.L.L."];
const SNAIL_B = [...SNAIL_A.slice(0, 11), ".L.L.L.L.L.L.L"];
const SHELL = ["....NNNNNN....", "..NNOOOOOONN..", ".NOOONNNNOOON.", ".NOONOOOONOON.", "NOONOONNOONOON",
  "NOONOOOOOONOON", "NOOONNNNNNOOON", ".NOOOOOOOOOON.", "..NNNNNNNNNN..", ".PPPPPPPPPPPP."];
const STEM = ["......GG......", "..GG..GG..GG..", ".GGGG.GG.GGGG.", "..GGGGGGGGGG..", "......GG......",
  "......GG......", "......GG......", "......GG......"];
const PLANT_A = [".RRR......RRR.", "RRWRR....RRWRR", "RRRRRW..WRRRRR", "RWRRRRWWRRRRWR", "RRRRRRRRRRRRRR",
  ".RRWRRRRRRWRR.", "..RRRRRRRRRR..", "....RRRRRR....", ...STEM];
const PLANT_B = ["....RRRRRR....", "..RRWRRRRWRR..", ".RRRRRWWRRRRR.", "RWRRRWWWWRRRWR", "RRRRRRRRRRRRRR",
  ".RRWRRRRRRWRR.", "..RRRRRRRRRR..", "....RRRRRR....", ...STEM];
const MUSH = ["....RRRRRR....", "..RRWWRRRRRR..", ".RRWWWWRRRWWR.", ".RRWWWWRRRWWR.", "RRRRWWRRRRRRRR",
  "RWWRRRRRRWWRRR", "RWWRRRRRRWWRRR", "RRRRRRRRRRRRRR", "..PPPPPPPPPP..", "..PPPKPPKPPP..", "..PPPKPPKPPP..",
  "..PPPPPPPPPP..", "...PPPPPPPP...", "....PPPPPP...."];
const FLOWER = ["....OOOOOO....", "..OOYYYYYYOO..", ".OYYWWWWWWYYO.", ".OYYWKWWKWYYO.", "..OOYYYYYYOO..",
  "....OOOOOO....", "......GG......", ".GG...GG...GG.", "GGGG..GG..GGGG", ".GGGG.GG.GGGG.", "..GGGGGGGGGG..",
  "....GGGGGG....", "......GG......", "......GG......"];
const STAR = ["......YY......", "......YY......", ".....YYYY.....", ".....YYYY.....", "YYYYYYYYYYYYYY",
  ".YYYYKYYKYYYY.", "..YYYKYYKYYY..", "...YYYYYYYY...", "...YYYYYYYY...", "..YYYYYYYYYY..", "..YYYY..YYYY..",
  ".YYYY....YYYY.", ".YYY......YYY.", "YY..........YY"];

function sprite(rows: string[], tint?: Record<string, string>) {
  const c = document.createElement("canvas");
  c.width = Math.max(...rows.map((r) => r.length)); c.height = rows.length;
  const x = c.getContext("2d")!;
  rows.forEach((row, y) => [...row].forEach((ch, i) => {
    if (ch === ".") return;
    x.fillStyle = tint?.[ch] ?? PAL[ch];
    x.fillRect(i, y, 1, 1);
  }));
  return c;
}

/* tiles, 16 by 16; the underground set is the same, washed blue */
function tile(draw: (x: CanvasRenderingContext2D) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = T;
  draw(c.getContext("2d")!);
  return c;
}
const specks = (x: CanvasRenderingContext2D, col: string, from = 0) => {
  x.fillStyle = col;
  [[3, 6], [11, 4], [7, 11], [13, 13], [2, 14], [9, 8]].forEach(([a, b]) => { if (b >= from) x.fillRect(a, b, 2, 1); });
};
function makeTiles(under: boolean) {
  const dirt = (top: boolean) => tile((x) => {
    x.fillStyle = "#C9783A"; x.fillRect(0, 0, T, T);
    specks(x, "#A35A26", top ? 6 : 0);
    if (top) {
      x.fillStyle = "#58B947"; x.fillRect(0, 0, T, 5);
      x.fillStyle = "#3E9634"; x.fillRect(0, 5, T, 1); x.fillRect(3, 4, 1, 1); x.fillRect(10, 4, 2, 1);
      x.fillStyle = "#8EE07A"; x.fillRect(0, 0, T, 1);
    }
  });
  const brick = tile((x) => {
    x.fillStyle = "#C65A2E"; x.fillRect(0, 0, T, T);
    x.fillStyle = "#7A3216";
    x.fillRect(0, 7, T, 1); x.fillRect(0, 15, T, 1);
    x.fillRect(4, 0, 1, 7); x.fillRect(12, 0, 1, 7); x.fillRect(0, 8, 1, 7); x.fillRect(8, 8, 1, 7);
    x.fillStyle = "#E07A4A"; x.fillRect(0, 0, T, 1);
  });
  const qbox = (used: boolean, lit: boolean) => tile((x) => {
    x.fillStyle = used ? "#8C6239" : lit ? "#FFD84D" : "#FFC81A"; x.fillRect(0, 0, T, T);
    x.fillStyle = used ? "#5E3F22" : "#B98A00";
    x.fillRect(0, 15, T, 1); x.fillRect(15, 0, 1, T);
    x.fillStyle = used ? "#A77B4E" : "#FFE27A"; x.fillRect(0, 0, T, 1); x.fillRect(0, 0, 1, T);
    x.fillStyle = used ? "#5E3F22" : "#8A5A00";
    [[2, 2], [13, 2], [2, 13], [13, 13]].forEach(([a, b]) => x.fillRect(a, b, 1, 1));
    if (!used) [[6, 4, 4, 1], [5, 5, 1, 2], [10, 5, 1, 2], [9, 7, 1, 1], [8, 8, 1, 1], [7, 9, 2, 1], [7, 12, 2, 1]]
      .forEach(([a, b, w, h]) => x.fillRect(a, b, w, h));
  });
  const stone = tile((x) => {
    x.fillStyle = "#9A9AA6"; x.fillRect(0, 0, T, T);
    x.fillStyle = "#C9C9D3"; x.fillRect(0, 0, T, 2); x.fillRect(0, 0, 2, T);
    x.fillStyle = "#6B6B78"; x.fillRect(0, 14, T, 2); x.fillRect(14, 0, 2, T);
  });
  const set = { top: dirt(true), dirt: dirt(false), brick, q: qbox(false, false), used: qbox(true, false), stone };
  if (under) for (const k of ["top", "dirt", "brick", "stone"] as const) {
    const x = set[k].getContext("2d")!;
    x.globalCompositeOperation = "source-atop"; x.fillStyle = "rgba(30,80,190,.62)"; x.fillRect(0, 0, T, T);
  }
  return set;
}

/* ---------- sound: square-wave blips and a short original tune, made on the spot ---------- */
const hz = (m: number) => 440 * 2 ** ((m - 69) / 12);
const LEAD = [76, 0, 79, 0, 84, 0, 79, 0, 77, 0, 81, 0, 77, 74, 0, 0, 76, 0, 79, 0, 83, 0, 79, 0, 84, 0, 0, 79, 76, 0, 72, 0];
const BASS = [48, 0, 55, 0, 48, 0, 55, 0, 53, 0, 60, 0, 53, 0, 60, 0, 55, 0, 62, 0, 55, 0, 62, 0, 48, 0, 55, 0, 48, 0, 43, 0];
function makeAudio() {
  let ac: AudioContext | null = null, timer = 0, step = 0, next = 0, fast = false;
  const tone = (f0: number, f1: number, dur: number, type: OscillatorType = "square", vol = 0.045, at = 0) => {
    if (!ac) return;
    const t = Math.max(ac.currentTime, at || ac.currentTime), o = ac.createOscillator(), g = ac.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t); o.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(ac.destination); o.start(t); o.stop(t + dur + 0.02);
  };
  const tune = (notes: number[], gap: number, len = gap * 0.9, type: OscillatorType = "square", vol = 0.04) => {
    if (!ac) return;
    const t0 = ac.currentTime + 0.02;
    notes.forEach((m, i) => { if (m) tone(hz(m), hz(m), len, type, vol, t0 + i * gap); });
  };
  const sched = () => {
    if (!ac) return;
    const gap = (60 / 152 / 2) / (fast ? 1.4 : 1);
    while (next < ac.currentTime + 0.25) {
      const l = LEAD[step % 32], b = BASS[step % 32];
      if (l) tone(hz(l), hz(l), gap * 0.85, "square", 0.02, next);
      if (b) tone(hz(b), hz(b), gap * 0.9, "triangle", 0.05, next);
      next += gap; step++;
    }
  };
  const fx = {
    jump: () => tone(230, 680, 0.16),
    coin: () => { tone(988, 988, 0.06); tone(1319, 1319, 0.2, "square", 0.045, (ac?.currentTime ?? 0) + 0.06); },
    stomp: () => tone(300, 70, 0.12),
    bump: () => tone(140, 90, 0.08, "triangle", 0.09),
    brk: () => { tone(190, 40, 0.16, "sawtooth", 0.05); tone(95, 30, 0.2, "square", 0.04); },
    sprout: () => tone(220, 880, 0.45, "triangle", 0.07),
    power: () => tune([60, 64, 67, 72, 64, 67, 72, 76, 67, 72, 76, 79], 0.04),
    shrink: () => tune([79, 76, 72, 67, 64, 60], 0.06),
    oneup: () => tune([72, 76, 79, 84, 79, 84], 0.09),
    fire: () => tone(900, 300, 0.06),
    kick: () => tone(520, 180, 0.07),
    die: () => tune([72, 71, 0, 67, 0, 64, 62, 60], 0.13, 0.12),
    flag: () => tone(1400, 180, 1, "square", 0.035),
    clear: () => tune([67, 72, 76, 79, 84, 0, 88, 88], 0.11, 0.1),
    over: () => tune([67, 0, 64, 0, 60, 0, 55], 0.16, 0.15, "triangle", 0.07),
    tick: () => tone(1700, 1700, 0.03, "square", 0.02),
    check: () => tune([67, 72, 79, 84], 0.07),
  };
  return {
    ...fx,
    wake() { if (!ac) { try { ac = new AudioContext(); } catch { ac = null; } } else if (ac.state === "suspended") ac.resume(); },
    music(on: boolean, hurry = false) {
      fast = hurry;
      if (on && ac && !timer) { next = ac.currentTime + 0.06; step = 0; timer = window.setInterval(sched, 70); }
      if (!on && timer) { clearInterval(timer); timer = 0; }
    },
  };
}
type Fx = Exclude<keyof ReturnType<typeof makeAudio>, "wake" | "music">;

/* ---------- the levels: made from a seed, so a level is the same every time it's played ---------- */
type Box = "coin" | "power" | "star" | "oneup" | { multi: number };
type Spawn = { k: "bug" | "snail" | "plant" | "coin"; c: number; r: number };
type Level = { i: number; cols: number; end: number; map: Uint8Array; box: Map<number, Box>; spawns: Spawn[];
  flag: number; castle: number; half: number; cp: number; under: boolean };

const seeded = (s: number) => () => {
  s = (s + 0x6d2b79f5) | 0;
  let t = Math.imul(s ^ (s >>> 15), 1 | s);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const hash = (n: number) => { let h = Math.imul(n ^ 0x9e3779b9, 0x85ebca6b); h ^= h >>> 13; h = Math.imul(h, 0xc2b2ae35); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

function build(i: number): Level {
  const R = seeded(i * 7919 + 17), pick = (a: number, b: number) => a + Math.floor(R() * (b - a + 1));
  const stage = i % 4, d = Math.min(1, i / 7), under = stage === 1, athletic = stage === 2;
  const len = 150 + Math.min(90, i * 12), cols = len + 70;
  const map = new Uint8Array(cols * ROWS), box = new Map<number, Box>(), spawns: Spawn[] = [];
  const set = (c: number, r: number, k: number) => { if (c >= 0 && c < cols && r >= 0 && r < ROWS) map[r * cols + c] = k; };
  const q = (c: number, r: number, what: Box = "coin") => { set(c, r, QBOX); box.set(r * cols + c, what); };
  const brick = (c: number, r: number, what?: Box) => { set(c, r, BRICK); if (what) box.set(r * cols + c, what); };
  const pit = (c: number, w: number) => { for (let x = c; x < c + w; x++) { set(x, GR, AIR); set(x, GR + 1, AIR); } };
  const coins = (c: number, r: number, n: number) => { for (let k = 0; k < n; k++) spawns.push({ k: "coin", c: c + k, r }); };
  for (let c = 0; c < cols; c++) { set(c, GR, GROUND); set(c, GR + 1, GROUND); }
  if (under) for (let c = 6; c < len; c++) set(c, 1, BRICK);

  // the opening, as every first level: a lone ? block, then a row of bricks and ? blocks with a power-up and a bug
  q(15, 8);
  [BRICK, QBOX, BRICK, QBOX, BRICK].forEach((k, n) => (k === QBOX ? q(19 + n, 8, n === 1 ? "power" : "coin") : brick(19 + n, 8)));
  q(21, 4, i === 0 ? "coin" : R() < 0.4 ? "oneup" : "coin");
  spawns.push({ k: "bug", c: 22, r: GR - 1 });

  /* the middle: pieces picked by weight (pipes, gaps, block rows, stairs, enemies, platforms over wide gaps) */
  const W = athletic ? [1, 3, 1, 1.4, 1, 2.6] : under ? [2, 1.2, 2.6, 1, 1.6, 0.6] : [2, 1.6, 2, 1.2, 1.6, 0.8];
  let c = 28, stars = 0;
  while (c < len - 24) {
    let r = R() * W.reduce((a, b) => a + b), k = 0;
    while (r > W[k]) r -= W[k++];
    if (k === 0) {                                     // a pipe, maybe with a plant in it
      const h = pick(2, d > 0.3 ? 4 : 3), top = GR - h;
      set(c, top, PIPE_TL); set(c + 1, top, PIPE_TR);
      for (let y = top + 1; y < GR; y++) { set(c, y, PIPE_L); set(c + 1, y, PIPE_R); }
      if (R() < 0.25 + 0.5 * d) spawns.push({ k: "plant", c, r: top });
      if (R() < 0.6) spawns.push({ k: "bug", c: c + pick(4, 6), r: GR - 1 });
      c += pick(7, 10);
    } else if (k === 1) {                              // a gap
      const w = pick(2, d > 0.4 ? 4 : 3);
      pit(c + 1, w);
      if (R() < 0.5) coins(c + 1, 8, w);
      c += w + pick(4, 6);
    } else if (k === 2) {                              // bricks and ? blocks overhead
      const n = pick(3, 5), pw = R() < 0.45 ? pick(0, n - 1) : -1;
      for (let x = 0; x < n; x++) {
        if (x % 2) q(c + x, 8, x === pw ? "power" : "coin");
        else brick(c + x, 8, x === pw ? "power" : !stars && R() < 0.1 ? (stars++, "star") : R() < 0.1 ? { multi: 8 } : undefined);
      }
      if (R() < 0.45) q(c + Math.floor(n / 2), 4, R() < 0.2 ? "power" : "coin");
      for (let b = pick(1, 2 + Math.round(d)); b > 0; b--) spawns.push({ k: "bug", c: c + pick(1, n + 2), r: GR - 1 });
      c += n + pick(4, 6);
    } else if (k === 3) {                              // two stairs, maybe with a gap between
      const h = pick(3, 4), gap = d > 0.25 && R() < 0.6 ? 2 : 0;
      for (let x = 0; x < h; x++) for (let y = 0; y <= x; y++) set(c + x, GR - 1 - y, STONE);
      pit(c + h, gap);
      for (let x = 0; x < h; x++) for (let y = 0; y < h - x; y++) set(c + h + gap + x, GR - 1 - y, STONE);
      c += 2 * h + gap + pick(4, 6);
    } else if (k === 4) {                              // a group of enemies on open ground
      spawns.push({ k: "bug", c: c + 2, r: GR - 1 }, { k: "bug", c: c + 4, r: GR - 1 });
      if (d > 0.1 || R() < 0.5) spawns.push({ k: "snail", c: c + 8, r: GR - 1 });
      if (R() < 0.5) coins(c + 2, 8, 4);
      c += 12;
    } else {                                           // a wide gap with a floating platform
      const w = pick(5, 7), px = c + 1 + Math.floor((w - 3) / 2);
      pit(c + 1, w);
      for (let x = 0; x < 3; x++) brick(px + x, 9);
      coins(px, 7, 3);
      c += w + pick(5, 7);
    }
  }
  /* the end: a staircase, the flagpole and the castle */
  c = Math.max(c, len - 24) + 2;
  for (let x = c - 2; x < cols; x++) { set(x, GR, GROUND); set(x, GR + 1, GROUND); }
  for (let x = 0; x < 8; x++) for (let y = 0; y <= x; y++) set(c + x, GR - 1 - y, STONE);
  const flag = c + 9;
  set(flag, GR - 1, STONE);
  const castle = flag + 4;
  /* the checkpoint flag: the first flat, open stretch of ground from halfway on (no gap, pipe or step under or by it) */
  const half = Math.floor(len / 2), open = (x: number) => map[GR * cols + x] === GROUND && map[(GR - 1) * cols + x] === AIR && map[(GR - 2) * cols + x] === AIR;
  let cp = half;
  while (cp < c - 6 && !(open(cp - 1) && open(cp) && open(cp + 1) && open(cp + 2))) cp++;
  return { i, cols, end: castle + 12, map, box, spawns, flag, castle, half, cp, under };
}

/* ---------- the game state ---------- */
type Kind = "bug" | "snail" | "shell" | "plant" | "coin" | "mush" | "oneup" | "flower" | "star" | "fire" | "pop" | "bit";
type Ent = { k: Kind; x: number; y: number; w: number; h: number; vx: number; vy: number; act: boolean; on: boolean;
  t: number; dead: number; flip: boolean; rise: number; grace: number; chain: number; base: number };
type Pop = { x: number; y: number; t: number; text: string };
type Player = { x: number; y: number; w: number; h: number; vx: number; vy: number; on: boolean; face: number; size: number;
  inv: number; star: number; coyote: number; buffer: number; chain: number; frame: number; gone: boolean; cool: number };
type Mode = "attract" | "card" | "run" | "dying" | "flag";
type Phase = "intro" | "play" | "over";

const ent = (k: Kind, x: number, y: number, w: number, h: number, o: Partial<Ent> = {}): Ent =>
  ({ k, x, y, w, h, vx: 0, vy: 0, act: false, on: false, t: 0, dead: 0, flip: false, rise: 0, grace: 0, chain: 0, base: 0, ...o });

function newWorld() {
  return {
    i: 0, lv: build(0), ents: [] as Ent[], pops: [] as Pop[], bumps: new Map<number, number>(),
    p: { x: 40, y: GR * T - 15, w: 10, h: 15, vx: 0, vy: 0, on: true, face: 1, size: 0, inv: 0, star: 0, coyote: 0, buffer: 0,
      chain: 0, frame: 0, gone: false, cool: 0 } as Player,
    cam: 0, time: 300, score: 0, coins: 0, allCoins: 0, stomps: 0, lives: 3, best: 0, checkpoint: false,
    mode: "attract" as Mode, t2: 0, fs: 0, flagY: 3 * T + 6, t: 0, tally: 0, fadeIn: 0, cpUp: 0,
  };
}
type World = ReturnType<typeof newWorld>;
const ENEMY: Kind[] = ["bug", "snail", "shell", "plant"];

export default function Game() {
  const cv = useRef<HTMLCanvasElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const [phase, setPhase] = useState<Phase>("intro");
  const [name, setName] = useState("");
  const [linked, setLinked] = useState(false);   // the name came in the pass's link: no need to ask for it
  const [tried, setTried] = useState(false);
  const [sound, setSound] = useState(true);
  const [canFull, setCanFull] = useState(false);
  const [full, setFull] = useState(false);
  const box = useRef<HTMLElement>(null);
  const [res, setRes] = useState<{ score: number; world: string; coins: number; stomps: number; best: number } | null>(null);
  const g = useRef({
    w: newWorld(), phase: "intro" as Phase, sound: true, name: "",
    inp: { l: false, r: false, jump: false, run: false, jumpHit: false, runHit: false },
    au: null as ReturnType<typeof makeAudio> | null,
    load: null as ((w: World) => void) | null,
  });

  useEffect(() => {
    const n = new URLSearchParams(location.search).get("n");
    if (n && okName(n)) { setName(n.trim().slice(0, 24)); setLinked(true); }
    const s = localStorage.getItem(SOUND) !== "off";
    setSound(s); g.current.sound = s;
    g.current.au = makeAudio();
    setCanFull(!!document.fullscreenEnabled);
    const fc = () => setFull(document.fullscreenElement === box.current);
    document.addEventListener("fullscreenchange", fc);
    return () => document.removeEventListener("fullscreenchange", fc);
  }, []);
  const toggleFull = () => {
    if (document.fullscreenElement) document.exitFullscreen?.();
    else box.current?.requestFullscreen?.({ navigationUI: "hide" }).then(() => {
      // a phone in full screen: sideways suits the level (where the browser lets us)
      (screen.orientation as unknown as { lock?: (o: string) => Promise<void> })?.lock?.("landscape").catch(() => {});
    }).catch(() => {});
  };
  useEffect(() => { g.current.name = name.trim(); }, [name]);

  const begin = useCallback(() => {
    const s = g.current;
    if (!okName(s.name)) { setTried(true); return; }   // a real name first (two letters or more)
    s.au?.wake();
    const w = newWorld();
    w.best = Number(localStorage.getItem(BEST)) || 0;
    s.w = w;
    s.phase = "play";
    s.load?.(w);
    if (process.env.NODE_ENV !== "production") (window as unknown as { __run: unknown }).__run = s; // for the test bot
    setPhase("play"); setRes(null);
    stage.current?.focus({ preventScroll: true });
  }, []);

  /* the buttons and keys share one input state */
  const key = useCallback((k: "l" | "r" | "jump" | "run", on: boolean) => {
    const i = g.current.inp;
    if (on && !i[k]) { if (k === "jump") i.jumpHit = true; if (k === "run") i.runHit = true; }
    i[k] = on;
  }, []);

  useEffect(() => {
    const canvas = cv.current!, ctx = canvas.getContext("2d")!, gs = g.current;
    const tilesOver = makeTiles(false), tilesUnder = makeTiles(true);
    const FIRE = { B: "#F4F4F4", b: "#E5322D", D: "#E5322D" }, GOLD = { B: "#FFC81A", b: "#EF3B2D", D: "#8C5A2B" };
    const frames = (tint?: Record<string, string>) => ({
      s: [sprite(STAND, tint), sprite(RUN_A, tint), sprite(RUN_B, tint), sprite(JUMP_F, tint)],
      b: [sprite(tall(STAND), tint), sprite(tall(RUN_A), tint), sprite(tall(RUN_B), tint), sprite(tall(JUMP_F), tint)],
    });
    const spr = {
      plain: frames(), fire: frames(FIRE), gold: frames(GOLD),
      bugA: sprite(BUG_A), bugB: sprite(BUG_B), bugF: sprite(BUG_FLAT), snailA: sprite(SNAIL_A), snailB: sprite(SNAIL_B),
      shell: sprite(SHELL), plantA: sprite(PLANT_A), plantB: sprite(PLANT_B), mush: sprite(MUSH), oneup: sprite(MUSH, { R: "#3BAA4A" }),
      flower: sprite(FLOWER), star: sprite(STAR),
    };
    const fx = (k: Fx) => { if (g.current.sound) g.current.au?.[k](); };
    const music = (on: boolean) => g.current.au?.music(on && g.current.sound, g.current.w.time < 100 || g.current.w.p.star > 0);

    let raf = 0, last = 0, W = 0, H = 0, sc = 1, dpr = 1, K = 1, offY = 0, vw = 0;
    /* a world position on the screen's own pixel grid: things slide one device pixel at a time with the camera, never in
       steps of a whole (3 to 4 pixel) world pixel, so nothing shudders or flickers as the level scrolls (user ask 2026-12-17) */
    const snap = (v: number) => Math.round(v * K) / K;
    const size = () => {
      const r = canvas.getBoundingClientRect();
      dpr = Math.min(2, devicePixelRatio || 1);
      W = r.width; H = r.height;
      canvas.width = Math.round(W * dpr); canvas.height = Math.round(H * dpr);
      // the camera, as close as Mario's: about 22 tiles across on a wide screen (15 on an upright phone), and the ten and
      // a half rows that are played in (the high blocks to the ground); a taller screen shows more sky above
      const fit = Math.min(W / ((W > H ? 22 : 15) * T), H / (10.6 * T));
      // a tile is a whole number of device pixels, so no seams open and close between tiles as the camera moves
      sc = Math.max(1, Math.floor(fit * dpr * T)) / (dpr * T);
      K = sc * dpr;
      offY = H / sc - ROWS * T;
      vw = W / sc;
    };
    size();
    const ro = new ResizeObserver(size); ro.observe(canvas);

    /* ---- the map ---- */
    const at = (lv: Level, c: number, r: number) => {
      if (r < 0 || r >= ROWS) return AIR;
      if (c < 0) return STONE;
      if (c >= lv.cols) return r >= GR ? GROUND : AIR;
      return lv.map[r * lv.cols + c];
    };
    const solidAt = (lv: Level, c: number, r: number) => at(lv, c, r) !== AIR;
    const col = (x: number) => Math.floor(x / T);

    /* move a box across, then up or down, against the tiles; says what it hit */
    type Box2 = { x: number; y: number; w: number; h: number };
    const moveX = (lv: Level, e: Box2, dx: number) => {
      e.x += dx;
      const top = col(e.y + 0.01), bot = col(e.y + e.h - 0.01);
      if (dx > 0) { const c = col(e.x + e.w - 0.01); for (let r = top; r <= bot; r++) if (solidAt(lv, c, r)) { e.x = c * T - e.w; return true; } }
      else if (dx < 0) { const c = col(e.x); for (let r = top; r <= bot; r++) if (solidAt(lv, c, r)) { e.x = (c + 1) * T; return true; } }
      return false;
    };
    const moveY = (lv: Level, e: Box2, dy: number): number[] | null => {
      e.y += dy;
      const l = col(e.x + 0.01), r = col(e.x + e.w - 0.01);
      if (dy > 0) { const rr = col(e.y + e.h - 0.01); if (solidAt(lv, l, rr) || solidAt(lv, r, rr)) { e.y = rr * T - e.h; return [1]; } }
      else if (dy < 0) {
        const rr = col(e.y);
        const hit = [l, r].filter((c) => solidAt(lv, c, rr));
        if (hit.length) { e.y = (rr + 1) * T; const mid = e.x + e.w / 2; hit.sort((a, b) => Math.abs(a * T + 8 - mid) - Math.abs(b * T + 8 - mid)); return [-1, hit[0], rr]; }
      }
      return null;
    };

    /* ---- points ---- */
    const pop = (w: World, x: number, y: number, pts: number | "1UP") => {
      if (pts === "1UP") { w.lives++; fx("oneup"); } else w.score += pts;
      w.pops.push({ x, y, t: 0, text: String(pts) });
    };
    const coin = (w: World) => {
      w.coins++; w.allCoins++; w.score += 200; fx("coin");
      if (w.coins >= 100) { w.coins -= 100; w.lives++; fx("oneup"); w.pops.push({ x: w.p.x, y: w.p.y - 8, t: 0, text: "1UP" }); }
    };
    const chainPts = (n: number) => (n < STOMP.length ? STOMP[n] : "1UP" as const);

    /* ---- a level: start it, at the beginning or the halfway point (the level is rebuilt, so blocks are fresh) ---- */
    const load = (w: World) => {
      const lv = build(w.i);
      w.lv = lv;
      const from = w.checkpoint ? lv.cp : 3;
      w.cpUp = w.checkpoint ? 1 : 0;
      let c = from;
      for (; c < from + 30; c++) if (at(lv, c, GR) === GROUND && at(lv, c + 1, GR) === GROUND && at(lv, c, GR - 1) === AIR && at(lv, c + 1, GR - 1) === AIR) break;
      const p = w.p;
      Object.assign(p, { x: c * T + 3, vx: 0, vy: 0, on: true, face: 1, inv: 0, star: 0, chain: 0, gone: false, cool: 0 });
      p.h = p.size ? 22 : 15; p.y = GR * T - p.h;
      w.cam = Math.max(0, p.x - vw * 0.3);
      w.ents = lv.spawns.filter((s) => s.k === "plant" || s.k === "coin" || s.c > c + 8).map((s) => {
        if (s.k === "bug") return ent("bug", s.c * T, GR * T - 10, 14, 10, { vx: -34 });
        if (s.k === "snail") return ent("snail", s.c * T, GR * T - 12, 14, 12, { vx: -30 });
        if (s.k === "plant") return ent("plant", s.c * T + 9, s.r * T, 14, 16, { base: s.r * T, t: hash(s.c) * 3 });
        return ent("coin", s.c * T + 4, s.r * T + 2, 8, 12);
      });
      w.pops = []; w.bumps.clear();
      w.time = 300; w.fs = 0; w.flagY = 3 * T + 6;
      w.mode = "card"; w.t2 = 2.2;
      music(false);
    };
    g.current.load = load;

    const die = (w: World, fell: boolean) => {
      if (w.mode !== "run") return;
      w.mode = "dying"; w.t2 = fell ? 2.4 : 3;
      const p = w.p;
      p.vy = fell ? 0 : -380; p.vx = 0; p.star = 0; p.inv = 0;
      music(false); fx("die");
      try { navigator.vibrate?.([40, 30, 40]); } catch {}
    };
    const hurt = (w: World) => {
      const p = w.p;
      if (p.inv > 0 || p.star > 0 || w.mode !== "run") return;
      if (p.size > 0) { p.size = 0; p.y += 7; p.h = 15; p.inv = 2; fx("shrink"); return; }
      die(w, false);
    };
    const flip = (w: World, e: Ent, pts: number | "1UP", dir = 1) => {
      if (e.flip || e.dead) return;
      e.flip = true; e.vy = -240; e.vx = 40 * dir; w.stomps++;
      pop(w, e.x + e.w / 2, e.y, pts); fx("kick");
    };
    const over = (w: World) => {
      const s = g.current;
      s.phase = "over"; music(false);
      const best = Math.max(w.score, w.best);
      localStorage.setItem(BEST, String(best));
      setTimeout(() => fx("over"), 300);
      setRes({ score: w.score, world: `${Math.floor(w.i / 4) + 1}-${(w.i % 4) + 1}`, coins: w.allCoins, stomps: w.stomps, best });
      setPhase("over");
    };

    /* ---- what a block gives when hit from below ---- */
    const bump = (w: World, c: number, r: number) => {
      const lv = w.lv, k = at(lv, c, r), idx = r * lv.cols + c, what = lv.box.get(idx), p = w.p;
      if (k !== QBOX && k !== BRICK) { fx("bump"); return; }
      w.bumps.set(idx, 0.14);
      // anything standing on the block is knocked off it
      for (const e of w.ents) if (ENEMY.includes(e.k) && e.k !== "plant" && Math.abs(e.y + e.h - r * T) < 3 && e.x + e.w > c * T && e.x < c * T + T) flip(w, e, 100);
      for (const e of w.ents) if (e.k === "coin" && !e.dead && Math.abs(e.y + e.h - r * T + 2) < 6 && e.x + e.w > c * T && e.x < c * T + T) { e.dead = 1; coin(w); }
      if (k === BRICK && !what) {
        if (p.size > 0) {
          lv.map[idx] = AIR; w.score += 50; fx("brk");
          for (const [vx, vy] of [[-60, -320], [60, -320], [-50, -220], [50, -220]]) w.ents.push(ent("bit", c * T + 6, r * T + 6, 4, 4, { vx, vy, act: true }));
        } else fx("bump");
        return;
      }
      if (typeof what === "object") {                       // a brick full of coins
        what.multi--; coin(w);
        w.ents.push(ent("pop", c * T + 4, r * T - 14, 8, 12, { vy: -300, act: true }));
        if (what.multi <= 0) { lv.map[idx] = USED; lv.box.delete(idx); }
        return;
      }
      lv.map[idx] = USED; lv.box.delete(idx);
      if (!what || what === "coin") { coin(w); w.ents.push(ent("pop", c * T + 4, r * T - 14, 8, 12, { vy: -300, act: true })); return; }
      // a power-up rises out of the block
      const kind: Kind = what === "star" ? "star" : what === "oneup" ? "oneup" : p.size === 0 ? "mush" : "flower";
      w.ents.push(ent(kind, c * T + 1, r * T, 14, 14, { rise: 14, act: true, vx: kind === "flower" ? 0 : kind === "star" ? 70 : 60 }));
      fx("sprout");
    };

    /* ---- one physics step ---- */
    const step = (dt: number) => {
      const s = g.current, w = s.w, p = w.p, lv = w.lv, inp = s.inp;
      if (s.phase !== "play") return;
      w.t += dt;
      for (const q of w.pops) q.t += dt;
      w.pops = w.pops.filter((q) => q.t < 0.9);
      for (const [k, v] of w.bumps) { if (v - dt <= 0) w.bumps.delete(k); else w.bumps.set(k, v - dt); }

      if (w.mode === "card") { w.t2 -= dt; if (w.t2 <= 0) { w.mode = "run"; w.fadeIn = 0.35; music(true); } inp.jumpHit = inp.runHit = false; return; }
      if (w.mode === "dying") {
        w.t2 -= dt;
        if (w.t2 < 2.5) { p.vy = Math.min(FALL * 1.3, p.vy + G * 0.8 * dt); p.y += p.vy * dt; }
        if (w.t2 <= 0) {
          w.lives--;
          if (w.lives <= 0) { over(w); return; }
          p.size = 0; p.h = 15;
          load(w);
        }
        return;
      }
      if (w.mode === "flag") {
        if (w.fs === 0) {                                      // sliding down the pole
          const foot = (GR - 1) * T;
          p.y = Math.min(foot - p.h, p.y + 150 * dt);
          w.flagY = Math.min((GR - 2) * T, w.flagY + 150 * dt);
          if (p.y >= foot - p.h && w.flagY >= (GR - 2) * T) { w.fs = 1; w.t2 = 0.35; p.face = -1; p.x += 12; }
        } else if (w.fs === 1) { w.t2 -= dt; if (w.t2 <= 0) { w.fs = 2; p.face = 1; } }
        else if (w.fs === 2) {                                 // walking into the castle
          p.vy = Math.min(FALL, p.vy + G * dt);
          moveX(lv, p, 70 * dt); p.vx = 70;
          const h = moveY(lv, p, p.vy * dt); p.on = !!h && h[0] === 1; if (h) p.vy = 0;
          p.frame += dt * 8;
          if (p.x >= (lv.castle + 2) * T + 2) { p.gone = true; p.vx = 0; w.fs = 3; fx("clear"); w.t2 = 0.6; }
        } else if (w.fs === 3) {                               // the time left counts into the score
          w.t2 -= dt;
          if (w.t2 <= 0) {
            w.tally += dt;
            while (w.tally > 1 / 90 && w.time > 0) { w.tally -= 1 / 90; w.time = Math.max(0, Math.ceil(w.time) - 1); w.score += 50; if (Math.ceil(w.time) % 4 === 0) fx("tick"); }
            if (w.time <= 0) { w.fs = 4; w.t2 = 1.4; }
          }
        } else { w.t2 -= dt; if (w.t2 <= 0) { w.i++; w.checkpoint = false; load(w); } }
        return;
      }

      /* running */
      w.fadeIn = Math.max(0, w.fadeIn - dt);
      const was = w.time;
      w.time = Math.max(0, w.time - dt / TICK);
      if (was >= 100 && w.time < 100) { music(false); music(true); }
      if (w.time <= 0) { die(w, false); return; }
      // the checkpoint (user ask 2026-12-17): passing its flag raises it, and a life lost after it starts again there
      if (!w.checkpoint && p.x > lv.cp * T + 4) { w.checkpoint = true; fx("check"); w.pops.push({ x: lv.cp * T + 8, y: (GR - 4) * T, t: 0, text: "CHECKPOINT" }); }
      if (w.checkpoint) w.cpUp = Math.min(1, w.cpUp + dt * 2.2);

      // across: walk, run, skid
      const dir = (inp.r ? 1 : 0) - (inp.l ? 1 : 0), max = inp.run ? RUN : WALK;
      if (dir) {
        if (p.vx * dir < 0) p.vx += dir * (p.on ? SKID : ACC) * dt;
        else if (Math.abs(p.vx) < max) p.vx = Math.min(max, Math.abs(p.vx + dir * (inp.run ? ACC_RUN : ACC) * dt)) * dir;
        else p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx) - max, FRIC * dt);
        if (p.on) p.face = dir;
      } else if (p.on) p.vx -= Math.sign(p.vx) * Math.min(Math.abs(p.vx), FRIC * dt);

      // jumping: a buffered press and a little grace after leaving a ledge; higher when held and when running
      if (inp.jumpHit) p.buffer = 0.12;
      inp.jumpHit = false;
      p.coyote = p.on ? 0.08 : Math.max(0, p.coyote - dt);
      p.buffer = Math.max(0, p.buffer - dt);
      if (p.buffer > 0 && (p.on || p.coyote > 0)) {
        p.vy = -(Math.abs(p.vx) > 115 ? JUMP_RUN : JUMP); p.on = false; p.coyote = 0; p.buffer = 0; fx("jump");
      }
      p.vy = Math.min(FALL, p.vy + (inp.jump && p.vy < 0 ? G_HOLD : G) * dt);

      // fire
      p.cool = Math.max(0, p.cool - dt);
      if (inp.runHit && p.size === 2 && p.cool <= 0 && w.ents.filter((e) => e.k === "fire").length < 2) {
        w.ents.push(ent("fire", p.x + (p.face > 0 ? p.w : -6), p.y + 6, 6, 6, { vx: 260 * p.face, vy: 80, act: true }));
        p.cool = 0.2; fx("fire");
      }
      inp.runHit = false;

      if (moveX(lv, p, p.vx * dt)) p.vx = 0;
      if (p.x < w.cam) { p.x = w.cam; p.vx = Math.max(0, p.vx); }
      const hit = moveY(lv, p, p.vy * dt);
      p.on = false;
      if (hit && hit[0] === 1) { p.vy = 0; p.on = true; p.chain = 0; }
      else if (hit && hit[0] === -1) { p.vy = 40; bump(w, hit[1], hit[2]); }
      p.frame += dt * (Math.abs(p.vx) / 9);
      p.inv = Math.max(0, p.inv - dt);
      if (p.star > 0) { p.star -= dt; if (p.star <= 0) { music(false); music(true); } }

      if (p.y > ROWS * T + 10) { die(w, true); return; }

      // the flagpole
      if (p.x + p.w >= lv.flag * T + 6) {
        const pole = (GR - 1) * T - 3 * T, h = 1 - Math.max(0, Math.min(1, (p.y + p.h - 3 * T) / pole));
        const pts = h > 0.92 ? 5000 : h > 0.7 ? 2000 : h > 0.45 ? 800 : h > 0.2 ? 400 : 100;
        pop(w, lv.flag * T + 16, p.y, pts);
        w.mode = "flag"; w.fs = 0; p.x = lv.flag * T + 7 - p.w; p.vx = 0; p.vy = 0; p.star = 0;
        music(false); fx("flag");
        return;
      }

      // the camera follows, never back
      w.cam = Math.min(Math.max(w.cam, p.x - vw * 0.42), lv.end * T - vw);

      /* ---- everything else ---- */
      const ents = w.ents;
      for (const e of ents) {
        if (!e.act) { if (e.x < w.cam + vw + 24) e.act = true; else continue; }
        if (e.flip) { e.vy += G * dt; e.x += e.vx * dt; e.y += e.vy * dt; continue; }
        if (e.dead) { e.dead += dt; continue; }
        switch (e.k) {
          case "bug": case "snail": case "shell": case "mush": case "oneup": case "star": {
            if (e.rise > 0) { const m = Math.min(e.rise, 24 * dt); e.y -= m; e.rise -= m; break; }
            e.vy = Math.min(FALL, e.vy + G * dt);
            if (moveX(lv, e, e.vx * dt)) { e.vx = -e.vx; if (e.k === "shell" && Math.abs(e.x - p.x) < vw) fx("bump"); }
            const h = moveY(lv, e, e.vy * dt);
            e.on = !!h && h[0] === 1;
            if (h) e.vy = e.k === "star" && e.on ? -280 : 0;
            if (e.k === "shell") {
              e.grace = Math.max(0, e.grace - dt);
              if (e.vx === 0 && (e.t += dt) > 7) { e.k = "snail"; e.y -= 2; e.h = 12; e.vx = p.x < e.x ? -30 : 30; e.t = 0; }
            } else e.t += dt;
            break;
          }
          case "flower": if (e.rise > 0) { const m = Math.min(e.rise, 24 * dt); e.y -= m; e.rise -= m; } e.t += dt; break;
          case "plant": {
            // hides in its pipe, rises, bites, sinks; stays down while the runner stands right by the pipe
            e.t += dt;
            const cyc = e.t % 4.4, near = Math.abs(p.x + p.w / 2 - (e.x + 7)) < 26;
            const out = cyc < 1.4 ? 0 : cyc < 2.1 ? (cyc - 1.4) / 0.7 : cyc < 3.7 ? 1 : 1 - (cyc - 3.7) / 0.7;
            if (out === 0 && near) e.t -= dt;
            e.y = e.base - out * 16;
            break;
          }
          case "fire": {
            e.vy = Math.min(320, e.vy + 1300 * dt);
            if (moveX(lv, e, e.vx * dt)) { e.dead = 1; fx("bump"); break; }
            const h = moveY(lv, e, e.vy * dt);
            if (h && h[0] === 1) e.vy = -190; else if (h) e.dead = 1;
            if (e.x < w.cam - 16 || e.x > w.cam + vw + 16) e.dead = 1;
            break;
          }
          case "pop": e.vy += 1100 * dt; e.y += e.vy * dt; if (e.vy > 260) e.dead = 1; break;
          case "bit": e.vy += G * dt; e.x += e.vx * dt; e.y += e.vy * dt; break;
          default: break;
        }
      }

      // enemies meet: walkers turn each other round, a moving shell or a fireball knocks them out
      for (const a of ents) {
        if (!a.act || a.flip || a.dead) continue;
        if (a.k !== "fire" && a.k !== "shell" && a.k !== "bug" && a.k !== "snail") continue;
        for (const b of ents) {
          if (a === b || !b.act || b.flip || b.dead || !ENEMY.includes(b.k)) continue;
          if (b.k === "plant" && b.base - b.y < 5) continue;
          if (!(a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y)) continue;
          if (a.k === "fire") { a.dead = 1; flip(w, b, 200, Math.sign(a.vx)); break; }
          if (a.k === "shell" && a.vx !== 0) { flip(w, b, chainPts(3 + a.chain++), Math.sign(a.vx)); continue; }
          if ((a.k === "bug" || a.k === "snail") && (b.k === "bug" || b.k === "snail") && a.x < b.x) { a.vx = -Math.abs(a.vx); b.vx = Math.abs(b.vx); }
        }
      }

      // the runner meets things
      for (const e of ents) {
        if (!e.act || e.flip || e.dead || e.rise > 0) continue;
        if (!(p.x < e.x + e.w - 1 && p.x + p.w > e.x + 1 && p.y < e.y + e.h && p.y + p.h > e.y + 1)) continue;
        if (e.k === "coin") { e.dead = 1; coin(w); continue; }
        if (e.k === "mush") { e.dead = 1; pop(w, e.x + 7, e.y, 1000); fx("power"); if (!p.size) { p.size = 1; p.y -= 7; p.h = 22; } continue; }
        if (e.k === "flower") { e.dead = 1; pop(w, e.x + 7, e.y, 1000); fx("power"); if (!p.size) { p.y -= 7; p.h = 22; } p.size = 2; continue; }
        if (e.k === "star") { e.dead = 1; pop(w, e.x + 7, e.y, 1000); p.star = 10; fx("power"); music(false); music(true); continue; }
        if (e.k === "oneup") { e.dead = 1; pop(w, e.x + 7, e.y, "1UP"); continue; }
        if (!ENEMY.includes(e.k)) continue;
        if (e.k === "plant") { if (e.base - e.y < 5) continue; if (p.star > 0) flip(w, e, 200); else hurt(w); if (w.mode !== "run") return; continue; }
        if (p.star > 0) { flip(w, e, chainPts(p.chain++), Math.sign(e.x - p.x) || 1); continue; }
        const fromAbove = p.vy > 40 && p.y + p.h - e.y < 9;
        if (e.k === "shell" && e.vx === 0) {             // a still shell: kick it
          e.vx = p.x + p.w / 2 < e.x + e.w / 2 ? 240 : -240; e.grace = 0.25; e.chain = 0;
          pop(w, e.x + 7, e.y, 400); fx("kick");
          if (fromAbove) p.vy = -220;
          continue;
        }
        if (fromAbove) {
          const pts = chainPts(p.chain++);
          if (e.k === "bug") { e.dead = 0.01; e.y += 6; e.h = 4; }
          else if (e.k === "snail") { e.k = "shell"; e.y += 2; e.h = 10; e.vx = 0; e.t = 0; }
          else { e.vx = 0; e.t = 0; }                    // stopping a moving shell
          w.stomps++;
          pop(w, e.x + 7, e.y - 2, pts); fx("stomp");
          p.vy = inp.jump ? -330 : -220;
          try { navigator.vibrate?.(12); } catch {}
          continue;
        }
        if (e.k === "shell" && e.grace > 0) continue;
        hurt(w);
        if (w.mode !== "run") return;
      }
      w.ents = ents.filter((e) => !(e.dead > (e.k === "bug" ? 0.5 : 0)) && e.x > w.cam - 48 && e.y < ROWS * T + 40);
    };

    /* ---- the picture ---- */
    const SKIES = {
      day: { top: "#5FA8F5", bot: "#C4E6FF", city: "#9CC3EE", win: "#C8E0FA", cloud: "#FFFFFF", hill: "#4FB24A" },
      evening: { top: "#3D4C9E", bot: "#F7A27A", city: "#6F5A8E", win: "#FFD38A", cloud: "#FFD9C7", hill: "#3E7F4E" },
      night: { top: "#0A1230", bot: "#24366E", city: "#1B2753", win: "#FFD866", cloud: "#3A4A7A", hill: "#1F4A3A" },
    };
    const mono = getComputedStyle(document.documentElement).getPropertyValue("--sc-mono").trim() || "monospace";

    const drawFlip = (img: HTMLCanvasElement, x: number, y: number, flipX: boolean, flipY = false) => {
      if (!flipX && !flipY) { ctx.drawImage(img, snap(x), snap(y)); return; }
      ctx.save(); ctx.translate(snap(x) + (flipX ? img.width : 0), snap(y) + (flipY ? img.height : 0));
      ctx.scale(flipX ? -1 : 1, flipY ? -1 : 1); ctx.drawImage(img, 0, 0); ctx.restore();
    };
    const drawPlayer = (w: World) => {
      const p = w.p;
      if (p.gone) return;
      // no blinking (user ask 2026-12-17): star mode is simply gold, and after a hit the runner is see-through for a while
      const set = p.star > 0 ? spr.gold : p.size === 2 ? spr.fire : spr.plain;
      ctx.globalAlpha = p.inv > 0 ? 0.5 : 1;
      const f = p.size ? set.b : set.s;
      const img = w.mode === "dying" || (!p.on && w.mode !== "flag") ? f[3] : Math.abs(p.vx) < 5 ? f[0] : f[1 + (Math.floor(p.frame) % 2)];
      drawFlip(img, p.x - 1, p.y + p.h - img.height, p.face < 0);
      ctx.globalAlpha = 1;
    };

    /* the score line along the top, as in the arcade */
    const drawHud = (w: World) => {
      if (g.current.phase !== "play") return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const fs = Math.round(Math.max(10, Math.min(15, W / 44))), y1 = Math.round(fs * 1.5), y2 = Math.round(fs * 2.8);
      const who = (g.current.name.split(/\s+/)[0] || "Player").toUpperCase().slice(0, 12);   // the first name, whole
      const cols: [string, string][] = [
        [who, String(w.score).padStart(6, "0")],
        ["COINS", `◉×${String(w.coins).padStart(2, "0")}`],
        ["WORLD", `${Math.floor(w.i / 4) + 1}-${(w.i % 4) + 1}`],
        ["TIME", w.mode === "card" ? "" : String(Math.ceil(w.time)).padStart(3, "0")],
        ["LIVES", `♥\uFE0E×${w.lives}`],
      ];
      ctx.font = `400 ${fs}px ${mono}`; ctx.textBaseline = "alphabetic"; ctx.textAlign = "left";
      cols.forEach(([a, b], k) => {
        const x = Math.round(W * (0.04 + k * 0.195));
        for (const [t, yy] of [[a, y1], [b, y2]] as [string, number][]) {
          ctx.fillStyle = "rgba(0,0,0,.5)"; ctx.fillText(t, x + 1, yy + 1);
          ctx.fillStyle = "#fff"; ctx.fillText(t, x, yy);
        }
      });
    };

    const draw = () => {
      const s = g.current, w = s.w, lv = w.lv;
      const skyKey = (document.documentElement.dataset.sky as keyof typeof SKIES) || "day";
      const sky = SKIES[skyKey] || SKIES.day;
      const tiles = lv.under ? tilesUnder : tilesOver;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = false;

      if (w.mode === "card" && s.phase === "play") {          // between lives and levels: the world and the lives
        ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H);
        const fs = Math.round(Math.max(14, Math.min(24, W / 26)));
        ctx.globalAlpha = Math.max(0, Math.min(1, (2.2 - w.t2) / 0.3, w.t2 / 0.3));   // the words fade in and out
        ctx.fillStyle = "#fff"; ctx.textAlign = "center"; ctx.textBaseline = "middle"; ctx.font = `400 ${fs}px ${mono}`;
        ctx.fillText(`WORLD ${Math.floor(w.i / 4) + 1}-${(w.i % 4) + 1}`, W / 2, H / 2 - fs * 1.6);
        const img = spr.plain.s[0], k = Math.max(2, Math.round(fs / 7));
        ctx.drawImage(img, Math.round(W / 2 - img.width * k - fs * 0.4), Math.round(H / 2 - (img.height * k) / 2 + fs * 0.4), img.width * k, img.height * k);
        ctx.textAlign = "left"; ctx.fillText(`×  ${w.lives}`, W / 2 + fs * 0.4, H / 2 + fs * 0.4);
        ctx.globalAlpha = 1;
        drawHud(w);
        return;
      }

      // the sky (or the dark, underground), clouds and the city behind
      if (lv.under) { ctx.fillStyle = "#05070f"; ctx.fillRect(0, 0, W, H); }
      else {
        const gr = ctx.createLinearGradient(0, 0, 0, H);
        gr.addColorStop(0, sky.top); gr.addColorStop(1, sky.bot);
        ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);
      }
      ctx.setTransform(sc * dpr, 0, 0, sc * dpr, 0, 0);
      if (!lv.under) {
        ctx.fillStyle = sky.cloud;
        const cx0 = w.cam * 0.2;
        for (let k = Math.floor(cx0 / 170) - 1; k < (cx0 + vw) / 170 + 1; k++) {
          const h = hash(k), x = snap(k * 170 + h * 90 - cx0), y = snap(Math.max(0, offY) + 30 + h * 34);
          ctx.fillRect(x + 6, y, 26, 6); ctx.fillRect(x, y + 6, 40, 6); ctx.fillRect(x + 10, y - 5, 12, 5);
        }
        const bx0 = w.cam * 0.45, base = snap(GR * T + offY);
        for (let k = Math.floor(bx0 / 26) - 1; k < (bx0 + vw) / 26 + 1; k++) {
          const h = hash(k + 7), bw = 18 + Math.round(h * 12), bh = 30 + Math.round(hash(k + 31) * 70), x = snap(k * 26 - bx0);
          ctx.fillStyle = sky.city; ctx.fillRect(x, base - bh, bw, bh);
          ctx.fillStyle = sky.win;
          for (let wy = 5; wy < bh - 6; wy += 7) for (let wx = 3; wx < bw - 3; wx += 5) if (hash(k * 977 + wx * 31 + wy) > 0.45) ctx.fillRect(x + wx, base - bh + wy, 2, 3);
        }
      }

      // the world
      ctx.setTransform(K, 0, 0, K, -Math.round(w.cam * K), Math.round(offY * K));
      const c0 = Math.floor(w.cam / T) - 1, c1 = Math.ceil((w.cam + vw) / T) + 1;

      // hills in front of the city, and the castle at the end
      if (!lv.under) for (let c = c0 - 3; c <= c1 + 2; c++) {
        if (hash(c * 13 + lv.i) < 0.07 && at(lv, c, GR) === GROUND) {
          ctx.fillStyle = sky.hill;
          const h = 10 + Math.round(hash(c) * 14);
          ctx.beginPath(); ctx.moveTo(c * T - 24, GR * T); ctx.quadraticCurveTo(c * T + 8, GR * T - h * 2, c * T + 40, GR * T); ctx.fill();
        }
      }
      if (lv.castle * T < w.cam + vw + 80) {
        const x = lv.castle * T, b = GR * T;
        for (let cx = 0; cx < 5; cx++) for (let r = 1; r <= 2; r++) ctx.drawImage(tiles.brick, x + cx * T, b - r * T);
        for (const cx of [0, 2, 4]) ctx.drawImage(tiles.brick, 0, 0, T, 8, x + cx * T, b - 3 * T + 8, T, 8);
        for (let cx = 1; cx < 4; cx++) for (let r = 3; r <= 4; r++) ctx.drawImage(tiles.brick, x + cx * T, b - r * T);
        for (const cx of [1, 3]) ctx.drawImage(tiles.brick, 0, 0, T, 8, x + cx * T, b - 5 * T + 8, T, 8);
        ctx.fillStyle = "#000";
        ctx.fillRect(x + 2 * T + 2, b - 2 * T + 4, T - 4, 2 * T - 4); ctx.fillRect(x + 2 * T + 4, b - 2 * T + 2, T - 8, 2);
        ctx.fillRect(x + T + 5, b - 4 * T + 4, 5, 8); ctx.fillRect(x + 3 * T + 6, b - 4 * T + 4, 5, 8);
      }

      // plants sit behind their pipes
      for (const e of w.ents) if (e.k === "plant" && !e.flip && e.act) ctx.drawImage(Math.floor(w.t * 4) % 2 ? spr.plantA : spr.plantB, snap(e.x), snap(e.y));

      for (let c = c0; c <= c1; c++) {
        for (let r = 0; r < ROWS; r++) {
          const k = at(lv, c, r);
          if (!k) continue;
          const idx = r * lv.cols + c, x = c * T, b = w.bumps.get(idx), y = r * T - (b ? snap(Math.sin((1 - b / 0.14) * Math.PI) * 5) : 0);
          if (k === GROUND) ctx.drawImage(at(lv, c, r - 1) === GROUND ? tiles.dirt : tiles.top, x, y);
          else if (k === BRICK) ctx.drawImage(tiles.brick, x, y);
          else if (k === QBOX) ctx.drawImage(tiles.q, x, y);
          else if (k === USED) ctx.drawImage(tiles.used, x, y);
          else if (k === STONE) ctx.drawImage(tiles.stone, x, y);
          else {
            const L = k === PIPE_TL || k === PIPE_L, cap = k === PIPE_TL || k === PIPE_TR;
            ctx.fillStyle = "#3BAA4A"; ctx.fillRect(x, y, T, T);
            ctx.fillStyle = L ? "#7EDC7E" : "#24753A"; ctx.fillRect(L ? x + 4 : x + 9, y, 3, T);
            ctx.fillStyle = "#17171c"; ctx.fillRect(L ? x + 1 : x + 14, y, 1, T);
            if (cap) {
              ctx.fillStyle = "#3BAA4A"; ctx.fillRect(L ? x - 1 : x, y, T + 1, 9);
              ctx.fillStyle = L ? "#7EDC7E" : "#24753A"; ctx.fillRect(L ? x + 2 : x + 9, y + 1, 3, 7);
              ctx.fillStyle = "#17171c"; ctx.fillRect(L ? x - 1 : x, y + 8, T + 1, 1); ctx.fillRect(L ? x - 1 : x + 15, y, 1, 9); ctx.fillRect(L ? x - 1 : x, y, T + 1, 1);
            }
          }
        }
      }

      // the checkpoint: a short pole whose grey pennant runs up and turns brand blue once passed
      if (Math.abs(lv.cp * T - w.cam - vw / 2) < vw) {
        const x = lv.cp * T + 7, top = (GR - 3) * T, fy = snap(GR * T - 12 - w.cpUp * (3 * T - 16));
        ctx.fillStyle = "#d9dce4"; ctx.fillRect(x, top, 2, 3 * T);
        ctx.fillStyle = "#8a90a0"; ctx.fillRect(x - 1, top - 3, 4, 4);
        ctx.fillStyle = w.checkpoint ? "#2F55FF" : "#a7acb9";
        ctx.beginPath(); ctx.moveTo(x + 2, fy); ctx.lineTo(x + 14, fy + 5); ctx.lineTo(x + 2, fy + 10); ctx.fill();
      }

      // the flagpole and its flag (with an S on it)
      if (lv.flag * T < w.cam + vw + 16) {
        const x = lv.flag * T + 7;
        ctx.fillStyle = "#9BE07A"; ctx.fillRect(x, 3 * T, 2, (GR - 4) * T);
        ctx.fillStyle = "#2E8B3A"; ctx.beginPath(); ctx.arc(x + 1, 3 * T - 3, 4, 0, Math.PI * 2); ctx.fill();
        const fy = snap(w.flagY);
        ctx.fillStyle = "#fff"; ctx.beginPath(); ctx.moveTo(x, fy); ctx.lineTo(x - 15, fy + 7); ctx.lineTo(x, fy + 14); ctx.fill();
        ctx.fillStyle = "#2F55FF"; ctx.fillRect(x - 7, fy + 4, 4, 2); ctx.fillRect(x - 8, fy + 5, 2, 2); ctx.fillRect(x - 7, fy + 7, 4, 1); ctx.fillRect(x - 4, fy + 8, 1, 2); ctx.fillRect(x - 8, fy + 9, 4, 2);
      }

      // coins, items, enemies
      for (const e of w.ents) {
        if (!e.act && e.k !== "coin") continue;
        const x = snap(e.x), y = snap(e.y);
        if (e.k === "coin" || e.k === "pop") {
          const s2 = Math.abs(Math.cos(w.t * 5 + e.x * 0.05)), cw = Math.max(2, Math.round(8 * s2));
          ctx.fillStyle = "#B98A00"; ctx.fillRect(x + 4 - cw / 2, y, cw, 12);
          ctx.fillStyle = "#FFC81A"; ctx.fillRect(x + 5 - cw / 2, y + 1, Math.max(1, cw - 2), 10);
          if (cw > 4) { ctx.fillStyle = "#FFE27A"; ctx.fillRect(x + 5 - cw / 2, y + 2, 1, 6); }
        } else if (e.k === "bug") drawFlip(e.dead ? spr.bugF : Math.floor(w.t * 7) % 2 ? spr.bugA : spr.bugB, e.x, e.y, e.vx > 0, e.flip);
        else if (e.k === "snail") drawFlip(Math.floor(w.t * 6) % 2 ? spr.snailA : spr.snailB, e.x, e.y, e.vx > 0, e.flip);
        else if (e.k === "shell") drawFlip(spr.shell, e.x, e.y, false, e.flip);
        else if (e.k === "plant") { if (e.flip) drawFlip(spr.plantA, e.x, e.y, false, true); }
        else if (e.k === "mush" || e.k === "oneup" || e.k === "flower" || e.k === "star") {
          // a power-up rising out of its block shows only above the block
          const img = e.k === "mush" ? spr.mush : e.k === "oneup" ? spr.oneup : e.k === "flower" ? spr.flower : spr.star;
          if (e.rise > 0) { const vis = Math.round(14 - e.rise); if (vis > 0) ctx.drawImage(img, 0, 0, img.width, vis, x, y, img.width, vis); }
          else ctx.drawImage(img, x, y);
        } else if (e.k === "fire") {
          ctx.fillStyle = "#FF8A1A"; ctx.fillRect(x, y + 1, 6, 4); ctx.fillRect(x + 1, y, 4, 6);
          ctx.fillStyle = "#FFE27A"; ctx.fillRect(x + 2, y + 2, 2, 2);
        } else if (e.k === "bit") { ctx.fillStyle = "#C65A2E"; ctx.fillRect(x, y, 4, 4); ctx.fillStyle = "#7A3216"; ctx.fillRect(x + 2, y + 2, 2, 2); }
      }
      if (s.phase !== "intro") drawPlayer(w);
      else ctx.drawImage(spr.plain.s[0], 3 * T + 2, GR * T - 15);

      // the points, floating up
      ctx.textAlign = "center"; ctx.textBaseline = "alphabetic"; ctx.font = `bold 8px ${mono}`;
      for (const q of w.pops) {
        const y = q.y - q.t * 26;
        ctx.globalAlpha = Math.min(1, 2 * (1 - q.t / 0.9));
        ctx.fillStyle = "#17171c"; ctx.fillText(q.text, q.x + 0.6, y + 0.6);
        ctx.fillStyle = "#fff"; ctx.fillText(q.text, q.x, y);
      }
      ctx.globalAlpha = 1;

      // the screen fades to black and back (a death, the end of a level, the start of a life), and dims behind the result
      const c01 = (v: number) => Math.max(0, Math.min(1, v));
      const fade = s.phase === "over" ? 0.55 : w.mode === "dying" ? c01((0.5 - w.t2) / 0.5)
        : w.mode === "flag" && w.fs === 4 ? c01((0.7 - w.t2) / 0.7) : w.mode === "run" ? c01(w.fadeIn / 0.35) : 0;
      if (fade > 0) { ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.fillStyle = `rgba(0,0,0,${fade.toFixed(3)})`; ctx.fillRect(0, 0, W, H); }
      drawHud(w);
    };

    const frame = (now: number) => {
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0;
      last = now;
      if (!document.hidden && dt > 0) {
        const n = Math.ceil(dt * 120 - 1e-6);
        for (let i = 0; i < n; i++) step(dt / n);
      }
      draw();
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);

    /* keys */
    const MAP: Record<string, "l" | "r" | "jump" | "run"> = {
      ArrowLeft: "l", a: "l", A: "l", ArrowRight: "r", d: "r", D: "r",
      " ": "jump", ArrowUp: "jump", w: "jump", W: "jump", z: "jump", Z: "jump", k: "jump", K: "jump",
      Shift: "run", x: "run", X: "run", j: "run", J: "run",
    };
    const kd = (e: KeyboardEvent) => {
      const k = MAP[e.key];
      if (g.current.phase !== "play" || !k || (e.target as HTMLElement).tagName === "INPUT") return;
      e.preventDefault();
      if (!e.repeat) key(k, true);
    };
    const ku = (e: KeyboardEvent) => { const k = MAP[e.key]; if (k) key(k, false); };
    const vis = () => { const w = g.current.w; music(!document.hidden && g.current.phase === "play" && w.mode === "run"); };
    const blur = () => { const i = g.current.inp; i.l = i.r = i.jump = i.run = false; };
    addEventListener("keydown", kd); addEventListener("keyup", ku); addEventListener("blur", blur);
    document.addEventListener("visibilitychange", vis);
    return () => {
      cancelAnimationFrame(raf); ro.disconnect(); gs.au?.music(false);
      removeEventListener("keydown", kd); removeEventListener("keyup", ku); removeEventListener("blur", blur);
      document.removeEventListener("visibilitychange", vis);
    };
  }, [key]);

  const toggleSound = () => {
    const s = !sound, st = g.current;
    setSound(s); st.sound = s;
    localStorage.setItem(SOUND, s ? "on" : "off");
    if (s) st.au?.wake();
    st.au?.music(s && st.phase === "play" && st.w.mode === "run", st.w.time < 100 || st.w.p.star > 0);
  };

  /* a touch button: held while a finger is on it */
  const pad = (k: "l" | "r" | "jump" | "run", label: string, text: string) => (
    <button type="button" className={`pg-key pg-key-${k}`} aria-label={label}
      onPointerDown={(e) => { e.preventDefault(); e.currentTarget.setPointerCapture(e.pointerId); key(k, true); }}
      onPointerUp={() => key(k, false)} onPointerCancel={() => key(k, false)} onLostPointerCapture={() => key(k, false)}
      onContextMenu={(e) => e.preventDefault()}>{text}</button>
  );

  const who = name.trim();
  return (
    <section className="pg" aria-labelledby="pg-t" ref={box}>
      <div className="pg-top">
        <h1 id="pg-t" className="sc-label">Super Soconn</h1>
        <p className="sc-label pg-hud">
          <span>A Soconn game</span>
          <button type="button" className="pg-sound" onClick={toggleSound} aria-pressed={sound}>{sound ? "Sound on" : "Sound off"}</button>
          {canFull && <button type="button" className="pg-fs" onClick={toggleFull} aria-pressed={full}>{full ? "Exit full screen" : "Full screen"}</button>}
        </p>
      </div>

      <div ref={stage} className="pg-stage" tabIndex={-1} data-phase={phase}>
        <canvas ref={cv} className="pg-cv" role="img"
          aria-label="Super Soconn: the runner, the level ahead, and the score, coins, world, time and lives along the top" />

        {phase === "intro" && (
          <div className="pg-card">
            <p className="sc-label">A Soconn game</p>
            <h2 className="sc-title">{linked ? `${who}, World 1-1 is waiting.` : "World 1-1 is waiting."}</h2>
            <p className="sc-small">
              Run to the flag at the end of every level. Stomp the bugs, kick the snails’ shells and keep clear of the
              plants in the pipes. Hit the ? blocks for coins, a mushroom that makes you bigger, a fire flower and a star.
              A hundred coins is an extra life. You have three.
            </p>
            {!linked && (
              <label className="pg-name"><span className="sc-label">Who’s playing?</span>
                <input value={name} maxLength={24} placeholder="Your first name" autoComplete="given-name" spellCheck={false}
                  aria-invalid={tried && !okName(name)} aria-describedby="pg-name-hint"
                  onChange={(e) => setName(e.target.value)}
                  onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); begin(); } }} />
                <span id="pg-name-hint" className="pg-name-hint" aria-live="polite">{tried && !okName(name) ? NAME_HINT : "\u00a0"}</span>
              </label>
            )}
            <button type="button" className="sc-pill" onClick={begin}>Start <i aria-hidden="true"><Arrow /></i></button>
          </div>
        )}

        {phase === "over" && res && (
          <div className="pg-card pg-done">
            <p className="sc-label">Game over</p>
            <h2 className="sc-title">{res.score >= res.best && res.score > 0 ? "New best." : res.world !== "1-1" ? `You reached World ${res.world}.` : "One more go?"}</h2>
            <p className="pg-score"><b>{res.score.toLocaleString("en-IN")}</b><small>{who ? `${who}’s score` : "score"}</small></p>
            <dl className="pg-stats">
              <div><dt className="sc-label">World</dt><dd>{res.world}</dd></div>
              <div><dt className="sc-label">Coins</dt><dd>{res.coins}</dd></div>
              <div><dt className="sc-label">Stomped</dt><dd>{res.stomps}</dd></div>
              <div><dt className="sc-label">Your best</dt><dd>{res.best.toLocaleString("en-IN")}</dd></div>
            </dl>
            <div className="pg-acts">
              <button type="button" className="sc-pill" onClick={begin}>Play again <i aria-hidden="true"><Arrow /></i></button>
              <Link className="pg-btn" href="/contact">Start a real project</Link>
            </div>
            <p className="pg-more">
              <a className="sc-label" href="/about/soconn.vcf" download="Soconn Media.vcf">Save the studio’s number</a>
              <Link className="sc-label" href="/about">Back to About</Link>
            </p>
          </div>
        )}
      </div>

      <div className="pg-pad" hidden={phase !== "play"}>
        <div>{pad("l", "Move left", "◀\uFE0E")}{pad("r", "Move right", "▶\uFE0E")}</div>
        <div>{pad("run", "Run, and throw fire", "B")}{pad("jump", "Jump", "A")}</div>
      </div>
      <p className="pg-msg pg-msg-keys">{phase === "play" ? "Arrow keys to move, Space to jump (hold for higher), Shift to run and throw fire." : ""}</p>
      <p className="pg-msg pg-msg-touch">{phase === "play" ? "Hold B to run (and throw fire). Turn your phone sideways for a wider view." : ""}</p>
    </section>
  );
}
