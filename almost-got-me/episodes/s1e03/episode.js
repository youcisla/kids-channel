// S1E03 — "Grandma, It's Me" (Almost Got Me) — Style C: Desktop Stickman Studio.
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, smoothstep, Easing, roundRect } from "../../lib/tiny.js";
import { drawNora, drawSlick, AGM } from "../../lib/cast.js";
import * as O from "../../lib/overlays.js";

const FONT = O.FONT;
const MONO = "Consolas, 'Courier New', monospace";
await Promise.all([document.fonts.load("700 60px Fredoka"), document.fonts.load("600 40px Fredoka")]).catch(() => {});
const spec = await (await fetch("./spec.json", { cache: "no-store" })).json();
const timing = await (await fetch("./timing.json", { cache: "no-store" })).json();
const FPS = (spec.render && spec.render.fps) || 30;
const st = new ExplainerStage({
  id: spec.productionId, title: spec.title, fps: FPS, duration: timing.duration, bg: "#141A33",
  chapters: timing.scenes.map((s) => ({ title: s.id, start: s.start, end: s.end })), captions: [], events: [],
});
st.meta.bgm = "none";
const ctx = st.ctx, W = st.W, H = st.H, P = st.isPortrait;
const L = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const Sc = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const Pz = Object.fromEntries((timing.pauses || []).map((p) => [p.id, { start: p.start, end: p.end, dur: p.end - p.start }]));

const C = {
  ink: "#05060C", win: "#0E1220", bar: "#1C2338", rail: "#151D33", canvas: "#EEF0E7",
  white: "#F8F8F4", sky: "#8FE7EE", cyan: "#5DDDE5", blue: "#3D8CFF", red: "#FF5F57", redDark: "#D7263D",
  yellow: "#FEBC2E", green: "#28C840", purple: "#9B7BD4", grey: "#7C88A6", panel: "#151B30", panel2: "#1E2745",
  textDark: "#11162A", lavender: "#9B7BD4", wigGrey: "#C9CDD6", wigPink: "#F58DB3", wigBlue: "#3D8CFF", wigBrown: "#B8734A", wigBlonde: "#F2CB6B",
};
const CX = 550;

const T = (text, x, y, o = {}) => st.drawText(String(text), x, y, { family: FONT, weight: 700, ...o });
const TU = (text, x, y, o = {}) => st.drawText(String(text), x, y, { family: FONT, weight: 700, ...o });

function rr(x, y, w, h, r, fill, stroke = null, lw = 6) {
  ctx.save();
  if (fill) { roundRect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { roundRect(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke(); }
  ctx.restore();
}
function circle(cx, cy, r, fill, stroke = null, lw = 5) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}
function ln(x0, y0, x1, y1, col = C.ink, lw = 6) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.restore();
}
function ctext(s, x, y, size, weight, color, align = "center", font = FONT) {
  ctx.save(); ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(String(s), x, y); ctx.restore();
}
function wavy(pts, color, lw = 8, jitter = 0, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach(([px, py], i) => { const jx = jitter ? Math.sin(i * 2.3) * jitter : 0, jy = jitter ? Math.cos(i * 1.7) * jitter : 0; if (i) ctx.lineTo(px + jx, py + jy); else ctx.moveTo(px + jx, py + jy); });
  ctx.stroke(); ctx.restore();
}
function wavyLine(x0, x1, y, col, lw = 8, t = 0, amp = 4) {
  const n = Math.max(3, Math.round(Math.abs(x1 - x0) / 42)), pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + Math.sin(i * 1.9 + t * 1.5) * amp]);
  wavy(pts, col, lw, 0, 1);
}
function oval(cx, cy, rx, ry, col, lw = 8, t = 0) {
  for (let pass = 0; pass < 2; pass++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) { const a = (pass ? 1.05 : -0.04) + (i / 30) * Math.PI * 2.04; pts.push([cx + Math.cos(a) * rx * (pass ? 1.03 : 1), cy + Math.sin(a) * ry * (pass ? 0.97 : 1)]); }
    wavy(pts, col, lw, 3, pass ? 0.75 : 0.95);
  }
}
function burstPath(cx, cy, r1, r2, n, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? r2 : r1; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath();
}
function pop(t, t0, dur = 0.28, back = 1.7) { return Easing.outBack(clamp((t - t0) / dur, 0, 1), back); }
function flatShadow(cx, cy, rx, a = 0.16) {
  ctx.save(); ctx.globalAlpha *= a; ctx.translate(cx, cy); ctx.scale(1, 0.22);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fillStyle = "#000"; ctx.fill(); ctx.restore();
}
function currentCue(t) {
  for (const l of timing.lines) {
    if (t >= l.start - 0.12 && t <= l.end + 0.14) for (const c of l.cues || []) if (t >= c.start - 0.03 && t <= c.end + 0.03) return c;
  }
  return null;
}
function sceneAt(t) { for (const s of timing.scenes) if (t < s.end - 1e-6) return s; return timing.scenes[timing.scenes.length - 1]; }

// ---------------------------------------------------------------------------
// Studio chrome and editor primitives
// ---------------------------------------------------------------------------
function studioChrome(t) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#141A33"); g.addColorStop(0.55, "#2A2B58"); g.addColorStop(1, "#4C3A62");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save();
  for (let i = 0; i < 34; i++) { const sx = (i * 193 + 47) % W, sy = 24 + ((i * 137) % 110); ctx.globalAlpha = 0.25 + 0.35 * Math.abs(Math.sin(i * 1.7 + t * 0.7)); ctx.fillStyle = "#B9C7FF"; ctx.fillRect(sx, sy, 2.4, 2.4); }
  ctx.restore();
  ctx.fillStyle = "#1B2142"; ctx.beginPath(); ctx.moveTo(0, 1560); ctx.lineTo(180, 1400); ctx.lineTo(360, 1530); ctx.lineTo(610, 1360); ctx.lineTo(820, 1540); ctx.lineTo(1040, 1380); ctx.lineTo(1080, 1450); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#14162E"; ctx.beginPath(); ctx.moveTo(0, 1660); ctx.lineTo(260, 1540); ctx.lineTo(520, 1680); ctx.lineTo(780, 1520); ctx.lineTo(1080, 1660); ctx.lineTo(1080, 1920); ctx.lineTo(0, 1920); ctx.closePath(); ctx.fill();
  circle(64, 70, 10, C.red, C.ink, 3);
  TU("ALMOST GOT ME", 84, 71, { size: 28, color: C.white, align: "left", baseline: "middle" });
  ctext("S1E03 · DESKTOP STICKMAN STUDIO", 86, 104, 17, 700, C.sky, "left", MONO);
  TU("CASE 03 — GRANDMA, IT'S ME", 1016, 71, { size: 23, color: C.sky, align: "right", baseline: "middle" });
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
  rr(28, 148, 1024, 1564, 22, C.win, C.ink, 8); ctx.restore();
  rr(30, 150, 1020, 62, 20, C.bar, null, 0);
  ctx.fillStyle = C.bar; ctx.fillRect(32, 180, 1016, 32);
  ln(30, 212, 1050, 212, C.ink, 5);
  circle(66, 181, 9, C.red, C.ink, 3); circle(96, 181, 9, C.yellow, C.ink, 3); circle(126, 181, 9, C.green, C.ink, 3);
  ctext("case03_grandma.stick — Almost Got Me Studio", 160, 181, 19, 700, "#C9D2E8", "left", MONO);
  rr(30, 214, 62, 1454, 0, C.bar, null, 0);
  ln(91, 214, 91, 1668, C.ink, 5);
  for (let i = 0; i < 7; i++) {
    const bx = 44, by = 242 + i * 64, on = i === 0;
    rr(bx, by, 34, 34, 7, on ? "#12384A" : null, on ? C.cyan : C.grey, 3);
    if (i === 0) { ctx.fillStyle = C.cyan; ctx.beginPath(); ctx.moveTo(bx + 8, by + 25); ctx.lineTo(bx + 17, by + 8); ctx.lineTo(bx + 26, by + 25); ctx.closePath(); ctx.fill(); }
    else if (i === 1) rr(bx + 8, by + 8, 18, 18, 3, null, C.grey, 3);
    else if (i === 2) circle(bx + 17, by + 17, 9, null, C.grey, 3);
    else if (i === 3) { ln(bx + 8, by + 8, bx + 26, by + 26, C.grey, 3); ln(bx + 26, by + 8, bx + 8, by + 26, C.grey, 3); }
    else if (i === 4) { ln(bx + 9, by + 13, bx + 25, by + 13, C.grey, 3); ln(bx + 9, by + 21, bx + 25, by + 21, C.grey, 3); }
    else if (i === 5) ctext("T", bx + 17, by + 18, 18, 700, C.grey, "center", MONO);
    else circle(bx + 17, by + 17, 8, C.grey);
  }
  ctx.fillStyle = C.canvas; ctx.fillRect(92, 214, 944, 1454);
  ctx.save(); ctx.strokeStyle = "rgba(17,22,42,0.05)"; ctx.lineWidth = 2;
  for (let y = 270; y < 1668; y += 48) { ctx.beginPath(); ctx.moveTo(92, y); ctx.lineTo(1036, y); ctx.stroke(); }
  ctx.restore();
  rr(30, 1668, 1020, 44, 0, C.bar, null, 0);
  ln(30, 1668, 1050, 1668, C.ink, 5);
  ctext("ready · 1080×1920 · 30 fps · 3 layers", 116, 1691, 16, 700, C.grey, "left", MONO);
  ctext("Almost Got Me Studio", 1020, 1691, 16, 700, C.grey, "right", MONO);
}
function marquee(x, y, w, h, t, col = C.blue, lw = 4) {
  ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = lw; ctx.setLineDash([13, 9]); ctx.lineDashOffset = -t * 46;
  ctx.strokeRect(x, y, w, h); ctx.setLineDash([]);
  for (const [hx, hy] of [[x, y], [x + w, y], [x, y + h], [x + w, y + h]]) {
    ctx.fillStyle = C.white; ctx.fillRect(hx - 8, hy - 8, 16, 16); ctx.strokeStyle = col; ctx.lineWidth = 3; ctx.strokeRect(hx - 8, hy - 8, 16, 16);
  }
  ctx.restore();
}
function cursor(x, y, s = 1, click = 0, rot = -0.16) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 58); ctx.lineTo(15, 43); ctx.lineTo(28, 68); ctx.lineTo(41, 61); ctx.lineTo(28, 37); ctx.lineTo(49, 34); ctx.closePath();
  ctx.fill(); ctx.stroke();
  if (click > 0.01) { ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; for (let i = 0; i < 2; i++) { ctx.globalAlpha = click * (1 - i * 0.35); ctx.beginPath(); ctx.arc(2, 4, 26 + i * 16 + (1 - click) * 26, -0.8, 0.8); ctx.stroke(); } }
  ctx.restore();
}
function drawWig(cx, cy, s = 1, rot = 0, style = "bun", col = C.wigGrey) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineJoin = "round";
  if (style === "bun") {
    ctx.beginPath(); ctx.ellipse(0, 8, 66, 48, 0, Math.PI, TAU); ctx.lineTo(58, 18); ctx.lineTo(-58, 18); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    circle(0, -42, 26, col, C.ink, 6);
    circle(-48, 22, 17, col, C.ink, 5); circle(48, 22, 17, col, C.ink, 5);
    ln(-18, -46, 16, -52, C.sky, 5); ln(18, -46, -16, -52, C.sky, 5);
  } else if (style === "bob") {
    ctx.beginPath(); ctx.moveTo(-66, 34); ctx.quadraticCurveTo(-74, -56, 0, -62); ctx.quadraticCurveTo(74, -56, 66, 34); ctx.lineTo(48, 42); ctx.quadraticCurveTo(40, -10, 0, -14); ctx.quadraticCurveTo(-40, -10, -48, 42); ctx.closePath();
    ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(0, -34, 50, 22, 0, 0.1, Math.PI - 0.1); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  } else if (style === "punk") {
    ctx.beginPath(); ctx.moveTo(-62, 22);
    for (let i = 0; i < 7; i++) { const x0 = -62 + i * 18; ctx.lineTo(x0 + 9, -62 - (i % 2 ? 26 : 6)); ctx.lineTo(x0 + 18, 4 - i * 2); }
    ctx.lineTo(62, 30); ctx.lineTo(-62, 30); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
  } else if (style === "curls") {
    const pts = [[-50, 10, 26], [-26, -26, 28], [8, -40, 28], [42, -18, 27], [56, 14, 22], [-20, 16, 26], [22, 16, 26], [0, -8, 26]];
    for (const [px, py, r] of pts) circle(px, py, r, col, C.ink, 5);
  } else {
    ctx.beginPath(); ctx.ellipse(0, 4, 62, 44, 0, Math.PI, TAU); ctx.closePath(); ctx.fillStyle = col; ctx.fill(); ctx.stroke();
    rr(-14, -2, 112, 20, 10, col, C.ink, 5);
  }
  ctx.restore();
}
function drawVoiceChanger(cx, cy, s = 1, rot = 0, o = {}) {
  const { spark = 0, glow = 0 } = o;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  rr(-15, 78, 30, 64, 10, "#232A44", C.ink, 6);
  rr(-68, -94, 136, 176, 18, "#39405E", C.ink, 7);
  circle(0, -36, 38, "#101420", C.cyan, 5);
  ctx.save(); ctx.strokeStyle = "rgba(93,221,229,0.55)"; ctx.lineWidth = 4;
  for (let i = -2; i <= 2; i++) { ctx.beginPath(); ctx.moveTo(-24, -36 + i * 10); ctx.lineTo(24, -36 + i * 10); ctx.stroke(); }
  ctx.restore();
  circle(0, 34, 19, C.sky, C.ink, 5); ln(0, 34, 12, 23, C.red, 5);
  ctext("VOICE 3000", 0, 64, 13, 700, C.sky, "center", MONO);
  ln(44, -84, 66, -124, C.ink, 5); circle(66, -126, 7, glow > 0 || spark > 0 ? C.red : C.yellow, C.ink, 3);
  if (spark > 0.02) {
    ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 4; ctx.lineCap = "round";
    for (let i = 0; i < 5; i++) {
      const a = -Math.PI * 0.85 + i * 0.75 + Math.sin(i * 3) * 0.2;
      ctx.beginPath(); ctx.moveTo(Math.cos(a) * 78, Math.sin(a) * 78 - 20);
      ctx.lineTo(Math.cos(a) * (100 + spark * 16), Math.sin(a) * (100 + spark * 16) - 20);
      ctx.lineTo(Math.cos(a + 0.12) * (124 + spark * 20), Math.sin(a + 0.12) * (124 + spark * 20) - 20); ctx.stroke();
    }
    ctx.restore();
  }
  ctx.restore();
}
function drawGran(x, y, s = 1, t = 0, o = {}) {
  const { phone = false, expr = "worried" } = o;
  const bob = Math.sin(t * 2) * 2;
  ctx.save(); ctx.translate(x, y + bob); ctx.scale(s, s);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 12; ctx.lineCap = "round";
  for (const side of [-1, 1]) {
    ctx.beginPath(); ctx.moveTo(side * 22, -122); ctx.lineTo(side * 26, -30); ctx.lineTo(side * 34, -10); ctx.stroke();
    ctx.save(); ctx.translate(side * 39, -8); ctx.scale(1, 0.55); ctx.beginPath(); ctx.arc(0, 0, 26, 0, TAU); ctx.fillStyle = "#4C4664"; ctx.fill(); ctx.restore();
  }
  ctx.beginPath(); ctx.moveTo(-50, -272); ctx.quadraticCurveTo(-70, -200, -60, -118); ctx.quadraticCurveTo(0, -100, 60, -118); ctx.quadraticCurveTo(70, -200, 50, -272); ctx.quadraticCurveTo(0, -288, -50, -272); ctx.closePath();
  ctx.fillStyle = C.lavender; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-18, -276); ctx.lineTo(0, -238); ctx.lineTo(18, -276); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  ln(0, -236, 0, -108, "#6C55B5", 4);
  for (let i = 0; i < 4; i++) circle(10, -212 + i * 28, 5, C.yellow, C.ink, 3);
  for (let i = 0; i < 7; i++) circle(-34 + i * 11, -264 + Math.abs(i - 3) * 3, 4.5, C.white, C.ink, 2);
  ctx.strokeStyle = C.purple; ctx.lineWidth = 13; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-52, -252); ctx.quadraticCurveTo(-82, -206, -86, -164); ctx.stroke(); circle(-87, -154, 13, "#F2C6A0", C.ink, 5);
  if (phone) {
    ctx.beginPath(); ctx.moveTo(52, -252); ctx.quadraticCurveTo(82, -282, 60, -326); ctx.stroke();
    ctx.save(); ctx.translate(60, -328); ctx.rotate(0.1); rr(-14, -32, 28, 64, 8, "#232A44", C.ink, 4); rr(-9, -24, 18, 42, 4, C.sky, C.ink, 3); ctx.restore();
    circle(37, -320, 13, "#F2C6A0", C.ink, 5);
  } else {
    ctx.beginPath(); ctx.moveTo(52, -252); ctx.quadraticCurveTo(82, -206, 86, -164); ctx.stroke(); circle(87, -154, 13, "#F2C6A0", C.ink, 5);
  }
  const hy = -318;
  circle(-50, hy - 4, 14, C.wigGrey, C.ink, 5); circle(50, hy - 4, 14, C.wigGrey, C.ink, 5);
  ctx.save(); ctx.beginPath(); ctx.ellipse(0, hy - 18, 55, 42, 0, Math.PI, TAU); ctx.fillStyle = C.wigGrey; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  circle(0, hy - 56, 24, C.wigGrey, C.ink, 6);
  ln(-15, hy - 62, 14, hy - 68, C.sky, 5); ln(15, hy - 62, -14, hy - 68, C.sky, 5);
  circle(0, hy, 52, "#F2C6A0", C.ink, 6);
  circle(-22, hy - 4, 17, null, "#6C4AB6", 6); circle(22, hy - 4, 17, null, "#6C4AB6", 6); ln(-5, hy - 4, 5, hy - 4, "#6C4AB6", 6);
  for (const sd of [-1, 1]) circle(sd * 22 + (expr === "worried" ? sd * 2 : 0), hy - 4, 5, C.ink);
  ln(-30, hy - 30, -14, hy - 26, "#8E7A88", 4); ln(30, hy - 30, 14, hy - 26, "#8E7A88", 4);
  if (expr === "worried") { ctx.save(); ctx.beginPath(); ctx.ellipse(0, hy + 28, 12, 14, 0, 0, TAU); ctx.fillStyle = "#5A2A3A"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  else { ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-16, hy + 28); ctx.quadraticCurveTo(0, hy + 36, 16, hy + 28); ctx.stroke(); ctx.restore(); }
  ctx.restore();
}
function layerTag(x, y, s) { ctext(s, x, y, 17, 700, C.blue, "center", MONO); }

// ---------------------------------------------------------------------------
// S1 — HOOK
// ---------------------------------------------------------------------------
function renderHook(t) {
  const P1 = Pz["s1_hook_g1"];
  T("IT'S ME.", CX, 272, { size: 70, color: C.textDark, align: "center", baseline: "middle", maxWidth: 760 });
  T("I'M IN TROUBLE.", CX, 368, { size: 70, color: C.textDark, align: "center", baseline: "middle", maxWidth: 820 });
  T("SEND MONEY,", CX, 464, { size: 74, color: C.redDark, align: "center", baseline: "middle", maxWidth: 760 });
  T("DON'T TELL MUM.", CX, 560, { size: 74, color: C.blue, align: "center", baseline: "middle", maxWidth: 820 });
  const mk = pop(t, 0.25, 0.3, 1.8);
  if (mk > 0.05) marquee(246, 232, 610 * mk, 84, t, C.blue, 4);

  rr(120, 640, 420, 288, 20, C.panel, C.ink, 7);
  ctext("INCOMING CALL", 146, 674, 19, 700, C.red, "left", MONO);
  ctext("UNKNOWN NUMBER", 146, 714, 28, 700, C.white, "left");
  circle(486, 690, 27, "#2A3355", C.cyan, 4); ctext("?", 486, 692, 28, 700, C.cyan, "center", MONO);
  ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (let i = 0; i < 24; i++) { const h = 10 + Math.abs(Math.sin(i * 0.9 + t * 7)) * 44; ctx.beginPath(); ctx.moveTo(150 + i * 14, 790 - h / 2); ctx.lineTo(150 + i * 14, 790 + h / 2); ctx.stroke(); }
  ctx.restore();
  ctext("voice: “It's me. I'm in trouble.”", 146, 874, 21, 700, C.sky, "left", MONO);
  ctext("“Send money, don't tell Mum.”", 146, 902, 20, 700, "#C9D2E8", "left", MONO);

  const nExpr = t > P1.start + 0.5 ? "skeptical" : "worried";
  flatShadow(232, 1512, 95, 0.14); flatShadow(520, 1512, 95, 0.14); flatShadow(848, 1512, 105, 0.14);
  drawGran(232, 1508, 1.06, t, { phone: true, expr: t > P1.start + 0.5 ? "deadpan" : "worried" });
  drawNora(ctx, { x: 520, y: 1508, s: 1.0, t, expr: nExpr, pose: { armL: 18, armR: t > P1.start ? 54 : 112 } });
  drawSlick(ctx, { x: 848, y: 1508, s: 1.02, t, expr: "smooth", mask: 1, pose: { armL: 116 + Math.sin(t * 3) * 3, armLExtend: 14, armR: 60 } });
  drawVoiceChanger(760, 1212, 0.52, -0.14 + Math.sin(t * 3) * 0.03, { spark: t > P1.start + 1.2 ? 0.25 : 0 });
  const slip = smoothstep(0, 0.8, t - (P1.start + 2.4));
  drawWig(848 + 4 * 1.02, 1508 - 386 * 1.02 + 38 * slip, 0.92 * 1.02, 0.16 * slip, "bun", C.wigGrey);
  layerTag(700, 984, "layer_03: “grandchild”?");
  if (t > P1.start + 0.4) {
    circle(334, 1070, 6, C.white, C.ink, 3); circle(356, 1056, 9, C.white, C.ink, 3);
    T("...", CX - 8, 1038, { size: 44, color: C.blue, align: "center", baseline: "middle" });
  }
  if (t > P1.start + 2.0) marquee(722, 1000, 260, 350, t, C.blue, 4);
  cursor(t > P1.start + 2.0 ? 962 : 700, t > P1.start + 2.0 ? 946 : 690, 0.75, 0, -0.15);
}

// ---------------------------------------------------------------------------
// S2 — CHASE
// ---------------------------------------------------------------------------
function renderChase(t) {
  const P1 = Pz["s2_chase_g1"], P2 = Pz["s2_chase_g2"], P3 = Pz["s2_chase_g3"];
  if (t < 16.8) {
    T("NORA'S GRAN PICKS UP.", CX, 270, { size: 54, color: C.textDark, align: "center", baseline: "middle", maxWidth: 880 });
    T("SCARED. FAMILIAR. TOO REHEARSED.", CX, 342, { size: 38, color: C.blue, align: "center", baseline: "middle", maxWidth: 880 });
  } else {
    T("WIGS & VOICE CHANGERS.", CX, 270, { size: 54, color: C.textDark, align: "center", baseline: "middle", maxWidth: 880 });
    if (t >= P2.start && t < P3.start) T("WRONG WIG.", CX, 350, { size: 46, color: C.redDark, align: "center", baseline: "middle", maxWidth: 800 });
    if (t >= P3.start) T("FEEDBACK.", CX, 350, { size: 46, color: C.redDark, align: "center", baseline: "middle", maxWidth: 800 });
  }
  ctext("scene_02 · call_049.wav", 1018, 238, 15, 700, C.grey, "right", MONO);

  ln(110, 1516, 1018, 1516, "rgba(17,22,42,0.25)", 4);
  flatShadow(208, 1518, 90, 0.14); flatShadow(430, 1518, 90, 0.14); flatShadow(792, 1518, 110, 0.15);
  drawGran(208, 1512, 1.0, t, { phone: t < P1.start, expr: t < 16.8 ? "worried" : "deadpan" });
  drawNora(ctx, { x: 430, y: 1512, s: 0.95, t, expr: "skeptical", pose: { armL: 16, armR: 34 } });

  if (t < P1.start) {
    drawSlick(ctx, { x: 792, y: 1512, s: 1.08, t, expr: "smooth", mask: 1, pose: { armL: 112, armLExtend: 12, armR: 68 } });
    drawVoiceChanger(706, 1212, 0.56, -0.14 + Math.sin(t * 4) * 0.03, { spark: 0.2, glow: Math.sin(t * 8) > 0.5 ? 1 : 0 });
    drawWig(792 + 4 * 1.08, 1512 - 386 * 1.08, 0.94 * 1.08, 0.02 * Math.sin(t * 2), "bun", C.wigGrey);
    ctext("voice: “scared, familiar…”", 700, 880, 18, 700, C.blue, "left", MONO);
    marquee(690, 1000, 236, 330, t, C.blue, 4);
    cursor(940, 960, 0.7, 0, -0.15);
    return;
  }

  if (t < P2.start) {
    drawSlick(ctx, { x: 792, y: 1512, s: 1.08, t, expr: "smooth", mask: 1, pose: { armL: 146 + Math.sin(t * 9) * 18, armLExtend: 18, armR: 146 + Math.cos(t * 9) * 18, armRExtend: 18 } });
    const items = [
      { kind: "wig", style: "bun", col: C.wigGrey }, { kind: "changer" }, { kind: "wig", style: "bob", col: C.wigPink },
      { kind: "wig", style: "punk", col: C.wigBlue }, { kind: "changer" }, { kind: "wig", style: "curls", col: C.wigBrown },
    ];
    let low = null;
    items.forEach((it, i) => {
      const u = (((t - P1.start) * 0.72 + i / items.length) % 1 + 1) % 1;
      const x = 792 + Math.sin(u * TAU) * 156;
      const y = 850 - Math.abs(Math.sin(u * Math.PI)) * 380 - (i % 2) * 24;
      if (!low || y > low.y) low = { x, y };
      if (it.kind === "wig") drawWig(x, y, 0.68, u * TAU * 0.5, it.style, it.col);
      else drawVoiceChanger(x, y, 0.44, Math.sin(u * TAU) * 0.5, { glow: 1 });
    });
    if (low) marquee(low.x - 70, low.y - 70, 140, 140, t, C.blue, 4);
    cursor(960, 720 + Math.sin(t * 2) * 40, 0.72, 0, -0.15);
    ctext("script_note.txt: “pick the GRAN one”", 700, 880, 18, 700, C.redDark, "left", MONO);
    return;
  }

  if (t < P3.start) {
    drawSlick(ctx, { x: 792, y: 1512, s: 1.08, t, expr: "smooth", mask: 1, pose: { armL: 112, armLExtend: 22, armR: 70 } });
    drawVoiceChanger(706, 1212, 0.54, -0.12, { glow: 1 });
    const wigAppear = pop(t, P2.start + 0.05, 0.28, 1.9);
    drawWig(792 + 4 * 1.08, 1512 - 386 * 1.08, 0.96 * 1.08 * wigAppear, 0.08 * Math.sin(t * 5), "punk", C.wigBlue);
    marquee(694, 1004, 226, 300, t, C.blue, 4);
    cursor(944, 986, 0.72, 0, -0.15);
    rr(540, 880, 340, 112, 18, C.panel, C.cyan, 4);
    ctext("VOICE: “HELLO, GRANDMA?”", 710, 934, 18, 700, C.sky, "center", MONO);
    ctext("WIG_03: not Gran", 700, 1040, 17, 700, C.redDark, "left", MONO);
    return;
  }

  const k = clamp((t - P3.start) / (P3.end - P3.start), 0, 1);
  drawSlick(ctx, { x: 792, y: 1512, s: 1.08, t, expr: k > 0.3 ? "panic" : "smooth", mask: 1, pose: { armL: 136 + Math.sin(t * 12) * 16, armLExtend: 12, armR: 130 + Math.cos(t * 12) * 14, armRExtend: 8 } });
  ctx.save();
  for (let i = 0; i < 3; i++) {
    const rad = 90 + i * 46 + ((t * 110) % 46);
    ctx.globalAlpha = Math.max(0, 0.55 - i * 0.14 - (rad % 46) / 180);
    ctx.strokeStyle = i % 2 ? C.red : C.cyan; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(712, 1210, rad, 0, TAU); ctx.stroke();
  }
  ctx.restore();
  drawVoiceChanger(712, 1210, 0.62 + 0.05 * Math.sin(t * 20), 0.12 * Math.sin(t * 26), { spark: 1, glow: 1 });
  const wigs = [
    { style: "punk", col: C.wigBlue, sx: 792, sy: 1090, tx: 742, ty: 1190, r: -0.5 },
    { style: "bun", col: C.wigGrey, sx: 520, sy: 980, tx: 850, ty: 1260, r: 0.3 },
    { style: "bob", col: C.wigPink, sx: 980, sy: 960, tx: 760, ty: 1320, r: -0.25 },
    { style: "curls", col: C.wigBrown, sx: 640, sy: 900, tx: 880, ty: 1420, r: 0.2 },
  ];
  wigs.forEach((w, i) => {
    const u = clamp(k * 1.25 - i * 0.08, 0, 1);
    const x = lerp(w.sx, w.tx, u), y = lerp(w.sy, w.ty, u) - Math.sin(u * Math.PI) * (180 + i * 30);
    drawWig(x, y, 0.66, w.r + (1 - u) * (1.8 + i * 0.6), w.style, w.col);
  });
  marquee(650, 1130, 160, 210, t, C.blue, 4);
  ctext("gain: 999% · auto-tune: OFF", 136, 408, 18, 700, C.redDark, "left", MONO);
  cursor(930, 1060 + Math.sin(t * 6) * 10, 0.72, 0, -0.15);
}

// ---------------------------------------------------------------------------
// S3 — THE TELL
// ---------------------------------------------------------------------------
function renderTell(t) {
  const P2 = Pz["s3_tell_g2"];
  T(t < P2.start + 0.05 ? "NOTICE THIS." : "THREE RED FLAGS.", CX, 262, { size: 70, color: C.textDark, align: "center", baseline: "middle", maxWidth: 820 });

  if (t < 30.85) {
    const pulse = 1 + 0.03 * Math.sin(t * 4);
    rr(180, 430, 740, 560, 22, C.panel, C.ink, 7);
    marquee(160, 410, 780, 600, t, C.blue, 4);
    ctx.save(); ctx.translate(CX, 690); ctx.scale(pulse, pulse);
    circle(0, 0, 125, C.ink, C.cyan, 6);
    rr(-48, -66, 34, 132, 8, C.cyan, null, 0); rr(14, -66, 34, 132, 8, C.cyan, null, 0);
    ctx.restore();
    ctext("frame_029.3 · PAUSED", CX, 1052, 22, 700, C.sky, "center", MONO);
    cursor(824, 930, 0.82, 0, -0.15);
    return;
  }

  const rows = [
    { y0: 400, y1: 600, cy: 500, k: pop(t, 31.82, 0.3, 1.8), stroke: C.blue, icon: "voice" },
    { y0: 630, y1: 830, cy: 730, k: pop(t, 33.42, 0.3, 1.8), stroke: C.yellow, icon: "secret" },
    { y0: 860, y1: 1110, cy: 985, k: pop(t, 34.42, 0.32, 1.8), stroke: C.red, icon: "money" },
  ];
  for (const r of rows) {
    if (r.k <= 0.02) continue;
    ctx.save(); ctx.translate(CX, r.cy); ctx.scale(r.k, r.k); ctx.translate(-CX, -r.cy);
    rr(110, r.y0, 880, r.y1 - r.y0, 18, C.panel, r.stroke, 5);
    const iy = (r.y0 + r.y1) / 2;
    circle(205, iy, 54, "#232C4B", r.stroke, 4);
    if (r.icon === "voice") {
      circle(205, iy - 14, 20, "#F2C6A0", C.ink, 5); circle(205, iy - 14, 9, C.ink);
      ctx.save(); ctx.strokeStyle = C.sky; ctx.lineWidth = 4; ctx.lineCap = "round";
      for (let i = 0; i < 5; i++) { const h = 12 + Math.abs(Math.sin(i * 1.4 + t * 8)) * 24; ctx.beginPath(); ctx.moveTo(170 + i * 17, iy + 40 - h / 2); ctx.lineTo(170 + i * 17, iy + 40 + h / 2); ctx.stroke(); }
      ctx.restore();
      T("PANICKED VOICE", 300, 488, { size: 62, color: C.white, align: "left", baseline: "middle", maxWidth: 600 });
      ctext("FLAG 01", 964, 430, 17, 700, C.sky, "right", MONO);
      ctext("scared · familiar · rehearsed", 300, 552, 21, 700, C.sky, "left", MONO);
    } else if (r.icon === "secret") {
      rr(171, iy - 30, 68, 48, 7, C.white, C.ink, 4);
      ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(172, iy - 27); ctx.lineTo(205, iy - 2); ctx.lineTo(238, iy - 27); ctx.stroke(); ctx.restore();
      ln(205, iy + 18, 205, iy + 44, C.ink, 5); circle(205, iy + 50, 7, C.yellow, C.ink, 3);
      T("SECRECY", 300, 722, { size: 70, color: C.yellow, align: "left", baseline: "middle", maxWidth: 620 });
      ctext("FLAG 02", 964, 660, 17, 700, C.sky, "right", MONO);
      ctext("“keep it a secret”", 300, 788, 21, 700, C.yellow, "left", MONO);
    } else {
      rr(164, iy - 34, 82, 58, 8, "#2E7D4F", C.ink, 4);
      ctext("$", 205, iy - 4, 36, 700, C.white, "center", MONO);
      circle(240, iy + 28, 20, C.white, C.ink, 4); ln(240, iy + 28, 240, iy + 15, C.red, 4); ln(240, iy + 28, 251, iy + 32, C.red, 4);
      T("MONEY", 300, 950, { size: 68, color: C.white, align: "left", baseline: "middle", maxWidth: 620 });
      T("RIGHT NOW", 300, 1028, { size: 68, color: C.red, align: "left", baseline: "middle", maxWidth: 620 });
      ctext("FLAG 03", 964, 898, 17, 700, C.sky, "right", MONO);
    }
    ctx.restore();
  }

  if (t > P2.start + 0.15) {
    const all = clamp((t - (P2.start + 0.15)) / 0.35, 0, 1);
    marquee(98, 386, 904, 738, t, C.blue, 4);
    if (all > 0.5) {
      oval(CX, 488, 300, 54, C.red, 8, t);
      oval(465, 715, 215, 54, C.red, 8, t);
      oval(480, 986, 250, 104, C.red, 8, t);
      ctext("selected: 3 layers · 3 flags", CX, 1160, 20, 700, C.grey, "center", MONO);
    }
  }
  const kS = pop(t, P2.start + 0.95, 0.3, 2.0);
  if (kS > 0.02) {
    ctx.save(); ctx.translate(792, 1310); ctx.rotate(-0.05); ctx.scale(kS, kS);
    rr(-178, -56, 356, 112, 14, C.canvas, C.redDark, 8);
    T("3 FOR 3.", 0, 2, { size: 62, color: C.redDark, align: "center", baseline: "middle" });
    ctx.restore();
  }
  if (t > P2.start + 1.35) {
    rr(100, 1390, 900, 96, 18, C.panel, C.blue, 4);
    T("VOICE + SECRET + MONEY = SCAM.", CX, 1438, { size: 38, color: C.white, align: "center", baseline: "middle", maxWidth: 840 });
  }
  cursor(948, 1330 + Math.sin(t * 3) * 16, 0.8, 0, -0.15);
}

// ---------------------------------------------------------------------------
// S4 — DO THIS
// ---------------------------------------------------------------------------
function drawRowPanel(y0, y1, stroke, icon, t) {
  const cy = (y0 + y1) / 2;
  rr(110, y0, 880, y1 - y0, 18, C.panel, stroke, 5);
  circle(205, cy, 54, "#232C4B", stroke, 4);
  if (icon === "end") {
    ctx.save(); ctx.translate(205, cy); ctx.rotate(0.78); rr(-32, -12, 64, 24, 8, C.red, C.ink, 4); ctx.restore();
  } else if (icon === "call") {
    rr(172, cy - 38, 66, 76, 10, "#232A44", C.ink, 4); rr(180, cy - 30, 50, 54, 6, C.sky, C.ink, 3);
    ctext("★", 205, cy - 2, 26, 700, C.ink);
    if (Math.sin(t * 8) > 0.2) { ctx.save(); ctx.strokeStyle = C.green; ctx.lineWidth = 4; for (let i = 0; i < 2; i++) { ctx.beginPath(); ctx.arc(242, cy - 4, 18 + i * 12, -0.7, 0.7); ctx.stroke(); } ctx.restore(); }
  } else {
    rr(162, cy - 38, 86, 66, 14, C.white, C.ink, 4);
    ctx.beginPath(); ctx.moveTo(190, cy + 28); ctx.lineTo(180, cy + 100); ctx.lineTo(224, cy + 30); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
    ctext("SHH?", 205, cy - 4, 22, 700, C.ink, "center", MONO);
  }
}
function renderAction(t) {
  const P2 = Pz["s4_action_g2"];
  if (t < 44.66) {
    T("HANG UP.", CX, 270, { size: 78, color: C.textDark, align: "center", baseline: "middle", maxWidth: 820 });
    rr(280, 400, 540, 590, 24, C.panel, C.ink, 7);
    ctext("INCOMING CALL", 540, 444, 20, 700, C.red, "center", MONO);
    circle(550, 548, 52, "#2A3355", C.cyan, 5); ctext("?", 550, 552, 48, 700, C.cyan, "center", MONO);
    ctext("UNKNOWN NUMBER", 550, 634, 32, 700, C.white);
    ctx.save(); ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 18; i++) { const h = 10 + Math.abs(Math.sin(i * 0.9 + t * 8)) * 34; ctx.beginPath(); ctx.moveTo(400 + i * 18, 706 - h / 2); ctx.lineTo(400 + i * 18, 706 + h / 2); ctx.stroke(); }
    ctx.restore();
    rr(400, 790, 300, 100, 22, C.red, C.ink, 5);
    ctext("END CALL", 550, 842, 38, 700, C.white);
    const clickT = 44.28, ck = t > clickT ? 1 - clamp((t - clickT) / 0.28, 0, 1) : 0;
    cursor(t > 43.9 ? 596 : 690, t > 43.9 ? 844 : 760 + Math.sin(t * 12) * 4, 0.9, ck, -0.16);
    marquee(380, 770, 340, 140, t, C.blue, 4);
    if (t > clickT) ctext("call ended", 550, 928, 19, 700, C.sky, "center", MONO);
    flatShadow(210, 1520, 90, 0.14); flatShadow(480, 1520, 90, 0.14); flatShadow(840, 1520, 100, 0.14);
    drawGran(210, 1516, 0.96, t, { phone: false, expr: "deadpan" });
    drawNora(ctx, { x: 480, y: 1516, s: 0.9, t, expr: "determined", pose: { armL: 18, armR: 34 } });
    drawSlick(ctx, { x: 840, y: 1516, s: 0.9, t, expr: "smooth", mask: 1, pose: { armL: 60, armR: 128 } });
    drawVoiceChanger(768, 1250, 0.46, -0.1, { spark: 0.2 });
    return;
  }

  if (t < 48.75) {
    T("DO THIS.", CX, 262, { size: 68, color: C.textDark, align: "center", baseline: "middle", maxWidth: 820 });
    const k1 = pop(t, 44.72, 0.28, 1.8), k2 = pop(t, 45.4, 0.3, 1.8), k3 = pop(t, 46.8, 0.3, 1.8);
    if (k1 > 0.02) { ctx.save(); ctx.translate(CX, 445); ctx.scale(k1, k1); ctx.translate(-CX, -445); drawRowPanel(350, 540, C.red, "end", t); T("1 · HANG UP", 330, 442, { size: 66, color: C.white, align: "left", baseline: "middle", maxWidth: 650 }); ctx.restore(); }
    if (k2 > 0.02) { ctx.save(); ctx.translate(CX, 675); ctx.scale(k2, k2); ctx.translate(-CX, -675); drawRowPanel(560, 790, C.blue, "call", t); T("2 · CALL BACK ON A", 330, 648, { size: 42, color: C.white, align: "left", baseline: "middle", maxWidth: 650 }); T("KNOWN NUMBER", 330, 714, { size: 54, color: C.sky, align: "left", baseline: "middle", maxWidth: 650 }); ctx.restore(); }
    if (k3 > 0.02) { ctx.save(); ctx.translate(CX, 920); ctx.scale(k3, k3); ctx.translate(-CX, -920); drawRowPanel(810, 1030, C.yellow, "safe", t); T("3 · AGREE A FAMILY", 330, 882, { size: 42, color: C.white, align: "left", baseline: "middle", maxWidth: 650 }); T("SAFE WORD", 330, 950, { size: 58, color: C.yellow, align: "left", baseline: "middle", maxWidth: 650 }); ctx.restore(); }
    flatShadow(200, 1530, 85, 0.14); flatShadow(480, 1530, 85, 0.14); flatShadow(838, 1530, 95, 0.14);
    drawGran(200, 1526, 0.88, t, { phone: true, expr: "worried" });
    drawNora(ctx, { x: 480, y: 1526, s: 0.84, t, expr: "determined", pose: { armL: 18, armR: 40 } });
    drawSlick(ctx, { x: 838, y: 1526, s: 0.82, t, expr: "smooth", mask: 1, pose: { armL: 70, armR: 110 } });
    drawVoiceChanger(770, 1276, 0.42, 0.1, { spark: 0.1 });
    return;
  }

  T("HANG UP.", CX, 270, { size: 68, color: C.textDark, align: "center", baseline: "middle", maxWidth: 820 });
  T("CALL BACK ON A NUMBER YOU KNOW.", CX, 350, { size: 38, color: C.textDark, align: "center", baseline: "middle", maxWidth: 900 });
  T("OR AGREE A FAMILY SAFE WORD.", CX, 410, { size: 38, color: C.blue, align: "center", baseline: "middle", maxWidth: 900 });
  rr(240, 796, 580, 236, 22, C.panel, C.cyan, 4);
  ctext("SAVED CONTACT · GRAN ★", 530, 834, 18, 700, C.sky, "center", MONO);
  if (t < 50.3) ctext("calling GRAN…", 530, 916, 34, 700, C.white, "center", MONO);
  else if (t < 51.22) ctext("GRAN: what's the safe word?", 530, 916, 28, 700, C.white, "center", MONO);
  else {
    const ks = pop(t, 51.22, 0.28, 1.8);
    ctx.save(); ctx.translate(530, 916); ctx.scale(ks, ks);
    T("SAFE WORD: PINEAPPLE!", 0, 0, { size: 42, color: C.yellow, align: "center", baseline: "middle", maxWidth: 400 });
    ctx.restore();
  }
  if (t > 51.45) {
    const kc = pop(t, 51.45, 0.25, 2.0);
    ctx.save(); ctx.translate(770, 958); ctx.scale(kc, kc); circle(0, 0, 28, C.green, C.ink, 5); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(-12, 0); ctx.lineTo(-3, 10); ctx.lineTo(13, -9); ctx.stroke(); ctx.restore();
  }
  if (t > 49.6) marquee(220, 776, 620, 276, t, C.blue, 4);
  cursor(560 + Math.sin(t * 2) * 8, 1014, 0.78, t > 50.0 && t < 50.25 ? 0.6 : 0, -0.15);

  flatShadow(190, 1520, 95, 0.14); flatShadow(500, 1520, 95, 0.14); flatShadow(852, 1520, 100, 0.14);
  drawGran(190, 1515, 1.04, t, { phone: true, expr: t > 51.3 ? "relieved" : "deadpan" });
  drawNora(ctx, { x: 500, y: 1515, s: 0.98, t, expr: t > 51.3 ? "relieved" : "determined", pose: { armL: 18, armR: 144 + Math.sin(t * 3) * 3 } });
  ctx.save(); ctx.translate(606, 1214); ctx.rotate(0.14); rr(-18, -32, 36, 64, 8, "#232A44", C.ink, 4); rr(-12, -24, 24, 46, 4, C.sky, C.ink, 3); ctx.restore();
  drawSlick(ctx, { x: 852, y: 1515, s: 0.92, t, expr: "busted", mask: 0, pose: { armL: 54, armR: 46 } });
  drawWig(828, 1260 + Math.sin(t * 2) * 3, 0.62, 0.2, "curls", C.wigBrown);
  drawWig(900, 1300, 0.58, -0.18, "bob", C.wigPink);
  drawVoiceChanger(794, 1290, 0.44, 0.3, { spark: 0 });
}

// ---------------------------------------------------------------------------
// S5 — GAG + CTA
// ---------------------------------------------------------------------------
function renderFinale(t) {
  const P1 = Pz["s5_gag_cta_g1"], L5 = L["05_cta"];
  const ctaStart = L5.start - 0.15;
  const ctaK = clamp((t - ctaStart) / 0.45, 0, 1);
  const bonkT = 60.9;
  const impact = t >= bonkT;

  if (ctaK < 0.06) {
    T("THE PROP TURNS ON HIM.", CX, 252, { size: 54, color: C.textDark, align: "center", baseline: "middle", maxWidth: 880 });
    ctext("voice_changer.exe — runaway", CX, 306, 18, 700, C.blue, "center", MONO);
  }

  const sx = 780;
  flatShadow(186, 1520, 88, 0.14); flatShadow(398, 1520, 95, 0.14); flatShadow(sx, 1526, 115, 0.15);
  if (!impact) {
    const worry = t > P1.start + 1.0;
    drawSlick(ctx, { x: sx, y: 1520, s: 1.04, t, expr: worry ? "panic" : "smooth", mask: worry ? 0.75 : 1, pose: { armL: 124 + Math.sin(t * 12) * 16, armLExtend: 14, armR: 124 + Math.cos(t * 12) * 16, armRExtend: 14 } });
  } else {
    ctx.save(); ctx.translate(sx, 1520); ctx.scale(1.1, 0.64);
    drawSlick(ctx, { x: 0, y: 0, s: 1.02, t, expr: "busted", mask: 0, pose: { armL: 150, armR: 150, armLExtend: 4, armRExtend: 4 } });
    ctx.restore();
  }

  const wigStyles = [["bun", C.wigGrey], ["bob", C.wigPink], ["punk", C.wigBlue], ["curls", C.wigBrown], ["cap", C.wigBlonde]];
  const N = 15, landed = [];
  for (let i = 0; i < N; i++) {
    const li = P1.start + 0.15 + i * 0.3, fly = 1.0 + (i % 3) * 0.08;
    if (t < li) continue;
    const [style, col] = wigStyles[i % wigStyles.length];
    if (t < li + fly) {
      const k = (t - li) / fly, row = Math.floor(i / 3), cc = i % 3;
      const tx = sx + (cc - 1) * 64 + (row % 2 ? 22 : -22), ty = 1492 - Math.min(row, 4) * 36 + (cc % 2 ? 8 : -8);
      const x = lerp(690 + (i % 3 - 1) * 14, tx, k);
      const y = lerp(1170, ty, k) - Math.sin(k * Math.PI) * (320 + (i % 5) * 40);
      drawWig(x, y, 0.7, i * 1.1 + k * 3.2, style, col);
    } else landed.push({ i, style, col });
  }
  landed.sort((a, b) => Math.floor(a.i / 3) - Math.floor(b.i / 3));
  for (const { i, style, col } of landed) {
    const row = Math.floor(i / 3), cc = i % 3;
    const x = sx + (cc - 1) * 64 + (row % 2 ? 22 : -22), y = 1492 - Math.min(row, 4) * 36 + (cc % 2 ? 8 : -8);
    drawWig(x, y, 0.72, (i % 2 ? 1 : -1) * (0.18 + row * 0.03), style, col);
  }

  const tipU = clamp((t - (bonkT - 0.42)) / 0.42, 0, 1);
  const px = impact ? 728 : lerp(682, 728, tipU), py = impact ? 1082 : lerp(1240, 1082, tipU);
  const ps = impact ? 1.85 : lerp(1.12, 1.85, Easing.inOutQuad(tipU));
  const prot = impact ? -0.86 : lerp(0.02, -0.86, Easing.inOutQuad(tipU)) + (1 - tipU) * Math.sin(t * 24) * 0.03;
  drawVoiceChanger(px, py, ps, prot, { spark: impact ? 0 : 1, glow: 1 });

  if (impact) {
    if (t < bonkT + 1.25) {
      const a = 1 - clamp((t - (bonkT + 0.8)) / 0.45, 0, 1);
      if (a > 0.45) {
        ctx.save(); ctx.globalAlpha = a; ctx.translate(824, 766); ctx.rotate(-0.08);
        burstPath(0, 0, 136, 88, 11, 0.15); ctx.fillStyle = C.yellow; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
        T("BONK!", 0, 2, { size: 62, color: C.redDark, align: "center", baseline: "middle" });
        ctx.restore();
      }
    }
    const ma = clamp((t - bonkT) / 0.3, 0, 1);
    ctx.save(); ctx.translate(974, 1128 - (1 - ma) * 30); ctx.rotate(0.68 + Math.sin(t * 2) * 0.08); ctx.scale(0.82, 0.82);
    ctx.beginPath(); ctx.ellipse(0, 0, 48, 58, 0, 0, TAU); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, -10, 10, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 6, 25, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
    ctx.strokeStyle = AGM.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(38, 18); ctx.quadraticCurveTo(68, 44, 54, 76); ctx.stroke();
    ctx.restore();
    if (t > bonkT + 0.35) {
      ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(888, 1430); ctx.lineTo(944, 1380); ctx.stroke(); ctx.restore();
      ctx.save(); ctx.strokeStyle = AGM.slick; ctx.lineWidth = 14; ctx.lineCap = "round"; ctx.beginPath(); ctx.moveTo(888, 1430); ctx.lineTo(950, 1372 + Math.sin(t * 5) * 4); ctx.stroke(); ctx.restore();
      circle(956, 1364 + Math.sin(t * 5) * 4, 15, AGM.mask, C.ink, 5);
      drawWig(978, 1300 + Math.sin(t * 5) * 4, 0.58, 0.25, "bun", C.wigGrey);
    }
  }

  drawGran(398, 1515, 1.0, t, { phone: true, expr: impact || ctaK > 0.1 ? "relieved" : "deadpan" });
  const nExpr = ctaK > 0.1 ? "relieved" : (impact ? "relieved" : "skeptical");
  const nPose = ctaK > 0.1 ? { armL: 18, armR: 146 + Math.sin(t * 5) * 9 } : { armL: 16, armR: impact ? 62 : 28 };
  drawNora(ctx, { x: 186, y: 1515, s: 0.96, t, expr: nExpr, pose: nPose });
  if (t > P1.start + 0.8 && !impact && ctaK < 0.06) marquee(604, 930, 272, 360, t, C.blue, 4);

  if (ctaK > 0.06) {
    const k = pop(t, ctaStart, 0.45, 1.5), pulse = 1 + 0.014 * Math.sin(t * 4.4);
    ctx.save(); ctx.translate(CX, 670); ctx.scale(k * pulse, k * pulse);
    rr(-440, -320, 880, 640, 22, C.panel, C.ink, 8);
    rr(-440, -320, 880, 70, 22, C.bar, C.ink, 8); ctx.fillStyle = C.bar; ctx.fillRect(-437, -278, 874, 29);
    circle(-402, -285, 9, C.red, C.ink, 3); circle(-374, -285, 9, C.yellow, C.ink, 3); circle(-346, -285, 9, C.green, C.ink, 3);
    ctext("ALMOST GOT ME — NEXT TRICK?", -314, -285, 20, 700, C.sky, "left", MONO);
    T("WHICH TRICK", 0, -180, { size: 74, color: C.white, align: "center", baseline: "middle", maxWidth: 780 });
    T("SHOULD SLICK", 0, -86, { size: 74, color: C.white, align: "center", baseline: "middle", maxWidth: 780 });
    T("TRY NEXT?", 0, 18, { size: 88, color: C.red, align: "center", baseline: "middle", maxWidth: 780 });
    rr(-250, 118, 500, 92, 20, C.blue, C.ink, 6);
    T("TELL US IN THE COMMENTS.", 0, 165, { size: 34, color: C.white, align: "center", baseline: "middle", maxWidth: 450 });
    ctx.restore();
    const click = Math.max(0, Math.sin(t * 4.2)) > 0.82 ? 0.7 : 0;
    cursor(720 + Math.sin(t * 2.3) * 20, 690 + Math.cos(t * 2.1) * 14, 0.88, click, -0.16);
    for (let i = 0; i < 3; i++) {
      const bx = 156 + i * 58 + Math.sin(t * 2 + i) * 6, by = 1042 - i * 24 + Math.cos(t * 2.4 + i) * 5;
      rr(bx - 24, by - 18, 48, 36, 12, i === 1 ? C.cyan : C.sky, C.ink, 4);
      ctx.beginPath(); ctx.moveTo(bx - 10, by + 18); ctx.lineTo(bx - 16, by + 32); ctx.lineTo(bx + 4, by + 18); ctx.closePath(); ctx.fillStyle = i === 1 ? C.cyan : C.sky; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
      for (let d = 0; d < 3; d++) circle(bx - 10 + d * 10, by, 3, C.ink);
    }
  }

  if (t > L5.end + 0.3) {
    TU("Source: U.S. FTC Consumer Advice — “Grandpa, I need your help!” and “Scammers use AI to enhance their family emergency schemes”", CX, 1758, { size: 20, weight: 600, color: "#C9D2E8", align: "center", baseline: "middle", maxWidth: 980 });
    TU("Shared family password guidance: FBI Elder Fraud · consumer.ftc.gov · fbi.gov · accessed 23 Dec 2026", CX, 1790, { size: 20, weight: 600, color: "#C9D2E8", align: "center", baseline: "middle", maxWidth: 980 });
    TU("Educational only. Not financial or investment advice. No real brand or person is depicted as a villain.", CX, 1822, { size: 19, weight: 600, color: "#9AA6C4", align: "center", baseline: "middle", maxWidth: 980 });
  }
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
st.start((t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  studioChrome(t);
  const sc = sceneAt(t), sT = t - sc.start;
  if (sc.id === "s1_hook") renderHook(t);
  else if (sc.id === "s2_chase") renderChase(t);
  else if (sc.id === "s3_tell") renderTell(t);
  else if (sc.id === "s4_action") renderAction(t);
  else renderFinale(t);
  const fl = 1 - clamp(sT / 0.18, 0, 1);
  if (fl > 0.02 && sc.id !== "s1_hook") { ctx.save(); ctx.globalAlpha = fl * 0.12; ctx.fillStyle = C.cyan; ctx.fillRect(92, 214, 944, 1454); ctx.restore(); }
  const cue = currentCue(t);
  if (cue) O.captionBar(ctx, st, { P, W, H, cue, t });
});
window.EXPLAINER_META = { id: spec.productionId, title: spec.title, duration: timing.duration };
