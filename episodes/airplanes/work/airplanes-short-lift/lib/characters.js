// characters.js — original Tiny Encounters cast rigs (Canvas 2D, deterministic).
// Local coordinate contract: origin = ground anchor (soles at y = 0), character extends upward (negative y).
// All four rigs share one API so any scene, thumbnail or test sheet can pose them uniformly.
import { TAU, clamp, lerp, Easing, withAlpha, blinkAt, circle, ellipse, roundRect } from "./tiny.js";

const INK = "#1B2A4A";

// ---------------------------------------------------------------------------
// Shared face parts
// ---------------------------------------------------------------------------
function glossyEye(ctx, x, y, rx, ry, blink, lookX = 0, lookY = 0, iris = "#1E1440") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(1, Math.max(0.06, blink));
  const g = ctx.createRadialGradient(-rx * 0.25, -ry * 0.35, rx * 0.1, 0, 0, rx * 1.3);
  g.addColorStop(0, "#4A3A7A");
  g.addColorStop(0.55, iris);
  g.addColorStop(1, "#0B0720");
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.ellipse(0, 0, rx, ry, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.96)";
  ctx.beginPath();
  ctx.ellipse(-rx * 0.3 + lookX * 0.2, -ry * 0.34 + lookY * 0.2, rx * 0.32, ry * 0.28, -0.5, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(rx * 0.32, ry * 0.34, rx * 0.15, 0, TAU);
  ctx.fill();
  ctx.restore();
}

function happyArcEye(ctx, x, y, w, color = INK) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = w;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.arc(x, y + w * 0.6, w * 2.4, Math.PI * 1.15, Math.PI * 1.85);
  ctx.stroke();
  ctx.restore();
}

function cheek(ctx, x, y, r, color = "rgba(255,110,145,0.5)") {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, r, r * 0.68, 0, 0, TAU);
  ctx.fill();
}

function brows(ctx, x1, x2, y, expr, color = INK) {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  const tilt = { curious: 0.22, thinking: 0.3, worried: -0.32, amazed: 0.12, excited: 0.12, explaining: 0.08, proud: 0.1 }[expr] || 0;
  const raise = { curious: 6, thinking: 5, amazed: 12, excited: 8, worried: 6, proud: 6 }[expr] || 0;
  // left brow (viewer left): rotate by tilt
  for (const side of [-1, 1]) {
    const bx = side < 0 ? x1 : x2;
    const dir = side < 0 ? -1 : 1;
    const t2 = side < 0 ? tilt : (expr === "curious" ? tilt : tilt);
    ctx.save();
    ctx.translate(bx, y - raise);
    ctx.rotate(dir * t2);
    ctx.beginPath();
    ctx.moveTo(-17, 0);
    ctx.quadraticCurveTo(0, -6, 17, 0);
    ctx.stroke();
    ctx.restore();
  }
  ctx.restore();
}

function openMouth(ctx, x, y, w, d, talk, smile = true) {
  // d = max depth; talk 0..1 opens the mouth
  const open = clamp(talk);
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = "#4A1530";
  ctx.beginPath();
  if (open < 0.08) {
    ctx.strokeStyle = "#4A1530";
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(-w / 2, 0);
    ctx.quadraticCurveTo(0, smile ? w * 0.34 : -w * 0.1, w / 2, 0);
    ctx.stroke();
  } else {
    const dd = d * (0.35 + 0.65 * open);
    ctx.moveTo(-w / 2, 0);
    ctx.quadraticCurveTo(0, w * 0.08, w / 2, 0);
    ctx.quadraticCurveTo(w * 0.34, dd, 0, dd);
    ctx.quadraticCurveTo(-w * 0.34, dd, -w / 2, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "#FF7A93";
    ctx.beginPath();
    ctx.ellipse(0, dd * 0.76, w * 0.22, dd * 0.24, 0, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

function armLimb(ctx, sx, sy, dir, deg, len, color, handColor, handR = 14, wave = 0, t = 0) {
  // deg: 0 = hanging straight down, 90 = straight out sideways, 170 = up
  const a = ((deg + (wave ? Math.sin(t * 11) * 14 * wave : 0)) * Math.PI) / 180;
  const ex = sx + dir * Math.sin(a) * len;
  const ey = sy + Math.cos(a) * len;
  const mx = sx + dir * Math.sin(a) * len * 0.55 + dir * 6;
  const my = sy + Math.cos(a) * len * 0.55;
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 19;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(sx, sy);
  ctx.quadraticCurveTo(mx, my, ex, ey);
  ctx.stroke();
  ctx.fillStyle = handColor;
  ctx.beginPath();
  ctx.arc(ex, ey, handR, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.beginPath();
  ctx.arc(ex - 4, ey - 5, handR * 0.32, 0, TAU);
  ctx.fill();
  ctx.restore();
  return [ex, ey];
}

// ---------------------------------------------------------------------------
// MILO — young red fox explorer. Height ~ 372. Silhouette: tall ears + bushy tail + scarf.
// ---------------------------------------------------------------------------
function drawMilo(ctx, st) {
  const { t, expr, talk, pose, walk, blink } = st;
  const step = walk != null ? Math.sin(walk) : 0;
  const bob = walk != null ? Math.abs(Math.sin(walk)) * -6 : Math.sin(t * 2.1) * 2;
  const baseArm = 10;
  const armL = pose.armL != null ? pose.armL : baseArm;
  const armR = pose.armR != null ? pose.armR : baseArm;
  const waveL = pose.waveL || 0;
  const waveR = pose.waveR || 0;

  ctx.save();
  ctx.translate(0, bob);

  // --- tail (behind)
  ctx.save();
  const wag = Math.sin(t * 4.2) * 0.16 + (expr === "excited" ? 0.12 : 0);
  ctx.translate(30, -92);
  ctx.rotate(-0.45 + wag);
  const tg = ctx.createLinearGradient(0, 0, 150, -70);
  tg.addColorStop(0, "#F28C28");
  tg.addColorStop(0.72, "#FF9F43");
  tg.addColorStop(0.73, "#FFF3DC");
  tg.addColorStop(1, "#FFE8C2");
  ctx.fillStyle = tg;
  ctx.beginPath();
  ctx.moveTo(-12, -14);
  ctx.bezierCurveTo(40, -50, 96, -76, 148, -66);
  ctx.bezierCurveTo(168, -40, 142, 4, 96, 14);
  ctx.bezierCurveTo(60, 24, 14, 26, -14, 16);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // --- legs
  for (const [lx, ph] of [[-28, 1], [26, -1]]) {
    const off = walk != null ? step * ph * 10 : 0;
    ctx.save();
    ctx.translate(lx + off, -86);
    ctx.strokeStyle = "#E07A1C";
    ctx.lineWidth = 22;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(0, 64);
    ctx.stroke();
    // shoe
    ctx.fillStyle = "#5B3A29";
    ctx.beginPath();
    ctx.ellipse(flipSign(lx) * 6, 74, 24, 14, 0, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.22)";
    ctx.beginPath();
    ctx.ellipse(flipSign(lx) * 8, 70, 8, 4, -0.2, 0, TAU);
    ctx.fill();
    ctx.restore();
  }

  // --- body
  const bg = ctx.createLinearGradient(0, -190, 0, -40);
  bg.addColorStop(0, "#FFA64D");
  bg.addColorStop(1, "#F07E1E");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, -112, 56, 68, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.5)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // cream belly
  ctx.fillStyle = "#FFF1D6";
  ctx.beginPath();
  ctx.ellipse(0, -102, 34, 46, 0, 0, TAU);
  ctx.fill();

  // --- scarf band + tail
  ctx.fillStyle = "#E63946";
  ctx.beginPath();
  ctx.ellipse(0, -176, 50, 15, 0, 0, TAU);
  ctx.fill();
  ctx.save();
  const flap = Math.sin(t * 6) * 0.18 + (walk != null ? 0.25 : 0);
  ctx.translate(34, -172);
  ctx.rotate(0.5 + flap);
  ctx.fillStyle = "#E63946";
  ctx.beginPath();
  ctx.moveTo(0, -10);
  ctx.quadraticCurveTo(40, -14, 74, 6);
  ctx.lineTo(66, 26);
  ctx.quadraticCurveTo(32, 10, 0, 12);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FFB3BA";
  ctx.beginPath();
  ctx.moveTo(60, 2);
  ctx.lineTo(74, 6);
  ctx.lineTo(66, 26);
  ctx.lineTo(52, 20);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- arms
  armLimb(ctx, -48, -150, -1, armL, 50, "#F07E1E", "#FFF1D6", 14, waveL, t);
  armLimb(ctx, 48, -150, 1, armR, 50, "#F07E1E", "#FFF1D6", 14, waveR, t);

  // --- ears (behind head)
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 60, -288);
    const perk = expr === "excited" || expr === "amazed" ? -0.08 : expr === "worried" ? 0.28 : 0;
    ctx.rotate(side * (-0.12 + perk));
    ctx.fillStyle = "#F28C28";
    ctx.beginPath();
    ctx.moveTo(-32, 22);
    ctx.quadraticCurveTo(-24, -58, 8, -84);
    ctx.quadraticCurveTo(38, -52, 34, 20);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(27,42,74,0.5)";
    ctx.lineWidth = 4;
    ctx.stroke();
    // dark tip
    ctx.fillStyle = "#3B2A2A";
    ctx.beginPath();
    ctx.moveTo(-12, -48);
    ctx.quadraticCurveTo(-4, -74, 8, -84);
    ctx.quadraticCurveTo(24, -66, 26, -44);
    ctx.quadraticCurveTo(8, -38, -12, -48);
    ctx.closePath();
    ctx.fill();
    // inner ear
    ctx.fillStyle = "#FFB3A7";
    ctx.beginPath();
    ctx.moveTo(-14, 12);
    ctx.quadraticCurveTo(-10, -34, 6, -52);
    ctx.quadraticCurveTo(22, -30, 20, 10);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  // --- head
  const hg = ctx.createRadialGradient(-30, -285, 20, 0, -232, 150);
  hg.addColorStop(0, "#FFB05C");
  hg.addColorStop(0.6, "#F58C2C");
  hg.addColorStop(1, "#E0741A");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.moveTo(0, -318);
  ctx.bezierCurveTo(56, -318, 74, -292, 96, -242);
  ctx.bezierCurveTo(112, -206, 86, -160, 0, -152);
  ctx.bezierCurveTo(-86, -160, -112, -206, -96, -242);
  ctx.bezierCurveTo(-74, -292, -56, -318, 0, -318);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // cream lower face / cheek fluff
  ctx.fillStyle = "#FFF1D6";
  ctx.beginPath();
  ctx.moveTo(-86, -206);
  ctx.quadraticCurveTo(-96, -168, 0, -160);
  ctx.quadraticCurveTo(96, -168, 86, -206);
  ctx.quadraticCurveTo(66, -190, 44, -202);
  ctx.quadraticCurveTo(22, -178, 0, -190);
  ctx.quadraticCurveTo(-22, -178, -44, -202);
  ctx.quadraticCurveTo(-66, -190, -86, -206);
  ctx.closePath();
  ctx.fill();

  // eyes
  const eyeY = -244;
  if (expr === "excited" || expr === "proud") {
    // sparkly open eyes + brows
    glossyEye(ctx, -38, eyeY, 22, 26, blink, pose.lookX || 0, pose.lookY || 0);
    glossyEye(ctx, 38, eyeY, 22, 26, blink, pose.lookX || 0, pose.lookY || 0);
  } else if (expr === "thinking") {
    glossyEye(ctx, -38, eyeY - 2, 21, 25, blink, 5, -5);
    glossyEye(ctx, 38, eyeY - 2, 21, 25, blink, 5, -5);
  } else if (expr === "worried") {
    glossyEye(ctx, -38, eyeY + 2, 20, 23, blink);
    glossyEye(ctx, 38, eyeY + 2, 20, 23, blink);
  } else {
    glossyEye(ctx, -38, eyeY, 22, 26, blink);
    glossyEye(ctx, 38, eyeY, 22, 26, blink);
  }
  brows(ctx, -40, 40, -282, expr);
  cheek(ctx, -72, -212, 18);
  cheek(ctx, 72, -212, 18);

  // nose
  ctx.fillStyle = "#2B1B2F";
  ctx.beginPath();
  ctx.ellipse(0, -214, 13, 9, 0, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.ellipse(-4, -217, 4, 2.4, -0.3, 0, TAU);
  ctx.fill();
  // mouth
  if (expr === "amazed") openMouth(ctx, 0, -196, 30, 30, Math.max(0.75, talk), false);
  else if (expr === "worried") openMouth(ctx, 0, -196, 26, 14, Math.max(0.1, talk), false);
  else openMouth(ctx, 0, -194, 38, 28, talk, true);

  // --- aviator goggles on forehead
  ctx.save();
  ctx.strokeStyle = "#1F9E9A";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-92, -286);
  ctx.quadraticCurveTo(-40, -306, 0, -306);
  ctx.quadraticCurveTo(40, -306, 92, -286);
  ctx.stroke();
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#1F9E9A";
    ctx.beginPath();
    ctx.arc(side * 34, -312, 25, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "#BDF4FF";
    ctx.beginPath();
    ctx.arc(side * 34, -312, 17, 0, TAU);
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.ellipse(side * 34 - 6, -318, 6, 4, -0.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

function flipSign(x) {
  return x < 0 ? -1 : 1;
}

// ---------------------------------------------------------------------------
// TILLY — tortoise scientist. Height ~ 275 (with sprout). Silhouette: dome shell + round glasses + sprout.
// ---------------------------------------------------------------------------
function drawTilly(ctx, st) {
  const { t, expr, talk, pose, walk, blink } = st;
  const step = walk != null ? Math.sin(walk) : 0;
  const bob = walk != null ? Math.abs(Math.sin(walk)) * -4 : Math.sin(t * 1.8 + 1) * 1.5;
  const armL = pose.armL != null ? pose.armL : 24;
  const armR = pose.armR != null ? pose.armR : 18;
  const waveL = pose.waveL || 0;
  const waveR = pose.waveR || 0;

  ctx.save();
  ctx.translate(0, bob);

  // legs (front stubby)
  for (const [lx, ph] of [[-52, 1], [46, -1]]) {
    const off = walk != null ? step * ph * 8 : 0;
    ctx.fillStyle = "#5FA83E";
    roundRect(ctx, lx - 20 + off, -46, 40, 44, 14);
    ctx.fill();
    ctx.strokeStyle = "rgba(27,42,74,0.45)";
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = "#7FCB55";
    ctx.beginPath();
    ctx.ellipse(lx + off + 4, -6, 24, 12, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(27,42,74,0.45)";
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.moveTo(lx + off - 4, -2);
    ctx.lineTo(lx + off - 4, 4);
    ctx.moveTo(lx + off + 8, -2);
    ctx.lineTo(lx + off + 8, 4);
    ctx.stroke();
  }

  // shell dome
  const sg = ctx.createRadialGradient(-40, -150, 20, 0, -95, 180);
  sg.addColorStop(0, "#E0A85A");
  sg.addColorStop(0.55, "#C1853C");
  sg.addColorStop(1, "#8A5522");
  ctx.fillStyle = sg;
  ctx.beginPath();
  ctx.moveTo(-124, -30);
  ctx.bezierCurveTo(-132, -150, -66, -196, 0, -196);
  ctx.bezierCurveTo(66, -196, 132, -150, 124, -30);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // shell scutes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-124, -30);
  ctx.bezierCurveTo(-132, -150, -66, -196, 0, -196);
  ctx.bezierCurveTo(66, -196, 132, -150, 124, -30);
  ctx.closePath();
  ctx.clip();
  ctx.strokeStyle = "rgba(112,66,22,0.55)";
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  for (const [hx, hy, hr] of [[-58, -110, 34], [0, -140, 36], [58, -108, 34], [-22, -66, 32], [38, -62, 30], [-96, -60, 26]]) {
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6 + Math.PI / 6;
      const px = hx + Math.cos(a) * hr;
      const py = hy + Math.sin(a) * hr * 0.82;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.stroke();
    ctx.fillStyle = "rgba(255,214,140,0.16)";
    ctx.fill();
  }
  ctx.restore();
  // shell rim
  ctx.fillStyle = "#F0CE8E";
  roundRect(ctx, -128, -42, 256, 30, 15);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // satchel strap
  ctx.save();
  ctx.strokeStyle = "#E0A526";
  ctx.lineWidth = 13;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-78, -180);
  ctx.quadraticCurveTo(0, -92, 84, -58);
  ctx.stroke();
  ctx.fillStyle = "#E0A526";
  roundRect(ctx, 66, -74, 56, 46, 10);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.5)";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#B57A12";
  roundRect(ctx, 66, -58, 56, 10, 3);
  ctx.fill();
  // tiny wrench in pouch
  ctx.strokeStyle = "#8A97A8";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(84, -72);
  ctx.lineTo(84, -104);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(84, -110, 11, 0.5, Math.PI * 2 - 0.5);
  ctx.stroke();
  ctx.restore();

  // arms (from shell front sides)
  armLimb(ctx, -96, -92, -1, armL, 46, "#5FA83E", "#8ED762", 14, waveL, t);
  armLimb(ctx, 96, -86, 1, armR, 46, "#5FA83E", "#8ED762", 14, waveR, t);

  // head (front-right of shell)
  ctx.save();
  ctx.translate(34, -196);
  const tilt = expr === "curious" ? -0.1 : expr === "thinking" ? 0.1 : Math.sin(t * 1.4) * 0.02;
  ctx.rotate(tilt);
  // neck
  ctx.fillStyle = "#6BB546";
  ctx.beginPath();
  ctx.moveTo(-26, 56);
  ctx.quadraticCurveTo(-22, 18, -8, 6);
  ctx.lineTo(22, 12);
  ctx.quadraticCurveTo(26, 40, 22, 62);
  ctx.closePath();
  ctx.fill();
  // head
  const hg = ctx.createRadialGradient(-16, -18, 6, 0, 0, 70);
  hg.addColorStop(0, "#A6E575");
  hg.addColorStop(0.6, "#7FCB55");
  hg.addColorStop(1, "#5FA83E");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 52, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.5)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // sprout
  ctx.save();
  ctx.translate(0, -50);
  ctx.rotate(Math.sin(t * 2.4) * 0.08 + (expr === "excited" ? 0.1 : 0));
  ctx.strokeStyle = "#3E8E4F";
  ctx.lineWidth = 6;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(2, -16, 8, -24);
  ctx.stroke();
  for (const s of [-1, 1]) {
    ctx.fillStyle = s < 0 ? "#8ED762" : "#6BB546";
    ctx.beginPath();
    ctx.ellipse(8 + s * 16, -28, 17, 9, s * 0.5, 0, TAU);
    ctx.fill();
  }
  ctx.restore();

  // glasses + eyes
  const eOpen = expr === "excited" || expr === "proud" ? 1 : 1;
  for (const side of [-1, 1]) {
    const gx = side * 24;
    // lens
    ctx.fillStyle = "rgba(210,245,255,0.55)";
    ctx.beginPath();
    ctx.arc(gx, -4, 21, 0, TAU);
    ctx.fill();
    // eye behind lens
    if (expr === "excited" || expr === "proud") {
      happyArcEye(ctx, gx, -4, 4.5, INK);
    } else {
      glossyEye(ctx, gx + (pose.lookX || 0) * 3, -4 + (expr === "thinking" ? -4 : 0), 11, 14, blink);
    }
  }
  // frames
  ctx.strokeStyle = "#B23A48";
  ctx.lineWidth = 5.5;
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.arc(side * 24, -4, 22, 0, TAU);
    ctx.stroke();
  }
  ctx.beginPath();
  ctx.moveTo(-2, -4);
  ctx.lineTo(2, -4);
  ctx.stroke();
  // glints
  ctx.fillStyle = "rgba(255,255,255,0.7)";
  for (const side of [-1, 1]) {
    ctx.beginPath();
    ctx.ellipse(side * 24 - 8, -13, 6, 3.5, -0.5, 0, TAU);
    ctx.fill();
  }
  brows(ctx, -24, 24, -32, expr);
  cheek(ctx, -38, 20, 12);
  cheek(ctx, 38, 20, 12);
  // mouth
  openMouth(ctx, 2, 24, 26, 18, talk, true);
  ctx.restore();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// ZUZU — hovering helper robot. Height ~ 190 (body center at -172). Silhouette: round orb + visor + propeller.
// ---------------------------------------------------------------------------
function drawZuzu(ctx, st) {
  const { t, expr, talk, pose } = st;
  const hover = Math.sin(t * 3.1) * 9;
  const tilt = clamp((pose.lean || 0) + Math.sin(t * 1.7) * 0.04, -0.4, 0.4);
  const cy = -176 + hover;

  // hover glow
  ctx.save();
  const glow = ctx.createRadialGradient(0, -34, 0, 0, -34, 86);
  glow.addColorStop(0, "rgba(46,196,182,0.35)");
  glow.addColorStop(1, "rgba(46,196,182,0)");
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.ellipse(0, -20, 86, 30, 0, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.save();
  ctx.translate(0, cy);
  ctx.rotate(tilt + Math.sin(t * 2.2) * 0.03);

  // side arms (stubby)
  const armL = pose.armL != null ? pose.armL : 25;
  const armR = pose.armR != null ? pose.armR : 25;
  for (const [dir, deg] of [[-1, armL], [1, armR]]) {
    const a = (deg * Math.PI) / 180;
    const sx = dir * 52;
    const sy = 12;
    const ex = sx + dir * Math.sin(a) * 38;
    const ey = sy + Math.cos(a) * 38;
    ctx.strokeStyle = "#2EC4B6";
    ctx.lineWidth = 13;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(sx, sy);
    ctx.lineTo(ex, ey);
    ctx.stroke();
    ctx.fillStyle = "#FFF6E5";
    ctx.beginPath();
    ctx.arc(ex, ey, 11, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }

  // top propeller
  ctx.save();
  ctx.translate(0, -64);
  ctx.strokeStyle = "#8A97A8";
  ctx.lineWidth = 7;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 4);
  ctx.lineTo(0, -18);
  ctx.stroke();
  const spin = t * 26;
  ctx.translate(0, -20);
  ctx.rotate(spin);
  const pg = ctx.createLinearGradient(-42, 0, 42, 0);
  pg.addColorStop(0, "#FFD166");
  pg.addColorStop(0.5, "#FF8C42");
  pg.addColorStop(1, "#FFD166");
  ctx.fillStyle = pg;
  for (let i = 0; i < 2; i++) {
    ctx.beginPath();
    ctx.ellipse(0, 0, 44, 9, i * Math.PI, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = "rgba(255,255,255,0.55)";
  ctx.beginPath();
  ctx.arc(0, 0, 26, 0, TAU);
  ctx.fill();
  ctx.restore();
  // blinking beacon
  ctx.fillStyle = Math.sin(t * 5) > 0.2 ? "#FF5E6E" : "#7A2A35";
  ctx.beginPath();
  ctx.arc(0, -58, 5.5, 0, TAU);
  ctx.fill();

  // body orb
  const bg = ctx.createRadialGradient(-20, -24, 8, 0, 0, 74);
  bg.addColorStop(0, "#FFFFFF");
  bg.addColorStop(0.55, "#F4EEDC");
  bg.addColorStop(1, "#D8CDB2");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 58, 62, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 5;
  ctx.stroke();
  // teal belly band
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(0, 0, 56, 60, 0, 0, TAU);
  ctx.clip();
  ctx.fillStyle = "#2EC4B6";
  ctx.fillRect(-70, 30, 140, 40);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(-70, 30, 140, 6);
  ctx.restore();
  // side bolts
  for (const side of [-1, 1]) {
    ctx.fillStyle = "#8A97A8";
    ctx.beginPath();
    ctx.arc(side * 56, 6, 9, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = INK;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // visor
  const vx = 0, vy = -8, vw = 88, vh = 62;
  ctx.save();
  const vg = ctx.createLinearGradient(0, vy - vh / 2, 0, vy + vh / 2);
  vg.addColorStop(0, "#101B3A");
  vg.addColorStop(1, "#1B2B55");
  ctx.fillStyle = vg;
  roundRect(ctx, vx - vw / 2, vy - vh / 2, vw, vh, 26);
  ctx.fill();
  ctx.strokeStyle = "#2EC4B6";
  ctx.lineWidth = 4;
  ctx.stroke();
  // LED eyes
  ctx.save();
  ctx.shadowColor = "#5FF5E3";
  ctx.shadowBlur = 12;
  ctx.fillStyle = "#5FF5E3";
  ctx.strokeStyle = "#5FF5E3";
  if (expr === "happy" || expr === "excited" || expr === "proud") {
    for (const side of [-1, 1]) {
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.arc(side * 20, vy + 2, 11, Math.PI * 1.12, Math.PI * 1.88);
      ctx.stroke();
    }
  } else if (expr === "thinking") {
    ctx.beginPath();
    ctx.ellipse(-20, vy - 8, 9, 11, 0, 0, TAU);
    ctx.fill();
    ctx.fillRect(-2, vy - 12, 26, 7);
  } else if (expr === "amazed") {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 22, vy - 4, 14, 16, 0, 0, TAU);
      ctx.fill();
    }
  } else {
    for (const side of [-1, 1]) {
      ctx.beginPath();
      ctx.ellipse(side * 21, vy - 4, 10, 13, 0, 0, TAU);
      ctx.fill();
    }
  }
  // LED mouth
  if (talk > 0.12) {
    const mh = 4 + 12 * clamp(talk);
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.ellipse(0, vy + 16, 12, mh * 0.5, 0, 0, Math.PI);
    ctx.stroke();
  } else {
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.arc(0, vy + 12, 8, Math.PI * 0.15, Math.PI * 0.85);
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();

  // thruster nub
  ctx.fillStyle = "#8A97A8";
  roundRect(ctx, -16, 58, 32, 14, 7);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// CAPTAIN GALE — old albatross sky pilot. Height ~ 380. Silhouette: huge wings + long beak + captain's cap.
// ---------------------------------------------------------------------------
function drawGale(ctx, st) {
  const { t, expr, talk, pose, blink, flying } = st;
  const bob = flying ? Math.sin(t * 2.2) * 10 : Math.sin(t * 1.6) * 2;
  const wingSpread = pose.wingSpread != null ? pose.wingSpread : flying ? 1 : 0;
  const flap = Math.sin(t * (flying ? 4.6 : 2.2)) * (flying ? 0.34 : 0.05);
  const armL = pose.armL != null ? pose.armL : 0;
  const armR = pose.armR != null ? pose.armR : 0;
  const waveR = pose.waveR || 0;

  ctx.save();
  ctx.translate(0, bob);

  // webbed feet (only when standing; tucked when flying)
  if (!flying) {
    for (const [fx, dir] of [[-22, -1], [22, 1]]) {
      ctx.strokeStyle = "#E8963A";
      ctx.lineWidth = 14;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(fx, -62);
      ctx.lineTo(fx, -14);
      ctx.stroke();
      ctx.fillStyle = "#F2A548";
      ctx.beginPath();
      ctx.ellipse(fx + dir * 12, -6, 30, 11, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "rgba(27,42,74,0.5)";
      ctx.lineWidth = 3.5;
      ctx.stroke();
    }
  }

  // wings (behind body)
  const ws = Easing.outCubic(clamp(wingSpread));
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 54, -176);
    if (ws < 0.5) {
      // folded wing hugging the flank
      ctx.rotate(side * 0.24 + Math.sin(t * 1.8 + side) * 0.02);
      const fg = ctx.createLinearGradient(0, -20, 0, 170);
      fg.addColorStop(0, "#52627F");
      fg.addColorStop(1, "#2B364A");
      ctx.fillStyle = fg;
      ctx.beginPath();
      ctx.moveTo(side * -18, -16);
      ctx.bezierCurveTo(side * -46, 34, side * -38, 112, side * -10, 170);
      ctx.bezierCurveTo(side * 14, 132, side * 36, 60, side * 28, -6);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(15,22,40,0.6)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.2)";
      ctx.lineWidth = 4;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(side * -12, 16);
      ctx.quadraticCurveTo(side * -18, 74, side * -8, 132);
      ctx.stroke();
    } else {
      // spread wing extending outward from the shoulder
      ctx.scale(side, 1);
      const wl = lerp(150, 292, ws);
      ctx.rotate(-0.08 - flap);
      const wg = ctx.createLinearGradient(0, 0, wl, 0);
      wg.addColorStop(0, "#4E5D78");
      wg.addColorStop(0.55, "#3C4A63");
      wg.addColorStop(1, "#2B364A");
      ctx.fillStyle = wg;
      ctx.beginPath();
      ctx.moveTo(0, -18);
      ctx.bezierCurveTo(wl * 0.3, -46, wl * 0.7, -42, wl, -8);
      ctx.bezierCurveTo(wl * 0.86, 16, wl * 0.52, 30, wl * 0.24, 26);
      ctx.bezierCurveTo(wl * 0.1, 24, 0, 20, 0, 20);
      ctx.closePath();
      ctx.fill();
      ctx.strokeStyle = "rgba(15,22,40,0.6)";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(6, -14);
      ctx.bezierCurveTo(wl * 0.3, -38, wl * 0.7, -36, wl - 6, -8);
      ctx.stroke();
      ctx.strokeStyle = "rgba(255,255,255,0.16)";
      ctx.lineWidth = 3;
      for (let i = 1; i <= 3; i++) {
        ctx.beginPath();
        ctx.moveTo(wl * 0.24 * i, -14);
        ctx.quadraticCurveTo(wl * 0.26 * i + 10, 6, wl * 0.22 * i, 22);
        ctx.stroke();
      }
    }
    ctx.restore();
  }

  // body
  const bg = ctx.createRadialGradient(-20, -170, 12, 0, -135, 110);
  bg.addColorStop(0, "#FFFFFF");
  bg.addColorStop(0.7, "#F2F5F8");
  bg.addColorStop(1, "#C9D5E2");
  ctx.fillStyle = bg;
  ctx.beginPath();
  ctx.ellipse(0, -130, 68, 90, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4.5;
  ctx.stroke();
  // grey back patch
  ctx.fillStyle = "rgba(120,138,166,0.35)";
  ctx.beginPath();
  ctx.ellipse(-34, -120, 34, 62, 0.25, 0, TAU);
  ctx.fill();

  // compass pendant
  ctx.strokeStyle = "#8A5A1E";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-28, -186);
  ctx.quadraticCurveTo(0, -150, 28, -186);
  ctx.stroke();
  ctx.fillStyle = "#E8B230";
  ctx.beginPath();
  ctx.arc(0, -122, 17, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.fillStyle = "#FFF6E5";
  ctx.beginPath();
  ctx.arc(0, -122, 11, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#E63946";
  ctx.beginPath();
  ctx.moveTo(0, -132);
  ctx.lineTo(4, -122);
  ctx.lineTo(0, -112);
  ctx.lineTo(-4, -122);
  ctx.closePath();
  ctx.fill();

  // folded wing arms / hand gestures (used when standing)
  if (wingSpread < 0.4) {
    armLimb(ctx, -60, -160, -1, 10 + armL, 46, "#CBD6E3", "#FFFFFF", 15, 0, t);
    armLimb(ctx, 60, -160, 1, 10 + armR, 46, "#CBD6E3", "#FFFFFF", 15, waveR, t);
  }

  // head + neck
  ctx.save();
  ctx.translate(0, 0);
  const headTilt = expr === "curious" ? -0.1 : Math.sin(t * 1.3) * 0.02;
  ctx.translate(10, -282);
  ctx.rotate(headTilt);
  // neck
  ctx.fillStyle = "#FFFFFF";
  ctx.beginPath();
  ctx.moveTo(-30, 92);
  ctx.quadraticCurveTo(-26, 34, -34, 6);
  ctx.lineTo(34, 4);
  ctx.quadraticCurveTo(30, 44, 30, 96);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.35)";
  ctx.lineWidth = 4;
  ctx.stroke();
  // head
  const hg = ctx.createRadialGradient(-14, -18, 8, 0, 0, 62);
  hg.addColorStop(0, "#FFFFFF");
  hg.addColorStop(1, "#E3EBF3");
  ctx.fillStyle = hg;
  ctx.beginPath();
  ctx.ellipse(0, 0, 52, 48, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 4.5;
  ctx.stroke();

  // beak (long, hooked tip)
  const openBeak = talk > 0.15 ? 0.55 + 0.45 * talk : 0;
  ctx.save();
  ctx.translate(40, 6);
  // lower beak
  ctx.save();
  ctx.rotate(openBeak * 0.3);
  ctx.fillStyle = "#E8963A";
  ctx.beginPath();
  ctx.moveTo(-6, 6);
  ctx.quadraticCurveTo(46, 14, 92, 16);
  ctx.quadraticCurveTo(96, 24, 88, 28);
  ctx.quadraticCurveTo(40, 32, -4, 20);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.5)";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  ctx.restore();
  // upper beak
  ctx.save();
  ctx.rotate(-openBeak * 0.16);
  const bk = ctx.createLinearGradient(0, -16, 96, 16);
  bk.addColorStop(0, "#FFD166");
  bk.addColorStop(0.7, "#F2A548");
  bk.addColorStop(1, "#E07A1C");
  ctx.fillStyle = bk;
  ctx.beginPath();
  ctx.moveTo(-6, -10);
  ctx.quadraticCurveTo(46, -18, 96, 2);
  ctx.quadraticCurveTo(108, 14, 94, 22);
  ctx.quadraticCurveTo(56, 8, 4, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.5)";
  ctx.lineWidth = 3.5;
  ctx.stroke();
  // nostril tube
  ctx.strokeStyle = "rgba(120,60,10,0.55)";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(30, -4);
  ctx.lineTo(48, -4);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.45)";
  ctx.beginPath();
  ctx.ellipse(42, -8, 16, 4, -0.1, 0, TAU);
  ctx.fill();
  ctx.restore();
  ctx.restore();

  // eyes
  const eyeY = -10;
  if (expr === "excited" || expr === "proud") {
    happyArcEye(ctx, 12, eyeY, 4.5, INK);
  } else if (expr === "thinking") {
    glossyEye(ctx, 16, eyeY - 2, 10, 13, blink, -4, -4);
  } else {
    glossyEye(ctx, 16, eyeY, 11, 14, blink);
  }
  // white brow feathers
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const browTilt = expr === "worried" ? 0.3 : expr === "curious" || expr === "amazed" ? -0.18 : -0.06;
  ctx.save();
  ctx.translate(12, -28);
  ctx.rotate(browTilt);
  ctx.beginPath();
  ctx.moveTo(-16, 2);
  ctx.quadraticCurveTo(0, -6, 18, 0);
  ctx.stroke();
  ctx.restore();
  ctx.strokeStyle = "rgba(27,42,74,0.35)";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(-4, -26);
  ctx.quadraticCurveTo(0, -32, 4, -28);
  ctx.stroke();

  // captain's cap
  ctx.save();
  ctx.translate(-2, -48);
  ctx.rotate(-0.06);
  ctx.fillStyle = "#23408E";
  ctx.beginPath();
  ctx.moveTo(-46, -2);
  ctx.quadraticCurveTo(-44, -30, 0, -34);
  ctx.quadraticCurveTo(46, -30, 48, -2);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = INK;
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.fillStyle = "#FFFFFF";
  roundRect(ctx, -46, -8, 92, 12, 6);
  ctx.fill();
  ctx.fillStyle = "#16264D";
  ctx.beginPath();
  ctx.ellipse(18, 4, 40, 9, 0.08, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(-2, -18, 8, 0, TAU);
  ctx.fill();
  ctx.restore();

  ctx.restore();

  ctx.restore();
}

const RIGS = { milo: drawMilo, tilly: drawTilly, zuzu: drawZuzu, gale: drawGale };
export const CHARACTER_IDS = Object.keys(RIGS);
export const CHARACTER_META = {
  milo: { name: "Milo", role: "Curious fox explorer", height: 372, anchor: "feet", voice: "milo" },
  tilly: { name: "Tilly", role: "Tortoise scientist & inventor", height: 290, anchor: "feet", voice: "tilly" },
  zuzu: { name: "Zuzu", role: "Hover-bot helper with a Zoom Lens", height: 250, anchor: "hover", voice: "zuzu" },
  gale: { name: "Captain Gale", role: "Wandering albatross sky pilot", height: 390, anchor: "feet", voice: "gale" },
};

/**
 * Draw a Tiny Encounters character.
 * @param {CanvasRenderingContext2D} ctx
 * @param {"milo"|"tilly"|"zuzu"|"gale"} id
 * @param {object} o { x, y (ground anchor), s (scale), flip, t (seconds), expr, talk (0..1 mouth), pose, walk (phase|null), flying, alpha }
 */
export function drawCharacter(ctx, id, o = {}) {
  const fn = RIGS[id];
  if (!fn) return;
  const { x = 0, y = 0, s = 1, flip = false, t = 0, expr = "happy", talk = 0, pose = {}, walk = null, flying = false, alpha = 1 } = o;
  const blink = o.blink != null ? o.blink : blinkAt(t, 3.6, id.length * 0.61 + (o.blinkOffset || 0));
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  fn(ctx, { t, expr, talk: clamp(talk), pose, walk, flying, blink });
  ctx.restore();
}

export const CHARACTER_HEIGHT = { milo: 372, tilly: 290, zuzu: 250, gale: 390 };
