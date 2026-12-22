/* The film room and its gallery as one 3D space (the walk itself is in ./galleryPath), in one set of materials after
   the user's references (2026-12-15): warm board-formed concrete walls and ceiling, dark slate tiles in running bond,
   recessed light coves. The room keeps the photo's geometry (its camera, screen and doorways), and /film/room.jpg is a
   render of this room from that camera, so the page can swap from the DOM room to this canvas without a seam.
   The doorways open into one curved corridor, planted along both walls with grass and flowers in the brand's colours;
   the works hang in flat bays of its walls, each with a printed placard beside it. The visitor drags to look around.
   One WebGL canvas, drawn only when something changed (or, in the room, when the film has a new frame). */
import * as THREE from "three";
import type { GalleryWork } from "@/lib/content";
import { PHOTO, H, EYE, BZ, BZ2, RW, ZF, DOOR, DC, HW, FOV, mx, my, PATH, STOPS, at, pose } from "./galleryPath";

export type View = { fw: number; fh: number; x: number; y: number; w: number; h: number };
export type Gallery = {
  setView(v: View): void;                           // the DOM room's crop and zoom, in its own pixels
  setTime(t: number): void;                         // screens into the pinned section
  resize(): void;
  look(yaw: number, pitch: number): void;          // the visitor's own look, eased to (radians)
  free(): number;                                   // 0 in the room, 1 in the gallery, where the look applies
  focus(): number;                                  // the work in the middle of the view, close enough to read, or -1
  pick(clientX: number, clientY: number): number;   // work index, -2 for the film screen, -1 for nothing
  rectOf(i: number): DOMRect;                       // a work's on-screen box, for the click animation
  hide(i: number, hidden: boolean): void;
  dispose(): void;
};

const TILE = 197 * (3.6 / 680);          // one repeat of the wall texture, 1.04 m
const FT = 3.6;                          // one repeat of the slate floor (8 rows of 0.45 m tiles, seamless), m
const C = (r: number, g: number, b: number) => new THREE.Color(`rgb(${r},${g},${b})`);
const CEIL = C(158, 146, 128), LINTEL = C(122, 110, 94);   // the ceiling's concrete, a shade under the walls
const ART_Y = 1.85;                      // centre of each work, a little above eye level

export function createGallery(canvas: HTMLCanvasElement, video: HTMLVideoElement, works: GalleryWork[],
  screen: { x: number; y: number; w: number; h: number }, onReady: () => void): Gallery {
  let raf = 0, vfc = 0, dead = false, warmed = false, t = 0;
  const isCoarse = matchMedia("(pointer: coarse)").matches;
  // Use native Retina resolution (up to 3x on phones, 2x on desktop) within a safe framebuffer pixel budget
  // so small placard serif/mono text stays razor-sharp when the full artwork + placard fit on portrait screens.
  const pxRatio = (w = canvas.clientWidth, h = canvas.clientHeight) => {
    const raw = Math.min(devicePixelRatio, isCoarse ? 3 : 2);
    const maxPx = isCoarse ? 3.0e6 : 3.8e6;
    return w && h ? Math.min(raw, Math.sqrt(maxPx / (w * h))) : Math.min(raw, 2);
  };
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.debug.checkShaderErrors = process.env.NODE_ENV !== "production"; // reading the log makes the page wait for the card
  renderer.setPixelRatio(pxRatio());
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  const scene = new THREE.Scene();
  scene.background = CEIL;
  const camera = new THREE.PerspectiveCamera(FOV, PHOTO.w / PHOTO.h, 0.05, 120);
  camera.rotation.order = "YXZ";
  let view: View = { fw: 16, fh: 9, x: 0, y: 0, w: 16, h: 9 };

  const aniso = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  let need = 0;   // the room's own pictures: the canvas takes over from the page only once they are in
  const tex = (src: string, essential = false) => {
    if (essential) need++;
    const done = () => { draw(); if (essential && --need === 0 && !dead) warm(); };
    const x = new THREE.Texture();
    /* unpacked off the main thread: a plain image is unpacked while the page waits (half a second for this room) */
    fetch(src).then((r) => (r.ok ? r.blob() : Promise.reject(r.status)))
      .then((b) => createImageBitmap(b, { imageOrientation: "flipY", premultiplyAlpha: "none", colorSpaceConversion: "none" }))
      .then((bmp) => { x.image = bmp; x.flipY = false; })
      .catch(() => new THREE.ImageLoader().loadAsync(src).then((img) => { x.image = img; }))
      .then(() => { if (!dead) { x.needsUpdate = true; done(); } }, done);
    x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = aniso;
    return x;
  };
  const wallTex = tex("/film/gallery-wall.jpg", true);
  wallTex.wrapS = wallTex.wrapT = THREE.RepeatWrapping;
  const floorTex = tex("/film/gallery-floor.webp", true);
  floorTex.wrapS = floorTex.wrapT = THREE.RepeatWrapping;
  floorTex.repeat.set(1 / FT, 1 / FT);

  /* concrete: texture coordinates in metres (v is the height on a wall), a broad second tone so the repeat never shows,
     and a little shade where a wall meets the floor and the ceiling */
  const surf = (tint: THREE.Color, wall: boolean) => new THREE.ShaderMaterial({
    side: THREE.DoubleSide,
    uniforms: { uMap: { value: wallTex }, uTint: { value: tint }, uRep: { value: new THREE.Vector2(1 / TILE, 1 / H) }, uAo: { value: wall ? 1 : 0 } },
    vertexShader: `varying vec2 vM; void main(){ vM = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.); }`,
    fragmentShader: `uniform sampler2D uMap; uniform vec3 uTint; uniform vec2 uRep; uniform float uAo; varying vec2 vM;
      void main(){
        vec3 c = texture2D(uMap, vM * uRep).rgb;
        if (uAo < .5) c = mix(vec3(.36, .31, .25), c, .12);   // the ceiling: the same concrete, cast smooth, no boards
        c *= uTint;
        c *= .93 + .16 * texture2D(uMap, vM * vec2(.061, .047) + .37).r;
        if (uAo > .5) c *= mix(.8, 1., smoothstep(0., 1.2, vM.y)) * mix(1., .84, smoothstep(2.7, 3.6, vM.y));
        gl_FragColor = vec4(c, 1.);
        #include <colorspace_fragment>
      }`,
  });
  const concrete = surf(new THREE.Color(1, 1, 1), true);
  const ceiling = surf(new THREE.Color(0.86, 0.86, 0.85), false);
  const floor = new THREE.MeshBasicMaterial({ map: floorTex, side: THREE.DoubleSide });

  // a quad from four corners (counter-clockwise seen from its front), with its texture coordinates in metres
  const quad = (p: number[][], uv: number[][]) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(p.flat(), 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv.flat(), 2));
    g.setIndex([0, 1, 2, 0, 2, 3]);
    return g;
  };
  const add = (g: THREE.BufferGeometry, m: THREE.Material) => { const o = new THREE.Mesh(g, m); scene.add(o); return o; };
  // a vertical wall piece from (x0,z0) to (x1,z1), y0..y1; u runs along it in metres from `u0`
  const wall = (x0: number, z0: number, x1: number, z1: number, y0: number, y1: number, m: THREE.Material, u0 = 0) => {
    const L = Math.hypot(x1 - x0, z1 - z0);
    return add(quad([[x0, y0, z0], [x1, y0, z1], [x1, y1, z1], [x0, y1, z0]], [[u0, y0], [u0 + L, y0], [u0 + L, y1], [u0, y1]]), m);
  };
  const flat = (x0: number, x1: number, z0: number, z1: number, y: number, m: THREE.Material) =>
    add(quad([[x0, y, z0], [x1, y, z0], [x1, y, z1], [x0, y, z1]], [[x0, z0], [x1, z0], [x1, z1], [x0, z1]]), m);

  /* ---------- the room ---------- */
  const { x0: D0, x1: D1, h: DH } = DOOR;
  // back wall, room side, around the two doorways
  wall(-RW, BZ, -D1, BZ, 0, H, concrete, -RW); wall(-D1, BZ, -D0, BZ, DH, H, concrete, -D1);
  wall(-D0, BZ, D0, BZ, 0, H, concrete, -D0); wall(D0, BZ, D1, BZ, DH, H, concrete, D0); wall(D1, BZ, RW, BZ, 0, H, concrete, D1);
  // side walls and the front wall
  wall(-RW, ZF, -RW, BZ, 0, H, concrete); wall(RW, BZ, RW, ZF, 0, H, concrete); wall(RW, ZF, -RW, ZF, 0, H, concrete);
  flat(-RW, RW, BZ, ZF, 0, floor);
  flat(-RW, RW, BZ, ZF, H, ceiling);
  // the doorways: jambs and head through the wall's thickness, and the threshold
  const lintel = new THREE.MeshBasicMaterial({ color: LINTEL, side: THREE.DoubleSide });
  for (const s of [-1, 1]) {
    wall(s * D0, BZ, s * D0, BZ2, 0, DH, concrete); wall(s * D1, BZ, s * D1, BZ2, 0, DH, concrete);
    flat(Math.min(s * D0, s * D1), Math.max(s * D0, s * D1), BZ2, BZ, DH, lintel);
    flat(Math.min(s * D0, s * D1), Math.max(s * D0, s * D1), BZ2, BZ, 0, floor);
    // the back wall's gallery side, where the corridor begins
    const a = s * (DC + HW), b = s * (DC - HW);
    wall(a, BZ2, s * D1, BZ2, 0, H, concrete); wall(s * D1, BZ2, s * D0, BZ2, DH, H, concrete); wall(s * D0, BZ2, b, BZ2, 0, H, concrete);
  }

  // the film: the same <video> the page plays, on the screen in the photo (its poster until the film has a frame)
  // the picture stands 2 cm proud of the wall in a thin black bezel, scaled about the photo's camera so it still lands
  // exactly where the page's <video> sits on room.jpg
  const SZ = BZ + 0.02, k = SZ / BZ;
  const sx0 = mx(screen.x * PHOTO.w) * k, sx1 = mx((screen.x + screen.w) * PHOTO.w) * k;
  const sy0 = EYE + (my((screen.y + screen.h) * PHOTO.h) - EYE) * k, sy1 = EYE + (my(screen.y * PHOTO.h) - EYE) * k;
  const bezel = new THREE.MeshBasicMaterial({ color: 0x111214 }), BW = 0.03;
  for (const [x, y, w, h] of [[(sx0 + sx1) / 2, sy1 + BW / 2, sx1 - sx0 + 2 * BW, BW], [(sx0 + sx1) / 2, sy0 - BW / 2, sx1 - sx0 + 2 * BW, BW],
    [sx0 - BW / 2, (sy0 + sy1) / 2, BW, sy1 - sy0], [sx1 + BW / 2, (sy0 + sy1) / 2, BW, sy1 - sy0]]) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.045), bezel); m.position.set(x, y, BZ + 0.0225); scene.add(m);
  }
  add(new THREE.PlaneGeometry(sx1 - sx0, sy1 - sy0).translate((sx0 + sx1) / 2, (sy0 + sy1) / 2, SZ - 0.001), bezel);   // behind the picture
  const vtex = new THREE.VideoTexture(video); vtex.colorSpace = THREE.SRGBColorSpace;
  const poster = tex("/film/poster.webp", true);
  const screenMat = new THREE.MeshBasicMaterial({ map: video.readyState >= 2 ? vtex : poster });
  const scr = add(quad([[sx0, sy0, SZ], [sx1, sy0, SZ], [sx1, sy1, SZ], [sx0, sy1, SZ]], [[0, 0], [1, 0], [1, 1], [0, 1]]), screenMat);
  const onData = () => { if (screenMat.map !== vtex) { screenMat.map = vtex; screenMat.needsUpdate = true; } draw(); };
  video.addEventListener("loadeddata", onData);

  // the lights: coves recessed into the ceiling, a white tube down the middle and the cove's sides lit by it
  const glow = (() => {
    const c = document.createElement("canvas"); c.width = 1024; c.height = 64;
    const g = c.getContext("2d")!;
    // the cove's two sides, lit from the tube between them, then the diffuser down the middle
    const side = g.createLinearGradient(0, 0, 0, 64);
    side.addColorStop(0, "#8f8270"); side.addColorStop(0.22, "#e9dfcc"); side.addColorStop(0.78, "#e9dfcc"); side.addColorStop(1, "#a89a85");
    g.fillStyle = side; g.fillRect(0, 0, 1024, 64);
    g.filter = "blur(4px)"; g.fillStyle = "#fffaf0"; g.fillRect(4, 16, 1016, 32);
    g.filter = "none"; g.fillStyle = "#ffffff"; g.fillRect(8, 21, 1008, 22);
    const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace; x.anisotropy = aniso; return x;
  })();
  const barMat = new THREE.MeshBasicMaterial({ map: glow, side: THREE.DoubleSide });
  const bar = (x: number, z: number, yaw: number, len: number, wide: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(len, wide), barMat);
    m.rotation.set(Math.PI / 2, yaw, 0, "YXZ"); m.position.set(x, H - 0.004, z); scene.add(m);
  };
  for (const z of [-7.4, -5.6, -3.8, -2, -0.2, 1.6]) bar(0, z, 0, 2 * RW - 0.8, 0.3);   // two in view from where the room comes to rest

  /* ---------- the corridor ---------- */
  const cp = PATH.corrPts;
  const nrm = cp.map((p, i) => {
    const a = cp[Math.max(0, i - 1)], b = cp[Math.min(cp.length - 1, i + 1)];
    const dx = b.x - a.x, dz = b.z - a.z, l = Math.hypot(dx, dz) || 1;
    return { x: -dz / l, z: dx / l };   // the right-hand normal
  });
  const cs: number[] = [PATH.corr0];   // distance along the walk at each corridor point
  for (let i = 1; i < cp.length; i++) cs.push(cs[i - 1] + Math.hypot(cp[i].x - cp[i - 1].x, cp[i].z - cp[i - 1].z));

  /* each work hangs in a flat bay: around its stop the curved wall runs straight along the tangent, so the frame and its
     label share one plane square to the viewer, and the wall eases back into the curve over 1.5 m either side */
  const LW = 1.5, LH = 1.3, GAPX = 0.24, BORDER = 0.075;   // placard size, its gap from the frame, the frame's width (m)
  const dims = works.map((w) => {
    const tall = w.h > w.w, fh = tall ? 1.75 : 1.35, fw = fh * (w.w / w.h);
    return { tall, fh, fw, span: fw + 2 * BORDER + GAPX + LW };
  });
  const bays = STOPS.map((st, i) => {
    const q = at(st.s), nr = { x: Math.cos(q.yaw), z: -Math.sin(q.yaw) };
    return { s: st.s, side: st.side, half: dims[i].span / 2 + 0.3, x: q.x + nr.x * st.side * HW, z: q.z + nr.z * st.side * HW,
      tx: -Math.sin(q.yaw), tz: -Math.cos(q.yaw), ry: Math.atan2(-nr.x * st.side, -nr.z * st.side) };
  });
  const smooth = (u: number) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  // the foot of the wall on `side` at corridor point i
  const wallFoot = (i: number, side: number) => {
    let x = cp[i].x + nrm[i].x * side * HW, z = cp[i].z + nrm[i].z * side * HW;
    for (const b of bays) {
      if (b.side !== side) continue;
      const w = 1 - smooth((Math.abs(cs[i] - b.s) - b.half) / 1.5);
      if (w <= 0) continue;
      const d = (x - b.x) * b.tx + (z - b.z) * b.tz;
      x += (b.x + b.tx * d - x) * w; z += (b.z + b.tz * d - z) * w;
    }
    return { x, z };
  };
  const edges = [-1, 1].map((side) => cp.map((_, i) => wallFoot(i, side)));
  const ribbon = (e: { x: number; z: number }[]) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    let u = 0;
    e.forEach((p, i) => {
      if (i) u += Math.hypot(p.x - e[i - 1].x, p.z - e[i - 1].z);
      pos.push(p.x, 0, p.z, p.x, H, p.z); uv.push(u, 0, u, H);
      if (i) { const k = i * 2; idx.push(k - 2, k, k + 1, k - 2, k + 1, k - 1); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  };
  add(ribbon(edges[0]), concrete); add(ribbon(edges[1]), concrete);
  // floor and ceiling between the walls, texture coordinates in metres on the same world grid as the room's, so the
  // studio's slate runs on through both doorways and round the whole corridor as one floor, with no seam anywhere
  const strip = (y: number) => {
    const pos: number[] = [], uv: number[] = [], idx: number[] = [];
    cp.forEach((_, i) => {
      for (const e of edges) {
        pos.push(e[i].x, y, e[i].z);
        uv.push(e[i].x, e[i].z);
      }
      if (i) { const k = i * 2; idx.push(k - 2, k + 1, k, k - 2, k - 1, k + 1); }
    });
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2));
    g.setIndex(idx);
    return g;
  };
  add(strip(H), ceiling);
  add(strip(0), floor);
  for (let s = 0.6; s < PATH.corr1 - PATH.corr0; s += 1.2) { const q = at(PATH.corr0 + s); bar(q.x, q.z, q.yaw, 2.8, 0.09); }

  /* ---------- the planting: grass along the foot of every wall, with cornflowers, poppies and coreopsis in it ----------
     (the brand's blue, red and yellow). Grass and flowers are crossed upright cards over a strip of turf, so they stand
     up from any side. Everything is in three meshes, one per texture. */
  const plant = (src: string) => {
    const x = tex(src, true); x.wrapS = THREE.RepeatWrapping;
    return new THREE.MeshBasicMaterial({ map: x, alphaTest: 0.5, side: THREE.DoubleSide });
  };
  const grassMat = plant("/film/grass.webp"), turfMat = plant("/film/turf.webp"), flowerMat = plant("/film/flowers.webp");
  const bufs = new Map<THREE.Material, { pos: number[]; uv: number[]; idx: number[] }>();
  const card = (m: THREE.Material, p: number[][], uv: number[][]) => {   // a quad; p and uv counter-clockwise
    let b = bufs.get(m); if (!b) bufs.set(m, (b = { pos: [], uv: [], idx: [] }));
    const k = b.pos.length / 3;
    b.pos.push(...p.flat()); b.uv.push(...uv.flat()); b.idx.push(k, k + 1, k + 2, k, k + 2, k + 3);
  };
  let seed = 11;
  const rnd = (a = 0, b = 1) => { seed = (seed * 16807) % 2147483647; return a + ((seed - 1) / 2147483646) * (b - a); };
  // two crossed upright quads at (x, z), w wide and h tall, showing [u0, u1] × [v0, v1] of the texture
  const tuft = (m: THREE.Material, x: number, z: number, w: number, h: number, u0: number, u1: number, v0 = 0, v1 = 1) => {
    const a = rnd(0, Math.PI);
    for (const t of [a, a + Math.PI / 2]) {
      const dx = (Math.cos(t) * w) / 2, dz = (Math.sin(t) * w) / 2;
      card(m, [[x - dx, 0, z - dz], [x + dx, 0, z + dz], [x + dx, h, z + dz], [x - dx, h, z - dz]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
    }
  };
  // a bed along a wall: `line` is the foot of the wall, each point with its normal into the room; `width` its depth there
  // (wavy on its inner edge)
  type Foot = { x: number; z: number; nx: number; nz: number };
  const bed = (line: Foot[], width: (p: Foot) => number = () => 0.55) => {
    let u = 0, next = 0, nextFlower = rnd(0.6, 2), wq = 0;
    line.forEach((p, i) => {
      const step = i ? Math.hypot(p.x - line[i - 1].x, p.z - line[i - 1].z) : 0;
      u += step;
      const w = width(p) * (0.85 + 0.18 * Math.sin(u * 1.7) + 0.1 * Math.sin(u * 4.3));
      if (i) {
        const q = line[i - 1], u0 = (u - step) / 1.2, u1 = u / 1.2;
        card(turfMat, [[q.x + q.nx * 0.01, 0.003, q.z + q.nz * 0.01], [p.x + p.nx * 0.01, 0.003, p.z + p.nz * 0.01],
          [p.x + p.nx * w, 0.003, p.z + p.nz * w], [q.x + q.nx * wq, 0.003, q.z + q.nz * wq]], [[u0, 0], [u1, 0], [u1, 1], [u0, 1]]);
      }
      wq = w;
      while (next <= u) {   // clumps from an atlas of 8 (4 × 2, each 1.5 : 1), more of them where the bed is deeper
        for (let k = Math.ceil(w / 0.55); k > 0; k--) {
          const d = rnd(0.04, w - 0.05), ch = rnd() < 0.15 ? rnd(0.55, 0.75) : rnd(0.28, 0.5), c = Math.floor(rnd(0, 8));
          // each cell a few texels in from its edges, so no mip level bleeds the next clump's roots onto its top
          tuft(grassMat, p.x + p.nx * d, p.z + p.nz * d, ch * 1.5, ch, (c % 4) / 4 + 0.006, (c % 4 + 1) / 4 - 0.006, c < 4 ? 0.503 : 0.003, c < 4 ? 0.985 : 0.485);
        }
        next += rnd(0.14, 0.26);
      }
      if (u >= nextFlower) {   // atlas: blue, red, yellow across, two of each down, every cell 1 : 2
        const c = Math.floor(rnd(0, 3)), r = rnd() < 0.5 ? 0 : 0.5, h = rnd(0.5, 0.8), d = rnd(0.12, w - 0.1);
        tuft(flowerMat, p.x + p.nx * d, p.z + p.nz * d, h / 2, h, c / 3 + 0.004, (c + 1) / 3 - 0.004, r + 0.002, r + 0.498);
        nextFlower = u + rnd(0.8, 2.2);
      }
    });
  };
  // the room's side walls, front to back: narrow at the back wall, deepest a third of the way in, as in the reference
  for (const s of [-1, 1]) {
    const line: Foot[] = [];
    for (let z = ZF - 0.02; z > BZ; z -= 0.1) line.push({ x: s * RW, z, nx: -s, nz: 0 });
    bed(line, (p) => (p.z < -4 ? 0.7 + 1.1 * ((p.z - BZ) / (-4 - BZ)) : 1.8 - 0.7 * ((p.z + 4) / (ZF + 4))));
  }
  // both walls of the corridor
  edges.forEach((e, k) => {
    const side = k ? 1 : -1;
    bed(e.map((p, i) => {
      const a = e[Math.max(0, i - 1)], b = e[Math.min(e.length - 1, i + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1;
      return { x: p.x, z: p.z, nx: (side * (b.z - a.z)) / l, nz: (-side * (b.x - a.x)) / l };   // into the corridor
    }));
  });
  bufs.forEach((b, m) => {
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(b.pos, 3));
    g.setAttribute("uv", new THREE.Float32BufferAttribute(b.uv, 2));
    g.setIndex(b.idx);
    add(g, m);
  });

  /* ---------- the works: a white frame and, beside it, a printed placard, in the same flat bay, each casting a soft
     shadow on the wall ---------- */
  const css = getComputedStyle(document.documentElement);
  const serif = css.getPropertyValue("--font-serif").trim() || "Georgia, serif";
  const mono = css.getPropertyValue("--font-geist-mono").trim() || "ui-monospace, monospace";
  const frameMat = new THREE.MeshBasicMaterial({ color: 0xf3f3f1 });
  const cardEdge = new THREE.MeshBasicMaterial({ color: 0x1b1b1c });
  const shadowMat = (() => {
    const c = document.createElement("canvas"); c.width = c.height = 256;
    const g = c.getContext("2d")!;
    g.filter = "blur(18px)"; g.fillStyle = "rgba(40,30,20,.55)"; g.fillRect(40, 40, 176, 176);
    const x = new THREE.CanvasTexture(c); x.colorSpace = THREE.SRGBColorSpace;
    return new THREE.MeshBasicMaterial({ map: x, transparent: true, depthWrite: false });
  })();
  const shadow = (w: number, h: number, x: number, y: number) => {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w * 1.45 + 0.05, h * 1.45 + 0.05), shadowMat);   // the blur takes 30% of the canvas
    m.position.set(x + 0.015, y - 0.045, -0.027); return m;
  };
  const items = works.map((w, i) => {
    const { tall, fh, fw, span } = dims[i], b = bays[i];
    const g = new THREE.Group();   // centred on the stop, 3 cm out from the bay's wall, facing the corridor
    g.position.set(b.x + Math.sin(b.ry) * 0.03, ART_Y, b.z + Math.cos(b.ry) * 0.03); g.rotation.y = b.ry;
    const fx = -span / 2 + fw / 2 + BORDER, lx = span / 2 - LW / 2, ly = -fh / 2 - BORDER + LH / 2;
    const frame = new THREE.Mesh(new THREE.BoxGeometry(fw + 2 * BORDER, fh + 2 * BORDER, 0.05), frameMat);
    const img = new THREE.Mesh(new THREE.PlaneGeometry(fw, fh), new THREE.MeshBasicMaterial({ map: tex(w.img) }));
    frame.position.x = fx; img.position.set(fx, 0, 0.026);
    // the placard: a 14 mm panel, its bottom level with the frame's
    const face = new THREE.MeshBasicMaterial({ map: placard(w, i) });
    const card = new THREE.Mesh(new THREE.BoxGeometry(LW, LH, 0.014), [cardEdge, cardEdge, cardEdge, cardEdge, face, cardEdge]);
    card.position.set(lx, ly, -0.016);
    g.add(shadow(fw + 2 * BORDER, fh + 2 * BORDER, fx, 0), shadow(LW, LH, lx, ly), frame, img, card); scene.add(g);
    return { g, img, fw, fh, span, tall };
  });

  // the placard's face (user ask 2026-12-15: sharper and easier to read, after the dark prompt card): white serif on
  // near-black at 1600 px a metre, on a 1.5 m card. Faced from the corridor a metre is ~210 px on a 1366 px laptop, so
  // the name lands near 40 px, the sentence near 18 px and the smallest label near 10 px. It says less than before:
  // number and status, the name, what and where, the story in as many whole sentences as fit (the whole of it is a click away), what
  // we did and the address
  function placard(w: GalleryWork, i: number) {
    const maxTex = renderer.capabilities.maxTextureSize || 2048;
    const D = Math.min(isCoarse ? 1024 : 1280, Math.floor(maxTex / 1.5)), K = D / 1600;
    const W = Math.round(LW * D), Hh = Math.round(LH * D), P = Math.round(124 * K), inner = W - 2 * P;
    const c = document.createElement("canvas"); c.width = W; c.height = Hh;
    const g = c.getContext("2d")! as CanvasRenderingContext2D & { letterSpacing: string };
    g.imageSmoothingEnabled = true;
    g.imageSmoothingQuality = "high";
    const x = new THREE.CanvasTexture(c);
    x.colorSpace = THREE.SRGBColorSpace;
    x.anisotropy = aniso;
    // LinearMipmapNearestFilter picks the single sharpest mip level instead of trilinear-blurring thin text strokes.
    x.minFilter = THREE.LinearMipmapNearestFilter;
    x.magFilter = THREE.LinearFilter;
    const pad = (n: number) => String(n).padStart(2, "0");
    const wrap = (text: string, font: string, max: number) => {
      g.font = font; const out: string[] = []; let cur = "";
      for (const word of text.split(" ")) {
        const tryL = cur ? `${cur} ${word}` : word;
        if (g.measureText(tryL).width > max && cur) { out.push(cur); cur = word; } else cur = tryL;
      }
      return [...out, cur];
    };
    const px = (n: number) => Math.round(n * K);
    const paint = () => {
      g.fillStyle = "#141415"; g.fillRect(0, 0, W, Hh);
      g.textBaseline = "alphabetic";
      // number, and the status with its light
      g.letterSpacing = `${px(8)}px`; g.font = `500 ${px(76)}px ${mono}`; g.fillStyle = "#D2D2D8";
      g.fillText(`${pad(i + 1)} / ${pad(works.length)}`, P, P + px(62));
      const st = w.status.toUpperCase(), sw = g.measureText(st).width;
      g.fillText(st, W - P - sw, P + px(62));
      g.fillStyle = w.status === "Live" ? "#3DDC84" : "#FFB020";
      g.beginPath(); g.arc(W - P - sw - px(50), P + px(36), px(19), 0, Math.PI * 2); g.fill();
      g.letterSpacing = "0px";
      // the name, as large as fits on two lines
      let fs = px(300), lines: string[] = [];
      for (; fs >= px(200); fs -= px(10)) { lines = wrap(w.name, `400 ${fs}px ${serif}`, inner); if (lines.length <= 2) break; }
      g.fillStyle = "#FFFFFF"; g.font = `400 ${fs}px ${serif}`;
      let y = P + px(110) + fs * 0.84;
      lines.forEach((l, k) => g.fillText(l, P - px(6), y + k * fs * 0.94));
      y += (lines.length - 1) * fs * 0.94 + px(150);
      g.fillStyle = "#B8B8BE"; g.font = `400 ${px(112)}px ${serif}`;
      g.fillText(`${w.kind}${w.place ? `, ${w.place}` : ""}`, P, y);
      // the story in whole sentences, as many as fit above the foot (the first one smaller if it alone won't)
      const fy = Hh - P - px(230), sent = w.story.split(/(?<=\.)\s/);
      const fits = (n: number, sz: number) => y + px(60) + sz + (n - 1) * sz * 1.2 <= fy - px(70);
      let bs = px(128), body = wrap(sent[0], `400 ${bs}px ${serif}`, inner);
      while (!fits(body.length, bs) && bs > px(96)) { bs -= px(6); body = wrap(sent[0], `400 ${bs}px ${serif}`, inner); }
      for (let k = 2; k <= sent.length; k++) { const more = wrap(sent.slice(0, k).join(" "), `400 ${bs}px ${serif}`, inner); if (!fits(more.length, bs)) break; body = more; }
      g.fillStyle = "#FFFFFF"; g.font = `400 ${bs}px ${serif}`;
      body.forEach((l, k) => g.fillText(l, P, y + px(60) + bs + k * bs * 1.2));
      // foot: what we did, and where it lives
      g.fillStyle = "#48484C"; g.fillRect(P, fy, inner, Math.max(2, px(4)));
      let df = px(104); const did = w.did.join(" · ");
      do { g.font = `400 ${df}px ${serif}`; } while (g.measureText(did).width > inner && (df -= px(4)) > px(64));
      g.fillStyle = "#E4E4E8"; g.fillText(did, P, fy + px(118));
      g.letterSpacing = `${px(8)}px`; g.font = `500 ${px(72)}px ${mono}`; g.fillStyle = "#FFFFFF";
      const ul = `${w.urlLabel.toUpperCase()} `;
      g.fillText(ul, P, fy + px(214));
      const ax = P + g.measureText(ul).width + px(8), ay = fy + px(214);
      g.strokeStyle = "#FFFFFF"; g.lineWidth = Math.max(2, px(7)); g.lineCap = "square"; g.beginPath();
      g.moveTo(ax, ay - px(4)); g.lineTo(ax + px(44), ay - px(48)); g.moveTo(ax + px(10), ay - px(50)); g.lineTo(ax + px(46), ay - px(50)); g.lineTo(ax + px(46), ay - px(14)); g.stroke();
      g.letterSpacing = "0px";
      x.needsUpdate = true; draw();
    };
    paint();
    if (document.fonts && document.fonts.status !== "loaded") document.fonts.ready.then(() => { if (!dead) paint(); });
    return x;
  }

  /* ---------- the camera ---------- */
  const want = { y: 0, p: 0 }, look = { y: 0, p: 0 };   // the visitor's look: where the drag left it, and where it is
  let cur = pose(0);
  const inRoom = () => camera.position.z > BZ - 0.05;
  function place(ly = look.y, lp = look.p) {
    cur = pose(t, ly);
    // Widen FOV inside the corridor on portrait/narrow screens so the FULL artwork (left side of bay)
    // AND placard (right side of bay, ~4.29 m combined at 3.45 m) both fit completely (~4.42 m visible)
    // while staying as large and crisp as possible. Unchanged in the room (cur.free === 0) and on desktop.
    const viewAspect = view.w / Math.max(1, view.h);
    const baseHalfTanX = Math.tan((FOV * Math.PI) / 360) * (PHOTO.w / PHOTO.h) * (view.w / view.fw);
    const wantHalfTanX = viewAspect < 1.1 ? Math.max(baseHalfTanX, 0.64) : baseHalfTanX;
    const wantFov = Math.min(94, (2 * Math.atan((wantHalfTanX / baseHalfTanX) * Math.tan((FOV * Math.PI) / 360)) * 180) / Math.PI);
    const targetFov = FOV + (wantFov - FOV) * cur.free;
    if (Math.abs(camera.fov - targetFov) > 0.05) {
      camera.fov = targetFov;
      camera.updateProjectionMatrix();
    }
    camera.position.set(cur.x, EYE, cur.z);
    camera.rotation.set(lp * cur.free, cur.yaw, 0);
    camera.updateMatrixWorld();
  }
  function render() {
    raf = 0;
    if (dead) return;
    // the look eases after the drag, so letting go never stops it dead
    const dy = want.y - look.y, dp = want.p - look.p;
    if (Math.abs(dy) + Math.abs(dp) > 2e-4) { look.y += dy * 0.16; look.p += dp * 0.16; draw(); } else { look.y = want.y; look.p = want.p; }
    place();
    renderer.render(scene, camera);
  }
  /* The first picture needs every program and about twenty large textures: handed to the graphics card in one frame they
     froze the page for half a second, so they go over one at a time, each once the card is done with the last, while the
     page still shows its own photo of the room. */
  const settled = async () => {
    const gl = renderer.getContext() as WebGL2RenderingContext, f = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    do await new Promise(requestAnimationFrame); while (f && !dead && gl.clientWaitSync(f, 0, 0) === gl.TIMEOUT_EXPIRED);
    gl.deleteSync(f);
  };
  async function warm() {
    await renderer.compileAsync(scene, camera).catch(() => {});
    const maps = new Set<THREE.Texture>([wallTex]);
    scene.traverse((o) => {
      for (const m of [(o as THREE.Mesh).material ?? []].flat() as THREE.MeshBasicMaterial[]) if (m.map && !(m.map as THREE.VideoTexture).isVideoTexture) maps.add(m.map);
    });
    for (const x of maps) {
      if (dead) return;
      renderer.initTexture(x);
      await settled();
    }
    if (dead) return;
    warmed = true;
    render();
    onReady();
  }
  function draw() { if (warmed && !raf && !dead) raf = requestAnimationFrame(render); }
  // in the room, draw each new frame of the film
  const rvfc = (video as HTMLVideoElement & { requestVideoFrameCallback?: (cb: () => void) => number }).requestVideoFrameCallback?.bind(video);
  const onFrame = () => { if (dead) return; if (t > 0 && inRoom()) draw(); vfc = rvfc ? rvfc(onFrame) : 0; };
  if (rvfc) vfc = rvfc(onFrame);

  function applyView() {
    camera.aspect = view.fw / view.fh;
    camera.setViewOffset(view.fw, view.fh, view.x, view.y, view.w, view.h);
    camera.updateProjectionMatrix();
    draw();
  }
  function resize() {
    const w = canvas.clientWidth, h = canvas.clientHeight;
    if (!w || !h) return;
    renderer.setPixelRatio(pxRatio(w, h));
    renderer.setSize(w, h, false);
    applyView();
  }
  resize();

  const ray = new THREE.Raycaster(), v2 = new THREE.Vector2(), v3 = new THREE.Vector3();
  const imgs = items.map((it) => it.img);
  const targets = [...imgs, scr];
  return {
    setView(v) {
      if (v.fw === view.fw && v.fh === view.fh && v.x === view.x && v.y === view.y && v.w === view.w && v.h === view.h) return;
      view = v; applyView();
    },
    setTime(n) { if (n !== t) { t = n; draw(); } },
    resize,
    look(y, p) { want.y = y; want.p = p; draw(); },
    free() { return cur.free; },
    focus() {
      place(want.y, want.p);   // where the look is going, so the caption is right as soon as the drag lets go
      let best = -1, bx = 0.42;
      items.forEach((it, i) => {
        it.g.getWorldPosition(v3);   // the middle of the work and its placard together
        const d = v3.distanceTo(camera.position);
        v3.project(camera);
        if (v3.z < 1 && d < 6.5 && Math.abs(v3.y) < 0.7 && Math.abs(v3.x) < bx) { bx = Math.abs(v3.x); best = i; }
      });
      return best;
    },
    pick(x, y) {
      const r = canvas.getBoundingClientRect();
      v2.set(((x - r.left) / r.width) * 2 - 1, -((y - r.top) / r.height) * 2 + 1);
      place();
      ray.setFromCamera(v2, camera);
      const hit = ray.intersectObjects(targets, false)[0];
      if (!hit || hit.distance > 14) return -1;
      return hit.object === scr ? -2 : imgs.indexOf(hit.object as (typeof imgs)[number]);
    },
    rectOf(i) {
      const r = canvas.getBoundingClientRect(), it = items[i];
      place(); it.g.updateMatrixWorld(true);   // the image sits left of the group's centre, its placard right
      let x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
        v3.set((sx * it.fw) / 2, (sy * it.fh) / 2, 0).applyMatrix4(it.img.matrixWorld).project(camera);
        const px = r.left + ((v3.x + 1) / 2) * r.width, py = r.top + ((1 - v3.y) / 2) * r.height;
        x0 = Math.min(x0, px); x1 = Math.max(x1, px); y0 = Math.min(y0, py); y1 = Math.max(y1, py);
      }
      return new DOMRect(x0, y0, x1 - x0, y1 - y0);
    },
    hide(i, hidden) { items[i].img.visible = !hidden; draw(); },
    dispose() {
      dead = true;
      cancelAnimationFrame(raf);
      if (vfc) (video as HTMLVideoElement & { cancelVideoFrameCallback?: (h: number) => void }).cancelVideoFrameCallback?.(vfc);
      video.removeEventListener("loadeddata", onData);
      scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (m.geometry) m.geometry.dispose();
        const mats = (m.material ? ([] as THREE.Material[]).concat(m.material) : []) as (THREE.Material & { map?: THREE.Texture | null })[];
        for (const mat of mats) { mat.map?.dispose(); mat.dispose(); }
      });
      [wallTex, floorTex, vtex, poster, glow].forEach((x) => x.dispose());
      renderer.dispose();
      renderer.forceContextLoss();
    },
  };
}
