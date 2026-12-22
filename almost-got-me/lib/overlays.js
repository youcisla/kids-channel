// overlays.js — text overlays for Tiny Encounters (captions, cards, banners).
// All visible text goes through ExplainerStage.drawText so the engine readcheck projects & audits it.
import { TAU, clamp, lerp, Easing, withAlpha, roundRect, sparkle4, starPath } from "./tiny.js";

export const FONT = "Fredoka, 'Trebuchet MS', sans-serif";
export const PAL = {
  ink: "#1B2A4A",
  cream: "#FFF6E5",
  paper: "#FFFDF6",
  sun: "#FFD166",
  coral: "#E8503A",
  teal: "#2EC4B6",
  tealDark: "#177E78",
  plum: "#6B4E9B",
  plumDark: "#3E2A6B",
  skyDeep: "#1F5FA8",
  green: "#2F8F4E",
  mustard: "#C9861A",
};

function popScale(t, t0, dur = 0.4) {
  return 0.6 + 0.4 * Easing.outBack(clamp((t - t0) / dur, 0, 1), 1.3);
}

/** Rounded pill with optional text (text registered via st.drawText). */
export function pill(ctx, st, text, o = {}) {
  const {
    x = 0, y = 0, size = 36, color = "#FFFFFF", bg = "rgba(20,32,66,0.88)", border = null,
    align = "center", padX = 22, padY = 12, alpha = 1, scale = 1, maxWidth = null,
    weight = 700, role = "label", shadow = true, strokeColor = null, strokeWidth = 0, font = FONT,
  } = o;
  if (alpha <= 0.01 || !String(text || "").trim()) return null;
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.font = `${weight} ${size}px ${font}`;
  let tw = ctx.measureText(text).width;
  let fs = size;
  const maxTextW = maxWidth ? maxWidth - padX * 2 : null;
  if (maxTextW && tw > maxTextW) {
    fs = Math.max(12, (size * maxTextW) / tw);
    ctx.font = `${weight} ${fs}px ${font}`;
    tw = ctx.measureText(text).width;
  }
  const w = tw + padX * 2;
  const h = fs * 1.22 + padY * 2;
  let bx = x - w / 2;
  if (align === "left") bx = x;
  else if (align === "right") bx = x - w;
  const by = y - h / 2;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  if (shadow) {
    ctx.shadowColor = "rgba(8,14,34,0.35)";
    ctx.shadowBlur = 18;
    ctx.shadowOffsetY = 6;
  }
  ctx.fillStyle = bg;
  roundRect(ctx, bx, by, w, h, h * 0.42);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  if (border) {
    ctx.strokeStyle = border;
    ctx.lineWidth = 4;
    ctx.stroke();
  }
  ctx.restore();
  // text (outside scaled ctx so readcheck projection matches; apply scale via own transform)
  if (scale !== 1) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(scale, scale);
    ctx.translate(-x, -y);
    st.drawText(text, x, y + 1, {
      size: fs, weight, family: font, color, align, baseline: "middle", maxWidth: maxWidth ? maxWidth - padX * 2 : null,
      strokeColor, strokeWidth, role, alpha: 1,
    });
    ctx.restore();
  } else {
    st.drawText(text, x, y + 1, {
      size: fs, weight, family: font, color, align, baseline: "middle",
      maxWidth: maxWidth ? maxWidth - padX * 2 : null, strokeColor, strokeWidth, role, alpha: 1,
    });
  }
  ctx.restore();
  return { x: bx, y: by, w, h };
}

/** Big display heading with pop animation & optional outline. */
export function heading(ctx, st, text, o = {}) {
  const {
    x = 960, y = 170, size = 96, color = "#FFFFFF", strokeColor = PAL.ink, strokeWidth = 12,
    align = "center", alpha = 1, scale = 1, maxWidth = 1500, t = 0, t0 = 0, role = "headline",
    shadowColor = "rgba(8,14,34,0.45)", wobble = 0.008, weight = 700,
  } = o;
  if (alpha <= 0.01) return;
  const sc = scale * (t0 ? popScale(t, t0, 0.42) : 1);
  ctx.save();
  ctx.globalAlpha *= alpha;
  ctx.translate(x, y);
  ctx.rotate(wobble * Math.sin((t || 0) * 2.2 + text.length));
  ctx.scale(sc, sc);
  st.drawText(text, 0, 0, {
    size, weight, family: FONT, align, baseline: "middle", color, strokeColor, strokeWidth,
    shadowBlur: 22, shadowColor, maxWidth, role, alpha: 1,
  });
  ctx.restore();
}

/** Word-highlight caption bar at the bottom of the frame. */
export function captionBar(ctx, st, o = {}) {
  const { P, W, H, cue, t } = o;
  if (!cue) return;
  const enter = Easing.outCubic(clamp((t - cue.start) / 0.16, 0, 1));
  const exit = 1 - clamp((t - (cue.end - 0.12)) / 0.12, 0, 1);
  const alpha = Math.min(enter, exit);
  if (alpha <= 0.01) return;
  const cx = W / 2;
  const cy = P ? H - 308 : H - 138;
  const maxW = P ? 930 : 1480;
  let size = P ? 50 : 44;
  const weight = 700;
  ctx.save();
  ctx.font = `${weight} ${size}px ${FONT}`;
  const words = cue.words && cue.words.length ? cue.words : [{ text: cue.text, start: cue.start, end: cue.end }];
  const spaceW = ctx.measureText(" ").width;
  let total = 0;
  for (let i = 0; i < words.length; i++) total += ctx.measureText(words[i].text).width + (i ? spaceW : 0);
  if (total > maxW) {
    size = Math.max(24, (size * maxW) / total);
    ctx.font = `${weight} ${size}px ${FONT}`;
    total = 0;
    for (let i = 0; i < words.length; i++) total += ctx.measureText(words[i].text).width + (i ? spaceW : 0);
  }
  const barW = total + (P ? 64 : 56);
  const barH = size * 1.34 + (P ? 30 : 24);
  const lift = (1 - enter) * 14;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.shadowColor = "rgba(6,10,26,0.45)";
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "rgba(16,26,56,0.86)";
  roundRect(ctx, cx - barW / 2, cy - barH / 2 + lift, barW, barH, barH * 0.36);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,0.14)";
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  // words (drawn individually so the active word can highlight; all registered for readcheck)
  ctx.save();
  ctx.globalAlpha = alpha;
  let wx = cx - total / 2;
  for (let i = 0; i < words.length; i++) {
    const w = words[i];
    const active = t >= w.start - 0.02 && t <= w.end + 0.06;
    const spoken = t > w.end + 0.06;
    const col = active ? "#FFE14D" : "#FFFFFF";
    ctx.font = `${weight} ${size}px ${FONT}`;
    const ww = ctx.measureText(w.text).width;
    st.drawText(w.text, wx, cy + lift + 1, {
      size, weight, family: FONT, color: col, align: "left", baseline: "middle",
      alpha: spoken ? 0.94 : 1, role: "caption",
    });
    wx += ww + spaceW;
  }
  ctx.restore();
  ctx.restore(); // close the outer save opened at the top of captionBar
}

/** Rounded fact card with colored header strip + body text (registered text). */
export function factCard(ctx, st, o = {}) {
  const {
    x, y, w, h, title, body, color = "#2EC4B6", icon = null, alpha = 1, scale = 1,
    iconDraw = null, titleSize = 34, bodySize = 26, role = "card", t = 0,
  } = o;
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.translate(-x, -y);
  // shadow + body
  ctx.save();
  ctx.shadowColor = "rgba(8,14,34,0.3)";
  ctx.shadowBlur = 24;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#FFFDF6";
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 26);
  ctx.fill();
  ctx.restore();
  ctx.strokeStyle = color;
  ctx.lineWidth = 6;
  roundRect(ctx, x - w / 2, y - h / 2, w, h, 26);
  ctx.stroke();
  // header pill
  const headH = titleSize * 1.5;
  ctx.fillStyle = color;
  roundRect(ctx, x - w / 2 + 14, y - h / 2 + 14, w - 28, headH, 18);
  ctx.fill();
  // icon bulb
  if (iconDraw) {
    iconDraw(x - w / 2 + 44, y - h / 2 + 14 + headH / 2);
  }
  const tx = iconDraw ? x - w / 2 + 78 : x;
  const align = iconDraw ? "left" : "center";
  st.drawText(title, iconDraw ? tx + 0 : tx, y - h / 2 + 14 + headH / 2 + 1, {
    size: titleSize, weight: 700, family: FONT, color: "#FFFFFF", align, baseline: "middle",
    maxWidth: w - (iconDraw ? 108 : 60), role,
  });
  // body
  if (body) {
    ctx.save();
    ctx.font = `600 ${bodySize}px ${FONT}`;
    const maxW = w - 44;
    const words = String(body).split(/\s+/);
    const lines = [];
    let cur = "";
    for (const word of words) {
      const cand = cur ? cur + " " + word : word;
      if (ctx.measureText(cand).width <= maxW) cur = cand;
      else { if (cur) lines.push(cur); cur = word; }
    }
    if (cur) lines.push(cur);
    ctx.restore();
    const lh = bodySize * 1.24;
    const bodyTop = y - h / 2 + 14 + headH + 22;
    const avail = h - headH - 50;
    const startY = bodyTop + Math.max(0, (avail - lines.length * lh) / 2) + lh * 0.5;
    lines.forEach((ln, i) => {
      st.drawText(ln, x, startY + i * lh, {
        size: bodySize, weight: 600, family: FONT, color: PAL.ink, align: "center", baseline: "middle", maxWidth: maxW, role,
      });
    });
  }
  ctx.restore();
}

/** Pause-and-think banner for interactive moments. */
export function pauseBanner(ctx, st, o = {}) {
  const { P, W, H, prompt, t, t0, dur, hint = "Pause and think!", y: yOpt = null } = o;
  const lt = t - t0;
  if (lt < 0 || lt > dur) return;
  const enter = Easing.outBack(clamp(lt / 0.35, 0, 1), 1.4);
  const exit = 1 - clamp((lt - (dur - 0.25)) / 0.25, 0, 1);
  const alpha = Math.min(1, lt / 0.12) * exit;
  const y = yOpt != null ? yOpt : P ? 470 : 200;
  const size = P ? 54 : 46;
  const maxW = P ? 920 : 1500;
  ctx.save();
  ctx.globalAlpha = alpha;
  ctx.font = `700 ${size}px ${FONT}`;
  let tw = ctx.measureText(prompt).width;
  let fs = size;
  if (tw > maxW - 210) { fs = Math.max(22, (size * (maxW - 210)) / tw); }
  const w = Math.min(maxW, tw * (fs / size) + 210);
  const h = fs * 1.25 + (P ? 116 : 100);
  const cx = P ? 540 : 960;
  ctx.save();
  ctx.translate(cx, y);
  ctx.scale(0.7 + 0.3 * enter, 0.7 + 0.3 * enter);
  ctx.shadowColor = "rgba(8,14,34,0.38)";
  ctx.shadowBlur = 26;
  ctx.shadowOffsetY = 8;
  ctx.fillStyle = "#FFFDF6";
  roundRect(ctx, -w / 2, -h / 2, w, h, 30);
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = PAL.coral;
  ctx.lineWidth = 7;
  ctx.stroke();
  // question badge
  ctx.fillStyle = PAL.sun;
  ctx.beginPath();
  ctx.arc(-w / 2 + 56, -h / 2 + 50, 34, 0, TAU);
  ctx.fill();
  ctx.strokeStyle = PAL.ink;
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.restore();
  st.drawText("?", cx - (w / 2 - 56) * (0.7 + 0.3 * enter), y - (h / 2 - 50) * (0.7 + 0.3 * enter), {
    size: 44, weight: 700, family: FONT, color: PAL.ink, align: "center", baseline: "middle", role: "prompt", alpha: 1,
  });
  ctx.restore();
  // prompt + hint text (outside the scaled pill; compute pill box in final coords)
  const yPrompt = y - fs * 0.12;
  st.drawText(prompt, cx, yPrompt, { size: fs, weight: 700, family: FONT, color: PAL.ink, align: "center", baseline: "middle", maxWidth: maxW - 120, alpha, role: "prompt" });
  // countdown dots row
  const hintY = y + fs * 0.78;
  st.drawText(hint, cx, hintY, { size: P ? 34 : 30, weight: 600, family: FONT, color: PAL.coral, align: "center", baseline: "middle", maxWidth: maxW - 160, alpha, role: "prompt" });
}

/** Small persistent brand bug. */
export function brandBug(ctx, st, o = {}) {
  const { P, W, H } = o;
  const x = P ? 92 : W - 104;
  const y = P ? 196 : 118;
  const align = P ? "left" : "right";
  ctx.save();
  ctx.globalAlpha = 0.92;
  ctx.font = `700 ${P ? 26 : 24}px ${FONT}`;
  const label = o.label || "Tiny Encounters";
  const tw = ctx.measureText(label).width;
  const w = tw + 74;
  const h = P ? 46 : 42;
  const bx = align === "left" ? x : x - w;
  ctx.fillStyle = "rgba(16,26,56,0.55)";
  roundRect(ctx, bx, y - h / 2, w, h, h / 2);
  ctx.fill();
  // star icon
  ctx.translate(bx + (P ? 28 : 26), y);
  ctx.fillStyle = PAL.sun;
  starPath(ctx, 0, 0, 12, 5, 0.45);
  ctx.fill();
  ctx.restore();
  st.drawText(label, bx + (P ? 48 : 46), y + 1, {
    size: P ? 26 : 24, weight: 700, family: FONT, color: "#FFF6E5", align: "left", baseline: "middle", alpha: 0.94, role: "brand-bug",
  });
}

/** Answer reveal badge (e.g. "Thrust!") shown after a pause / quiz question. */
export function answerBadge(ctx, st, o = {}) {
  const { text, P, W, H, t, t0, y = null, color = PAL.green } = o;
  if (t < t0) return;
  const lt = t - t0;
  const pop = popScale(t, t0, 0.4);
  const yy = y != null ? y : (P ? 470 : 200);
  const size = P ? 58 : 50;
  pill(ctx, st, "✓ " + text, {
    x: P ? 540 : 960, y: yy, size, color: "#FFFFFF", bg: color, border: "#FFFFFF",
    scale: pop, alpha: clamp(lt / 0.14, 0, 1), maxWidth: P ? 900 : 1200, role: "answer",
  });
}
