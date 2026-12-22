// cast.js — Almost Got Me original recurring cast rigs (Canvas 2D, deterministic).
// NORA (the target) and SLICK (the scammer). Original designs; no existing cartoon is copied.
import { TAU, clamp, lerp, withAlpha, roundRect } from "./tiny.js";

const INK = "#151226";
export const AGM = {
  ink: INK, paper: "#F7F1E4", night: "#14121F", coral: "#FF5D47", gold: "#F5B942",
  teal: "#1F9A96", noraHead: "#F4B95B", noraHair: "#2B2238", noraCoat: "#238A8E",
  noraCoatDark: "#17676B", noraScarf: "#F5B942", slick: "#7A4CD8", slickDark: "#4D2C9C",
  mask: "#FFF1D8", maskShade: "#E8D4B4", sweat: "#8FD3FF", red: "#E5483B",
};

// Required recurring-cast traits. The build gate (pipeline/build_cast_sheets.mjs) fails if any
// flag is false or any signature colour is missing from the rendered style sheet.
export const RIG_FEATURES = {
  nora: {
    amberFace: true,
    darkBun: true,
    twoGoldPins: true,
    tealRoundGlasses: true,
    tealCoat: true,
    coralTote: true,
  },
  slick: {
    violetBody: true,
    rubberyArms: true,
    coralBowTie: true,
    smileMask: true,
    redString: true,
  },
};

export const CAST_TRAITS = [
  { id: "nora_amber_face", who: "nora", trait: "amber face", feature: "amberFace", colorKey: "noraHead", minPx: 800 },
  { id: "nora_dark_bun", who: "nora", trait: "dark bun", feature: "darkBun", colorKey: "noraHair", minPx: 900 },
  { id: "nora_gold_pins", who: "nora", trait: "two gold pins", feature: "twoGoldPins", colorKey: "gold", minPx: 160 },
  { id: "nora_teal_glasses", who: "nora", trait: "teal round glasses", feature: "tealRoundGlasses", colorKey: "tealFrame", minPx: 60 },
  { id: "nora_teal_coat", who: "nora", trait: "teal coat", feature: "tealCoat", colorKey: "noraCoat", minPx: 260 },
  { id: "nora_coral_tote", who: "nora", trait: "coral tote", feature: "coralTote", colorKey: "coral", minPx: 240 },
  { id: "slick_violet_body", who: "slick", trait: "violet body", feature: "violetBody", colorKey: "slick", minPx: 500 },
  { id: "slick_rubbery_arms", who: "slick", trait: "rubbery arms", feature: "rubberyArms", colorKey: "slick", minPx: 500 },
  { id: "slick_coral_bow_tie", who: "slick", trait: "coral bow tie", feature: "coralBowTie", colorKey: "coral", minPx: 80 },
  { id: "slick_smile_mask", who: "slick", trait: "smile mask", feature: "smileMask", colorKey: "mask", minPx: 500 },
  { id: "slick_red_string", who: "slick", trait: "red string", feature: "redString", colorKey: "red", minPx: 40 },
];

export const TRAIT_HEX = {
  noraHead: AGM.noraHead,
  noraHair: AGM.noraHair,
  gold: AGM.gold,
  tealFrame: "#1F8C88",
  noraCoat: AGM.noraCoat,
  coral: AGM.coral,
  slick: AGM.slick,
  mask: AGM.mask,
  red: AGM.red,
};

export function assertCastTraits() {
  const missing = [];
  if (typeof drawNora !== "function") missing.push("Nora rig missing");
  if (typeof drawSlick !== "function") missing.push("Slick rig missing");
  for (const [who, flags] of Object.entries(RIG_FEATURES)) {
    for (const [flag, ok] of Object.entries(flags)) if (ok !== true) missing.push(`${who}.${flag}`);
  }
  for (const tr of CAST_TRAITS) {
    if (!(tr.feature in RIG_FEATURES[tr.who]) || RIG_FEATURES[tr.who][tr.feature] !== true) missing.push(`${tr.who}.${tr.trait} (feature flag)`);
    if (!TRAIT_HEX[tr.colorKey]) missing.push(`${tr.who}.${tr.trait} (colour ${tr.colorKey})`);
  }
  if (missing.length) throw new Error("Cast trait gate failed: " + missing.join(", "));
  return true;
}

function stroke(ctx, color, lw, cap = "round") {
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = cap; ctx.lineJoin = "round";
}

function limb(ctx, pts, color, lw, outline = 8, fillColor = null) {
  ctx.save();
  ctx.lineCap = "round"; ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  if (outline > 0) { ctx.strokeStyle = INK; ctx.lineWidth = lw + outline; ctx.stroke(); }
  ctx.strokeStyle = fillColor || color; ctx.lineWidth = lw; ctx.stroke();
  ctx.restore();
}

function armPath(sx, sy, dir, deg, len, curl = 0) {
  const a = (deg * Math.PI) / 180;
  const ex = sx + dir * Math.sin(a) * len;
  const ey = sy + Math.cos(a) * len;
  const mx = sx + dir * Math.sin(a) * len * 0.52 + dir * curl;
  const my = sy + Math.cos(a) * len * 0.52 - Math.abs(curl) * 0.5;
  return [[sx, sy], [mx, my], [ex, ey]];
}

// ---------------------------------------------------------------------------
// NORA — target. Adult everywoman: amber round face, dark bun + two pins, teal round glasses,
// teal coat, gold scarf, coral tote. Ground anchor at y=0; height about 430.
// ---------------------------------------------------------------------------
export function drawNora(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, t = 0, expr = "neutral", talk = 0, pose = {} } = o;
  const bob = Math.sin(t * 2.1) * 2.5;
  const armL = pose.armL != null ? pose.armL : 14;
  const armR = pose.armR != null ? pose.armR : 14;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.translate(0, bob);

  // legs + shoes
  limb(ctx, [[-14, -146], [-32, -78], [-42, -14]], AGM.ink, 13, 0, "#2A2438");
  limb(ctx, [[14, -146], [32, -78], [42, -14]], AGM.ink, 13, 0, "#2A2438");
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(side * 46, -10);
    ctx.beginPath(); ctx.ellipse(0, 0, 36, 16, 0, 0, TAU);
    ctx.fillStyle = AGM.noraHair; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    ctx.restore();
  }

  // coral tote behind left arm
  ctx.save();
  ctx.globalAlpha *= 0.98;
  roundRect(ctx, -106, -168, 66, 78, 14);
  ctx.fillStyle = AGM.coral; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  stroke(ctx, INK, 7);
  ctx.beginPath(); ctx.moveTo(-92, -166); ctx.quadraticCurveTo(-78, -206, -56, -166); ctx.stroke();
  ctx.restore();

  // coat body
  ctx.save();
  const bodyGrad = ctx.createLinearGradient(0, -280, 0, -136);
  bodyGrad.addColorStop(0, "#2BA0A4"); bodyGrad.addColorStop(1, AGM.noraCoatDark);
  ctx.beginPath();
  ctx.moveTo(-56, -274);
  ctx.quadraticCurveTo(-82, -210, -68, -138);
  ctx.quadraticCurveTo(0, -120, 68, -138);
  ctx.quadraticCurveTo(82, -210, 56, -274);
  ctx.quadraticCurveTo(0, -290, -56, -274);
  ctx.closePath();
  ctx.fillStyle = bodyGrad; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  // zipper + pockets
  stroke(ctx, "rgba(255,255,255,0.35)", 4);
  ctx.beginPath(); ctx.moveTo(0, -264); ctx.lineTo(0, -134); ctx.stroke();
  stroke(ctx, AGM.noraCoatDark, 5);
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.moveTo(side * 26, -186); ctx.lineTo(side * 50, -182); ctx.stroke(); }
  // coat collar
  ctx.beginPath(); ctx.moveTo(-28, -278); ctx.lineTo(-10, -250); ctx.lineTo(0, -270); ctx.lineTo(10, -250); ctx.lineTo(28, -278);
  ctx.closePath(); ctx.fillStyle = AGM.paper; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.restore();

  // scarf
  ctx.save();
  roundRect(ctx, -60, -294, 120, 34, 17);
  ctx.fillStyle = AGM.noraScarf; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(34, -270); ctx.quadraticCurveTo(64, -238, 52, -196); ctx.lineTo(26, -202); ctx.quadraticCurveTo(34, -238, 18, -264); ctx.closePath();
  ctx.fillStyle = AGM.noraScarf; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  stroke(ctx, INK, 4);
  for (const dx of [34, 42, 50]) { ctx.beginPath(); ctx.moveTo(dx, -204); ctx.lineTo(dx + 2, -190); ctx.stroke(); }
  ctx.restore();

  // arms
  const hands = {};
  for (const side of [-1, 1]) {
    const deg = side < 0 ? armL : armR;
    const sh = [side * 54, -256];
    const pts = armPath(sh[0], sh[1], side, deg, 104, pose.armR && pose.armR > 130 ? side * 16 : side * 6);
    limb(ctx, pts, AGM.noraCoat, 20, 8);
    const hand = pts[2];
    hands[side] = hand;
    ctx.beginPath(); ctx.arc(hand[0], hand[1], 16, 0, TAU);
    ctx.fillStyle = AGM.noraHead; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  }
  if (pose.phone) {
    const side = pose.phone === "L" ? -1 : 1;
    const h = hands[side];
    ctx.save();
    ctx.translate(h[0], h[1]);
    ctx.rotate(pose.phoneTilt != null ? pose.phoneTilt : side * -0.18);
    roundRect(ctx, -18, -32, 36, 64, 9);
    ctx.fillStyle = "#2B2438"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
    roundRect(ctx, -12, -24, 24, 44, 4); ctx.fillStyle = "#9FE7E0"; ctx.fill();
    ctx.restore();
  }

  // neck
  ctx.fillStyle = AGM.noraHead; ctx.fillRect(-12, -304, 24, 26);

  // hair back + bun
  ctx.save();
  ctx.beginPath(); ctx.ellipse(-14, -408, 32, 32, 0, 0, TAU);
  ctx.fillStyle = AGM.noraHair; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  // hair pins
  stroke(ctx, AGM.gold, 7);
  ctx.beginPath(); ctx.moveTo(-52, -432); ctx.lineTo(16, -386); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-40, -384); ctx.lineTo(12, -438); ctx.stroke();
  ctx.beginPath(); ctx.ellipse(0, -340, 86, 76, 0, 0, TAU);
  ctx.fillStyle = AGM.noraHair; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  // ears
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(side * 74, -318, 16, 0, TAU); ctx.fillStyle = AGM.noraHead; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke(); }
  ctx.restore();

  // face
  ctx.save();
  const fg = ctx.createLinearGradient(0, -390, 0, -244);
  fg.addColorStop(0, "#F9C86E"); fg.addColorStop(1, AGM.noraHead);
  ctx.beginPath(); ctx.ellipse(0, -318, 74, 82, 0, 0, TAU);
  ctx.fillStyle = fg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  // fringe
  ctx.beginPath();
  ctx.moveTo(-66, -356);
  ctx.quadraticCurveTo(-30, -400, 24, -390);
  ctx.quadraticCurveTo(58, -382, 70, -348);
  ctx.quadraticCurveTo(34, -368, 2, -356);
  ctx.quadraticCurveTo(-26, -344, -66, -356);
  ctx.closePath(); ctx.fillStyle = AGM.noraHair; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
  ctx.restore();

  // glasses + eyes
  const eyeY = -318, gap = 29;
  const drawEye = (side) => {
    const ex = side * gap;
    ctx.save();
    ctx.beginPath(); ctx.arc(ex, eyeY, 27, 0, TAU);
    ctx.fillStyle = "rgba(225,250,248,0.55)"; ctx.fill();
    ctx.strokeStyle = "#1F8C88"; ctx.lineWidth = 7; ctx.stroke();
    if (expr === "relieved") {
      stroke(ctx, INK, 6); ctx.beginPath(); ctx.arc(ex, eyeY + 5, 11, Math.PI * 1.15, Math.PI * 1.85); ctx.stroke();
    } else if (expr === "shocked") {
      ctx.beginPath(); ctx.arc(ex, eyeY, 12, 0, TAU); ctx.fillStyle = "#FFFDF6"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      ctx.beginPath(); ctx.arc(ex, eyeY, 4.5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    } else {
      ctx.beginPath(); ctx.ellipse(ex, eyeY + 1, 11, 13, 0, 0, TAU); ctx.fillStyle = "#FFFDF6"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
      const lx = expr === "skeptical" ? -4 : (expr === "worried" ? 3 : 0);
      ctx.beginPath(); ctx.arc(ex + lx, eyeY + 2, 5.5, 0, TAU); ctx.fillStyle = INK; ctx.fill();
      if (expr === "skeptical") {
        ctx.save(); ctx.beginPath(); ctx.arc(ex, eyeY, 25, 0, TAU); ctx.clip();
        ctx.fillStyle = AGM.noraHead; ctx.fillRect(ex - 28, eyeY - 30, 56, 22); ctx.restore();
        stroke(ctx, INK, 5); ctx.beginPath(); ctx.moveTo(ex - 20, eyeY - 6); ctx.lineTo(ex + 20, eyeY - 6); ctx.stroke();
      }
      if (expr === "determined") {
        stroke(ctx, INK, 5); ctx.beginPath(); ctx.moveTo(ex - 20, eyeY - 16); ctx.lineTo(ex + 20, eyeY - 8); ctx.stroke();
      }
    }
    // brows
    if (expr === "worried") { stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(ex - 19, eyeY - 34); ctx.lineTo(ex + 19, eyeY - 44); ctx.stroke(); }
    else if (expr === "skeptical") { stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(ex - 20, eyeY - 38); ctx.lineTo(ex + 20, side < 0 ? eyeY - 46 : eyeY - 36); ctx.stroke(); }
    else if (expr === "shocked") { stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(ex - 18, eyeY - 40); ctx.lineTo(ex + 18, eyeY - 40); ctx.stroke(); }
    else if (expr === "determined") { stroke(ctx, INK, 7); ctx.beginPath(); ctx.moveTo(ex - 22, side < 0 ? eyeY - 38 : eyeY - 30); ctx.lineTo(ex + 22, side < 0 ? eyeY - 30 : eyeY - 38); ctx.stroke(); }
    else { stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(ex - 17, eyeY - 35); ctx.lineTo(ex + 17, eyeY - 35); ctx.stroke(); }
    ctx.restore();
  };
  drawEye(-1); drawEye(1);
  // bridge + temple arms
  stroke(ctx, "#1F8C88", 6);
  ctx.beginPath(); ctx.moveTo(-2, eyeY); ctx.lineTo(2, eyeY); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-56, eyeY); ctx.lineTo(-78, eyeY - 6); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(56, eyeY); ctx.lineTo(78, eyeY - 6); ctx.stroke();

  // nose + cheeks
  stroke(ctx, "#C9863A", 5);
  ctx.beginPath(); ctx.arc(0, -292, 8, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,93,71,0.28)";
  ctx.beginPath(); ctx.ellipse(-52, -286, 15, 9, 0, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.ellipse(52, -286, 15, 9, 0, 0, TAU); ctx.fill();

  // mouth
  ctx.save();
  if (talk > 0.08) {
    const w = 30, d = 22 * (0.4 + 0.6 * clamp(talk));
    ctx.beginPath(); ctx.moveTo(-w / 2, -270); ctx.quadraticCurveTo(0, -264, w / 2, -270); ctx.quadraticCurveTo(w * 0.3, -270 + d, 0, -270 + d); ctx.quadraticCurveTo(-w * 0.3, -270 + d, -w / 2, -270); ctx.closePath();
    ctx.fillStyle = "#3B1E2B"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  } else if (expr === "worried" || expr === "shocked") {
    ctx.beginPath(); ctx.ellipse(0, -266, 9, 11, 0, 0, TAU); ctx.fillStyle = "#3B1E2B"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  } else if (expr === "relieved") {
    stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(-18, -270); ctx.quadraticCurveTo(0, -256, 18, -270); ctx.stroke();
  } else if (expr === "skeptical") {
    stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(-16, -266); ctx.lineTo(16, -272); ctx.stroke();
  } else {
    stroke(ctx, INK, 6); ctx.beginPath(); ctx.moveTo(-14, -268); ctx.lineTo(14, -268); ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// SLICK — scammer. Lanky violet shapeshifter with a cream "friendly" half-mask on a red string.
// mask: 1 = mask on (smooth), 0 = mask off (busted). Ground anchor y=0; height about 470.
// ---------------------------------------------------------------------------
export function drawSlick(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, t = 0, expr = "smooth", talk = 0, mask = 1, pose = {} } = o;
  const sway = Math.sin(t * 1.7) * 7;
  const armL = pose.armL != null ? pose.armL : 28;
  const armR = pose.armR != null ? pose.armR : 28;
  const extL = pose.armLExtend != null ? pose.armLExtend : 0;
  const extR = pose.armRExtend != null ? pose.armRExtend : 0;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);

  // legs: long springy violet legs + pointy shoes
  limb(ctx, [[-16, -168], [-46, -96], [-40, -18]], AGM.slick, 15, 8);
  limb(ctx, [[16, -168], [44, -92], [48, -18]], AGM.slick, 15, 8);
  for (const [sx, dir] of [[-44, -1], [52, 1]]) {
    ctx.beginPath(); ctx.moveTo(sx - 18, -16); ctx.lineTo(sx + dir * 54, -2); ctx.lineTo(sx + 12, 6); ctx.closePath();
    ctx.fillStyle = INK; ctx.fill();
  }
  // snake-like torso
  limb(ctx, [[0, -164], [12 + sway * 0.5, -232], [4, -296]], AGM.slick, 42, 9);

  // bow tie
  ctx.save();
  ctx.translate(4, -300);
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-34, -16); ctx.lineTo(-34, 16); ctx.closePath();
  ctx.fillStyle = AGM.coral; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(34, -16); ctx.lineTo(34, 16); ctx.closePath();
  ctx.fillStyle = AGM.coral; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 5; ctx.stroke();
  ctx.beginPath(); ctx.arc(0, 0, 9, 0, TAU); ctx.fillStyle = AGM.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();

  // stretchy arms with cream gloves
  for (const side of [-1, 1]) {
    const deg = side < 0 ? armL : armR;
    const ext = side < 0 ? extL : extR;
    const sh = [side * 34 + sway * 0.3, -288];
    const len = 118 + ext;
    const pts = armPath(sh[0], sh[1], side, deg, len, side * (26 + ext * 0.22));
    limb(ctx, pts, AGM.slick, 19, 8);
    const hand = pts[2];
    ctx.beginPath(); ctx.arc(hand[0], hand[1], 17, 0, TAU);
    ctx.fillStyle = AGM.mask; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 6; ctx.stroke();
    stroke(ctx, INK, 4);
    ctx.beginPath(); ctx.moveTo(hand[0] - 8, hand[1] + 2); ctx.lineTo(hand[0] - 8, hand[1] + 9); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(hand[0], hand[1] + 4); ctx.lineTo(hand[0], hand[1] + 11); ctx.stroke();
  }

  // head
  const hx = 4, hy = -386 + Math.sin(t * 1.7) * 3;
  ctx.save();
  // curl of hair
  stroke(ctx, AGM.slick, 18, "round");
  ctx.beginPath(); ctx.moveTo(hx + 2, hy - 66); ctx.quadraticCurveTo(hx + 34, hy - 112, hx + 52, hy - 84); ctx.quadraticCurveTo(hx + 62, hy - 62, hx + 38, hy - 70); ctx.stroke();
  const hg = ctx.createLinearGradient(hx, hy - 76, hx, hy + 76);
  hg.addColorStop(0, "#8E63E8"); hg.addColorStop(1, AGM.slickDark);
  ctx.beginPath(); ctx.ellipse(hx, hy, 62, 76, 0, 0, TAU);
  ctx.fillStyle = hg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();

  // real face (visible under/after mask)
  ctx.save();
  const reveal = 1 - clamp(mask);
  ctx.globalAlpha *= 0.25 + 0.75 * reveal;
  const eY = hy - 14;
  for (const side of [-1, 1]) {
    const ex = hx + side * 24;
    ctx.beginPath(); ctx.ellipse(ex, eY, 17, 12, side * (expr === "busted" ? -0.15 : 0), 0, TAU);
    ctx.fillStyle = "#FFFDF6"; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
    const look = expr === "panic" ? (side < 0 ? -6 : 6) : 7;
    ctx.beginPath(); ctx.arc(ex + look, eY + 1, 6, 0, TAU); ctx.fillStyle = INK; ctx.fill();
    // heavy half-lid
    ctx.beginPath(); ctx.rect(ex - 20, eY - 16, 40, 11); ctx.fillStyle = AGM.slick; ctx.fill();
    stroke(ctx, INK, 4); ctx.beginPath(); ctx.moveTo(ex - 18, eY - 5); ctx.lineTo(ex + 18, eY - 5 - side * 2); ctx.stroke();
  }
  stroke(ctx, INK, 6);
  ctx.beginPath();
  if (expr === "panic") { ctx.ellipse(hx, hy + 28, 14, 12, 0, 0, TAU); ctx.stroke(); }
  else if (expr === "busted") { ctx.moveTo(hx - 20, hy + 30); ctx.quadraticCurveTo(hx, hy + 20, hx + 20, hy + 30); ctx.stroke(); }
  else { ctx.moveTo(hx - 18, hy + 24); ctx.quadraticCurveTo(hx + 6, hy + 40, hx + 24, hy + 22); ctx.stroke(); }
  if (expr === "panic" || expr === "busted") {
    // sweat drop
    const dy = ((t * 1.4) % 1) * 24;
    ctx.save(); ctx.translate(hx + 62, hy - 44 + dy); ctx.rotate(0.3);
    ctx.beginPath(); ctx.moveTo(0, -15); ctx.quadraticCurveTo(11, 2, 0, 13); ctx.quadraticCurveTo(-11, 2, 0, -15); ctx.closePath();
    ctx.fillStyle = AGM.sweat; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke(); ctx.restore();
  }
  ctx.restore();

  // cream mask (cover face when mask=1; slides up-right / falls when 0)
  ctx.save();
  const mp = 1 - clamp(mask);
  if (clamp(mask) > 0.001) {
  ctx.translate(mp * 118, -mp * 104);
  ctx.rotate(mp * 0.55);
  const maskAlpha = ctx.globalAlpha * clamp(0.35 + 0.65 * clamp(mask));
  ctx.globalAlpha = maskAlpha * clamp(mask);
  // red string wraps head
  stroke(ctx, AGM.red, 6);
  ctx.beginPath(); ctx.moveTo(-61, hy - 8); ctx.quadraticCurveTo(0, hy - 22, 63, hy - 8); ctx.stroke();
  ctx.globalAlpha = maskAlpha;
  // mask plate
  const mg = ctx.createLinearGradient(0, -70, 0, 72);
  mg.addColorStop(0, "#FFF9EC"); mg.addColorStop(1, AGM.maskShade);
  ctx.beginPath(); ctx.ellipse(hx, hy, 58, 70, 0, 0, TAU);
  ctx.fillStyle = mg; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 7; ctx.stroke();
  // painted friendly face
  stroke(ctx, INK, 6);
  for (const side of [-1, 1]) { ctx.beginPath(); ctx.arc(hx + side * 24, hy - 12, 13, Math.PI * 1.12, Math.PI * 1.88); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(hx, hy + 6, 34, 0.16 * Math.PI, 0.84 * Math.PI); ctx.stroke();
  ctx.fillStyle = "rgba(255,93,71,0.35)";
  ctx.beginPath(); ctx.arc(hx - 36, hy + 12, 10, 0, TAU); ctx.fill();
  ctx.beginPath(); ctx.arc(hx + 36, hy + 12, 10, 0, TAU); ctx.fill();
  // red string tying the mask around the head (visible outer arc + knot tail)
  stroke(ctx, AGM.red, 8);
  ctx.beginPath(); ctx.ellipse(hx, hy, 68, 79, 0, Math.PI * 1.04, Math.PI * 1.96); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 66, hy - 8); ctx.quadraticCurveTo(hx + 86, hy + 8, hx + 76, hy + 30); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(hx + 66, hy - 4); ctx.quadraticCurveTo(hx + 92, hy + 2, hx + 94, hy + 20); ctx.stroke();
  }
  // little gold pin on collar
  ctx.restore();

  // collar pin on torso (always visible)
  ctx.save();
  ctx.translate(26, -312);
  ctx.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5; const r = i % 2 ? 7 : 15; ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
  ctx.closePath(); ctx.fillStyle = AGM.gold; ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 4; ctx.stroke();
  ctx.restore();
  ctx.restore();
}
