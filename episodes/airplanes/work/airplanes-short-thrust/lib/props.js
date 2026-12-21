// props.js — original reusable props for the Tiny Encounters universe (Canvas 2D, deterministic).
import { TAU, clamp, lerp, withAlpha, roundRect, circle, ellipse, sparkle4 } from "./tiny.js";

export const BRAND = {
  ink: "#1B2A4A",
  cream: "#FFF6E5",
  paper: "#FFFDF6",
  sky: "#8FD3F4",
  skyDeep: "#3F8FD6",
  skyTop: "#4FA8E8",
  grass: "#7BC96F",
  grassDeep: "#3E8E4F",
  coral: "#E8503A",
  coralLight: "#FF7A5C",
  coralDark: "#C43A28",
  sun: "#FFD166",
  teal: "#2EC4B6",
  tealDark: "#1F9E9A",
  plum: "#6B4E9B",
  wood: "#B07A45",
  woodDark: "#7A4F28",
  steel: "#8A97A8",
  plumLight: "#B79CE0",
};

// ---------------------------------------------------------------------------
// Sky helpers
// ---------------------------------------------------------------------------
export function drawSun(ctx, x, y, r, t = 0, color = "#FFE08A") {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, r * 0.2, x, y, r * 3.6);
  g.addColorStop(0, withAlpha("#FFF3C4", 0.95));
  g.addColorStop(0.25, withAlpha(color, 0.55));
  g.addColorStop(1, withAlpha(color, 0));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, r * 3.6, 0, TAU);
  ctx.fill();
  // soft rotating rays
  ctx.translate(x, y);
  ctx.rotate(t * 0.05);
  ctx.fillStyle = withAlpha("#FFE9A8", 0.28);
  for (let i = 0; i < 12; i++) {
    ctx.rotate(TAU / 12);
    ctx.beginPath();
    ctx.moveTo(r * 1.15, -r * 0.14);
    ctx.lineTo(r * 2.35, 0);
    ctx.lineTo(r * 1.15, r * 0.14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.rotate(-t * 0.05);
  ctx.fillStyle = "#FFE9A8";
  ctx.beginPath();
  ctx.arc(0, 0, r, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#FFF7D6";
  ctx.beginPath();
  ctx.arc(-r * 0.25, -r * 0.25, r * 0.55, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawCloud(ctx, x, y, s = 1, color = "#FFFFFF", alpha = 1, seed = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  ctx.fillStyle = color;
  const puffs = [
    [-70, 6, 34],
    [-36, -12, 42],
    [6, -26, 50],
    [48, -8, 40],
    [82, 8, 30],
    [0, 16, 52],
  ];
  ctx.beginPath();
  for (const [px, py, pr] of puffs) {
    ctx.moveTo(px + pr, py);
    ctx.arc(px, py, pr, 0, TAU);
  }
  ctx.fill();
  ctx.fillRect(-70, 6, 154, 26);
  // soft underside shade
  ctx.fillStyle = "rgba(120,160,210,0.25)";
  ctx.beginPath();
  ctx.ellipse(0, 26, 84, 11, 0, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawHill(ctx, x0, x1, baseY, peakY, color, ctrlX = null) {
  const mid = ctrlX == null ? (x0 + x1) / 2 : ctrlX;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(x0, baseY);
  ctx.quadraticCurveTo(mid, peakY, x1, baseY);
  ctx.closePath();
  ctx.fill();
}

export function drawTree(ctx, x, y, s = 1, t = 0, variant = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // trunk
  ctx.fillStyle = "#8A5A33";
  ctx.beginPath();
  ctx.moveTo(-18, 0);
  ctx.quadraticCurveTo(-12, -80, -16, -130);
  ctx.lineTo(16, -130);
  ctx.quadraticCurveTo(12, -80, 20, 0);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(60,30,10,0.25)";
  ctx.beginPath();
  ctx.moveTo(2, 0);
  ctx.quadraticCurveTo(4, -70, 0, -130);
  ctx.lineTo(16, -130);
  ctx.quadraticCurveTo(12, -80, 20, 0);
  ctx.closePath();
  ctx.fill();
  // branches
  ctx.strokeStyle = "#8A5A33";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-6, -100);
  ctx.lineTo(-46, -140);
  ctx.moveTo(6, -110);
  ctx.lineTo(44, -150);
  ctx.stroke();
  // canopy blobs (sway)
  const sway = Math.sin(t * 1.1 + variant) * 4;
  const blobs = [
    [-64 + sway, -160, 64, "#5DB85A"],
    [64 + sway, -166, 68, "#5DB85A"],
    [0 + sway, -214, 86, "#6FCB63"],
    [-36 + sway, -234, 58, "#84DC72"],
    [44 + sway, -230, 54, "#84DC72"],
    [10 + sway, -168, 62, "#74D468"],
  ];
  for (const [bx, by, br, col] of blobs) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(bx, by, br, 0, TAU);
    ctx.fill();
  }
  // highlights
  ctx.fillStyle = "rgba(255,255,255,0.18)";
  ctx.beginPath();
  ctx.ellipse(-30 + sway, -250, 34, 16, -0.4, 0, TAU);
  ctx.fill();
  ctx.beginPath();
  ctx.ellipse(40 + sway, -252, 22, 10, -0.3, 0, TAU);
  ctx.fill();
  // tiny apples / blossoms
  for (const [ax, ay, col] of [[-70, -136, "#FF6B6B"], [56, -134, "#FFD166"], [18, -190, "#FF6B6B"], [-40, -180, "#FFD166"]]) {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(ax + sway * 0.6, ay, 8, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawFlower(ctx, x, y, s = 1, color = "#FF8FA8", t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(Math.sin(t * 1.4 + x * 0.05) * 0.08);
  ctx.scale(s, s);
  ctx.strokeStyle = "#3E8E4F";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -26);
  ctx.stroke();
  ctx.fillStyle = color;
  for (let i = 0; i < 5; i++) {
    const a = (i * TAU) / 5;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * 9, -28 + Math.sin(a) * 9, 8, 8, 0, 0, TAU);
    ctx.fill();
  }
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(0, -28, 6, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawGrassTuft(ctx, x, y, s = 1, color = "#4FA34C", t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.strokeStyle = color;
  ctx.lineWidth = 4 * s;
  ctx.lineCap = "round";
  for (let i = -2; i <= 2; i++) {
    const bend = Math.sin(t * 1.6 + x * 0.03 + i) * 5 * s;
    ctx.beginPath();
    ctx.moveTo(i * 7 * s, 0);
    ctx.quadraticCurveTo(i * 9 * s + bend, -14 * s, i * 12 * s + bend, -24 * s - Math.abs(i) * -3 * s);
    ctx.stroke();
  }
  ctx.restore();
}

// Tilly's Shed — round-roofed workshop in Discovery Meadow.
export function drawShed(ctx, x, y, s = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // walls
  ctx.fillStyle = "#F3E2BF";
  roundRect(ctx, -120, -150, 240, 150, 10);
  ctx.fill();
  ctx.fillStyle = "#E4CDA0";
  ctx.fillRect(-120, -32, 240, 32);
  // wood beams
  ctx.strokeStyle = "#B07A45";
  ctx.lineWidth = 7;
  ctx.strokeRect(-120, -150, 240, 150);
  ctx.beginPath();
  ctx.moveTo(-40, -150);
  ctx.lineTo(-40, 0);
  ctx.moveTo(40, -150);
  ctx.lineTo(40, 0);
  ctx.stroke();
  // round dome roof (copper teal)
  const rg = ctx.createLinearGradient(0, -300, 0, -140);
  rg.addColorStop(0, "#3FC9BB");
  rg.addColorStop(1, "#1F9E9A");
  ctx.fillStyle = rg;
  ctx.beginPath();
  ctx.moveTo(-150, -146);
  ctx.bezierCurveTo(-150, -270, -70, -300, 0, -300);
  ctx.bezierCurveTo(70, -300, 150, -270, 150, -146);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#166F6C";
  ctx.lineWidth = 7;
  ctx.stroke();
  // roof bands
  ctx.strokeStyle = "rgba(255,255,255,0.22)";
  ctx.lineWidth = 5;
  for (const k of [0.42, 0.74]) {
    ctx.beginPath();
    ctx.ellipse(0, -146, 150 * k * 1.36, 150 * k * 1.15, 0, Math.PI, TAU);
    ctx.stroke();
  }
  // round window
  ctx.fillStyle = "#FFF1B8";
  ctx.beginPath();
  ctx.arc(0, -240, 30, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#B07A45";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-30, -240);
  ctx.lineTo(30, -240);
  ctx.moveTo(0, -270);
  ctx.lineTo(0, -210);
  ctx.stroke();
  // big workshop window
  ctx.fillStyle = "#BCEBFF";
  roundRect(ctx, -96, -128, 56, 64, 8);
  ctx.fill();
  ctx.strokeStyle = "#B07A45";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.beginPath();
  ctx.moveTo(-90, -72);
  ctx.lineTo(-60, -122);
  ctx.lineTo(-48, -122);
  ctx.lineTo(-78, -72);
  ctx.closePath();
  ctx.fill();
  // door (round top)
  ctx.fillStyle = "#C98A3B";
  ctx.beginPath();
  ctx.moveTo(52, 0);
  ctx.lineTo(52, -78);
  ctx.quadraticCurveTo(52, -112, 84, -112);
  ctx.quadraticCurveTo(116, -112, 116, -78);
  ctx.lineTo(116, 0);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#8A5522";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(102, -52, 6, 0, TAU);
  ctx.fill();
  // sign
  ctx.fillStyle = "#FFF6E5";
  roundRect(ctx, -70, -196, 140, 40, 10);
  ctx.fill();
  ctx.strokeStyle = "#7A4F28";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#7A4F28";
  ctx.font = "700 22px Fredoka, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TILLY'S SHED", 0, -175);
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";
  // chimney with gentle smoke
  ctx.fillStyle = "#C98A3B";
  roundRect(ctx, 62, -300, 30, 46, 6);
  ctx.fill();
  ctx.strokeStyle = "#8A5522";
  ctx.lineWidth = 5;
  ctx.stroke();
  for (let i = 0; i < 3; i++) {
    const ph = (t * 0.35 + i * 0.33) % 1;
    ctx.fillStyle = withAlpha("#FFFFFF", 0.55 * (1 - ph));
    ctx.beginPath();
    ctx.arc(80 + Math.sin(ph * 6 + i) * 14, -316 - ph * 70, 10 + ph * 16, 0, TAU);
    ctx.fill();
  }
  ctx.restore();
}

export function drawLighthouse(ctx, x, y, s = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // tower stripes
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-27, -250);
  ctx.lineTo(27, -250);
  ctx.lineTo(42, 0);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#FFF6E5";
  ctx.fillRect(-60, -260, 120, 270);
  ctx.fillStyle = "#E8503A";
  for (let i = 0; i < 4; i++) {
    ctx.fillRect(-60, -250 + i * 62, 120, 30);
  }
  ctx.restore();
  ctx.strokeStyle = "#7A4F28";
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-42, 0);
  ctx.lineTo(-27, -250);
  ctx.lineTo(27, -250);
  ctx.lineTo(42, 0);
  ctx.stroke();
  // gallery
  ctx.fillStyle = "#3B4A63";
  roundRect(ctx, -42, -268, 84, 18, 6);
  ctx.fill();
  // lamp room
  const sweep = Math.sin(t * 1.6) * 0.5;
  ctx.fillStyle = "rgba(255,241,184,0.45)";
  ctx.beginPath();
  ctx.moveTo(0, -296);
  ctx.lineTo(260 + sweep * 160, -370);
  ctx.lineTo(260 + sweep * 160, -230);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#FFF1B8";
  roundRect(ctx, -22, -306, 44, 38, 6);
  ctx.fill();
  ctx.strokeStyle = "#3B4A63";
  ctx.lineWidth = 6;
  ctx.stroke();
  // roof cap
  ctx.fillStyle = "#E8503A";
  ctx.beginPath();
  ctx.moveTo(-32, -306);
  ctx.lineTo(0, -348);
  ctx.lineTo(32, -306);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7A2A20";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(0, -352, 8, 0, TAU);
  ctx.fill();
  ctx.restore();
}

export function drawWindsock(ctx, x, y, s = 1, t = 0, wind = 1) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // pole
  ctx.strokeStyle = "#E8ECF2";
  ctx.lineWidth = 8;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, -230);
  ctx.stroke();
  ctx.fillStyle = "#8A97A8";
  ctx.beginPath();
  ctx.arc(0, -232, 9, 0, TAU);
  ctx.fill();
  // sock
  ctx.save();
  ctx.translate(0, -228);
  const wave = Math.sin(t * 3.2) * 0.08;
  ctx.rotate(0.12 + wave * 0.4);
  const len = 120 * wind + 20 * Math.sin(t * 2.1);
  for (let i = 0; i < 5; i++) {
    const x0 = (len / 5) * i;
    const x1 = (len / 5) * (i + 1);
    const h0 = 30 - i * 4.4;
    const h1 = 30 - (i + 1) * 4.4;
    const yo0 = Math.sin(t * 5 + i * 0.9) * 5;
    const yo1 = Math.sin(t * 5 + (i + 1) * 0.9) * 6;
    ctx.fillStyle = i % 2 === 0 ? "#FF6B4A" : "#FFF6E5";
    ctx.beginPath();
    ctx.moveTo(x0, -h0 / 2 + yo0);
    ctx.lineTo(x1, -h1 / 2 + yo1);
    ctx.lineTo(x1, h1 / 2 + yo1);
    ctx.lineTo(x0, h0 / 2 + yo0);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "rgba(27,42,74,0.35)";
    ctx.lineWidth = 2.5;
    ctx.stroke();
  }
  ctx.restore();
  ctx.restore();
}

export function drawControlTower(ctx, x, y, s = 1, t = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  // base
  ctx.fillStyle = "#E9E2D2";
  ctx.fillRect(-34, -150, 68, 150);
  ctx.fillStyle = "#D6CEBC";
  ctx.fillRect(10, -150, 24, 150);
  ctx.strokeStyle = "#9A927E";
  ctx.lineWidth = 5;
  ctx.strokeRect(-34, -150, 68, 150);
  // cabin
  ctx.fillStyle = "#BCEBFF";
  roundRect(ctx, -56, -206, 112, 56, 10);
  ctx.fill();
  ctx.strokeStyle = "#3B4A63";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-20, -206);
  ctx.lineTo(-20, -150);
  ctx.moveTo(20, -206);
  ctx.lineTo(20, -150);
  ctx.stroke();
  // roof
  ctx.fillStyle = "#E8503A";
  ctx.beginPath();
  ctx.moveTo(-66, -206);
  ctx.lineTo(0, -240);
  ctx.lineTo(66, -206);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#7A2A20";
  ctx.lineWidth = 5;
  ctx.stroke();
  // antenna
  ctx.strokeStyle = "#8A97A8";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(0, -238);
  ctx.lineTo(0, -282);
  ctx.stroke();
  ctx.fillStyle = Math.sin(t * 4) > 0 ? "#FF5E6E" : "#7A2A35";
  ctx.beginPath();
  ctx.arc(0, -286, 7, 0, TAU);
  ctx.fill();
  // windows
  ctx.fillStyle = "#BCEBFF";
  for (const wy of [-118, -76, -34]) {
    roundRect(ctx, -16, wy, 32, 24, 5);
    ctx.fill();
    ctx.strokeStyle = "#9A927E";
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// The Skyhopper — original coral-and-cream bush plane. Origin = fuselage centre; nose points LEFT (-x).
// Use flip:true to point it right.
// ---------------------------------------------------------------------------
export function drawSkyhopper(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, flip = false, angle = 0, t = 0, propSpin = 1, wheels = true } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.rotate(angle);

  // --- tail fin + stabilizer (behind fuselage)
  ctx.save();
  ctx.translate(150, -18);
  // vertical fin
  const finG = ctx.createLinearGradient(0, -120, 70, 0);
  finG.addColorStop(0, "#FF7A5C");
  finG.addColorStop(1, "#D8432C");
  ctx.fillStyle = finG;
  ctx.beginPath();
  ctx.moveTo(-24, 6);
  ctx.quadraticCurveTo(-6, -92, 46, -120);
  ctx.quadraticCurveTo(86, -96, 92, -6);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  // cream stripe + teal rudder tip
  ctx.fillStyle = "#FFF1D6";
  ctx.beginPath();
  ctx.moveTo(28, -6);
  ctx.quadraticCurveTo(34, -66, 62, -96);
  ctx.quadraticCurveTo(74, -70, 74, -6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2EC4B6";
  ctx.beginPath();
  ctx.moveTo(62, -96);
  ctx.quadraticCurveTo(86, -86, 92, -52);
  ctx.lineTo(74, -46);
  ctx.quadraticCurveTo(74, -72, 62, -96);
  ctx.closePath();
  ctx.fill();
  // horizontal stabilizer
  ctx.fillStyle = "#FFF1D6";
  ctx.beginPath();
  ctx.ellipse(36, 4, 74, 14, -0.04, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.restore();

  // --- wheels
  if (wheels) {
    for (const [wx, wy, wr] of [[-96, 96, 30], [56, 104, 34]]) {
      ctx.strokeStyle = "#5A6B85";
      ctx.lineWidth = 10;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(wx * 0.7, 40);
      ctx.lineTo(wx, wy);
      ctx.stroke();
      ctx.fillStyle = "#26324A";
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#F4EEDC";
      ctx.beginPath();
      ctx.arc(wx, wy, wr * 0.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#2EC4B6";
      ctx.beginPath();
      ctx.arc(wx, wy, wr * 0.2, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#1B2A4A";
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.arc(wx, wy, wr, 0, TAU);
      ctx.stroke();
    }
  }

  // --- wing struts (behind)
  ctx.strokeStyle = "#5A6B85";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(-70, -46);
  ctx.lineTo(-118, -112);
  ctx.moveTo(8, -44);
  ctx.lineTo(-36, -112);
  ctx.stroke();

  // --- fuselage
  const fg = ctx.createLinearGradient(0, -64, 0, 64);
  fg.addColorStop(0, "#FF8466");
  fg.addColorStop(0.5, "#EA543C");
  fg.addColorStop(1, "#C43A28");
  ctx.fillStyle = fg;
  ctx.beginPath();
  ctx.moveTo(-186, 8);
  ctx.bezierCurveTo(-186, -46, -128, -68, -40, -68);
  ctx.bezierCurveTo(40, -68, 120, -52, 176, -18);
  ctx.bezierCurveTo(190, 6, 168, 40, 110, 50);
  ctx.bezierCurveTo(40, 62, -80, 60, -140, 44);
  ctx.bezierCurveTo(-170, 34, -186, 24, -186, 8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  // cream belly stripe
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-186, 8);
  ctx.bezierCurveTo(-186, -46, -128, -68, -40, -68);
  ctx.bezierCurveTo(40, -68, 120, -52, 176, -18);
  ctx.bezierCurveTo(190, 6, 168, 40, 110, 50);
  ctx.bezierCurveTo(40, 62, -80, 60, -140, 44);
  ctx.bezierCurveTo(-170, 34, -186, 24, -186, 8);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#FFF1D6";
  ctx.beginPath();
  ctx.moveTo(-190, 30);
  ctx.bezierCurveTo(-100, 44, 20, 46, 190, 14);
  ctx.lineTo(190, 70);
  ctx.lineTo(-190, 70);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#2EC4B6";
  ctx.beginPath();
  ctx.moveTo(-190, 22);
  ctx.bezierCurveTo(-100, 36, 20, 38, 190, 6);
  ctx.lineTo(190, 16);
  ctx.bezierCurveTo(20, 46, -100, 44, -190, 30);
  ctx.closePath();
  ctx.fill();
  // top gloss
  ctx.fillStyle = "rgba(255,255,255,0.28)";
  ctx.beginPath();
  ctx.ellipse(-86, -42, 76, 10, -0.12, 0, TAU);
  ctx.fill();
  ctx.restore();

  // --- cockpit windows
  const winG = ctx.createLinearGradient(0, -52, 0, 4);
  winG.addColorStop(0, "#D9F4FF");
  winG.addColorStop(1, "#7FCBEF");
  ctx.fillStyle = winG;
  ctx.beginPath();
  ctx.moveTo(-128, -40);
  ctx.quadraticCurveTo(-70, -56, -12, -44);
  ctx.quadraticCurveTo(4, -16, -8, 8);
  ctx.lineTo(-104, 8);
  ctx.quadraticCurveTo(-134, -8, -128, -40);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6;
  ctx.stroke();
  // window divider + glints
  ctx.beginPath();
  ctx.moveTo(-66, -52);
  ctx.lineTo(-58, 8);
  ctx.stroke();
  ctx.fillStyle = "rgba(255,255,255,0.65)";
  ctx.beginPath();
  ctx.moveTo(-116, -6);
  ctx.lineTo(-92, -44);
  ctx.lineTo(-78, -44);
  ctx.lineTo(-102, -6);
  ctx.closePath();
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(-42, -6);
  ctx.lineTo(-20, -42);
  ctx.lineTo(-10, -40);
  ctx.lineTo(-32, -6);
  ctx.closePath();
  ctx.fill();

  // --- round door + handle
  ctx.fillStyle = "rgba(27,42,74,0.14)";
  ctx.beginPath();
  ctx.ellipse(70, -10, 32, 40, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.ellipse(70, -10, 32, 40, 0, 0, TAU);
  ctx.stroke();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(50, -6, 6, 0, TAU);
  ctx.fill();

  // small star emblem on the tail section
  ctx.save();
  ctx.translate(126, -22);
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  for (let i = 0; i < 10; i++) {
    const a = (i * Math.PI) / 5 - Math.PI / 2;
    const rr = i % 2 === 0 ? 16 : 7;
    ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // --- engine cowling + propeller
  ctx.save();
  ctx.translate(-186, 2);
  ctx.fillStyle = "#F4EEDC";
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 44, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6;
  ctx.stroke();
  // spinner
  ctx.translate(-16, 0);
  const spin = t * 34 * propSpin;
  if (propSpin > 0.05) {
    // motion blur disc
    ctx.fillStyle = "rgba(40,50,70,0.16)";
    ctx.beginPath();
    ctx.ellipse(0, 0, 16, 108, 0, 0, TAU);
    ctx.fill();
    ctx.strokeStyle = "rgba(40,50,70,0.35)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.ellipse(0, 0, 12, 100, 0, 0, TAU);
    ctx.stroke();
    // faint blades
    for (let i = 0; i < 3; i++) {
      const a = spin + (i * TAU) / 3;
      ctx.save();
      ctx.rotate(a * 0.35);
      const c = Math.cos(a);
      ctx.fillStyle = withAlpha("#3B2A2A", 0.28 + 0.12 * Math.abs(c));
      ctx.beginPath();
      ctx.ellipse(0, c * 56, 7, 46, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  } else {
    for (let i = 0; i < 3; i++) {
      const a = 0.5 + (i * TAU) / 3;
      ctx.save();
      ctx.rotate(a);
      ctx.fillStyle = "#4A3A2A";
      ctx.beginPath();
      ctx.ellipse(0, -52, 11, 48, 0, 0, TAU);
      ctx.fill();
      ctx.strokeStyle = "#1B2A4A";
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = "#FFD166";
      ctx.beginPath();
      ctx.ellipse(0, -92, 11, 12, 0, 0, TAU);
      ctx.fill();
      ctx.restore();
    }
  }
  // spinner cone
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.ellipse(0, 0, 15, 19, 0, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();

  // --- high wing (in front, above fuselage)
  ctx.save();
  ctx.translate(-8, -92);
  const wg = ctx.createLinearGradient(0, -30, 0, 30);
  wg.addColorStop(0, "#FFF9EC");
  wg.addColorStop(0.6, "#FFF1D6");
  wg.addColorStop(1, "#E6D4B0");
  ctx.fillStyle = wg;
  ctx.beginPath();
  ctx.moveTo(-250, 18);
  ctx.bezierCurveTo(-236, -22, -190, -34, -120, -34);
  ctx.bezierCurveTo(-30, -34, 90, -34, 176, -28);
  ctx.bezierCurveTo(214, -24, 244, -8, 252, 16);
  ctx.bezierCurveTo(240, 34, 200, 40, 150, 40);
  ctx.bezierCurveTo(40, 42, -110, 42, -206, 38);
  ctx.bezierCurveTo(-238, 36, -252, 28, -250, 18);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  // coral wing tips
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-250, 18);
  ctx.bezierCurveTo(-236, -22, -190, -34, -120, -34);
  ctx.bezierCurveTo(-30, -34, 90, -34, 176, -28);
  ctx.bezierCurveTo(214, -24, 244, -8, 252, 16);
  ctx.bezierCurveTo(240, 34, 200, 40, 150, 40);
  ctx.bezierCurveTo(40, 42, -110, 42, -206, 38);
  ctx.bezierCurveTo(-238, 36, -252, 28, -250, 18);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#E8503A";
  ctx.fillRect(-260, -40, 74, 90);
  ctx.fillRect(196, -40, 70, 90);
  ctx.fillStyle = "#2EC4B6";
  ctx.fillRect(-196, -40, 20, 90);
  ctx.fillRect(170, -40, 18, 90);
  // panel lines
  ctx.strokeStyle = "rgba(27,42,74,0.18)";
  ctx.lineWidth = 3;
  for (const px of [-150, -100, -50, 0, 50, 100, 146]) {
    ctx.beginPath();
    ctx.moveTo(px, -36);
    ctx.lineTo(px, 44);
    ctx.stroke();
  }
  ctx.restore();
  // flap lines
  ctx.strokeStyle = "rgba(27,42,74,0.4)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-190, 22);
  ctx.quadraticCurveTo(0, 30, 190, 20);
  ctx.stroke();
  ctx.restore();

  ctx.restore();
}

export function drawPaperPlane(ctx, x, y, s = 1, angle = 0, flip = false, t = 0, color = "#FFFDF6", bent = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.rotate(angle);
  // main wing
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(66, -30);
  ctx.lineTo(28, 10);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 4.5;
  ctx.lineJoin = "round";
  ctx.stroke();
  if (bent > 0.02) {
    // one wing tip folded upward (the "wobbly wing")
    ctx.save();
    ctx.translate(66, -30);
    ctx.rotate(-0.7 * bent);
    ctx.fillStyle = "#FFD7D7";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(34, -22);
    ctx.lineTo(10, 28);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = "#E8503A";
    ctx.lineWidth = 4.5;
    ctx.lineJoin = "round";
    ctx.stroke();
    ctx.restore();
  }
  // fold shadow
  ctx.fillStyle = "#D7E4F2";
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(28, 10);
  ctx.lineTo(66, -30);
  ctx.lineTo(16, -8);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "rgba(27,42,74,0.55)";
  ctx.lineWidth = 3.5;
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(16, -8);
  ctx.lineTo(66, -30);
  ctx.stroke();
  // keel
  ctx.fillStyle = "#EAF1F8";
  ctx.beginPath();
  ctx.moveTo(-70, 0);
  ctx.lineTo(28, 10);
  ctx.lineTo(10, 26);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();
}

export function drawCrate(ctx, x, y, s = 1, label = "") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = "#C98A3B";
  roundRect(ctx, -60, -80, 120, 80, 8);
  ctx.fill();
  ctx.strokeStyle = "#7A4F28";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.moveTo(-60, -80);
  ctx.lineTo(60, 0);
  ctx.moveTo(60, -80);
  ctx.lineTo(-60, 0);
  ctx.stroke();
  ctx.beginPath();
  ctx.moveTo(-60, -40);
  ctx.lineTo(60, -40);
  ctx.stroke();
  if (label) {
    ctx.fillStyle = "#FFF6E5";
    ctx.font = "700 22px Fredoka, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, 0, -38);
  }
  ctx.restore();
}

export function drawCloudPuff(ctx, x, y, s = 1, color = "#FFFFFF", alpha = 0.9) {
  drawCloud(ctx, x, y, s, color, alpha);
}

export function drawSparkleBurst(ctx, x, y, radius, progress, color = "#FFD166", count = 10) {
  if (progress <= 0 || progress >= 1) return;
  ctx.save();
  const a = 1 - progress;
  for (let i = 0; i < count; i++) {
    const ang = (i / count) * TAU + 0.4;
    const dist = radius * (0.3 + 0.7 * Math.sqrt(progress));
    sparkle4(ctx, x + Math.cos(ang) * dist, y + Math.sin(ang) * dist, 9 * a + 3, i % 2 ? color : "#FFFFFF", progress * 3 + i, a);
  }
  ctx.restore();
}

export { circle, ellipse, roundRect, sparkle4, withAlpha, clamp, lerp, TAU };
