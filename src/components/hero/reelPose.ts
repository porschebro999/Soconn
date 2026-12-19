/* Pure maths for the reel ring (after the reference prompt).
   The loader and the hero are the same scene at two moments:
   - formation 0→1 deals the cards out of one stack around the ring
   - expansion 0→1 opens the small tilted ring into the full carousel
   Nothing else is animated by hand. */

export const SLOTS = 16; // the reference: 16 slots
export const DEAL = 0.3; // share of the formation each card spends moving

/** wrap an angle to [-180, 180): 0 = far centre of the ring, ±180 = nearest the camera */
export const wrap180 = (a: number) => ((((a + 180) % 360) + 360) % 360) - 180;

export function reelAngle(slot: number, spin: number, slots = SLOTS) {
  return wrap180((slot * 360) / slots + spin);
}

export type Scene = { radius: number; perspective: number; tilt: number; roll: number; scale: number };

const START = { radius: 460, perspective: 1000, tilt: -22, roll: -20, scale: 0.52 };
const END = { radius: 1800, perspective: 450, scale: 2.3 };

/** one interpolation from loader (0) to hero (1); `k` scales px values to the viewport */
export function reelScene(expansion: number, k = 1): Scene {
  const e = expansion;
  return {
    radius: (START.radius + (END.radius - START.radius) * e) * k,
    perspective: (START.perspective + (END.perspective - START.perspective) * e) * k,
    tilt: START.tilt * (1 - e),
    roll: START.roll * (1 - e),
    // squared: cards stay small for the first half, then swell as the camera drops in
    scale: START.scale + (END.scale - START.scale) * e * e,
  };
}

export type Pose = { x: number; z: number; yaw: number; appear: number; dealt: number };

/** where a card sits: undealt cards wait in a stack at the front (-180) and swing to their angle */
export function reelPose(angle: number, formation: number, scene: Scene, k = 1): Pose {
  const around = (((angle + 180) % 360) + 360) % 360; // 0..360, deal order
  const order = around / 360;
  const t = Math.max(0, Math.min(1, (formation - order * (1 - DEAL)) / DEAL));
  const dealt = 1 - (1 - t) ** 3; // ease-out cubic
  const placed = -180 + around * dealt;
  const r = (placed * Math.PI) / 180;
  const radius = scene.radius - (1 - dealt) * order * 24 * k; // the stack reads as one card
  return {
    x: -Math.sin(r) * radius,
    z: -Math.cos(r) * radius,
    yaw: placed,
    appear: Math.min(1, t * 2.5), // never show the waiting stack
    dealt,
  };
}

/** CSS cubic-bezier(x1,y1,x2,y2) easing */
export function bezier(x1: number, y1: number, x2: number, y2: number) {
  const cx = 3 * x1, bx = 3 * (x2 - x1) - cx, ax = 1 - cx - bx;
  const cy = 3 * y1, by = 3 * (y2 - y1) - cy, ay = 1 - cy - by;
  const sx = (t: number) => ((ax * t + bx) * t + cx) * t;
  const sy = (t: number) => ((ay * t + by) * t + cy) * t;
  const dx = (t: number) => (3 * ax * t + 2 * bx) * t + cx;
  return (x: number) => {
    if (x <= 0) return 0;
    if (x >= 1) return 1;
    let t = x;
    for (let i = 0; i < 6; i++) {
      const d = dx(t);
      if (Math.abs(d) < 1e-6) break;
      t -= (sx(t) - x) / d;
    }
    return sy(Math.max(0, Math.min(1, t)));
  };
}
export const expansionEase = bezier(0.5, 0, 0.15, 1);
