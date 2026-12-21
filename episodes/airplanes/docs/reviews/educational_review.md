# Independent Educational Review — Round 2 (Re-review after rebuild)

**Package:** Tiny Encounters pilot "How Do Airplanes Fly?" — `airplanes-long`, `airplanes-short-lift`, `airplanes-short-thrust`
**Reviewer role:** Independent educational reviewer (did not author or produce the content). Round-1 report preserved at `episodes/airplanes/docs/reviews/educational_review_round1_FAIL.md`.
**Review date:** 2026-12-21 (round 2)
**Rebuilt package measured from artifacts:**
- `airplanes-long` — 364.28 s (6:04), 13 scenes, 83 spoken lines, 910 words, **179.5 wpm**, 6 pauses (2.4–2.6 s), 1920×1080, 30 fps
- `airplanes-short-lift` — 45.70 s, 3 scenes, 12 spoken lines, 104 words, **167.9 wpm**, 1 pause (3.0 s), 1080×1920, 30 fps
- `airplanes-short-thrust` — 46.07 s, 3 scenes, 12 spoken lines, 110 words, **175.9 wpm**, 1 pause (3.0 s), 1080×1920, 30 fps

---

## 1. Overall verdict (round 2)

# PASS

All **2 Major** and **11 Minor** findings from round 1 are resolved, verified from primary evidence (specs, renderer code, timing/audio/QA JSON, captions, contact sheets, and targeted frames sampled from the rebuilt `video.mp4`). No **Critical**, **Major** or **Minor** findings remain. The science is accurate and still free of M1–M11 (M10 now fully resolved), the Try It segments now carry explicit safety framing, `short-lift` now speaks at a 4–8-appropriate rate, think-pauses are voiced and no longer display the answer, and the "Wobbly Wing" resolution is now shown and explained.

**Remaining items: 0 Critical · 0 Major · 0 Minor · 8 Notes** (all optional polish or governance housekeeping; listed in §4).

### Round-1 finding disposition (summary)

| R1 id | Sev. | Finding | Status | Verification evidence |
|---|---|---|---|---|
| L1 | Major | No safety cue in long-form Try It | **FIXED** | Specs s08 `l_safe1` + `safetyText`; s09 `l_safe2` + `safetyText`; captions contain both lines; frames at 223.3 s, 244.8 s (s08), 259.0 s, 264.0 s, 270.4 s (s09) show the yellow/red "Safety first…" pill at top, no overlap with brand bug or other pills; pill persists whole scene; captions present for all 83 lines |
| S1 | Major | `short-lift` 218.4 wpm (Milo 227.8) | **FIXED** | `short-lift.json` voices: Milo `am_puck` speed **0.78**, Zuzu `af_sky` **0.95**; `audio_report.json`: 104 words / 37.16 s = **167.9 wpm**; `timing.json`: Milo 166.0 wpm, Zuzu 183.3 wpm; every line 143–191 wpm (was 209–273); a_l4/a_l4b and a_l6/a_l6b split; runtime 45.70 s (within 30–55 s); `speech_rate_guideline` check passed |
| L2 | Minor | l_t2 "…forward, into the air." | **FIXED** | Spec l_t2: "That is THRUST. The engine pushes the airplane forward, through the air!"; caption verified |
| L3 | Minor | l_d2 "It pulls backward…" | **FIXED** | Spec l_d2: "Air pushes back! That is DRAG. It pushes backward, like invisible wind."; caption verified |
| L4/L5 | Minor | "Pilots tilt the wing just a little at a time."; 28–29-word turns | **FIXED** | l_wl11 now ends at "…the wing loses lift."; new l_wl11b: "Pilots tilt the wing only a little. If it tilts too far, they level it out again!"; new `recover` cue (stallP multiplied by `1 − cueP(recover)`); frame 160.3 s shows level wing, swirls gone, LIFT arrow + "LIFT!" pill restored, caption "If it tilts too far, they level it out again!"; l_ts4 split into l_ts4 (15 words) + l_ts4b (11 words); s05 split into s05a (46.6 s) + s05b (26.2 s) |
| L6 | Minor | Think-pauses unvoiced; answer labels visible during pauses | **FIXED** | Voiced prompts before every pause (l_pf, l_pw, l_pt, l_q1p, l_q2p, l_q3p; a_lq; b_lq), each ending ~0.36 s before its pause; `hideDuringPause` in `cueOn`/`cueP` (episode.js lines 103, 109); frames at pause midpoints 85.4 s (p_four), 124.0 s (p_wing1), 176.0 s (p_thrust1) show answer labels/arrows hidden and pause banner clean (s06 banner moved to y=780, no longer covers the plane); quiz cards hidden from `quizStartAt` = l_q1p (frame 324.9 s shows "Quiz Time!" with no cards; frame 322.6 s shows the 4 "Big Discoveries!" cards during l_rc3; frame 330.0 s shows "✓ LIFT!" badge after pause) |
| L7 | Minor | Paper-strip label "Fast air on top → lower pressure" (M10 partial) | **FIXED** | episode.js line 675: "Fast air hugs the curve  →  pushes less on top"; frame 244.8 s and contact sheet s08 show it with "Higher pressure underneath pushes UP!" |
| L8 | Minor | Jet-lab label "DRAG ← slows it down" contradicted rightward drag arrow | **FIXED** | episode.js line 624: "DRAG  →  slows it down"; frame 213.0 s shows the label with "→" and the amber drag arrow pointing right (backward for the left-facing jet); "Jet pushes hot gas BACK" / "Plane pushed FORWARD!" unchanged and correct |
| L9 | Minor | Paper-plane fix asserted, not shown/explained | **FIXED** | l_tpl1: "Found it! One wing is bent up, so the air pushes it sideways and it wobbles." + pill "Bent wing  →  wobbly, crooked flight!" + visibly bent red wing tip (frame 259.0 s); l_tpl1b: "Let's straighten both wings level, so the air flows smoothly on both sides!" + `fix` cue straightens the wing (frame 264.0 s, red tip gone, bent pill gone); then throw/tip unchanged (frame 270.4 s) |
| T1 | Minor | `short-thrust` missing `steady` cue; weak b_l9 confirmation | **FIXED** | `short-thrust.json` b02_prop cues now include `{"kind":"steady","at":"line:b_l8"}`; b_l9: "Exactly! When thrust equals drag, the speed stays steady — they work together!"; frames 31.3 s (b_l8) and 35.9 s (b_l9) show "Thrust = Drag  →  steady speed!" pill |
| S2 | Minor | short-lift pause: 2.0 s, unvoiced, answer on screen | **FIXED** | a_p1 now 3.0 s; prompt a_lq "Quick question! Which way does a wing push the air?"; `deflect` and `lift` cues carry `hideDuringPause`; frame 33.8 s (pause midpoint) shows pause banner with "Wing pushes air DOWN" / "LIFT!" / deflection arrow hidden (pressure labels remain, which do not give away the push direction); frame 36.7 s shows "✓ DOWN!" + labels restored |
| T2 | Minor | short-thrust pause: 2.0 s, unvoiced, answer on screen | **FIXED** | b_p1 now 3.0 s; prompt b_lq "Quick question! What does a propeller push backward?"; `thrust` cue `hideDuringPause`; frame 21.8 s (pause midpoint) shows banner with "Propeller pushes air BACK" / "THRUST → plane moves forward!" hidden; frame 18.5 s shows them during the voiced prompt; contact sheet b02 at 22.01 s confirms the hidden state |

---

## 2. Re-audit of changed / added spoken lines and labels

All 83 + 12 + 12 = 107 spoken lines were re-extracted from the rebuilt specs and re-checked; every line is present verbatim in `captions.srt` and in the generated scripts (`docs/scripts/*.md` match the specs 83/12/12 with zero missing lines). Lines unchanged from round 1 keep their round-1 verdicts (ACCURATE). Changed/new lines:

### 2.1 `airplanes-long` — new or changed lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason |
|---|---|---|---|---|---|
| l_t2 | Tilly | "That is THRUST. The engine pushes the airplane forward, through the air!" | ACCURATE | C4, C14 | "into the air" ambiguity removed; thrust acts along flight direction |
| l_d2 | Tilly | "Air pushes back! That is DRAG. It pushes backward, like invisible wind." | ACCURATE | C5 | Drag = air pushing back; consistent with card "Air resists and pushes backward." |
| l_pf | Zuzu | "Quick question! Which force pushes an airplane up?" | ACCURATE | C3 | Voiced prompt for p_four |
| l_pw | Zuzu | "Quick question! Which way does the wing push the air?" | ACCURATE | C8 | Voiced prompt for p_wing1 |
| l_wl9 | Tilly | "Yes! Bigger wings, going faster, and a gentle tilt all make more lift." | ACCURATE | C11, C12 | "faster air" ambiguity removed |
| l_wl11 | Tilly | "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift." | ACCURATE | C13; M11 absent | Pure stall definition; long tail removed |
| l_wl11b | Tilly | "Pilots tilt the wing only a little. If it tilts too far, they level it out again!" | ACCURATE | C12, C13 | Matches brief §3.5 recovery wording ("Leveling the wing out lets the smooth air come back"); `recover` visual matches |
| l_pt | Zuzu | "Quick question! What does a propeller push backward?" | ACCURATE | C14 | Voiced prompt for p_thrust1 |
| l_tp6 | Tilly | "Big jet engines push hot gas backward too, so the airplane is pushed forward!" | ACCURATE | C15; M7 absent | "hot gas" consistent with l_j1/l_j2 |
| l_j1 | Tilly | "Here is a jet engine up close. It takes in air, squeezes it, and burns fuel to make hot gas." | ACCURATE | C15 | "takes in air" removes any "suck" wording |
| l_safe1 | Tilly | "Safety first! Do this with a grown-up — blow away from people, and never walk or run with paper near your mouth!" | ACCURATE + safety-complete | Brief §7 Demo 1 safety notes | Covers supervision, blowing away from people, no walking/running with paper at the mouth |
| l_ts4 | Tilly | "Watch! The fast air hugs the curve of the paper. It pushes less on top." | ACCURATE | C9, C10; M10 absent | Split turn; honest mechanism |
| l_ts4b | Tilly | "So the air underneath pushes the paper up! That's lift, just like a wing!" | ACCURATE | C9, C10; M5 absent | Pressure as push; no suction |
| l_safe2 | Tilly | "Safety first! Throw gently, away from people — and never at faces or eyes!" | ACCURATE + safety-complete | Brief §7 Demo 2 safety notes | Covers gentle throw, away from people, never at faces/eyes |
| l_tpl1 | Tilly | "Found it! One wing is bent up, so the air pushes it sideways and it wobbles." | ACCURATE (Note N1) | C19, C20; C8 | Kid-level cause of the wobble; see Note N1 on "pushes it sideways" |
| l_tpl1b | Tilly | "Let's straighten both wings level, so the air flows smoothly on both sides!" | ACCURATE | C19, C20 | Symmetric flow on both wings → balanced lift → straight glide; `fix` cue straightens the drawn wing |
| l_q1p | Zuzu | "Quiz time! Which force pushes an airplane up?" | ACCURATE | C3 | Voiced quiz prompt; cards now hidden from this line (`quizStartAt`) |
| l_q2p | Zuzu | "Next! A propeller pushes air backward. Which way does the airplane go?" | ACCURATE | C14 | Voiced quiz prompt |
| l_q3p | Zuzu | "Last one! Lift equals weight, and thrust equals drag. What does the airplane do?" | ACCURATE | C6 | Voiced quiz prompt |

### 2.2 `airplanes-short-lift` — all 12 lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason |
|---|---|---|---|---|---|
| a_l1 | Zuzu | "Milo! Why doesn't that giant airplane fall out of the sky?" | ACCURATE | C3, C6 | Hook (190.7 wpm) |
| a_l2 | Milo | "Great question! Let's zoom in on the wing and find out!" | ACCURATE | — | Transition (170.0 wpm) |
| a_l3 | Milo | "Look! A wing is curved on top and flatter underneath." | ACCURATE | C9 | Typical wing shape (159.8 wpm) |
| a_l4 | Milo | "Air over the top moves faster." | ACCURATE | C9; M1, M3 absent | Bernoulli view (156.2 wpm) |
| a_l4b | Milo | "So the pressure up there gets lower." | ACCURATE | C9 | (175.8 wpm) |
| a_l5 | Milo | "Under the wing, slower air pushes with higher pressure." | ACCURATE | C9; M5 absent | Pressure as push (143.0 wpm) |
| a_l6 | Milo | "The wing pushes air down." | ACCURATE | C8 | (149.6 wpm) |
| a_l6b | Milo | "And the air pushes the wing up. That's LIFT!" | ACCURATE | C8 | (182.1 wpm) |
| a_lq | Milo | "Quick question! Which way does a wing push the air?" | ACCURATE | C8 | Voiced prompt (165.4 wpm) |
| a_l7 | Milo | "Down! Push air down, and lift goes up!" | ACCURATE | C8 | Answer + badge "DOWN!" (177.2 wpm) |
| a_l8 | Milo | "Now you know the secret of lift!" | ACCURATE | — | Outro (189.3 wpm; was 273) |
| a_l9 | Zuzu | "Ask a grown-up to follow Tiny Encounters for more big discoveries!" | ACCURATE / safe CTA | — | (177.1 wpm) |

### 2.3 `airplanes-short-thrust` — all 12 lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason |
|---|---|---|---|---|---|
| b_l1 | Milo | "This airplane is really heavy! What pushes it forward?" | ACCURATE | C4 | Hook (194.7 wpm) |
| b_l2 | Tilly | "Let's look at the propeller!" | ACCURATE | C14 | 5-word exclamation (230.6 wpm; fine as a short line) |
| b_l3 | Tilly | "The propeller spins and pushes air backward!" | ACCURATE | C14 | (172.7 wpm) |
| b_l4 | Milo | "And the air pushes the airplane forward! Whoosh!" | ACCURATE | C14 | (199.1 wpm) |
| b_l5 | Tilly | "That push is called THRUST. Jet engines do it too, by pushing hot gas backward." | ACCURATE | C15; M7 absent | "hot gas" fixed (163.5 wpm) |
| b_lq | Tilly | "Quick question! What does a propeller push backward?" | ACCURATE | C14 | Voiced prompt (167.9 wpm) |
| b_l6 | Milo | "Air! But something pushes back, right?" | ACCURATE | C5 | Answer + badge "AIR!" (short exclamation, 213.6 wpm) |
| b_l7 | Tilly | "Yes! DRAG is air pushing back. Smooth shapes cut through it!" | ACCURATE | C5, C16 | (174.8 wpm) |
| b_l8 | Milo | "So when thrust equals drag, the airplane goes at a steady speed?" | ACCURATE | C6 | (200.9 wpm) |
| b_l9 | Tilly | "Exactly! When thrust equals drag, the speed stays steady — they work together!" | ACCURATE | C6 | Confirmation now explicit (144.8 wpm) |
| b_l10 | Milo | "Thrust pushes the airplane forward!" | ACCURATE | C4 | Outro |
| b_l11 | Tilly | "Ask a grown-up to follow Tiny Encounters for more big discoveries!" | ACCURATE / safe CTA | — | — |

### 2.4 On-screen labels — changed / new / verified

| Production / scene | Exact on-screen text | Verdict | Evidence |
|---|---|---|---|
| long s04 pause | "Which force pushes an airplane UP?" / "Pause and think!" (all four force pills + balance chips hidden) | ACCURATE | Frame 85.4 s |
| long s05a pause | "Which way does the wing push the air?" / "Pause and think!" ("Wing pushes air DOWN" + deflection arrow hidden; pressure pills remain) | ACCURATE | Frame 124.0 s |
| long s05b | "Too much tilt  →  air swirls  →  STALL!" then after `recover`: "Faster air → lower pressure", "Slower air → higher pressure", "Wing pushes air DOWN", "LIFT!" all restored, wing level | ACCURATE | Frames 149.6 s, 154.5 s, 160.3 s |
| long s06 pause | "What does a propeller push backward?" / "Pause and think!" (thrust labels, arrow, backwash hidden; banner y=780, plane unobstructed) | ACCURATE | Frame 176.0 s |
| long s06 | "Propeller pushes air BACK" · "THRUST → plane moves forward!" · "DRAG ← air resists" (plane faces right; drag arrow leftward) | ACCURATE | Frame 189.5 s |
| long s07 | "Jet pushes hot gas BACK" · "Plane pushed FORWARD!" · "DRAG  →  slows it down" · "Thrust = Drag  →  steady speed!" (amber drag arrow rightward) | ACCURATE | Frames 199.0 s, 213.0 s |
| long s08 | "Safety first: do this with a grown-up — never walk or run with paper at your mouth!" (yellow pill, red border, top centre; persists) · "Fast air hugs the curve  →  pushes less on top" · "Higher pressure underneath pushes UP!" | ACCURATE; M10 resolved | Frames 223.3 s, 229.4 s, 233.6 s, 244.8 s; contact sheet s08 |
| long s09 | "Safety first: throw gently — never at people!" (persists) · "Bent wing  →  wobbly, crooked flight!" (while bent) · "Level wings + a straight throw = smooth flight!" (after fix/throw) | ACCURATE | Frames 259.0 s, 264.0 s, 270.4 s |
| long s11 | "Big Discoveries!" + 4 cards (LIFT / WEIGHT / THRUST / DRAG) during l_rc1–l_rc3, then "Quiz Time!" from l_q1p with cards hidden; badges "LIFT!", "FORWARD!", "STEADY FLIGHT!" after each pause | ACCURATE | Frames 322.6 s, 324.9 s, 327.7 s, 330.0 s; contact sheet s11 |
| long s12 | "Wonder On!" · "What do rockets push down / to zoom up into space?" · "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow Tiny Encounters!" | ACCURATE / safe CTA | Contact sheet s12; spec |
| short-lift a02 | "Faster air  →  lower pressure" · "Slower air  →  higher pressure" (visible during pause) · "Wing pushes air DOWN" + "LIFT!" (hidden during pause, restored at a_l7) | ACCURATE | Frames 14.2 s, 30.1 s, 33.8 s, 36.7 s; contact sheet a02 |
| short-lift a03 | "You did it!" · "Now you know why / airplanes stay up!" · "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow us!" | ACCURATE / safe CTA | Contact sheet a03 |
| short-thrust b02 | "Propeller pushes air BACK" · "THRUST  →  plane moves forward!" (visible during prompt, hidden during pause, restored at b_l6) · "DRAG  ←  air resists" · "Thrust = Drag  →  steady speed!" (from b_l8) | ACCURATE | Frames 18.5 s, 21.8 s, 31.3 s, 35.9 s; contact sheet b02 |
| short-thrust b03 | "You did it!" · "Thrust pushes the / airplane forward!" · "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow us!" | ACCURATE / safe CTA | Contact sheet b03 |

---

## 3. The 11-misconception checklist (M1–M11) — round 2

| # | Misconception | Status | Evidence |
|---|---|---|---|
| M1 | Equal transit time / longer path | **not present** | l_wl3 / l_wl4 / a_l4 / a_l4b / a_l5 state faster-top / slower-bottom without any "must meet at the back" wording |
| M2 | Bernoulli alone or Newton alone | **not present** | l_wl7 "Both ideas work together: push air down, and faster air on top gives lower pressure. That is lift."; short-lift presents both (a_l4–a_l6b) without exclusivity |
| M3 | Venturi / half-nozzle | **not present** | No funnel/nozzle/squeeze for a wing; "squeezes" only for the jet compressor (l_j1) |
| M4 | Air underneath only / skipping stone | **not present** | Top-surface reduced push explicit in l_wl3, l_ts4, pressure arrows (shorter blue arrows down on top, longer orange up from below), "Wing pushes air DOWN", l_wl7 |
| M5 | Suction | **not present** | l_ts4 "pushes less on top"; l_ts4b/l_wl5 "air underneath pushes… up"; a_l5 "pushes with higher pressure"; label "Higher pressure underneath pushes UP!"; no "suck/pull" for lift (l_j1 now "takes in air") |
| M6 | Only curved wings can make lift | **not present** | Never stated; paper plane (flat wings) flies after straightening; "going faster, and a gentle tilt" (l_wl9) names tilt as a lift factor |
| M7 | Jet pushes against the air behind it | **not present** | l_tp6/l_j1/l_j2/b_l5 and labels "Jet pushes hot gas BACK" / "Plane pushed FORWARD!" describe accelerating exhaust backward and reaction forward; "hot gas" now consistent; outro rocket question still action–reaction on exhaust (Note N5) |
| M8 | Engines hold the plane up | **not present** | l_f1, l_ss3, l_ss4, card LIFT; l_t2 now "forward, through the air!" removes the round-1 ambiguity; paper plane flies with no engine |
| M9 | Rudder steers like a steering wheel | **not present** | l_ss6 "The rudder points the nose left or right." (unchanged; brief-endorsed wording) |
| M10 | Paper strip "proves Bernoulli" | **not present** (was partial) | Spoken l_ts4/l_ts4b honest ("fast air hugs the curve… pushes less on top"); label now "Fast air hugs the curve  →  pushes less on top" (verified frame 244.8 s) |
| M11 | Stall means the engine stops | **not present** | l_wl11 "the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift."; l_wl11b recovery; label "Too much tilt → air swirls → STALL!" |

---

## 4. Remaining findings (Notes only — no action required for release)

| # | Severity | Exact quote / evidence | Issue | Optional suggestion |
|---|---|---|---|---|
| N1 | Note | Tilly (l_tpl1): "Found it! One wing is bent up, so the air pushes it sideways and it wobbles." | Kid-level simplification: a bent-up wing makes lift (and drag) uneven side-to-side, so the plane rolls/banks and veers — "the air pushes it sideways" is acceptable for 4–8 and the pill ("Bent wing → wobbly, crooked flight!") is apt, but "uneven lift tips it sideways" would be slightly more precise. Not a listed misconception. | Optional reword: "One wing is bent up, so it lifts more on one side — it tips sideways and wobbles!" |
| N2 | Note | Frames 30.1 s (short-lift, during a_lq), 18.5 s (short-thrust, during b_lq), and the long-form prompts l_pf/l_pw/l_pt | The voiced prompt is spoken while the diagram labels are still fully visible (e.g., "Wing pushes air DOWN" / "Propeller pushes air BACK" show during "Quick question!…"); labels then hide for the pause. The think-pause itself is clean (round-1 defect fixed); only the lead-in still shows the labelled diagram. | Optional: start `hideDuringPause` hiding at the prompt line start rather than at the pause start, so the diagram clears when the question is asked. |
| N3 | Note | Long-form s05a pause (frame 124.0 s) | Pause banner sits over part of the lower pressure arrows; the "Slower air → higher pressure" pill remains fully legible below it. Cosmetic, transient. | Optional layout tweak only. |
| N4 | Note | `short-thrust` b_l2 "Let's look at the propeller!" (230.6 wpm, 5 words), b_l6 "Air! But something pushes back, right?" (213.6 wpm, 6 words); `airplanes-long` l_ss7 288 wpm (1.88 s) | A few very short exclamations exceed 200 wpm; overall rates are 175.9 (short-thrust) and 179.5 (long) wpm and all are intelligible-rate exclamations. Not a pacing defect. | None needed. |
| N5 | Note | Milo (l_o1): "Wonder on, explorers! What do rockets push down to zoom up into space?" | Premise is accurate (rocket expels exhaust downward → pushed up, Newton 3); the future rocket episode must answer "hot gas/exhaust", not air, to stay clear of M7. | Brief the next episode's answer accordingly. |
| N6 | Note | `airplanes-long` now 364.3 s (6:04), 179.5 wpm; `airplanes-short-thrust` 46.1 s | Both within targets (long 4:30–6:30; Shorts 30–55 s); long is near the upper bound and short-thrust grew from 39.5 s to 46.1 s after the voiced prompt/pause — acceptable. Scenes all within 15–65 s (s01 2.9 s title, s12 12.5 s outro; s04 48.4 s, s05a 46.6 s, s05b 26.2 s, s06 30.8 s). s05 split resolved the 66.4 s scene overrun. | None needed. |
| N7 | Note | `out/airplanes-long/qa/distribution_plan.dryrun.json` (timestamp 20:30, before the 22:43–22:59 rebuild) still lists `durationSec` 322.315 / 32.282 / 39.521 and old `videoSha256` prefixes (`ec51a404cb1f`, `dc251556f747`, `30d90dfbe5bf`); actual rebuilt videos hash to `dc101b54e860` (long), `50f27738cacd` (short-lift), `1c467452b597` (short-thrust) | Governance housekeeping, not educational: the dry-run distribution plan is stale and must be regenerated from the rebuilt artifacts before any approval/upload; spec `qa.status` is still `"pending"` for all three productions. `madeForKids: true`, `categoryId 27`, `approvalRequired: true`, `containsSyntheticMedia: false` unchanged. | Regenerate the dry-run plan (new SHA-256/durations) and record `educational_reviewed` sign-off against this round-2 PASS. |
| N8 | Note | All three specs: `containsSyntheticMedia: false` with TTS voices (Kokoro-82M) and procedurally synthesized music/Foley; Shorts CTA pill still "Ask a grown-up to follow us!" (optional round-1 note, not applied) | As in round 1: cartoon animation with non-realistic characters makes `false` defensible; confirm against current YouTube synthetic-media policy at upload. Shorts CTA pill relies on the brand name shown above it. | Optional. |

---

## 5. Age-appropriateness, tone, narrative, YouTube-kids check (round 2)

- **Speech rates (measured, `timing.json`/`audio_report.json`):** long 179.5 wpm overall (Gale 146.4, Tilly 170.6, Zuzu 196.8, Milo 211.4 — Milo/Zuzu carry mostly short reactions and the new voice prompts); short-lift **167.9 wpm** (Milo 166.0, Zuzu 183.3; line range 143.0–190.7 — was 209–273); short-thrust **175.9 wpm** (Tilly 166.1, Milo 196.0). All three are now within a 4–8-appropriate band.
- **Pauses:** long 6 pauses (2.6, 2.4, 2.4, 2.6, 2.6, 2.6 s), each immediately preceded by a voiced prompt; Shorts 1 pause each at **3.0 s**, voiced. Answer labels/arrows hidden during every pause (verified by frame sampling). Quiz cards hidden from the first quiz prompt onward.
- **Vocabulary/sentence length:** unchanged low-complexity text (round-1 Flesch ≈ 90 / 91 / 80; 3+ syllable words 3–8 %); the only 28–29-word turns were split (l_ts4/l_ts4b; l_wl11/l_wl11b). New safety lines are short-clause and concrete; the printed safety pill text is longer than the spoken version but matches or simplifies it ("paper at your mouth" vs spoken "paper near your mouth"; "never at people!" vs spoken "away from people — and never at faces or eyes!").
- **Safety/tone:** Try It segments now open with Tilly's spoken "Safety first!…" line and a persistent yellow/red pill in s08 and s09; nothing frightening (mild "Uh-oh!" at stall, immediately resolved); no manipulative engagement tactics; CTA unchanged, routed through a grown-up ("Ask a grown-up to follow Tiny Encounters…").
- **Narrative:** the "Case of the Wobbly Wing" now has a visible cause (bent red wing tip + "Bent wing → wobbly, crooked flight!"), a visible fix (`fix` cue straightens it; "Let's straighten both wings level, so the air flows smoothly on both sides!"), and a consistent resolution ("Level wings and a straight throw make it glide smoothly!" → "The wobbly wing is fixed!"); the stall beat now shows recovery (level out → streamlines reattach → LIFT arrow returns). Problem → discovery → resolution is coherent end to end.
- **Shorts:** still distinct, non-excerpt, one-idea pieces (LIFT; THRUST & DRAG); now each voiced prompt + 3.0 s pause makes the think moment accessible to pre-readers; short-thrust's closing balance idea is now both spoken explicitly (b_l9) and labelled ("Thrust = Drag → steady speed!", verified frames 31.3 s and 35.9 s).
- **YouTube kids/made-for-kids:** `madeForKids: true` throughout; education category 27; question-based titles/thumbnails; no external links or commercial pitches; approval gate still on (dry-run only). Automated QA recorded as passed: audio 8/8 checks each (loudness −14.6/−14.6/−14.9 LUFS, true peak −1.4/−1.5/−1.4 dBFS, 0 clipping, no long silences, no caption-sync issues), readcheck passed, `video_qa` passed (durations match timing; flash heuristic 0.49 reversals/min long, 0 / 0 Shorts — heuristic only), schema validation ok, production reports show no errors/warnings.

---

## 6. What I did NOT verify (round 2)

1. **Audio was not auditioned.** I did not listen to voices, pronunciation (e.g., "Zuzu", "Gale", "Skyhopper", "hot gas", "level it out"), prosody, music, SFX, lip-sync, or perceived pace/intelligibility. Speech rates come from `timing.json` / `audio_report.json` (word boundaries are character-weight estimates, not forced alignment); `speech_rate_guideline`, loudness, clipping and caption-sync results are the build's recorded automated checks, not re-run by me.
2. **Video was not watched end-to-end.** Visual verification used the three rebuilt contact sheets plus 30 targeted frames extracted with ffmpeg from the rebuilt `video.mp4` (pause midpoints for all 8 pauses, stall/recovery, jet labels, safety pills, bent/fixed wing, throw, quiz prompt/answer, cards, short-lift and short-thrust prompts/pauses/steady pills). I did not review frame-by-frame motion, animation smoothness, the 1920×1080 long thumbnail or `poster.jpg`, or full-resolution text rendering beyond these frames; no frame showed clipped or overlapped text. Strobe/flash safety relies on the build's 12 Hz heuristic scan (explicitly not a certified Harding test).
3. **External sources were not re-fetched.** No network calls; scientific verdicts remain anchored to `claims.json` C1–C20 / M1–M11 and the research brief's recorded NASA/Smithsonian/Britannica/Babinsky material (unchanged since round 1).
4. **No child testing / educator review.** Age-appropriateness is judged from measured rates, readability heuristics and design evidence, not from children watching.
5. **Not re-run:** render pipeline, `readcheck`, schema validation, ffprobe checks (recorded JSON artifacts inspected only); `distribution_plan.dryrun.json` was inspected and found stale (Note N7) but not regenerated.
6. **YouTube policy** not re-read live (`containsSyntheticMedia`, made-for-kids implications as in round 1, Note N8).

---

*End of round-2 review. Only this file was created; no other project files were modified (targeted frames were written to and removed from the OS temp directory).*
