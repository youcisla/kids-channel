// S1E02 — "The Boss Who Wasn't" (Almost Got Me) — Style B: Deadpan Minimalist Doodle.
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, smoothstep, Easing, roundRect } from "../../lib/tiny.js";
import { drawNora, drawSlick, AGM } from "../../lib/cast.js";
import * as O from "../../lib/overlays.js";

const FONT = O.FONT;
const HEAD = "'Comic Sans MS', 'Fredoka', 'Trebuchet MS', sans-serif";
await Promise.all([document.fonts.load("700 60px Fredoka"), document.fonts.load("600 40px Fredoka")]).catch(() => {});
const spec = await (await fetch("./spec.json", { cache: "no-store" })).json();
const timing = await (await fetch("./timing.json", { cache: "no-store" })).json();
const FPS = (spec.render && spec.render.fps) || 30;
const st = new ExplainerStage({
  id: spec.productionId, title: spec.title, fps: FPS, duration: timing.duration, bg: "#FFFFFF",
  chapters: timing.scenes.map((s) => ({ title: s.id, start: s.start, end: s.end })), captions: [], events: [],
});
st.meta.bgm = "none";
const ctx = st.ctx, W = st.W, H = st.H, P = st.isPortrait;
const L = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const Sc = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const Pz = Object.fromEntries((timing.pauses || []).map((p) => [p.id, { start: p.start, end: p.end, dur: p.end - p.start }]));

const C = {
  white: "#FFFFFF", black: "#000000", ink: "#111111", red: "#F40000", blue: "#1667D9",
  sky: "#C5ECFD", tan: "#F1CD98", yellow: "#FFE45C", green: "#75FF59", purple: "#BB3EE0",
  orange: "#F7BA61", grey: "#666666", light: "#EFEFEF", floor: "#F4F4F4", cream: "#FFF9EC",
  cardCols: ["#F40000", "#1667D9", "#F7BA61", "#75FF59", "#BB3EE0", "#FFE45C", "#C5ECFD"],
};

const T = (text, x, y, o = {}) => st.drawText(String(text), x, y, { family: HEAD, weight: 700, ...o });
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
function ctext(s, x, y, size, weight, color, align = "center", font = HEAD) {
  ctx.save(); ctx.font = `${weight} ${size}px ${font}`; ctx.textAlign = align; ctx.textBaseline = "middle"; ctx.fillStyle = color; ctx.fillText(String(s), x, y); ctx.restore();
}
function marker(pts, color, lw = 8, jitter = 0, alpha = 1, wob = 0) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  pts.forEach(([px, py], i) => {
    const jx = jitter ? Math.sin(i * 2.3 + wob) * jitter : 0, jy = jitter ? Math.cos(i * 1.7 + wob) * jitter : 0;
    if (i) ctx.lineTo(px + jx, py + jy); else ctx.moveTo(px + jx, py + jy);
  });
  ctx.stroke(); ctx.restore();
}
function wavyLine(x0, x1, y, color, lw = 8, t = 0, amp = 4) {
  const n = Math.max(3, Math.round((x1 - x0) / 42));
  const pts = [];
  for (let i = 0; i <= n; i++) pts.push([lerp(x0, x1, i / n), y + Math.sin(i * 1.9 + t * 1.5) * amp]);
  marker(pts, color, lw, 0, 1);
}
function handOval(cx, cy, rx, ry, color, lw = 8, t = 0) {
  for (let pass = 0; pass < 2; pass++) {
    const pts = [];
    for (let i = 0; i <= 30; i++) {
      const a = (pass ? 1.04 : -0.04) + (i / 30) * Math.PI * 2.05;
      pts.push([cx + Math.cos(a) * rx * (pass ? 1.03 : 1), cy + Math.sin(a) * ry * (pass ? 0.97 : 1)]);
    }
    marker(pts, color, lw, 3, pass ? 0.75 : 0.95, t + pass);
  }
}
function handArrow(x0, y0, x1, y1, color = C.red, lw = 7, bend = 0.12) {
  const mx = (x0 + x1) / 2 + (y1 - y0) * bend, my = (y0 + y1) / 2 - (x1 - x0) * bend;
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo(mx, my, x1, y1); ctx.stroke();
  const a = Math.atan2(y1 - my, x1 - mx);
  ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a + 2.55) * 22, y1 + Math.sin(a + 2.55) * 22); ctx.lineTo(x1, y1); ctx.lineTo(x1 + Math.cos(a - 2.55) * 22, y1 + Math.sin(a - 2.55) * 22); ctx.stroke();
  ctx.restore();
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
// Doodle props
// ---------------------------------------------------------------------------
function giftCard(cx, cy, w, h, rot = 0, color = C.red, label = "GIFT", scale = 1) {
  if (scale <= 0.01) return;
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(scale, scale);
  rr(-w / 2, -h / 2, w, h, w * 0.1, color, C.ink, Math.max(3, w * 0.05));
  ctx.fillStyle = C.white; ctx.fillRect(-w * 0.4, -h * 0.13, w * 0.68, h * 0.34);
  ctx.strokeStyle = C.ink; ctx.lineWidth = Math.max(2, w * 0.035); ctx.strokeRect(-w * 0.4, -h * 0.13, w * 0.68, h * 0.34);
  ctext(label, -w * 0.06, h * 0.04, Math.max(9, Math.floor(h * 0.22)), 700, C.ink);
  circle(w * 0.27, -h * 0.29, w * 0.075, C.yellow, C.ink, Math.max(2, w * 0.03));
  for (let i = 0; i < 5; i++) { ctx.fillStyle = C.ink; ctx.fillRect(-w * 0.34 + i * w * 0.14, h * 0.34, w * 0.05, h * 0.15); }
  ctx.restore();
}
function bossBadge(x, y, rot = -0.12, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-38, -24, 76, 48, 4, C.white, C.ink, 4);
  ctext("BOSS", 0, 1, 24, 700, C.red);
  ctx.restore();
}
function paintChrome() {
  ctx.fillStyle = C.white; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.strokeStyle = C.black; ctx.lineWidth = 8; ctx.strokeRect(4, 4, W - 8, H - 8); ctx.restore();
  // Paint-style toolbar
  ctx.fillStyle = "#F5F5F5"; ctx.fillRect(8, 8, W - 16, 76);
  ln(8, 84, W - 8, 84, C.black, 4);
  for (let i = 0; i < 7; i++) {
    const bx = 32 + i * 58, by = 22;
    rr(bx, by, 44, 38, 3, C.white, C.ink, 3);
    if (i === 0) { ctx.beginPath(); ctx.moveTo(bx + 11, by + 31); ctx.lineTo(bx + 22, by + 9); ctx.lineTo(bx + 33, by + 31); ctx.closePath(); ctx.fillStyle = C.ink; ctx.fill(); }
    else if (i === 1) rr(bx + 9, by + 10, 26, 19, 2, C.sky, C.ink, 3);
    else if (i === 2) circle(bx + 22, by + 20, 11, null, C.ink, 3);
    else if (i === 3) { ln(bx + 9, by + 10, bx + 35, by + 29, C.ink, 3); ln(bx + 35, by + 10, bx + 9, by + 29, C.ink, 3); }
    else if (i === 4) { ctx.fillStyle = C.ink; ctx.fillRect(bx + 9, by + 12, 26, 5); ctx.fillRect(bx + 9, by + 23, 26, 5); }
    else if (i === 5) { ln(bx + 16, by + 26, bx + 22, by + 11, C.ink, 4); circle(bx + 28, by + 26, 5, C.red, C.ink, 2); }
    else { ctx.fillStyle = C.yellow; ctx.fillRect(bx + 9, by + 9, 26, 22); ctx.strokeStyle = C.ink; ctx.lineWidth = 3; ctx.strokeRect(bx + 9, by + 9, 26, 22); }
  }
  ctext("case02_boss.paint — Paint", 448, 42, 21, 700, "#555555", "left", HEAD);
  circle(872, 42, 10, C.red, C.ink, 3);
  ctext("ALMOST GOT ME", 890, 43, 23, 700, C.black, "left", FONT);
  // brand strip
  circle(62, 116, 10, C.red, C.ink, 3);
  TU("ALMOST GOT ME", 82, 117, { size: 26, color: C.black, align: "left", baseline: "middle" });
  ctx.save(); ctx.translate(780, 115); ctx.rotate(-0.025);
  rr(-224, -23, 448, 46, 5, C.white, C.ink, 4);
  ctx.fillStyle = C.yellow; ctx.fillRect(-212, 11, 424, 7);
  ctext("CASE 02 — THE BOSS WHO WASN'T", 0, -2, 19, 700, C.black);
  ctx.restore();
  ln(40, 150, W - 40, 150, C.black, 4);
}
function drawAisle(t, scroll) {
  ctx.fillStyle = C.white; ctx.fillRect(40, 350, 1000, 1400);
  const rows = [{ by: 520, bg: "#F1FAFF" }, { by: 680, bg: "#FFF7E6" }, { by: 840, bg: "#F7F4FF" }];
  const step = 108;
  for (let r = 0; r < rows.length; r++) {
    const by = rows[r].by;
    rr(46, by - 164, 988, 164, 0, rows[r].bg, null, 0);
    const off = ((scroll % step) + step) % step;
    for (let i = -1; i < 10; i++) {
      const cx = 46 + i * step + step - off + 42;
      if (cx < 86 || cx > 1000) continue;
      const col = C.cardCols[(i * 3 + r * 5 + 21) % C.cardCols.length];
      giftCard(cx, by - 62, 76, 104, Math.sin(i * 1.7 + r) * 0.06, col, "GIFT");
    }
    ln(46, by, 1034, by, C.black, 8);
    ctx.fillStyle = C.ink;
    for (let x = 70; x < 1030; x += 108) { ctx.fillRect(x, by - 168, 5, 12); }
  }
  ln(46, 350, 46, 840, C.black, 8); ln(1034, 350, 1034, 840, C.black, 8);
  ctx.fillStyle = C.floor; ctx.fillRect(44, 840, 992, 700);
  ctx.save(); ctx.strokeStyle = "#D8D8D8"; ctx.lineWidth = 3;
  for (let x = 190; x < 1040; x += 150) { ctx.beginPath(); ctx.moveTo(x, 842); ctx.lineTo(x - 36, 1540); ctx.stroke(); }
  ctx.beginPath(); ctx.moveTo(46, 1180); ctx.lineTo(1034, 1180); ctx.stroke(); ctx.restore();
  ln(44, 1540, 1036, 1540, C.black, 5);
}
function drawStopSign(cx, cy, r) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(Math.PI / 8);
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
  ctext("STOP", cx, cy + 2, Math.round(r * 0.56), 700, C.white);
}
function drawDentistScene(x, y, w, h, t) {
  rr(x, y, w, h, 18, C.tan, C.ink, 7);
  rr(x, y, w, 46, 18, C.blue, C.ink, 6);
  ctx.fillStyle = C.blue; ctx.fillRect(x + 3, y + 26, w - 6, 20);
  ctext("THE REAL BOSS", x + 18, y + 24, 22, 700, C.white, "left");
  ctext("9:00 A.M.", x + w - 18, y + 24, 19, 700, C.white, "right");
  // wall sign + tooth
  ctext("DENTIST", x + 84, y + 86, 24, 700, C.red);
  ctx.save(); ctx.translate(x + w - 64, y + 92); ctx.scale(0.9, 0.9);
  ctx.beginPath(); ctx.moveTo(-18, 20); ctx.quadraticCurveTo(-24, -18, -8, -20); ctx.quadraticCurveTo(0, -10, 8, -20); ctx.quadraticCurveTo(24, -18, 18, 20); ctx.quadraticCurveTo(8, 28, 6, 8); ctx.quadraticCurveTo(0, 0, -6, 8); ctx.quadraticCurveTo(-8, 28, -18, 20); ctx.closePath();
  ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
  // lamp
  ln(x + 356, y + 156, x + 300, y + 120, C.ink, 7);
  ctx.beginPath(); ctx.arc(x + 262, y + 120, 42, Math.PI, TAU); ctx.fillStyle = "#C9CED8"; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
  ctx.save(); ctx.globalAlpha = 0.55; ctx.beginPath(); ctx.moveTo(x + 238, y + 122); ctx.lineTo(x + 286, y + 122); ctx.lineTo(x + 320, y + 245); ctx.lineTo(x + 190, y + 245); ctx.closePath(); ctx.fillStyle = C.yellow; ctx.fill(); ctx.restore();
  // chair
  rr(x + 112, y + 206, 214, 252, 36, "#D6E2FF", C.ink, 7);
  rr(x + 96, y + 360, 260, 58, 26, "#B9C8F2", C.ink, 7);
  // generic boss in chair
  rr(x + 170, y + 246, 142, 132, 26, "#4C5A78", C.ink, 6);
  ctx.beginPath(); ctx.moveTo(x + 202, y + 250); ctx.lineTo(x + 241, y + 286); ctx.lineTo(x + 280, y + 250); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 234, y + 276); ctx.lineTo(x + 248, y + 300); ctx.lineTo(x + 234, y + 336); ctx.lineTo(x + 220, y + 300); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();
  circle(x + 241, y + 202, 46, C.tan, C.ink, 6);
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
  ctx.beginPath(); ctx.arc(x + 220, y + 194, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.arc(x + 262, y + 194, 7, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(x + 241, y + 220, 17 + Math.sin(t * 6) * 2, 14, 0, 0, TAU); ctx.fillStyle = C.ink; ctx.fill(); ctx.stroke(); ctx.restore();
  ctx.fillStyle = C.white; ctx.fillRect(x + 232, y + 210, 18, 6);
  // tiny toothbrush hand
  ln(x + 300, y + 288, x + 332, y + 250, C.ink, 6); circle(x + 336, y + 246, 9, C.tan, C.ink, 4);
  ctext("just a cleaning", x + 241, y + 402, 22, 700, C.ink);
}
function drawFountainProp(px, py, rot, t, sputter = 0) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(rot);
  // spring
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round";
  ctx.beginPath();
  for (let i = 0; i <= 8; i++) { const yy = -196 - i * 12; const xx = (i % 2 ? 1 : -1) * (34 + i * 2); if (i === 0) ctx.moveTo(xx, yy); else ctx.lineTo(xx, yy); }
  ctx.stroke(); ctx.restore();
  // lid tray
  rr(-108, -316, 216, 34, 10, C.red, C.ink, 7);
  if (sputter > 0.01) { for (let i = 0; i < 4; i++) ln(-70 + i * 44, -322, -88 + i * 48, -356 - sputter * 16, C.ink, 4); }
  // box
  rr(-104, -196, 208, 196, 10, C.tan, C.ink, 7);
  rr(-70, -144, 140, 58, 6, C.white, C.ink, 4);
  ctext("GIFT CARDS", 0, -114, 24, 700, C.ink);
  ctx.save(); ctx.globalAlpha = 0.6; ctx.fillStyle = C.orange; ctx.fillRect(-104, -60, 208, 24); ctx.restore();
  ctx.restore();
}
function drawPhoneShell(cx, cy, w, h, rot = 0) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot);
  rr(-w / 2, -h / 2, w, h, w * 0.12, "#2B2F3A", C.ink, 6);
  rr(-w / 2 + w * 0.065, -h / 2 + h * 0.055, w * 0.87, h * 0.89, w * 0.085, C.white, C.ink, 4);
  rr(-w * 0.14, -h / 2 + h * 0.018, w * 0.28, h * 0.018, 6, C.ink, null, 0);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// S1 — HOOK
// ---------------------------------------------------------------------------
function renderHook(t) {
  const P1 = Pz["s1_hook_g1"];
  T("URGENT FAVOR.", 540, 232, { size: 96, color: C.black, align: "center", baseline: "middle", maxWidth: 950 });
  ctx.save(); const hl = clamp((t - 0.9) / 0.4, 0, 1); ctx.globalAlpha = 0.95; rr(152, 326, 776 * hl, 64, 8, C.yellow, null, 0); ctx.restore();
  T("BUY FIVE GIFT CARDS.", 540, 358, { size: 72, color: C.black, align: "center", baseline: "middle", maxWidth: 920 });
  T("TELL NO ONE.", 540, 474, { size: 96, color: C.black, align: "center", baseline: "middle", maxWidth: 860 });
  wavyLine(210, 870, 540, C.red, 9, t, 3);
  wavyLine(310, 770, 404, C.blue, 7, t + 1, 3);

  // Nora's phone panel
  rr(70, 575, 480, 425, 20, C.sky, C.ink, 7);
  rr(70, 575, 480, 58, 20, C.ink, C.ink, 0);
  ctx.fillStyle = C.ink; ctx.fillRect(73, 610, 474, 23);
  ctext("NORA'S PHONE · 9:00 A.M.", 92, 605, 22, 700, C.white, "left");
  const b1 = pop(t, 0.02, 0.25), b2 = pop(t, 1.42, 0.25), b3 = pop(t, 3.12, 0.25);
  if (b1 > 0.02) { ctx.save(); ctx.translate(250, 688); ctx.scale(b1, b1); rr(-160, -30, 320, 60, 16, C.white, C.ink, 4); ctext("Urgent favor.", 0, 1, 30, 700, C.ink); ctx.restore(); }
  if (b2 > 0.02) { ctx.save(); ctx.translate(262, 766); ctx.scale(b2, b2); rr(-180, -30, 360, 60, 16, C.white, C.ink, 4); ctext("Buy five gift cards.", 0, 1, 29, 700, C.ink); ctx.restore(); }
  if (b3 > 0.02) { ctx.save(); ctx.translate(238, 844); ctx.scale(b3, b3); rr(-155, -30, 310, 60, 16, C.white, C.ink, 4); ctext("Tell no one.", 0, 1, 30, 700, C.ink); ctx.restore(); }
  ctext("sender: unknown number", 310, 940, 23, 700, C.red);
  // red flag icon in panel
  ln(126, 930, 126, 980, C.ink, 5); ctx.beginPath(); ctx.moveTo(126, 928); ctx.lineTo(168, 942); ctx.lineTo(126, 958); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke();

  // five gift cards pop during the deadpan hold
  const cts = [4.65, 5.30, 5.95, 6.60, 7.25];
  if (t > 4.5) {
    T("5 CARDS?", 610, 588, { size: 42, color: C.red, align: "left", baseline: "middle" });
    const xs = [610, 696, 782, 868, 954], ys = [712, 738, 712, 738, 712], rots = [-0.16, -0.08, 0, 0.08, 0.16];
    for (let i = 0; i < 5; i++) {
      const k = pop(t, cts[i], 0.26, 2.0);
      if (k > 0.02) giftCard(xs[i], ys[i], 88, 128, rots[i], C.cardCols[i], "GIFT", k);
    }
    if (t > 7.5) handArrow(604, 620, 648, 660, C.red, 6, 0.25);
  }

  // cast
  const nExpr = t > P1.start + 0.4 ? "neutral" : "worried";
  drawNora(ctx, { x: 240, y: 1512, s: 1.06, t, expr: nExpr, pose: { armL: 16, armR: 116 } });
  drawSlick(ctx, { x: 832, y: 1512, s: 1.0, t, expr: "smooth", mask: 1, pose: { armL: 98, armLExtend: 34, armR: 66 } });
  bossBadge(806, 1272, -0.12, 1.0);
  if (t > P1.start + 1.5) {
    circle(332, 1092, 6, C.white, C.ink, 3); circle(354, 1078, 9, C.white, C.ink, 3);
    T("...", 404, 1072, { size: 44, color: C.blue, align: "center", baseline: "middle" });
  }
}

// ---------------------------------------------------------------------------
// S2 — CHASE
// ---------------------------------------------------------------------------
function renderChaseSetup(t) {
  T("MONDAY, 9:00 A.M.", 70, 222, { size: 60, color: C.black, align: "left", baseline: "middle", maxWidth: 760 });
  // clock at 9:00
  const cx = 948, cy = 220;
  circle(cx, cy, 54, C.white, C.ink, 7);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; circle(cx + Math.cos(a) * 42, cy + Math.sin(a) * 42, 3.5, C.ink); }
  ln(cx, cy, cx, cy - 30, C.ink, 7); ln(cx, cy, cx - 24, cy, C.red, 7); circle(cx, cy, 6, C.ink);
  T("NORA'S PHONE SAYS:", 78, 318, { size: 36, color: C.blue, align: "left", baseline: "middle" });
  // phone message bubble
  rr(70, 366, 470, 218, 26, C.white, C.ink, 7);
  ctx.beginPath(); ctx.moveTo(120, 578); ctx.lineTo(104, 628); ctx.lineTo(176, 580); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.stroke();
  ctx.fillStyle = C.white; ctx.fillRect(118, 570, 62, 10);
  ctext("BOSS (?)", 100, 404, 25, 700, C.red, "left");
  ctext("Urgent favor.", 100, 462, 42, 700, C.ink, "left");
  ctext("Buy five gift cards. Tell no one.", 100, 520, 26, 700, C.ink, "left");
  // right panel switches to the real boss at "Her boss is, in fact..."
  if (t < 14.22) {
    rr(590, 360, 440, 500, 18, C.sky, C.ink, 7);
    rr(590, 360, 440, 48, 18, C.ink, C.ink, 0); ctx.fillStyle = C.ink; ctx.fillRect(593, 388, 434, 20);
    ctext("WHO TEXTED NORA?", 610, 384, 22, 700, C.white, "left");
    drawSlick(ctx, { x: 810, y: 800, s: 0.64, t, expr: "smooth", mask: 1, pose: { armL: 120, armLExtend: 20, armR: 70 } });
    bossBadge(788, 628, -0.14, 0.95);
    handArrow(704, 486, 760, 560, C.red, 6, -0.2);
    T("A \"BOSS\" WHO TEXTS.", 810, 920, { size: 40, color: C.ink, align: "center", baseline: "middle", maxWidth: 430 });
  } else {
    ctx.save(); const k = pop(t, 14.22, 0.3, 1.7); ctx.translate(810, 610); ctx.scale(k, k); ctx.translate(-810, -610);
    drawDentistScene(590, 360, 440, 500, t);
    ctx.restore();
    T("AT THE DENTIST.", 810, 920, { size: 50, color: C.red, align: "center", baseline: "middle", maxWidth: 430 });
  }
  drawNora(ctx, { x: 250, y: 1512, s: 1.08, t, expr: "worried", pose: { armL: 16, armR: 118 } });
  flatShadow(250, 1518, 120, 0.14);
}

function renderChase(t) {
  const P1 = Pz["s2_chase_g1"], P2 = Pz["s2_chase_g2"], P3 = Pz["s2_chase_g3"];
  if (t < 17.42) { renderChaseSetup(t); return; }
  const frozenScroll = (P2.start - 17.4) * 150;
  if (t < P1.start) drawAisle(t, (t - 17.4) * 150);
  else if (t < P3.start) drawAisle(t, frozenScroll);
  else drawAisle(t, frozenScroll + (t - P3.start) * 12);
  T("GIFT-CARD AISLE", 70, 222, { size: 64, color: C.black, align: "left", baseline: "middle", maxWidth: 640 });
  T("MONDAY · 9:07 A.M.", 1016, 224, { size: 28, color: C.blue, align: "right", baseline: "middle" });

  if (t < P2.start) {
    // running chase
    const ph = (((t - P1.start) * 0.34) % 2 + 2) % 2;
    const u = ph < 1 ? ph : 2 - ph;
    const dir = ph < 1 ? 1 : -1;
    const nx = 350 + u * 330;
    const sx = dir > 0 ? nx - 270 : nx + 270;
    const bounce = Math.abs(Math.sin((t - P1.start) * 9.5)) * 9;
    // speed lines
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 4; i++) {
      const yy = 1250 + i * 52, off = (t * 240 + i * 70) % 120;
      const bx = dir > 0 ? nx - 340 - off : nx + 260 + off;
      ctx.beginPath(); ctx.moveTo(bx, yy); ctx.lineTo(bx - dir * 70, yy); ctx.stroke();
    }
    ctx.restore();
    flatShadow(nx, 1516, 100, 0.15); flatShadow(sx, 1516, 105, 0.15);
    drawNora(ctx, { x: nx, y: 1504 - bounce * 0.4, s: 1.0, flip: dir < 0, t, expr: "worried", pose: { armL: 22, armR: 124 + Math.sin(t * 8) * 6 } });
    drawSlick(ctx, { x: sx, y: 1504 - bounce * 0.5, s: 1.04, flip: dir < 0, t, expr: "smooth", mask: 1, pose: { armL: 38 + Math.sin(t * 8) * 4, armLExtend: 4, armR: 112 + Math.cos(t * 8) * 7, armRExtend: 14 } });
    bossBadge(sx + dir * 4, 1504 - bounce * 0.5 - 312, dir > 0 ? -0.1 : 0.1, 0.92);
    for (let i = 0; i < 3; i++) {
      const fx = sx + dir * (104 + i * 15), fy = 1504 - 308 - bounce * 0.5 + i * 30 + Math.sin(t * 10 + i) * 10;
      giftCard(fx, fy, 54, 76, dir * (0.2 + i * 0.18) + Math.sin(t * 9 + i) * 0.12, C.cardCols[(i + 1) % C.cardCols.length], "GIFT");
    }
    // dust puffs
    for (let i = 0; i < 3; i++) { const px = dir > 0 ? sx - 80 - i * 36 : sx + 80 + i * 36; circle(px, 1492 - i * 12, 13 - i * 3, C.white, C.ink, 4); }
  } else if (t < P3.start) {
    // mask slips
    const slip = smoothstep(0, 0.75, t - P2.start);
    flatShadow(262, 1516, 100, 0.15); flatShadow(618, 1516, 105, 0.15);
    drawNora(ctx, { x: 262, y: 1512, s: 1.0, t, expr: "skeptical", pose: { armL: 16, armR: 28 } });
    drawSlick(ctx, { x: 618, y: 1512, s: 1.04, t, expr: "busted", mask: 0, pose: { armL: 52, armR: 44, armLExtend: 6, armRExtend: 4 } });
    // the cream mask sliding off to the side on its red string
    const mx = 618 + 4 * 1.04 + 128 * slip, my = 1512 - 386 * 1.04 - 22 * slip;
    const hx = 618 + 4 * 1.04, hy = 1512 - 386 * 1.04;
    ctx.save(); ctx.strokeStyle = AGM.red; ctx.lineWidth = 7; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(hx + 46, hy - 34); ctx.quadraticCurveTo(hx + 96, hy - 92, mx - 28, my - 48); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.translate(mx, my); ctx.rotate(0.5 * slip + Math.sin(t * 3) * 0.04); ctx.scale(1.04, 1.04);
    ctx.beginPath(); ctx.ellipse(0, 0, 56, 68, 0, 0, TAU); ctx.fillStyle = C.cream; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 22, -10, 12, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 8, 30, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke(); ctx.restore();
    bossBadge(596, 1202, -0.26, 0.95);
    if (t > P2.start + 0.15) T("MASK: SLIPPING.", 540, 318, { size: 44, color: C.red, align: "center", baseline: "middle", maxWidth: 800 });
    circle(332, 1150, 6, C.white, C.ink, 3); circle(354, 1136, 9, C.white, C.ink, 3);
    T("...", 402, 1128, { size: 42, color: C.blue, align: "center", baseline: "middle" });
  } else {
    // gift-card fountain buries Slick
    const p = clamp((t - P3.start) / (P3.end - P3.start), 0, 1);
    const sS = lerp(1.0, 0.88, smoothstep(0.25, 0.9, p));
    flatShadow(216, 1516, 100, 0.15); flatShadow(760, 1516, 125, 0.15);
    // Slick first, then the pile covers him
    drawSlick(ctx, { x: 760, y: 1512, s: sS, t, expr: p > 0.25 ? "panic" : "smooth", mask: 0, pose: { armL: 140 + Math.sin(t * 8) * 12, armR: 142 + Math.cos(t * 8) * 12, armLExtend: 10, armRExtend: 10 } });
    // fountain prop
    const sput = 0.5 + 0.5 * Math.sin(t * 22);
    drawFountainProp(430, 1510, Math.sin(t * 17) * 0.025, t, sput);
    // spring coil = launch visual
    const coilTop = 1140 + Math.sin(t * 24) * 18;
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(430, 1194);
    for (let i = 0; i <= 6; i++) ctx.lineTo(430 + (i % 2 ? 1 : -1) * 30, lerp(1194, coilTop, i / 6));
    ctx.stroke(); ctx.restore();
    // cards: launched from the prop toward Slick, then settle into a mound
    const N = 30;
    const landed = [];
    for (let i = 0; i < N; i++) {
      const li = P3.start + 0.05 + i * 0.115, fly = 1.0 + (i % 4) * 0.06;
      if (t < li) continue;
      const col = C.cardCols[(i * 5 + 2) % C.cardCols.length];
      if (t < li + fly) {
        const k = (t - li) / fly;
        const row = Math.floor(i / 4), cc = i % 4;
        const tx = 760 + (cc - 1.5) * 50 + (row % 2 ? 18 : -18), ty = 1495 - Math.min(row, 7) * 26 + (cc % 2 ? 6 : -6);
        const x = lerp(430 + (i % 3 - 1) * 14, tx, k);
        const y = lerp(1160, ty, k) - Math.sin(k * Math.PI) * (300 + (i % 5) * 52);
        giftCard(x, y, 72, 98, i * 0.9 + k * 2.4, col, "GIFT");
      } else landed.push(i);
    }
    landed.sort((a, b) => Math.floor(a / 4) - Math.floor(b / 4));
    for (const i of landed) {
      const row = Math.floor(i / 4), cc = i % 4;
      const x = 760 + (cc - 1.5) * 50 + (row % 2 ? 18 : -18), y = 1495 - Math.min(row, 7) * 26 + (cc % 2 ? 6 : -6);
      giftCard(x, y, 76, 102, (i % 2 ? 1 : -1) * (0.16 + row * 0.02), C.cardCols[(i * 5 + 2) % C.cardCols.length], "GIFT");
    }
    if (p > 0.78) {
      // one arm sticks out holding a card
      ctx.save(); ctx.strokeStyle = AGM.slick; ctx.lineWidth = 16; ctx.lineCap = "round";
      ctx.beginPath(); ctx.moveTo(854, 1330); ctx.lineTo(886, 1178 + Math.sin(t * 6) * 5); ctx.stroke(); ctx.restore();
      circle(887, 1168 + Math.sin(t * 6) * 5, 15, AGM.mask, C.ink, 5);
      giftCard(924, 1122 + Math.sin(t * 6) * 5, 58, 80, -0.22, C.yellow, "GIFT");
    }
    drawNora(ctx, { x: 212, y: 1512, s: 1.0, t, expr: "skeptical", pose: { armL: 18, armR: 28 } });
    if (t > P3.start + 0.55) T("WELL, THAT BACKFIRED.", 540, 318, { size: 42, color: C.red, align: "center", baseline: "middle", maxWidth: 860 });
  }
}

// ---------------------------------------------------------------------------
// S3 — THE TELL
// ---------------------------------------------------------------------------
function renderTell(t) {
  const P1 = Pz["s3_tell_g1"], L3 = L["03_tell"], P2 = Pz["s3_tell_g2"];
  T(t < P2.start ? "PAUSE RIGHT THERE." : "THREE RED FLAGS.", 540, 232, { size: 76, color: C.black, align: "center", baseline: "middle", maxWidth: 900 });

  // pause glyph leads into the tell
  if (t < 32.75) {
    const k = 1 - clamp((t - 32.55) / 0.2, 0, 1);
    ctx.save(); ctx.translate(540, 760); ctx.rotate(Math.sin(t * 2.4) * 0.04); ctx.scale(k, k);
    circle(0, 0, 162, C.white, C.red, 18);
    rr(-66, -84, 46, 168, 10, C.ink, null, 0);
    rr(20, -84, 46, 168, 10, C.ink, null, 0);
    ctx.restore();
    if (t < 31.3) {
      circle(430, 1030, 7, C.white, C.ink, 3); circle(486, 1030, 7, C.white, C.ink, 3); circle(542, 1030, 7, C.white, C.ink, 3);
    }
  }

  // flag row A
  const kA = pop(t, 32.55, 0.3, 1.8);
  if (kA > 0.02) {
    ctx.save(); ctx.translate(540, 485); ctx.scale(kA, kA);
    rr(-456, -104, 912, 208, 18, C.tan, C.ink, 7);
    ln(-366, 62, -366, -66, C.ink, 8);
    ctx.beginPath(); ctx.moveTo(-362, -64); ctx.lineTo(-268, -30); ctx.lineTo(-362, 6); ctx.closePath(); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
    T("URGENT", -222, 2, { size: 88, color: C.red, align: "left", baseline: "middle" });
    ctext("right now!", 350, 0, 40, 700, C.blue);
    ln(322, 60, 438, 60, C.blue, 7);
    ctx.restore();
  }
  // flag row B
  const kB = pop(t, 33.25, 0.3, 1.8);
  if (kB > 0.02) {
    ctx.save(); ctx.translate(540, 715); ctx.scale(kB, kB);
    rr(-456, -104, 912, 208, 18, C.sky, C.ink, 7);
    ln(-366, 62, -366, -66, C.ink, 8);
    ctx.beginPath(); ctx.moveTo(-362, -64); ctx.lineTo(-268, -30); ctx.lineTo(-362, 6); ctx.closePath(); ctx.fillStyle = C.blue; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
    T("SECRET", -222, 2, { size: 88, color: C.blue, align: "left", baseline: "middle" });
    // hush envelope
    rr(292, -52, 126, 88, 8, C.white, C.ink, 5);
    ln(294, -48, 355, 8, C.ink, 5); ln(416, -48, 355, 8, C.ink, 5);
    ctext("shh.", 355, 68, 34, 700, C.ink);
    ctx.restore();
  }
  // flag row C
  const kC = pop(t, 33.92, 0.32, 1.8);
  if (kC > 0.02) {
    ctx.save(); ctx.translate(540, 1005); ctx.scale(kC, kC);
    rr(-456, -158, 912, 316, 18, C.yellow, C.ink, 7);
    T("PAID IN", -420, -104, { size: 38, color: C.black, align: "left", baseline: "middle" });
    T("GIFT CARDS", -420, -26, { size: 82, color: C.red, align: "left", baseline: "middle", maxWidth: 540 });
    giftCard(300, -38, 228, 146, 0.06, C.red, "GIFT");
    ctx.save(); ctx.translate(300, -38); ctx.rotate(0.06);
    ctext("numbers", 0, 96, 22, 700, C.ink);
    ctx.restore();
    T("Only scammers ask for the", -420, 88, { size: 29, color: C.black, align: "left", baseline: "middle", maxWidth: 520 });
    T("numbers + PIN.", -420, 126, { size: 29, color: C.black, align: "left", baseline: "middle", maxWidth: 520 });
    ctx.restore();
  }
  // g2 circles + stamp
  if (t > P2.start + 0.15) handOval(535, 485, 185, 62, C.red, 8, t);
  if (t > P2.start + 0.38) handOval(505, 715, 185, 62, C.red, 8, t + 1);
  if (t > P2.start + 0.6) handOval(360, 979, 270, 62, C.red, 8, t + 2);
  const kS = pop(t, P2.start + 0.95, 0.3, 2.0);
  if (kS > 0.02) {
    ctx.save(); ctx.translate(790, 1352); ctx.rotate(-0.08); ctx.scale(kS, kS);
    rr(-186, -58, 372, 116, 14, C.white, C.red, 9);
    T("3 FOR 3.", 0, 2, { size: 64, color: C.red, align: "center", baseline: "middle" });
    ctx.restore();
  }
  if (t > P2.start + 1.4) T("URGENT + SECRET + GIFT CARDS = SCAM.", 540, 1462, { size: 38, color: C.black, align: "center", baseline: "middle", maxWidth: 930 });
}

// ---------------------------------------------------------------------------
// S4 — DO THIS
// ---------------------------------------------------------------------------
function drawActionPanels(t) {
  const L4 = L["04_action"], P2 = Pz["s4_action_g2"];
  // left panel
  rr(70, 305, 440, 500, 18, C.tan, C.ink, 7);
  T("THE NUMBER THAT TEXTED YOU", 290, 345, { size: 22, color: C.red, align: "center", baseline: "middle", maxWidth: 404 });
  drawPhoneShell(290, 575, 226, 350);
  ctext("UNKNOWN", 290, 470, 24, 700, C.ink);
  ctext("NUMBER", 290, 500, 24, 700, C.ink);
  ctext("?", 290, 558, 54, 700, C.red);
  rr(188, 630, 204, 58, 18, C.red, C.ink, 5);
  ctext("CALL BACK?", 290, 660, 25, 700, C.white);
  // finger cursor hovering, then a red X
  if (t < 44.35) {
    ctx.save(); ctx.translate(350, 632 + Math.sin(t * 7) * 6); ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 56); ctx.lineTo(15, 42); ctx.lineTo(27, 66); ctx.lineTo(39, 59); ctx.lineTo(26, 36); ctx.lineTo(47, 33); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  } else {
    const k = pop(t, 44.35, 0.22, 2.0);
    ctx.save(); ctx.translate(290, 570); ctx.scale(k, k); ctx.strokeStyle = C.red; ctx.lineWidth = 16; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(-124, -140); ctx.lineTo(124, 140); ctx.moveTo(124, -140); ctx.lineTo(-124, 140); ctx.stroke(); ctx.restore();
  }
  // right panel
  rr(570, 305, 440, 500, 18, C.sky, C.ink, 7);
  T("A NUMBER YOU ALREADY HAVE", 790, 345, { size: 22, color: C.blue, align: "center", baseline: "middle", maxWidth: 404 });
  drawPhoneShell(790, 575, 226, 350);
  ctext("CONTACTS", 790, 448, 21, 700, C.blue);
  rr(686, 478, 208, 94, 14, C.white, C.ink, 5);
  circle(722, 524, 24, C.yellow, C.ink, 4); ctext("B", 722, 526, 26, 700, C.ink);
  ctext("BOSS", 758, 508, 30, 700, C.ink, "left");
  ctext("saved number", 758, 540, 21, 700, "#555555", "left");
  const ringing = t > 45.3;
  rr(702, 606, 176, 60, 20, C.green, C.ink, 5);
  ctext(ringing ? "CALLING…" : "CALL", 790, 638, 25, 700, C.ink);
  if (ringing) {
    ctx.save(); ctx.strokeStyle = C.blue; ctx.lineWidth = 6; ctx.lineCap = "round";
    const ph = (t * 2.2) % 1;
    for (let i = 0; i < 2; i++) { const r = 40 + i * 26 + ph * 12; ctx.globalAlpha = 0.55 - i * 0.18; ctx.beginPath(); ctx.arc(790, 636, r, -0.65, 0.65); ctx.stroke(); ctx.beginPath(); ctx.arc(790, 636, r, Math.PI - 0.65, Math.PI + 0.65); ctx.stroke(); }
    ctx.restore();
  }
  if (t > P2.start + 1.1) { circle(880, 450, 22, C.green, C.ink, 5); marker([[868, 450], [877, 460], [894, 439]], C.ink, 6); }
}

function renderAction(t) {
  const P1 = Pz["s4_action_g1"], L4 = L["04_action"], P2 = Pz["s4_action_g2"];
  T("STOP.", 68, 218, { size: 108, color: C.black, align: "left", baseline: "middle", maxWidth: 520 });
  drawStopSign(888, 218, 62);
  drawActionPanels(t);
  const a1 = pop(t, 44.62, 0.28, 1.8), a2 = pop(t, 45.85, 0.28, 1.8), a3 = pop(t, 46.35, 0.26, 1.8);
  if (a1 > 0.02) { ctx.save(); ctx.translate(540, 900); ctx.scale(a1, a1); T("CALL YOUR BOSS ON A NUMBER", 0, 0, { size: 54, color: C.black, align: "center", baseline: "middle", maxWidth: 940 }); ctx.restore(); }
  if (a2 > 0.02) { ctx.save(); ctx.translate(540, 972); ctx.scale(a2, a2); T("YOU ALREADY HAVE.", 0, 0, { size: 62, color: C.black, align: "center", baseline: "middle", maxWidth: 900 }); ctx.restore(); }
  if (t > 46.2) wavyLine(300, 780, 1014, C.green, 9, t, 3);
  if (a3 > 0.02) { ctx.save(); ctx.translate(540, 1056); ctx.scale(a3, a3); T("NOT THE NUMBER THAT TEXTED YOU.", 0, 0, { size: 30, color: C.red, align: "center", baseline: "middle", maxWidth: 900 }); ctx.restore(); }

  // Nora calls the saved number
  flatShadow(226, 1538, 96, 0.15); flatShadow(852, 1538, 110, 0.15);
  drawSlick(ctx, { x: 852, y: 1532, s: 0.82, t, expr: "busted", mask: 0, pose: { armL: 44, armR: 38 } });
  // small gift-card pile in front of Slick
  giftCard(792, 1472, 72, 96, -0.22, C.blue, "GIFT"); giftCard(874, 1478, 72, 96, 0.18, C.red, "GIFT"); giftCard(836, 1430, 72, 96, 0.04, C.yellow, "GIFT");
  const nPose = t > P2.start + 0.8 ? { armL: 18, armR: 144 + Math.sin(t * 3) * 3 } : { armL: 18, armR: 132 };
  drawNora(ctx, { x: 226, y: 1532, s: 0.9, t, expr: t > P2.start + 0.8 ? "relieved" : "determined", pose: nPose });
  // phone at her ear + reply bubble
  if (t > P2.start + 0.8) {
    ctx.save(); ctx.translate(318, 1262); ctx.rotate(0.12); rr(-22, -38, 44, 76, 8, "#2B2F3A", C.ink, 4); rr(-15, -29, 30, 58, 4, C.sky, C.ink, 3); ctx.restore();
    const bk = pop(t, P2.start + 1.0, 0.28, 1.8);
    if (bk > 0.02) {
      ctx.save(); ctx.translate(528, 1172); ctx.scale(bk, bk);
      rr(-220, -54, 440, 108, 22, C.white, C.ink, 7);
      ctx.beginPath(); ctx.moveTo(-180, 54); ctx.lineTo(-228, 100); ctx.lineTo(-126, 56); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.stroke();
      ctx.fillStyle = C.white; ctx.fillRect(-176, 46, 58, 10);
      T("I'm at the dentist.", 0, 2, { size: 40, color: C.ink, align: "center", baseline: "middle", maxWidth: 400 });
      ctx.restore();
      ctext("— the real boss", 554, 1244, 22, 700, C.blue);
    }
  }
}

// ---------------------------------------------------------------------------
// S5 — GAG + CTA
// ---------------------------------------------------------------------------
function renderFinale(t) {
  const P1 = Pz["s5_gag_cta_g1"], L5 = L["05_cta"], P2 = Pz["s5_gag_cta_g2"];
  const ctaStart = L5.start - 0.15;
  const ctaK = clamp((t - ctaStart) / 0.45, 0, 1);
  const bonkT = 59.55;
  const impact = t >= bonkT;
  drawAisle(t, 0);

  if (ctaK < 0.05) {
    T("THE PROP TURNS ON HIM.", 540, 228, { size: 62, color: C.black, align: "center", baseline: "middle", maxWidth: 940 });
    T("gift-card fountain, aisle 5", 540, 300, { size: 32, color: C.blue, align: "center", baseline: "middle" });
  }

  const sx = 800;
  const propX = 452, propY = 1510;
  // prop tipping animation
  const tipU = clamp((t - (bonkT - 0.42)) / 0.42, 0, 1);
  const propRot = impact ? 1.22 : Easing.inOutQuad(tipU) * 1.22 + (1 - tipU) * Math.sin(t * 18) * 0.02;

  // Slick: upright pre-impact, flattened after
  flatShadow(sx, 1518, 120, 0.16);
  if (!impact) {
    const worried = t > 57.2;
    drawSlick(ctx, { x: sx, y: 1512, s: 1.0, t, expr: worried ? "panic" : "smooth", mask: worried ? 0.72 : 1, pose: { armL: 140 + Math.sin(t * 9) * 12, armR: 144 + Math.cos(t * 9) * 12, armLExtend: 8, armRExtend: 8 } });
    if (worried) bossBadge(774, 1204, -0.3, 0.9);
  } else {
    ctx.save(); ctx.translate(sx, 1512); ctx.scale(1.12, 0.62);
    drawSlick(ctx, { x: 0, y: 0, s: 0.98, t, expr: "busted", mask: 0, pose: { armL: 148, armR: 148, armLExtend: 4, armRExtend: 4 } });
    ctx.restore();
  }

  // card fountain: flying cards then settled mound at Slick's feet
  const N = 30;
  const landed = [];
  for (let i = 0; i < N; i++) {
    const li = P1.start + 0.08 + i * 0.12, fly = 1.0 + (i % 3) * 0.07;
    if (t < li) continue;
    const col = C.cardCols[(i * 4 + 3) % C.cardCols.length];
    if (t < li + fly) {
      const k = (t - li) / fly;
      const row = Math.floor(i / 4), cc = i % 4;
      const tx = sx + (cc - 1.5) * 54 + (row % 2 ? 20 : -20), ty = 1498 - Math.min(row, 7) * 26 + (cc % 2 ? 6 : -6);
      const x = lerp(propX + (i % 3 - 1) * 12, tx, k);
      const y = lerp(1160, ty, k) - Math.sin(k * Math.PI) * (300 + (i % 5) * 46);
      giftCard(x, y, 74, 100, i * 0.9 + k * 2.3, col, "GIFT");
    } else landed.push(i);
  }
  landed.sort((a, b) => Math.floor(a / 4) - Math.floor(b / 4));
  for (const i of landed) {
    const row = Math.floor(i / 4), cc = i % 4;
    const x = sx + (cc - 1.5) * 54 + (row % 2 ? 20 : -20), y = 1498 - Math.min(row, 7) * 26 + (cc % 2 ? 6 : -6);
    giftCard(x, y, 78, 102, (i % 2 ? 1 : -1) * (0.16 + row * 0.02), C.cardCols[(i * 4 + 3) % C.cardCols.length], "GIFT");
  }
  // the fountain prop, upright then toppled over Slick
  drawFountainProp(propX, propY, propRot, t, impact ? 0 : 0.5 + 0.5 * Math.sin(t * 23));

  // hand sticking out after the hit
  if (impact && t > bonkT + 0.35) {
    ctx.save(); ctx.strokeStyle = C.white; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(876, 1440); ctx.lineTo(902, 1424); ctx.stroke(); ctx.restore();
    ctx.save(); ctx.strokeStyle = AGM.slick; ctx.lineWidth = 15; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(876, 1440); ctx.lineTo(906, 1414 + Math.sin(t * 5) * 4); ctx.stroke(); ctx.restore();
    circle(910, 1408 + Math.sin(t * 5) * 4, 15, AGM.mask, C.ink, 5);
    giftCard(946, 1362 + Math.sin(t * 5) * 4, 56, 78, 0.3, C.yellow, "GIFT");
  }
  // mask flying off on its red string
  if (impact) {
    const ma = clamp((t - bonkT) / 0.3, 0, 1);
    ctx.save(); ctx.translate(992, 1112 - (1 - ma) * 26); ctx.rotate(0.7 + Math.sin(t * 2) * 0.08); ctx.scale(0.9, 0.9);
    ctx.beginPath(); ctx.ellipse(0, 0, 46, 56, 0, 0, TAU); ctx.fillStyle = C.cream; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 18, -10, 10, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 6, 25, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
    ctx.strokeStyle = AGM.red; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(38, 18); ctx.quadraticCurveTo(70, 44, 56, 76); ctx.stroke();
    ctx.restore();
  }
  // BONK burst
  if (impact && t < bonkT + 1.3) {
    const a = 1 - clamp((t - (bonkT + 0.85)) / 0.45, 0, 1), k = pop(t, bonkT, 0.22, 2.2);
    if (a > 0.45) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(718, 900); ctx.rotate(-0.1);
      burstPath(0, 0, 142, 92, 12, 0.2); ctx.fillStyle = C.yellow; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
      T("BONK!", 0, 2, { size: 64, color: C.red, align: "center", baseline: "middle" });
      ctx.restore();
    }
  }

  // Nora: deadpan witness, then waves at CTA
  const nExpr = ctaK > 0.1 ? "relieved" : (impact ? "relieved" : "skeptical");
  const nPose = ctaK > 0.1 ? { armL: 18, armR: 146 + Math.sin(t * 5) * 9 } : { armL: 16, armR: impact ? 62 : 28 };
  flatShadow(214, 1518, 100, 0.15);
  drawNora(ctx, { x: 214, y: 1512, s: 1.0, t, expr: nExpr, pose: nPose });

  // CTA dialog
  if (ctaK > 0.02) {
    const k = pop(t, ctaStart, 0.45, 1.5), pulse = 1 + 0.014 * Math.sin(t * 4.4);
    ctx.save(); ctx.translate(540, 675); ctx.scale(k * pulse, k * pulse);
    rr(-442, -286, 884, 572, 18, C.white, C.ink, 9);
    rr(-442, -286, 884, 72, 18, C.ink, C.ink, 9);
    ctx.fillStyle = C.ink; ctx.fillRect(-439, -241, 878, 27);
    ctext("SHARE THIS?", -410, -250, 30, 700, C.white, "left");
    ctx.strokeStyle = C.white; ctx.lineWidth = 5; ctx.lineCap = "round";
    ln(384, -264, 406, -242, C.white, 5); ln(406, -264, 384, -242, C.white, 5);
    T("SEND THIS TO", 0, -158, { size: 68, color: C.black, align: "center", baseline: "middle" });
    T("THE PERSON WHO'D", 0, -70, { size: 60, color: C.black, align: "center", baseline: "middle" });
    T("FALL FOR IT.", 0, 34, { size: 86, color: C.red, align: "center", baseline: "middle" });
    rr(-214, 118, 428, 100, 20, C.blue, C.ink, 7);
    ctext("SEND", 0, 169, 46, 700, C.white);
    // paper plane doodle
    ctx.save(); ctx.translate(128, 164); ctx.fillStyle = C.white; ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(-30, 8); ctx.lineTo(32, -16); ctx.lineTo(4, 20); ctx.lineTo(-2, 4); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    ctx.restore();
  }

  // footer credits
  if (t > L5.end + 0.3) {
    TU("Source: U.S. FTC Consumer Advice — 'No, that's not your boss asking you to buy gift cards'", 540, 1718, { size: 21, weight: 600, color: "#555555", align: "center", baseline: "middle", maxWidth: 960 });
    TU("and 'Avoid gift card scams this Mother's Day' · consumer.ftc.gov · accessed 23 Dec 2026", 540, 1748, { size: 21, weight: 600, color: "#555555", align: "center", baseline: "middle", maxWidth: 960 });
    TU("Educational only. Not financial or investment advice. No real brand or person is depicted as a villain.", 540, 1782, { size: 20, weight: 600, color: "#777777", align: "center", baseline: "middle", maxWidth: 960 });
  }
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
st.start((t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  paintChrome(t);
  const sc = sceneAt(t), sT = t - sc.start;
  if (sc.id === "s1_hook") renderHook(t);
  else if (sc.id === "s2_chase") renderChase(t);
  else if (sc.id === "s3_tell") renderTell(t);
  else if (sc.id === "s4_action") renderAction(t);
  else renderFinale(t);
  // scene-change marker flash
  const fl = 1 - clamp(sT / 0.18, 0, 1);
  if (fl > 0.02 && sc.id !== "s1_hook") { ctx.save(); ctx.globalAlpha = fl * 0.13; ctx.fillStyle = C.red; ctx.fillRect(8, 151, W - 16, H - 160); ctx.restore(); }
  const cue = currentCue(t);
  if (cue) O.captionBar(ctx, st, { P, W, H, cue, t });
});
window.EXPLAINER_META = { id: spec.productionId, title: spec.title, duration: timing.duration };
