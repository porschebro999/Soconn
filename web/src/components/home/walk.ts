/* The walk after the film: frames rendered in Blender (video/room/walk.py), scrubbed by scroll on a canvas over
   the room. While the screen is in view the film keeps playing on it: each frame's screen corners (walk.json)
   give a perspective transform for the video, so the film stays on the wall as the camera moves. */

export type Walk = { draw: (f: number) => void; frames: number; destroy: () => void };
type Meta = { frames: number; W: number; H: number; quads: [number, number, number][][] };

/* a CSS matrix3d taking the w×h box at the origin onto the quad p (TL, TR, BR, BL) */
export function quadMatrix(w: number, h: number, p: [number, number][]): string {
  const src = [[0, 0], [w, 0], [w, h], [0, h]];
  const A: number[][] = [], b: number[] = [];
  for (let i = 0; i < 4; i++) {
    const [x, y] = src[i], [u, v] = p[i];
    A.push([x, y, 1, 0, 0, 0, -u * x, -u * y]); b.push(u);
    A.push([0, 0, 0, x, y, 1, -v * x, -v * y]); b.push(v);
  }
  // Gaussian elimination with partial pivoting
  for (let c = 0; c < 8; c++) {
    let m = c;
    for (let r = c + 1; r < 8; r++) if (Math.abs(A[r][c]) > Math.abs(A[m][c])) m = r;
    [A[c], A[m]] = [A[m], A[c]]; [b[c], b[m]] = [b[m], b[c]];
    for (let r = c + 1; r < 8; r++) {
      const k = A[r][c] / A[c][c];
      for (let j = c; j < 8; j++) A[r][j] -= k * A[c][j];
      b[r] -= k * b[c];
    }
  }
  const s = new Array(8).fill(0);
  for (let r = 7; r >= 0; r--) {
    let t = b[r];
    for (let j = r + 1; j < 8; j++) t -= A[r][j] * s[j];
    s[r] = t / A[r][r];
  }
  const [a, bb, c, d, e, f, g, hh] = s;
  return `matrix3d(${a},${d},0,${g},${bb},${e},0,${hh},0,0,1,0,${c},${f},0,1)`;
}

export async function createWalk(canvas: HTMLCanvasElement, tv: HTMLElement, room: HTMLElement, base: string): Promise<Walk | null> {
  let meta: Meta;
  try { meta = await (await fetch(`${base}/walk.json`)).json(); } catch { return null; }
  const n = meta.frames;
  const ctx = canvas.getContext("2d", { alpha: false });
  if (!ctx) return null;
  const imgs: (HTMLImageElement | null)[] = new Array(n).fill(null);
  const ok = new Array(n).fill(false);
  let alive = true, want = 0;

  // frames load in passes, coarse to fine (every 8th, then 4th, 2nd, all), so any scroll position soon has a frame near it
  const order: number[] = [];
  for (const step of [8, 4, 2, 1]) for (let i = 1; i < n; i += step) if (!order.includes(i)) order.push(i);
  let next = 0, busy = 0;
  const pump = () => {
    while (alive && busy < 6 && next < order.length) {
      const i = order[next++], im = new Image();
      busy++;
      im.decoding = "async";
      im.onload = () => { busy--; ok[i] = true; imgs[i] = im; if (Math.abs(i - want) < 9) draw(want); pump(); };
      im.onerror = () => { busy--; pump(); };
      im.src = `${base}/walk/f${String(i).padStart(4, "0")}.webp`;
    }
  };
  pump();

  const size = () => {
    const r = room.getBoundingClientRect();
    const dpr = Math.min(1.5, window.devicePixelRatio || 1);
    const w = Math.round(Math.min(r.width * dpr, meta.W * 1.25)), h = Math.round(w * 9 / 16);
    if (canvas.width !== w) { canvas.width = w; canvas.height = h; last = -1; }
  };
  let last = -1;
  const nearest = (f: number) => {
    for (let d = 0; d < n; d++) {
      if (f - d >= 1 && ok[f - d]) return f - d;
      if (f + d < n && ok[f + d]) return f + d;
    }
    return -1;
  };
  function draw(fr: number) {
    want = Math.max(0, Math.min(n - 1, Math.round(fr)));
    size();
    // frame 0 is the room picture under the canvas: show it by hiding the canvas
    const i = want === 0 ? -1 : nearest(want);
    canvas.style.visibility = i > 0 ? "visible" : "hidden";
    if (i > 0 && i !== last) { ctx!.drawImage(imgs[i]!, 0, 0, canvas.width, canvas.height); last = i; }
    // the film on the screen, while all four corners are in front of the camera and some of it is in the picture
    const q = meta.quads[i > 0 ? i : 0];
    const front = q.every((c) => c[2] > 0.4);
    const inView = front && q.some((c) => c[0] > -0.1 && c[0] < 1.1 && c[1] > -0.1 && c[1] < 1.1);
    if (!inView) { tv.style.visibility = "hidden"; return; }
    tv.style.visibility = "";
    if (i <= 0) { tv.style.transform = ""; return; }
    const r = room.getBoundingClientRect();
    // the tv's untransformed box, in room pixels (its layout box is the frame-0 screen)
    const bx = tv.offsetLeft, by = tv.offsetTop, bw = tv.offsetWidth, bh = tv.offsetHeight;
    const pts = q.map((c) => [c[0] * r.width - bx, c[1] * r.height - by] as [number, number]);
    tv.style.transform = quadMatrix(bw, bh, pts);
  }

  return { draw, frames: n, destroy: () => { alive = false; } };
}
