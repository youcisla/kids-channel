// concepts.js — original vector concept illustrations for WonderSprouts concept scenes.
// Every drawing is deterministic Canvas 2D in a 900x640 design box centred on (0,0).
// The renderer draws a paper card first, then calls the topic painter with { t, rev }.
import { TAU, clamp, lerp, smoothstep, withAlpha, roundRect, starPath } from "./tiny.js";

const INK = "#1B2A4A", PAPER = "#FFFDF6", SUN = "#FFD166", CORAL = "#E8503A", TEAL = "#2EC4B6",
  TEAL_D = "#177E78", PLUM = "#6B4E9B", SKY = "#3F8FD6", SKY_L = "#8FD3F4",
  LEAF = "#7BC96F", BROWN = "#8A5A2B", SLATE = "#3B4A63", ICE = "#DFF6FF", WHITE = "#FFFFFF";

function st(ctx, fill, stroke = INK, lw = 6) {
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke && lw > 0) { ctx.strokeStyle = stroke; ctx.lineWidth = lw; ctx.lineJoin = "round"; ctx.lineCap = "round"; ctx.stroke(); }
}
function circ(ctx, x, y, r, fill, stroke = INK, lw = 6) { ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); st(ctx, fill, stroke, lw); }
function ell(ctx, x, y, rx, ry, fill, stroke = INK, lw = 6, rot = 0) { ctx.beginPath(); ctx.ellipse(x, y, rx, ry, rot, 0, TAU); st(ctx, fill, stroke, lw); }
function rct(ctx, x, y, w, h, r, fill, stroke = INK, lw = 6) { roundRect(ctx, x, y, w, h, r); st(ctx, fill, stroke, lw); }
function seg(ctx, x1, y1, x2, y2, color, lw = 8) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.stroke(); ctx.restore();
}
function curve(ctx, pts, color, lw) {
  ctx.save(); ctx.beginPath(); ctx.moveTo(pts[0][0], pts[0][1]);
  for (let i = 1; i < pts.length - 1; i++) {
    const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2;
    ctx.quadraticCurveTo(pts[i][0], pts[i][1], mx, my);
  }
  ctx.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
  ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.lineJoin = "round"; ctx.stroke(); ctx.restore();
}
function arrow(ctx, x1, y1, x2, y2, color, lw = 12, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= clamp(alpha);
  const ang = Math.atan2(y2 - y1, x2 - x1);
  const hd = Math.max(26, lw * 2.4);
  const bx = x2 - Math.cos(ang) * hd, by = y2 - Math.sin(ang) * hd;
  ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(bx, by); ctx.strokeStyle = color; ctx.lineWidth = lw; ctx.lineCap = "round"; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x2, y2);
  ctx.lineTo(bx + Math.cos(ang + Math.PI / 2) * hd * 0.55, by + Math.sin(ang + Math.PI / 2) * hd * 0.55);
  ctx.lineTo(bx + Math.cos(ang - Math.PI / 2) * hd * 0.55, by + Math.sin(ang - Math.PI / 2) * hd * 0.55);
  ctx.closePath(); ctx.fillStyle = color; ctx.fill(); ctx.restore();
}
function sun(ctx, x, y, r, t) {
  ctx.save(); ctx.translate(x, y);
  for (let i = 0; i < 12; i++) {
    const a = (i * TAU) / 12 + t * 0.15;
    seg(ctx, Math.cos(a) * (r + 14), Math.sin(a) * (r + 14), Math.cos(a) * (r + 38), Math.sin(a) * (r + 38), SUN, 11);
  }
  circ(ctx, 0, 0, r, SUN, INK, 7);
  circ(ctx, -r * 0.28, -r * 0.28, r * 0.2, "rgba(255,255,255,0.55)", null, 0);
  ctx.restore();
}
function cloud(ctx, x, y, s, fill = "#DCE6F5", stroke = INK, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= clamp(alpha);
  ctx.beginPath();
  ctx.arc(-84, 18, 56, Math.PI * 0.5, Math.PI * 1.5);
  ctx.arc(-34, -26, 66, Math.PI * 1.02, Math.PI * 1.98);
  ctx.arc(46, -16, 62, Math.PI * 1.2, Math.PI * 1.86);
  ctx.arc(90, 22, 48, Math.PI * 1.45, Math.PI * 0.5);
  ctx.closePath();
  st(ctx, fill, stroke, 7);
  ctx.restore();
}
function drop(ctx, x, y, s, color = SKY, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= clamp(alpha);
  ctx.beginPath(); ctx.moveTo(0, -1.5 * s);
  ctx.bezierCurveTo(0.95 * s, -0.2 * s, 1.1 * s, 0.55 * s, 0, 1.25 * s);
  ctx.bezierCurveTo(-1.1 * s, 0.55 * s, -0.95 * s, -0.2 * s, 0, -1.5 * s);
  ctx.closePath(); st(ctx, color, INK, 4);
  ctx.restore();
}
function heartPath(ctx, x, y, s) {
  ctx.beginPath(); ctx.moveTo(x, y + 0.95 * s);
  ctx.bezierCurveTo(x - 1.65 * s, y - 0.1 * s, x - 0.95 * s, y - 1.15 * s, x, y - 0.35 * s);
  ctx.bezierCurveTo(x + 0.95 * s, y - 1.15 * s, x + 1.65 * s, y - 0.1 * s, x, y + 0.95 * s);
  ctx.closePath();
}
function spark(ctx, x, y, r, color, alpha = 1) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= clamp(alpha); ctx.fillStyle = color;
  starPath(ctx, x, y, r, 4, 0.36); ctx.fill(); ctx.restore();
}

// 1 — Why don't trains fall off the track?
function trains(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  for (let i = 0; i < 9; i++) rct(ctx, -392 + i * 96, 192, 48, 28, 8, "#9A6B3F", INK, 5);
  rct(ctx, -412, 166, 824, 18, 9, "#C9D3E3", INK, 6);
  const by = -150 + Math.sin(t * 1.6) * 4;
  rct(ctx, -300, by, 480, 170, 34, CORAL, INK, 8);
  rct(ctx, -272, by + 26, 120, 82, 18, "#FFE9B8", INK, 5);
  rct(ctx, -122, by + 26, 120, 82, 18, "#FFE9B8", INK, 5);
  rct(ctx, 28, by + 26, 120, 82, 18, "#FFE9B8", INK, 5);
  circ(ctx, -205, by - 18, 16, SUN, INK, 5);
  const wy = 78, wr = 112;
  circ(ctx, 0, wy, wr, "#E4EAF3", INK, 8);
  for (let i = 0; i < 8; i++) { const an = t * 2.2 + (i * TAU) / 8; seg(ctx, 0, wy, Math.cos(an) * wr * 0.5, wy + Math.sin(an) * wr * 0.5, "#7F8CA3", 9); }
  circ(ctx, 0, wy, wr * 0.55, "#C9D3E3", INK, 6);
  circ(ctx, 0, wy, 22, "#7F8CA3", INK, 5);
  ctx.save();
  ctx.beginPath(); ctx.arc(0, wy, wr + 11, 0.1 * Math.PI, 0.9 * Math.PI);
  ctx.strokeStyle = withAlpha(TEAL, 0.35 + 0.65 * Math.max(a, c)); ctx.lineWidth = 15 + 5 * Math.sin(t * 5) * c; ctx.lineCap = "round"; ctx.stroke();
  ctx.restore();
  arrow(ctx, 268, 36, 150, 172, TEAL_D, 12, b);
  for (let i = 0; i < 3; i++) spark(ctx, 195 + i * 38, 205 - i * 24, 16, SUN, c * (0.6 + 0.4 * Math.sin(t * 6 + i)));
}

// 2 — Why is the sky blue?
function sky_blue(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  sun(ctx, -300, -176, 70, t);
  const cx = 70, cy = -10;
  ctx.save(); ctx.globalAlpha *= 0.25 * b; circ(ctx, cx, cy, 250, SKY_L, null, 0); ctx.restore();
  for (let i = 0; i < 3; i++) seg(ctx, -216, -150 + i * 30, 26, -46 + i * 26, withAlpha(SUN, 0.9), 11);
  ctx.save(); ctx.globalAlpha *= b;
  for (let i = 0; i < 18; i++) {
    const an = (i * TAU) / 18 + 0.12;
    const len = 96 + (i % 3) * 34 + Math.sin(t * 3 + i) * 10;
    const col = [SKY, "#6BB7F2", TEAL][i % 3];
    arrow(ctx, cx + Math.cos(an) * 40, cy + Math.sin(an) * 40, cx + Math.cos(an) * (40 + len), cy + Math.sin(an) * (40 + len), col, 8, 1);
  }
  ctx.restore();
  arrow(ctx, 130, -2, 392, 34, CORAL, 11, 0.2 + 0.65 * b);
  circ(ctx, cx, cy, 26, SKY, INK, 7);
  for (let i = 0; i < 3; i++) { const an = t * 1.8 + (i * TAU) / 3; circ(ctx, cx + Math.cos(an) * 46, cy + Math.sin(an) * 46, 11, WHITE, INK, 5); }
  spark(ctx, 180, -210, 26, SUN, 0.5 + 0.5 * Math.sin(t * 3) * c);
}

// 3 — Where does rain come from?
function rain(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  sun(ctx, -312, -196, 58, t);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-412, 172);
  for (let x = -412; x <= 412; x += 40) ctx.lineTo(x, 172 + Math.sin(x * 0.03 + t * 1.8) * 10);
  ctx.lineTo(412, 300); ctx.lineTo(-412, 300); ctx.closePath();
  const g = ctx.createLinearGradient(0, 160, 0, 300); g.addColorStop(0, "#6BC0EF"); g.addColorStop(1, "#2E86C8");
  ctx.fillStyle = g; ctx.fill();
  ctx.strokeStyle = "#2E86C8"; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 3; i++) arrow(ctx, -190 + i * 80, 150, -160 + i * 80, -56 + i * 8, TEAL_D, 10, 0.15 + 0.85 * a);
  cloud(ctx, 120, -120, 1.15, "#DCE6F5", INK, 0.2 + 0.8 * b);
  for (let i = 0; i < 7; i++) {
    const ph = (t * 0.85 + i * 0.17) % 1;
    const x = 24 + i * 42, y = -24 + ph * 186;
    drop(ctx, x, y, 14, SKY, c * (0.25 + 0.75 * Math.sin(Math.PI * clamp(ph))));
  }
  for (let i = 0; i < 3; i++) spark(ctx, 300 + i * 30, 40 + i * 40, 14, TEAL, c * (0.5 + 0.5 * Math.sin(t * 5 + i)));
}

// 4 — How does a submarine dive?
function submarine(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  ctx.save();
  ctx.beginPath(); ctx.rect(-412, -40, 824, 350); ctx.clip();
  ctx.fillStyle = "rgba(143,211,244,0.45)"; ctx.fillRect(-412, -40, 824, 350);
  ctx.restore();
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-412, -40);
  for (let x = -412; x <= 412; x += 36) ctx.lineTo(x, -40 + Math.sin(x * 0.02 + t * 1.6) * 8);
  ctx.strokeStyle = SKY; ctx.lineWidth = 8; ctx.stroke(); ctx.restore();
  const dive = smoothstep(0.25, 1, b) * (1 - smoothstep(0.25, 1, c));
  const y = lerp(-132, 118, dive);
  ctx.save(); ctx.translate(0, y); ctx.rotate(dive * 0.1);
  ell(ctx, -210, 0, 52, 22, SUN, INK, 7);
  rct(ctx, -60, -116, 132, 64, 18, SUN, INK, 7);
  seg(ctx, -20, -116, -20, -152, INK, 9); circ(ctx, -20, -156, 12, CORAL, INK, 5);
  rct(ctx, -232, -70, 464, 140, 70, SUN, INK, 8);
  circ(ctx, -140, 0, 38, "#BDE5FB", INK, 6);
  circ(ctx, -150, -10, 10, "rgba(255,255,255,0.8)", null, 0);
  const fill = clamp(smoothstep(0.2, 1, b) * (1 - clamp(c)));
  for (const tx of [-30, 80]) {
    ctx.save(); ctx.beginPath(); ctx.arc(tx, 0, 36, 0, TAU); ctx.clip();
    circ(ctx, tx, 0, 36, ICE, null, 0);
    if (fill > 0.01) { ctx.fillStyle = withAlpha(SKY, 0.9); ctx.fillRect(tx - 40, 36 - 72 * fill, 80, 72 * fill); }
    ctx.restore(); circ(ctx, tx, 0, 36, null, INK, 6);
  }
  ell(ctx, 244, 0, 16, 48, TEAL_D, INK, 6);
  ctx.restore();
  arrow(ctx, -330, y - 90, -330, y + 40, CORAL, 12, 0.15 + 0.85 * b);
  arrow(ctx, -330, y + 40, -330, y - 90, TEAL_D, 12, c);
  if (c > 0.05) {
    for (let i = 0; i < 6; i++) { const ph = ((t * 0.9 + i * 0.2) % 1); circ(ctx, 180 + i * 26, y - 40 - ph * 150, 9 + (i % 2) * 4, withAlpha(WHITE, 0.85), SKY, 4); }
  }
}

// 5 — Why do we hear thunder after lightning?
function thunder(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  cloud(ctx, -40, -196, 1.35, "#5C6B85", INK);
  cloud(ctx, -230, -146, 0.9, "#73829B", INK);
  const p = 0.75 + 0.25 * a;
  ctx.save(); ctx.translate(-22, -18); ctx.scale(p, p);
  ctx.beginPath(); ctx.moveTo(20, -98); ctx.lineTo(-32, -22); ctx.lineTo(18, 2); ctx.lineTo(-28, 88); ctx.lineTo(10, 150);
  ctx.lineTo(-4, 84); ctx.lineTo(44, 52); ctx.lineTo(-2, 24); ctx.lineTo(48, -56); ctx.closePath();
  st(ctx, SUN, INK, 7); ctx.restore();
  ctx.save(); ctx.globalAlpha *= Math.max(0, b);
  for (let i = 0; i < 4; i++) {
    const r = 70 + i * 74 + ((t * 34) % 74);
    const al = clamp(1 - r / 380);
    ctx.beginPath(); ctx.arc(-16, 10, r, 0, TAU); ctx.strokeStyle = withAlpha("#6BB7F2", al); ctx.lineWidth = 10; ctx.stroke();
  }
  ctx.restore();
  rct(ctx, -410, 232, 820, 52, 14, LEAF, INK, 6);
  for (let i = 0; i < 3; i++) spark(ctx, -300 + i * 60, 250, 16, SUN, 0.6 * a * c);
}

// 6 — How do magnets move a train?
function magnets(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  rct(ctx, -392, 206, 784, 46, 16, SLATE, INK, 7);
  for (let i = 0; i < 7; i++) {
    const x = -344 + i * 100;
    rct(ctx, x, 162, 64, 36, 9, i % 2 ? CORAL : SKY, INK, 5);
    rct(ctx, x + 8, 168, 48, 8, 4, "rgba(255,255,255,0.4)", null, 0);
  }
  const y = -104 + Math.sin(t * 2.1) * 6;
  rct(ctx, -322, y, 644, 152, 44, WHITE, INK, 8);
  rct(ctx, -298, y + 98, 596, 26, 10, TEAL, null, 0);
  for (let i = 0; i < 4; i++) rct(ctx, -286 + i * 148, y + 24, 108, 58, 16, "#BDE5FB", INK, 5);
  for (let i = 0; i < 3; i++) arrow(ctx, -210 + i * 210, 154, -210 + i * 210, y + 160, TEAL_D, 10, 0.15 + 0.85 * b);
  arrow(ctx, -170, 272, 190, 272, CORAL, 13, c);
  for (let i = 0; i < 4; i++) spark(ctx, -300 + i * 200, 148, 14, SUN, c * (0.5 + 0.5 * Math.sin(t * 6 + i)));
}

// 7 — How does soap clean?
function soap(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  const g = ctx.createRadialGradient(-270, -170, 8, -230, -120, 108);
  g.addColorStop(0, "rgba(255,255,255,0.95)"); g.addColorStop(0.55, "#BFEFFF"); g.addColorStop(1, "#8FD3F4");
  circ(ctx, -230, -120, 98, g, TEAL_D, 8);
  ctx.save(); ctx.beginPath(); ctx.arc(-230, -120, 82, Math.PI * 1.05, Math.PI * 1.5); ctx.strokeStyle = "rgba(255,255,255,0.9)"; ctx.lineWidth = 12; ctx.lineCap = "round"; ctx.stroke(); ctx.restore();
  for (const [x, y, r] of [[-64, -212, 24], [-352, -36, 20], [0, -280, 16]]) circ(ctx, x, y, r, "rgba(191,239,255,0.85)", TEAL, 5);
  seg(ctx, 250, 158, 366, 268, SLATE, 34);
  circ(ctx, 110, 20, 196, PAPER, INK, 9);
  ctx.save(); ctx.beginPath(); ctx.arc(110, 20, 186, 0, TAU); ctx.clip();
  ctx.fillStyle = "#EAF6FF"; ctx.fillRect(-90, -180, 400, 400);
  circ(ctx, 110, 66, 60, "#8C6239", INK, 6);
  circ(ctx, 88, 46, 12, "#6B4A28", null, 0); circ(ctx, 134, 82, 16, "#6B4A28", null, 0);
  const p = 0.55 + 0.45 * b;
  for (let i = 0; i < 10; i++) {
    const an = (i * TAU) / 10 + t * 0.08;
    const rr = lerp(160, 96, p);
    const hx = 110 + Math.cos(an) * rr, hy = 66 + Math.sin(an) * rr * 0.96;
    ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * b;
    ctx.beginPath(); ctx.moveTo(hx, hy); ctx.quadraticCurveTo(hx - Math.cos(an) * 18 + Math.sin(t * 4 + i) * 8, hy - Math.sin(an) * 18, 110 + Math.cos(an) * 62, 66 + Math.sin(an) * 60);
    ctx.strokeStyle = "#C9861A"; ctx.lineWidth = 6; ctx.lineCap = "round"; ctx.stroke();
    circ(ctx, hx, hy, 14, TEAL, INK, 5); ctx.restore();
  }
  for (let i = 0; i < 4; i++) spark(ctx, 20 + i * 90, 150 + (i % 2) * 40, 14, SKY_L, c * (0.5 + 0.5 * Math.sin(t * 5 + i)));
  ctx.restore();
}

// 8 — Why does ice float?
function ice_float(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  rct(ctx, -342, -192, 684, 474, 36, "#EAF6FF", INK, 8);
  ctx.save(); roundRect(ctx, -326, 6, 652, 260, 22); ctx.fillStyle = "#7FC8F2"; ctx.fill(); ctx.restore();
  seg(ctx, -326, 6, 326, 6, "#4DA9E0", 8);
  ctx.save(); ctx.translate(-118, -38 + Math.sin(t * 1.9) * 8 + (1 - b) * 24); ctx.rotate(-0.12);
  rct(ctx, -96, -96, 192, 192, 30, ICE, INK, 8);
  rct(ctx, -68, -68, 66, 66, 16, "rgba(255,255,255,0.8)", null, 0);
  ctx.restore();
  arrow(ctx, 12, 128, 12, 16, TEAL_D, 12, 0.15 + 0.85 * b);
  const mp = 0.65 + 0.35 * (0.3 + 0.7 * c);
  ctx.save(); ctx.translate(224, 62); ctx.scale(mp, mp);
  circ(ctx, 0, 0, 122, PAPER, INK, 9);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 112, 0, TAU); ctx.clip();
  ctx.fillStyle = "#EAF6FF"; ctx.fillRect(-130, -130, 260, 260);
  for (let i = 0; i < 9; i++) {
    const gx = -72 + (i % 3) * 72 + Math.sin(t * 1.5 + i) * 4, gy = -66 + Math.floor(i / 3) * 66;
    circ(ctx, gx, gy, 17, SKY_L, INK, 5); circ(ctx, gx - 6, gy - 5, 6, WHITE, null, 0);
  }
  ctx.restore(); ctx.restore();
}

// 9 — Why do birds have beaks like tools?
function beakHead(ctx, x, y, kind, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= alpha;
  circ(ctx, 0, 0, 76, "#5AA9E6", INK, 7);
  circ(ctx, 18, -18, 21, WHITE, INK, 5); circ(ctx, 24, -17, 9, INK, null, 0);
  ctx.save(); ctx.translate(58, 4);
  if (kind === "cracker") {
    ctx.beginPath(); ctx.moveTo(-4, -20); ctx.quadraticCurveTo(80, -26, 96, 10); ctx.quadraticCurveTo(56, 40, -4, 30); ctx.closePath(); st(ctx, SUN, INK, 6);
    ctx.beginPath(); ctx.moveTo(46, -2); ctx.lineTo(62, 6); ctx.lineTo(46, 14); ctx.closePath(); st(ctx, CORAL, INK, 4);
  } else if (kind === "probe") {
    ctx.beginPath(); ctx.moveTo(-4, -10); ctx.quadraticCurveTo(80, -6, 130, 16); ctx.quadraticCurveTo(70, 26, -4, 20); ctx.closePath(); st(ctx, SUN, INK, 6);
  } else {
    ctx.beginPath(); ctx.moveTo(-4, -16); ctx.quadraticCurveTo(76, -18, 118, 4); ctx.quadraticCurveTo(76, 34, -4, 34); ctx.closePath(); st(ctx, SUN, INK, 6);
    seg(ctx, 8, 8, 96, 10, "#C9861A", 4);
  }
  ctx.restore(); ctx.restore();
}
function bird_beaks(ctx, o) {
  const { rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  beakHead(ctx, -240, -34, "cracker", 0.25 + 0.75 * a);
  beakHead(ctx, -10, 72, "probe", 0.25 + 0.75 * b);
  beakHead(ctx, 198, -28, "scoop", 0.25 + 0.75 * c);
}

// 10 — How did T. rex use tiny arms?
function trex_arms(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  ctx.save(); ctx.translate(6, 26);
  curve(ctx, [[-150, 50], [-270, 10], [-372, -14]], INK, 74);
  curve(ctx, [[-150, 50], [-270, 10], [-372, -14]], "#63B36B", 58);
  for (const lx of [-70, 42]) {
    curve(ctx, [[lx, 60], [lx - 18, 160], [lx + 18, 250]], INK, 82);
    curve(ctx, [[lx, 60], [lx - 18, 160], [lx + 18, 250]], "#4F9E59", 66);
    rct(ctx, lx - 16, 240, 86, 30, 12, "#3E8E4F", INK, 6);
  }
  ell(ctx, 0, 24, 172, 112, "#63B36B", INK, 8);
  ell(ctx, 160, -96, 100, 76, "#63B36B", INK, 8);
  ctx.save(); ctx.beginPath(); ctx.moveTo(240, -66); ctx.lineTo(268, -42); ctx.lineTo(232, -32); ctx.closePath(); st(ctx, "#63B36B", INK, 6); ctx.restore();
  ctx.beginPath(); ctx.moveTo(92, -54); ctx.quadraticCurveTo(170, -36, 250, -46); ctx.lineTo(236, -20); ctx.quadraticCurveTo(168, -14, 98, -30); ctx.closePath(); st(ctx, "#3E7A48", INK, 6);
  for (let i = 0; i < 5; i++) { const tx = 120 + i * 26; ctx.beginPath(); ctx.moveTo(tx, -34); ctx.lineTo(tx + 9, -12); ctx.lineTo(tx + 18, -32); ctx.closePath(); st(ctx, WHITE, INK, 3); }
  circ(ctx, 188, -112, 16, WHITE, INK, 5); circ(ctx, 192, -112, 7, INK, null, 0);
  curve(ctx, [[76, -8], [118, 22], [154, 8]], INK, 28);
  curve(ctx, [[76, -8], [118, 22], [154, 8]], "#63B36B", 17);
  for (let i = 0; i < 2; i++) seg(ctx, 154, 8, 176 - i * 4, 24 + i * 12, INK, 8);
  const pulse = 1 + 0.05 * Math.sin(t * 4);
  ctx.save(); ctx.translate(114, 10); ctx.scale(pulse, pulse);
  ctx.beginPath(); ctx.ellipse(0, 0, 84, 62, 0, 0, TAU); ctx.strokeStyle = withAlpha(SUN, 0.25 + 0.75 * b); ctx.lineWidth = 12; ctx.stroke();
  ctx.restore();
  curve(ctx, [[170, -28], [206, 0], [180, 34]], CORAL, 8 * c);
  curve(ctx, [[186, -10], [222, 18], [196, 52]], CORAL, 8 * c);
  ctx.restore();
}

// 11 — Why do octopuses have three hearts?
function octopus_hearts(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  for (let i = 0; i < 7; i++) {
    const x0 = -200 + i * 43;
    const pts = [[x0, 40], [x0 - 18 + Math.sin(t * 1.2 + i) * 14, 130], [x0 + Math.sin(t * 1.6 + i * 1.3) * 26, 220], [x0 - 14, 292]];
    curve(ctx, pts, INK, 42);
    curve(ctx, pts, PLUM, 30);
  }
  ell(ctx, -70, -92, 138, 122, PLUM, INK, 8);
  for (const ex of [-112, -28]) { circ(ctx, ex, -104, 27, WHITE, INK, 5); circ(ctx, ex + 3, -102, 12, INK, null, 0); }
  curve(ctx, [[-112, -52], [-72, -34], [-32, -54]], INK, 8);
  const hearts = [[-206, 86, 34, SKY, 0], [66, 86, 34, SKY, 2], [-70, 78, 40, CORAL, 1]];
  for (const [hx, hy, hs, hc, idx] of hearts) {
    const p = (0.55 + 0.45 * b) * (1 + 0.07 * Math.sin(t * 5 + idx * 1.7));
    ctx.save(); ctx.translate(hx, hy); ctx.scale(p, p); ctx.globalAlpha *= 0.3 + 0.7 * b;
    heartPath(ctx, 0, 0, hs); st(ctx, hc, INK, 7);
    ctx.restore();
  }
  for (let i = 0; i < 2; i++) {
    const sgn = i ? 1 : -1;
    arrow(ctx, -70 + sgn * 80, 60, -70 + sgn * 136, 100, TEAL_D, 8, c * 0.9);
  }
  arrow(ctx, -70, 128, -70, 196, TEAL_D, 9, c * 0.9);
}

// 12 — Why does the Moon change shape?
function moon_phases(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0;
  sun(ctx, -365, 0, 54, t);
  ctx.save(); ctx.setLineDash([14, 14]); ctx.beginPath(); ctx.ellipse(-10, 0, 240, 140, 0, 0, TAU); ctx.strokeStyle = "#9AA7BD"; ctx.lineWidth = 6; ctx.stroke(); ctx.restore();
  circ(ctx, -10, 0, 78, SKY, INK, 8);
  ell(ctx, -36, -20, 30, 22, LEAF, null, 0); ell(ctx, 24, 26, 26, 20, LEAF, null, 0);
  const moons = [[230, 0], [-10, 140], [-250, 0], [-10, -140]];
  for (let i = 0; i < moons.length; i++) {
    const [mx, my] = moons[i];
    const p = (0.7 + 0.3 * b) * (1 + 0.04 * Math.sin(t * 3 + i));
    ctx.save(); ctx.translate(mx, my); ctx.scale(p, p); ctx.globalAlpha *= 0.3 + 0.7 * b;
    circ(ctx, 0, 0, 34, "#2E3B5C", INK, 6);
    ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.clip();
    ctx.fillStyle = "#F5FAFF"; ctx.fillRect(-38, -38, 38, 76);
    ctx.restore();
    ctx.restore();
  }
}

// 13 — How do rockets leave Earth without wings?
function rocket(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  for (let i = 0; i < 12; i++) { const sx = -360 + ((i * 137) % 720), sy = -270 + ((i * 91) % 520); spark(ctx, sx, sy, 10 + (i % 3) * 4, SUN, 0.5 + 0.4 * Math.sin(t * 2 + i)); }
  ctx.save(); ctx.translate(0, -54 + Math.sin(t * 1.6) * 4);
  ctx.beginPath(); ctx.moveTo(-62, 30); ctx.lineTo(-128, 112); ctx.lineTo(-62, 88); ctx.closePath(); st(ctx, CORAL, INK, 7);
  ctx.beginPath(); ctx.moveTo(62, 30); ctx.lineTo(128, 112); ctx.lineTo(62, 88); ctx.closePath(); st(ctx, CORAL, INK, 7);
  rct(ctx, -64, -110, 128, 250, 58, WHITE, INK, 8);
  ctx.beginPath(); ctx.moveTo(-64, -88); ctx.quadraticCurveTo(-52, -232, 0, -238); ctx.quadraticCurveTo(52, -232, 64, -88); ctx.closePath(); st(ctx, CORAL, INK, 8);
  circ(ctx, 0, -64, 32, SKY_L, INK, 6); circ(ctx, -10, -74, 10, WHITE, null, 0);
  const fl = (90 + Math.sin(t * 12) * 16) * (0.25 + 0.75 * b);
  ctx.beginPath(); ctx.moveTo(-42, 96); ctx.quadraticCurveTo(-34, 96 + fl * 0.6, 0, 96 + fl); ctx.quadraticCurveTo(34, 96 + fl * 0.6, 42, 96); ctx.closePath(); st(ctx, SUN, INK, 7);
  ctx.beginPath(); ctx.moveTo(-20, 96); ctx.quadraticCurveTo(-14, 96 + fl * 0.4, 0, 96 + fl * 0.62); ctx.quadraticCurveTo(14, 96 + fl * 0.4, 20, 96); ctx.closePath(); st(ctx, CORAL, null, 0);
  ctx.restore();
  arrow(ctx, -164, -30, -164, 224, CORAL, 14, 0.15 + 0.85 * b);
  arrow(ctx, 164, 224, 164, -170, TEAL_D, 14, c);
}

// 14 — Why is Mars red?
function mars_red(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  const g = ctx.createRadialGradient(-176, -66, 12, -120, 0, 196);
  g.addColorStop(0, "#F49A6A"); g.addColorStop(0.55, "#CF5F36"); g.addColorStop(1, "#8E3A22");
  circ(ctx, -120, 0, 180, g, INK, 9);
  ell(ctx, -176, -72, 42, 26, "rgba(120,40,24,0.45)", null, 0); ell(ctx, -70, 60, 54, 30, "rgba(120,40,24,0.4)", null, 0, 0.4); ell(ctx, -200, 58, 28, 20, "rgba(120,40,24,0.4)", null, 0);
  ell(ctx, -120, -168, 56, 18, "rgba(255,250,240,0.9)", null, 0);
  const mp = 0.72 + 0.28 * (0.3 + 0.7 * b);
  ctx.save(); ctx.translate(232, 54); ctx.scale(mp, mp);
  seg(ctx, 96, 96, 160, 160, SLATE, 30);
  circ(ctx, 0, 0, 124, PAPER, INK, 9);
  ctx.save(); ctx.beginPath(); ctx.arc(0, 0, 114, 0, TAU); ctx.clip();
  ctx.fillStyle = "#F8DCC8"; ctx.fillRect(-130, -130, 260, 260);
  for (let i = 0; i < 18; i++) {
    const an = i * 2.4 + t * 0.15, rr = 20 + (i * 37) % 80;
    circ(ctx, Math.cos(an) * rr, Math.sin(an) * rr, 8 + (i % 3) * 3, i % 3 ? "#B5502A" : "#8C939E", INK, 4);
  }
  ctx.restore(); ctx.restore();
  for (let i = 0; i < 3; i++) spark(ctx, 60 + i * 40, -190 + i * 30, 14, "#F49A6A", c * (0.5 + 0.5 * Math.sin(t * 5 + i)));
}

// 15 — Why do waves roll to the beach?
function waves(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  ctx.beginPath(); ctx.moveTo(236, 70); ctx.quadraticCurveTo(300, 120, 300, 300); ctx.lineTo(430, 300); ctx.lineTo(430, 40); ctx.closePath(); st(ctx, "#F2D08A", INK, 7);
  ctx.save();
  ctx.beginPath(); ctx.moveTo(-412, 70);
  for (let x = -412; x <= 300; x += 24) ctx.lineTo(x, 72 + Math.sin(x * 0.018 + t * 2.2) * 18 + Math.sin(x * 0.011 - t * 1.4) * 8 - x * 0.08);
  ctx.lineTo(300, 300); ctx.lineTo(-412, 300); ctx.closePath();
  const g = ctx.createLinearGradient(0, 40, 0, 300); g.addColorStop(0, "#5BB6EA"); g.addColorStop(1, "#1F5FA8");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#BFE8FF"; ctx.lineWidth = 8; ctx.stroke();
  ctx.restore();
  for (let i = 0; i < 3; i++) {
    const y = -230 + i * 46, off = (t * 60 + i * 40) % 80;
    curve(ctx, [[-380 + off, y], [-260 + off, y - 16], [-140 + off, y]], TEAL_D, 10 * (0.4 + 0.6 * a));
    arrow(ctx, -180 + off, y, -112 + off, y, TEAL_D, 10, 0.2 + 0.8 * a);
  }
  arrow(ctx, -60, 30, 190, 46, SUN, 14, 0.15 + 0.85 * b);
  ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * c;
  ctx.beginPath(); ctx.arc(-110, 160, 46, 0, TAU); ctx.strokeStyle = WHITE; ctx.lineWidth = 9; ctx.stroke();
  const an = t * 2.6;
  circ(ctx, -110 + Math.cos(an) * 46, 160 + Math.sin(an) * 46, 15, SUN, INK, 5);
  arrow(ctx, -110 + Math.cos(an + 0.3) * 46, 160 + Math.sin(an + 0.3) * 46, -110 + Math.cos(an + 0.9) * 46, 160 + Math.sin(an + 0.9) * 46, SUN, 8, 1);
  ctx.restore();
}

// 16 — How do trees drink water?
function trees_drink(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  rct(ctx, -412, 132, 824, 168, 20, "#C99A6B", INK, 6);
  rct(ctx, -412, 112, 824, 32, 16, "#6DBB5E", INK, 6);
  for (const pts of [[[0, 132], [-70, 200], [-190, 262]], [[0, 132], [-30, 210], [-96, 280]], [[0, 132], [40, 205], [120, 270]], [[0, 132], [80, 185], [206, 242]]]) curve(ctx, pts, BROWN, 18);
  for (let i = 0; i < 12; i++) circ(ctx, -220 + ((i * 53) % 440), 190 + ((i * 29) % 80), 8, SKY, INK, 4);
  rct(ctx, -28, -70, 56, 190, 14, BROWN, INK, 7);
  curve(ctx, [[0, -20], [-70, -70], [-96, -116]], BROWN, 20);
  curve(ctx, [[0, -24], [64, -74], [92, -112]], BROWN, 20);
  circ(ctx, 0, -158, 112, LEAF, INK, 8);
  circ(ctx, -96, -108, 72, "#63B36B", INK, 7);
  circ(ctx, 96, -114, 76, "#63B36B", INK, 7);
  ctx.save(); ctx.globalAlpha *= 0.25 + 0.75 * b;
  for (let i = 0; i < 6; i++) {
    const ph = (t * 0.32 + i / 6) % 1;
    circ(ctx, 2 + (i % 2) * 4, lerp(128, -66, ph), 8, SKY, INK, 4);
  }
  ctx.restore();
  arrow(ctx, 58, 108, 58, -40, TEAL_D, 11, a * 0.5 + b * 0.5);
  for (let i = 0; i < 4; i++) spark(ctx, -80 + i * 54, -190 + (i % 2) * 40, 14, SUN, c * (0.5 + 0.5 * Math.sin(t * 5 + i)));
}

// 17 — Why is the sea salty?
function sea_salty(ctx, o) {
  const { t, rev } = o; const a = rev.a || 0, b = rev.b || 0, c = rev.c || 0;
  ctx.beginPath(); ctx.moveTo(-412, 60); ctx.lineTo(-340, 6); ctx.lineTo(-276, 58); ctx.lineTo(-228, 110); ctx.lineTo(-412, 116); ctx.closePath(); st(ctx, "#9A8F86", INK, 7);
  cloud(ctx, -318, -186, 0.62, "#9FB0C8", INK, 0.3 + 0.7 * a);
  for (let i = 0; i < 4; i++) { const ph = (t * 0.9 + i * 0.25) % 1; drop(ctx, -364 + i * 32, -110 + ph * 96, 9, SKY, a * Math.sin(Math.PI * clamp(ph))); }
  ctx.save();
  ctx.beginPath(); ctx.moveTo(140, 104);
  for (let x = 140; x <= 412; x += 26) ctx.lineTo(x, 104 + Math.sin(x * 0.03 + t * 1.8) * 12);
  ctx.lineTo(412, 300); ctx.lineTo(120, 300); ctx.closePath();
  const g = ctx.createLinearGradient(0, 90, 0, 300); g.addColorStop(0, "#4FA9E4"); g.addColorStop(1, "#1F5FA8");
  ctx.fillStyle = g; ctx.fill(); ctx.strokeStyle = "#BFE8FF"; ctx.lineWidth = 7; ctx.stroke();
  ctx.restore();
  curve(ctx, [[-236, 134], [-60, 224], [170, 190]], "#7FC8F2", 58);
  for (let i = 0; i < 7; i++) {
    const u = (t * 0.16 + i / 7) % 1;
    const x = (1 - u) * (1 - u) * -236 + 2 * (1 - u) * u * -60 + u * u * 170;
    const y = (1 - u) * (1 - u) * 134 + 2 * (1 - u) * u * 224 + u * u * 190;
    circ(ctx, x, y - 4, 7, WHITE, INK, 3);
  }
  for (let i = 0; i < 10; i++) circ(ctx, 180 + ((i * 71) % 220), 130 + ((i * 47) % 130), 5, WHITE, null, 0);
  sun(ctx, 304, -190, 52, t);
  for (let i = 0; i < 3; i++) arrow(ctx, 220 + i * 62, 96, 230 + i * 62, -46, TEAL_D, 10, 0.2 + 0.8 * c);
  for (let i = 0; i < 3; i++) spark(ctx, 210 + i * 70, 200 + (i % 2) * 26, 13, SUN, c * (0.5 + 0.5 * Math.sin(t * 5 + i)));
}

// 18 — Why do birds sing?
function bird(ctx, x, y, s, flip, alpha) {
  ctx.save(); ctx.translate(x, y); ctx.scale(flip ? -s : s, s); ctx.globalAlpha *= alpha;
  ctx.beginPath(); ctx.moveTo(-58, 8); ctx.lineTo(-128, 34); ctx.lineTo(-84, -16); ctx.closePath(); st(ctx, "#3B82C4", INK, 6);
  ell(ctx, 0, 0, 72, 58, "#4FA3E0", INK, 7);
  circ(ctx, 50, -48, 42, "#4FA3E0", INK, 7);
  ctx.beginPath(); ctx.moveTo(86, -52); ctx.lineTo(132, -40); ctx.lineTo(86, -30); ctx.closePath(); st(ctx, SUN, INK, 5);
  circ(ctx, 58, -58, 12, WHITE, INK, 4); circ(ctx, 62, -58, 5, INK, null, 0);
  ell(ctx, -10, 6, 44, 30, "#8FD3F4", INK, 6, -0.25);
  seg(ctx, -16, 54, -16, 88, INK, 7); seg(ctx, 12, 54, 12, 88, INK, 7);
  ctx.restore();
}
function note(ctx, x, y, s, color, alpha) {
  if (alpha <= 0.01) return;
  ctx.save(); ctx.globalAlpha *= clamp(alpha);
  ell(ctx, x, y, 13 * s, 10 * s, color, INK, 4 * s, -0.3);
  seg(ctx, x + 12 * s, y - 2 * s, x + 12 * s, y - 46 * s, color, 7 * s);
  ctx.beginPath(); ctx.moveTo(x + 12 * s, y - 46 * s); ctx.quadraticCurveTo(x + 34 * s, y - 40 * s, x + 30 * s, y - 22 * s);
  ctx.strokeStyle = color; ctx.lineWidth = 7 * s; ctx.lineCap = "round"; ctx.stroke();
  ctx.restore();
}
function birds_sing(ctx, o) {
  const { t, rev } = o; const b = rev.b || 0, c = rev.c || 0;
  curve(ctx, [[-412, 196], [-120, 168], [150, 150], [412, 116]], BROWN, 28);
  curve(ctx, [[80, 154], [150, 220], [230, 250]], BROWN, 20);
  bird(ctx, -130, 80, 1.0, false, 1);
  bird(ctx, 268, 44, 0.78, true, 0.25 + 0.75 * c);
  for (let i = 0; i < 4; i++) {
    const ph = (t * 0.35 + i * 0.25) % 1;
    note(ctx, -10 + i * 44 + Math.sin(t * 2 + i) * 8, -20 - ph * 210, 1.0, [CORAL, TEAL_D, PLUM][i % 3], b * Math.sin(Math.PI * clamp(ph)));
  }
  for (let i = 1; i <= 3; i++) {
    const r = 60 + i * 42 + (t * 14) % 42;
    ctx.save(); ctx.globalAlpha *= b * clamp(1 - r / 240);
    ctx.beginPath(); ctx.arc(-4, 26, r, -0.5, 0.5); ctx.strokeStyle = TEAL_D; ctx.lineWidth = 9; ctx.stroke(); ctx.restore();
  }
}

const PAINTERS = { trains, sky_blue, rain, submarine, thunder, magnets, soap, ice_float, bird_beaks, trex_arms, octopus_hearts, moon_phases, rocket, mars_red, waves, trees_drink, sea_salty, birds_sing };
const ACCENTS = {
  trains: TEAL, sky_blue: SKY, rain: SKY, submarine: TEAL_D, thunder: PLUM, magnets: CORAL, soap: TEAL,
  ice_float: SKY, bird_beaks: SUN, trex_arms: LEAF, octopus_hearts: PLUM, moon_phases: PLUM, rocket: CORAL,
  mars_red: CORAL, waves: SKY, trees_drink: LEAF, sea_salty: SKY, birds_sing: TEAL,
};

export function drawConcept(ctx, id, o = {}) {
  const fn = PAINTERS[id];
  if (!fn) return;
  ctx.save();
  ctx.shadowColor = "rgba(8,14,34,0.35)"; ctx.shadowBlur = 28; ctx.shadowOffsetY = 12;
  roundRect(ctx, -450, -320, 900, 640, 44); ctx.fillStyle = "rgba(255,253,246,0.96)"; ctx.fill();
  ctx.shadowColor = "transparent"; ctx.shadowBlur = 0; ctx.shadowOffsetY = 0;
  ctx.strokeStyle = INK; ctx.lineWidth = 8; ctx.stroke();
  roundRect(ctx, -434, -304, 868, 608, 34); ctx.strokeStyle = ACCENTS[id] || TEAL; ctx.lineWidth = 6; ctx.stroke();
  ctx.beginPath(); roundRect(ctx, -450, -320, 900, 640, 44); ctx.clip();
  ctx.save();
  try { fn(ctx, o); } finally { ctx.restore(); }
  ctx.restore();
}

export const CONCEPT_IDS = Object.keys(PAINTERS);
