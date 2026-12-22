// S1E01 — "The Parcel That Wasn't" (Almost Got Me) — Style A: Satire Punch Explainer.
// Deterministic Canvas 2D; uses the shared explainer-video stage, original cast rigs, and captionBar.
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, smoothstep, Easing, withAlpha, roundRect } from "../../lib/tiny.js";
import { drawNora, drawSlick, AGM } from "../../lib/cast.js";
import * as O from "../../lib/overlays.js";

const FONT = O.FONT;
await Promise.all([document.fonts.load("700 60px Fredoka"), document.fonts.load("600 40px Fredoka")]).catch(() => {});
const spec = await (await fetch("./spec.json", { cache: "no-store" })).json();
const timing = await (await fetch("./timing.json", { cache: "no-store" })).json();
const FPS = (spec.render && spec.render.fps) || 30;
const st = new ExplainerStage({
  id: spec.productionId, title: spec.title, fps: FPS, duration: timing.duration, bg: "#020202",
  chapters: timing.scenes.map((s) => ({ title: s.id, start: s.start, end: s.end })), captions: [], events: [],
});
st.meta.bgm = "none";
const ctx = st.ctx, W = st.W, H = st.H, P = st.isPortrait;
const L = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const Sc = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const Pz = Object.fromEntries((timing.pauses || []).map((p) => [p.id, { start: p.start, end: p.end, dur: p.end - p.start }]));
const C = {
  black: "#020202", chalk: "#F8F8F4", cyan: "#5DDDE5", red: "#FF3D41", green: "#4DE983",
  blue: "#62A6FF", orange: "#FF863D", gold: "#FFD454", grey: "#A7ABB4", char: "#1A1C24",
  card: "#C98E55", cardLite: "#D9A15E", cardDark: "#8A5A36", paper: "#F8F8F4", ink: AGM.ink,
};

const T = (text, x, y, o = {}) => st.drawText(String(text), x, y, { family: FONT, weight: 700, ...o });

function rr(x, y, w, h, r, fill, stroke = null, lw = 6, shadow = false) {
  if (fill) {
    ctx.save();
    if (shadow) { ctx.shadowColor = "rgba(0,0,0,0.55)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 14; }
    roundRect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill(); ctx.restore();
  }
  if (stroke) { ctx.save(); roundRect(ctx, x, y, w, h, r); ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore(); }
}
function circle(cx, cy, r, fill, stroke = null, lw = 5) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}
function shadow(cx, cy, rx, alpha = 0.35) {
  ctx.save(); ctx.globalAlpha = alpha; ctx.translate(cx, cy); ctx.scale(1, 0.24);
  ctx.beginPath(); ctx.arc(0, 0, rx, 0, TAU); ctx.fillStyle = "#000"; ctx.fill(); ctx.restore();
}
function glow(cx, cy, r, alpha = 0.18) {
  const g = ctx.createRadialGradient(cx, cy, 40, cx, cy, r);
  g.addColorStop(0, `rgba(255,134,61,${alpha})`); g.addColorStop(0.55, `rgba(255,134,61,${alpha * 0.35})`); g.addColorStop(1, "rgba(255,134,61,0)");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
}
function halftone() {
  ctx.save(); ctx.globalAlpha = 0.95; ctx.fillStyle = "rgba(248,248,244,0.035)";
  for (let yy = 24; yy < H; yy += 38) for (let xx = (Math.floor(yy / 38) % 2 ? 19 : 0); xx < W; xx += 38) { ctx.beginPath(); ctx.arc(xx, yy, 2.2, 0, TAU); ctx.fill(); }
  ctx.restore();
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
function markerFrame(t) {
  const pts = [[28, 28], [W - 28, 28], [W - 28, H - 28], [28, H - 28], [28, 28]];
  marker(pts, C.cyan, 10, 4, 0.95, t * 0.2); marker(pts, C.cyan, 4, 7, 0.35, t * 0.2 + 2);
}
function burst(cx, cy, r1, r2, n, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? r2 : r1; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath();
}
function star5(cx, cy, r1, r2, rot = 0, fill = C.gold, stroke = C.ink, lw = 4) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill(); if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); } ctx.restore();
}
function tornTab(text, x, y, w, rot = -0.025, bg = C.paper, fg = C.black, accent = C.gold, size = 28) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  const h = size * 1.85;
  ctx.beginPath();
  ctx.moveTo(-w / 2, -h / 2 + 4); ctx.lineTo(-w / 2 + 18, -h / 2 - 4); ctx.lineTo(w / 2 - 22, -h / 2 + 2); ctx.lineTo(w / 2, -h / 2 + 10);
  ctx.lineTo(w / 2 - 6, h / 2 - 4); ctx.lineTo(w / 2 - 26, h / 2 + 3); ctx.lineTo(-w / 2 + 20, h / 2 - 2); ctx.lineTo(-w / 2, h / 2 + 4); ctx.closePath();
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.5)"; ctx.shadowBlur = 18; ctx.shadowOffsetY = 8; ctx.fillStyle = bg; ctx.fill(); ctx.restore();
  ctx.strokeStyle = C.black; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = accent; ctx.fillRect(-w / 2 + 16, h / 2 - 16, w - 36, 6);
  T(text, 0, -2, { size, weight: 700, color: fg, align: "center", baseline: "middle", maxWidth: w - 44 });
  ctx.restore();
}
function wordsLine(parts, cx, y, size, weight = 700) {
  ctx.save(); ctx.font = `${weight} ${size}px ${FONT}`;
  const widths = parts.map(([s]) => ctx.measureText(s).width);
  const total = widths.reduce((a, b) => a + b, 0);
  let px = cx - total / 2, i = 0;
  ctx.restore();
  for (let k = 0; k < parts.length; k++) {
    const [s, col] = parts[k];
    // register each part at its absolute position for readcheck
    T(s, px, y, { size, weight, color: col, align: "left", baseline: "middle" });
    px += widths[k];
  }
}
function brandTag() {
  circle(76, 88, 10, C.red, null);
  T("ALMOST GOT ME", 96, 89, { size: 26, weight: 700, color: C.chalk, align: "left", baseline: "middle" });
}
function sticker(text, x, y, size, bg, fg, rot = -0.05, stroke = C.chalk) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `700 ${size}px ${FONT}`; const tw = ctx.measureText(text).width + size * 0.8, th = size * 1.38;
  rr(-tw / 2, -th / 2, tw, th, th * 0.24, bg, stroke, 4, true);
  T(text, 0, 1, { size, weight: 700, color: fg, align: "center", baseline: "middle" });
  ctx.restore();
}
function currentCue(t) {
  for (const l of timing.lines) {
    if (t >= l.start - 0.12 && t <= l.end + 0.14) for (const c of l.cues || []) if (t >= c.start - 0.03 && t <= c.end + 0.03) return c;
  }
  return null;
}
function sceneAt(t) { for (const s of timing.scenes) if (t < s.end - 1e-6) return s; return timing.scenes[timing.scenes.length - 1]; }

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------
function parcel(cx, cy, w, h, rot = 0, symbol = null, alpha = 1) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); ctx.rotate(rot);
  rr(-w / 2, -h / 2, w, h, Math.max(6, w * 0.07), C.cardLite, C.ink, 7, true);
  ctx.save(); roundRect(ctx, -w / 2, -h / 2, w, h, Math.max(6, w * 0.07)); ctx.clip();
  ctx.fillStyle = "rgba(247,239,214,0.75)"; ctx.fillRect(-w * 0.12, -h / 2, w * 0.24, h);
  ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(-w / 2, h * 0.3, w, h * 0.2);
  ctx.restore();
  rr(-w * 0.34, -h * 0.12, w * 0.36, h * 0.42, 4, C.chalk, C.ink, 4);
  if (symbol) T(symbol, -w * 0.16, h * 0.09, { size: Math.max(16, h * 0.3), weight: 700, color: C.red, align: "center", baseline: "middle" });
  ctx.restore();
}

function drawSlickBox(x, y, s, o = {}) {
  const { rot = 0, squash = 1, t = 0, expr = "smooth", mask = 1, pose = {}, showLabel = true } = o;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s * squash);
  drawSlick(ctx, { x: 0, y: 0, s: 1, t, expr, mask, pose });
  // cardboard box costume around the torso, flaps open, label + tape
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-108, -282); ctx.lineTo(-182, -318); ctx.lineTo(-146, -270); ctx.closePath();
  ctx.fillStyle = C.cardDark; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineJoin = "round"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(108, -282); ctx.lineTo(182, -318); ctx.lineTo(146, -270); ctx.closePath();
  ctx.fillStyle = C.cardDark; ctx.fill(); ctx.stroke();
  ctx.restore();
  rr(-110, -286, 220, 168, 9, C.card, C.ink, 8, false);
  ctx.save(); roundRect(ctx, -110, -286, 220, 168, 9); ctx.clip();
  ctx.fillStyle = "rgba(247,239,214,0.75)"; ctx.fillRect(-15, -286, 30, 168);
  ctx.fillStyle = "rgba(0,0,0,0.10)"; ctx.fillRect(-110, -142, 220, 24);
  ctx.restore();
  rr(-84, -246, 98, 66, 5, C.chalk, C.ink, 4);
  if (showLabel) T("DELIVERY", -35, -222, { size: 18, weight: 700, color: C.ink, align: "center", baseline: "middle", maxWidth: 84 });
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.beginPath();
  for (let i = 0; i < 6; i++) { const bx = -78 + i * 12; ctx.moveTo(bx, -196); ctx.lineTo(bx, -164); }
  ctx.stroke(); ctx.restore();
  // arrow icon
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(52, -170); ctx.lineTo(52, -222); ctx.moveTo(34, -204); ctx.lineTo(52, -224); ctx.lineTo(70, -204); ctx.stroke(); ctx.restore();
  ctx.restore();
}

function cardReader(cx, cy, s, rot = 0, o = {}) {
  const { alpha = 1, label = "FEE" } = o;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  rr(-78, -104, 156, 208, 22, "#BEC5D2", C.ink, 8, true);
  rr(-78, -104, 156, 208, 22, null, C.ink, 8);
  rr(-60, -88, 120, 96, 12, "#10131C", C.ink, 6);
  rr(-52, -80, 104, 80, 8, null, C.cyan, 3);
  circle(0, -48, 20, C.gold, C.ink, 4);
  T("$", 0, -47, { size: 24, weight: 700, color: C.ink, align: "center", baseline: "middle" });
  T(label, 0, -12, { size: 18, weight: 700, color: C.cyan, align: "center", baseline: "middle", maxWidth: 92 });
  for (let r = 0; r < 3; r++) for (let c = 0; c < 4; c++) circle(-39 + c * 26, 34 + r * 22, 8, r === 0 && c === 3 ? C.red : "#2B2F3A", C.ink, 2);
  rr(-42, 94, 84, 10, 5, C.ink, null);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SCENE 1 — HOOK (0.00 - 7.81) — trap visible from frame 1
// ---------------------------------------------------------------------------
function renderHook(t, sT) {
  const A = Sc.s1_hook.start, g1 = Pz.s1_hook_g1;
  glow(540, 900, 760, 0.20); halftone(); markerFrame(t);
  brandTag();
  tornTab("CASE 01 — THE PARCEL THAT WASN'T", 800, 100, 520, -0.03, C.paper, C.black, C.gold, 24);
  wordsLine([["YOUR PARCEL", C.chalk]], 540, 222, 88);
  wordsLine([["IS ", C.chalk], ["STUCK.", C.red]], 540, 336, 112);
  marker([[340, 390], [740, 390]], C.cyan, 8, 3, 0.85, t);
  wordsLine([["PAY A ", C.chalk], ["TINY FEE", C.gold], [" NOW.", C.red]], 540, 452, 54);

  // phone alert card
  const buzz = t > 5.7 ? Math.sin(t * 80) * 4 * Math.max(0, 1 - (t - 5.7) / 1.6) : 0;
  ctx.save(); ctx.translate(buzz, 0);
  rr(170, 520, 740, 530, 40, "#12141C", C.cyan, 6, true);
  T("NEW TEXT · UNKNOWN SENDER", 214, 566, { size: 25, weight: 700, color: C.cyan, align: "left", baseline: "middle" });
  T("now", 866, 566, { size: 24, weight: 600, color: C.grey, align: "right", baseline: "middle" });
  marker([[206, 596], [874, 596]], "rgba(248,248,244,0.16)", 3, 0, 1);
  parcel(278, 700, 126, 104, -0.06, "!");
  rr(360, 640, 504, 82, 24, C.chalk, null);
  T("Your parcel is stuck.", 612, 682, { size: 38, weight: 700, color: C.black, align: "center", baseline: "middle", maxWidth: 460 });
  rr(360, 742, 504, 82, 24, C.chalk, null);
  T("Pay a tiny fee now:", 612, 784, { size: 36, weight: 600, color: C.black, align: "center", baseline: "middle", maxWidth: 460 });
  const pulse = 1 + 0.035 * Math.sin(t * 7.5);
  ctx.save(); ctx.translate(612, 918); ctx.scale(pulse, pulse);
  rr(-224, -58, 448, 116, 58, C.red, C.chalk, 6, true);
  T("PAY TINY FEE", 0, -2, { size: 46, weight: 700, color: C.chalk, align: "center", baseline: "middle", maxWidth: 380 });
  ctx.restore();
  // hovering finger / cursor
  ctx.save(); ctx.translate(790, 852 + Math.sin(t * 4) * 6); ctx.rotate(-0.2);
  ctx.fillStyle = C.chalk; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 54); ctx.lineTo(15, 41); ctx.lineTo(27, 65); ctx.lineTo(38, 59); ctx.lineTo(26, 35); ctx.lineTo(46, 32); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
  // fee coin
  const coinBob = Math.sin(t * 3.4) * 7;
  const coinA = clamp((t - 3.2) / 0.3, 0, 1);
  if (coinA > 0.01) {
    ctx.save(); ctx.globalAlpha = coinA; ctx.translate(850, 642 + coinBob);
    circle(0, 0, 34, C.gold, C.ink, 5);
    T("FEE", 0, 1, { size: 22, weight: 700, color: C.ink, align: "center", baseline: "middle" });
    ctx.restore();
  }
  ctx.restore();

  // characters
  const hop = t > g1.start ? Math.abs(Math.sin((t - g1.start) * 3.6)) * 18 : 0;
  const nWob = Math.sin(t * 2.6) * 3;
  shadow(165, 1488, 128, .4); shadow(905, 1494, 132, .4);
  drawNora(ctx, { x: 160 + nWob, y: 1484, s: 1.14, t, expr: "worried", pose: { armL: 16, armR: 96 + Math.sin(t * 12) * 2, phone: "R", phoneTilt: -0.1 } });
  const crS = 0.55 + 0.22 * smoothstep(g1.start, g1.end, t);
  drawSlickBox(892, 1492 - hop, 0.98, { t, rot: -0.03 + hop * 0.002, expr: "smooth", mask: 1, pose: { armL: 98, armLExtend: 30, armR: 62 } });
  cardReader(766, 1340, crS, -0.22 + Math.sin(t * 3) * 0.04);

  // hold beat gags: ring around the fee button + fee ticker
  if (t > g1.start) {
    const r = (t * 1.4) % 1;
    ctx.save(); ctx.globalAlpha = 0.55 * (1 - r); ctx.strokeStyle = C.red; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.ellipse(612, 930, 240 + r * 50, 86 + r * 26, 0, 0, TAU); ctx.stroke(); ctx.restore();
    const p = clamp((t - g1.start) / 0.35, 0, 1);
    ctx.save(); ctx.globalAlpha = p; ctx.translate(300, 1110); ctx.rotate(-0.08);
    T("TINY FEE?", 0, 0, { size: 44, weight: 700, color: C.gold, align: "center", baseline: "middle" });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 2 — CHASE (7.81 - 26.35)
// ---------------------------------------------------------------------------
function renderChase(t) {
  const A = Sc.s2_chase.start, B = Sc.s2_chase.end;
  const g1 = Pz.s2_chase_g1, g2 = Pz.s2_chase_g2, g3 = Pz.s2_chase_g3;
  const chaseA = g1.start, chaseB = g2.start, chaseC = g3.start;
  glow(540, 1050, 700, 0.18); halftone(); markerFrame(t);
  brandTag();
  tornTab("CASE 01 · THE CHASE", 850, 96, 390, 0.025, C.paper, C.black, C.cyan, 24);
  wordsLine([["NORA IS WAITING FOR ", C.chalk], ["SHOES.", C.cyan]], 540, 200, 54);
  const h2 = clamp((t - 11.0) / 0.35, 0, 1);
  if (h2 > 0.01) {
    ctx.save(); ctx.globalAlpha = h2;
    wordsLine([["EVERYONE IS WAITING FOR ", C.chalk], ["SOMETHING.", C.gold]], 540, 274, 44);
    ctx.restore();
  }

  // phases
  const preChase = t < chaseA;
  const spotG = t >= g2.start && t < g3.start;
  const strain = t >= g3.start;
  const runK = smoothstep(chaseA, chaseA + 0.4, t) * (1 - smoothstep(chaseC - 0.2, chaseC + 0.2, t));

  // background motion marks while running
  if (runK > 0.05) {
    ctx.save(); ctx.globalAlpha = runK * 0.7; ctx.lineCap = "round";
    for (let i = 0; i < 9; i++) {
      const yy = 520 + i * 62, len = 90 + (i % 3) * 46, xx = (W + 260 - ((t * 900 + i * 170) % (W + 420)));
      marker([[xx, yy], [xx + len, yy]], i % 2 ? C.cyan : C.chalk, 5, 2, 0.5, i + t);
    }
    ctx.restore();
  }

  // positions
  let nX = 300, nY = 1490, nTilt = 0, nExpr = "worried", nPose;
  let sX = 770, sY = 1490, sTilt = 0, sPose = { armL: 102, armLExtend: 42, armR: 72, armRExtend: 20 };
  let sScale = 1.55;
  let crScale = 0.55;
  if (preChase) {
    const enter = Easing.outCubic(clamp((t - A - 0.15) / 2.2, 0, 1));
    sX = lerp(1110, 790, enter);
    const hop = Math.abs(Math.sin((t - 8.0) * 4.2)) * 46;
    sY -= hop; sTilt = 0.05 * Math.sin((t - 8.0) * 4.2);
    nPose = { armL: 16, armR: 96, phone: "R", phoneTilt: -0.08 };
    crScale = lerp(0.5, 0.72, clamp((t - A) / 8, 0, 1));
  } else if (t < g2.start) {
    // chase loop
    const u = (t - chaseA) * 2.4;
    nX = 300 + Math.sin(u) * 46; nY = 1490 - Math.abs(Math.sin(u * 2.6)) * 16; nTilt = 0.05 + 0.04 * Math.sin(u * 2.6);
    nExpr = "worried"; nPose = { armL: 42 + Math.sin(u * 2.6) * 22, armR: 44 - Math.sin(u * 2.6) * 22 };
    sX = 790 + Math.sin(u + 1.5) * 58; const hop = Math.abs(Math.sin(u * 3.4)) * 90;
    sY -= hop; sTilt = 0.07 * Math.sin(u * 3.4);
    crScale = lerp(0.74, 1.42, clamp((t - chaseA) / (g2.start - chaseA), 0, 1));
    nExpr = t > g2.start - 1.2 ? "skeptical" : "worried";
  } else if (t < g3.start) {
    const u = clamp((t - g2.start) / (g3.start - g2.start), 0, 1);
    nX = 300; nY = 1490; nTilt = -0.03; nExpr = "skeptical"; nPose = { armL: 18, armR: 72 };
    sX = lerp(790, 700, Easing.outCubic(u)); const hop = Math.abs(Math.sin((t - g2.start) * 3.2)) * 24;
    sY -= hop; sTilt = -0.10 * u + 0.04 * Math.sin(t * 12);
    crScale = lerp(1.42, 1.85, Easing.outCubic(clamp((t - g2.start) / 0.8, 0, 1)));
  } else {
    const u = clamp((t - g3.start) / (B - g3.start), 0, 1);
    nX = 300; nY = 1490; nTilt = 0.01; nExpr = t > g3.start + 0.9 ? "determined" : "skeptical"; nPose = { armL: 16, armR: 92 + Math.sin(t * 2) * 3 };
    sX = 780 - 30 * Math.sin(u * Math.PI); const hop = Math.abs(Math.sin((t - g3.start) * 2.5)) * 14 * (1 - u * 0.3);
    sY -= hop; sTilt = 0.08 * Math.sin((t - g3.start) * 3.3) - 0.04 * u;
    crScale = lerp(1.85, 2.35, Easing.outCubic(clamp((t - g3.start) / 1.0, 0, 1)));
    sScale *= 1 - 0.03 * u; // box squashes a little under the giant reader
  }
  // card reader position near Slick's left hand, growing toward the camera
  const crX = sX - 132, crY = sY - 255 - (crScale - 0.55) * 26;
  const crRot = -0.10 + Math.sin(t * 3.1) * 0.045 + (spotG ? 0.05 * Math.sin(t * 18) : 0);

  shadow(nX, 1496, 145, .4); shadow(sX, 1496, 155, .4);
  drawSlickBox(sX, sY, sScale, { t, rot: sTilt, squash: 1, expr: spotG && t < g2.start + 0.5 ? "panic" : "smooth", mask: 1, pose: sPose, showLabel: crScale < 1.5 });
  // rubbery extra arm loop behind the terminal to sell the stretch
  cardReader(crX, crY, crScale, crRot);
  drawNora(ctx, { x: nX, y: nY, s: 1.58, t, expr: nExpr, pose: nPose });

  // little parcel icons trailing the chase
  if (!preChase) {
    for (let i = 0; i < 4; i++) {
      const ph = ((t - chaseA) * 0.55 + i * 0.27) % 1;
      const px = W - ph * (W + 200), py = 430 + i * 52 + Math.sin(t * 3 + i) * 14;
      parcel(px, py, 74, 60, Math.sin(t * 2 + i) * 0.4, null, 0.85 * (1 - ph * 0.4));
    }
  }

  // speech / gag callouts
  const feeA = clamp((t - 14.45) / 0.3, 0, 1);
  if (feeA > 0.01) {
    const bob = Math.sin(t * 5) * 4;
    ctx.save(); ctx.globalAlpha = feeA; ctx.translate(520, 376 + bob); ctx.rotate(-0.04);
    const sc = Easing.outBack(clamp((t - 14.45) / 0.35, 0, 1), 1.8); ctx.scale(sc, sc);
    rr(-150, -42, 300, 84, 24, C.gold, C.ink, 6, true);
    ctx.beginPath(); ctx.moveTo(92, 40); ctx.lineTo(132, 78); ctx.lineTo(136, 34); ctx.closePath(); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    T("TINY FEE!", 0, -2, { size: 44, weight: 700, color: C.ink, align: "center", baseline: "middle" });
    ctx.restore();
  }
  // POP burst when the reader inflates
  if (spotG) {
    const u = clamp((t - g2.start) / 0.45, 0, 1);
    const a = 1 - clamp((t - g2.start - 0.35) / 0.5, 0, 1);
    if (a > 0.02) {
      ctx.save(); ctx.globalAlpha = a; ctx.translate(crX + 40, crY - 80); ctx.rotate(-0.12); ctx.scale(0.7 + 0.3 * Easing.outBack(u, 1.8), 0.7 + 0.3 * Easing.outBack(u, 1.8));
      burst(0, 0, 118, 82, 13, 0.2); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 7; ctx.stroke();
      T("POP!", 0, 2, { size: 52, weight: 700, color: C.chalk, align: "center", baseline: "middle" });
      ctx.restore();
    }
  }
  // strain lines and sweat during the hold
  if (strain) {
    ctx.save(); ctx.globalAlpha = 0.8; ctx.strokeStyle = C.chalk; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (let i = 0; i < 3; i++) { const sx = crX + 95 + i * 24, sy = crY - 40 + i * 28; ctx.beginPath(); ctx.moveTo(sx, sy); ctx.lineTo(sx + 22, sy - 12); ctx.stroke(); }
    ctx.restore();
    const swY = ((t * 1.2) % 1) * 28;
    ctx.save(); ctx.translate(sX + 88, sY - 470 + swY); ctx.rotate(0.3);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(11, 2, 0, 12); ctx.quadraticCurveTo(-11, 2, 0, -14); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
  // dashed arrow: waiting -> something
  if (h2 > 0.01) {
    ctx.save(); ctx.globalAlpha = h2 * 0.8; ctx.strokeStyle = C.cyan; ctx.lineWidth = 5; ctx.setLineDash([10, 10]); ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(760, 318); ctx.quadraticCurveTo(870, 360, 870, 442); ctx.stroke(); ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 3 — THE TELL (26.35 - 39.02)
// ---------------------------------------------------------------------------
function renderTell(t) {
  const A = Sc.s3_tell.start, g1 = Pz.s3_tell_g1, g2 = Pz.s3_tell_g2;
  const line = L["03_tell"];
  glow(540, 900, 720, 0.18); halftone(); markerFrame(t);
  brandTag();
  tornTab("THE GIVEAWAY", 845, 96, 360, 0.02, C.paper, C.black, C.gold, 25);
  const aHead = clamp((t - 28.10) / 0.3, 0, 1);
  if (aHead > 0.01) {
    ctx.save(); ctx.globalAlpha = aHead;
    const hsc = 0.8 + 0.2 * Easing.outBack(clamp((t - 28.10) / 0.35, 0, 1), 1.7);
    ctx.translate(540, 170); ctx.scale(hsc, hsc); ctx.translate(-540, -170);
    T("HERE'S THE GIVEAWAY:", 540, 168, { size: 32, weight: 700, color: C.gold, align: "center", baseline: "middle" });
    ctx.restore();
  }
  const l1 = clamp((t - 29.40) / 0.3, 0, 1), l2 = clamp((t - 30.25) / 0.3, 0, 1), l3 = clamp((t - 31.88) / 0.3, 0, 1);
  if (l1 > 0.01) { ctx.save(); ctx.globalAlpha = l1; wordsLine([["A ", C.chalk], ["SURPRISE", C.green], [" TEXT", C.chalk]], 540, 242, 74); ctx.restore(); }
  if (l2 > 0.01) { ctx.save(); ctx.globalAlpha = l2; wordsLine([["ASKS YOU TO ", C.chalk], ["PAY", C.gold]], 540, 344, 74); ctx.restore(); }
  if (l3 > 0.01) {
    ctx.save(); ctx.globalAlpha = l3;
    const sc = 0.82 + 0.18 * Easing.outBack(clamp((t - 31.88) / 0.32, 0, 1), 1.8);
    ctx.translate(540, 446); ctx.scale(sc, sc); ctx.translate(-540, -446);
    wordsLine([["THROUGH A ", C.chalk], ["LINK.", C.red]], 540, 446, 86);
    ctx.restore();
  }

  const pop = Easing.outBack(clamp((t - (A + 0.22)) / 0.42, 0, 1), 1.5);
  if (pop > 0.01) {
    ctx.save(); ctx.globalAlpha = clamp((t - A - 0.15) / 0.25, 0, 1);
    ctx.translate(540, 810); ctx.scale(0.86 + 0.14 * pop, 0.86 + 0.14 * pop); ctx.translate(-540, -810);
    rr(180, 524, 720, 566, 38, "#12141C", C.cyan, 6, true);
    T("NEW TEXT · UNKNOWN SENDER", 220, 570, { size: 25, weight: 700, color: C.cyan, align: "left", baseline: "middle" });
    T("now", 860, 570, { size: 24, weight: 600, color: C.grey, align: "right", baseline: "middle" });
    marker([[214, 600], [866, 600]], "rgba(248,248,244,0.16)", 3, 0, 1);
    parcel(800, 722, 104, 88, 0.05, "!");
    rr(214, 638, 530, 84, 24, C.chalk, null);
    T("Your parcel is stuck.", 242, 681, { size: 38, weight: 700, color: C.black, align: "left", baseline: "middle", maxWidth: 470 });
    rr(214, 740, 530, 84, 24, C.chalk, null);
    T("Pay a tiny fee now:", 242, 783, { size: 36, weight: 600, color: C.black, align: "left", baseline: "middle", maxWidth: 470 });
    // the link button
    const hit = clamp((t - 31.85) / 0.25, 0, 1);
    const btnPulse = 1 + 0.035 * Math.sin(t * 7) * hit;
    ctx.save(); ctx.translate(479, 912); ctx.scale(btnPulse, btnPulse);
    rr(-265, -58, 530, 116, 28, C.red, C.chalk, 5, true);
    // chain-link icon
    ctx.save(); ctx.strokeStyle = C.chalk; ctx.lineWidth = 6; ctx.lineCap = "round";
    ctx.beginPath(); ctx.ellipse(-196, -4, 18, 11, 0.65, 0, TAU); ctx.stroke();
    ctx.beginPath(); ctx.ellipse(-176, 4, 18, 11, 0.65, 0, TAU); ctx.stroke(); ctx.restore();
    T("PAY THROUGH LINK", 22, -2, { size: 44, weight: 700, color: C.chalk, align: "center", baseline: "middle", maxWidth: 410 });
    ctx.restore();
    // red marker ring + slash around the link
    if (hit > 0.01) {
      ctx.save(); ctx.globalAlpha = hit;
      const wob = t * 0.15;
      for (let k = 0; k < 2; k++) {
        ctx.beginPath(); ctx.ellipse(479, 912, 292 + k * 5, 86 + k * 3, -0.03, 0.15 + wob * 0.1, TAU - 0.25 + wob * 0.1);
        ctx.strokeStyle = C.red; ctx.lineWidth = 9 - k * 3; ctx.lineCap = "round"; ctx.stroke();
      }
      ctx.restore();
    }
    if (t >= g2.start) {
      const xa = clamp((t - g2.start) / 0.25, 0, 1);
      ctx.save(); ctx.globalAlpha = xa * 0.95; ctx.strokeStyle = C.red; ctx.lineWidth = 12; ctx.lineCap = "round";
      const j = Math.sin(t * 9) * 4;
      ctx.beginPath(); ctx.moveTo(300 + j, 850); ctx.lineTo(660 - j, 972); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(660 + j, 850); ctx.lineTo(300 - j, 972); ctx.stroke(); ctx.restore();
    }
    // tiny domino chain at the base of the phone
    for (let i = 0; i < 4; i++) {
      const tt = g2.start + 0.55 + i * 0.32;
      const fall = t < tt ? 0 : Easing.outCubic(clamp((t - tt) / 0.28, 0, 1));
      ctx.save(); ctx.translate(438 + i * 62, 1034); ctx.rotate(0.03 + fall * 0.95);
      rr(-17, -30, 34, 60, 5, i === 2 ? C.red : C.chalk, C.ink, 4);
      ctx.fillStyle = C.ink; ctx.fillRect(-12, -4, 24, 4);
      circle(-7, -16, 4, C.ink, null); circle(7, 12, 4, C.ink, null);
      ctx.restore();
    }
    ctx.restore();
  }

  // characters
  const hit2 = t >= g2.start;
  const sMask = lerp(1, 0.78, clamp((t - (g2.start + 0.8)) / 1.0, 0, 1));
  const swY = hit2 ? ((t * 1.3) % 1) * 26 : 0;
  shadow(150, 1498, 125, .4); shadow(932, 1498, 120, .4);
  drawSlickBox(150, 1495, 1.12, { t, rot: 0.02, expr: hit2 && t > g2.start + 1.4 ? "panic" : "smooth", mask: sMask, pose: { armL: 62, armLExtend: 18, armR: 92, armRExtend: 26 } });
  if (hit2) {
    ctx.save(); ctx.translate(238, 1000 + swY); ctx.rotate(0.3);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(11, 2, 0, 12); ctx.quadraticCurveTo(-11, 2, 0, -14); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
  drawNora(ctx, { x: 932, y: 1495, s: 1.08, t, expr: hit2 && t > g2.start + 1.8 ? "determined" : "skeptical", pose: { armL: 98 + Math.sin(t * 2.2) * 3, armR: 16 } });

  // red interruption burst when the link slams
  if (t >= 31.86 && t < 33.8) {
    const a = 1 - clamp((t - 32.9) / 0.7, 0, 1);
    ctx.save(); ctx.globalAlpha = clamp((t - 31.86) / 0.12, 0, 1) * a; ctx.translate(892, 640); ctx.rotate(0.12);
    const sc = 0.8 + 0.2 * Easing.outBack(clamp((t - 31.86) / 0.35, 0, 1), 2.0); ctx.scale(sc, sc);
    burst(0, 0, 100, 70, 12, 0.2); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.chalk; ctx.lineWidth = 6; ctx.stroke();
    T("!", 0, 2, { size: 88, weight: 700, color: C.chalk, align: "center", baseline: "middle" });
    ctx.restore();
  }
  if (hit2) {
    const p = Easing.outBack(clamp((t - g2.start) / 0.35, 0, 1), 1.7);
    ctx.save(); ctx.translate(540, 1180); ctx.scale(p, p); ctx.rotate(-0.025);
    sticker("THE TELL", 0, 0, 42, C.gold, C.black, 0, C.chalk);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 4 — DO THIS (39.02 - 51.98)
// ---------------------------------------------------------------------------
function renderAction(t) {
  const A = Sc.s4_action.start, g1 = Pz.s4_action_g1, g2 = Pz.s4_action_g2;
  glow(540, 900, 700, 0.17); halftone(); markerFrame(t);
  brandTag();
  tornTab("DO THIS", 865, 96, 270, 0.025, C.paper, C.black, C.green, 26);
  // heading
  const don = clamp((t - 40.55) / 0.22, 0, 1);
  const dsc = 0.84 + 0.16 * Easing.outBack(clamp((t - 40.55) / 0.32, 0, 1), 2.0);
  ctx.save(); ctx.translate(540, 220); ctx.scale(dsc, dsc); ctx.translate(-540, -220);
  wordsLine([["DON'T ", C.chalk], ["TAP.", C.red]], 540, 220, 118);
  ctx.restore();
  const l2 = clamp((t - 41.22) / 0.3, 0, 1), l3 = clamp((t - 43.65) / 0.3, 0, 1);
  if (l2 > 0.01) { ctx.save(); ctx.globalAlpha = l2; wordsLine([["OPEN THE ", C.chalk], ["CARRIER'S OWN", C.cyan]], 540, 334, 52); ctx.restore(); }
  if (l2 > 0.01) { ctx.save(); ctx.globalAlpha = l2; wordsLine([["APP OR ", C.chalk], ["WEBSITE", C.cyan]], 540, 418, 70); ctx.restore(); }
  if (l3 > 0.01) { ctx.save(); ctx.globalAlpha = l3; wordsLine([["AND ", C.chalk], ["CHECK THERE.", C.green]], 540, 514, 50); ctx.restore(); }

  const flipT = 44.85;
  const flip = clamp((t - flipT) / 0.35, 0, 1);
  // panel
  rr(150, 584, 780, 556, 38, "#12141C", C.cyan, 6, true);
  // Phase 1: tempting link phone
  if (flip < 1) {
    ctx.save(); ctx.globalAlpha = 1 - flip; ctx.translate(-50 * flip, 0);
    T("UNKNOWN SENDER", 200, 630, { size: 25, weight: 700, color: C.cyan, align: "left", baseline: "middle" });
    T("now", 882, 630, { size: 24, weight: 600, color: C.grey, align: "right", baseline: "middle" });
    marker([[196, 660], [884, 660]], "rgba(248,248,244,0.16)", 3, 0, 1);
    rr(220, 690, 560, 86, 24, C.chalk, null);
    T("Your parcel is stuck.", 252, 733, { size: 40, weight: 700, color: C.black, align: "left", baseline: "middle", maxWidth: 480 });
    const beat = 1 + 0.04 * Math.sin(t * 7.5);
    ctx.save(); ctx.translate(500, 884); ctx.scale(beat, beat);
    rr(-290, -74, 580, 148, 34, C.red, C.chalk, 6, true);
    T("PAY THROUGH LINK", 0, -2, { size: 52, weight: 700, color: C.chalk, align: "center", baseline: "middle", maxWidth: 480 });
    ctx.restore();
    // approaching finger + red X
    ctx.save(); ctx.translate(742, 810 + Math.sin(t * 5) * 6); ctx.rotate(-0.2);
    ctx.fillStyle = C.chalk; ctx.strokeStyle = C.ink; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 56); ctx.lineTo(15, 42); ctx.lineTo(27, 66); ctx.lineTo(38, 60); ctx.lineTo(26, 36); ctx.lineTo(46, 33); ctx.closePath(); ctx.fill(); ctx.stroke(); ctx.restore();
    if (t >= 40.7) {
      const xa = clamp((t - 40.7) / 0.2, 0, 1);
      ctx.save(); ctx.globalAlpha = xa * 0.95; ctx.strokeStyle = C.red; ctx.lineWidth = 13; ctx.lineCap = "round";
      const j = Math.sin(t * 9) * 4;
      ctx.beginPath(); ctx.moveTo(250 + j, 826); ctx.lineTo(746 - j, 944); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(746 + j, 826); ctx.lineTo(250 - j, 944); ctx.stroke(); ctx.restore();
    }
    ctx.restore();
  }
  // Phase 2: carrier app check
  if (flip > 0) {
    ctx.save(); ctx.globalAlpha = flip; ctx.translate(50 * (1 - flip), 0);
    // app icon: generic parcel/van (no real carrier brand)
    rr(200, 620, 84, 72, 14, C.cyan, C.ink, 5);
    ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineJoin = "round"; ctx.lineCap = "round";
    ctx.beginPath(); ctx.moveTo(216, 650); ctx.lineTo(258, 650); ctx.lineTo(272, 668); ctx.lineTo(216, 668); ctx.closePath(); ctx.stroke();
    circle(226, 680, 6, C.ink, null); circle(262, 680, 6, C.ink, null); ctx.restore();
    T("DELIVERY APP", 304, 646, { size: 40, weight: 700, color: C.cyan, align: "left", baseline: "middle" });
    T("TRACKING · SHOES", 304, 684, { size: 23, weight: 600, color: C.grey, align: "left", baseline: "middle" });
    marker([[196, 712], [884, 712]], "rgba(248,248,244,0.16)", 3, 0, 1);
    rr(200, 746, 680, 320, 28, "#181C26", C.ink, 4, true);
    const doneT = 47.15;
    if (t < doneT) {
      // spinner + CHECKING...
      const sp = t * 4.2;
      ctx.save(); ctx.translate(380, 886); ctx.rotate(sp); ctx.strokeStyle = C.cyan; ctx.lineWidth = 10; ctx.lineCap = "round";
      ctx.beginPath(); ctx.arc(0, 0, 38, 0.2, Math.PI * 1.35); ctx.stroke(); ctx.restore();
      T("CHECKING...", 460, 884, { size: 46, weight: 700, color: C.chalk, align: "left", baseline: "middle" });
      T("carrier's own app", 460, 936, { size: 26, weight: 600, color: C.grey, align: "left", baseline: "middle" });
    } else {
      const cp = Easing.outBack(clamp((t - doneT) / 0.35, 0, 1), 1.9);
      ctx.save(); ctx.translate(380, 880); ctx.scale(cp, cp);
      circle(0, 0, 56, C.green, C.chalk, 6);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 13; ctx.lineCap = "round"; ctx.lineJoin = "round";
      ctx.beginPath(); ctx.moveTo(-24, 2); ctx.lineTo(-6, 24); ctx.lineTo(28, -20); ctx.stroke(); ctx.restore();
      const ta = clamp((t - doneT - 0.08) / 0.25, 0, 1);
      ctx.save(); ctx.globalAlpha = ta;
      T("NOTHING THERE.", 470, 878, { size: 58, weight: 700, color: C.green, align: "left", baseline: "middle", maxWidth: 390 });
      T("checked directly", 470, 934, { size: 28, weight: 600, color: C.chalk, align: "left", baseline: "middle" });
      ctx.restore();
      // green marker underline + progress bar
      marker([[336, 994], [846, 994]], C.green, 7, 3, 0.9, t);
      rr(216, 1020, 648, 18, 9, "#2A2F3D", null);
      rr(216, 1020, 648 * clamp((t - doneT) / 0.8, 0, 1), 18, 9, C.green, null);
    }
    ctx.restore();
  }

  // characters
  const afterDone = t >= 47.3;
  const nExpr = afterDone ? "relieved" : "determined";
  const nPose = afterDone ? { armL: 30, armR: 24 } : (t < flipT ? { armL: 152 + Math.sin(t * 3) * 4, armR: 16 } : { armL: 100, armR: 16 });
  const sMask = t < 45.0 ? 1 : lerp(1, 0.45, clamp((t - 45.0) / 2.6, 0, 1));
  const sExpr = t < 45.0 ? "smooth" : (afterDone ? "busted" : "panic");
  const sSquash = afterDone ? lerp(1, 0.93, clamp((t - 47.3) / 1.2, 0, 1)) : 1;
  shadow(138, 1498, 118, .4); shadow(938, 1498, 120, .4);
  drawSlickBox(132, 1495, 1.08, { t, rot: 0.02 + 0.02 * Math.sin(t * 4), squash: sSquash, expr: sExpr, mask: sMask, pose: { armL: 64, armLExtend: 12, armR: 76, armRExtend: 16 } });
  if (t > 45.0) {
    const swY = ((t * 1.1) % 1) * 26;
    ctx.save(); ctx.translate(216, 1010 + swY); ctx.rotate(0.3);
    ctx.beginPath(); ctx.moveTo(0, -14); ctx.quadraticCurveTo(11, 2, 0, 12); ctx.quadraticCurveTo(-11, 2, 0, -14); ctx.closePath();
    ctx.fillStyle = C.blue; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
  drawNora(ctx, { x: 938, y: 1495, s: 1.06, t, expr: nExpr, pose: nPose });

  // stamps
  if (t >= 40.55 && t < 42.1) {
    const a = 1 - clamp((t - 41.5) / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = clamp((t - 40.55) / 0.12, 0, 1) * a; ctx.translate(862, 430); ctx.rotate(0.13);
    burst(0, 0, 88, 58, 12, 0.15); ctx.fillStyle = C.red; ctx.fill(); ctx.strokeStyle = C.chalk; ctx.lineWidth = 5; ctx.stroke();
    T("X", 0, 2, { size: 74, weight: 700, color: C.chalk, align: "center", baseline: "middle" });
    ctx.restore();
  }
  if (t >= 47.15) {
    const p = Easing.outBack(clamp((t - 47.15) / 0.35, 0, 1), 1.8);
    ctx.save(); ctx.translate(600, 1236); ctx.scale(p, p); ctx.rotate(-0.025);
    sticker("CHECKED DIRECTLY", 0, 0, 38, C.green, C.black, 0, C.chalk);
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 5 — END GAG + CTA (51.98 - 68.09)
// ---------------------------------------------------------------------------
function renderFinale(t) {
  const A = Sc.s5_gag_cta.start, g1 = Pz.s5_gag_cta_g1, g2 = Pz.s5_gag_cta_g2;
  const ctaLine = L["05_cta"];
  glow(540, 980, 760, 0.17); halftone(); markerFrame(t);
  brandTag();
  const ctaK = clamp((t - (ctaLine.start - 0.05)) / 0.35, 0, 1);
  tornTab("GOTCHA", 880, 96, 240, 0.03, C.paper, C.black, C.red, 27);

  // end gag: Slick's own growing card reader turns on him
  const tipT = 54.75, bonkT = tipT + 0.55;
  const grow = clamp((t - g1.start) / (tipT - g1.start), 0, 1);
  const fall = Easing.inCubic(clamp((t - tipT) / (bonkT - tipT), 0, 1));
  const impact = t >= bonkT;
  let crScale = lerp(2.1, 2.75, Easing.outQuad(grow)) * (1 - 0.18 * fall);
  let crCx = 650 + Math.sin(t * 4.2) * 14 * (1 - fall);
  let crCy = lerp(872, 1176, fall) + Math.sin(t * 5.2) * 16 * (1 - fall);
  let crRot = -0.08 + 0.10 * Math.sin(t * 5.0) * (1 - fall) + fall * 1.22;
  const hitK = impact ? Easing.outCubic(clamp((t - bonkT) / 0.22, 0, 1)) : 0;
  const sSquash = lerp(1, 0.52, hitK);
  const sMask = impact ? lerp(1, 0.0, clamp((t - bonkT) / 0.3, 0, 1)) : 1;
  const sExpr = impact ? "busted" : (t > 53.8 ? "panic" : "smooth");
  const sPose = impact ? { armL: 78, armR: 78, armLExtend: 10, armRExtend: 10 } : { armL: 148 + Math.sin(t * 9) * 6, armR: 148 + Math.cos(t * 8) * 6, armLExtend: 8, armRExtend: 8 };
  const sX = 640, sY = 1488;

  shadow(228, 1492, 130, .4); shadow(660, 1496, 160, .4);
  // Slick box costume gets flattened at impact
  drawSlickBox(sX, sY, 1.35, { t, rot: impact ? 0.06 * Math.sin(t * 2) : 0.04 * Math.sin(t * 4), squash: sSquash, expr: sExpr, mask: sMask, pose: sPose, showLabel: false });
  // flying mask after the hit
  if (impact) {
    const ma = clamp((t - bonkT) / 0.25, 0, 1);
    const mx = 820 + 20 * Math.sin(t * 2.2), my = 1446;
    ctx.save(); ctx.translate(mx, my + (1 - ma) * 30); ctx.rotate(0.72 + Math.sin(t * 2) * 0.05);
    ctx.beginPath(); ctx.ellipse(0, 0, 44, 54, 0, 0, TAU); ctx.fillStyle = C.paper; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
    for (const sd of [-1, 1]) { ctx.beginPath(); ctx.arc(sd * 17, -8, 9, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
    ctx.beginPath(); ctx.arc(0, 6, 21, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke(); ctx.restore();
  }
  // the giant card reader that turned on him
  cardReader(crCx, crCy, crScale, crRot);
  // impact BONK + dust
  if (t >= bonkT && t < bonkT + 1.4) {
    const a = 1 - clamp((t - (bonkT + 0.9)) / 0.5, 0, 1);
    ctx.save(); ctx.globalAlpha = clamp((t - bonkT) / 0.08, 0, 1) * a; ctx.translate(430, 870); ctx.rotate(-0.16);
    const sc = 0.8 + 0.2 * Easing.outBack(clamp((t - bonkT) / 0.3, 0, 1), 2.0); ctx.scale(sc, sc);
    burst(0, 0, 122, 84, 13, 0.2); ctx.fillStyle = C.gold; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.stroke();
    T("BONK!", 0, 2, { size: 62, weight: 700, color: C.red, align: "center", baseline: "middle", strokeColor: C.chalk, strokeWidth: 6 });
    ctx.restore();
  }
  if (impact) {
    const da = clamp((t - bonkT - 0.35) / 0.3, 0, 1);
    const fade = 1 - clamp((t - (ctaLine.start)) / 0.6, 0, 1);
    if (fade > 0.02) {
      for (let i = 0; i < 3; i++) {
        const ang = t * 3.1 + i * (TAU / 3);
        star5(700 + Math.cos(ang) * 118, 1100 + Math.sin(ang) * 26, 20, 9, ang, C.gold, C.ink, 4);
      }
      ctx.save(); ctx.globalAlpha = da * fade; ctx.translate(300, 430);
      sticker("TINY FEE.", 0, 0, 50, C.gold, C.black, -0.04, C.chalk);
      ctx.restore();
    }
  }
  // Nora watching the gag, then waving at CTA
  const nExpr = t >= ctaLine.start ? "relieved" : (impact ? "relieved" : "skeptical");
  const nPose = t >= ctaLine.start ? { armL: 18, armR: 148 + Math.sin(t * 5) * 9 } : { armL: 18, armR: impact ? 70 : 98 + Math.sin(t * 2.4) * 3 };
  drawNora(ctx, { x: 228, y: 1488, s: 1.2, t, expr: nExpr, pose: nPose });

  // CTA card
  if (ctaK > 0.01) {
    const pop = Easing.outBack(ctaK, 1.7), pulse = 1 + 0.02 * Math.sin(t * 4.4);
    ctx.save(); ctx.translate(540, 646); ctx.scale(pop * pulse, pop * pulse); ctx.rotate(-0.01 + Math.sin(t * 2.4) * 0.004);
    rr(-430, -112, 860, 224, 52, C.red, C.chalk, 8, true);
    // plus icon
    circle(-358, 0, 44, C.chalk, C.ink, 6);
    T("+", -358, -2, { size: 64, weight: 700, color: C.red, align: "center", baseline: "middle" });
    T("FOLLOW", 42, -56, { size: 42, weight: 700, color: C.chalk, align: "center", baseline: "middle" });
    T("ALMOST GOT ME", 48, 22, { size: 80, weight: 700, color: C.chalk, align: "center", baseline: "middle", maxWidth: 620 });
    ctx.restore();
    const subA = clamp((t - (ctaLine.start + 0.55)) / 0.35, 0, 1);
    if (subA > 0.01) {
      ctx.save(); ctx.globalAlpha = subA;
      marker([[250, 846], [830, 846]], C.gold, 9, 3, 0.85, t);
      T("FOR THE NEXT TRAP.", 540, 800, { size: 58, weight: 700, color: C.gold, align: "center", baseline: "middle", maxWidth: 850 });
      ctx.restore();
    }
    // CTA arrow bounce
    const bx = 540 + Math.sin(t * 3.2) * 10;
    ctx.save(); ctx.globalAlpha = subA; ctx.translate(bx, 910);
    ctx.strokeStyle = C.chalk; ctx.lineWidth = 8; ctx.lineCap = "round"; ctx.lineJoin = "round";
    ctx.beginPath(); ctx.moveTo(0, -24); ctx.lineTo(0, 22); ctx.moveTo(-20, 4); ctx.lineTo(0, 24); ctx.lineTo(20, 4); ctx.stroke(); ctx.restore();
  }

  // source + disclaimer (below the caption bar)
  const crA = clamp((t - (ctaLine.end + 0.3)) / 0.45, 0, 1);
  if (crA > 0.01) {
    ctx.save(); ctx.globalAlpha = crA * 0.9;
    T("Source: U.S. FTC Consumer Advice — 'Think that text message is from USPS? It could be a scam'", 540, 1726, { size: 21, weight: 600, color: "#CFD6E4", align: "center", baseline: "middle", maxWidth: 980 });
    T("and 'Is that unexpected text a scam?' · consumer.ftc.gov · accessed 22 Dec 2026", 540, 1756, { size: 21, weight: 600, color: "#CFD6E4", align: "center", baseline: "middle", maxWidth: 980 });
    T("Educational only. Not financial or investment advice. No real brand or person is depicted as a villain.", 540, 1790, { size: 20, weight: 600, color: "#A7ABB4", align: "center", baseline: "middle", maxWidth: 980 });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// MAIN
// ---------------------------------------------------------------------------
st.start((t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, W, H);
  ctx.fillStyle = C.black; ctx.fillRect(0, 0, W, H);
  const sc = sceneAt(t), sT = t - sc.start;
  if (sc.id === "s1_hook") renderHook(t, sT);
  else if (sc.id === "s2_chase") renderChase(t);
  else if (sc.id === "s3_tell") renderTell(t);
  else if (sc.id === "s4_action") renderAction(t);
  else renderFinale(t);
  // quick cyan flash at scene changes
  const fl = 1 - clamp(sT / 0.18, 0, 1);
  if (fl > 0.02 && sc.id !== "s1_hook") { ctx.save(); ctx.globalAlpha = fl * 0.16; ctx.fillStyle = C.cyan; ctx.fillRect(0, 0, W, H); ctx.restore(); }
  const cue = currentCue(t);
  if (cue) O.captionBar(ctx, st, { P, W, H, cue, t });
});
window.EXPLAINER_META = { id: spec.productionId, title: spec.title, duration: timing.duration };
