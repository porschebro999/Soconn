/* Full-screen image stage with a grain dissolve between images (after the reference page).
   One WebGL quad, every image uploaded once; `set(v)` draws image floor(v) dissolving into the next
   by frac(v). Falls back to null when WebGL is unavailable (the caller then shows plain <img>s). */

const VERT = `attribute vec2 p;varying vec2 uv;void main(){uv=p*.5+.5;gl_Position=vec4(p,0.,1.);}`;
const FRAG = `precision mediump float;
varying vec2 uv;
uniform sampler2D a;uniform sampler2D b;
uniform vec2 ca;uniform vec2 cb;      // cover scale per texture
uniform float t;uniform vec2 res;uniform float cell;
float h(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
vec2 cover(vec2 u,vec2 s){return (u-.5)*s+.5;}
void main(){
  vec2 g=floor(gl_FragCoord.xy/cell);
  float n=h(g);
  float y=1.-uv.y;                    // 0 at the top
  // a soft band sweeps top → bottom; grains inside it flip at random
  float edge=t*1.7-.35;
  float m=step(n*.55+y*.45,edge);
  vec4 A=texture2D(a,vec2(cover(uv,ca).x,1.-cover(uv,ca).y));
  vec4 B=texture2D(b,vec2(cover(uv,cb).x,1.-cover(uv,cb).y));
  vec3 c=mix(A,B,m).rgb;
  float l=dot(c,vec3(.299,.587,.114));
  l=clamp((l-.5)*1.12+.5,0.,1.);           // black & white, a touch more contrast
  gl_FragColor=vec4(vec3(l),1.);
}`;

export type Stage = { set: (v: number) => void; resize: () => void; destroy: () => void };

export function createStage(canvas: HTMLCanvasElement, imgs: HTMLImageElement[]): Stage | null {
  const gl = canvas.getContext("webgl", { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: false });
  if (!gl) return null;
  const sh = (type: number, src: string) => {
    const s = gl.createShader(type)!;
    gl.shaderSource(s, src);
    gl.compileShader(s);
    return s;
  };
  const prog = gl.createProgram()!;
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);

  const U = (n: string) => gl.getUniformLocation(prog, n);
  const uA = U("a"), uB = U("b"), uCa = U("ca"), uCb = U("cb"), uT = U("t"), uRes = U("res"), uCell = U("cell");
  gl.uniform1i(uA, 0);
  gl.uniform1i(uB, 1);

  let v = 0, last = "", w = 0, h = 0;
  const tex: WebGLTexture[] = [];
  imgs.forEach((img) => {
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    const up = () => {
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      draw(true);
    };
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([24, 18, 20, 255]));
    if (img.complete && img.naturalWidth) up();
    else img.addEventListener("load", up, { once: true });
    tex.push(t);
  });

  const coverScale = (img: HTMLImageElement): [number, number] => {
    const ir = (img.naturalWidth || 16) / (img.naturalHeight || 9), cr = w / Math.max(1, h);
    return cr > ir ? [1, ir / cr] : [cr / ir, 1];
  };

  function draw(force = false) {
    if (tex.length < imgs.length || !w) return;
    const i = Math.max(0, Math.min(imgs.length - 1, Math.floor(v)));
    const j = Math.min(imgs.length - 1, i + 1);
    const f = Math.min(1, Math.max(0, v - i));
    const key = `${i}|${j}|${f.toFixed(4)}|${w}x${h}`;
    if (!force && key === last) return; // nothing changed: skip the frame
    last = key;
    gl!.viewport(0, 0, w, h);
    gl!.activeTexture(gl!.TEXTURE0); gl!.bindTexture(gl!.TEXTURE_2D, tex[i]);
    gl!.activeTexture(gl!.TEXTURE1); gl!.bindTexture(gl!.TEXTURE_2D, tex[j]);
    gl!.uniform2fv(uCa, coverScale(imgs[i]));
    gl!.uniform2fv(uCb, coverScale(imgs[j]));
    gl!.uniform1f(uT, f);
    gl!.uniform2f(uRes, w, h);
    gl!.uniform1f(uCell, Math.max(2, Math.round(Math.min(w, h) / 260)));
    gl!.drawArrays(gl!.TRIANGLE_STRIP, 0, 4);
  }

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.round(canvas.clientWidth * dpr);
    h = Math.round(canvas.clientHeight * dpr);
    if (w === canvas.width && h === canvas.height && w) return;
    canvas.width = w;
    canvas.height = h;
    draw(true);
  }
  resize();
  const ro = new ResizeObserver(() => resize());
  ro.observe(canvas);

  return {
    set(nv) { v = nv; draw(); },
    resize,
    destroy() {
      ro.disconnect();
      tex.forEach((t) => gl.deleteTexture(t));
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
    },
  };
}
