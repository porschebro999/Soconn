/* Shared spatial math for the procedural 3D alpine valley (/scenery):
   One single source of truth for the winding river curve, waterfall drop ledge,
   diagonal whitewater rapids, terrain elevation, and deterministic seeded noise,
   so trees, boulders, grass blades, wildflowers, and water always sit flush together. */

export function hash2(x: number, y: number): number {
  const s = Math.sin(x * 127.1 + y * 311.7) * 43758.5453123;
  return s - Math.floor(s);
}

export function vnoise(x: number, y: number): number {
  const ix = Math.floor(x), iy = Math.floor(y);
  const fx = x - ix, fy = y - iy;
  const ux = fx * fx * (3 - 2 * fx), uy = fy * fy * (3 - 2 * fy);
  const a = hash2(ix, iy), b = hash2(ix + 1, iy);
  const c = hash2(ix, iy + 1), d = hash2(ix + 1, iy + 1);
  return a + (b - a) * ux + (c - a) * uy + (a - b - c + d) * ux * uy;
}

export function fbm(x: number, y: number, oct = 4): number {
  let s = 0, a = 0.5, f = 1;
  for (let i = 0; i < oct; i++) {
    s += a * vnoise(x * f, y * f);
    f *= 2.04;
    a *= 0.5;
  }
  return s;
}

export function smoothstep(e0: number, e1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - e0) / (e1 - e0 || 1e-6)));
  return t * t * (3 - 2 * t);
}

export function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

export function mulberry32(seed: number): () => number {
  let s = seed | 0;
  return () => {
    s = (s + 0x6d2b79f5) | 0;
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Water level landmarks (world units, camera sits near (0, 2.55, 11.4) looking toward (0, 1.35, -8)) */
export const UPPER_Y = 1.28;   // calm winding river surface above the waterfall
export const FALL_Z = 0.2;     // waterfall ledge z position
export const LOWER_Y = 0.12;   // rapids base water level right below the waterfall drop

/* Smooth S-curve centerline of the river / rapids from far saddle (z = -30) to foreground bottom-right (z = 12) */
export function waterCenterX(z: number): number {
  if (z <= FALL_Z) {
    // Upper winding river: far bend slightly left (-1.7), wide sweep right (+1.05 at z=-10), then calmly back toward (+0.45) at ledge
    const u = (z - (-30)) / (FALL_Z - (-30));
    const sBend = -1.65 * (1 - u) + 0.55 * u
      + Math.sin(u * Math.PI * 1.85 - 0.55) * 1.15 * Math.sin(u * Math.PI);
    return sBend;
  }
  // Below waterfall: sweeps diagonally toward the bottom-right foreground corner
  const t = (z - FALL_Z) / 11.0;
  return 0.55 + t * 5.6 + Math.sin(t * Math.PI) * 0.45;
}

/* Half-width of the water channel at z */
export function waterHalfWidth(z: number): number {
  if (z <= FALL_Z) {
    const u = Math.max(0, Math.min(1, (z + 30) / (FALL_Z + 30)));
    return 0.55 + u * 1.15 + Math.sin(u * Math.PI * 2.1 - 0.3) * 0.22;
  }
  const t = (z - FALL_Z) / 11.0;
  return 1.32 + t * 1.45;
}

/* Water surface elevation at z (includes smooth curl over the waterfall lip) */
export function waterSurfaceY(z: number): number {
  if (z <= FALL_Z) return UPPER_Y;
  const d = z - FALL_Z;
  if (d < 1.15) {
    const t = smoothstep(0, 1.15, d);
    return lerp(UPPER_Y, LOWER_Y, t * t);
  }
  // Very gentle downstream slope along the diagonal rapids
  return LOWER_Y - (d - 1.15) * 0.022;
}

/* Complete valley terrain height at (x, z), carving the exact river & rapids bed cleanly */
export function terrainHeight(x: number, z: number): number {
  const cx = waterCenterX(z);
  const hw = waterHalfWidth(z);
  const dx = x - cx;
  const ad = Math.abs(dx);
  const wy = waterSurfaceY(z);

  // Carve smooth riverbank bed
  const bankBlend = smoothstep(hw * 0.65, hw + 2.6, ad);
  const bedDepth = ad < hw ? -0.55 : -0.15;

  // Base meadow rolling hills
  const n = (fbm(x * 0.09 + 3.1, z * 0.09 - 1.7, 3) - 0.48) * 1.25;
  const micro = (vnoise(x * 0.38, z * 0.38) - 0.5) * 0.16;

  // Gentle rise away from the river centerline (left slope rises lushly for foreground wildflowers)
  const distOut = Math.max(0, ad - hw);
  let h = wy + 0.16;

  if (dx < 0) {
    // Left foreground wildflower slope: rises gracefully to sweep across lower-left without blocking the camera
    const fgBoost = smoothstep(-8, 10.0, z);
    h += Math.pow(distOut, 1.08) * (0.20 + 0.09 * fgBoost) + fgBoost * Math.min(1.05, distOut * 0.08);
    // Midground left rounded meadow shoulder behind wildflowers
    const midShoulder = Math.exp(-Math.pow((z + 11) / 8.5, 2)) * smoothstep(1.5, 11, -dx);
    h += midShoulder * 1.95;
  } else {
    // Right lush green bank: rises smoothly into the steep right alpine flank without a sharp ridge seam
    const slope = Math.pow(distOut, 1.06) * 0.26;
    h += slope;
    const farRise = smoothstep(5.5, 18, dx) * (0.45 + 0.55 * smoothstep(6, -16, z));
    h += farRise * Math.pow(Math.max(0, dx - 5.5), 1.24) * 0.14;
  }

  // Subtle rise into the far sunlit saddle meadow behind z = -22
  if (z < -18) {
    h += smoothstep(-18, -34, z) * (1.2 + Math.abs(x) * 0.06);
  }

  // Waterfall cliff drop ledge hugging both sides of the river right at z = FALL_Z
  const ledgeBump = smoothstep(FALL_Z + 1.5, FALL_Z - 1.2, z) * 0.28 * bankBlend;
  h += ledgeBump;

  // Keep flat lush shoulder right at the bank edge before hills climb
  const bankH = h + (n * 0.65 + micro) * smoothstep(0, 2.2, distOut);

  // Smoothly blend river channel bed into banks
  const channelY = wy + bedDepth;
  return lerp(channelY, bankH, bankBlend);
}

/* Returns signed distance margin outside water channel (> 0 means safe dry land) */
export function landMargin(x: number, z: number): number {
  return Math.abs(x - waterCenterX(z)) - waterHalfWidth(z);
}
