# Tiny Encounters — Brand Bible v2.0

> **Tiny Encounters** — *Little adventures, big discoveries.*
> Original animated educational universe for children aged 4–8 (English first; localisation-ready).

---

## 1. Brand foundation

| Element | Definition |
|---|---|
| Brand name | **Tiny Encounters** |
| Tagline | **Little adventures, big discoveries.** |
| Series name | **The Tiny Encounters** (episodes numbered; pilot = Ep. 1) |
| Promise | Every episode turns one genuine "why/how" question into a warm, funny, original mini-adventure led by four friends who discover the answer together. |
| Audience | Children 4–8 (co-viewing parents welcome). Simple English, short sentences, concrete nouns, one new idea at a time. |
| Tone | Curious, kind, gently funny, never sarcastic, never frightening, never manipulative. |
| Content pillars | 1) Animals & dinosaurs · 2) Space & astronomy · 3) Science & everyday discoveries · 4) Machines, vehicles & engineering · 5) Nature, oceans & the environment |
| Originality rule | No copied characters, names, scripts, thumbnails or visual identities from other channels. All artwork, music, sound, stories and code are original or MIT/OFL/Apache-licensed (see `MONETIZATION_AND_COMPLIANCE.md`). |

---

## 2. The cast (original, four recurring characters)

Design principle: **distinct silhouette first** — each character must be recognisable as a solid black shape and by colour alone.

| Character | Species / role | Silhouette signature | Personality | Voice profile (Kokoro-82M, Apache-2.0) |
|---|---|---|---|---|
| **Milo** | Young red fox · explorer & question-asker | Tall pointed ears + bushy white-tipped tail + aviator goggles on forehead + red scarf | Energetic, impulsive, brave, asks the question the audience is thinking; first to try things | `am_puck`, speed 1.07, pitch ×1.00 — bright, playful kid energy |
| **Tilly** | Tortoise · scientist & inventor | Big domed honeycomb shell + round red glasses + tiny leaf sprout | Calm, precise, kind; explains step by step and loves experiments ("Let's try a test!") | `af_bella`, speed 0.96, pitch ×1.00 — warm, gentle, clear |
| **Zuzu** | Hover-bot helper · measurement & Zoom Lens | Round cream orb + teal visor with LED face + spinning propeller antenna | Eager, literal, funny; counts, measures and zooms inside things ("Zoom lens on!") | `af_sky`, speed 1.10, pitch ×1.06 — quick, bright, slightly higher |
| **Captain Gale** | Old wandering albatross · sky pilot & mentor | Long yellow-orange beak + wide dark wings + navy captain's cap + brass compass | Warm, wise, storyteller; has flown everywhere and asks big questions back | `bm_george`, speed 0.90, pitch ×0.94 — mature, calm, reassuring |

**Turnaround & consistency**
- Character sheets: `docs/assets/character_lineup.jpg`, `docs/assets/character_expressions.jpg`, `docs/assets/character_flight_pose.jpg`.
- All rigs are deterministic Canvas 2D functions in `studio/lib/characters.js`; proportions never vary — only `s` (uniform scale), `flip`, pose and expression.
- Rig contract: origin = ground anchor (soles at y = 0; Zuzu hovers around y ≈ −176·s). Design heights: Milo 372, Tilly 290, Zuzu 250, Gale 390 (local units).
- **Expressions**: `happy`, `curious`, `thinking`, `excited`, `worried`, `amazed`, `explaining`, `proud`, `neutral`.
- **Gestures**: `wave`, `waveBoth`, `point`, `pointUp`, `armsUp`, `think`, `explain`, `hold`, `stop`.
- **Lip-sync**: mouth opening follows the measured speech-energy envelope (`talkEnv`, 12 samples/s in `timing.json`); deterministic blinking; continuous idle motion (breathing, tail wag, propeller, hover bob).
- **Interaction rule**: 2–4 characters per story scene; the speaker's emote/gesture plays while listeners hold base expressions; in landscape diagram scenes a speaker avatar bubble shows who is talking.

---

## 3. Environments (reusable, original)

| Environment | Look & palette | Typical use |
|---|---|---|
| **Discovery Meadow** (`meadow`) | Sky-blue → cream horizon, rolling hills, Tilly's round-roof shed, apple tree, flowers | Home base, experiments, intros/outros |
| **Tilly's Hangar** (`hangar`) | Warm plank walls, arched open door to the sky, string lights, tool pegboard + blueprint, Skyhopper parked | Builds, briefings |
| **Airfield** (`airfield`) | Bright sky, snowy peaks, control tower, striped windsock, perspective runway | Take-off, thrust/drag |
| **Windy Coast** (`coast`) | Animated sea, sailboat, cliffs, red-white lighthouse, wind streaks | Captain Gale, wind/ocean topics |
| **Cloud Canyon** (`cloudcanyon`) | High sky, cloud-canyon walls, cloud-sea floor, peaks, sun rays | Flight diagrams, recap/quiz, short hooks |
| **Wing Lab** (`winglab`) | Deep indigo blueprint world, dot grid, rings, particles | "Zoom Lens" physics diagrams |
| **Wind Tunnel** (`windtunnel`) | Bright lab, glass test chamber, spinning fan, hazard-striped floor | Engine/airflow demonstrations |

Props: **The Skyhopper** (original coral-red / cream / teal bush plane with yellow spinner, round door, star emblem), paper plane, paper strip, clouds, flowers, crates.

---

## 4. Visual identity

**Colour tokens**: Ink navy `#1B2A4A` · cream `#FFF6E5` · paper `#FFFDF6` · sky `#8FD3F4` / deep `#3F8FD6` · grass `#7BC96F` / `#3E8E4F` · coral `#E8503A` · sun yellow `#FFD166` · teal `#2EC4B6` / `#177E78` · plum `#6B4E9B` · amber `#C9861A` / `#F2A900`.

- **Force colour language (consistent everywhere)**: LIFT = teal `#2EC4B6`, WEIGHT = plum `#6B4E9B`, THRUST = coral `#E8503A`, DRAG = amber `#F2A900`.
- **Typography**: **Fredoka** (SIL OFL 1.1) — 700 for headlines/pills, 600 for secondary text. Headline sizes: 16:9 → 76–124 px; 9:16 → 86–112 px; pills 26–58 px; captions 44 px (16:9) / 50 px (9:16, auto-shrinks to fit).
- **Outlines**: characters 4–6 px navy outlines with soft inner gradients and glossy catchlights; environments lineless with soft gradients; diagram labels in pill chips with white borders.
- **Lighting**: soft daylight; sun glow + rays; no harsh contrast, no strobe, no heavy shake.

---

## 5. Camera & composition rules

- **Native dual-aspect**: 16:9 (1920×1080) and 9:16 (1080×1920) authored independently via aspect-aware layout maps — never letterboxed or cropped.
- **Safe areas**: 16:9 x 96–1824, y 72–988; 9:16 x 72–1008, y 140–1700. Caption bar: y = 942 (16:9) / 1612 (9:16). Brand bug: top-right (16:9) / top-left (9:16). Pause banner: per scene (default 16:9 200 / 9:16 470).
- **Camera**: subtle only — zoom 1.00–1.06 with slow ease-in-out, pans ≤ 20 px; parallax in environment layers; no swinging, no rotation, no flashes.
- **Composition**: 16:9 → characters on the lower third at ground line, diagrams centred with labels in the upper/lower bands; 9:16 → vertical stack: headline/banner → diagram/hero → characters at ground (y ≈ 1440–1510) → caption bar.
- **Scene language**: 0.28 s soft fade from cream at each scene start; cues/labels reveal tied to dialogue lines.

---

## 6. Narrative & educational principles

1. **Big Question first** — concrete problem/question in the first seconds; no fixed channel intro; title card ≤ 3 s with a spoken welcome.
2. **Story carries the science** — Milo wants to fix his wobbly paper plane; answers are discovered in the world, not lectured.
3. **Show, then name** — visual phenomenon first, then the word (LIFT / WEIGHT / THRUST / DRAG).
4. **Think-and-respond pauses** — 2.0–2.6 s "Pause and think!" moments; a character reveals the answer right after.
5. **Try It** — safe, simple demonstration (paper strip; paper plane), with honest science.
6. **Accurate by design** — claims are researched and cited (`episodes/airplanes/research/claims.json`); wording follows the pedagogical brief:
   - Lift = wing pushes air **down**, air pushes wing **up** (Newton 3), **and** faster air over the curved top ⇒ **lower pressure** above (Bernoulli); both describe the same interaction. Never teach "equal transit time".
   - Never say "suction"; never say jets "push against the air behind them".
   - Stall = wing tilted too far, air swirls, lift drops (not engine failure).
   - Rudder **points the nose** left/right (yaw); do not teach car-style steering.
   - Paper-strip demo: fast air **hugs the curve** and pushes less on top; air underneath pushes the paper up.
7. **Vocabulary** — define 2–6 terms per long episode.
8. **Recap & quiz** — 2–4 "Big Discovery" cards, then quick questions with think pauses and answer badges.
9. **Wonder On!** — open question + safe CTA: *"Ask a grown-up to follow Tiny Encounters!"* No manipulative engagement tactics.
10. **Pacing** — short lines, 0.36 s gaps, scenes 15–65 s, first-season long-form target 4:30–6:30.

---

## 7. Sound identity

- **Music** (`pipeline/studio_music.py`, 100 % original procedural synthesis): 7 moods — `adventure` (108 BPM, C–G–Am–F), `curious` (100 BPM, Am–F–C–G), `playful` (116 BPM), `calm` (84 BPM), `mystery` (96 BPM), `celebrate` (120 BPM), `quiz` (104 BPM). Palette: glockenspiel melody, marimba arpeggio, soft pluck bass, soft kick, woodblock, shaker, sine pad.
- **Ambience** (procedural): meadow breeze + birds; hangar hum; airfield/cloud wind; coast swells + gull; winglab airy pad; wind-tunnel fan.
- **Foley**: 14 engine SFX (`whoosh`, `pop`, `chime`, `riser`…) placed at line/pause anchors.
- **Mix**: voice normalised to −0.9 dBFS peak → −7.5 dB ducking of music (gain 0.40) → ambience 0.9 / SFX 0.85 → loudnorm −14 LUFS, TP −1.5 dBTP.
- **Profiles**: `music_voice_sfx` (default), `music_voice`, `voice_only`, `sfx_only`.
- **Stems**: `voice_lines/<line>.wav`, `voice_by_speaker/<char>.wav`, `voice_full.wav`, `music.wav`, `ambience.wav`, `sfx.wav`, `master.wav`.

---

## 8. Logo & end-card lockup

- Wordmark: **Tiny Encounters** in Fredoka 700 (white fill + green outline `#2F8F4E`).
- End card: "Wonder On!" → open question → **Tiny Encounters** → tagline → CTA pill → cast waving on Discovery Meadow.
- Persistent bug: small rounded pill "★ Tiny Encounters" (top-right 16:9, top-left 9:16).

## 9. Localisation

- Spoken text lives in `spec.scenes[].beats[].text` (+ optional `caption`); voice profiles per character in `spec.audio.voices`.
- To localise: duplicate the production spec, translate beats, pick locale voices (Kokoro offers 54 voices), keep scenes; timing rebuilds automatically from TTS durations.
- **Known limitation**: diagram label strings are English literals inside `studio/lib/episode.js`; a localisation pass should move them to a per-production labels dictionary.
