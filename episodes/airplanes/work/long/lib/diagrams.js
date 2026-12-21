// diagrams.js — explanatory physics visuals for Tiny Encounters (Canvas 2D, deterministic).
// All diagrams are original vector illustrations; no third-party artwork.
import { TAU, clamp, lerp, smoothstep, Easing, withAlpha, roundRect, sparkle4 } from "./tiny.js";

// ---------------------------------------------------------------------------
// Airfoil geometry (cambered NACA-style section; chord centred at origin, LE at -c/2, TE at +c/2)
// ---------------------------------------------------------------------------
export function airfoilShape(x, c, thick = 0.14, camber = 0.08) {
  const n = clamp((x + c / 2) / c, 0, 1);
  const yt = 5 * thick * c * (0.2969 * Math.sqrt(n) - 0.126 * n - 0.3516 * n * n + 0.2843 * n ** 3 - 0.1015 * n ** 4);
  const yc = camber * c * 4 * n * (1 - n);
  return { top: -(yc + yt), bottom: yt - yc };
}

export function airfoilPath(ctx, c, thick = 0.14, camber = 0.08, samples = 44) {
  ctx.beginPath();
  for (let i = 0; i <= samples; i++) {
    const x = -c / 2 + (c * i) / samples;
    const { top } = airfoilShape(x, c, thick, camber);
    if (i === 0) ctx.moveTo(x, top);
    else ctx.lineTo(x, top);
  }
  for (let i = samples; i >= 0; i--) {
    const x = -c / 2 + (c * i) / samples;
    const { bottom } = airfoilShape(x, c, thick, camber);
    ctx.lineTo(x, bottom);
  }
  ctx.closePath();
}

/** Draw a polished wing cross-section. Origin = chord centre; rotated by +aoa (nose up when aoa>0). */
export function drawAirfoil(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, c = 560, aoa = 0.14, thick = 0.14, camber = 0.08, alpha = 1, glow = 0.35, accent = "#7FD4FF", flap = 0 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.rotate(aoa);
  ctx.globalAlpha *= alpha;
  // soft outer glow
  if (glow > 0) {
    ctx.save();
    ctx.shadowColor = accent;
    ctx.shadowBlur = 46;
    airfoilPath(ctx, c, thick, camber);
    ctx.fillStyle = withAlpha(accent, glow);
    ctx.fill();
    ctx.restore();
  }
  // metallic body
  const g = ctx.createLinearGradient(0, -c * (camber + thick) * 0.9, 0, c * thick * 0.8);
  g.addColorStop(0, "#EAF7FF");
  g.addColorStop(0.35, "#9FD4F5");
  g.addColorStop(0.75, "#4F8FD0");
  g.addColorStop(1, "#2F5E9E");
  airfoilPath(ctx, c, thick, camber);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.strokeStyle = "#12305E";
  ctx.lineWidth = 6;
  ctx.lineJoin = "round";
  ctx.stroke();
  // camber highlight along top surface
  ctx.save();
  airfoilPath(ctx, c, thick, camber);
  ctx.clip();
  ctx.strokeStyle = "rgba(255,255,255,0.65)";
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  ctx.beginPath();
  for (let i = 0; i <= 18; i++) {
    const x0 = -c * 0.44 + (c * 0.72 * i) / 18;
    const { top } = airfoilShape(x0, c, thick, camber);
    if (i === 0) ctx.moveTo(x0, top + 12);
    else ctx.lineTo(x0, top + 12);
  }
  ctx.stroke();
  // rivets
  ctx.fillStyle = "rgba(20,50,100,0.4)";
  for (let i = 0; i < 7; i++) {
    const x0 = -c * 0.28 + i * c * 0.105;
    const { top, bottom } = airfoilShape(x0, c, thick, camber);
    const yy = (top + bottom) / 2;
    ctx.beginPath();
    ctx.arc(x0, yy, 4.5, 0, TAU);
    ctx.fill();
  }
  // wing rib line
  ctx.strokeStyle = "rgba(20,50,100,0.2)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-c * 0.05, -c * 0.24);
  ctx.lineTo(-c * 0.05, c * 0.15);
  ctx.stroke();
  ctx.restore();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Animated airflow particles around the wing. Draw inside the same transform as the airfoil
// (origin = chord centre, un-rotated chord frame; rotate by aoa when used with drawAirfoil).
// ---------------------------------------------------------------------------
export function drawAirflow(ctx, o = {}) {
  const {
    c = 560, t = 0, thick = 0.14, camber = 0.08, aoa = 0.0,
    reveal = 1, // 0..1 portion of lanes active (for stepwise reveal)
    speedScale = 1,
    showStreamlines = true,
    topColor = "#BFF0FF",
    bottomColor = "#FFE2A8",
    particleAlpha = 1,
  } = o;
  // lanes: k=0 nearest to the surface
  const topLanes = [0.22, 0.30, 0.42, 0.58, 0.8, 1.08].map((d, k) => ({ d: -d * c, top: true, k }));
  const botLanes = [0.22, 0.34, 0.5, 0.72, 1.0].map((d, k) => ({ d: d * c, top: false, k }));
  const lanes = [...topLanes, ...botLanes];
  const xStart = -c * 1.18;
  const span = c * 2.6;

  function laneY(lane, x) {
    const blend = smoothstep(-c * 0.8, -c * 0.36, x) * (1 - smoothstep(c * 0.95, c * 1.55, x));
    const near = Math.exp(-lane.k * 0.5);
    if (lane.top) {
      const surf = airfoilShape(clamp(x, -c * 0.5, c * 0.5), c, thick, camber);
      const target = surf.top - c * (0.045 + lane.k * 0.02);
      const down = smoothstep(c * 0.05, c * 1.05, x);
      const yHug = lerp(lane.d, target, blend * near);
      return yHug + c * 0.135 * near * down;
    } else {
      const surf = airfoilShape(clamp(x, -c * 0.5, c * 0.5), c, thick, camber);
      const target = surf.bottom + c * (0.05 + lane.k * 0.025);
      const push = smoothstep(-c * 0.1, c * 0.7, x) * (1 - smoothstep(c * 1.05, c * 1.7, x));
      const yHug = lerp(lane.d, target, blend * near);
      return yHug + c * 0.075 * near * push;
    }
  }

  ctx.save();
  ctx.lineCap = "round";
  lanes.forEach((lane, idx) => {
    const order = idx / (lanes.length - 1);
    const a = clamp((reveal - order * 0.55) / 0.45);
    if (a <= 0.01) return;
    const col = lane.top ? topColor : bottomColor;
    // continuous faint streamline
    if (showStreamlines) {
      ctx.strokeStyle = withAlpha(col, 0.16 * a);
      ctx.lineWidth = 4;
      ctx.beginPath();
      let started = false;
      for (let i = 0; i <= 60; i++) {
        const x = xStart + (span * i) / 60;
        const yy = laneY(lane, x);
        if (!started) { ctx.moveTo(x, yy); started = true; }
        else ctx.lineTo(x, yy);
      }
      ctx.stroke();
    }
    // particles (2 per lane)
    const speedMul = lane.top ? 1.42 - lane.k * 0.05 : 0.9;
    const baseSpeed = (c * 0.38 * speedMul * speedScale) / c; // fraction of span per second
    for (let p = 0; p < 3; p++) {
      const prog = ((t * 0.42 * speedMul * speedScale + p / 3 + lane.k * 0.137 + (lane.top ? 0 : 0.41)) % 1 + 1) % 1;
      const x = xStart + prog * span;
      const yy = laneY(lane, x);
      const edge = smoothstep(0, 0.08, prog) * (1 - smoothstep(0.92, 1, prog)) * a * particleAlpha;
      if (edge <= 0.01) continue;
      // trail
      ctx.strokeStyle = withAlpha(col, 0.55 * edge);
      ctx.lineWidth = 5;
      ctx.beginPath();
      const xt = x - c * 0.075 * speedMul;
      ctx.moveTo(xt, laneY(lane, xt));
      ctx.lineTo(x, yy);
      ctx.stroke();
      // dot
      ctx.fillStyle = withAlpha(col, 0.95 * edge);
      ctx.beginPath();
      ctx.arc(x, yy, 7.5, 0, TAU);
      ctx.fill();
      ctx.fillStyle = withAlpha("#FFFFFF", 0.8 * edge);
      ctx.beginPath();
      ctx.arc(x - 2, yy - 2, 2.6, 0, TAU);
      ctx.fill();
    }
  });
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Small pressure arrows pushing on the wing surface (blue above = lower pressure, warm below = higher pressure)
// Draw in wing-local (un-rotated) frame; rotates with wing when placed inside the same transform.
// ---------------------------------------------------------------------------
export function drawPressureArrows(ctx, o = {}) {
  const { c = 560, t = 0, thick = 0.14, camber = 0.08, topAlpha = 1, botAlpha = 1, bob = 0 } = o;
  ctx.save();
  ctx.lineCap = "round";
  // above: small blue arrows pushing down
  if (topAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= topAlpha;
    for (let i = 0; i < 6; i++) {
      const x = -c * 0.34 + i * c * 0.125;
      const { top } = airfoilShape(x, c, thick, camber);
      const off = 46 + Math.sin(t * 4 + i * 1.1) * 5 - bob * 14;
      const y0 = top - 88 - off * 0.3;
      const y1 = top - 14 - off * 0.3;
      ctx.strokeStyle = "#6FCBFF";
      ctx.lineWidth = 9;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
      ctx.fillStyle = "#6FCBFF";
      ctx.beginPath();
      ctx.moveTo(x, y1 + 14);
      ctx.lineTo(x - 13, y1 - 8);
      ctx.lineTo(x + 13, y1 - 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  // below: bigger warm arrows pushing up
  if (botAlpha > 0.01) {
    ctx.save();
    ctx.globalAlpha *= botAlpha;
    for (let i = 0; i < 6; i++) {
      const x = -c * 0.34 + i * c * 0.125;
      const { bottom } = airfoilShape(x, c, thick, camber);
      const off = 62 + Math.sin(t * 4 + i * 1.1 + 1.4) * 6 + bob * 18;
      const y0 = bottom + 150 + off * 0.25;
      const y1 = bottom + 18 + off * 0.25;
      ctx.strokeStyle = "#FFB04A";
      ctx.lineWidth = 13;
      ctx.beginPath();
      ctx.moveTo(x, y0);
      ctx.lineTo(x, y1);
      ctx.stroke();
      ctx.fillStyle = "#FFB04A";
      ctx.beginPath();
      ctx.moveTo(x, y1 - 18);
      ctx.lineTo(x - 18, y1 + 8);
      ctx.lineTo(x + 18, y1 + 8);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
  ctx.restore();
}

/** Large deflection arrow: air pushed downward behind the wing. Local frame (draw before rotating back). */
export function drawDeflectionArrow(ctx, o = {}) {
  const { c = 560, t = 0, alpha = 1, progress = 1 } = o;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha *= alpha;
  const p = Easing.outCubic(clamp(progress));
  ctx.strokeStyle = "#7FE3FF";
  ctx.lineWidth = 18;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(c * 0.6, c * 0.05);
  ctx.quadraticCurveTo(c * 0.74, c * 0.2 + Math.sin(t * 3) * 4, c * 0.84, c * 0.38 * p + c * 0.05);
  ctx.stroke();
  // arrowhead
  ctx.fillStyle = "#7FE3FF";
  const ax = c * 0.84, ay = c * 0.38 * p + c * 0.05;
  ctx.beginPath();
  ctx.moveTo(ax + 6, ay + 26);
  ctx.lineTo(ax - 26, ay - 10);
  ctx.lineTo(ax + 22, ay - 14);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Force arrows (world-space)
// ---------------------------------------------------------------------------
export function drawForceArrow(ctx, o = {}) {
  const { x = 0, y = 0, len = 180, angle = 0, color = "#FFD166", width = 22, alpha = 1, progress = 1, labelColor = null, glow = 0.35, dashed = false } = o;
  if (alpha <= 0.01 || progress <= 0.01) return;
  const p = Easing.outBack(clamp(progress), 1.1);
  const L = len * clamp(p, 0, 1.08);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(angle);
  ctx.lineCap = "round";
  if (glow > 0) {
    ctx.shadowColor = withAlpha(color, 0.55);
    ctx.shadowBlur = 26;
  }
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  if (dashed) ctx.setLineDash([width * 0.9, width * 0.8]);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.lineTo(L - width * 1.4, 0);
  ctx.stroke();
  ctx.setLineDash([]);
  // head
  const hw = width * (1.5 + 0.35);
  const hl = width * 2.2;
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(L, 0);
  ctx.lineTo(L - hl, -hw);
  ctx.lineTo(L - hl * 0.72, 0);
  ctx.lineTo(L - hl, hw);
  ctx.closePath();
  ctx.fill();
  // glossy stripe
  ctx.shadowBlur = 0;
  ctx.strokeStyle = "rgba(255,255,255,0.45)";
  ctx.lineWidth = width * 0.22;
  ctx.beginPath();
  ctx.moveTo(width * 0.35, -width * 0.22);
  ctx.lineTo(Math.max(width, L - hl * 1.05), -width * 0.22);
  ctx.stroke();
  ctx.restore();
}

// ---------------------------------------------------------------------------
// Jet engine cutaway (facing left: intake at left, exhaust at right by default; flip to reverse)
// ---------------------------------------------------------------------------
export function drawJetEngine(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, flip = false, power = 1, alpha = 1 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -s : s, s);
  ctx.globalAlpha *= alpha;

  // exhaust plume (behind, right side)
  const pl = 0.6 + 0.4 * power;
  for (let i = 0; i < 3; i++) {
    const ph = (t * 2.2 + i * 0.33) % 1;
    ctx.fillStyle = withAlpha(i === 0 ? "#FFD166" : i === 1 ? "#FF9A3C" : "#FF6B4A", (1 - ph) * 0.55 * power);
    ctx.beginPath();
    ctx.ellipse(212 + ph * 130 * pl, 0, 70 + ph * 64, 30 - ph * 16 + 6, 0, 0, TAU);
    ctx.fill();
  }

  // nacelle body
  const ng = ctx.createLinearGradient(0, -74, 0, 74);
  ng.addColorStop(0, "#F4F8FC");
  ng.addColorStop(0.45, "#C9D8E8");
  ng.addColorStop(1, "#7C93AE");
  ctx.fillStyle = ng;
  ctx.beginPath();
  ctx.moveTo(-212, -22);
  ctx.bezierCurveTo(-206, -74, -120, -84, 20, -80);
  ctx.bezierCurveTo(120, -78, 190, -56, 214, -26);
  ctx.lineTo(214, 26);
  ctx.bezierCurveTo(190, 56, 120, 78, 20, 80);
  ctx.bezierCurveTo(-120, 84, -206, 74, -212, 22);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 6;
  ctx.stroke();
  // cutaway interior (dark)
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(-206, -10);
  ctx.bezierCurveTo(-190, -56, -100, -62, 20, -58);
  ctx.bezierCurveTo(110, -56, 170, -38, 196, -16);
  ctx.lineTo(196, 16);
  ctx.bezierCurveTo(170, 38, 110, 56, 20, 58);
  ctx.bezierCurveTo(-100, 62, -190, 56, -206, 10);
  ctx.closePath();
  ctx.clip();
  ctx.fillStyle = "#22314F";
  ctx.fillRect(-230, -70, 460, 140);
  // intake lip
  ctx.strokeStyle = "#E8503A";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.ellipse(-204, 0, 16, 40, 0, 0, TAU);
  ctx.stroke();
  // big front fan
  ctx.save();
  ctx.translate(-150, 0);
  ctx.fillStyle = "#0F1A33";
  ctx.beginPath();
  ctx.arc(0, 0, 48, 0, TAU);
  ctx.fill();
  ctx.save();
  ctx.rotate(t * 14);
  for (let i = 0; i < 9; i++) {
    ctx.rotate(TAU / 9);
    ctx.fillStyle = i % 2 ? "#8FD3F4" : "#6FB9E6";
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.quadraticCurveTo(24, -22, 44, -8);
    ctx.quadraticCurveTo(26, 10, 0, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();
  ctx.fillStyle = "#FFD166";
  ctx.beginPath();
  ctx.arc(0, 0, 12, 0, TAU);
  ctx.fill();
  ctx.restore();
  // compressor stages (spinning blurs)
  for (let i = 0; i < 4; i++) {
    const cx = -82 + i * 30;
    const hh = 42 - i * 4;
    ctx.fillStyle = `rgba(160,205,240,${0.55 + 0.25 * Math.sin(t * 18 + i)})`;
    roundRect(ctx, cx - 7, -hh, 14, hh * 2, 6);
    ctx.fill();
  }
  // combustion glow
  const cg = ctx.createRadialGradient(48, 0, 4, 48, 0, 64);
  cg.addColorStop(0, "rgba(255,230,140,0.95)");
  cg.addColorStop(0.45, "rgba(255,150,60,0.75)");
  cg.addColorStop(1, "rgba(255,90,40,0)");
  ctx.fillStyle = cg;
  ctx.beginPath();
  ctx.arc(48, 0, 64, 0, TAU);
  ctx.fill();
  // turbine stages
  for (let i = 0; i < 3; i++) {
    const cx = 108 + i * 28;
    ctx.fillStyle = `rgba(210,225,245,${0.5 + 0.25 * Math.sin(t * 15 + i)})`;
    roundRect(ctx, cx - 6, -34 - i * 2, 12, 68 + i * 4, 5);
    ctx.fill();
  }
  ctx.restore();

  ctx.restore();
}

// ---------------------------------------------------------------------------
// Paper strip experiment: strip held under a blowing stream (Milo's paw drawn at the held end by the scene)
// Local origin = held end; strip extends to +x. curl 0..1 lifts the free end.
// ---------------------------------------------------------------------------
export function drawPaperStrip(ctx, o = {}) {
  const { x = 0, y = 0, s = 1, t = 0, len = 360, curl = 0, blowing = 0, alpha = 1 } = o;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.globalAlpha *= alpha;
  const lift = curl * 0.62; // radians rise of free end
  const wave = Math.sin(t * 6) * 0.04 * curl;
  // strip as thick tapering ribbon (perspective: front edge thicker)
  const segs = 22;
  const topPts = [];
  const botPts = [];
  for (let i = 0; i <= segs; i++) {
    const k = i / segs;
    const px = k * len;
    const py = -Math.sin(k * lift + wave * Math.sin(k * 5)) * px * 0.8 + k * k * 0;
    topPts.push([px, py]);
  }
  // ribbon faces
  ctx.beginPath();
  topPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py) : ctx.lineTo(px, py)));
  topPts.slice().reverse().forEach(([px, py]) => ctx.lineTo(px, py + 44 * (1 - (px / len) * 0.35)));
  ctx.closePath();
  const pg = ctx.createLinearGradient(0, -60, 0, 50);
  pg.addColorStop(0, "#FFFFFF");
  pg.addColorStop(1, "#E3ECF5");
  ctx.fillStyle = pg;
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 5;
  ctx.lineJoin = "round";
  ctx.stroke();
  // front edge highlight
  ctx.strokeStyle = "rgba(255,255,255,0.8)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  topPts.forEach(([px, py], i) => (i === 0 ? ctx.moveTo(px, py + 8) : ctx.lineTo(px, py + 8)));
  ctx.stroke();

  // blowing air stream above the strip
  if (blowing > 0.01) {
    ctx.save();
    ctx.globalAlpha *= blowing;
    for (let i = 0; i < 5; i++) {
      const laneY = -56 - i * 16;
      const ph = ((t * 1.6 + i * 0.21) % 1 + 1) % 1;
      const x0 = -40 + ph * (len + 40);
      ctx.strokeStyle = withAlpha(i < 2 ? "#7FE3FF" : "#BFF0FF", 0.85 * Math.sin(ph * Math.PI));
      ctx.lineWidth = 7;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(x0, laneY + Math.sin(t * 7 + i) * 3);
      ctx.quadraticCurveTo(x0 + 46, laneY - 9 + Math.sin(t * 7 + i) * 3, x0 + 106, laneY + Math.sin(t * 7 + i + 1) * 3);
      ctx.stroke();
    }
    ctx.restore();
  }
  // rising motion marks when curling up
  if (curl > 0.2) {
    const baseX = Math.cos(lift) * len * 0.7;
    const baseY = -Math.sin(lift) * len * 0.7 + 22;
    for (let i = 0; i < 3; i++) {
      const ph = ((t * 1.5 + i * 0.33) % 1);
      ctx.strokeStyle = withAlpha("#FFD166", (1 - ph) * curl * 0.9);
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      ctx.moveTo(baseX + i * 24, baseY + 10 - ph * 46);
      ctx.lineTo(baseX + i * 24, baseY - 14 - ph * 46);
      ctx.stroke();
    }
  }
  ctx.restore();
}

/** Small curved "spin" arrows for propeller/jet explanations. */
export function drawSpinArrows(ctx, o = {}) {
  const { x = 0, y = 0, r = 80, t = 0, alpha = 1, color = "#7FE3FF", flip = false } = o;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(flip ? -1 : 1, 1);
  ctx.globalAlpha *= alpha;
  ctx.strokeStyle = color;
  ctx.lineWidth = 10;
  ctx.lineCap = "round";
  for (const [a0, a1] of [[-1.9, -0.7], [1.2, 2.4]]) {
    const ph = (t * 2) % 1;
    const s0 = a0 + (a1 - a0) * 0.25;
    const s1 = a1;
    ctx.beginPath();
    ctx.arc(0, 0, r, s0, s1);
    ctx.stroke();
    // head
    const hx = Math.cos(s1) * r;
    const hy = Math.sin(s1) * r;
    ctx.fillStyle = color;
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(s1 + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(18, 0);
    ctx.lineTo(-10, -14);
    ctx.lineTo(-10, 14);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

/** small glowing badge icons used in callouts/recap (drawn with paths, no text) */
export function drawIcon(ctx, kind, x, y, r, color = "#FFD166") {
  ctx.save();
  ctx.translate(x, y);
  if (kind === "lift") {
    drawForceArrow(ctx, { len: r * 2.1, angle: -Math.PI / 2, color: "#2EC4B6", width: r * 0.34, glow: 0 });
    ctx.translate(-r * 1.05, r * 0.9);
  } else if (kind === "weight") {
    drawForceArrow(ctx, { len: r * 2.1, angle: Math.PI / 2, color: "#6B4E9B", width: r * 0.34, glow: 0 });
  } else if (kind === "thrust") {
    drawForceArrow(ctx, { len: r * 2.1, angle: 0, color: "#E8503A", width: r * 0.34, glow: 0 });
  } else if (kind === "drag") {
    drawForceArrow(ctx, { len: r * 2.1, angle: Math.PI, color: "#F2A900", width: r * 0.34, glow: 0 });
  } else if (kind === "star") {
    ctx.fillStyle = color;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const a = (i * Math.PI) / 5 - Math.PI / 2;
      const rr = i % 2 === 0 ? r : r * 0.45;
      ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
    }
    ctx.closePath();
    ctx.fill();
  } else if (kind === "question") {
    ctx.fillStyle = color;
    ctx.font = `700 ${r * 1.5}px Fredoka, sans-serif`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText("?", 0, 2);
  }
  ctx.restore();
}
