// environments.js — original Tiny Encounters environments (Canvas 2D, deterministic, dual-aspect).
import { TAU, clamp, lerp, withAlpha, roundRect, createRng } from "./tiny.js";
import { drawSun, drawCloud, drawHill, drawTree, drawFlower, drawGrassTuft, drawShed, drawLighthouse, drawWindsock, drawControlTower, BRAND } from "./props.js";

const R = (seed) => createRng(seed);

export const ENV_GROUND = (name, P, H) => {
  switch (name) {
    case "meadow": return P ? H * 0.765 : H * 0.80;
    case "coast": return P ? H * 0.76 : H * 0.80;
    case "airfield": return P ? H * 0.75 : H * 0.78;
    case "hangar": return P ? H * 0.79 : H * 0.84;
    case "cloudcanyon": return P ? H * 0.80 : H * 0.82;
    case "windtunnel": return P ? H * 0.80 : H * 0.84;
    default: return P ? H * 0.76 : H * 0.80;
  }
};

function skyGradient(ctx, W, H, stops) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  stops.forEach(([p, c]) => g.addColorStop(p, c));
  ctx.fillStyle = g;
  ctx.fillRect(-200, -200, W + 400, H + 400);
}

function cloudLayer(ctx, W, H, t, camX, items, baseY, scale, color = "#FFFFFF", alpha = 0.92, speed = 6) {
  ctx.save();
  ctx.translate(-camX * 0.18, 0);
  for (const [fx, fy, fs, sd] of items) {
    const span = W + 600;
    const x = ((((fx * span + t * speed * (0.6 + sd)) % span) + span) % span) - 300;
    drawCloud(ctx, x, baseY + fy * H, fs * scale, color, alpha, sd);
  }
  ctx.restore();
}

// ---------------------------------------------------------------------------
// DISCOVERY MEADOW — home base
// ---------------------------------------------------------------------------
function meadow(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("meadow", P, H);
  const horizon = G - (P ? 300 : 250);
  skyGradient(ctx, W, H, [
    [0, "#6FBBEF"],
    [0.45, "#BDE5FB"],
    [0.8, "#FFF1CE"],
    [1, "#FFF6E0"],
  ]);
  drawSun(ctx, W * 0.82, H * (P ? 0.12 : 0.15), P ? 62 : 72, t);
  cloudLayer(ctx, W, H, t, cam.x, [[0.12, -0.03, 1.15, 0.3], [0.5, -0.08, 0.85, 1.4], [0.78, 0.02, 1.3, 2.2], [0.33, 0.05, 0.7, 3.1]], horizon - 120, P ? 0.9 : 1.05);

  // distant hills
  ctx.save();
  ctx.translate(-cam.x * 0.12, 0);
  ctx.fillStyle = "#8FCB9B";
  ctx.beginPath();
  ctx.moveTo(-300, G);
  ctx.lineTo(-300, horizon - 10);
  ctx.quadraticCurveTo(W * 0.1, horizon - (P ? 190 : 150), W * 0.3, horizon - 30);
  ctx.quadraticCurveTo(W * 0.5, horizon - (P ? 150 : 110), W * 0.72, horizon - 10);
  ctx.quadraticCurveTo(W * 0.9, horizon - (P ? 170 : 130), W + 300, horizon);
  ctx.lineTo(W + 300, G);
  ctx.closePath();
  ctx.fill();
  // mid hills
  ctx.fillStyle = "#74C272";
  ctx.beginPath();
  ctx.moveTo(-300, G + 40);
  ctx.lineTo(-300, horizon + 60);
  ctx.quadraticCurveTo(W * 0.22, horizon - (P ? 60 : 70), W * 0.5, horizon + 90);
  ctx.quadraticCurveTo(W * 0.78, horizon - (P ? 40 : 30), W + 300, horizon + 80);
  ctx.lineTo(W + 300, G + 40);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // small distant trees on mid hill
  ctx.save();
  ctx.translate(-cam.x * 0.2, 0);
  for (const [fx, fs] of [[0.08, 0.55], [0.16, 0.42], [0.58, 0.5], [0.94, 0.48]]) {
    drawTree(ctx, fx * W, horizon + (P ? 105 : 80), fs, t, fx * 9);
  }
  ctx.restore();

  // shed + big tree on ground line (background actors)
  ctx.save();
  ctx.translate(-cam.x * 0.35, 0);
  if (P) {
    drawShed(ctx, W * 0.2, G - 6, 0.78, t);
    drawTree(ctx, W * 0.86, G - 4, 0.95, t, 2);
  } else {
    drawShed(ctx, W * 0.15, G - 8, 1.0, t);
    drawTree(ctx, W * 0.87, G - 4, 1.18, t, 2);
  }
  ctx.restore();

  // ground
  const gg = ctx.createLinearGradient(0, G - 20, 0, H);
  gg.addColorStop(0, "#86D472");
  gg.addColorStop(0.35, "#6DBB5E");
  gg.addColorStop(1, "#4E9E55");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.moveTo(-300, G + 10);
  ctx.quadraticCurveTo(W * 0.3, G - 26, W * 0.62, G - 2);
  ctx.quadraticCurveTo(W * 0.85, G + 14, W + 300, G - 8);
  ctx.lineTo(W + 300, H + 200);
  ctx.lineTo(-300, H + 200);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "rgba(255,255,255,0.16)";
  ctx.beginPath();
  ctx.ellipse(W * 0.35, G + 20, W * 0.42, 16, 0, 0, TAU);
  ctx.fill();

  // flowers + tufts (foreground, below ground line)
  const rng = R("meadow-fg");
  const n = P ? 13 : 20;
  for (let i = 0; i < n; i++) {
    const fx = rng();
    const fy = G + 30 + rng() * (H - G - 40);
    const col = ["#FF8FA8", "#FFD166", "#FFFFFF", "#C49BFF"][i % 4];
    if (i % 3 === 0) drawGrassTuft(ctx, fx * W, fy, (P ? 1.2 : 1.1) * (0.9 + rng() * 0.5), "#4FA34C", t);
    else drawFlower(ctx, fx * W, fy + 10, (P ? 1.15 : 1.0) * (0.9 + rng() * 0.5), col, t);
  }
}

// ---------------------------------------------------------------------------
// TILLY'S HANGAR — interior workshop
// ---------------------------------------------------------------------------
function hangar(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("hangar", P, H);
  // back wall
  const wall = ctx.createLinearGradient(0, 0, 0, G);
  wall.addColorStop(0, "#EAD7AE");
  wall.addColorStop(1, "#DCC291");
  ctx.fillStyle = wall;
  ctx.fillRect(-200, -200, W + 400, H + 400);
  // plank lines
  ctx.strokeStyle = "rgba(122,79,40,0.18)";
  ctx.lineWidth = 4;
  for (let x = -100; x < W + 200; x += P ? 90 : 110) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, G);
    ctx.stroke();
  }

  // big hangar door opening (sky outside)
  const dw = P ? W * 0.74 : W * 0.42;
  const dh = P ? H * 0.34 : H * 0.62;
  const dx = P ? W * 0.13 : W * 0.08;
  const dy = G - dh;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(dx, G);
  ctx.lineTo(dx, dy + 120);
  ctx.quadraticCurveTo(dx, dy, dx + 120, dy);
  ctx.lineTo(dx + dw - 120, dy);
  ctx.quadraticCurveTo(dx + dw, dy, dx + dw, dy + 120);
  ctx.lineTo(dx + dw, G);
  ctx.closePath();
  ctx.clip();
  const sky = ctx.createLinearGradient(0, dy, 0, G);
  sky.addColorStop(0, "#7CC6F2");
  sky.addColorStop(0.7, "#CDEBFF");
  sky.addColorStop(1, "#FFF1CE");
  ctx.fillStyle = sky;
  ctx.fillRect(dx, dy, dw, dh);
  drawSun(ctx, dx + dw * 0.8, dy + dh * 0.2, 46, t);
  drawCloud(ctx, dx + dw * 0.3 + Math.sin(t * 0.1) * 30, dy + dh * 0.28, P ? 0.9 : 1.2, "#FFFFFF", 0.95, 2);
  drawCloud(ctx, dx + dw * 0.72 + Math.sin(t * 0.08 + 2) * 24, dy + dh * 0.48, P ? 0.7 : 0.9, "#FFFFFF", 0.9, 5);
  // far hill + grass outside
  ctx.fillStyle = "#7CC673";
  ctx.beginPath();
  ctx.moveTo(dx, G);
  ctx.lineTo(dx, dy + dh * 0.72);
  ctx.quadraticCurveTo(dx + dw * 0.4, dy + dh * 0.6, dx + dw, dy + dh * 0.74);
  ctx.lineTo(dx + dw, G);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#5DB05C";
  ctx.fillRect(dx, G - 40, dw, 60);
  ctx.restore();
  // door frame
  ctx.strokeStyle = "#8A5A33";
  ctx.lineWidth = 16;
  ctx.lineJoin = "round";
  ctx.beginPath();
  ctx.moveTo(dx, G);
  ctx.lineTo(dx, dy + 120);
  ctx.quadraticCurveTo(dx, dy, dx + 120, dy);
  ctx.lineTo(dx + dw - 120, dy);
  ctx.quadraticCurveTo(dx + dw, dy, dx + dw, dy + 120);
  ctx.lineTo(dx + dw, G);
  ctx.stroke();
  // door cross beam + slide rail
  ctx.strokeStyle = "rgba(122,79,40,0.45)";
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(dx + 10, dy + dh * 0.45);
  ctx.lineTo(dx + dw - 10, dy + dh * 0.45);
  ctx.stroke();
  // partially open sliding door panel on right of opening
  ctx.fillStyle = "#C98A3B";
  ctx.fillRect(dx + dw - 60, dy + 30, 60, dh - 30);
  ctx.strokeStyle = "#7A4F28";
  ctx.lineWidth = 6;
  ctx.strokeRect(dx + dw - 60, dy + 30, 60, dh - 30);

  // tool wall / pegboard on right (landscape) or right strip (portrait)
  const px = P ? W * 0.68 : W * 0.62;
  const py = P ? H * 0.25 : H * 0.22;
  const pw = P ? W * 0.26 : W * 0.3;
  const ph = P ? H * 0.24 : H * 0.44;
  ctx.fillStyle = "#C79A63";
  roundRect(ctx, px, py, pw, ph, 14);
  ctx.fill();
  ctx.strokeStyle = "#7A4F28";
  ctx.lineWidth = 8;
  ctx.stroke();
  // pegboard dots grid
  ctx.fillStyle = "rgba(90,55,25,0.3)";
  for (let gy = py + 24; gy < py + ph - 10; gy += 30) {
    for (let gx = px + 22; gx < px + pw - 10; gx += 30) {
      ctx.beginPath();
      ctx.arc(gx, gy, 3, 0, TAU);
      ctx.fill();
    }
  }
  // tools: wrench, hammer, saw, propeller blueprint
  ctx.save();
  ctx.translate(px + pw * 0.2, py + ph * 0.26);
  ctx.strokeStyle = "#8A97A8";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, ph * 0.36);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, -10, 16, 0.6, Math.PI * 2 - 0.6);
  ctx.stroke();
  ctx.restore();
  ctx.save();
  ctx.translate(px + pw * 0.46, py + ph * 0.22);
  ctx.strokeStyle = "#B07A45";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(0, ph * 0.34);
  ctx.stroke();
  ctx.fillStyle = "#5A6B85";
  roundRect(ctx, -30, -16, 60, 22, 6);
  ctx.fill();
  ctx.restore();
  // blueprint sheet
  ctx.save();
  ctx.translate(px + pw * 0.74, py + ph * 0.3);
  ctx.rotate(-0.03);
  const bw = pw * 0.4, bh = ph * 0.48;
  ctx.fillStyle = "#2D5FA8";
  roundRect(ctx, -bw / 2, -bh / 2, bw, bh, 6);
  ctx.fill();
  ctx.strokeStyle = "#FFFFFF";
  ctx.lineWidth = 3;
  ctx.strokeRect(-bw / 2 + 8, -bh / 2 + 8, bw - 16, bh - 16);
  // plane sketch on blueprint
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-bw * 0.3, 0);
  ctx.lineTo(bw * 0.3, -bh * 0.08);
  ctx.moveTo(-bw * 0.05, -bh * 0.26);
  ctx.lineTo(bw * 0.08, bh * 0.2);
  ctx.moveTo(bw * 0.26, -bh * 0.22);
  ctx.lineTo(bw * 0.32, bh * 0.04);
  ctx.stroke();
  ctx.restore();
  // tape corners on blueprint
  ctx.fillStyle = "rgba(255,240,180,0.9)";
  roundRect(ctx, px + pw * 0.56, py + ph * 0.08, 26, 12, 4);
  ctx.fill();
  roundRect(ctx, px + pw * 0.88, py + ph * 0.48, 26, 12, 4);
  ctx.fill();

  // roof trusses
  ctx.strokeStyle = "#6E451A";
  ctx.lineWidth = P ? 16 : 20;
  ctx.lineCap = "round";
  const roofY = P ? H * 0.075 : H * 0.085;
  ctx.beginPath();
  ctx.moveTo(-50, roofY);
  ctx.lineTo(W + 50, roofY);
  ctx.stroke();
  ctx.lineWidth = 10;
  for (let x = 80; x < W + 100; x += P ? 210 : 250) {
    ctx.beginPath();
    ctx.moveTo(x, roofY);
    ctx.lineTo(x + 90, roofY - (P ? 46 : 56));
    ctx.moveTo(x + 90, roofY - (P ? 46 : 56));
    ctx.lineTo(x + 190, roofY);
    ctx.moveTo(x, roofY);
    ctx.lineTo(x + 190, roofY);
    ctx.stroke();
  }
  // string lights
  const bulbs = P ? 8 : 12;
  for (let s = 0; s < 2; s++) {
    const y0 = roofY + (P ? 120 : 130) + s * (P ? 70 : 40);
    const sag = P ? 40 : 46;
    ctx.strokeStyle = "rgba(60,40,20,0.55)";
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(-40, y0);
    ctx.quadraticCurveTo(W / 2, y0 + sag * 2, W + 40, y0);
    ctx.stroke();
    for (let i = 1; i < bulbs; i++) {
      const k = i / bulbs;
      const bx = lerp(-40, W + 40, k);
      const by = y0 + sag * 2 * 2 * k * (1 - k) + 8;
      const glow = 0.65 + 0.35 * Math.sin(t * 2.2 + i * 1.3 + s);
      const gr = ctx.createRadialGradient(bx, by + 8, 0, bx, by + 8, 34);
      gr.addColorStop(0, withAlpha("#FFE9A8", 0.8 * glow));
      gr.addColorStop(1, withAlpha("#FFE9A8", 0));
      ctx.fillStyle = gr;
      ctx.beginPath();
      ctx.arc(bx, by + 8, 34, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#FFF3C4";
      ctx.beginPath();
      ctx.ellipse(bx, by + 8, 10, 13, 0, 0, TAU);
      ctx.fill();
      ctx.fillStyle = "#5A6B85";
      ctx.fillRect(bx - 6, by - 5, 12, 6);
    }
  }

  // floor
  const fg = ctx.createLinearGradient(0, G - 10, 0, H);
  fg.addColorStop(0, "#B9AFA0");
  fg.addColorStop(1, "#8F8578");
  ctx.fillStyle = fg;
  ctx.fillRect(-50, G, W + 100, H - G + 50);
  ctx.fillStyle = "rgba(255,255,255,0.25)";
  ctx.fillRect(-50, G, W + 100, 8);
  // floor plank lines (perspective-ish)
  ctx.strokeStyle = "rgba(70,55,40,0.18)";
  ctx.lineWidth = 4;
  for (let i = 0; i <= 8; i++) {
    const x0 = (W / 8) * i;
    const x1 = W * 0.5 + (x0 - W * 0.5) * 1.6;
    ctx.beginPath();
    ctx.moveTo(x0, G);
    ctx.lineTo(x1, H + 20);
    ctx.stroke();
  }

  // welcome banner above door
  ctx.save();
  ctx.translate(dx + dw / 2, dy - (P ? 46 : 40));
  ctx.rotate(-0.01);
  const bw2 = Math.min(dw * 0.92, 620);
  ctx.fillStyle = "#FFF6E5";
  roundRect(ctx, -bw2 / 2, -30, bw2, 60, 14);
  ctx.fill();
  ctx.strokeStyle = "#E8503A";
  ctx.lineWidth = 7;
  ctx.stroke();
  ctx.fillStyle = "#1B2A4A";
  ctx.font = `700 ${P ? 30 : 34}px Fredoka, sans-serif`;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("TINY ENCOUNTERS HANGAR", 0, 2);
  ctx.restore();
  // crates near wall (right bottom in landscape)
  if (!P) {
    ctx.save();
    ctx.translate(W * 0.93, G + 6);
    for (const [cx, cy, cs, col] of [[0, 0, 0.9, "#C98A3B"], [-84, 0, 0.74, "#B77A2E"], [-30, -68, 0.66, "#D19A4A"]]) {
      ctx.fillStyle = col;
      roundRect(ctx, cx - 60 * cs, cy - 80 * cs, 120 * cs, 80 * cs, 8);
      ctx.fill();
      ctx.strokeStyle = "#7A4F28";
      ctx.lineWidth = 6;
      ctx.stroke();
      ctx.beginPath();
      ctx.moveTo(cx - 60 * cs, cy - 80 * cs);
      ctx.lineTo(cx + 60 * cs, cy);
      ctx.moveTo(cx + 60 * cs, cy - 80 * cs);
      ctx.lineTo(cx - 60 * cs, cy);
      ctx.stroke();
    }
    ctx.restore();
  }
}

// ---------------------------------------------------------------------------
// AIRFIELD — runway, windsock, control tower
// ---------------------------------------------------------------------------
function airfield(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("airfield", P, H);
  const horizon = G - (P ? 250 : 210);
  skyGradient(ctx, W, H, [
    [0, "#5FB2EE"],
    [0.5, "#A9DDFA"],
    [0.82, "#E9F7FF"],
    [1, "#FFF3D6"],
  ]);
  drawSun(ctx, W * 0.16, H * (P ? 0.11 : 0.16), P ? 56 : 66, t);
  cloudLayer(ctx, W, H, t, cam.x, [[0.1, 0, 1.1, 0.2], [0.42, -0.06, 0.8, 1.7], [0.7, 0.02, 1.25, 2.5], [0.9, -0.03, 0.7, 3.3]], horizon - 90, P ? 0.85 : 1.0);

  // distant mountains
  ctx.save();
  ctx.translate(-cam.x * 0.1, 0);
  const mts = [
    [0.05, 190, "#7C9BC4"], [0.2, 260, "#89A8D0"], [0.36, 170, "#94B3D8"], [0.55, 230, "#8AA9D2"], [0.74, 190, "#94B3D8"], [0.9, 250, "#89A8D0"],
  ];
  for (const [fx, hgt, col] of mts) {
    const mx = fx * W;
    const mh = (hgt / 1080) * H * (P ? 0.8 : 1);
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(mx - mh * 0.9, horizon + 10);
    ctx.lineTo(mx, horizon - mh);
    ctx.lineTo(mx + mh * 0.95, horizon + 10);
    ctx.closePath();
    ctx.fill();
    // snow cap
    ctx.fillStyle = "rgba(255,255,255,0.75)";
    ctx.beginPath();
    ctx.moveTo(mx - mh * 0.22, horizon - mh * 0.72);
    ctx.lineTo(mx, horizon - mh);
    ctx.lineTo(mx + mh * 0.23, horizon - mh * 0.73);
    ctx.lineTo(mx + mh * 0.08, horizon - mh * 0.66);
    ctx.lineTo(mx - mh * 0.04, horizon - mh * 0.74);
    ctx.lineTo(mx - mh * 0.12, horizon - mh * 0.66);
    ctx.closePath();
    ctx.fill();
  }
  // distant treeline
  ctx.fillStyle = "#6FAE7A";
  ctx.beginPath();
  ctx.moveTo(-100, horizon + 30);
  for (let x = -100; x <= W + 200; x += 70) {
    ctx.quadraticCurveTo(x + 35, horizon - 26 + Math.sin(x * 0.01) * 12, x + 70, horizon + 18);
  }
  ctx.lineTo(W + 200, horizon + 90);
  ctx.lineTo(-100, horizon + 90);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // grass field
  const gg = ctx.createLinearGradient(0, horizon, 0, H);
  gg.addColorStop(0, "#8AD27A");
  gg.addColorStop(1, "#5AA85E");
  ctx.fillStyle = gg;
  ctx.fillRect(-50, horizon + 14, W + 100, H - horizon);

  // control tower + small hangar on horizon (left landscape / right portrait)
  ctx.save();
  ctx.translate(-cam.x * 0.22, 0);
  if (P) {
    drawControlTower(ctx, W * 0.83, horizon + 22, 0.86, t);
    drawWindsock(ctx, W * 0.14, horizon + 150, 0.9, t, 1);
  } else {
    drawControlTower(ctx, W * 0.86, horizon + 30, 1.05, t);
    // small hangar
    ctx.fillStyle = "#E9E2D2";
    roundRect(ctx, W * 0.07, horizon - 44, 200, 74, 26);
    ctx.fill();
    ctx.strokeStyle = "#9A927E";
    ctx.lineWidth = 5;
    ctx.stroke();
    ctx.fillStyle = "#5A6B85";
    roundRect(ctx, W * 0.07 + 44, horizon - 16, 112, 46, 6);
    ctx.fill();
    drawWindsock(ctx, W * 0.29, horizon + 60, 0.9, t, 1);
  }
  ctx.restore();

  // runway (perspective trapezoid)
  const midX = P ? W * 0.5 : W * 0.5;
  const topY = horizon + (P ? 40 : 34);
  const botY = H + 60;
  const topW = P ? W * 0.1 : W * 0.16;
  const botW = P ? W * 1.15 : W * 1.0;
  ctx.fillStyle = "#5A677B";
  ctx.beginPath();
  ctx.moveTo(midX - topW, topY);
  ctx.lineTo(midX + topW, topY);
  ctx.lineTo(midX + botW * 0.62, botY);
  ctx.lineTo(midX - botW * 0.62, botY);
  ctx.closePath();
  ctx.fill();
  // runway edge lines
  ctx.strokeStyle = "rgba(255,255,255,0.85)";
  ctx.lineWidth = P ? 7 : 9;
  ctx.beginPath();
  ctx.moveTo(midX - topW + 10, topY);
  ctx.lineTo(midX - botW * 0.6, botY);
  ctx.moveTo(midX + topW - 10, topY);
  ctx.lineTo(midX + botW * 0.6, botY);
  ctx.stroke();
  // centre dashes in perspective
  ctx.fillStyle = "rgba(255,255,255,0.9)";
  for (let i = 0; i < 7; i++) {
    const k0 = i / 7;
    const k1 = k0 + 0.055;
    const y0 = lerp(topY, botY, k0 * k0 * 1.2 + k0 * 0.2);
    const y1 = lerp(topY, botY, (k0 + 0.05) * k0 * 0.9 + k1 * 0.36);
    const w0 = lerp(2, 16, k0 * k0 * 1.4 + 0.05);
    ctx.beginPath();
    ctx.moveTo(midX - w0, y0);
    ctx.lineTo(midX + w0, y0);
    ctx.lineTo(midX + w0 * 1.25, y1);
    ctx.lineTo(midX - w0 * 1.25, y1);
    ctx.closePath();
    ctx.fill();
  }
  // threshold stripes near bottom
  ctx.fillStyle = "rgba(255,255,255,0.85)";
  const ty = P ? H * 0.86 : H * 0.9;
  for (let i = -2; i <= 2; i++) {
    const x = midX + i * (P ? 72 : 90);
    ctx.fillRect(x - (P ? 12 : 16), ty, P ? 24 : 32, P ? 110 : 80);
  }
}

// ---------------------------------------------------------------------------
// WINDY COAST — Captain Gale's cliff, lighthouse and sea
// ---------------------------------------------------------------------------
function coast(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("coast", P, H);
  const seaTop = G - (P ? 360 : 320);
  skyGradient(ctx, W, H, [
    [0, "#58AEEA"],
    [0.42, "#9FD9F8"],
    [0.72, "#FFE9C4"],
    [1, "#FFF6E0"],
  ]);
  drawSun(ctx, W * 0.24, H * (P ? 0.2 : 0.26), P ? 64 : 78, t, "#FFD98A");
  cloudLayer(ctx, W, H, t, cam.x, [[0.08, 0, 1.2, 0.4], [0.45, -0.05, 0.9, 1.5], [0.75, 0.03, 1.3, 2.4]], seaTop - 110, P ? 0.95 : 1.1, "#FFFFFF", 0.92, 10);

  // sea
  const sg = ctx.createLinearGradient(0, seaTop, 0, H);
  sg.addColorStop(0, "#4AA8D8");
  sg.addColorStop(0.4, "#2F8FC8");
  sg.addColorStop(1, "#1F6FA8");
  ctx.fillStyle = sg;
  ctx.fillRect(-50, seaTop, W + 100, H - seaTop + 50);
  // horizon glow
  ctx.fillStyle = "rgba(255,255,255,0.35)";
  ctx.fillRect(-50, seaTop, W + 100, 6);
  // sun reflection
  for (let i = 0; i < 9; i++) {
    const w = 120 - i * 9 + Math.sin(t * 2 + i) * 12;
    ctx.fillStyle = withAlpha("#FFE9A8", 0.35 - i * 0.03);
    ctx.beginPath();
    ctx.ellipse(W * 0.24 + Math.sin(t * 1.3 + i * 0.8) * 10, seaTop + 18 + i * 22, w, 5, 0, 0, TAU);
    ctx.fill();
  }
  // animated wave strokes
  const rng = R("coast-waves");
  for (let i = 0; i < 26; i++) {
    const fx = rng();
    const fy = rng();
    const len = (P ? 50 : 70) + rng() * 70;
    const x = fx * W + Math.sin(t * 1.1 + i) * 18;
    const y = seaTop + 26 + fy * (H - seaTop - 60);
    ctx.strokeStyle = withAlpha("#FFFFFF", 0.22 + 0.15 * Math.sin(t * 2 + i));
    ctx.lineWidth = 4;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x - len / 2, y);
    ctx.quadraticCurveTo(x, y - 7, x + len / 2, y);
    ctx.stroke();
  }
  // distant headland
  ctx.fillStyle = "#6E9BB5";
  ctx.beginPath();
  ctx.moveTo(-100, seaTop + 10);
  ctx.quadraticCurveTo(W * 0.5, seaTop - (P ? 120 : 90), W + 100, seaTop + 14);
  ctx.closePath();
  ctx.fill();
  // little sailboat
  ctx.save();
  ctx.translate(W * (P ? 0.26 : 0.4) + Math.sin(t * 0.5) * 14, seaTop + 68 + Math.sin(t * 1.8) * 4);
  ctx.fillStyle = "#FFF6E5";
  ctx.beginPath();
  ctx.moveTo(-22, 0); ctx.lineTo(22, 0); ctx.lineTo(14, 12); ctx.lineTo(-14, 12); ctx.closePath(); ctx.fill();
  ctx.fillStyle = "#FF8C66";
  ctx.beginPath();
  ctx.moveTo(0, -34); ctx.lineTo(20, -4); ctx.lineTo(0, -4); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = "#7A4F28"; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(0, -34); ctx.lineTo(0, 0); ctx.stroke();
  ctx.restore();

  // foreground cliff (right side landscape; right half portrait)
  const cliffX = P ? W * 0.62 : W * 0.76;
  const cliffTop = G - (P ? 40 : 30);
  ctx.fillStyle = "#8B6B4A";
  ctx.beginPath();
  ctx.moveTo(cliffX, H + 60);
  ctx.quadraticCurveTo(cliffX - 60, G + 160, cliffX + 10, cliffTop);
  ctx.quadraticCurveTo(W + 200, cliffTop - 30, W + 200, cliffTop);
  ctx.lineTo(W + 200, H + 60);
  ctx.closePath();
  ctx.fill();
  // rock strata lines
  ctx.strokeStyle = "rgba(60,40,20,0.28)";
  ctx.lineWidth = 6;
  for (let i = 0; i < 4; i++) {
    ctx.beginPath();
    ctx.moveTo(cliffX - 10 + i * 8, cliffTop + 60 + i * 70);
    ctx.quadraticCurveTo(cliffX + 140, cliffTop + 40 + i * 70, W + 120, cliffTop + 80 + i * 70);
    ctx.stroke();
  }
  // grass on cliff top
  ctx.fillStyle = "#7BC96F";
  ctx.beginPath();
  ctx.moveTo(cliffX + 10, cliffTop + 10);
  ctx.quadraticCurveTo(W * 0.88, cliffTop - 16, W + 200, cliffTop - 6);
  ctx.lineTo(W + 200, cliffTop + 36);
  ctx.quadraticCurveTo(W * 0.9, cliffTop + 26, cliffX + 26, cliffTop + 46);
  ctx.closePath();
  ctx.fill();
  drawLighthouse(ctx, P ? W * 0.82 : W * 0.9, cliffTop - 2, P ? 0.78 : 0.95, t);

  // main foreground ground (left part where characters stand)
  const gg = ctx.createLinearGradient(0, G - 20, 0, H);
  gg.addColorStop(0, "#84D272");
  gg.addColorStop(1, "#4E9E55");
  ctx.fillStyle = gg;
  ctx.beginPath();
  ctx.moveTo(-100, G + 20);
  ctx.quadraticCurveTo(cliffX * 0.5, G - 24, cliffX + 20, cliffTop + 26);
  ctx.lineTo(cliffX + 10, H + 60);
  ctx.lineTo(-100, H + 60);
  ctx.closePath();
  ctx.fill();
  // wind streak lines blowing across sky
  ctx.save();
  ctx.translate(-cam.x * 0.5, 0);
  for (let i = 0; i < 5; i++) {
    const ph = ((t * 0.22 + i * 0.21) % 1);
    const x = -200 + ph * (W + 500);
    const y = H * (0.2 + i * 0.09) + Math.sin(t * 2 + i) * 14;
    ctx.strokeStyle = withAlpha("#FFFFFF", 0.35 * Math.sin(ph * Math.PI));
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 70, y - 16, x + 150, y + 4);
    ctx.stroke();
  }
  ctx.restore();

  const grng = R("coast-fg");
  for (let i = 0; i < (P ? 8 : 12); i++) {
    const fx = grng() * (cliffX / W) * 0.9;
    const fy = G + 24 + grng() * (H - G - 30);
    drawGrassTuft(ctx, fx * W, fy, 1.1 + grng() * 0.5, "#4FA34C", t);
    if (i % 2 === 0) drawFlower(ctx, fx * W + 40, fy + 8, 0.9, "#FFD166", t);
  }
}

// ---------------------------------------------------------------------------
// CLOUD CANYON — high-altitude sky
// ---------------------------------------------------------------------------
function cloudcanyon(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("cloudcanyon", P, H);
  skyGradient(ctx, W, H, [
    [0, "#2F7FD6"],
    [0.35, "#58AEEA"],
    [0.68, "#A9DDFA"],
    [1, "#E8F7FF"],
  ]);
  drawSun(ctx, W * 0.78, H * (P ? 0.1 : 0.14), P ? 66 : 76, t);
  // high cirrus
  cloudLayer(ctx, W, H, t * 1.6, cam.x, [[0.1, 0.05, 0.6, 0.2], [0.55, 0.02, 0.5, 1.1], [0.85, 0.1, 0.7, 2.0]], H * 0.2, P ? 0.8 : 0.9, "#FFFFFF", 0.5, 16);

  // distant mountains peeking through the cloud sea
  ctx.save();
  ctx.translate(-cam.x * 0.12, 0);
  const mts = [[0.2, 150, "#6F97C9"], [0.42, 210, "#7FA5D2"], [0.62, 160, "#8DB0D9"], [0.82, 200, "#7FA5D2"]];
  for (const [fx, hgt, col] of mts) {
    const mx = fx * W;
    const mh = (hgt / 1080) * H;
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.moveTo(mx - mh * 1.0, H * 0.82);
    ctx.lineTo(mx, H * 0.82 - mh);
    ctx.lineTo(mx + mh * 1.05, H * 0.82);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(255,255,255,0.8)";
    ctx.beginPath();
    ctx.moveTo(mx - mh * 0.22, H * 0.82 - mh * 0.74);
    ctx.lineTo(mx, H * 0.82 - mh);
    ctx.lineTo(mx + mh * 0.23, H * 0.82 - mh * 0.74);
    ctx.lineTo(mx + mh * 0.06, H * 0.82 - mh * 0.67);
    ctx.lineTo(mx - mh * 0.1, H * 0.82 - mh * 0.72);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // canyon cloud walls (left & right)
  ctx.save();
  ctx.translate(-cam.x * 0.3, 0);
  const lx = P ? W * 0.02 : W * 0.06;
  const rx = P ? W * 0.95 : W * 0.93;
  for (let i = 0; i < 5; i++) {
    const y = H * (0.28 + i * 0.115);
    drawCloud(ctx, lx - 30 + Math.sin(t * 0.4 + i) * 10, y, (P ? 1.5 : 1.9) + i * 0.22, "#FFFFFF", 0.96, i);
    drawCloud(ctx, rx + 40 - Math.sin(t * 0.4 + i + 2) * 10, y + 30, (P ? 1.5 : 1.9) + i * 0.22, "#FFFFFF", 0.96, i + 5);
  }
  ctx.restore();

  // cloud floor along the bottom
  ctx.save();
  ctx.translate(-cam.x * 0.42, 0);
  const n = P ? 5 : 8;
  for (let i = 0; i < n; i++) {
    const x = (i / (n - 1)) * (W + 300) - 150 + Math.sin(t * 0.35 + i) * 14;
    drawCloud(ctx, x, H * (P ? 0.9 : 0.92) + (i % 2) * 30, P ? 2.1 : 2.5, "#FFFFFF", 0.98, i + 9);
  }
  ctx.restore();
  // soft light rays
  ctx.save();
  const rg = ctx.createRadialGradient(W * 0.78, H * 0.12, 20, W * 0.78, H * 0.12, H * 0.7);
  rg.addColorStop(0, "rgba(255,248,220,0.35)");
  rg.addColorStop(1, "rgba(255,248,220,0)");
  ctx.fillStyle = rg;
  ctx.fillRect(0, 0, W, H);
  ctx.restore();
}

// ---------------------------------------------------------------------------
// WING LAB — zoomed-in science environment (indigo blueprint world)
// ---------------------------------------------------------------------------
function winglab(ctx, o) {
  const { W, H, P, t, cam } = o;
  const g = ctx.createRadialGradient(W * 0.5, H * 0.46, 60, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
  g.addColorStop(0, "#28407E");
  g.addColorStop(0.55, "#1A2C5E");
  g.addColorStop(1, "#0C1738");
  ctx.fillStyle = g;
  ctx.fillRect(-100, -100, W + 200, H + 200);
  // fine dot grid
  ctx.fillStyle = "rgba(140,190,255,0.12)";
  const step = P ? 54 : 60;
  for (let y = 40; y < H; y += step) {
    for (let x = 30; x < W; x += step) {
      ctx.beginPath();
      ctx.arc(x, y, 2.4, 0, TAU);
      ctx.fill();
    }
  }
  // soft blueprint rings
  ctx.save();
  ctx.translate(W * 0.5, H * 0.47);
  ctx.strokeStyle = "rgba(120,190,255,0.10)";
  ctx.lineWidth = 3;
  for (const r of [0.3, 0.48, 0.66]) {
    ctx.beginPath();
    ctx.arc(0, 0, Math.min(W, H) * r, 0, TAU);
    ctx.stroke();
  }
  ctx.rotate(t * 0.02);
  ctx.strokeStyle = "rgba(120,190,255,0.08)";
  for (let i = 0; i < 6; i++) {
    ctx.rotate(Math.PI / 3);
    ctx.beginPath();
    ctx.moveTo(Math.min(W, H) * 0.2, 0);
    ctx.lineTo(Math.min(W, H) * 0.7, 0);
    ctx.stroke();
  }
  ctx.restore();
  // vignette
  const vg = ctx.createRadialGradient(W * 0.5, H * 0.5, Math.min(W, H) * 0.45, W * 0.5, H * 0.5, Math.max(W, H) * 0.75);
  vg.addColorStop(0, "rgba(0,0,0,0)");
  vg.addColorStop(1, "rgba(4,8,24,0.65)");
  ctx.fillStyle = vg;
  ctx.fillRect(0, 0, W, H);
  // faint drifting particles
  const rng = R("winglab-p");
  for (let i = 0; i < 26; i++) {
    const x = ((rng() * W + t * (8 + rng() * 14)) % W + W) % W;
    const y = rng() * H;
    ctx.fillStyle = withAlpha("#8FE3FF", 0.12 + 0.1 * Math.sin(t + i));
    ctx.beginPath();
    ctx.arc(x, y, 2 + rng() * 2, 0, TAU);
    ctx.fill();
  }
}

// ---------------------------------------------------------------------------
// WIND TUNNEL — Tilly's bright test lab
// ---------------------------------------------------------------------------
function windtunnel(ctx, o) {
  const { W, H, P, t, cam } = o;
  const G = ENV_GROUND("windtunnel", P, H);
  // wall
  const wall = ctx.createLinearGradient(0, 0, 0, G);
  wall.addColorStop(0, "#E9F3FA");
  wall.addColorStop(1, "#D6E6F2");
  ctx.fillStyle = wall;
  ctx.fillRect(-100, -100, W + 200, H + 200);
  // wall panel lines
  ctx.strokeStyle = "rgba(63,143,214,0.14)";
  ctx.lineWidth = 4;
  for (let x = 0; x < W; x += P ? 120 : 160) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, G);
    ctx.stroke();
  }
  // floor
  const fg = ctx.createLinearGradient(0, G, 0, H);
  fg.addColorStop(0, "#B7C6D6");
  fg.addColorStop(1, "#8FA3B8");
  ctx.fillStyle = fg;
  ctx.fillRect(-50, G, W + 100, H - G + 50);
  ctx.fillStyle = "rgba(255,255,255,0.5)";
  ctx.fillRect(-50, G, W + 100, 7);
  // hazard stripes on floor edge
  ctx.save();
  ctx.beginPath();
  ctx.rect(-50, G + 14, W + 100, 22);
  ctx.clip();
  for (let x = -60; x < W + 80; x += 70) {
    ctx.fillStyle = "#FFD166";
    ctx.beginPath();
    ctx.moveTo(x, G + 36);
    ctx.lineTo(x + 34, G + 14);
    ctx.lineTo(x + 70, G + 14);
    ctx.lineTo(x + 36, G + 36);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = "#2B3A55";
  ctx.globalCompositeOperation = "destination-over";
  ctx.fillRect(-50, G + 14, W + 100, 22);
  ctx.restore();

  // test chamber (big rounded glass tube)
  const cx = P ? W * 0.5 : W * 0.54;
  const cy = P ? H * 0.44 : H * 0.46;
  const cw = P ? W * 0.86 : W * 0.62;
  const ch = P ? H * 0.26 : H * 0.42;
  ctx.save();
  // outer frame
  ctx.fillStyle = "#4A5A72";
  roundRect(ctx, cx - cw / 2 - 16, cy - ch / 2 - 16, cw + 32, ch + 32, 70);
  ctx.fill();
  // glass
  const glass = ctx.createLinearGradient(0, cy - ch / 2, 0, cy + ch / 2);
  glass.addColorStop(0, "rgba(214,240,255,0.92)");
  glass.addColorStop(0.5, "rgba(170,222,250,0.85)");
  glass.addColorStop(1, "rgba(126,196,236,0.9)");
  ctx.fillStyle = glass;
  roundRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 58);
  ctx.fill();
  ctx.strokeStyle = "#2B3A55";
  ctx.lineWidth = 8;
  ctx.stroke();
  // grid lines inside chamber
  ctx.save();
  roundRect(ctx, cx - cw / 2, cy - ch / 2, cw, ch, 58);
  ctx.clip();
  ctx.strokeStyle = "rgba(63,143,214,0.18)";
  ctx.lineWidth = 3;
  for (let x = cx - cw / 2 + 60; x < cx + cw / 2; x += 70) {
    ctx.beginPath();
    ctx.moveTo(x, cy - ch / 2);
    ctx.lineTo(x, cy + ch / 2);
    ctx.stroke();
  }
  for (let y = cy - ch / 2 + 60; y < cy + ch / 2; y += 70) {
    ctx.beginPath();
    ctx.moveTo(cx - cw / 2, y);
    ctx.lineTo(cx + cw / 2, y);
    ctx.stroke();
  }
  ctx.restore();
  // glass highlight
  ctx.strokeStyle = "rgba(255,255,255,0.55)";
  ctx.lineWidth = 12;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(cx - cw / 2 + 54, cy - ch / 2 + 44);
  ctx.quadraticCurveTo(cx - cw / 2 + 120, cy - ch / 2 + 16, cx - cw / 2 + 230, cy - ch / 2 + 14);
  ctx.stroke();
  ctx.restore();

  // fan housing on the left of the chamber
  const fx = cx - cw / 2 - (P ? 40 : 70);
  const fy = cy;
  const fr = P ? 82 : 118;
  ctx.save();
  ctx.fillStyle = "#3B4A63";
  ctx.beginPath();
  ctx.arc(fx, fy, fr + 16, 0, TAU);
  ctx.fill();
  ctx.fillStyle = "#1E2B44";
  ctx.beginPath();
  ctx.arc(fx, fy, fr, 0, TAU);
  ctx.fill();
  // spinning blades
  ctx.save();
  ctx.translate(fx, fy);
  ctx.rotate(t * 9);
  for (let i = 0; i < 5; i++) {
    ctx.rotate(TAU / 5);
    ctx.fillStyle = "#8FD3F4";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(fr * 0.5, -fr * 0.32, fr * 0.9, -fr * 0.08);
    ctx.quadraticCurveTo(fr * 0.5, fr * 0.12, 0, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(fx, fy, fr * 0.22, 0, TAU);
  ctx.fill();
  ctx.restore();
}

const PAINTERS = { meadow, hangar, airfield, coast, cloudcanyon, winglab, windtunnel };

export function drawEnvironment(ctx, name, o) {
  const fn = PAINTERS[name];
  if (!fn) {
    ctx.fillStyle = "#FFF6E5";
    ctx.fillRect(0, 0, o.W, o.H);
    return;
  }
  ctx.save();
  fn(ctx, o);
  ctx.restore();
}
