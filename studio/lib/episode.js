// episode.js — Tiny Encounters v2 runtime: narrative-timed, dual-aspect, deterministic Canvas 2D scenes.
// Reads ./spec.json (production spec, schema v2) and ./timing.json (absolute timings from the audio builder).
import { ExplainerStage } from "/core/runtime/stage.js";
import { TAU, clamp, lerp, smoothstep, Easing, withAlpha, roundRect } from "./tiny.js";
import { drawCharacter, CHARACTER_META } from "./characters.js";
import { drawEnvironment, ENV_GROUND } from "./environments.js";
import { drawSkyhopper, drawPaperPlane, drawCloud, drawSparkleBurst, drawSun, drawWindsock, BRAND } from "./props.js";
import * as D from "./diagrams.js";
import * as CX from "./concepts.js";
import * as O from "./overlays.js";

const qs = new URLSearchParams(location.search);
const FONT = O.FONT;

// ---- fonts must be ready before the first frame
await Promise.all([document.fonts.load("700 60px Fredoka"), document.fonts.load("600 40px Fredoka")]).catch(() => {});

// ---- load production spec + timing (with tiny fallbacks so page errors are descriptive)
let spec, timing;
try {
  spec = await (await fetch("./spec.json", { cache: "no-store" })).json();
  timing = await (await fetch("./timing.json", { cache: "no-store" })).json();
} catch (e) {
  document.body.innerHTML = `<pre style="color:#b00;padding:20px">Failed to load spec/timing: ${e}</pre>`;
  throw e;
}

const FPS = (spec.render && spec.render.fps) || 30;
const SCENE_CFG = Object.fromEntries((spec.scenes || []).map((s) => [s.id, s]));
const sceneT = Object.fromEntries(timing.scenes.map((s) => [s.id, s]));
const linesById = Object.fromEntries(timing.lines.map((l) => [l.id, l]));
const linesByScene = {};
for (const l of timing.lines) (linesByScene[l.sceneId] ||= []).push(l);
const pausesByScene = {};
const pausesById = {};
for (const p of timing.pauses || []) {
  (pausesByScene[p.sceneId] ||= []).push(p);
  pausesById[p.id] = p;
}

const st = new ExplainerStage({
  id: spec.productionId,
  title: spec.title || spec.brand || "Tiny Encounters",
  fps: FPS,
  duration: timing.duration,
  bg: "#FFF6E5",
  chapters: timing.scenes.map((s) => ({ title: s.id, start: s.start, end: s.end })),
  captions: [],
  events: [],
});
st.meta.bgm = "none";
const ctx = st.ctx;
const W = st.W;
const H = st.H;
const P = st.isPortrait;
const ASPECT = st.aspect;

// ---------------------------------------------------------------------------
// Timing / value helpers
// ---------------------------------------------------------------------------
const V = (v) => {
  if (v && typeof v === "object" && !Array.isArray(v)) {
    if (v[ASPECT] != null) return v[ASPECT];
    if (v["9:16"] != null) return v["9:16"];
    if (v["16:9"] != null) return v["16:9"];
  }
  return v;
};

function anchorAbs(ref, sceneId) {
  const sc = sceneT[sceneId];
  if (!sc) return 0;
  if (typeof ref === "number") return sc.start + ref;
  if (!ref) return sc.start;
  const str = String(ref);
  const [kind, ...rest] = str.split(":");
  const idWithSuffix = rest.join(":");
  const [id, suffix] = idWithSuffix.split(".");
  if (kind === "scene") return id === "end" ? sc.end : sc.start;
  if (kind === "line") {
    const l = linesById[id];
    if (!l) return sc.start;
    return suffix === "end" ? l.end : l.start;
  }
  if (kind === "pause") {
    const p = pausesById[id];
    if (!p) return sc.start;
    return suffix === "end" ? p.end : p.start;
  }
  return sc.start;
}

function findCue(sc, kind) {
  return (sc.cues || []).find((c) => c.kind === kind) || (sc.cues || []).find((c) => c.id === kind) || null;
}
function cueStart(sc, kind, t) {
  const c = findCue(sc, kind);
  if (!c) return null;
  return anchorAbs(c.at, sc.id) + (c.offset || 0);
}
function cueOn(sc, kind, t) {
  const c = findCue(sc, kind);
  if (!c) return false;
  if (c.hideDuringPause && currentPause(sc.id, t)) return false;
  return t >= anchorAbs(c.at, sc.id) + (c.offset || 0);
}
function cueP(sc, kind, t, defDur = 0.5) {
  const c = findCue(sc, kind);
  if (!c) return 0;
  if (c.hideDuringPause && currentPause(sc.id, t)) return 0;
  const s = anchorAbs(c.at, sc.id) + (c.offset || 0);
  return clamp((t - s) / (c.dur || defDur), 0, 1);
}

function activeLine(sceneId, t) {
  const ls = linesByScene[sceneId] || [];
  for (const l of ls) if (t >= l.start - 0.06 && t <= l.end + 0.16) return l;
  return null;
}
function lastLineStarted(sceneId, t) {
  const ls = linesByScene[sceneId] || [];
  let found = null;
  for (const l of ls) if (t >= l.start) found = l;
  return found;
}
function talkState(line, t) {
  if (!line) return 0;
  const env = line.talkEnv || [];
  if (!env.length) return 0;
  const idxF = clamp((t - line.start) * 12, 0, env.length - 1.001);
  const i = Math.floor(idxF);
  const k = idxF - i;
  return clamp(lerp(env[i] || 0, env[i + 1] || env[i] || 0, k) * 1.15, 0, 1);
}

function slots(envName) {
  const G = ENV_GROUND(envName, P, H);
  if (!P) {
    return {
      G,
      farLeft: [W * 0.12, G, 0.96], left: [W * 0.235, G, 1.12], centerLeft: [W * 0.345, G, 1.18], center: [W * 0.5, G, 1.2],
      centerRight: [W * 0.655, G, 1.18], right: [W * 0.765, G, 1.12], farRight: [W * 0.88, G, 0.96],
      topLeft: [W * 0.2, H * 0.36, 0.95], topRight: [W * 0.8, H * 0.32, 1.0],
    };
  }
  return {
    G,
    farLeft: [W * 0.15, G, 0.98], left: [W * 0.25, G, 1.14], centerLeft: [W * 0.34, G, 1.2], center: [W * 0.5, G, 1.24],
    centerRight: [W * 0.66, G, 1.2], right: [W * 0.75, G, 1.14], farRight: [W * 0.85, G, 0.98],
    topLeft: [W * 0.22, H * 0.46, 1.0], topRight: [W * 0.78, H * 0.42, 1.0],
  };
}

function gesturePose(g) {
  switch (g) {
    case "wave": return { armR: 150, waveR: 1 };
    case "waveBoth": return { armR: 150, armL: 150, waveR: 1, waveL: 1 };
    case "point": return { armR: 92 };
    case "pointUp": return { armR: 140 };
    case "armsUp": return { armR: 155, armL: 155, waveR: 0.5, waveL: 0.5 };
    case "think": return { armR: 52, armL: 18 };
    case "explain": return { armR: 88, waveR: 0.45 };
    case "hold": return { armR: 72 };
    case "stop": return { armR: 95, armL: 95 };
    default: return {};
  }
}

function cameraAt(sc, t) {
  const keys = (sc.camera || [])
    .map((k) => ({ zoom: k.zoom ?? 1, x: k.x ?? 0, y: k.y ?? 0, at: anchorAbs(k.at, sc.id) }))
    .sort((a, b) => a.at - b.at);
  if (!keys.length) return { zoom: 1, x: 0, y: 0 };
  const scT0 = sceneT[sc.id].start;
  if (t <= keys[0].at) return keys[0];
  if (t >= keys[keys.length - 1].at) return keys[keys.length - 1];
  for (let i = 0; i < keys.length - 1; i++) {
    const a = keys[i], b = keys[i + 1];
    if (t >= a.at && t <= b.at) {
      const p = Easing.inOutCubic((t - a.at) / Math.max(0.001, b.at - a.at));
      return { zoom: lerp(a.zoom, b.zoom, p), x: lerp(a.x, b.x, p), y: lerp(a.y, b.y, p) };
    }
  }
  return keys[keys.length - 1];
}

function withCamera(cam, fn) {
  ctx.save();
  ctx.translate(W / 2 + cam.x, H / 2 + cam.y);
  ctx.scale(cam.zoom, cam.zoom);
  ctx.translate(-W / 2, -H / 2);
  try { fn(); } finally { ctx.restore(); }
}

// ---------------------------------------------------------------------------
// Castle rendering (actors on stage with active-speaker talk sync)
// ---------------------------------------------------------------------------
function renderCast(sc, t, opts = {}) {
  const cast = sc.stage || [];
  if (!cast.length) return;
  const sl = slots(sc.environment);
  const act = activeLine(sc.id, t);
  const scStart = sceneT[sc.id].start;
  cast.forEach((c, i) => {
    if (c.visible === false) return;
    if (opts.only && !opts.only.includes(c.char)) return;
    const atv = c.at ? c.at[ASPECT] : sl[c.slot || "center"];
    let x = atv[0], y = atv[1], s = atv[2];
    if (c.offset) { const off = V(c.offset) || c.offset; x += off[0]; y += off[1]; }
    let enter = 1;
    if (!sc.noEnter && !c.noEnter) {
      enter = Easing.outBack(clamp((t - scStart - 0.06 - (c.enterDelay ?? i * 0.07)) / 0.45, 0, 1), 1.15);
      if (enter <= 0.02) return;
    }
    const autoFlip = x > W * 0.56 && c.char !== "zuzu";
    const flip = c.flip != null ? c.flip : autoFlip;
    let expr = c.expr || "happy";
    let pose = { ...(c.pose || {}) };
    let talk = 0;
    let flying = !!c.flying;
    if (act && act.speaker === c.char) {
      talk = talkState(act, t);
      if (act.emote) expr = act.emote;
      Object.assign(pose, gesturePose(act.gesture), act.pose || {});
      if (act.action === "fly") flying = true;
    }
    drawCharacter(ctx, c.char, {
      x, y, s: s * enter, t: t + (c.phase || i * 0.73), flip, expr, talk, pose, flying,
      blinkOffset: c.blinkOffset || i * 0.27, alpha: 1,
    });
  });
}

function drawSceneProps(sc, t, front = false) {
  for (const pr of sc.props || []) {
    if (!!pr.front !== front) continue;
    const at = pr.at ? pr.at[ASPECT] : [W * 0.5, H * 0.5, 1];
    const bob = pr.bob ? Math.sin(t * (pr.bobSpeed || 1.5) + (pr.phase || 0)) * pr.bob : 0;
    if (pr.kind === "skyhopper") {
      drawSkyhopper(ctx, {
        x: at[0], y: at[1] + bob, s: at[2], flip: !!pr.flip,
        angle: (pr.angle || 0) + (pr.float ? Math.sin(t * 1.2 + (pr.phase || 0)) * 0.025 : 0),
        t, propSpin: pr.propSpin != null ? V(pr.propSpin) : 1, wheels: pr.wheels !== false,
      });
    } else if (pr.kind === "paperplane") {
      drawPaperPlane(ctx, at[0], at[1] + bob, at[2], (pr.angle || 0) + Math.sin(t * 2.2 + (pr.phase || 0)) * (pr.wobble ?? 0.06), !!pr.flip, t);
    }
  }
}

// speaker avatar bubble for diagram scenes (keeps the cast present while explaining)
function drawSpeakerAvatarAt(sc, t, cx, cy, r, showName = true) {
  const act = activeLine(sc.id, t);
  if (!act) return;
  const meta = CHARACTER_META[act.speaker];
  if (!meta) return;
  ctx.save();
  ctx.fillStyle = "rgba(255,253,246,0.95)";
  ctx.beginPath();
  ctx.arc(cx, cy, r + 6, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = "#1B2A4A";
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, TAU);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, cy - r, 0, cy + r);
  grad.addColorStop(0, "#CFEFFF");
  grad.addColorStop(1, "#FFF6E5");
  ctx.fillStyle = grad;
  ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const scale = (r / 66) * 0.36;
  const anchorY = cy + r * 1.12; // places head near the bubble centre
  drawCharacter(ctx, act.speaker, { x: cx, y: anchorY, s: scale, t, expr: act.emote || "happy", talk: talkState(act, t), pose: { ...(act.pose || {}), ...gesturePose(act.gesture) }, flip: false });
  ctx.restore();
  if (showName) O.pill(ctx, st, meta.name, { x: cx + r + 16, y: cy, size: 26, color: "#1B2A4A", bg: "rgba(255,253,246,0.92)", border: "rgba(27,42,74,0.35)", align: "left", padX: 16, padY: 8, role: "speaker-name", shadow: true });
}
function drawSpeakerAvatar(sc, t) {
  drawSpeakerAvatarAt(sc, t, 148, 150, 66, true);
}

/** Standard background + camera wrap for environments. */
function envBase(sc, t, sT, extra = {}) {
  const cam = cameraAt(sc, t);
  return cam;
}

// ---------------------------------------------------------------------------
// SCENE: title_card
// ---------------------------------------------------------------------------
function renderTitleCard(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  withCamera(cam, () => {
    drawSceneProps(sc, t, false);
    renderCast(sc, t);
    drawSceneProps(sc, t, true);
  });
  const scStart = sceneT[sc.id].start;
  for (const h of sc.heading || []) {
    const t0 = anchorAbs(h.at || 0.3, sc.id);
    const alpha = clamp((t - t0) / 0.16, 0, 1);
    if (alpha <= 0) continue;
    O.heading(ctx, st, h.text, {
      x: V(h.x ?? (P ? 540 : 960)), y: V(h.y), size: V(h.size ?? 100), color: h.color || "#FFFFFF",
      strokeColor: h.stroke || O.PAL.ink, strokeWidth: V(h.strokeWidth ?? 14), t, t0, alpha,
      maxWidth: V(h.maxWidth ?? (P ? 930 : 1560)), role: h.role || "headline", wobble: h.wobble ?? 0.006,
      align: h.align || "center",
    });
  }
  for (const s2 of sc.pills || []) {
    const t0 = anchorAbs(s2.at || 0.6, sc.id);
    const alpha = clamp((t - t0) / 0.18, 0, 1);
    if (alpha <= 0) continue;
    O.pill(ctx, st, s2.text, {
      x: V(s2.x ?? (P ? 540 : 960)), y: V(s2.y), size: V(s2.size ?? 40), color: s2.color || "#1B2A4A",
      bg: s2.bg || "#FFD166", border: s2.border || "#FFFFFF", align: s2.align || "center",
      maxWidth: V(s2.maxWidth ?? (P ? 900 : 1400)), alpha, scale: 0.7 + 0.3 * Easing.outBack(clamp((t - t0) / 0.35, 0, 1), 1.3), role: "kicker",
    });
  }
}

// ---------------------------------------------------------------------------
// SCENE: story
// ---------------------------------------------------------------------------
function renderStory(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  withCamera(cam, () => {
    drawSceneProps(sc, t, false);
    renderCast(sc, t);
    drawSceneProps(sc, t, true);
  });
  for (const lb of sc.labels || []) {
    const t0 = anchorAbs(lb.at, sc.id);
    const dur = lb.dur || 3;
    if (t < t0 || t > t0 + dur + 0.3) continue;
    const alpha = Math.min(clamp((t - t0) / 0.16, 0, 1), 1 - clamp((t - (t0 + dur)) / 0.3, 0, 1));
    O.pill(ctx, st, lb.text, {
      x: V(lb.x), y: V(lb.y), size: V(lb.size ?? 32), color: "#1B2A4A", bg: lb.bg || "#FFD166",
      border: "#FFFFFF", alpha, scale: 0.75 + 0.25 * Easing.outBack(clamp((t - t0) / 0.3, 0, 1), 1.3),
      maxWidth: V(lb.maxWidth ?? (P ? 860 : 760)), role: "callout",
    });
  }
}

// ---------------------------------------------------------------------------
// SCENE: four_forces
// ---------------------------------------------------------------------------
function renderFourForces(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  const pa = V(sc.planeAt || (P ? [540, 760, 0.9] : [960, 480, 1.05]));
  const [px, py, ps] = pa;
  const flip = !!sc.planeFlip; // default nose left
  const dir = flip ? 1 : -1; // forward direction sign along x
  const hover = Math.sin(t * 1.3) * 8;
  withCamera(cam, () => {
    drawSkyhopper(ctx, { x: px, y: py + hover, s: ps, flip, angle: 0.0 + Math.sin(t * 1.1) * 0.018, t, propSpin: 1, wheels: false });
  });
  const ax = { x: px, y: py + hover, s: ps, flip };
  // arrow specs
  const lifts = {
    lift: { x: px, y: py - 150 * ps + hover, angle: -Math.PI / 2, len: 150 * ps, color: "#2EC4B6", label: "LIFT", sub: "pushes up", lx: P ? 540 : 960, ly: P ? 505 : 150 },
    weight: { x: px, y: py + 108 * ps + hover, angle: Math.PI / 2, len: 130 * ps, color: "#6B4E9B", label: "WEIGHT", sub: "pulls down", lx: P ? 540 : 960, ly: P ? 1040 : 800 },
    thrust: { x: px - dir * 20 + dir * (-182) * ps * (flip ? -1 : 1), y: py + 10 * ps + hover, angle: flip ? 0 : Math.PI, len: 150 * ps, color: "#E8503A", label: "THRUST", sub: "pushes forward", lx: P ? 200 : 470, ly: P ? 900 : 610 },
    drag: { x: px + dir * 180 * ps, y: py + 10 * ps + hover, angle: flip ? Math.PI : 0, len: 140 * ps, color: "#F2A900", label: "DRAG", sub: "slows it down", lx: P ? 880 : 1450, ly: P ? 900 : 610 },
  };
  // fix thrust anchor math for both directions
  lifts.thrust.x = px + dir * (186 * ps + 12);
  lifts.drag.x = px - dir * (186 * ps + 6);
  const order = ["weight", "drag", "lift", "thrust"];
  for (const which of order) {
    const cfg = lifts[which];
    const off = sc.arrowOffsets && sc.arrowOffsets[which];
    if (off) {
      if (off.x != null) cfg.x += V(off.x);
      if (off.y != null) cfg.y += V(off.y);
      if (off.lx != null) cfg.lx += V(off.lx);
      if (off.ly != null) cfg.ly += V(off.ly);
      if (off.len != null) cfg.len = V(off.len);
    }
    const p = cueP(sc, which, t, 0.5);
    if (p <= 0) continue;
    D.drawForceArrow(ctx, { x: cfg.x, y: cfg.y, len: cfg.len, angle: cfg.angle, color: cfg.color, width: Math.max(18, 22 * ps), progress: p, alpha: 1 });
    if (p > 0.45) {
      const a = clamp((p - 0.45) / 0.35, 0, 1);
      O.pill(ctx, st, cfg.label, {
        x: cfg.lx, y: cfg.ly, size: V(P ? 46 : 40), color: "#FFFFFF", bg: cfg.color, border: "#FFFFFF",
        alpha: a, scale: 0.8 + 0.2 * a, padX: 20, padY: 8, role: "diagram-label",
      });
      O.pill(ctx, st, cfg.sub, {
        x: cfg.lx, y: cfg.ly + V(P ? 62 : 54), size: V(P ? 30 : 26), color: "#1B2A4A", bg: "rgba(255,253,246,0.95)", border: cfg.color,
        alpha: a, padX: 14, padY: 6, role: "diagram-label",
      });
    }
  }
  // balance chips
  if (cueOn(sc, "balance", t)) {
    const p = cueP(sc, "balance", t, 0.5);
    const a = clamp(p * 1.5, 0, 1);
    if (P) {
      O.pill(ctx, st, "Lift = Weight", { x: 540, y: 1190, size: 44, color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, role: "diagram-label" });
      O.pill(ctx, st, "Thrust = Drag", { x: 540, y: 1258, size: 44, color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, role: "diagram-label" });
      if (cueOn(sc, "steady", t)) O.pill(ctx, st, "Steady flight!", { x: 540, y: 1332, size: 46, color: "#FFFFFF", bg: "#2F8F4E", border: "#FFFFFF", alpha: clamp(cueP(sc, "steady", t, 0.4) * 1.4, 0, 1), role: "diagram-label" });
    } else {
      O.pill(ctx, st, "Lift = Weight", { x: 270, y: 815, size: 38, color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, role: "diagram-label" });
      O.pill(ctx, st, "Thrust = Drag", { x: 1650, y: 815, size: 38, color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, role: "diagram-label" });
      if (cueOn(sc, "steady", t)) O.pill(ctx, st, "Steady flight!", { x: 1650, y: 742, size: 40, color: "#FFFFFF", bg: "#2F8F4E", border: "#FFFFFF", alpha: clamp(cueP(sc, "steady", t, 0.4) * 1.4, 0, 1), role: "diagram-label" });
    }
  }
  if (sc.showSpeaker && !P) drawSpeakerAvatar(sc, t);
}

// ---------------------------------------------------------------------------
// SCENE: wing_cutaway
// ---------------------------------------------------------------------------
function renderWingCutaway(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  const Wx = P ? 520 : 960;
  const Wy = V(sc.wingAt || (P ? [520, 900, 0.8] : [960, 520, 1.12]))[1];
  const S = V(sc.wingAt || (P ? [520, 900, 0.8] : [960, 520, 1.12]))[2];
  const stallP = cueP(sc, "stall", t, 1.4) * (1 - cueP(sc, "recover", t, 1.0));
  const aoa = lerp(sc.aoa ?? 0.14, sc.stallAoa ?? 0.34, Easing.inOutCubic(stallP));
  const flowP = cueP(sc, "airflow", t, 1.4);
  const airP = sc.airflowFromStart === false ? 1 : Math.max(flowP, 0);
  const topP = cueP(sc, "pressureTop", t, 0.6);
  const botP = cueP(sc, "pressureBelow", t, 0.6);
  const deflP = cueP(sc, "deflect", t, 0.6);
  const liftP = cueP(sc, "lift", t, 0.5);
  const c = 560;

  ctx.save();
  ctx.translate(Wx, Wy);
  ctx.scale(S, S);
  ctx.rotate(aoa);
  D.drawAirfoil(ctx, { x: 0, y: 0, s: 1, c, aoa: 0, glow: 0.22 + 0.1 * liftP });
  if (airP > 0) D.drawAirflow(ctx, { c, t, reveal: airP, speedScale: 1 - 0.45 * stallP, topColor: stallP > 0.5 ? "#FFD7A0" : "#BFF0FF", bottomColor: "#FFE2A8" });
  if (stallP > 0.05) {
    // swirling, separated air over the rear top surface
    ctx.save();
    ctx.globalAlpha = Math.min(1, stallP * 1.6);
    for (let i = 0; i < 9; i++) {
      const cx = c * (0.08 + (i % 4) * 0.11) + Math.sin(t * 4 + i * 1.7) * c * 0.03;
      const cy = -c * 0.24 - (i % 3) * c * 0.05;
      const rr = c * 0.035;
      ctx.strokeStyle = i % 2 ? "#FFC46B" : "#FF9B6A";
      ctx.lineWidth = 6;
      ctx.lineCap = "round";
      ctx.beginPath();
      const ph = t * 6 + i;
      ctx.arc(cx, cy, rr, ph, ph + Math.PI * 1.25);
      ctx.stroke();
    }
    ctx.restore();
  }
  if (deflP > 0) D.drawDeflectionArrow(ctx, { c, t, alpha: deflP, progress: deflP });
  ctx.restore();

  if (topP > 0.02) {
    ctx.save();
    ctx.translate(Wx, Wy);
    ctx.scale(S, S);
    ctx.rotate(aoa);
    D.drawPressureArrows(ctx, { c, t, topAlpha: topP * (1 - stallP * 0.8), botAlpha: 0, bob: Math.sin(t * 2) * 0.5 });
    ctx.restore();
  }
  if (botP > 0.02) {
    ctx.save();
    ctx.translate(Wx, Wy);
    ctx.scale(S, S);
    ctx.rotate(aoa);
    D.drawPressureArrows(ctx, { c, t, topAlpha: 0, botAlpha: botP * (1 - stallP * 0.8), bob: Math.sin(t * 2) * 0.5 });
    ctx.restore();
  }
  // big LIFT arrow (world space, left/right of wing); fades out while the wing is stalled
  const liftVis = liftP * (1 - stallP);
  if (liftVis > 0.01) {
    const lx = P ? 905 : 330;
    const ly = P ? 1040 : 640;
    const len = P ? 190 : 175;
    D.drawForceArrow(ctx, { x: lx, y: ly, len, angle: -Math.PI / 2, color: "#2EC4B6", width: P ? 28 : 26, progress: liftVis, glow: 0.45 });
    if (liftVis > 0.4) {
      const a = clamp((liftVis - 0.4) / 0.3, 0, 1);
      O.pill(ctx, st, "LIFT!", { x: lx, y: ly - len - (P ? 44 : 40), size: V(P ? 50 : 44), color: "#FFFFFF", bg: "#2EC4B6", border: "#FFFFFF", alpha: a, role: "diagram-label" });
    }
  }
  // labels
  const labelSet = [];
  if (topP > 0.05 && stallP < 0.5) labelSet.push({ key: "fast", text: "Faster air  →  lower pressure", x: P ? 540 : 960, y: P ? 600 : 200, bg: "#3E8FD6", alpha: topP * (1 - smoothstep(0.15, 0.5, stallP)) });
  if (botP > 0.05 && stallP < 0.5) labelSet.push({ key: "slow", text: "Slower air  →  higher pressure", x: P ? 540 : 960, y: P ? 1150 : 800, bg: "#E08A1E", alpha: botP * (1 - smoothstep(0.15, 0.5, stallP)) });
  if (deflP > 0.25) {
    const a = clamp((deflP - 0.25) / 0.4, 0, 1);
    labelSet.push({ key: "defl", text: "Wing pushes air DOWN", x: P ? 640 : 1430, y: P ? 1240 : 790, bg: "#177E78", alpha: a * (1 - stallP) });
  }
  if (stallP > 0.45) {
    const a = clamp((stallP - 0.45) / 0.3, 0, 1);
    labelSet.push({ key: "stall", text: "Too much tilt  →  air swirls  →  STALL!", x: P ? 540 : 960, y: P ? 1230 : 800, bg: "#C43A28", alpha: a });
  }
  for (const lb of labelSet) {
    if (lb.alpha <= 0.01) continue;
    O.pill(ctx, st, lb.text, { x: lb.x, y: lb.y, size: V(P ? 40 : 34), color: "#FFFFFF", bg: lb.bg, border: "rgba(255,255,255,0.85)", alpha: lb.alpha, maxWidth: P ? 900 : 760, role: "diagram-label" });
  }
  // small "air flows →" hint
  if (flowP > 0.1 && !P && stallP < 0.5) {
    O.pill(ctx, st, "Air flows this way  →", { x: 1560, y: 290, size: 28, color: "#DDF6FF", bg: "rgba(14,34,84,0.75)", border: "rgba(140,210,255,0.5)", alpha: flowP, padX: 16, padY: 7, role: "diagram-label" });
  }
  if (sc.showSpeaker && !P) drawSpeakerAvatar(sc, t);
}

// ---------------------------------------------------------------------------
// SCENE: thrust_drag (propeller and jet variants)
// ---------------------------------------------------------------------------
function renderThrustDrag(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  const mode = sc.mode || "propeller";
  const thrustP = cueP(sc, "thrust", t, 0.6);
  const dragP = cueP(sc, "drag", t, 0.6);
  const steadyP = cueP(sc, "steady", t, 0.5);

  if (mode === "propeller") {
    const pa = V(sc.planeAt || (P ? [520, 900, 1.08] : [780, 570, 1.2]));
    const [px, py, ps] = pa;
    const flip = sc.planeFlip !== false; // default facing right
    const dir = flip ? 1 : -1; // forward direction
    const shake = thrustP > 0 ? Math.sin(t * 46) * 1.4 * thrustP : 0;
    withCamera(cam, () => {
      drawSkyhopper(ctx, { x: px + shake, y: py, s: ps, flip, angle: 0.0, t, propSpin: 0.12 + 1.1 * thrustP, wheels: true });
    });
    // backwash arrows pushed backward by the propeller (drawn over the plane so they read clearly)
    if (thrustP > 0.05) {
      ctx.save();
      const lanes = [-146, -122, 104, 130];
      for (let i = 0; i < 8; i++) {
        const lane = i % lanes.length;
        const yOff = lanes[lane] * ps;
        const ph = ((t * 1.4 + i * 0.17) % 1 + 1) % 1;
        const startX = px + dir * 214 * ps;
        const xx = startX - dir * ph * (300 * ps + 80);
        const yy = py + yOff;
        const wob = Math.sin(t * 9 + i) * 4;
        ctx.strokeStyle = lane >= 2 ? "#FFD166" : "#8FE3FF";
        ctx.lineWidth = 10;
        ctx.lineCap = "round";
        ctx.globalAlpha = thrustP * Math.sin(ph * Math.PI) * 0.95;
        ctx.beginPath();
        ctx.moveTo(xx, yy + wob);
        ctx.lineTo(xx - dir * 84, yy + wob);
        ctx.stroke();
        ctx.fillStyle = lane >= 2 ? "#FFD166" : "#8FE3FF";
        ctx.beginPath();
        ctx.moveTo(xx - dir * 104, yy + wob);
        ctx.lineTo(xx - dir * 76, yy + wob - 15);
        ctx.lineTo(xx - dir * 76, yy + wob + 15);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();
    }
    const lx = P ? 540 : 960;
    // forward THRUST arrow
    if (thrustP > 0) {
      const ax0 = px + dir * (205 * ps);
      D.drawForceArrow(ctx, { x: ax0, y: py + 24 * ps, len: 170 * ps, angle: flip ? 0 : Math.PI, color: "#E8503A", width: P ? 24 : 24, progress: thrustP });
    }
    // DRAG arrow (opposite, above the plane)
    if (dragP > 0) {
      const ay = py - 150 * ps;
      D.drawForceArrow(ctx, { x: px + dir * 236 * ps, y: ay, len: 150 * ps, angle: flip ? Math.PI : 0, color: "#F2A900", width: P ? 24 : 24, progress: dragP });
    }
    // labels
    if (thrustP > 0.4) {
      const a = clamp((thrustP - 0.4) / 0.3, 0, 1);
      O.pill(ctx, st, "Propeller pushes air BACK", { x: P ? 380 : 420, y: V(P ? 640 : 360), size: V(P ? 38 : 32), color: "#FFFFFF", bg: "#177E78", border: "#FFFFFF", alpha: a, maxWidth: P ? 640 : 560, role: "diagram-label" });
      O.pill(ctx, st, "THRUST  →  plane moves forward!", { x: P ? 540 : 1450, y: V(P ? 1210 : 640), size: V(P ? 40 : 34), color: "#FFFFFF", bg: "#E8503A", border: "#FFFFFF", alpha: a, maxWidth: P ? 880 : 760, role: "diagram-label" });
    }
    if (dragP > 0.4) {
      const a = clamp((dragP - 0.4) / 0.3, 0, 1);
      O.pill(ctx, st, "DRAG  ←  air resists", { x: P ? 540 : 1440, y: V(P ? 300 : 360), size: V(P ? 38 : 32), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 880 : 560, role: "diagram-label" });
    }
    if (sc.jetInset) {
      const jp = cueP(sc, "jet", t, 0.5);
      if (jp > 0.05) {
        const at = V(sc.jetInset);
        ctx.save();
        ctx.globalAlpha = clamp(jp * 1.3, 0, 1);
        ctx.fillStyle = "rgba(12,23,56,0.82)";
        roundRect(ctx, at[0] - 270, at[1] - 140, 540, 280, 28);
        ctx.fill();
        ctx.strokeStyle = "rgba(120,190,255,0.6)";
        ctx.lineWidth = 4;
        ctx.stroke();
        ctx.restore();
        D.drawJetEngine(ctx, { x: at[0] - 60, y: at[1] + 22, s: 0.68, t, power: 0.8 + 0.2 * thrustP, alpha: clamp(jp * 1.3, 0, 1) });
        O.pill(ctx, st, "Jet engines push hot gas back too!", { x: at[0], y: at[1] - 100, size: 30, color: "#FFE9A8", bg: "rgba(12,23,56,0.9)", border: "rgba(255,209,102,0.7)", alpha: clamp(jp * 1.3, 0, 1), maxWidth: 480, padX: 16, padY: 6, role: "diagram-label" });
      }
    }
  } else {
    // ---- JET ENGINE mode (wind tunnel lab)
    const ea = V(sc.engineAt || (P ? [500, 760, 1.02] : [840, 470, 1.28]));
    const [ex, ey, es] = ea;
    D.drawJetEngine(ctx, { x: ex, y: ey, s: es, t, power: 0.55 + 0.45 * thrustP });
    // exhaust arrows pushed backward (to the right; exhaust exits at +212*es)
    if (thrustP > 0.05) {
      for (let i = 0; i < 4; i++) {
        const yy = ey + [-62, -20, 22, 62][i] * es * 0.55;
        const p = clamp((thrustP * 1.3 - i * 0.08), 0, 1);
        D.drawForceArrow(ctx, { x: ex + 222 * es, y: yy, len: (120 + i * 8) * es, angle: 0, color: i === 2 ? "#FF9A3C" : "#FFD166", width: 16, progress: p, glow: 0.3 });
      }
      // reaction arrow: plane pushed forward (left)
      const p = clamp((thrustP - 0.2) / 0.5, 0, 1);
      D.drawForceArrow(ctx, { x: ex - 222 * es, y: ey, len: 165 * es, angle: Math.PI, color: "#E8503A", width: P ? 24 : 26, progress: p });
    }
    if (dragP > 0.05) {
      D.drawForceArrow(ctx, { x: ex + 222 * es, y: ey - 150 * es * 0.7, len: 120 * es * 0.8, angle: 0, color: "#F2A900", width: 20, progress: dragP, glow: 0.3 });
    }
    if (thrustP > 0.35) {
      const a = clamp((thrustP - 0.35) / 0.3, 0, 1);
      O.pill(ctx, st, "Jet pushes hot gas BACK", { x: P ? 785 : 1460, y: V(P ? 560 : 260), size: V(P ? 34 : 34), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 500 : 620, role: "diagram-label" });
      O.pill(ctx, st, "Plane pushed FORWARD!", { x: P ? 295 : 420, y: V(P ? 560 : 700), size: V(P ? 34 : 34), color: "#FFFFFF", bg: "#E8503A", border: "#FFFFFF", alpha: a, maxWidth: P ? 480 : 560, role: "diagram-label" });
    }
    if (dragP > 0.35) {
      const a = clamp((dragP - 0.35) / 0.3, 0, 1);
      O.pill(ctx, st, "DRAG  →  slows it down", { x: P ? 540 : 1500, y: V(P ? 1170 : 690), size: V(P ? 38 : 34), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 700 : 600, role: "diagram-label" });
    }
  }
  if (steadyP > 0.05 && (sc.balanceAt !== false)) {
    const a = clamp(steadyP * 1.5, 0, 1);
    O.pill(ctx, st, "Thrust = Drag  →  steady speed!", { x: P ? 540 : 960, y: V(P ? 1340 : 835), size: V(P ? 42 : 38), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 900 : 900, role: "diagram-label" });
  }
  if (sc.showSpeaker && !P) drawSpeakerAvatar(sc, t);
}

// ---------------------------------------------------------------------------
// SCENE: try_it (paper_strip | paper_plane)
// ---------------------------------------------------------------------------
function renderTryIt(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  const sl = slots(sc.environment);
  const exp = sc.experiment || "paper_strip";
  if (sc.safetyText && cueOn(sc, "safety", t)) {
    const sa = clamp(cueP(sc, "safety", t, 0.4) * 1.4, 0, 1);
    O.pill(ctx, st, sc.safetyText, { x: P ? 540 : 960, y: sc.safetyY ? V(sc.safetyY)[1] : (P ? 300 : 150), size: V(P ? 34 : 32), color: "#1B2A4A", bg: "#FFE14D", border: "#E8503A", alpha: sa, padX: 26, padY: 12, maxWidth: P ? 900 : 1120, role: "diagram-label" });
  }

  if (exp === "paper_strip") {
    const miloAt = V(sc.miloAt || (P ? [250, sl.G, 1.16] : [430, sl.G, 1.2]));
    const tillyAt = V(sc.tillyAt || (P ? [820, sl.G, 1.08] : [1480, sl.G, 1.14]));
    const blowP = cueP(sc, "blow", t, 0.5);
    const liftP = cueP(sc, "lift", t, 1.4);
    const act = activeLine(sc.id, t);
    const miloTalk = act && act.speaker === "milo" ? talkState(act, t) : 0;
    const tillyTalk = act && act.speaker === "tilly" ? talkState(act, t) : 0;
    // Milo holds the strip to his mouth with his right hand
    const miloFlip = false;
    const handLocalX = 96, handLocalY = -150;
    const hx = miloAt[0] + handLocalX * miloAt[2];
    const hy = miloAt[1] + handLocalY * miloAt[2];
    withCamera(cam, () => {
      // strip behind/in front of Milo's hand
      D.drawPaperStrip(ctx, { x: hx, y: hy, s: V(P ? 0.86 : 1.0), t, len: 400, curl: liftP, blowing: blowP });
      drawCharacter(ctx, "milo", {
        x: miloAt[0], y: miloAt[1], s: miloAt[2], t, expr: blowP > 0.3 ? "excited" : (act && act.speaker === "milo" && act.emote ? act.emote : "happy"),
        talk: miloTalk * (1 - blowP * 0.8), pose: { armR: 84 + 28 * blowP, armL: 18, ...(act && act.speaker === "milo" ? gesturePose(act.gesture) : {}) },
      });
      drawCharacter(ctx, "tilly", {
        x: tillyAt[0], y: tillyAt[1], s: tillyAt[2], t, flip: true,
        expr: act && act.speaker === "tilly" ? act.emote || "happy" : "curious", talk: tillyTalk,
        pose: { armR: 22, armL: 22, ...(act && act.speaker === "tilly" ? gesturePose(act.gesture) : {}) },
      });
    });
    if (blowP > 0.1) {
      const a = clamp(blowP * 1.4, 0, 1) * (1 - smoothstep(0.1, 0.6, 0));
      O.pill(ctx, st, "Fast air hugs the curve  →  pushes less on top", { x: P ? 560 : 960, y: V(P ? 760 : 380), size: V(P ? 38 : 34), color: "#FFFFFF", bg: "#3E8FD6", border: "#FFFFFF", alpha: clamp(blowP * 1.4, 0, 1), maxWidth: P ? 860 : 700, role: "diagram-label" });
    }
    if (liftP > 0.25) {
      const a = clamp((liftP - 0.25) / 0.35, 0, 1);
      O.pill(ctx, st, "Higher pressure underneath pushes UP!", { x: P ? 540 : 960, y: V(P ? 1210 : 800), size: V(P ? 38 : 34), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 880 : 760, role: "diagram-label" });
    }
  } else {
    // paper_plane: Milo throws; the plane glides across the scene
    const miloAt = V(sc.miloAt || (P ? [260, sl.G, 1.16] : [420, sl.G, 1.18]));
    const tillyAt = V(sc.tillyAt || (P ? [820, sl.G, 1.08] : [700, sl.G, 1.14]));
    const zuzuAt = V(sc.zuzuAt || (P ? [560, sl.G, 1.0] : [1150, sl.H * 0.52, 1.1]));
    const throwP = cueP(sc, "throw", t, 2.8);
    const bent = 1 - cueP(sc, "fix", t, 0.6);
    const act = activeLine(sc.id, t);
    const hand = [miloAt[0] + 90 * miloAt[2], miloAt[1] - 168 * miloAt[2]];
    const end = V(sc.planeEnd || (P ? [640, 720, 1.5] : [1420, 330, 1.5]));
    withCamera(cam, () => {
      if (throwP > 0) {
        const e = Easing.outQuad(throwP);
        const px = lerp(hand[0], end[0], e);
        const py = lerp(hand[1], end[1], e) + Math.sin(throwP * Math.PI) * -60 + Math.sin(t * 3) * 8 * (1 - e * 0.5);
        drawPaperPlane(ctx, px, py, V(0.85 + 0.5 * e), -0.25 * (1 - e) + 0.04 * Math.sin(t * 2.2), false, t);
      } else {
        drawPaperPlane(ctx, hand[0] + 44, hand[1] - 6, 0.85, -0.1 + Math.sin(t * 9) * 0.24 * bent, false, t, "#FFFDF6", bent);
      }
      drawCharacter(ctx, "milo", {
        x: miloAt[0], y: miloAt[1], s: miloAt[2], t,
        expr: act && act.speaker === "milo" ? act.emote || "excited" : throwP > 0.05 ? "excited" : "happy",
        talk: act && act.speaker === "milo" ? talkState(act, t) : 0,
        pose: { armR: throwP > 0 && throwP < 0.25 ? 120 : throwP >= 0.25 ? 140 : 60, waveR: throwP >= 0.25 && throwP < 0.6 ? 0.6 : 0, armL: 20 },
      });
      drawCharacter(ctx, "tilly", {
        x: tillyAt[0], y: tillyAt[1], s: tillyAt[2], t, flip: true,
        expr: act && act.speaker === "tilly" ? act.emote || "happy" : "happy",
        talk: act && act.speaker === "tilly" ? talkState(act, t) : 0,
        pose: { armR: 22, armL: 22, ...(act && act.speaker === "tilly" ? gesturePose(act.gesture) : {}) },
      });
      drawCharacter(ctx, "zuzu", {
        x: zuzuAt[0], y: zuzuAt[1], s: zuzuAt[2], t,
        expr: act && act.speaker === "zuzu" ? act.emote || "excited" : throwP > 0.1 ? "amazed" : "happy",
        talk: act && act.speaker === "zuzu" ? talkState(act, t) : 0,
        pose: { armR: 120, waveR: 0.5, ...(act && act.speaker === "zuzu" ? gesturePose(act.gesture) : {}) },
      });
    });
    if (bent > 0.05 && throwP <= 0) {
      const a = clamp(bent * 1.4, 0, 1);
      O.pill(ctx, st, "Bent wing  →  wobbly, crooked flight!", { x: P ? 540 : 960, y: V(P ? 600 : 180), size: V(P ? 38 : 34), color: "#FFFFFF", bg: "#E8503A", border: "#FFFFFF", alpha: a, maxWidth: P ? 900 : 900, role: "diagram-label" });
    }
    if (cueOn(sc, "tip", t)) {
      const a = clamp(cueP(sc, "tip", t, 0.4) * 1.4, 0, 1);
      O.pill(ctx, st, "Level wings + a straight throw = smooth flight!", { x: P ? 540 : 960, y: V(P ? 610 : 190), size: V(P ? 38 : 34), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF", alpha: a, maxWidth: P ? 900 : 900, role: "diagram-label" });
    }
    if (sc.showSpeaker && !P) drawSpeakerAvatar(sc, t);
  }
}

// ---------------------------------------------------------------------------
// SCENE: recap_quiz
// ---------------------------------------------------------------------------
function renderRecapQuiz(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  withCamera(cam, () => {
    drawSceneProps(sc, t, false);
    renderCast(sc, t);
  });
  const firstPause = (pausesByScene[sc.id] || [])[0];
  const quizStart = sc.quizStartAt ? anchorAbs(sc.quizStartAt, sc.id) : (firstPause ? firstPause.start : Infinity);
  const inQuiz = t >= quizStart - 0.3;
  const headText = inQuiz ? sc.quizHeading || "Quiz Time!" : sc.cardsHeading || "Big Discoveries!";
  O.heading(ctx, st, headText, { x: P ? 540 : 960, y: V(P ? 250 : 150), size: V(P ? 86 : 76), color: "#FFFFFF", strokeColor: O.PAL.ink, strokeWidth: 12, maxWidth: P ? 900 : 1400 });
  // cards phase
  const cardsA = inQuiz ? 0 : 1;
  if (cardsA > 0) {
    const cards = sc.cards || [];
    const n = cards.length || 1;
    cards.forEach((c, i) => {
      const t0 = anchorAbs(c.revealAt, sc.id);
      const p = clamp((t - t0) / 0.45, 0, 1);
      if (p <= 0) return;
      let geo;
      if (P) {
        if (n >= 4) geo = { x: 540, y: 470 + i * 292, w: 880, h: 262, ts: 42, bs: 34 };
        else geo = { x: 540, y: 520 + i * 345, w: 880, h: 300, ts: 46, bs: 38 };
      } else {
        if (n >= 4) geo = { x: 960 + (i - (n - 1) / 2) * 470, y: 470, w: 440, h: 340, ts: 36, bs: 28 };
        else geo = { x: 960 + (i - (n - 1) / 2) * 520, y: 470, w: 480, h: 340, ts: 40, bs: 32 };
      }
      O.factCard(ctx, st, {
        x: geo.x, y: geo.y + (1 - p) * 24, w: geo.w, h: geo.h, title: c.title, body: c.body, color: c.color,
        alpha: p, scale: 0.85 + 0.15 * Easing.outBack(p, 1.3), titleSize: geo.ts, bodySize: geo.bs,
        iconDraw: c.icon ? (ix, iy) => D.drawIcon(ctx, c.icon, ix, iy, 15, "#FFFFFF") : null,
      });
    });
  }
  if (sc.showSpeaker && !P) drawSpeakerAvatar(sc, t);
}

// ---------------------------------------------------------------------------
// SCENE: outro
// ---------------------------------------------------------------------------
function renderOutro(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  withCamera(cam, () => {
    renderCast(sc, t);
  });
  const x = P ? 540 : 540;
  const tHead = anchorAbs(sc.headingAt || 0.2, sc.id);
  O.heading(ctx, st, sc.headingText || "Wonder On!", { x, y: V(P ? 250 : 280), size: V(P ? 108 : 124), color: "#FFE14D", strokeColor: O.PAL.ink, strokeWidth: 14, t, t0: tHead, alpha: clamp((t - tHead) / 0.16, 0, 1), maxWidth: P ? 900 : 820 });
  const qLines = sc.questionLines || [sc.question || ""];
  qLines.forEach((ln, i) => {
    const t0 = anchorAbs(sc.questionAt || "line:q1", sc.id) + i * 0.35;
    const a = clamp((t - t0) / 0.18, 0, 1);
    if (a <= 0) return;
    O.heading(ctx, st, ln, { x, y: V(P ? 382 + i * 78 : 405 + i * 66), size: V(P ? 54 : 48), color: "#FFFFFF", strokeColor: O.PAL.ink, strokeWidth: 10, t, t0, alpha: a, maxWidth: P ? 900 : 780, wobble: 0 });
  });
  const tBrand = anchorAbs(sc.brandAt || "line:brand", sc.id);
  const bA = clamp((t - tBrand) / 0.2, 0, 1);
  if (bA > 0) {
    O.heading(ctx, st, sc.brandText || "Tiny Encounters", { x, y: V(P ? 640 : 625), size: V(P ? 88 : 72), color: "#FFFFFF", strokeColor: "#2F8F4E", strokeWidth: 12, t, t0: tBrand, alpha: bA, maxWidth: P ? 900 : 760 });
    const tTag = tBrand + 0.35;
    O.heading(ctx, st, sc.tagline || "Little adventures, big discoveries.", { x, y: V(P ? 742 : 712), size: V(P ? 44 : 38), color: "#FFF6E5", strokeColor: O.PAL.ink, strokeWidth: 8, t, t0: tTag, alpha: clamp((t - tTag) / 0.2, 0, 1), maxWidth: P ? 900 : 760, wobble: 0 });
    const tCta = tBrand + 0.7;
    if (t >= tCta) {
      O.pill(ctx, st, sc.cta || "Ask a grown-up to follow us!", {
        x, y: V(P ? 868 : 800), size: V(P ? 40 : 34), color: "#1B2A4A", bg: "#FFD166", border: "#FFFFFF",
        alpha: clamp((t - tCta) / 0.2, 0, 1), scale: 0.75 + 0.25 * Easing.outBack(clamp((t - tCta) / 0.35, 0, 1), 1.3), maxWidth: P ? 900 : 760, role: "cta",
      });
    }
  }
}

// ---------------------------------------------------------------------------
// SCENE: concept (topic illustration card + cue-gated callouts)
// ---------------------------------------------------------------------------
function renderConcept(sc, t, sT, sDur) {
  const cam = cameraAt(sc, t);
  drawEnvironment(ctx, sc.environment, { W, H, P, t, cam });
  const box = P ? { x: 540, y: 900, s: 0.94 } : { x: 960, y: 560, s: 0.64 };
  const rev = {};
  for (const k of ["a", "b", "c", "d"]) rev[k] = cueP(sc, k, t, 0.55);
  const pausing = !!currentPause(sc.id, t);
  withCamera(cam, () => {
    ctx.save();
    ctx.translate(box.x, box.y);
    ctx.scale(box.s, box.s);
    CX.drawConcept(ctx, sc.concept, { t, sT, rev });
    ctx.restore();
  });
  const slot = P
    ? { top: [540, 520], bottom: [540, 1282], bottom2: [540, 1370] }
    : { top: [960, 300], bottom: [960, 845], bottom2: [1600, 845] };
  if (!pausing) {
    for (const lb of sc.labels || []) {
      const t0 = anchorAbs(lb.at, sc.id);
      if (t < t0) continue;
      let alpha = clamp((t - t0) / 0.18, 0, 1);
      if (lb.until) {
        const t1 = anchorAbs(lb.until, sc.id);
        alpha *= 1 - clamp((t - (t1 - 0.15)) / 0.15, 0, 1);
        if (t >= t1) continue;
      }
      if (alpha <= 0.01) continue;
      const pos = slot[lb.slot || "bottom"] || slot.bottom;
      const px = lb.x != null ? V(lb.x) : pos[0];
      const py = lb.y != null ? V(lb.y) : pos[1];
      O.pill(ctx, st, lb.text, {
        x: px, y: py, size: V(lb.size ?? (P ? 40 : 34)), color: "#FFFFFF", bg: lb.bg || "#177E78",
        border: "rgba(255,255,255,0.85)", alpha, maxWidth: V(lb.maxWidth ?? (P ? 900 : 760)),
        role: "diagram-label", scale: 0.8 + 0.2 * Easing.outBack(clamp((t - t0) / 0.3, 0, 1), 1.3),
      });
    }
  }
  if (sc.showSpeaker) {
    if (P) drawSpeakerAvatarAt(sc, t, 955, 186, 58, false);
    else drawSpeakerAvatar(sc, t);
  }
}

// ---------------------------------------------------------------------------
// Master loop
// ---------------------------------------------------------------------------
const RENDERERS = {
  title_card: renderTitleCard,
  story: renderStory,
  four_forces: renderFourForces,
  wing_cutaway: renderWingCutaway,
  thrust_drag: renderThrustDrag,
  try_it: renderTryIt,
  recap_quiz: renderRecapQuiz,
  outro: renderOutro,
  concept: renderConcept,
};

function currentScene(t) {
  const scs = timing.scenes;
  for (let i = scs.length - 1; i >= 0; i--) if (t >= scs[i].start) return scs[i];
  return scs[0];
}
function currentCue(sceneId, t) {
  const ls = linesByScene[sceneId] || [];
  for (const l of ls) for (const c of l.cues || []) if (t >= c.start - 0.02 && t <= c.end + 0.05) return c;
  return null;
}
function currentPause(sceneId, t) {
  return (pausesByScene[sceneId] || []).find((p) => t >= p.start && t < p.end) || null;
}
function currentAnswer(sceneId, t) {
  const ls = linesByScene[sceneId] || [];
  for (const l of ls) if (l.answer && t >= l.start - 0.05 && t <= l.end + 0.6) return l;
  return null;
}

st.start((t) => {
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, W, H);
  const sct = currentScene(t);
  const sc = SCENE_CFG[sct.id];
  const sT = t - sct.start;
  const sDur = sct.end - sct.start;
  if (!sc) {
    ctx.fillStyle = "#FFF6E5";
    ctx.fillRect(0, 0, W, H);
    return;
  }
  const fn = RENDERERS[sc.type] || renderStory;
  fn(sc, t, sT, sDur);

  // scene-start soft fade from cream (skip when the previous scene shares this environment:
  // a cream flash between two dark lab scenes would read as a luminance reversal)
  const scIdx = timing.scenes.findIndex((s) => s.id === sct.id);
  const prevSc = scIdx > 0 ? timing.scenes[scIdx - 1] : null;
  const sameEnv = !!(prevSc && prevSc.environment && prevSc.environment === sct.environment);
  const fadeIn = sameEnv ? 0 : 1 - clamp(sT / 0.28, 0, 1);
  if (fadeIn > 0.01) {
    ctx.fillStyle = withAlpha("#FFF6E5", fadeIn * 0.85);
    ctx.fillRect(0, 0, W, H);
  }

  // brand bug (not during outro or when hidden)
  if (!sc.hideBug && sc.type !== "outro") O.brandBug(ctx, st, { P, W, H, label: spec.brand || "Tiny Encounters" });

  // pause-and-think banner
  const pp = currentPause(sct.id, t);
  if (pp) {
    O.pauseBanner(ctx, st, { P, W, H, prompt: pp.prompt || "Think about it!", hint: pp.hint || "Pause and think!", t, t0: pp.start, dur: pp.end - pp.start, y: pp.y != null ? V(pp.y) : null });
  }
  // answer reveal badge
  const ans = currentAnswer(sct.id, t);
  if (ans) {
    const yAns = V(ans.answerY ?? (P ? 470 : 200));
    O.answerBadge(ctx, st, { text: ans.answer, P, W, H, t, t0: ans.start - 0.05, y: yAns, color: "#2F8F4E" });
  }
  // captions
  const cue = currentCue(sct.id, t);
  if (cue) O.captionBar(ctx, st, { P, W, H, cue, t });
});

window.EXPLAINER_META = { id: spec.productionId, title: spec.title, duration: timing.duration };
