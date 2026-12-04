/* Draws the poster artwork for each service card onto a canvas.
   Typographic posters built from Soconn's own deliverables, plus real
   project screenshots for the web service. No stock imagery. */
import { SERVICES, type Service } from "@/lib/content";

const PW = 640, PH = 860;

const PAL = ["#FF4F8B", "#7357FF", "#FFB36B", "#17153A", "#3FE0D0", "#F4F1FF"];
const inkFor = (bg: string) => (["#FFB36B", "#3FE0D0", "#F4F1FF"].includes(bg) ? "#17153A" : "#F4F1FF");

const WEB_SHOTS = ["/work/teddy.jpg", "/work/aurica_d_00.webp", "/work/niyant_d_00.webp", "/work/prashant_d_00.webp", "/work/terra2_00.webp"];
const WEB_NAMES = ["Teddy Eyewear", "Aurica Ceramica", "Niyant Dave", "Prashant Glass", "Terra Nova"];

function fonts() {
  const cs = getComputedStyle(document.documentElement);
  return {
    sans: cs.getPropertyValue("--font-geist").trim() || "system-ui",
    mono: cs.getPropertyValue("--font-geist-mono").trim() || "monospace",
    serif: cs.getPropertyValue("--font-serif").trim() || "Georgia",
  };
}

function wrap(ctx: CanvasRenderingContext2D, text: string, maxW: number) {
  const words = text.toUpperCase().split(" ");
  const lines: string[] = [];
  let cur = "";
  for (const w of words) {
    const t = cur ? cur + " " + w : w;
    if (ctx.measureText(t).width > maxW && cur) { lines.push(cur); cur = w; } else cur = t;
  }
  if (cur) lines.push(cur);
  return lines;
}

const imgCache = new Map<string, Promise<HTMLImageElement>>();
function loadImg(src: string) {
  if (!imgCache.has(src)) {
    imgCache.set(src, new Promise((res, rej) => {
      const im = new Image();
      im.decoding = "async";
      im.onload = () => res(im);
      im.onerror = rej;
      im.src = src;
    }));
  }
  return imgCache.get(src)!;
}

function motif(ctx: CanvasRenderingContext2D, s: Service, i: number, ink: string, accent: string) {
  ctx.save();
  ctx.strokeStyle = ink; ctx.fillStyle = ink; ctx.lineWidth = 3;
  const cx = PW / 2, top = 330;
  if (s.key === "social") {
    // a post grid, one tile lit
    const g = 3, size = 118, gap = 12, x0 = cx - (g * size + (g - 1) * gap) / 2;
    for (let r = 0; r < g; r++) for (let c = 0; c < g; c++) {
      const lit = (r * g + c) === (i * 2) % 9;
      ctx.globalAlpha = lit ? 1 : 0.18;
      ctx.fillStyle = lit ? accent : ink;
      ctx.beginPath(); ctx.roundRect(x0 + c * (size + gap), top + r * (size + gap), size, size, 14); ctx.fill();
    }
  } else if (s.key === "brand") {
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.arc(cx, top + 190, 170, 0, Math.PI * 2); ctx.fillStyle = accent; ctx.fill();
    ctx.fillStyle = ink; ctx.font = `italic 300px ${fonts().serif}`; ctx.textAlign = "center"; ctx.textBaseline = "middle";
    ctx.fillText(["S", "a", "&", "C", "*"][i % 5], cx, top + 205);
  } else if (s.key === "seo") {
    ctx.globalAlpha = 1;
    ctx.beginPath(); ctx.roundRect(70, top + 10, PW - 140, 78, 39); ctx.stroke();
    ctx.beginPath(); ctx.arc(120, top + 49, 16, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(132, top + 61); ctx.lineTo(146, top + 75); ctx.stroke();
    for (let k = 0; k < 4; k++) {
      const y = top + 140 + k * 62;
      ctx.globalAlpha = k === 0 ? 1 : 0.25;
      ctx.fillStyle = k === 0 ? accent : ink;
      ctx.fillRect(70, y, k === 0 ? 380 : 300 - k * 30, 16);
      ctx.fillRect(70, y + 26, k === 0 ? 470 : 420, 8);
    }
  } else if (s.key === "growth") {
    ctx.globalAlpha = 1;
    const bars = 6;
    for (let k = 0; k < bars; k++) {
      const h = 40 + Math.pow(k + 1 + i * 0.3, 1.6) * 22;
      ctx.fillStyle = k === bars - 1 ? accent : ink;
      ctx.globalAlpha = k === bars - 1 ? 1 : 0.2 + k * 0.1;
      ctx.fillRect(80 + k * 82, top + 360 - h, 58, h);
    }
    ctx.globalAlpha = 1; ctx.beginPath(); ctx.moveTo(80, top + 300); ctx.bezierCurveTo(260, top + 280, 360, top + 160, 560, top + 30); ctx.stroke();
  }
  ctx.restore();
}

export async function drawPoster(serviceIndex: number, i: number): Promise<HTMLCanvasElement> {
  const s = SERVICES[serviceIndex];
  const c = document.createElement("canvas");
  c.width = PW; c.height = PH;
  const ctx = c.getContext("2d")!;
  const f = fonts();
  const bgList = [s.color, ...PAL.filter((p) => p.toLowerCase() !== s.color.toLowerCase())];
  const bg = bgList[(i * 2) % bgList.length];
  const ink = inkFor(bg);
  // brand palette: cherry accents on black/white, white accents on cherry
  const accent = bg === "#FF4F8B" ? "#FFB36B" : bg === "#7357FF" ? "#3FE0D0" : bg === "#17153A" ? "#FF4F8B" : "#7357FF";

  ctx.fillStyle = bg; ctx.fillRect(0, 0, PW, PH);
  ctx.fillStyle = ink;
  ctx.font = `500 22px ${f.mono}`; ctx.textBaseline = "top";
  ctx.fillText("SOCONN MEDIA", 44, 44);
  ctx.textAlign = "right"; ctx.fillText(`${s.n}.${i + 1}`, PW - 44, 44); ctx.textAlign = "left";

  const word = s.deliver[i % s.deliver.length];

  if (s.key === "web") {
    try {
      const im = await loadImg(WEB_SHOTS[i % WEB_SHOTS.length]);
      const x = 44, y = 110, w = PW - 88, h = 470;
      ctx.save(); ctx.beginPath(); ctx.roundRect(x, y, w, h, 18); ctx.clip();
      const sc = Math.max(w / im.width, h / im.height);
      ctx.drawImage(im, x, y, im.width * sc, im.height * sc);
      ctx.restore();
      ctx.font = `500 20px ${f.mono}`; ctx.fillStyle = ink; ctx.globalAlpha = 0.7;
      ctx.fillText(WEB_NAMES[i % WEB_NAMES.length].toUpperCase(), 44, 600); ctx.globalAlpha = 1;
    } catch { /* ignore: poster still renders text */ }
  } else {
    motif(ctx, s, i, ink, accent);
  }

  ctx.font = `600 64px ${f.sans}`;
  ctx.fillStyle = ink;
  const lines = wrap(ctx, word, PW - 88);
  const lh = 62;
  const yEnd = PH - 92;
  lines.forEach((l, k) => ctx.fillText(l, 44, yEnd - (lines.length - k) * lh, PW - 88));
  ctx.font = `italic 34px ${f.serif}`;
  ctx.globalAlpha = 0.8;
  ctx.fillText(s.short.toLowerCase(), 44, PH - 70);
  ctx.globalAlpha = 1;
  return c;
}
