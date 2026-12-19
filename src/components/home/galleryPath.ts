/* The walk through the film room and its gallery, as plain numbers (no three.js), so the page knows how long the
   pinned section is before the 3D loads. Units are metres; t is screens of scroll into the pinned section.

   The room is measured off /film/room.jpg (2560 × 1440): eye level is the photo's horizon (y 720); its back wall runs
   from the ceiling line (y 380) to the floor (y 1059.5), so 680 px are 3.6 m there, and a 1600 px focal length puts that
   wall 8.47 m from the camera. Both doorways are real openings in that wall; the gallery is one curved corridor behind
   it that leaves through the left doorway and comes back through the right one.

   The walk: the film holds full screen, pulls back into the room (the DOM does this; the 3D matches it exactly), the
   camera walks through the left doorway and on round the gallery without stopping (it slows a little past each work;
   the visitor drags to look at whatever they like), comes out through the right doorway and turns round to where it
   started, the film still playing. */
import { GALLERY } from "@/lib/content";

export const PHOTO = { w: 2560, h: 1440, f: 1600, cx: 1280, cy: 720 };
export const K = 3.6 / 680;                 // metres per photo px on the back wall
export const H = 3.6, EYE = 1.8;
export const BZ = -PHOTO.f * K;             // back wall, room side (-8.47)
export const T = 0.267;                     // its thickness, read off the door jambs in the photo
export const BZ2 = BZ - T;                  // back wall, gallery side
export const RW = 888 * K;                  // room half width (4.70)
export const ZF = 3;                        // front wall, behind the photo's camera: only seen on the way out
export const DOOR = { x0: 2.932, x1: 4.1585, h: 2.7026 };  // both doorways, mirrored: inner and outer jamb, head
export const DC = (DOOR.x0 + DOOR.x1) / 2;  // doorway centre
export const HW = 2.1;                      // corridor half width
export const FOV = (2 * Math.atan(PHOTO.cy / PHOTO.f) * 180) / Math.PI;  // the photo's vertical field of view
export const mx = (x: number) => (x - PHOTO.cx) * K;   // photo px → metres on the back wall
export const my = (y: number) => EYE + (PHOTO.cy - y) * K;

/* the scroll schedule (screens) */
export const T_HOLD = 0.45;                 // the film full screen
export const T_ZOOM = 0.8;                  // pulling back into the room
const T_ROOM = T_HOLD + T_ZOOM + 0.25;      // a beat in the room, then the walk
const SPEED = 9;                            // metres per screen of scroll while walking
const SLOW = 0.5;                           // how much it slows past a work (0.5: half speed)
const END = 0.35;                           // the room again, before the page moves on

type Pt = { x: number; z: number };
const bez = (a: Pt, b: Pt, c: Pt, d: Pt, n: number) => Array.from({ length: n + 1 }, (_, i) => {
  const u = i / n, v = 1 - u;
  return { x: v * v * v * a.x + 3 * v * v * u * b.x + 3 * v * u * u * c.x + u * u * u * d.x, z: v * v * v * a.z + 3 * v * v * u * b.z + 3 * v * u * u * c.z + u * u * u * d.z };
});
const line = (a: Pt, b: Pt) => {
  const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.z - a.z) / 0.05));
  return Array.from({ length: n + 1 }, (_, i) => ({ x: a.x + ((b.x - a.x) * i) / n, z: a.z + ((b.z - a.z) * i) / n }));
};

/* the corridor's centre line: north out of the left doorway, a short jog left, one long sweep right round the far end,
   the mirror image back, and south into the right doorway */
export const R1 = 4, A1 = (50 * Math.PI) / 180, LEG = 1.6;
export const R2 = (DC + R1 * (1 - Math.cos(A1))) / Math.cos(A1);   // closes the loop exactly on the right doorway
function corridor(): Pt[] {
  const segs: [number, number][] = [[LEG, 0], [R1 * A1, -1 / R1], [R2 * (Math.PI / 2 + A1), 1 / R2], [R2 * (Math.PI / 2 + A1), 1 / R2], [R1 * A1, -1 / R1], [LEG, 0]];
  let x = -DC, z = BZ2, th = 0;
  const out: Pt[] = [{ x, z }];
  for (const [len, k] of segs) {
    const n = Math.ceil(len / 0.05), d = len / n;
    for (let i = 0; i < n; i++) { const m = th + (k * d) / 2; x += Math.sin(m) * d; z -= Math.cos(m) * d; th += k * d; out.push({ x, z }); }
  }
  const ex = DC - x, ez = BZ2 - z;   // the last few millimetres of rounding, spread along the way
  out.forEach((p, i) => { const f = i / (out.length - 1); p.x += ex * f; p.z += ez * f; });
  return out;
}

/* one polyline for the whole walk, with its length so far at every point */
function build() {
  const pin = bez({ x: 0, z: 0 }, { x: 0, z: -2.5 }, { x: -DC, z: -3.5 }, { x: -DC, z: -6 }, 60);
  const c = corridor();
  const pout = bez({ x: DC, z: -6 }, { x: DC, z: -3.6 }, { x: 1.3, z: -0.9 }, { x: 0, z: 0 }, 60);
  const parts = [pin, line({ x: -DC, z: -6 }, { x: -DC, z: BZ2 }), c, line({ x: DC, z: BZ2 }, { x: DC, z: -6 }), pout];
  const pts: Pt[] = [];
  const marks: number[] = [];   // index where each part starts
  for (const p of parts) { marks.push(Math.max(0, pts.length - 1)); pts.push(...(pts.length ? p.slice(1) : p)); }
  const S = new Float64Array(pts.length);
  for (let i = 1; i < pts.length; i++) S[i] = S[i - 1] + Math.hypot(pts[i].x - pts[i - 1].x, pts[i].z - pts[i - 1].z);
  // heading as a camera yaw (0 = looking down -z, positive turns left), unwrapped so it never jumps a full turn
  const yaw = new Float64Array(pts.length);
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    let y = i ? Math.atan2(-(b.x - a.x), -(b.z - a.z)) : 0;   // it starts looking straight at the screen, as the photo does
    if (i) while (y - yaw[i - 1] > Math.PI) y -= 2 * Math.PI;
    if (i) while (y - yaw[i - 1] < -Math.PI) y += 2 * Math.PI;
    yaw[i] = y;
  }
  return { pts, S, yaw, len: S[S.length - 1], corr0: S[marks[2]], corr1: S[marks[3]], corrPts: c };
}
export const PATH = build();

function find(s: number) {
  const { S } = PATH;
  s = Math.min(Math.max(s, 0), PATH.len);
  let lo = 0, hi = S.length - 1;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (S[m] <= s) lo = m; else hi = m; }
  return { i: lo, f: S[hi] > S[lo] ? (s - S[lo]) / (S[hi] - S[lo]) : 0 };
}
export function at(s: number) {
  const { i, f } = find(s), a = PATH.pts[i], b = PATH.pts[Math.min(i + 1, PATH.pts.length - 1)];
  const yaw = PATH.yaw[i] + (PATH.yaw[Math.min(i + 1, PATH.pts.length - 1)] - PATH.yaw[i]) * f;
  return { x: a.x + (b.x - a.x) * f, z: a.z + (b.z - a.z) * f, yaw };
}

/* the works: evenly along the long sweep, first on the left (the outer wall), then alternating */
const corrLen = PATH.corr1 - PATH.corr0;
export const STOPS = GALLERY.map((_, i) => {
  const s = 6.6 + (i * (corrLen - 13.2)) / Math.max(1, GALLERY.length - 1);   // all on the long sweep
  return { s: PATH.corr0 + s, side: i % 2 ? 1 : -1 };   // side: -1 left wall, +1 right wall (as you walk)
});

/* one unbroken walk: speed eases up from the room, slows past each work, eases down at the end */
const smooth = (a: number, b: number, x: number) => { const u = Math.min(1, Math.max(0, (x - a) / (b - a))); return u * u * (3 - 2 * u); };
const speed = (s: number) => {
  let v = SPEED * (0.2 + 0.8 * smooth(0, 3, s)) * (0.2 + 0.8 * smooth(0, 3, PATH.len - s));
  for (const st of STOPS) v *= 1 - SLOW * (1 - smooth(1.2, 3.2, Math.abs(s - st.s)));
  return v;
};
const DS = 0.05, TS: number[] = [0];        // time at every 5 cm of the walk
for (let s = DS; s < PATH.len + DS; s += DS) TS.push(TS[TS.length - 1] + DS / speed(s - DS / 2));
export const T_BACK = T_ROOM + TS[TS.length - 1];   // the camera is back where it started
export const TOTAL = T_BACK + END;          // length of the pinned section, in screens

function sAt(t: number) {
  const u = t - T_ROOM;
  if (u <= 0) return 0;
  let lo = 0, hi = TS.length - 1;
  if (u >= TS[hi]) return PATH.len;
  while (hi - lo > 1) { const m = (lo + hi) >> 1; if (TS[m] <= u) lo = m; else hi = m; }
  return Math.min(PATH.len, (lo + (u - TS[lo]) / (TS[hi] - TS[lo])) * DS);
}

/* turning round on the way out: from heading south through the door to facing the screen again (via the left wall) */
const TURN0 = PATH.corr1 + 1.2;
const turnYaw0 = at(TURN0).yaw;

/* the walk's own glance (user ask 2026-12-15): passing a work, the head turns to it of its own accord, as a visitor's
   would: it starts turning a few steps before, follows the work while the walk slows past it (aimed at the work
   itself, at most ~95°, never back over the shoulder), and turns back down the corridor as the work falls behind.
   Nothing stops: the visitor can scroll straight on, or drag anywhere; a drag is on top of the glance, and walking on
   fades the drag back into it (Film.tsx). */
const WORKS = STOPS.map((st) => { const q = at(st.s); return { ...st, x: q.x + Math.cos(q.yaw) * st.side * HW, z: q.z - Math.sin(q.yaw) * st.side * HW }; });
const wrap = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
function glance(s: number, p: { x: number; z: number; yaw: number }, yaw: number) {
  for (const w of WORKS) {
    const d = s - w.s, k = smooth(-3.2, -1.2, d) * (1 - smooth(0.9, 2.5, d));
    if (k <= 0) continue;
    let g = 0;
    for (let n = 0; n < 2; n++) {   // aim from where the turned camera stands (it steps back from the wall it faces)
      const off = Math.sin(g) * (HW - 0.75), cx = p.x + Math.cos(p.yaw) * off, cz = p.z - Math.sin(p.yaw) * off;
      g = Math.max(-1.65, Math.min(1.65, wrap(Math.atan2(-(w.x - cx), -(w.z - cz)) - yaw)));
    }
    return g * k;
  }
  return 0;
}

/* where the camera is at t, with the visitor's own look (yaw off the walk's heading, radians, positive to the left)
   applied inside the gallery. `free` is how far inside it the camera is (0 in the room, where the walk is set, 1 in
   the corridor). Turned towards a wall, the camera also steps back from it, so a work and its label fit on screen. */
export function pose(t: number, look = 0) {
  const s = sAt(t), p = at(s);
  let yaw = p.yaw;
  if (s > TURN0) {
    const u = smooth(0, 1, (s - TURN0) / (PATH.len - TURN0));
    yaw = turnYaw0 + (-2 * Math.PI - turnYaw0) * u;
  } else if (s > 0) {
    // look a little ahead into the curve, easing in from the very first step so the start matches the photo
    const ahead = 0.9 * smooth(0, 1.5, s);
    yaw = at(s + ahead).yaw;
  }
  const free = smooth(PATH.corr0 - 1.5, PATH.corr0 + 0.5, s) * (1 - smooth(PATH.corr1 - 0.5, PATH.corr1 + 1.5, s));
  const g = glance(s, p, yaw), l = (look + g) * free, off = Math.sin(l) * (HW - 0.75);   // the heading's right-hand normal is (cos yaw, -sin yaw)
  return { x: p.x + Math.cos(p.yaw) * off, z: p.z - Math.sin(p.yaw) * off, yaw: yaw + l, free, s, g };
}
