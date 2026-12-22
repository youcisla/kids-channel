// pilot.js — Almost Got Me pilot: "The Boss Who Wasn't" (9:16, 69s)
// Deterministic Canvas 2D scenes driven by timing.json from the shared audio builder.
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, smoothstep, Easing, withAlpha, roundRect } from "../lib/tiny.js";
import { drawNora, drawSlick, AGM } from "../lib/cast.js";
import * as O from "../lib/overlays.js";

const FONT = O.FONT;
await Promise.all([document.fonts.load("700 60px Fredoka"), document.fonts.load("600 40px Fredoka")]).catch(() => {});

const spec = await (await fetch("./spec.json", { cache: "no-store" })).json();
const timing = await (await fetch("./timing.json", { cache: "no-store" })).json();

const FPS = (spec.render && spec.render.fps) || 30;
const st = new ExplainerStage({
  id: spec.productionId,
  title: spec.title,
  fps: FPS,
  duration: timing.duration,
  bg: "#14121F",
  chapters: timing.scenes.map((s) => ({ title: s.id, start: s.start, end: s.end })),
  captions: [],
  events: [],
});
st.meta.bgm = "none";
const ctx = st.ctx, W = st.W, H = st.H, P = st.isPortrait;
const L = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const Sc = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const C = {
  ink: AGM.ink, cream: "#FFF9EC", paper: "#FBF3E2", coral: "#FF5D47", coralDeep: "#E5483B",
  teal: "#1F9A96", tealDeep: "#17676B", gold: "#F5B942", violet: "#7A4CD8", violetDeep: "#4D2C9C",
  night: "#14121F", lilac: "#CFC7EE", green: "#2F8F4E", mask: AGM.mask, red: "#E5483B",
};

// ---------------------------------------------------------------------------
// small drawing helpers
// ---------------------------------------------------------------------------
const T = (text, x, y, o = {}) => st.drawText(String(text), x, y, { family: FONT, weight: 700, ...o });

function rr(x, y, w, h, r, fill, stroke = null, lw = 6, shadow = false) {
  if (fill) {
    ctx.save();
    if (shadow) { ctx.shadowColor = "rgba(8,5,20,0.34)"; ctx.shadowBlur = 24; ctx.shadowOffsetY = 10; }
    roundRect(ctx, x, y, w, h, r); ctx.fillStyle = fill; ctx.fill();
    ctx.restore();
  }
  if (stroke) {
    ctx.save(); roundRect(ctx, x, y, w, h, r);
    ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke();
    ctx.restore();
  }
}

function fillCircle(cx, cy, r, fill, stroke = null, lw = 5) {
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, TAU);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.stroke(); }
  ctx.restore();
}

function groundShadow(x, y, w, alpha = 0.24) {
  ctx.save(); ctx.translate(x, y); ctx.scale(1, 0.28);
  ctx.beginPath(); ctx.arc(0, 0, w, 0, TAU); ctx.fillStyle = `rgba(21,18,38,${alpha})`; ctx.fill();
  ctx.restore();
}

function withTilt(px, py, angle, fn) {
  ctx.save(); ctx.translate(px, py); ctx.rotate(angle); ctx.translate(-px, -py); fn(); ctx.restore();
}

function star5(cx, cy, r1, r2, rot = 0, fill = C.gold, stroke = C.ink, lw = 4) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? r2 : r1; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = fill; ctx.fill();
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.stroke(); }
  ctx.restore();
}

function burst(cx, cy, r1, r2, n, rot = 0) {
  ctx.beginPath();
  for (let i = 0; i < n * 2; i++) { const a = rot + (i * Math.PI) / n, r = i % 2 ? r2 : r1; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath();
}

function octagon(cx, cy, r, rot = Math.PI / 8) {
  ctx.beginPath();
  for (let i = 0; i < 8; i++) { const a = rot + (i * Math.PI) / 4; ctx.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  ctx.closePath();
}

function giftCard(cx, cy, w, h, rot, color, o = {}) {
  const { alpha = 1, ribbon = "rgba(255,246,228,0.86)", lw = 6 } = o;
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= alpha; ctx.translate(cx, cy); ctx.rotate(rot);
  ctx.save(); ctx.shadowColor = "rgba(8,5,20,0.30)"; ctx.shadowBlur = 14; ctx.shadowOffsetY = 6;
  roundRect(ctx, -w / 2, -h / 2, w, h, Math.min(14, h * 0.16)); ctx.fillStyle = color; ctx.fill(); ctx.restore();
  ctx.save(); roundRect(ctx, -w / 2, -h / 2, w, h, Math.min(14, h * 0.16)); ctx.clip();
  ctx.fillStyle = ribbon; ctx.fillRect(-w * 0.105, -h / 2, w * 0.21, h); ctx.fillRect(-w / 2, h * 0.06, w, h * 0.16);
  ctx.restore();
  roundRect(ctx, -w / 2, -h / 2, w, h, Math.min(14, h * 0.16)); ctx.strokeStyle = C.ink; ctx.lineWidth = lw; ctx.stroke();
  ctx.beginPath(); ctx.arc(-w * 0.27, -h * 0.2, Math.max(5, w * 0.055), 0, TAU); ctx.fillStyle = "rgba(21,18,38,0.35)"; ctx.fill();
  ctx.restore();
}

function miniPhoneShape(cx, cy, rot, s = 1) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(rot); ctx.scale(s, s);
  rr(-32, -56, 64, 112, 12, "#2B2438", C.ink, 5, true);
  rr(-25, -47, 50, 90, 7, "#9FE7E0", null);
  rr(-20, -36, 40, 16, 6, C.coral, null);
  rr(-20, -12, 28, 10, 4, "#FFF9EC", null);
  rr(-20, 4, 34, 10, 4, "#FFF9EC", null);
  ctx.restore();
}

function speechBubble(x, y, w, h, tailX, fill = C.cream) {
  ctx.save();
  ctx.beginPath(); ctx.moveTo(x + w * tailX - 26, y + h - 8); ctx.lineTo(x + w * tailX, y + h + 42); ctx.lineTo(x + w * tailX + 26, y + h - 8); ctx.closePath();
  ctx.fillStyle = fill; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineJoin = "round"; ctx.stroke();
  rr(x, y, w, h, 28, fill, C.ink, 6, true);
  ctx.restore();
}

function brandTag() {
  rr(64, 72, 318, 56, 28, "rgba(20,18,31,0.84)", "rgba(255,241,216,0.30)", 3, false);
  fillCircle(94, 100, 10, C.coral, null);
  T("ALMOST GOT ME", 116, 101, { size: 25, weight: 700, color: C.cream, align: "left", baseline: "middle" });
}

function currentCue(t) {
  for (const l of timing.lines) {
    if (t >= l.start - 0.12 && t <= l.end + 0.14) {
      for (const c of l.cues || []) if (t >= c.start - 0.03 && t <= c.end + 0.03) return c;
    }
  }
  return null;
}

function sceneAt(t) {
  for (const s of timing.scenes) if (t < s.end - 1e-6) return s;
  return timing.scenes[timing.scenes.length - 1];
}

// ---------------------------------------------------------------------------
// SCENE 1 — HOOK / TRAP (0.00 - 5.25) — trap is fully visible from frame 1
// ---------------------------------------------------------------------------
function renderHook(t, sT) {
  const g = ctx.createRadialGradient(560, 820, 80, 560, 900, 1100);
  g.addColorStop(0, "#332A5C"); g.addColorStop(0.55, "#1D1836"); g.addColorStop(1, "#0F0D1B");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  // halftone
  ctx.fillStyle = "rgba(255,241,216,0.04)";
  for (let yy = 22; yy < H; yy += 36) for (let xx = (Math.floor(yy / 36) % 2 ? 18 : 0); xx < W; xx += 36) { ctx.beginPath(); ctx.arc(xx, yy, 2.4, 0, TAU); ctx.fill(); }
  // glow shapes
  ctx.save(); ctx.globalAlpha = 0.14; fillCircle(880, 780, 380, C.coral); fillCircle(250, 1150, 300, C.teal); ctx.restore();

  // title block (left)
  T("THE BOSS", 72, 222, { size: 74, weight: 700, color: C.cream, align: "left" });
  T("WHO WASN'T", 72, 304, { size: 74, weight: 700, color: C.coral, align: "left" });
  T("A gift-card scam in three red flags", 76, 352, { size: 27, weight: 600, color: C.gold, align: "left" });

  // Slick peeking from the right edge, behind the giant phone
  const slickBob = Math.sin(t * 3.2) * 6;
  drawSlick(ctx, { x: 1001, y: 1362 + slickBob, s: 0.72, t, expr: "smooth", mask: 1, pose: { armL: 28, armR: 34 } });

  // Nora, worried, holding her own phone (bottom-left)
  const noraWob = Math.sin(t * 2.4) * 3;
  groundShadow(215, 1482, 150, 0.32);
  drawNora(ctx, { x: 212 + noraWob, y: 1482, s: 1.0, t, expr: "worried", pose: { armL: 16, armR: 96 + Math.sin(t * 13) * 2, phone: "R", phoneTilt: -0.1 } });
  // sweat drop
  const swY = ((t * 1.1) % 1) * 26;
  ctx.save(); ctx.translate(302, 1150 + swY); ctx.rotate(0.3);
  ctx.beginPath(); ctx.moveTo(0, -16); ctx.quadraticCurveTo(12, 2, 0, 14); ctx.quadraticCurveTo(-12, 2, 0, -16); ctx.closePath();
  ctx.fillStyle = AGM.sweat; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  // signal beam from Nora's phone to the giant chat
  ctx.save(); ctx.strokeStyle = withAlpha("#7FE3DB", 0.5); ctx.lineWidth = 5; ctx.setLineDash([10, 12]);
  ctx.beginPath(); ctx.moveTo(392, 1200); ctx.quadraticCurveTo(430, 1080, 482, 1030); ctx.stroke(); ctx.restore();

  // giant phone
  const buzz = t > 0.5 && t < 1.6 ? Math.sin(t * 70) * 5 * (1 - (t - 0.5) / 1.1) : 0;
  const rot = -0.02 + Math.sin(t * 2.3) * 0.01;
  ctx.save(); ctx.translate(708 + buzz, 776); ctx.rotate(rot); ctx.translate(-708, -776);
  rr(478, 360, 460, 820, 54, "#241D40", C.ink, 10, true);
  rr(491, 373, 434, 794, 44, "#171329", null);
  rr(658, 384, 160, 24, 12, "#0D0B18", null);
  // header
  rr(491, 430, 434, 102, 26, "#342B5C", C.ink, 5);
  fillCircle(548, 481, 33, C.teal, C.ink, 5);
  fillCircle(548, 472, 12, C.cream, null); rr(527, 486, 42, 24, 12, C.cream, null);
  T("BOSS", 598, 470, { size: 46, weight: 700, color: C.cream, align: "left", baseline: "middle" });
  T("mobile · now", 600, 510, { size: 23, weight: 600, color: "#B9AFE0", align: "left", baseline: "middle" });
  fillCircle(877, 480, 8, C.coral, null);

  // message bubbles
  rr(515, 556, 400, 102, 26, C.coral, C.ink, 5);
  T("URGENT FAVOR!!", 715, 609, { size: 46, weight: 700, color: C.cream, align: "center", baseline: "middle", maxWidth: 350 });
  rr(530, 682, 385, 154, 26, C.cream, C.ink, 5);
  T("Buy 5 gift cards.", 722, 722, { size: 39, weight: 700, color: C.ink, align: "center", baseline: "middle", maxWidth: 340 });
  T("NOW.", 722, 780, { size: 52, weight: 700, color: C.coral, align: "center", baseline: "middle" });
  rr(515, 856, 400, 124, 26, C.cream, C.ink, 5);
  T("Send me the numbers", 715, 895, { size: 35, weight: 600, color: C.ink, align: "center", baseline: "middle", maxWidth: 350 });
  T("on the back.", 715, 941, { size: 35, weight: 600, color: C.ink, align: "center", baseline: "middle" });
  rr(545, 998, 370, 94, 26, C.cream, C.ink, 5);
  T("Don't tell anyone.", 730, 1046, { size: 36, weight: 700, color: C.coralDeep, align: "center", baseline: "middle", maxWidth: 320 });
  // typing dots
  for (let i = 0; i < 3; i++) {
    const a = 0.35 + 0.5 * Math.sin(t * 6 - i * 0.8);
    ctx.save(); ctx.globalAlpha = clamp(a, 0.25, 1); fillCircle(700 + i * 30, 1136, 8, "#B9AFE0", null); ctx.restore();
  }
  ctx.restore();

  // Slick's rubber glove gripping the phone edge
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath(); ctx.moveTo(1024, 940); ctx.quadraticCurveTo(1000, 760, 931, 600);
  ctx.strokeStyle = C.ink; ctx.lineWidth = 30; ctx.stroke();
  ctx.strokeStyle = AGM.slick; ctx.lineWidth = 18; ctx.stroke();
  ctx.restore();
  fillCircle(930, 572, 22, C.mask, C.ink, 6);
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 4; ctx.lineCap = "round";
  for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(918 + i * 8, 560); ctx.lineTo(920 + i * 8, 579); ctx.stroke(); }
  ctx.restore();

  // URGENT! starburst sticker
  const pulse = 1 + 0.055 * Math.sin(t * 6.5);
  ctx.save(); ctx.translate(886, 332); ctx.rotate(-0.15 + Math.sin(t * 2.2) * 0.02); ctx.scale(pulse, pulse);
  ctx.save(); ctx.shadowColor = "rgba(0,0,0,0.35)"; ctx.shadowBlur = 20; ctx.shadowOffsetY = 8;
  burst(0, 0, 126, 99, 14, 0.12); ctx.fillStyle = C.coral; ctx.fill(); ctx.restore();
  burst(0, 0, 126, 99, 14, 0.12); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineJoin = "round"; ctx.stroke();
  T("URGENT!", 0, 2, { size: 48, weight: 700, color: C.cream, align: "center", baseline: "middle" });
  ctx.restore();

  // five gift cards fanning out of the phone + badge
  const cardCols = [C.gold, C.teal, C.coral, C.violet, C.gold];
  const fan = [-0.42, -0.21, 0, 0.21, 0.42];
  for (let i = 0; i < 5; i++) {
    const ang = fan[i];
    const cx = 748 + Math.sin(ang) * 190 + Math.sin(t * 3 + i) * 3;
    const cy = 1188 - Math.cos(ang) * 28 + Math.sin(t * 3.4 + i * 1.1) * 5;
    giftCard(cx, cy, 156, 98, ang + Math.sin(t * 2.6 + i) * 0.03, cardCols[i], { lw: 5 });
  }
  O.pill(ctx, st, "5 GIFT CARDS", { x: 748, y: 1292, size: 32, color: C.ink, bg: C.gold, border: C.ink, padX: 24, padY: 8, role: "label" });
}

// ---------------------------------------------------------------------------
// SCENE 2 — CHASE + VISUAL GAGS (5.25 - 24.49)
// ---------------------------------------------------------------------------
function storeBackdrop(scrollX) {
  const g = ctx.createLinearGradient(0, 0, 0, 1250);
  g.addColorStop(0, "#FBEFD9"); g.addColorStop(1, "#EDD2AA");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, 1250);
  rr(0, -20, W, 230, 0, "#F9E2BC", null);
  rr(0, 204, W, 14, 0, C.ink, null);
  // hanging aisle sign
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(330, 0); ctx.lineTo(330, 152); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(750, 0); ctx.lineTo(750, 152); ctx.stroke(); ctx.restore();
  rr(200, 150, 680, 120, 24, C.coral, C.ink, 8, true);
  T("GIFT CARD AISLE", 540, 211, { size: 54, weight: 700, color: C.cream, align: "center", baseline: "middle", maxWidth: 610 });

  // shelves (two rows, scroll as parallax)
  const cols = [C.coral, C.teal, C.gold, C.violet, "#FFF3DE", "#2BA0A4"];
  const off = (scrollX * 0.72) % 440;
  for (let row = 0; row < 2; row++) {
    const y0 = 342 + row * 348;
    for (let i = -1; i < 5; i++) {
      const ux = i * 440 - off;
      rr(ux + 8, y0 + 8, 424, 272, 18, patternPanel(row, i), C.ink, 7);
      rr(ux + 8, y0 + 250, 424, 30, 10, "#8A5A36", C.ink, 5);
      const base = ((i % 7) + 7) % 7;
      for (let p = 0; p < 5; p++) {
        const ph = [122, 92, 146, 108, 130][(base + p) % 5];
        const px = ux + 40 + p * 72;
        const py = y0 + 240 - ph;
        const col = cols[(base * 2 + p + row) % cols.length];
        rr(px, py, 54, ph, 12, col, C.ink, 5);
        ctx.save(); ctx.globalAlpha = 0.55;
        if ((base + p) % 3 === 0) { fillCircle(px + 27, py + 32, 13, "#FFF9EC", null); }
        else if ((base + p) % 3 === 1) { rr(px + 12, py + 24, 30, 10, 5, "#FFF9EC", null); rr(px + 12, py + 42, 20, 10, 5, "#FFF9EC", null); }
        else { rr(px + 10, py + 22, 34, 40, 8, "#151226", null); }
        ctx.restore();
      }
    }
  }
  // floor
  ctx.fillStyle = "#D9A15E"; ctx.fillRect(0, 1250, W, 670);
  rr(0, 1238, W, 22, 0, "#8A5A36", C.ink, 6);
  ctx.save(); ctx.strokeStyle = "rgba(21,18,38,0.13)"; ctx.lineWidth = 4;
  for (let k = -2; k < 10; k++) {
    const bx = k * 180 - (scrollX % 180);
    ctx.beginPath(); ctx.moveTo(bx, 1260); ctx.lineTo(540 + (bx - 540) * 2.3, 1920); ctx.stroke();
  }
  for (let j = 1; j <= 4; j++) { const yy = 1260 + j * j * 40; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(W, yy); ctx.stroke(); }
  ctx.restore();
  // warm light wash
  const lg = ctx.createLinearGradient(0, 240, 0, 700);
  lg.addColorStop(0, "rgba(255,255,255,0.25)"); lg.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = lg; ctx.fillRect(0, 240, W, 460);
}
function patternPanel(row, i) {
  const n = ((i * 3 + row * 5) % 4 + 4) % 4;
  return ["#D6A16B", "#DBA873", "#CE9560", "#E0B07C"][n];
}

function renderChase(t, sT) {
  const A = Sc.s2_chase.start, B = Sc.s2_chase.end;
  const runEnd = A + 5.65;
  const scrollX = 2400 * clamp((t - A) / (runEnd - A), 0, 1);
  storeBackdrop(scrollX);

  const runK = 1 - smoothstep(runEnd - 0.3, runEnd + 0.25, t);
  const skid = Math.sin(clamp((t - (runEnd - 0.05)) / 0.55, 0, 1) * Math.PI);
  const n2Start = L.n2.start, s2Start = L.s2.start, s2End = L.s2.end, n3Start = L.n3.start;
  const crashT0 = s2End - 0.05; // ~18.45
  const fallP = Easing.outCubic(clamp((t - crashT0) / 0.72, 0, 1));

  // dust puffs while running / skidding
  for (let i = 0; i < 5; i++) {
    const ph = (t * 2.2 + i * 0.21) % 1;
    const a = (runK * 0.55 + skid * 0.65) * (1 - ph);
    if (a > 0.03) {
      ctx.save(); ctx.globalAlpha = a * 0.5;
      fillCircle(260 - ph * 130 - i * 12, 1440 - ph * 60, 26 + ph * 26, "#FFF3DE", null);
      fillCircle(690 - ph * 110 + i * 10, 1440 - ph * 50, 22 + ph * 22, "#FFF3DE", null);
      ctx.restore();
    }
  }

  // ground shadows
  groundShadow(300, 1444, 142, 0.22);
  groundShadow(770, 1444, 148, 0.22);

  // ----- SLICK (drawn behind foreground cards; falls after crash) -----
  const sBob = Math.sin(t * 12 + 1.2) * 9 * runK;
  const sTilt = runK * 0.05 * Math.sin(t * 12 + 2) + skid * 0.10;
  let sExpr = "smooth";
  if (t >= s2Start - 0.05) sExpr = "panic";
  if (t >= 20.1) sExpr = "busted";
  let sMask = 1;
  if (t >= s2Start) sMask = lerp(1, 0.72, clamp((t - s2Start) / 0.4, 0, 1));
  if (t >= crashT0 + 0.55) sMask = lerp(0.72, 0.18, clamp((t - (crashT0 + 0.55)) / 0.5, 0, 1));
  let sPose;
  if (t < n2Start - 0.15) sPose = { armL: 104, armLExtend: 96 + 18 * Math.sin(t * 8), armR: 88, armRExtend: 40 + 14 * Math.sin(t * 7) };
  else if (t < s2Start - 0.05) sPose = { armL: 118, armLExtend: 26, armR: 46, armRExtend: 10 };
  else if (t < crashT0) sPose = { armL: 136, armLExtend: 30 + 20 * Math.sin(t * 16), armR: 72 + 14 * Math.sin(t * 15), armRExtend: 80 };
  else sPose = { armL: 150, armLExtend: 40, armR: 120, armRExtend: 120 };
  const sFallRot = -0.60 * fallP;
  const sX = 770, sY = 1440 + 14 * fallP + sBob;
  const sDrawTilt = sTilt + (t >= crashT0 ? sFallRot : 0);
  // subtle jitter during panic
  const panicJ = t >= s2Start && t < crashT0 ? Math.sin(t * 38) * 0.025 : 0;
  withTilt(sX, sY, sDrawTilt + panicJ, () => {
    drawSlick(ctx, { x: sX, y: sY, s: 1.0, t, expr: sExpr, mask: sMask, pose: sPose });
  });

  // ----- NORA (hero, foreground) -----
  const nBob = Math.sin(t * 12) * 9 * runK;
  const nTilt = runK * 0.06 * Math.sin(t * 12 + 0.6) + skid * -0.12;
  let nExpr = "worried";
  if (t >= n2Start - 0.05) nExpr = "skeptical";
  if (t >= L.n3.end - 0.1) nExpr = "determined";
  let nPose;
  if (runK > 0.3) nPose = { armL: 96 + Math.sin(t * 7) * 3, armR: 28 + Math.sin(t * 12) * 22, phone: "L", phoneTilt: 0.1 };
  else if (t < n3Start - 0.1) nPose = { armL: 18, armR: 88, phone: "R", phoneTilt: -0.05 };
  else if (t < L.n3.end - 0.05) nPose = { armL: 14, armR: 122 + Math.sin(t * 2) * 3 };
  else nPose = { armL: 14, armR: 98 };
  const duck = t >= crashT0 && t < 20.9 ? -34 * Math.sin(clamp((t - crashT0) / 1.25, 0, 1) * Math.PI) : 0;
  withTilt(300, 1440 + nBob + duck, nTilt, () => {
    drawNora(ctx, { x: 300, y: 1440 + nBob + duck, s: 1.08, t, expr: nExpr, pose: nPose });
  });

  // ----- ambient gift cards trailing Slick while running -----
  if (t < runEnd + 0.2) {
    const cardCols = [C.gold, C.teal, C.coral, C.violet];
    for (let i = 0; i < 4; i++) {
      const fx = 670 - ((t * 250 + i * 92) % 520);
      const fy = 1010 - i * 44 + Math.sin(t * 4 + i) * 28;
      if (fx > 80) giftCard(fx, fy, 92, 60, Math.sin(t * 3 + i) * 0.5, cardCols[i], { alpha: 0.95 * clamp(1 - (t - 20.5), 0, 1), lw: 5 });
    }
  }

  // ----- crash: knotted arm, card fountain, falling Slick, card pile -----
  if (t >= crashT0 && t < n3Start + 0.2) {
    const ct = clamp((t - crashT0) / 2.2, 0, 1);
    const cardCols = [C.gold, C.teal, C.coral, C.violet, C.gold, C.teal];
    for (let i = 0; i < 6; i++) {
      const ang = -Math.PI * 0.93 + i * 0.31;
      const v = 540 + i * 26;
      const px = 760 + Math.cos(ang) * v * ct * 0.75;
      const py = 1010 + Math.sin(ang) * v * ct * 0.5 + 300 * ct * ct;
      if (py < 1880) giftCard(px, py, 112, 72, ct * 4 + i * 0.7, cardCols[i], { lw: 5 });
    }
    // knot over Slick's torso early in crash
    if (ct < 0.55) {
      ctx.save(); ctx.globalAlpha = 1 - smoothstep(0.35, 0.55, ct); ctx.lineCap = "round"; ctx.lineJoin = "round";
      const kx = 760, ky = 1120;
      ctx.beginPath(); ctx.ellipse(kx, ky, 120 + ct * 80, 62, 0.25 + ct * 2.2, 0, Math.PI * 1.8);
      ctx.strokeStyle = C.ink; ctx.lineWidth = 34; ctx.stroke();
      ctx.strokeStyle = AGM.slick; ctx.lineWidth = 20; ctx.stroke();
      ctx.restore();
    }
    // card pile under/around Slick
    const pile = [[672, 1432, -0.5, C.teal], [820, 1438, 0.3, C.coral], [742, 1452, 0.05, C.gold], [902, 1446, -0.2, C.violet], [640, 1456, 0.35, C.gold], [864, 1460, 0.6, C.teal], [770, 1466, -0.3, C.coral]];
    pile.forEach(([px, py, pr, pc], i) => giftCard(px + Math.sin(t * 2 + i) * 1.5, py, 104, 66, pr, pc, { lw: 5 }));
  }
  // BONK! at the landing
  if (t >= crashT0 + 0.45 && t < crashT0 + 1.45) {
    const a = clamp((t - (crashT0 + 0.45)) / 0.15, 0, 1) * (1 - clamp((t - (crashT0 + 1.15)) / 0.3, 0, 1));
    ctx.save(); ctx.globalAlpha = a; ctx.translate(470, 920); ctx.rotate(-0.18);
    T("BONK!", 0, 0, { size: 82, weight: 700, color: C.coral, align: "center", baseline: "middle", strokeColor: C.cream, strokeWidth: 12 });
    ctx.restore();
  }
  // dizzy stars after landing
  if (t >= crashT0 + 0.8 && t < n3Start + 1.2) {
    const k = clamp((t - (crashT0 + 0.8)) / 0.3, 0, 1) * (1 - clamp((t - (n3Start + 0.6)) / 0.6, 0, 1));
    for (let i = 0; i < 3; i++) {
      const a = t * 3.2 + i * (TAU / 3);
      star5(548 + Math.cos(a) * 96, 1030 + Math.sin(a) * 26, 20, 9, a, C.gold, C.ink, 4);
    }
  }

  // ----- speech bubbles / gag text -----
  if (t >= A + 0.2 && t < runEnd + 0.5) {
    speechBubble(520, 330, 420, 168, 0.62);
    T("IT'S ME,", 730, 382, { size: 40, weight: 700, color: C.ink, align: "center", baseline: "middle" });
    T("YOUR BOSS!", 730, 442, { size: 50, weight: 700, color: C.coral, align: "center", baseline: "middle" });
  }
  if (t >= s2Start - 0.05 && t < s2End - 0.05) {
    const p = Easing.outBack(clamp((t - (s2Start - 0.05)) / 0.3, 0, 1), 1.8);
    ctx.save(); ctx.translate(720, 400); ctx.scale(p, p); ctx.translate(-720, -400);
    speechBubble(530, 330, 380, 158, 0.55);
    T("NEW PHONE!", 720, 380, { size: 46, weight: 700, color: C.coral, align: "center", baseline: "middle" });
    T("?!?!", 720, 442, { size: 42, weight: 700, color: C.ink, align: "center", baseline: "middle" });
    ctx.restore();
  }
  // Nora question mark during n2
  if (t >= n2Start && t < s2Start - 0.15) {
    const p = Easing.outBack(clamp((t - n2Start) / 0.3, 0, 1), 1.8);
    ctx.save(); ctx.translate(388, 892); ctx.scale(p, p);
    speechBubble(-60, -58, 120, 116, 0.3);
    T("?", 0, -2, { size: 78, weight: 700, color: C.coral, align: "center", baseline: "middle" });
    ctx.restore();
  }
  // flying phone during Slick's panic
  if (t >= s2Start && t < crashT0) {
    const u = clamp((t - s2Start) / (crashT0 - s2Start), 0, 1);
    const px = 640 + Math.sin(t * 6) * 70 + 80 * u;
    const py = 1000 - 210 * Math.sin(u * Math.PI) - 40 * u;
    miniPhoneShape(px, py, t * 4.2, 0.95);
  }

  // ----- mini red-flag chips during n3 -----
  const chips = [["1", "URGENT", C.coral, C.cream], ["2", "SECRET", C.gold, C.ink], ["3", "GIFT CARDS?", C.teal, C.cream]];
  chips.forEach(([n, word, bg, col], i) => {
    const t0 = n3Start + 0.05 + i * 0.56;
    const p = clamp((t - t0) / 0.34, 0, 1);
    if (p <= 0) return;
    const sc = Easing.outBack(p, 1.7), y = 356 + i * 104;
    ctx.save(); ctx.translate(540, y + 42); ctx.scale(sc, sc); ctx.translate(-540, -(y + 42));
    rr(250, y, 580, 84, 26, bg, C.ink, 6, true);
    fillCircle(298, y + 42, 25, C.cream, C.ink, 4);
    T(n, 298, y + 43, { size: 27, weight: 700, color: C.ink, align: "center", baseline: "middle" });
    T(word, 585, y + 43, { size: 46, weight: 700, color: col, align: "center", baseline: "middle", maxWidth: 440 });
    ctx.restore();
  });
}

// ---------------------------------------------------------------------------
// SCENE 3 — THE WARNING SIGN (24.49 - 43.54)
// ---------------------------------------------------------------------------
function tileIcon(kind, ix, iy) {
  ctx.save(); ctx.lineCap = "round"; ctx.lineJoin = "round";
  if (kind === "timer") {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(ix + 4, iy + 6, 21, 0, TAU); ctx.stroke();
    rr(ix - 2, iy - 25, 14, 9, 3, C.ink, null);
    ctx.beginPath(); ctx.moveTo(ix + 4, iy + 6); ctx.lineTo(ix + 4, iy - 7); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix + 4, iy + 6); ctx.lineTo(ix + 16, iy + 13); ctx.stroke();
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(ix - 34, iy + 2); ctx.lineTo(ix - 24, iy + 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(ix - 34, iy + 14); ctx.lineTo(ix - 22, iy + 14); ctx.stroke();
  } else if (kind === "lock") {
    ctx.strokeStyle = C.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(ix, iy - 8, 15, Math.PI, TAU); ctx.stroke();
    rr(ix - 22, iy - 8, 44, 34, 9, C.ink, C.ink, 4);
    fillCircle(ix, iy + 6, 6, C.cream, null);
    rr(ix - 2.5, iy + 6, 5, 11, 2, C.cream, null);
  } else {
    giftCard(ix - 7, iy - 6, 34, 24, -0.25, C.coral, { lw: 3.5 });
    giftCard(ix + 8, iy + 8, 34, 24, 0.2, C.teal, { lw: 3.5 });
  }
  ctx.restore();
}

function renderWarning(t, sT) {
  const g = ctx.createRadialGradient(540, 700, 60, 540, 900, 1200);
  g.addColorStop(0, "#352C5E"); g.addColorStop(0.58, "#1C1734"); g.addColorStop(1, "#0F0D1B");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = "rgba(255,241,216,0.045)";
  for (let yy = 24; yy < H; yy += 38) for (let xx = (Math.floor(yy / 38) % 2 ? 19 : 0); xx < W; xx += 38) { ctx.beginPath(); ctx.arc(xx, yy, 2.6, 0, TAU); ctx.fill(); }
  // hazard corner stripes
  ctx.save(); ctx.globalAlpha = 0.18; ctx.strokeStyle = C.coral; ctx.lineWidth = 26;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(-40, 60 + i * 54); ctx.lineTo(120 - i * 40, -20 + i * 54); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W + 40, 60 + i * 54); ctx.lineTo(W - 120 + i * 40, -20 + i * 54); ctx.stroke();
  }
  ctx.restore();

  const n4 = L.n4, n5 = L.n5, s3 = L.s3;
  const stampP = Easing.outBack(clamp((t - (n4.end + 0.05)) / 0.42, 0, 1), 2.0);
  const tellK = smoothstep(n5.start - 0.25, n5.start + 0.12, t);

  // sign board
  ctx.save();
  ctx.translate(540, 810); ctx.rotate(-0.008 + Math.sin(t * 1.3) * 0.0025); ctx.translate(-540, -810);
  rr(68, 218, 944, 1186, 44, C.paper, C.ink, 10, true);
  rr(92, 242, 896, 1138, 30, null, "rgba(21,18,38,0.10)", 4);
  // tape corners
  rr(104, 196, 132, 52, 12, C.gold, C.ink, 6);
  rr(844, 196, 132, 52, 12, C.gold, C.ink, 6);

  O.pill(ctx, st, "THE WARNING SIGN", { x: 540, y: 300, size: 34, color: C.cream, bg: C.coralDeep, border: C.ink, padX: 28, padY: 10, role: "label" });

  const tiles = [
    { word: "URGENT", sub: "Hurry! Don't think!", color: C.coral, col: C.cream, t0: 25.78, icon: "timer" },
    { word: "SECRET", sub: "Don't tell anyone!", color: C.gold, col: C.ink, t0: 26.42, icon: "lock" },
    { word: "GIFT CARDS", sub: "Send the numbers off the back!", color: C.teal, col: C.cream, t0: 27.08, icon: "cards" },
  ];
  tiles.forEach((tile, i) => {
    const y = 362 + i * 164;
    const p = clamp((t - tile.t0) / 0.42, 0, 1);
    if (p <= 0) return;
    const sc = Easing.outBack(p, 1.6);
    ctx.save(); ctx.translate(540, y + 75); ctx.scale(sc, sc); ctx.translate(-540, -(y + 75));
    rr(128, y, 824, 150, 30, tile.color, C.ink, 8, true);
    fillCircle(204, y + 75, 52, C.cream, C.ink, 6);
    tileIcon(tile.icon, 204, y + 75);
    T(tile.word, 280, y + 52, { size: 54, weight: 700, color: tile.col, align: "left", baseline: "middle", maxWidth: 620 });
    T(tile.sub, 281, y + 106, { size: 28, weight: 600, color: tile.col, align: "left", baseline: "middle", maxWidth: 630, alpha: 0.92 });
    ctx.restore();
  });

  // red "3 RED FLAGS = SCAM!" banner, replaced by the tell card
  if (t >= n4.end + 0.02 && tellK < 1) {
    ctx.save(); ctx.globalAlpha = 1 - tellK;
    ctx.translate(540, 992); ctx.rotate(-0.026); ctx.scale(stampP, stampP);
    rr(-390, -66, 780, 132, 28, C.coralDeep, C.ink, 9, true);
    T("3 RED FLAGS = SCAM!", 0, 0, { size: 60, weight: 700, color: C.cream, align: "center", baseline: "middle", maxWidth: 710 });
    ctx.restore();
    if (stampP > 0.5) T("That's not your boss.", 540, 1094, { size: 40, weight: 700, color: C.ink, align: "center", baseline: "middle", alpha: clamp((t - (n4.end + 0.2)) / 0.25, 0, 1) });
  }
  if (tellK > 0.001) {
    ctx.save(); ctx.globalAlpha = tellK; ctx.translate(0, (1 - tellK) * 90);
    rr(112, 902, 856, 462, 34, "#151226", C.gold, 6, true);
    O.pill(ctx, st, "THE TELL", { x: 540, y: 958, size: 27, color: C.ink, bg: C.gold, border: C.ink, padX: 24, padY: 7, role: "label" });
    T("ONLY SCAMMERS ASK FOR", 540, 1036, { size: 40, weight: 700, color: C.cream, align: "center", baseline: "middle", maxWidth: 780 });
    T("GIFT CARD NUMBERS + A PIN", 540, 1114, { size: 52, weight: 700, color: "#FF927C", align: "center", baseline: "middle", maxWidth: 790 });
    ctx.save(); ctx.strokeStyle = "rgba(255,249,236,0.22)"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(210, 1172); ctx.lineTo(870, 1172); ctx.stroke(); ctx.restore();
    T("No real boss or business asks you", 540, 1226, { size: 32, weight: 600, color: "#E7DFFF", align: "center", baseline: "middle", maxWidth: 720 });
    T("to pay with gift cards.", 540, 1272, { size: 32, weight: 600, color: "#E7DFFF", align: "center", baseline: "middle", maxWidth: 720 });
    ctx.restore();
  }
  ctx.restore();

  // characters in front of the sign (small, bottom corners)
  const nExpr = t < n4.end + 0.1 ? "skeptical" : "determined";
  const nPose = { armL: 16, armR: 150 + Math.sin(t * 2.4) * 4 };
  groundShadow(158, 1524, 86, 0.3);
  withTilt(158, 1520, -0.02, () => drawNora(ctx, { x: 158, y: 1520, s: 0.64, t, expr: nExpr, pose: nPose }));

  const sX = 932 + 26 * smoothstep(n5.start, n5.end, t) + 18 * smoothstep(s3.start, s3.end, t);
  let sMask = 1;
  if (t >= 28.6) sMask = lerp(1, 0.55, clamp((t - 28.6) / 1.0, 0, 1));
  if (t >= 32.9) sMask = lerp(0.55, 0.15, clamp((t - 32.9) / 2.4, 0, 1));
  if (t >= s3.start - 0.1) sMask = lerp(0.15, 0, clamp((t - (s3.start - 0.1)) / 0.45, 0, 1));
  const sExpr = t < n4.end + 0.1 ? (t < 28.6 ? "smooth" : "panic") : (t < s3.start - 0.05 ? "panic" : "busted");
  let sPose;
  if (t < n4.end + 0.1) sPose = { armL: 40, armR: 46 };
  else if (t < s3.start - 0.05) sPose = { armL: 138 + Math.sin(t * 15) * 8, armR: 138 + Math.cos(t * 14) * 8, armLExtend: 12, armRExtend: 12 };
  else sPose = { armL: 88, armR: 88, armLExtend: 8, armRExtend: 8 };
  groundShadow(sX, 1522, 80, 0.3);
  withTilt(sX, 1520, 0.03 + 0.015 * Math.sin(t * 3), () => drawSlick(ctx, { x: sX, y: 1520, s: 0.62, t, expr: sExpr, mask: sMask, pose: sPose }));
}

// ---------------------------------------------------------------------------
// SCENE 4 — THE ONE THING TO DO (43.54 - 59.89)
// ---------------------------------------------------------------------------
function handsetGlyph(cx, cy, col = C.cream) {
  ctx.save(); ctx.translate(cx, cy); ctx.rotate(-0.65); ctx.strokeStyle = col; ctx.lineWidth = 9; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(-14, 4); ctx.quadraticCurveTo(-2, 16, 14, 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-20, -2); ctx.lineTo(-12, 10); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(20, 0); ctx.lineTo(12, 12); ctx.stroke();
  ctx.restore();
}

function renderOneThing(t, sT) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, "#EEF7F1"); g.addColorStop(0.72, "#E1F0EB"); g.addColorStop(1, "#CFE6E0");
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.5; fillCircle(950, 210, 210, "#CBE9E2"); fillCircle(90, 1120, 190, "#FBE2C4"); ctx.restore();
  ctx.fillStyle = "rgba(21,18,38,0.05)";
  for (let yy = 30; yy < H; yy += 40) for (let xx = (Math.floor(yy / 40) % 2 ? 20 : 0); xx < W; xx += 40) { ctx.beginPath(); ctx.arc(xx, yy, 2.6, 0, TAU); ctx.fill(); }
  // wall clock (decor)
  fillCircle(905, 255, 66, C.cream, C.ink, 7);
  ctx.save(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.lineCap = "round";
  ctx.beginPath(); ctx.moveTo(905, 255); ctx.lineTo(905, 220); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(905, 255); ctx.lineTo(932, 266 + Math.sin(t * 2) * 2); ctx.stroke(); ctx.restore();
  fillCircle(905, 255, 6, C.coral, null);

  const n6 = L.n6, n7 = L.n7, n8 = L.n8;

  // top label
  O.pill(ctx, st, "THE ONE THING TO DO", { x: 540, y: 186, size: 38, color: C.cream, bg: C.ink, border: C.teal, padX: 30, padY: 11, role: "label" });

  // STOP octagon
  const stopP = Easing.outBack(clamp((t - (n6.start - 0.15)) / 0.42, 0, 1), 1.7);
  if (t >= n6.start - 0.2) {
    const pulse = 1 + 0.018 * Math.sin(t * 5);
    ctx.save(); ctx.translate(540, 470);
    ctx.scale(stopP * pulse, stopP * pulse); ctx.rotate(-0.03 + 0.012 * Math.sin(t * 2.6));
    ctx.save(); ctx.shadowColor = "rgba(21,18,38,0.32)"; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12;
    octagon(0, 0, 238); ctx.fillStyle = C.coralDeep; ctx.fill(); ctx.restore();
    octagon(0, 0, 238); ctx.strokeStyle = C.ink; ctx.lineWidth = 10; ctx.stroke();
    octagon(0, 0, 210); ctx.strokeStyle = C.cream; ctx.lineWidth = 12; ctx.stroke();
    T("STOP", 0, -4, { size: 156, weight: 700, color: C.cream, align: "center", baseline: "middle" });
    ctx.restore();
    // small freeze ticks around the stop sign during the settle beat
    const beatA = clamp((t - (n6.start + 0.3)) / 0.25, 0, 1) * (1 - smoothstep(n7.start - 0.4, n7.start, t));
    if (beatA > 0.02) {
      ctx.save(); ctx.globalAlpha = beatA * 0.75; ctx.strokeStyle = C.coral; ctx.lineWidth = 8; ctx.lineCap = "round";
      for (let i = 0; i < 8; i++) {
        const a = (i * TAU) / 8 + 0.2;
        const r1 = 268, r2 = 292 + 6 * Math.sin(t * 6 + i);
        ctx.beginPath(); ctx.moveTo(540 + Math.cos(a) * r1, 470 + Math.sin(a) * r1); ctx.lineTo(540 + Math.cos(a) * r2, 470 + Math.sin(a) * r2); ctx.stroke();
      }
      ctx.restore();
    }
    T("Don't reply to that number.", 540, 772, { size: 38, weight: 700, color: C.ink, align: "center", baseline: "middle", maxWidth: 860, alpha: clamp((t - (n6.start + 0.45)) / 0.3, 0, 1) });
  }

  // THEN VERIFY card
  const verP = Easing.outCubic(clamp((t - (n7.start - 0.1)) / 0.45, 0, 1));
  const answered = t >= 53.7;
  if (t >= n7.start - 0.15) {
    ctx.save(); ctx.globalAlpha = clamp(verP * 1.6, 0, 1); ctx.translate(0, (1 - verP) * 120);
    rr(95, 846, 890, 404, 34, C.cream, C.ink, 8, true);
    O.pill(ctx, st, "THEN VERIFY", { x: 540, y: 896, size: 32, color: C.cream, bg: C.teal, border: C.ink, padX: 26, padY: 8, role: "label" });
    st.drawParagraph("Check with your boss using a number or email you ALREADY know.", 140, 962, 446, 50, { size: 38, weight: 700, family: FONT, color: C.ink });
    T("Not the number that texted you.", 140, 1136, { size: 29, weight: 700, color: C.coralDeep, align: "left", baseline: "middle", maxWidth: 446 });
    // mini phone UI
    const px = 650, py = 930, pw = 300, ph = 280;
    rr(px, py, pw, ph, 30, "#241D40", C.ink, 7, true);
    rr(px + 12, py + 12, pw - 24, ph - 24, 20, "#FFF3DE", null);
    // coral header
    ctx.save(); roundRect(ctx, px + 12, py + 12, pw - 24, 56, 18); ctx.clip();
    ctx.fillStyle = C.coral; ctx.fillRect(px + 12, py + 12, pw - 24, 60); ctx.restore();
    T("BOSS", px + pw / 2, py + 41, { size: 30, weight: 700, color: C.cream, align: "center", baseline: "middle" });
    T("saved contact", px + pw / 2, py + 90, { size: 22, weight: 600, color: C.tealDeep, align: "center", baseline: "middle" });
    if (!answered) {
      const ring = 1 + 0.12 * Math.sin(t * 8);
      ctx.save(); ctx.globalAlpha = 0.35 * ring; fillCircle(px + 62, py + 160, 42 + 10 * (t % 1), C.green, null); ctx.restore();
      fillCircle(px + 62, py + 160, 34, C.green, C.ink, 4);
      handsetGlyph(px + 62, py + 160, C.cream);
      T("CALLING...", px + 172, py + 160, { size: 28, weight: 700, color: C.ink, align: "center", baseline: "middle" });
      // sound arcs
      ctx.save(); ctx.strokeStyle = C.teal; ctx.lineWidth = 5; ctx.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        const a = clamp(((t * 1.6 + i * 0.3) % 1), 0, 1);
        ctx.globalAlpha = 1 - a;
        ctx.beginPath(); ctx.arc(px + 62, py + 160, 42 + a * 34, -0.6, 0.6); ctx.stroke();
      }
      ctx.restore();
    } else {
      const pop = Easing.outBack(clamp((t - 53.7) / 0.32, 0, 1), 1.8);
      ctx.save(); ctx.translate(px + pw / 2, py + 168); ctx.scale(pop, pop); ctx.translate(-(px + pw / 2), -(py + 168));
      rr(px + 28, py + 116, pw - 56, 94, 20, "#FFFFFF", C.ink, 4, true);
      T("Not me.", px + pw / 2, py + 146, { size: 30, weight: 700, color: C.coralDeep, align: "center", baseline: "middle" });
      T("Nice catch.", px + pw / 2, py + 182, { size: 30, weight: 700, color: C.ink, align: "center", baseline: "middle" });
      ctx.restore();
      O.pill(ctx, st, "VERIFIED", { x: px + pw / 2, y: py + 242, size: 24, color: C.cream, bg: C.green, border: C.ink, padX: 20, padY: 6, role: "label" });
    }
    ctx.restore();
  }

  // characters at the bottom
  groundShadow(150, 1544, 84, 0.22);
  let nExpr = "determined";
  if (t >= n8.start - 0.05) nExpr = "relieved";
  let nPose;
  if (t < n7.start - 0.1) nPose = { armL: 20, armR: 158 + Math.sin(t * 3) * 4 };
  else if (!answered) nPose = { armL: 18, armR: 150, phone: "R", phoneTilt: 0.1 };
  else if (t < n8.start - 0.05) nPose = { armL: 18, armR: 150, phone: "R", phoneTilt: 0.1 };
  else nPose = { armL: 16, armR: 44, phone: "R", phoneTilt: -0.1 };
  withTilt(150, 1520, 0.02, () => drawNora(ctx, { x: 150, y: 1520, s: 0.64, t, expr: nExpr, pose: nPose }));

  // Slick: smug -> busted -> slinks off right
  const recoil = smoothstep(53.72, 54.25, t);
  const exitK = smoothstep(56.75, 59.7, t);
  const sMask = 1 - clamp((t - 53.72) / 0.5, 0, 1);
  const sExpr = t < 53.72 ? "smooth" : "busted";
  const sX = 930 + 44 * recoil + 230 * exitK;
  if (sX < 1120) {
    groundShadow(Math.min(sX, 1040), 1524, 78, 0.26);
    withTilt(sX, 1520, 0.04 + 0.16 * exitK, () => drawSlick(ctx, { x: sX, y: 1520, s: 0.58, t, expr: sExpr, mask: sMask, pose: { armL: 22 + 30 * recoil, armR: 24 + 30 * recoil } }));
  }
  if (recoil > 0.6 && sX < 1040) {
    ctx.save(); ctx.globalAlpha = clamp((recoil - 0.6) / 0.3, 0, 1);
    T("?!", 846, 1310, { size: 54, weight: 700, color: C.coralDeep, align: "center", baseline: "middle" });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// SCENE 5 — ONE CTA (59.89 - 69.08)
// ---------------------------------------------------------------------------
function renderCTA(t, sT) {
  ctx.fillStyle = "#FBF3E2"; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.55; fillCircle(80, 280, 250, "#FBE0C2"); fillCircle(1000, 1480, 260, "#D6ECE7"); ctx.restore();
  // halftone corners
  ctx.fillStyle = "rgba(21,18,38,0.06)";
  for (let yy = 40; yy < 420; yy += 34) for (let xx = (Math.floor(yy / 34) % 2 ? 17 : 0); xx < W; xx += 34) { if (xx > 720 || yy < 120) { ctx.beginPath(); ctx.arc(xx, yy, 3, 0, TAU); ctx.fill(); } }
  // confetti bits
  const bits = [[120, 650, 0.4, C.teal], [960, 500, 1.1, C.gold], [900, 900, 0.7, C.coral], [140, 990, 0.2, C.violet], [980, 1150, 1.4, C.teal], [90, 420, 0.9, C.gold]];
  bits.forEach(([bx, by, br, bc], i) => {
    ctx.save(); ctx.translate(bx + Math.sin(t * 2 + i) * 8, by + Math.cos(t * 1.7 + i) * 10); ctx.rotate(br + t * 0.4);
    rr(-14, -8, 28, 16, 4, bc, C.ink, 4); ctx.restore();
  });

  // brand lockup
  T("ALMOST GOT ME", 540, 290, { size: 104, weight: 700, color: C.ink, align: "center", baseline: "middle", maxWidth: 950 });
  ctx.save(); ctx.translate(540, 356); ctx.rotate(-0.012); rr(-290, -8, 580, 16, 8, C.coral, null); ctx.restore();
  T("Cartoon explainers about scams & money traps", 540, 408, { size: 33, weight: 600, color: "#3A2E5C", align: "center", baseline: "middle", maxWidth: 920 });

  // one CTA button
  const pop = Easing.outBack(clamp((t - (Sc.s5_cta.start + 0.08)) / 0.45, 0, 1), 1.7);
  const pulse = 1 + 0.022 * Math.sin(t * 4.2);
  ctx.save(); ctx.translate(540, 596); ctx.scale(pop * pulse, pop * pulse); ctx.rotate(-0.01 + Math.sin(t * 2.2) * 0.004);
  rr(-410, -86, 820, 172, 86, C.coral, C.ink, 9, true);
  ctx.save(); ctx.globalAlpha = 0.28; rr(-386, -70, 772, 44, 22, C.cream, null); ctx.restore();
  fillCircle(-330, 0, 42, C.cream, C.ink, 6);
  T("+", -330, -2, { size: 62, weight: 700, color: C.coral, align: "center", baseline: "middle" });
  T("FOLLOW ALMOST GOT ME", 48, -2, { size: 54, weight: 700, color: C.cream, align: "center", baseline: "middle", maxWidth: 590 });
  ctx.restore();

  // slogan
  const slA = clamp((t - (Sc.s5_cta.start + 0.95)) / 0.35, 0, 1);
  if (slA > 0.01) {
    ctx.save(); ctx.globalAlpha = slA; ctx.translate(540, 780); ctx.rotate(-0.012);
    rr(-330, -34, 660, 68, 14, "rgba(245,185,66,0.65)", null);
    ctx.restore();
    T("Spot the trap. Don't get got.", 540, 782, { size: 46, weight: 700, color: C.ink, align: "center", baseline: "middle", alpha: slA, maxWidth: 680 });
  }

  // fallen mask near Slick
  ctx.save(); ctx.translate(952, 1448); ctx.rotate(0.55);
  ctx.beginPath(); ctx.ellipse(0, 0, 52, 64, 0, 0, TAU); ctx.fillStyle = C.mask; ctx.fill(); ctx.strokeStyle = C.ink; ctx.lineWidth = 6; ctx.stroke();
  ctx.strokeStyle = C.ink; ctx.lineWidth = 5; ctx.lineCap = "round";
  for (const s of [-1, 1]) { ctx.beginPath(); ctx.arc(s * 20, -10, 11, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 8, 26, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke(); ctx.restore();

  // cast
  groundShadow(300, 1464, 130, 0.2);
  withTilt(300, 1460, 0.015 + 0.01 * Math.sin(t * 2.2), () => drawNora(ctx, { x: 300, y: 1460, s: 0.95, t, expr: "relieved", pose: { armL: 18, armR: 148 + Math.sin(t * 5) * 8 } }));
  groundShadow(850, 1466, 115, 0.2);
  withTilt(850, 1460, 0.07 + 0.015 * Math.sin(t * 1.8), () => drawSlick(ctx, { x: 850, y: 1460, s: 0.8, t, expr: "busted", mask: 0, pose: { armL: 14, armR: 12 } }));

  // source credit (below the caption bar)
  const crA = clamp((t - (Sc.s5_cta.start + 1.6)) / 0.4, 0, 1);
  if (crA > 0.01) {
    ctx.save(); ctx.globalAlpha = crA;
    T("Source: U.S. FTC Consumer Advice —", 540, 1728, { size: 23, weight: 600, color: "#5A4E7E", align: "center", baseline: "middle", maxWidth: 960 });
    T("'No, that's not your boss asking you to buy gift cards' (Jan 2026) · consumer.ftc.gov", 540, 1762, { size: 22, weight: 600, color: "#5A4E7E", align: "center", baseline: "middle", maxWidth: 990 });
    T("Educational only. Not financial or investment advice.", 540, 1798, { size: 21, weight: 600, color: "#7A6E9E", align: "center", baseline: "middle" });
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// MAIN RENDER LOOP
// ---------------------------------------------------------------------------
st.start((t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const sc = sceneAt(t);
  const sT = t - sc.start;
  if (sc.id === "s1_hook") renderHook(t, sT);
  else if (sc.id === "s2_chase") renderChase(t, sT);
  else if (sc.id === "s3_warning") renderWarning(t, sT);
  else if (sc.id === "s4_one_thing") renderOneThing(t, sT);
  else renderCTA(t, sT);

  // soft scene-entry fade
  let fadeCol = null, fadeA = 0;
  if (sc.id === "s2_chase") { fadeCol = "#FBF3E2"; fadeA = 0.8 * (1 - clamp(sT / 0.22, 0, 1)); }
  else if (sc.id === "s3_warning") { fadeCol = "#14121F"; fadeA = 0.85 * (1 - clamp(sT / 0.3, 0, 1)); }
  else if (sc.id === "s4_one_thing") { fadeCol = "#EEF7F1"; fadeA = 0.85 * (1 - clamp(sT / 0.25, 0, 1)); }
  else if (sc.id === "s5_cta") { fadeCol = "#FBF3E2"; fadeA = 0.8 * (1 - clamp(sT / 0.25, 0, 1)); }
  if (fadeA > 0.005) { ctx.save(); ctx.globalAlpha = fadeA; ctx.fillStyle = fadeCol; ctx.fillRect(0, 0, W, H); ctx.restore(); }

  if (sc.id !== "s5_cta") brandTag();

  const cue = currentCue(t);
  if (cue) O.captionBar(ctx, st, { P, W, H, cue, t });
});

window.EXPLAINER_META = { id: spec.productionId, title: spec.title, duration: timing.duration };
