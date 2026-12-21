# Independent Educational Review — "How Do Airplanes Fly?" Pilot Package (Tiny Encounters)

**Reviewer role:** Independent educational reviewer (did not author, script, produce or previously review this content).
**Review date:** 2026-12-21
**Package under review:**
- `airplanes-long` — "How Do Airplanes Fly? ✈️ The Case of the Wobbly Wing" (16:9, 322.3 s / 5:22, 72 spoken lines, 12 scenes)
- `airplanes-short-lift` — "Why Don't Airplanes Fall? ✈️ The Secret of Lift" (9:16 Short, 32.3 s, 9 spoken lines, 3 scenes)
- `airplanes-short-thrust` — "What Pushes an Airplane Forward? ✈️ The Propeller Secret" (9:16 Short, 39.5 s, 11 spoken lines, 3 scenes)
**Target audience:** children aged 4–8 (specs: `minAge: 4`, `maxAge: 8`, `madeForKids: true`).

---

## 1. Overall verdict

# FAIL (as-is — not ready to publish)

**No Critical defects were found.** The science is accurate and carefully aligned with the verified claims C1–C20 and the misconception list M1–M11; there is nothing frightening, no manipulative engagement tactic, and the CTA is routed through a grown-up. The failure is driven by **2 Major** issues (both localized and cheap to fix) and **11 Minor** issues:

- **Major 1 (child-safety framing):** The long-form "Try It" segments instruct children to hold paper at the mouth and blow, and to throw a paper airplane, with **no safety cue** ("with a grown-up", "never throw at people/faces"), although the channel's own research brief lists choking/eye-injury/supervision notes for exactly these demos.
- **Major 2 (age-band pacing):** `short-lift` is delivered at **218.4 wpm** overall (Milo 227.8 wpm; lines up to 240 wpm; the outro line 273 wpm). That is ~23 % faster than the long form (177.3 wpm), which is itself brisk for 4–5-year-olds. The Short is too fast for the lower half of the 4–8 band.

**Expected outcome after fixes:** with the two Major items fixed (one added safety line in s08/s09; Milo's voice speed / line splits in `short-lift`), plus the 11 Minors, the package should pass re-review. No content rewrite is required; the pedagogical design, story and science hold up.

### Severity legend used in this report
| Severity | Meaning |
|---|---|
| **Critical** | Scientifically false or teaches a misconception; unsafe/frightening content; deceptive or manipulative engagement. Must not publish. |
| **Major** | Should be fixed before publishing — materially affects comprehension for the 4–8 band or child-safety framing. |
| **Minor** | Localized wording/label/pedagogical-design/consistency fix; not blocking alone but should be fixed in the same pass. |
| **Note** | Observation or optional improvement; no action required for release. |

---

## 2. Evidence inspected

| Evidence | Used for |
|---|---|
| `episodes/airplanes/research/airplanes_research.md` (§0–§12, incl. §2–§7, §9, §11–§12) | Claims, misconceptions, kid wording, safety notes, Shorts treatment notes |
| `episodes/airplanes/research/claims.json` (C1–C20, M1–M11, 38 sources) | Verdict anchoring and citations |
| `episodes/airplanes/specs/long.json`, `short-lift.json`, `short-thrust.json` | Every spoken beat, on-screen heading/pill/card/question/CTA text, voice speeds, publication metadata |
| `episodes/airplanes/docs/scripts/script_long.md`, `script_short_lift.md`, `script_short_thrust.md` | Cross-check that scripts match specs (they do, line for line) |
| `studio/lib/episode.js` (renderers `renderFourForces`, `renderWingCutaway`, `renderThrustDrag`, `renderTryIt`, `renderRecapQuiz`, `renderOutro`; cue logic `cueP`/`cueOn`; master loop) and `studio/lib/diagrams.js` (`drawForceArrow`, `drawPressureArrows`) | Exact on-screen diagram label literals, arrow directions, when labels/badges appear relative to pauses |
| `docs/BRAND_BIBLE.md` §1–§6 and `docs/CONTENT_STRATEGY.md` | Tone, narrative/educational principles, pacing rules, made-for-kids publishing policy |
| `out/*/preview/contact_sheet.jpg` (12 + 3 + 3 frames), `out/*/thumbnails/*.jpg` (long 1280×720; both Shorts 1080×1920) | Visual check of diagrams, labels, arrows, thumbnails |
| `out/*/timing.json`, `audio_report.json`, `qa/video_qa.json`, `qa/readcheck.json`, `qa/schema_validation.json`, `reports/production_report.json`, `captions.srt`, `qa/distribution_plan.dryrun.json` | Measured durations, speech rates, loudness, flash-scan, QA status, upload payload preflight |

The three scripts match the three specs beat-for-beat (72 / 9 / 11 lines), so the line-by-line audit below covers every spoken line in the productions.

---

## 3. Per-production findings

### 3.1 `airplanes-long` (length 5:22)

| # | Severity | Exact quote | Issue | Suggested rewording / fix | Source |
|---|---|---|---|---|---|
| L1 | **Major** | Tilly (l_ts1): "Hold this strip of paper just under your mouth." · (l_ts2) "Now blow gently across the top of the paper." · Milo (l_tpl2): "Ready? One, two, three, throw!" | The "Try It" segments directly invite 4–8-year-olds to put paper at the mouth and blow, and to throw a paper plane, with **no safety cue anywhere** (voice, on-screen pill, or caption). The research brief lists choking risk ("do not run or walk with paper in your mouth"), supervision for ages 4–5, "blow away from other people", "never aim at faces, eyes, or heads", and "use a blunt/soft nose" for these demos. The modeled in-story behavior is gentle and supervised (Tilly guides Milo), but the at-home viewer gets no instruction. Nothing hazardous is shown; the gap is the missing framing. | Add one spoken + on-screen line in s08, e.g. Tilly: "Do this with a grown-up — and never walk or run with paper near your mouth!" and one in s09, e.g. "Throw gently, and never at people!" (optionally a small "Ask a grown-up" pill during both Try It scenes). | Brief §7 Demo 1 & 2 safety notes; Brand Bible §6.5 ("Try It — safe, simple demonstration"); brief §11 ("safety line") |
| L2 | **Minor** | Tilly (l_t2): "That is THRUST. The engine pushes the airplane forward, into the air." | "into the air" implies the engine gets the airplane up — adjacent to M8 ("the engines hold the airplane up / without engines it cannot fly") and contradicting the episode's own point that the wings lift and thrust acts along the flight direction. Also the engine spins the propeller; it is the propeller/air that does the pushing (fine as kid shorthand elsewhere, but the "into the air" tail is the problem). | "That is THRUST. The engine pushes the airplane forward, through the air!" or simply end at "forward!" | C4, C14, C3; M8; brief §2.1, §4.1 |
| L3 | **Minor** | Tilly (l_d2): "Air pushes back! That is DRAG. It pulls backward, like invisible wind." | Drag is air **pushing** back; "pulls" is loose and internally inconsistent with the sentence just before it, and with the recap card "Air resists and pushes backward." Direction is correct, so this is wording only. | "It pushes backward, like invisible wind." | C5; brief §2.2 kid wording |
| L4 | **Minor** | Tilly (l_wl11): "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift. Pilots tilt the wing just a little at a time." | The stall definition is accurate (C13; M11 absent). The last sentence is misleading: gradual tilting is not what prevents a stall — any tilt beyond the critical angle stalls, and recovery is to **level the wing out** (C13; brief §3.5 kid wording: "Leveling the wing out lets the smooth air come back"). "Just a little at a time" implies you can keep tilting as long as you go slowly. | "…the wing loses lift. Pilots tilt the wing only a little — and if it tilts too far, they level it out again." | C12, C13; M11; brief §3.5 |
| L5 | **Minor** | Tilly (l_ts4): "Watch! The fast air hugs the curve of the paper. It pushes less on top, so the air underneath pushes the paper up! That's lift, just like a wing!" · Tilly (l_wl11): "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift. Pilots tilt the wing just a little at a time." | Two turns are 29 and 28 words (9.6 s and 9.4 s) — three sentences / 3–4 clauses each. Content is accurate; the length is at the upper limit for 4–5-year-olds to hold in working memory. | Split each into two lines (e.g., l_ts4 → "Watch! The fast air hugs the curve of the paper." + "It pushes less on top, so the air underneath pushes the paper up! That's lift, just like a wing!"; l_wl11 → "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift." + "Pilots tilt the wing only a little — and if it tilts too far, they level it out again.") | Brand Bible §1 ("short sentences, one new idea at a time"); §6.10 |
| L6 | **Minor** | Pause cards p_four, p_wing1, p_thrust1: "Which force pushes an airplane UP?" / "Which way does the wing push the air?" / "What does a propeller push backward?" ("Pause and think!") + on-screen diagram labels during those pauses | (a) The prompts are **on-screen text only** — no character reads them aloud; pre-readers (4–5, early 6) cannot access the question, only the 2.4–2.6 s silent gap and the answer line. (b) During the pause the diagram **still shows the answer**: p_four shows the "LIFT / pushes up" pill (cue `lift` fired at l_f1), p_wing1 shows "Wing pushes air DOWN" (cue `deflect` fired at l_wl5), p_thrust1 shows "Propeller pushes air BACK" / "THRUST → plane moves forward!" (cues fired at l_tp1). `cueP()` holds labels at full opacity until the scene ends; nothing hides labels during a pause (episode.js master loop, lines 853–863). The recap-quiz pauses (p_q1–p_q3, s11) are clean because the cards are hidden once `inQuiz` is true. | Have the speaking character read the prompt before the pause (e.g., Tilly: "Which force pushes an airplane up? Pause and think!"); fade diagram labels (or at least the answer pill/deflection arrow) during `currentPause`, revealing them on the answer line. | episode.js lines 104–109 (`cueP`), 359–362, 485–493, 568–576, 623–626, 819–863; spec pause/answer beats; Brand Bible §6.4 |
| L7 | **Minor** | On-screen label (s08, paper strip): "Fast air on top  →  lower pressure" | **Partial M10.** The spoken explanation is clean and matches the brief ("The fast air hugs the curve of the paper. It pushes less on top…"), but the label states the Bernoulli-style causation "fast air → lower pressure" as the reason the strip lifts. For this demo the air on top is a separate jet from the still room air below, so Bernoulli's equation should not be presented as the cross-side explanation (M10). The statement is not false (pressure above the curved sheet is lower while the jet follows it), but it is the exact simplification M10 flags. | "Fast air hugs the curve  →  pushes less on top" (keeps the honest mechanism and matches the voice line). Keep "Higher pressure underneath pushes UP!" as-is. | M10, C9, C10; brief §7 Demo 1; Brand Bible §6.6 |
| L8 | **Minor** | On-screen label (s07, jet lab): "DRAG  ←  slows it down" | Internal visual contradiction in the jet-lab scene: the engine faces left (intake left, exhaust right), the reaction arrow "Plane pushed FORWARD!" points left, and the amber drag force arrow is drawn **rightward** (`angle: 0`, episode.js line 611 — physically correct, backward). But the label's glyph "←" points left (= forward in this scene). In the propeller scene (plane faces right) "DRAG ← air resists" is consistent; only the jet variant is wrong. | In jet mode use "DRAG  →  slows it down" (or drop the arrow glyph: "DRAG slows it down") | episode.js lines 606–620; diagrams.js `drawForceArrow` (angle 0 = +x); C5; contact sheet s07 |
| L9 | **Minor** | Tilly (l_tpl1): "Now let's fix your paper airplane. Smooth wings, tilted just a little." · (l_tpl3) "Look! Level wings and a straight throw make it glide smoothly!" · Milo (l_tpl5): "It works! The wobbly wing is fixed!" · label: "Level wings + a straight throw = smooth flight!" | The "Case of the Wobbly Wing" resolution is **asserted, not shown or explained**: the viewer never sees what was wrong with the wing (bent? uneven? nose-heavy?) or how the four forces / lift / tilt discovered earlier explain the fix. The stated fix ("smooth wings, tilted just a little" + "level wings + straight throw") is plausible for paper planes but is not causally tied to the episode's science, which weakens the problem→discovery→resolution payoff for the title mystery. | Show the bent/uneven wing being straightened (a visual beat before the throw), and tie one clause to the science: e.g., "Smooth, level wings, tilted just a little — they push air down and make lift!" (C19/C20) | C19, C20; C8; Brand Bible §6.2; CONTENT_STRATEGY §2 ("Milo's paper plane wobbles; the friends discover the four forces… fix the plane") |
| L10 | Note | l_j1: "It sucks in air, squeezes it, and burns fuel to make hot gas." | "sucks in air" is the jet intake, not the wing "suction" misconception (M5); not a science error. House style ("never say suction") is about lift. Optional. | Optional: "It takes in air, squeezes it, and burns fuel to make hot gas." | C15; M5; Brand Bible §6.6 |
| L11 | Note | l_tp6: "Big jet engines push hot air backward too…"; labels "Jet engines push hot air back too!" / "Jet pushes hot air BACK"; cf. l_j1/l_j2 "hot gas" | Jet exhaust is hot **gas** (combustion products + mostly air), not merely heated air; the jet-lab scene uses the accurate "hot gas", the propeller scene and both labels use "hot air". Kid-acceptable simplification; not M7 (it never says the jet pushes *against* the air behind it). | Optional: use "hot gas" consistently in s06/labels and in `short-thrust` b_l5 | C15, M7; brief §4.2 |
| L12 | Note | Milo (l_o1): "Wonder on, explorers! What do rockets push down to zoom up into space?" | Premise is accurate and appropriate: a launching rocket expels its exhaust gas downward / backward and is pushed up (Newton 3), the same action–reaction rule the episode teaches. Not M7 as phrased ("push down", not "push against air"). The follow-up episode must answer **hot gas / exhaust** — not air — to avoid seeding M7, since rockets carry their own oxidizer and work in space. | No change needed; brief the next episode's answer as "hot gas, not air" | C15; M7; brief §6 M7; CONTENT_STRATEGY §3 |
| L13 | Note | Zuzu (l_wl10): "Uh-oh! What if the wing tilts too much?" + `stall` cue; label "Too much tilt → air swirls → STALL!" | Stall visuals (swirls, high angle of attack, red label) persist to the end of s05; the "level out → smooth air returns" recovery from the brief is never shown (the `stall` cue ramps 0→1 and stays). Spoken line at l_wl11 also suggests gradualism (see L4). | Optional: add a short reattach/level-out beat after l_wl11 (streamlines reattach, LIFT arrow returns) per brief §3.5 animation cue | C13; brief §3.5 |
| L14 | Note | Milo (l_wl9): "Bigger wings, faster air, and a gentle tilt all make more lift." | "faster air" here means the airplane moving faster through the air (Milo asked "…fast airplanes?"), not the "fast air over the top". Fine in context; could be misread in isolation. | Optional: "Bigger wings, going faster, and a gentle tilt all make more lift." | C11, C12 |
| L15 | Note | s05_wing_lab duration 66.4 s; pause p_q1 "Which force pushes an airplane UP?" is asked verbatim in both s04 (p_four) and s11 (p_q1) | s05 is 1.4 s over the Brand Bible's "scenes 15–65 s" guideline (not a defect; the scene carries the core lift + stall content). Repeating the same question verbatim in the recap is good for retrieval, though a re-worded item (e.g., "Which helper pushes the airplane UP?") would test transfer rather than recall. | Optional | Brand Bible §6.10; timing.json |
| L16 | Note | Gale (l_ss6): "And see the tail? The elevator tips the nose up or down. The rudder points the nose left or right." | Accurate and avoids M9 (does not say the rudder "turns" the plane). The brief marks control surfaces as optional depth; ailerons/banking (how a plane actually turns) are not mentioned, which is acceptable — but teachers may get "how does it turn?" follow-ups. | Optional extension only (e.g., in a later episode: "ailerons lean the wings into a turn") | C17; M9; brief §5 |
| L17 | Note | Meta: spec `qa.status` = `"pending"` for all three productions; dry-run `manualApprovalChecklist` = `['audio_auditioned','visual_reviewed','educational_reviewed','account_confirmed']` | Governance is in place: `approvalRequired: true`, dry-run only (`nothing_was_uploaded_or_scheduled: true`). This review can serve as the `educational_reviewed` input once Majors/Minors are addressed. | Record reviewer sign-off after fixes | spec `qa`, `publication`; `qa/distribution_plan.dryrun.json` |

### 3.2 `airplanes-short-lift` (length 32.3 s)

| # | Severity | Exact quote | Issue | Suggested rewording / fix | Source |
|---|---|---|---|---|---|
| S1 | **Major** | Whole Short — e.g. Milo (a_l4): "Air over the top moves faster, so the pressure up there gets lower." · (a_l6) "The wing pushes air down, and the air pushes the wing up. That's LIFT!" · (a_l8) "Now you know the secret of lift!" | **Too fast for 4–8.** Measured speech: 94 words / 25.82 s = **218.4 wpm** (audio_report.json; timing.json). Milo delivers 7 of 9 lines at **227.8 wpm** (a_l2 239.8, a_l3 225.0, a_l4 212.6, a_l5 209.2, a_l6 225.0, a_l7 236.8, a_l8 **273.4** wpm); Zuzu 201.3. That is 23 % faster than the long form (177.3 wpm) and uses the fastest voice setting (Milo `am_puck` speed 1.07). Two conceptual lines (3.7 s each) carry the entire Bernoulli + Newton content with no breathing gap, a 2.0 s think-pause, and a 32 s runtime at the very bottom of the 30–55 s Shorts envelope. Text readability is fine (Flesch ≈ 91, FKGL ≈ 2.2, 5–7 words/sentence) — the problem is delivery rate, not vocabulary. | Reduce Milo's Kokoro speed for this Short from 1.07 to ~0.92–0.98 (target ≤ ~170–180 wpm overall), and/or split a_l4 and a_l6 into two lines each and let the Short run ~38–42 s. Re-measure with `audio_report.json` (`speech.words_per_minute`) before release. | audio_report.json (`speech`), timing.json, short-lift.json `audio.voices`; Brand Bible §1, §6.10; CONTENT_STRATEGY §4.B (30–55 s) |
| S2 | **Minor** | Pause a_p1 (21.59–23.59 s): "Which way does a wing push the air?" / "Pause and think!" → a_l7: "Down! Push air down, and lift goes up!" | (a) 2.0 s is short for 4–5-year-olds to process and answer; the prompt is on-screen text only (not voiced). (b) During the pause the screen **still shows the answer**: both the label "Wing pushes air DOWN" (cue `deflect` at a_l6) and the "LIFT!" pill (cue `lift` at a_l6, offset 0.35) stay at full opacity through the pause; labels are not hidden during pauses (episode.js lines 853–863). Pre-readers still see the down-deflection arrow and "LIFT!". | Extend pause to 3.0–3.5 s; voice the question (Milo: "Which way does a wing push the air? Pause and think!"); hide diagram labels/deflection arrow during the pause and reveal on a_l7. | episode.js `cueP`, `renderWingCutaway` (lines 485–493), master loop 853–863; short-lift.json cues/pause/answer; Brand Bible §6.4 |

### 3.3 `airplanes-short-thrust` (length 39.5 s)

| # | Severity | Exact quote | Issue | Suggested rewording / fix | Source |
|---|---|---|---|---|---|
| T1 | **Minor** | spec b02_prop `cues`: only `thrust` (at b_l3) and `drag` (at b_l7) — no `steady` cue. Milo (b_l8): "So when thrust equals drag, the airplane goes at a steady speed?" · Tilly (b_l9): "Exactly! Thrust and drag, working together!" | The renderer only draws the pill "Thrust = Drag  →  steady speed!" when `cueP(sc,"steady",t)` > 0 (episode.js lines 515, 623–626); `cueP` returns 0 for a missing cue (lines 104–109). Because the Short has no `steady` cue, the closing balance idea is spoken in the last ~6 s with **no on-screen label** (the "DRAG ← air resists" pill stays up instead). Tilly's reply "Thrust and drag, working together!" also does not explicitly confirm "steady speed". The concept lands weakly for the youngest viewers. | Add `{"kind":"steady","at":"line:b_l8"}` to b02_prop cues so "Thrust = Drag → steady speed!" appears when Milo asks the question; change b_l9 to "Exactly! When thrust equals drag, the speed stays steady — they work together!" | episode.js lines 104–109, 515, 623–626; short-thrust.json cues; C6; contact sheet b02 (frame at 18.73 s) |
| T2 | **Minor** | Pause b_p1 (16.96–18.96 s): "What does a propeller push backward?" / "Pause and think!" → b_l6: "Air! But something pushes back, right?" | Same think-pause design issue as S2/L6: 2.0 s, prompt not voiced, and the answer is on screen during the pause — the contact-sheet frame at t=18.73 s (inside the pause) shows the pills "Propeller pushes air BACK" and "THRUST → plane moves forward!" directly under the pause card. The question's answer ("Air") is literally printed during the think moment. | Extend pause to 3.0 s; voice the prompt; hide the thrust labels during the pause and reveal them on b_l6. | short-thrust.json pause/answer/cues; episode.js lines 568–572, 853–863; contact sheet b02 (18.73 s) |
| T3 | Note | Tilly (b_l5): "That push is called THRUST. Jet engines do it too, by pushing hot air backward." | "hot air" vs "hot gas" (as L11). The jet reaction half ("…and the jet is pushed forward") is not restated, but the propeller rule already establishes it. Acceptable. | Optional: "…by pushing hot gas backward." | C15, M7 |

---

## 4. Complete spoken-line accuracy audit

Verdicts: **ACCURATE** = scientifically sound and free of M1–M11 (Notes/Needs-fix flags reference section 3). Claim ids cite `claims.json`; sources behind each claim are NASA Glenn Beginner's Guide to Aeronautics, Smithsonian "How Things Fly", Britannica, and Babinsky (2003) as recorded in `claims.json` S1–S38 and the research brief §10 (not re-fetched — see §8).

### 4.1 `airplanes-long` — all 72 spoken lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason / pointer |
|---|---|---|---|---|---|
| l_open | Zuzu | "Welcome to Tiny Encounters!" | ACCURATE | — | Non-science welcome (title card 2.9 s, spoken welcome ≤ 3 s rule met) |
| l_p1 | Milo | "Oh no! My paper airplane keeps wobbling and diving!" | ACCURATE | C19, C20 | Story problem; paper planes glide (no engine) |
| l_p2 | Tilly | "Hmm. Big question, Milo. Why do some airplanes fly so smoothly?" | ACCURATE | — | Framing |
| l_p3 | Zuzu | "And how does a giant metal airplane stay up in the sky?" | ACCURATE | — | Big question |
| l_p4 | Milo | "Captain Gale is flying us to the Sky Show today. She will know!" | ACCURATE | — | Story |
| l_p5 | Tilly | "Then let's ask her. Today's big question is: how do airplanes fly?" | ACCURATE | — | Big question restated |
| l_g1 | Gale | "Ahoy, little explorers! Ready for the Big Sky Show?" | ACCURATE | — | Story |
| l_g2 | Milo | "Captain Gale, how does our airplane stay up? It is so heavy!" | ACCURATE | — | Story prompt |
| l_g3 | Gale | "Aha! A wonderful question. Every airplane uses four special helpers. Let's find them in the sky!" | ACCURATE | C1 | Four forces framing |
| l_g4 | Zuzu | "Zoom lens ready! Let's go!" | ACCURATE | — | Story |
| l_f1 | Tilly | "Look! The Skyhopper is flying high. First helper: LIFT. The wings push the airplane up." | ACCURATE | C1, C3 | Lift = upward aerodynamic force from wings (level flight) |
| l_w1 | Milo | "And what pulls it down? Something is pulling, I can feel it!" | ACCURATE | C2 | Leading question for weight |
| l_w2 | Tilly | "That is WEIGHT. Gravity pulls the airplane down toward the ground." | ACCURATE | C2 | Weight = gravity toward Earth |
| l_t1 | Zuzu | "And this red arrow? Something is pushing the Skyhopper forward!" | ACCURATE | C1, C4 | Thrust is forward; THRUST colour is coral-red (#E8503A) |
| l_t2 | Tilly | "That is THRUST. The engine pushes the airplane forward, into the air." | **NEEDS FIX (Minor)** | C4, C14, C3; M8 | "into the air" is ambiguous / M8-adjacent (see L2) |
| l_d1 | Milo | "Then why doesn't it zoom faster and faster?" | ACCURATE | C6 | Prompt for drag |
| l_d2 | Tilly | "Air pushes back! That is DRAG. It pulls backward, like invisible wind." | **NEEDS FIX (Minor)** | C5 | Drag = air pushing back; "pulls backward" loose (L3) |
| l_b1 | Tilly | "When LIFT equals WEIGHT, the airplane stays at the same height. When THRUST equals DRAG, it keeps the same speed." | ACCURATE | C6 | Balanced forces → constant altitude and speed |
| l_b2 | Milo | "Yes! Lift equals weight, and thrust equals drag. That's steady flight!" | ACCURATE | C6 | Correct; answer badge "LIFT!" |
| l_wl1 | Zuzu | "Zoom lens on! We are looking inside a wing, right through the air!" | ACCURATE | — | Framing (cutaway view) |
| l_wl2 | Tilly | "A wing is shaped like a hill on top and flatter underneath. Watch the air split around it." | ACCURATE | C9; M1 absent | Typical cambered airfoil; "split" = flow dividing at leading edge, not equal-transit |
| l_wl3 | Tilly | "The air flowing over the curved top moves faster. Faster air means lower pressure above the wing." | ACCURATE | C9, C10; M1, M3 absent | Bernoulli view; no "must meet at the back", no Venturi |
| l_wl4 | Tilly | "Under the wing, the air moves more slowly. Slower air means higher pressure below." | ACCURATE | C9, C10 | Defensible kid-level comparison for a lifting cambered wing (upper flow faster than lower, lower pressure above, higher below) |
| l_wl5 | Tilly | "So the higher pressure underneath pushes up. And the wing also tilts the air down behind it!" | ACCURATE | C8, C9; M5 absent | Pressure as push (no suction); downwash behind wing |
| l_wl6 | Milo | "Down! The wing pushes air down, and the air pushes the wing up! That's lift!" | ACCURATE | C8 | Newton 3 flow turning; answer badge "DOWN!" |
| l_wl7 | Tilly | "Exactly! Both ideas work together: push air down, and faster air on top gives lower pressure. That is lift." | ACCURATE | C10; M2 absent | Explicitly two views of the same interaction |
| l_wl8 | Milo | "What about big wings and fast airplanes? Do they lift more?" | ACCURATE | C11 | Leading question |
| l_wl9 | Tilly | "Yes! Bigger wings, faster air, and a gentle tilt all make more lift." | ACCURATE | C11, C12 | Area/shape, speed, small AOA increase lift; wording note L14 |
| l_wl10 | Zuzu | "Uh-oh! What if the wing tilts too much?" | ACCURATE | C12, C13 | Leading question for stall; mild surprise only |
| l_wl11 | Tilly | "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift. Pilots tilt the wing just a little at a time." | **NEEDS FIX (Minor)** | C13; M11 absent | Stall definition accurate (flow separation, lift loss; not engine); last sentence misleading (L4) |
| l_wl12 | Milo | "Just a little tilt. Got it!" | ACCURATE | C12 | Reinforces gentle tilt |
| l_tp1 | Tilly | "Now let's look at THRUST. The propeller spins and pushes air backward." | ACCURATE | C14 | Propeller accelerates air backward |
| l_tp2 | Milo | "And the air pushes the airplane forward!" | ACCURATE | C14 | Reaction force |
| l_tp3 | Zuzu | "Air! The propeller pushes air backward!" | ACCURATE | C14 | Answer badge "AIR!" |
| l_tp4 | Tilly | "Yes! And air pushes back against the airplane too. That's DRAG." | ACCURATE | C5 | Drag = air resistance opposing motion |
| l_tp5 | Zuzu | "Smooth shapes slide through the air with less drag!" | ACCURATE | C16 | Streamlining greatly reduces drag (NASA Cd 1.28 vs 0.045) |
| l_tp6 | Tilly | "Big jet engines push hot air backward too, so the airplane is pushed forward!" | ACCURATE | C15; M7 absent | Reaction to accelerating exhaust backward; note L11 "hot air" vs "hot gas" |
| l_tp7 | Milo | "Thrust forward, drag backward. Got it!" | ACCURATE | C1, C4, C5 | Directions correct |
| l_j1 | Tilly | "Here is a jet engine up close. It sucks in air, squeezes it, and burns fuel to make hot gas." | ACCURATE | C15 | Intake, compression, combustion → hot gas; note L10 on "sucks" (intake, not M5) |
| l_j2 | Zuzu | "And whoosh! The hot gas shoots out backward!" | ACCURATE | C15 | Exhaust accelerated rearward |
| l_j3 | Tilly | "Yes! And the air around the airplane still pushes back with drag." | ACCURATE | C5 | Drag acts on all parts, always opposing motion |
| l_j4 | Tilly | "When thrust equals drag, the airplane flies at a steady speed." | ACCURATE | C6 | Balanced horizontal forces → constant speed |
| l_j5 | Milo | "So thrust, drag, lift and weight all work together!" | ACCURATE | C1 | Recap of four forces |
| l_j6 | Tilly | "Every single flight!" | ACCURATE | C1 | Encouragement |
| l_ts1 | Tilly | "Milo, let's try a test! Hold this strip of paper just under your mouth." | ACCURATE (science) + **MAJOR safety cue missing** | C9, C10; brief §7 | Demo step; paper held *under* mouth (not in it) is good; no safety line (L1) |
| l_ts2 | Tilly | "Now blow gently across the top of the paper." | ACCURATE (science) + **MAJOR safety cue missing** | C9, C10; brief §7 | "gently" is good; no "away from people / with a grown-up" (L1) |
| l_ts3 | Milo | "Whoa! It lifted up! Why did it lift?" | ACCURATE | C9, C10 | Observation |
| l_ts4 | Tilly | "Watch! The fast air hugs the curve of the paper. It pushes less on top, so the air underneath pushes the paper up! That's lift, just like a wing!" | ACCURATE | C9, C10; M10, M5 absent in voice | Matches brief §7 honest wording (Coanda attachment + entrainment + pressure); no Bernoulli cross-side claim, no "sucks"; long turn L5 |
| l_ts5 | Milo | "I made lift with a piece of paper!" | ACCURATE | — | Encouragement |
| l_tpl1 | Tilly | "Now let's fix your paper airplane. Smooth wings, tilted just a little." | ACCURATE (link weak) | C19, C20 | Flat wings lift via tilt/AOA; narrative link L9 |
| l_tpl2 | Milo | "Ready? One, two, three, throw!" | ACCURATE + **MAJOR safety cue missing** | C19 | No "throw away from people" (L1) |
| l_tpl3 | Tilly | "Look! Level wings and a straight throw make it glide smoothly!" | ACCURATE (link weak) | C19, C20 | Practical glide description; L9 |
| l_tpl4 | Zuzu | "Zuzu measured it: super smooth glide!" | ACCURATE | — | Story |
| l_tpl5 | Milo | "It works! The wobbly wing is fixed!" | ACCURATE | — | Resolution; L9 |
| l_ss1 | Gale | "It's showtime! The Skyhopper is ready for takeoff." | ACCURATE | — | Story |
| l_ss2 | Milo | "Thrust first, right? The propeller pushes air back!" | ACCURATE | C14 | Takeoff role of thrust |
| l_ss3 | Gale | "Exactly. Faster and faster along the runway. Now the wings make lift!" | ACCURATE | C3, C11, C14 | Speed builds lift on takeoff roll |
| l_ss4 | Tilly | "Lift is bigger than weight. Up we go!" | ACCURATE | C7 | Excess lift over weight → upward acceleration (accepted small-angle kid model; brief §2.1) |
| l_ss5 | Zuzu | "Wheels up! We're flying!" | ACCURATE | — | Story |
| l_ss6 | Gale | "And see the tail? The elevator tips the nose up or down. The rudder points the nose left or right." | ACCURATE | C17; M9 absent | Brief-endorsed yaw wording ("points the nose"); no car-style steering; note L16 |
| l_ss7 | Milo | "I can see the whole ocean from up here!" | ACCURATE | — | Story |
| l_ss8 | Tilly | "Lift, weight, thrust, drag. All four helpers, working together!" | ACCURATE | C1 | Four forces |
| l_ss9 | Milo | "The wobbly wing is fixed! Best sky show ever!" | ACCURATE | — | Story resolution |
| l_rc1 | Tilly | "What a flight! Let's remember our four helpers. LIFT pushes the airplane up." | ACCURATE | C3 | Recap |
| l_rc2 | Milo | "WEIGHT pulls it down!" | ACCURATE | C2 | Recap |
| l_rc3 | Tilly | "THRUST pushes it forward, and DRAG slows it down." | ACCURATE | C4, C5 | Recap |
| l_q1 | Tilly | "Lift! The wings make lift." | ACCURATE | C3 | Answer to p_q1; badge "LIFT!" |
| l_q2 | Tilly | "Forward! The air pushes the airplane forward." | ACCURATE | C14 | Answer to p_q2; badge "FORWARD!" |
| l_q3 | Tilly | "It flies steadily! Great job, explorers!" | ACCURATE | C6 | Answer to p_q3; badge "STEADY FLIGHT!" |
| l_o1 | Milo | "Wonder on, explorers! What do rockets push down to zoom up into space?" | ACCURATE premise | C15; M7 (see L12) | Rocket expels exhaust downward → pushed up (Newton 3); next episode must say "hot gas", not air |
| l_o2 | Tilly | "Ask a grown-up to follow Tiny Encounters, for more big discoveries!" | ACCURATE / safe CTA | — | Routed through a grown-up; no manipulation |
| l_o3 | Zuzu | "See you next time, explorers!" | ACCURATE | — | Sign-off |

### 4.2 `airplanes-short-lift` — all 9 spoken lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason / pointer |
|---|---|---|---|---|---|
| a_l1 | Zuzu | "Milo! Why doesn't that giant airplane fall out of the sky?" | ACCURATE | C3, C6 | Hook question; wings' lift balances weight |
| a_l2 | Milo | "Great question! Let's zoom in on the wing and find out!" | ACCURATE | — | Transition |
| a_l3 | Milo | "Look! A wing is curved on top and flatter underneath." | ACCURATE | C9 | Typical wing shape |
| a_l4 | Milo | "Air over the top moves faster, so the pressure up there gets lower." | ACCURATE (pace: S1) | C9; M1, M3 absent | Bernoulli view, no equal-transit wording |
| a_l5 | Milo | "Under the wing, slower air pushes with higher pressure." | ACCURATE (pace: S1) | C9; M5 absent | Pressure as push; "higher pressure" below |
| a_l6 | Milo | "The wing pushes air down, and the air pushes the wing up. That's LIFT!" | ACCURATE (pace: S1) | C8 | Newton 3 flow turning |
| a_l7 | Milo | "Down! Push air down, and lift goes up!" | ACCURATE | C8 | Answer badge "DOWN!" |
| a_l8 | Milo | "Now you know the secret of lift!" | ACCURATE | — | Outro; 273 wpm (S1) |
| a_l9 | Zuzu | "Ask a grown-up to follow Tiny Encounters for more big discoveries!" | ACCURATE / safe CTA | — | Routed through a grown-up |

### 4.3 `airplanes-short-thrust` — all 11 spoken lines

| ID | Speaker | Exact text | Verdict | Claims / M-ids | Reason / pointer |
|---|---|---|---|---|---|
| b_l1 | Milo | "This airplane is really heavy! What pushes it forward?" | ACCURATE | C4 | Hook question |
| b_l2 | Tilly | "Let's look at the propeller!" | ACCURATE | C14 | Transition |
| b_l3 | Tilly | "The propeller spins and pushes air backward!" | ACCURATE | C14 | Action on air |
| b_l4 | Milo | "And the air pushes the airplane forward! Whoosh!" | ACCURATE | C14 | Reaction |
| b_l5 | Tilly | "That push is called THRUST. Jet engines do it too, by pushing hot air backward." | ACCURATE | C15; M7 absent | Correct mechanism; note T3 "hot air" vs "hot gas" |
| b_l6 | Milo | "Air! But something pushes back, right?" | ACCURATE | C5 | Answer + bridge to drag; badge "AIR!" |
| b_l7 | Tilly | "Yes! DRAG is air pushing back. Smooth shapes cut through it!" | ACCURATE | C5, C16 | Drag and streamlining |
| b_l8 | Milo | "So when thrust equals drag, the airplane goes at a steady speed?" | ACCURATE | C6 | Balanced horizontal forces → constant speed |
| b_l9 | Tilly | "Exactly! Thrust and drag, working together!" | ACCURATE (weak confirmation) | C6 | Confirms but does not restate "steady speed"; no on-screen pill (T1) |
| b_l10 | Milo | "Thrust pushes the airplane forward!" | ACCURATE | C4 | Outro takeaway |
| b_l11 | Tilly | "Ask a grown-up to follow Tiny Encounters for more big discoveries!" | ACCURATE / safe CTA | — | Routed through a grown-up |

---

## 5. Complete on-screen science-label audit

Source of every literal: `studio/lib/episode.js` (line numbers given) and spec scene fields (`cards`, `heading`, `pills`, `questionLines`, `cta`, pauses/answers). `D = drawPressureArrows` in `studio/lib/diagrams.js`.

### 5.1 `airplanes-long` labels

| Where | Exact on-screen text | Verdict | Claims / M-ids | Assessment |
|---|---|---|---|---|
| s01 title | "The Tiny Encounters present" · "The Case of the Wobbly Wing" · "How Do Airplanes Fly?" | ACCURATE | — | Title matches topic |
| s04 four forces | "LIFT" / "pushes up" | ACCURATE | C1, C3 | Lift up in level flight |
| s04 | "WEIGHT" / "pulls down" | ACCURATE | C2 | Gravity toward ground |
| s04 | "THRUST" / "pushes forward" | ACCURATE | C1, C4 | Along flight direction |
| s04 | "DRAG" / "slows it down" | ACCURATE | C5 | Opposes motion; balanced by thrust in steady flight (stated in l_b1) |
| s04 | "Lift = Weight" · "Thrust = Drag" · "Steady flight!" | ACCURATE | C6 | Balanced forces → constant altitude and speed |
| s04 pause/answer | "Which force pushes an airplane UP?" / "Pause and think!" / "LIFT!" | ACCURATE (design: L6) | C3 | Answer pill visible during pause |
| s05 wing cutaway | "Air flows this way  →" | ACCURATE | — | Flow-direction hint (16:9) |
| s05 | "Faster air  →  lower pressure" | ACCURATE (kid-level simplification; defensible) | C9, C10; M1, M3 absent | Standard Bernoulli view for a cambered wing at positive AOA: upper flow faster → lower pressure. Not an equal-transit claim, no Venturi/nozzle wording. Caveat (Note): the "→" reads as simple causation; the brief's own framing (C10) is that pressure and flow turning are two views of one interaction, which the spoken l_wl7 explicitly states. |
| s05 | "Slower air  →  higher pressure" | ACCURATE (kid-level simplification; defensible) | C9; M4 absent | Slower lower-surface flow, higher pressure below; balanced by the top-surface label, so not "skipping stone" |
| s05 | "Wing pushes air DOWN" | ACCURATE | C8 | Downwash; label visible during pause p_wing1 (L6) |
| s05 | "LIFT!" | ACCURATE | C3, C8 | Lift arrow label |
| s05 | pressure arrows: 6 short blue arrows pushing down on the top surface; 6 longer orange arrows pushing up on the underside (`drawPressureArrows`) | ACCURATE | C9, M5 absent | Physically correct pressure directions (pressure pushes inward on the surface); shorter top arrows = less downward push, longer bottom arrows = more upward push. No "suction"/pull-up visual. Verified on contact sheet s05 and `short-lift` thumbnail. |
| s05 | "Too much tilt  →  air swirls  →  STALL!" | ACCURATE | C13; M11 absent | Correct cause chain; no engine mention |
| s05 pause/answer | "Which way does the wing push the air?" / "Pause and think!" / "DOWN!" | ACCURATE (design: L6) | C8 | Answer label on screen during pause |
| s06 propeller | "Propeller pushes air BACK" | ACCURATE | C14 | Backwash arrows drawn behind propeller |
| s06 | "THRUST  →  plane moves forward!" | ACCURATE | C14 | Arrow forward (plane faces right in this scene) |
| s06 | "DRAG  ←  air resists" | ACCURATE | C5 | Glyph direction matches drag arrow (leftward, opposite motion) |
| s06 (unused in spec) | "Jet engines push hot air back too!" | ACCURATE (not rendered — `jetInset` not set) | C15 | Note L11 wording |
| s06 pause/answer | "What does a propeller push backward?" / "Pause and think!" / "AIR!" | ACCURATE (design: L6) | C14 | Answer pill visible during pause |
| s07 jet lab | "Jet pushes hot air BACK" | ACCURATE | C15; M7 absent | Exhaust gas thrown backward; note L11 "hot gas" preferred |
| s07 | "Plane pushed FORWARD!" | ACCURATE | C15 | Reaction arrow points left (forward) |
| s07 | "DRAG  ←  slows it down" | **NEEDS FIX (Minor)** | C5 | Glyph "←" contradicts the rightward drag arrow in this left-facing scene (L8) |
| s07 | "Thrust = Drag  →  steady speed!" | ACCURATE | C6 | Steady speed at thrust–drag balance |
| s08 paper strip | "Fast air on top  →  lower pressure" | **NEEDS FIX (Minor) — PARTIAL M10** | M10, C9, C10 | Bernoulli-arrow framing in the paper-strip demo (L7). Reword: "Fast air hugs the curve → pushes less on top" |
| s08 | "Higher pressure underneath pushes UP!" | ACCURATE | C9, C10; M5 absent | Still air below pushes the curved sheet up |
| s09 paper plane | "Level wings + a straight throw = smooth flight!" | ACCURATE | C19, C20 | Practical glide claim; narrative link L9 |
| s11 recap | "Big Discoveries!" · "Quiz Time!" | ACCURATE | — | Headings |
| s11 cards | "LIFT — Wings push air down. Air pushes the wings up!" | ACCURATE | C8 | Both halves of Newton view |
| s11 cards | "WEIGHT — Gravity pulls the airplane down." | ACCURATE | C2 | — |
| s11 cards | "THRUST — The propeller or jet pushes air backward." | ACCURATE | C14, C15 | — |
| s11 cards | "DRAG — Air resists and pushes backward." | ACCURATE | C5 | — |
| s11 quiz | p_q1 "Which force pushes an airplane UP?" → "LIFT!" | ACCURATE | C3 | Cards hidden during quiz (good) |
| s11 quiz | p_q2 "A propeller pushes air backward. Which way does the airplane go?" → "FORWARD!" | ACCURATE | C14 | — |
| s11 quiz | p_q3 "Lift equals weight, and thrust equals drag. What does the airplane do?" → "STEADY FLIGHT!" | ACCURATE | C6 | — |
| s12 outro | "Wonder On!" · "What do rockets push down" / "to zoom up into space?" | ACCURATE premise | C15; M7 (L12) | See L12 |
| s12 | "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow Tiny Encounters!" | ACCURATE / safe | — | CTA matches Brand Bible §6.9 verbatim |

### 5.2 `airplanes-short-lift` labels

| Where | Exact on-screen text | Verdict | Claims / M-ids | Assessment |
|---|---|---|---|---|
| a02 wing cutaway | "Faster air  →  lower pressure" | ACCURATE (kid-level simplification; defensible) | C9, C10 | Same as long s05 |
| a02 | "Slower air  →  higher pressure" | ACCURATE | C9 | Same as long s05 |
| a02 | "Wing pushes air DOWN" | ACCURATE | C8 | Visible during pause a_p1 (S2) |
| a02 | "LIFT!" | ACCURATE | C3, C8 | Visible during pause a_p1 (S2) |
| a02 | pressure arrows (short blue down on top, longer orange up from below) | ACCURATE | C9; M5 absent | Verified on contact sheet a02 and thumbnail |
| a02 pause/answer | "Which way does a wing push the air?" / "Pause and think!" / "DOWN!" | ACCURATE (design: S2) | C8 | — |
| a03 outro | "You did it!" · "Now you know why" / "airplanes stay up!" | ACCURATE | C3, C6 | — |
| a03 | "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow us!" | ACCURATE / safe CTA | — | Pill uses "us" rather than "Tiny Encounters" (Note — brand name is shown above it) |

### 5.3 `airplanes-short-thrust` labels

| Where | Exact on-screen text | Verdict | Claims / M-ids | Assessment |
|---|---|---|---|---|
| b02 propeller | "Propeller pushes air BACK" | ACCURATE | C14 | Visible during pause b_p1 (T2) |
| b02 | "THRUST  →  plane moves forward!" | ACCURATE | C14 | Correct direction (plane faces right) |
| b02 | "DRAG  ←  air resists" | ACCURATE | C5 | Correct direction; remains on screen for the rest of the scene |
| b02 (missing) | "Thrust = Drag  →  steady speed!" | **NOT RENDERED (Minor)** | C6 | No `steady` cue in b02_prop (T1) |
| b02 pause/answer | "What does a propeller push backward?" / "Pause and think!" / "AIR!" | ACCURATE (design: T2) | C14 | — |
| b03 outro | "You did it!" · "Thrust pushes the" / "airplane forward!" | ACCURATE | C4 | — |
| b03 | "Tiny Encounters" · "Little adventures, big discoveries." · "Ask a grown-up to follow us!" | ACCURATE / safe CTA | — | Note as above |

---

## 6. The 11-misconception checklist (M1–M11)

| # | Misconception | Status | Evidence (exact text) |
|---|---|---|---|
| **M1** | Equal transit time / longer path (air must meet at trailing edge) | **not present** | No "must meet", "same time", "longer path" anywhere. l_wl3 "The air flowing over the curved top moves faster. Faster air means lower pressure above the wing." / a_l4 "Air over the top moves faster, so the pressure up there gets lower." l_wl2 "split around it" only describes flow dividing at the leading edge. The paper-plane segment (flat wings) never invokes a longer path. |
| **M2** | Bernoulli alone or Newton alone explains lift | **not present** | Long: l_wl7 "Both ideas work together: push air down, and faster air on top gives lower pressure. That is lift." Complements l_wl5 (pressure pushes up + wing tilts air down) and l_wl6 (Newton 3). Short-lift states both (a_l4–a_l6) without claiming either is the exclusive cause. |
| **M3** | Curved top acts like half a Venturi nozzle / squeezes air | **not present** | No "funnel", "nozzle", "squeeze" for a wing. "squeezes" appears only for the jet engine compressor (l_j1), which is correct. |
| **M4** | Airplane needs air underneath only (skipping stone / bouncing molecules) | **not present** | Upper surface's reduced push is explicit: l_wl3/a_l4 "lower pressure above"; l_ts4 "It pushes less on top"; s05/short-lift diagram draws downward arrows on the top surface (shorter than the underside arrows); l_wl5 "the wing also tilts the air down"; l_wl7 "push air down, and faster air on top gives lower pressure". The "higher pressure underneath pushes up" lines are paired with top-surface content, so the misconception is not taught. |
| **M5** | Low pressure on top "sucks"/pulls the wing up | **not present** | No "suck" or "pull up" for lift. l_ts4 "It pushes less on top, so the air underneath pushes the paper up!"; l_wl5 "the higher pressure underneath pushes up"; a_l5 "slower air pushes with higher pressure"; label "Higher pressure underneath pushes UP!"; arrows push inward on both surfaces (down on top, up from below). (l_j1 "It sucks in air" is jet intake, unrelated to wing lift.) |
| **M6** | Only curved wings can push air down / flat wing cannot make lift | **not present** | Never stated. l_wl9/a_l6/l_wl6 speak of "the wing" generally; the flat-winged paper plane flies ("Smooth wings, tilted just a little." l_tpl1; "Level wings and a straight throw make it glide smoothly!" l_tpl3). Minor observation: the episode does not explicitly teach that flat wings make lift via tilt/angle of attack (C20) — an opportunity, not the myth. |
| **M7** | Jet engine pushes against the air behind it | **not present** | l_tp6 "Big jet engines push hot air backward too, so the airplane is pushed forward!"; l_j1 "It sucks in air, squeezes it, and burns fuel to make hot gas."; l_j2 "The hot gas shoots out backward!"; labels "Jet pushes hot air BACK" / "Plane pushed FORWARD!"; b_l5 "Jet engines do it too, by pushing hot air backward."; outro "What do rockets push down to zoom up into space?" (exhaust direction, not pushing on air). Note: "hot air" vs "hot gas" wording (L11/T3); the follow-up rocket episode must say rockets push their own hot gas, not air (L12). |
| **M8** | Engines hold the airplane up; a plane cannot fly without engines | **not present** (one ambiguity) | Wings credited throughout: l_f1 "The wings push the airplane up."; l_ss3 "Now the wings make lift!"; l_ss4 "Lift is bigger than weight. Up we go!"; recap card "LIFT — Wings push air down. Air pushes the wings up!"; the paper airplane flies with no engine. The one ambiguous line is l_t2 "The engine pushes the airplane forward, into the air." → Minor fix L2. |
| **M9** | Rudder turns the airplane left and right like a steering wheel | **not present** | l_ss6 "The rudder points the nose left or right." — the exact wording the brief recommends (yaw), never "turns the airplane". Ailerons/banking omitted (optional depth per brief §5; Note L16). |
| **M10** | Blowing over a paper strip proves Bernoulli (fast air on top vs slow air below) | **partial** | Spoken explanation is clean: l_ts4 "The fast air hugs the curve of the paper. It pushes less on top, so the air underneath pushes the paper up!" (matches brief §7). **However** the on-screen label shown during the demo reads "Fast air on top  →  lower pressure" (episode.js line 667), i.e., the speed→pressure Bernoulli causation the brief flags as misleading for this demo. Label only; fix per L7. |
| **M11** | A stall means the engine stops | **not present** | l_wl11 "Then the air swirls and stops flowing smoothly. That is called a stall, and the wing loses lift."; label "Too much tilt  →  air swirls  →  STALL!"; no engine failure mentioned; Zuzu's "Uh-oh!" is mild and resolved by l_wl12. |

**Summary:** M1–M9 and M11 **not present**; **M10 partial** (on-screen label only, spoken line correct).

---

## 7. Age-appropriateness, tone and narrative assessment

### 7.1 Measured speech rates (from `out/*/timing.json` and `audio_report.json`)

| Production | Duration | Spoken lines | Words | Speech time | Measured wpm (overall) | By speaker (wpm) | Fastest lines |
|---|---|---|---|---|---|---|---|
| `airplanes-long` | 322.3 s (5:22) | 72 | 790 | 267.4 s | **177.3** | Gale 146.4 · Tilly 168.3 · Zuzu 196.2 · **Milo 211.4** | l_ss7 288 (1.9 s), l_ts5 268, l_ts3 265, l_wl10 260 (short lines) |
| `airplanes-short-lift` | 32.3 s | 9 | 94 | 25.8 s | **218.4** | **Milo 227.8** · Zuzu 201.3 | a_l8 273, a_l2 240, a_l7 237, a_l3/a_l6 225, a_l4 213 |
| `airplanes-short-thrust` | 39.5 s | 11 | 95 | 32.3 s | **176.2** | Tilly 167.2 · Milo 196.0 | b_l2 231 (5-word exclamation) |

Word counts are from the spec text; durations are the measured TTS line durations in `timing.json`; rates match `audio_report.json` (`speech.words_per_minute`). "Word timing = character-weight estimate within measured TTS line duration (not forced alignment)" — totals and durations are measured, per-word boundaries are estimates.

**Assessment**
- **`short-thrust` (176 wpm): appropriate** for 4–8. Tilly (0.96 speed setting, 167 wpm) carries 56 of 95 words; Milo's lines are brief. The single 231 wpm line is a 5-word exclamation.
- **`airplanes-long` (177 wpm): acceptable for 6–8, brisk for 4–5.** Tilly (168) and Gale (146) carry the explanations (446 and 65 words); Milo (211) and Zuzu (196) are mostly exclamations/short reactions, but Milo's 1.88 s "I can see the whole ocean from up here!" and Zuzu's 2.08 s "Uh-oh! What if the wing tilts too much?" run at 260–288 wpm. Given the low text complexity (see 7.2), an overall 177 wpm is workable, but a ~165–170 wpm target would be gentler for the youngest.
- **`short-lift` (218 wpm): too fast for 4–8 — Major (S1).** Milo explains the whole science at 227.8 wpm (peaks 240; outro 273), 23 % faster than the long form, with the two concept lines (a_l4 13 words / 3.67 s; a_l6 14 words / 3.73 s) each carrying two cause–effect clauses and a 2.0 s pause. For 4–5-year-olds this is likely to outrun comprehension. Fix by lowering Milo's `speed` for this Short (1.07 → ~0.92–0.98) and/or splitting lines, then re-measure.

### 7.2 Vocabulary, sentence length, readability (computed from the specs)

| Production | Words/line (avg) | Words/sentence (avg) | Syllables/word | Flesch Reading Ease | Flesch–Kincaid Grade | 3+ syllable words |
|---|---|---|---|---|---|---|
| `airplanes-long` | 11.0 | 5.5 | 1.32 | ≈ 90 | ≈ 2.1 | 5 % (airplanes, propeller, elevator, gravity, underneath, invisible, steadily, together, …) |
| `airplanes-short-lift` | 10.6 | 6.8 | 1.28 | ≈ 91 | ≈ 2.2 | 3 % (underneath, discoveries, encounters) |
| `airplanes-short-thrust` | 8.7 | 5.3 | 1.44 | ≈ 80 | ≈ 3.5 | 8 % (propeller, engines, together, exactly, …) |

(Approximate — computed with a simple vowel-group syllable counter; indicative only.)

- **Vocabulary is pitched well for 4–8.** Concrete nouns and action verbs dominate; the six content terms (lift, weight, thrust, drag, wing, stall) are each shown, named and recapped; "gravity" is explained by its effect ("pulls the airplane down toward the ground"). "Pressure" is the most abstract term but is anchored by arrows and by "pushes less / pushes up". "Elevator" (the tail part) is framed by "see the tail?" — enough to avoid confusion with a building lift. "Rudder" is new but defined functionally ("points the nose left or right"). "Squeezes" (compressor), "fuel", "swirls" are familiar.
- **Sentence length is good overall** (5–7 words per sentence); the only over-long turns are l_ts4 (29 words) and l_wl11 (28 words) → L5.
- **Pauses:** long has 6 (2.6, 2.4, 2.4, 2.6, 2.6, 2.6 s), each Short 1 (2.0 s) — inside the Brand Bible's 2.0–2.6 s rule. Age caveats: 2.0 s in the Shorts is very short for 4–5s, and every prompt is on-screen text without a voice reading it, so pre-readers cannot access the question → L6/S2/T2. In-scene pauses reveal the answer on the diagram → L6/S2/T2.

### 7.3 Tone, safety, engagement

- **Tone:** warm, curious, encouraging, gently humorous ("Oh no!", "Whoa!", "Uh-oh!", "Best sky show ever!"). No sarcasm, no peril, no villains, no dark or threatening imagery on the contact sheets (bright meadow/hangar/airfield/sky/daylight lab scenes). The stall beat uses a mild "Uh-oh!" and is immediately resolved; nothing frightening.
- **Safety — Major gap (L1):** nothing unsafe is modeled or shown; the paper strip is held *under* the mouth, blown "gently", and the plane is thrown on "one, two, three, throw!" — but there is no "with a grown-up", "never walk or run with paper in your mouth", "blow away from people", or "never throw at people/faces" cue, despite the brief's own safety notes. This is the one child-safety item.
- **CTA:** long — voice "Ask a grown-up to follow Tiny Encounters, for more big discoveries!" + pill "Ask a grown-up to follow Tiny Encounters!"; Shorts — pill "Ask a grown-up to follow us!" + voice "Ask a grown-up to follow Tiny Encounters for more big discoveries!". **Safe and compliant:** no urgency, no guilt/pressure, no "like/subscribe" demands aimed at children, no "secret from parents", no infinite-loop/engagement-bait phrasing. The outro's open question ("What do rockets push down…?") is an educational curiosity hook, not a manipulative retention tactic. Note: the Shorts' pill could say "follow Tiny Encounters!" for clarity (the brand name is shown above it).
- **Misleading content:** none beyond L2/L3/L4 wording and the L7 M10 label.

### 7.4 Narrative and curiosity

- **Long-form story arc (coherent):** Problem — Milo's paper airplane "keeps wobbling and diving", plus Zuzu's big question ("how does a giant metal airplane stay up in the sky?"); mentor — Captain Gale promises "four special helpers"; discovery — four forces on the Skyhopper (s04), inside the wing: two-view lift + what lift depends on + stall (s05), propeller thrust/drag and streamlining (s06), jet engine (s07); hands-on — paper-strip lift test (s08) and repairing the paper plane (s09); resolution — Skyhopper takes off and flies "The wobbly wing is fixed!" (s10); recap — 4 "Big Discoveries" cards + 3 quiz questions with answer badges (s11); sign-off — "Wonder On!" + rocket question + grown-up CTA (s12). Callbacks to the opening problem and question are present. **One weak link:** the paper-plane repair (s09) is asserted rather than causally connected to the science (L9).
- **Genuine educational value:** high. The episode names and defines the four forces; explains lift with both Newton (downwash) and Bernoulli (pressure) views and explicitly says they work together; explains thrust by propeller and jet (exhaust accelerated backward, reaction forward — no M7); drag and streamlining; balanced vs unbalanced forces (takeoff "Lift is bigger than weight"); what lift depends on (size, speed, gentle tilt); stall (flow separation, not engine); elevator and rudder; two safe, low-cost experiments; a 4-card recap and three retrieval questions with answers. This is solid, misconception-aware early-elementary science.
- **Shorts — one clear idea each, and not excerpts:**
  - `short-lift`: one idea — **lift** (faster air over the curved top → lower pressure; slower air below pushes higher; wing pushes air down and air pushes the wing up). Own hook (Zuzu), own dialogue (Milo explains, Zuzu asks — roles reversed vs the long form, where Tilly explains), own pause, own answer badge, own outro ("You did it! / Now you know why airplanes stay up!").
  - `short-thrust`: one idea — **thrust (with drag)** (propeller/jet push air backward → plane pushed forward; drag is air pushing back; smooth shapes cut through it; thrust = drag → steady speed). Own hook, own cast pairing (Milo + Tilly), own environment (airfield), own pause/answer/outro ("Thrust pushes the airplane forward!").
  - Every Short line is unique text (no line is lifted from the long-form script); they differ from each other in topic, cast pairing, environment and diagram. They are **not** cropped excerpts. Note: Short B carries two linked ideas (thrust + drag/balance) in 39.5 s — acceptable, but its closing balance idea is under-delivered (T1). Short A compresses two mechanisms into 32 s at 218 wpm (S1).
  - Deviation from the research brief's "Shorts treatment notes" (§11 suggested a Try It + safety line in each Short): the produced Shorts follow the `CONTENT_STRATEGY.md` §4.B playbook instead (no experiment in Shorts). This is a defensible strategy choice and, incidentally, avoids the missing-safety-line problem in the Shorts — but the long-form Try It still needs the safety line (L1).

---

## 8. YouTube kids quality principles & made-for-kids implications

| Item | Evidence | Assessment |
|---|---|---|
| Made-for-kids designation | `madeForKids: true` in all three specs and in the dry-run per-account upload payload (`qa/distribution_plan.dryrun.json`) | **Correct.** Under YouTube's made-for-kids designation: personalized ads are disabled, comments are off, end screens/cards/notification bell are unavailable, and no direct child-directed commercial CTA should be used. The production relies on a grown-up-routed "follow" CTA — consistent with the designation. |
| Category / metadata | `categoryId: "27"` (Education); question-based titles; descriptions state "Made for curious explorers aged 4 to 8." / "45-second science adventure for curious kids aged 4 to 8."; relevant tags (no misleading tags) | **Appropriate.** Titles front-load the search question and match the content; thumbnails show the big question, characters and the topic — no misleading, scary or clickbait imagery. No external links, merch or commercial pitches in descriptions. Minor cosmetic: "#Shorts" in the Shorts' titles is redundant (vertical Shorts are detected automatically); emoji ✈️ is harmless. |
| Quality principles (age-appropriate, enriching, non-commercial, non-manipulative) | See §7; CTA audit; no engagement bait | **Meets** YouTube Kids quality principles in substance. The only child-facing quality gaps are the missing Try It safety framing (L1, Major) and the age-band pace of `short-lift` (S1, Major); the rest are polish items. |
| Synthetic media disclosure | `containsSyntheticMedia: false` in all three specs/payloads, while all voices are TTS (Kokoro-82M, Apache-2.0) and music/Foley are procedurally synthesized (assets provenance) | **Note (confirm at upload).** The characters are visibly cartoon animals/robots in animation, not realistic synthetic depictions of real people/events, so "false" is defensible under YouTube's altered/synthetic-content disclosure rules; confirm against current policy when uploading (policies are updated), and consider a brief "Voices generated with AI (Kokoro TTS)" line in the description as good practice. |
| Governance | `approvalRequired: true`; distribution plan is `DRY_RUN`, `nothing_was_uploaded_or_scheduled: true`; manual approval checklist includes `educational_reviewed`, `audio_auditioned`, `visual_reviewed`, `account_confirmed`; spec `qa.status` = `pending` | **Good.** Nothing is published automatically; this review can satisfy the `educational_reviewed` gate once the two Major items (and the Minors) are closed. |
| Accessibility | Burned-in captions + SRT; key terms shown on cards/labels; captions verified present for every spoken line (long 148 cues; short-lift 20; short-thrust 22) | **Good**, except that think-pause prompts and diagram labels are text-only (pre-reader accessibility → L6/S2/T2). |
| Research alignment | Brand Bible §6 rules vs script | §6.1–§6.10 largely met: title card 2.9 s with spoken welcome; story carries the science; show-then-name; pauses in 2.0–2.6 s; safe CTA; no equal-transit, no suction, no "jet pushes against air", rudder = "points the nose"; long form 5:22 (target 4:30–6:30). Exceptions: s05 66.4 s (1.4 s over the scene guideline); Try It lacks the safety line; paper-strip label partial M10. |

---

## 9. What I did NOT verify (explicit limitations)

1. **I could not hear the audio.** I did not audition voice naturalness, TTS pronunciation (e.g., "Zuzu", "Gale", "Skyhopper", "rudder", "elevator"), prosody/intonation, music, SFX, lip-sync, or perceived intelligibility/speed. Speech-rate figures are computed from measured TTS line durations in `timing.json` / `audio_report.json` (the reports state word boundaries are character-weight estimates, not forced alignment). Whether 218 wpm *sounds* too fast to a real child was not tested with children; the judgement is against standard narration-rate and comprehension heuristics.
2. **I did not watch `video.mp4`.** Visual judgements come from the 18 contact-sheet frames (12 long + 3 + 3 Shorts), 3 thumbnail files (long 1280×720; short-lift and short-thrust 1080×1920), and the renderer source (`episode.js`, `diagrams.js`). I did not inspect the 1920×1080 long thumbnail or `poster.jpg`, did not review frame-by-frame motion, animation smoothness, label overlap/clipping at full resolution, or caption-bar collisions. Statements about what is on screen during a pause are derived from cue timings in the specs + `cueP()`/master-loop code, plus the `short-thrust` contact-sheet frame at 18.73 s (which is inside the pause and visibly shows "Propeller pushes air BACK"). Flash/strobe safety relies on the recorded heuristic scan in `qa/video_qa.json` (passed: 0.74, 0, 1.52 reversals/min; explicitly "not a certified Harding test").
3. **I did not re-fetch or re-verify external sources.** WebFetch is blocked in this environment and I used no network calls. Scientific verdicts are anchored to `claims.json` (C1–C20, M1–M11) and the research brief's recorded quotes from NASA Glenn Beginner's Guide to Aeronautics, Smithsonian "How Things Fly", Britannica, and Babinsky (2003), as fetched by the research step on 2026-12-21. I did not independently confirm HTTP status, quotes, or whether newer sources post-dating the brief change anything. (I also did not independently check the brief's own caveats, e.g., that Babinsky p. 498 was read only via secondary summaries.)
4. **I did not re-run the pipeline or QA scripts.** `schema_validation.json` (`ok: true`), `readcheck.json` (`passed: true`), `video_qa.json` (`passed: true`), `audio_report.json` (loudness −14.5/−14.4/−14.9 LUFS, true peak −1.4/−1.5 dBFS, voice-over-music 17.6–18.2 dB, 0 clipping samples, no long silences, no caption sync issues) are treated as recorded measurements, not re-executed by me.
5. **No child testing, teacher review, or child-development specialist review was performed.** Readability metrics (Flesch, Flesch–Kincaid) were computed by my own approximate syllable-count script on the spec text; they are indicators, not validation.
6. **YouTube policy was not read live.** Made-for-kids implications are based on the project's own `CONTENT_STRATEGY.md` §1/§6 and general platform knowledge; the synthetic-media disclosure (`containsSyntheticMedia: false`) is flagged for confirmation at upload.
7. **Not reviewed:** localisation/other languages (English only in this package), music/SFX/art licensing beyond the provenance list in the specs, the 9:16 layout of the long form (shipped 16:9 only), and execution of `distribution_plan.dryrun.json` (dry-run only).

---

## 10. Release conditions (what to fix before re-review)

**Must fix (Major):**
1. Add a spoken + on-screen safety cue to the long-form Try It segments (s08 strip: "with a grown-up", "never walk or run with paper near your mouth", "blow away from people"; s09 plane: "throw gently, never at people/faces") — L1.
2. Slow `short-lift` to an age-appropriate rate: lower Milo's voice speed (1.07 → ~0.92–0.98) and/or split a_l4 and a_l6; target ≤ ~175 wpm overall, ~35–42 s runtime; re-measure `audio_report.json` — S1.

**Should fix in the same pass (Minor):**
3. L2 l_t2 "into the air" → "through the air!" / end at "forward!".
4. L3 l_d2 "It pulls backward" → "It pushes backward".
5. L4 l_wl11 "Pilots tilt the wing just a little at a time." → "…only a little — and if it tilts too far, they level it out again."
6. L5 split l_ts4 and l_wl11 into two shorter lines each.
7. L6/S2/T2 think-pause design: voice the pause prompts, extend Short pauses to ~3 s, and hide diagram labels/deflection arrow during the pause (reveal on the answer line).
8. L7 paper-strip label "Fast air on top → lower pressure" → "Fast air hugs the curve → pushes less on top" (M10 partial).
9. L8 jet-lab label "DRAG ← slows it down" → "DRAG → slows it down" (or drop the glyph) in jet mode.
10. L9 show/explain the paper-plane repair so the "Wobbly Wing" resolution follows from the science.
11. T1 add the `steady` cue to `short-thrust` b02_prop so "Thrust = Drag → steady speed!" renders, and tighten b_l9 to confirm "steady speed".

**Optional (Notes):** "hot gas" instead of "hot air" (L11/T3); "takes in air" instead of "sucks in air" (L10); stall-recovery visual (L13); "going faster" (L14); ailerons in a later episode (L16); add channel name to Shorts' CTA pill; confirm `containsSyntheticMedia` policy at upload.

---

*End of review. Prepared independently from the artifacts listed in §2; no production files were modified other than the creation of this report.*
