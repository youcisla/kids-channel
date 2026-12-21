# Tiny Encounters — Production Architecture v2

## 1. End-to-end workflow

```
topic discovery → market validation → educational research (claims.json) → learning objectives
   → original story (spec v2 JSON) → storyboard (auto md) → scene runtime (Canvas 2D)
   → multi-voice audio + timing (Kokoro) → readcheck QA (both aspects) → parallel render (H.264/AAC)
   → objective QA (video/loudness/flash/contact sheet) → independent human/agent review
   → human approval → Brightbean distribution (dry-run → scheduled) → analytics → feedback report
```

Every arrow is a script or data artifact inside `kids-channel/`; no manual editing of rendered outputs.

## 2. Repository layout (v2 additions)

```
kids-channel/
├── engine/                      explainer-video (MIT) — ExplainerStage, motion, readcheck, Foley
├── pipeline/
│   ├── studio_build.py          ONE-COMMAND build (schema→stage→audio→readcheck→render→QA→report)
│   ├── studio_audio.py          timeline layout + TTS + stems + mix + audio QA
│   ├── kokoro_batch.py          sharded Kokoro inference (run with the Kokoro venv python)
│   ├── studio_music.py          mood score / ambience / Foley stems (imports kids_music instruments)
│   ├── render_fast.mjs          parallel resumable renderer (headless Chrome → JPEG → ffmpeg)
│   ├── studio_server.mjs        static server: kids-channel at /, /core + /node_modules → engine
│   ├── qa_video.py              streams/loudness/flash-reversal scan/contact sheet
│   ├── shot.mjs, snap2.mjs      single screenshot / timestamp snapshots (QA)
│   ├── plan_distribution.py     dry-run publication planner + compliance validator
│   ├── brightbean.mjs           Brightbean MCP CLI (dry-run unless --yes; allowlist + MFK gate)
│   ├── feedback_report.py       analytics → metrics → topic recommendations
│   └── build_episode.py, make_voice.py, kids_music.py, mix_audio.py   v1 prototype (unchanged fixture)
├── studio/
│   ├── schema/episode_v2.schema.json
│   ├── lib/{tiny,characters,props,environments,diagrams,overlays,episode}.js
│   ├── renderer/{episode.html,thumb.html,test-characters.html,test-world.html,test-diagram.html}
│   └── config/{brightbean_tool_schemas.json,distribution_policy.json,analytics_schema.json}
├── episodes/airplanes/
│   ├── research/{airplanes_research.md,claims.json}
│   ├── scripts/author_pilot_specs.py     source-of-record for dialogue & scenes → specs/*.json
│   ├── specs/{long,short-lift,short-thrust}.json
│   ├── thumbs/{long,short-lift,short-thrust}.json
│   ├── docs/storyboard_*.md
│   ├── work/<productionId>/     staged runtime (index.html, lib/, spec.json, timing.json, Fredoka.ttf)
│   └── out/<productionId>/      video.mp4, master.wav, stems, timing.json, captions.srt, poster.jpg,
│                                thumbnails/, preview/contact_sheet.jpg, qa/, reports/
├── projects/rainbow-fruit-dance/  v1 regression fixture (untouched)
└── docs/ (this documentation set)
```

## 3. Schema v2 (narrative-driven)

`studio/schema/episode_v2.schema.json` (JSON Schema 2020-12, validated by `jsonschema` in `studio_build.py`).
Key structures:
- **Identity & governance:** `schemaVersion`, `productionId`, `episodeId`, `format` (long/short/collection), `series`, `brand`, `episodeNumber`, `title`, `language`, `localization`.
- **Pedagogy:** `audience{minAge,maxAge,madeForKids}`, `topic{pillar,bigQuestion,learningObjectives,vocabulary[]}`, `research{briefFile,claimsFile,sourceFiles}`.
- **Creative graph:** `cast[]`, `scenes[{id,type,environment,music.mood,leadIn,tailGap,camera[],stage[],props[],cues[],beats[]}]`.
  - Beat kinds: `say{id,speaker,text,caption?,emote?,gesture?,gapAfter?,answer?,answerY?}` · `pause{id,dur,prompt,hint,y?}` · `beat{dur}`.
  - Cues: `{kind, at:"line:<id>|pause:<id>|scene:<id>[.end]", offset?, dur?}` — diagram reveals are locked to dialogue.
- **Audio:** `audio{profile: music_voice_sfx|music_voice|voice_only|sfx_only, defaultMood, voices{char:{engine:"kokoro",voice,speed,pitch}}}`, `sfxCues[{at,sfx,gain,pan}]`.
- **Rendering & provenance:** `render{aspect,aspects,width,height,fps,captions}`, `assets.provenance[]`, `qa{}`, `publication{approvalRequired:true, targets, youtube{...madeForKids:true}}`.

**Backward compatibility:** v1 prototypes (`script.json` + `build_episode.py`) remain unchanged and buildable. Schema v2 is used for all new episodes.

## 4. Timeline: from story to frame-accurate timing

1. `studio_audio.py` flattens beats, synthesises each `say` line with Kokoro (content-hash cached in `out/<prod>/_tts_cache/`), converts to 48 kHz, measures durations.
2. Layout algorithm: `cursor = scene.start + leadIn`; each `say` takes `measured duration + gapAfter` (default 0.36 s); `pause` takes its `dur`; scene ends with `tailGap`. Scene starts/ends, line starts/ends, pause starts/ends are written to `timing.json` (plus `anchors` lookup).
3. Per line: character-weight word timing (not forced alignment), sentence-aware caption chunking (64 chars long-form / 40 chars Shorts), SRT sidecar, `talkEnv` (12 Hz RMS envelope normalised → lip-sync).
4. The runtime only reads `timing.json`; no musical bar grid exists. Changing a line's text automatically reflows every later scene.

## 5. Canvas runtime architecture (`studio/lib/`)

- **Engine reuse:** `/core/runtime/stage.js` `ExplainerStage` gives capture mode, chapters, `window.seekTo`, `drawText` with automatic readcheck registration (`__EXPLAINER_READCHECK__`), and preview HUD.
- **episode.js:** loads `spec.json` + `timing.json`; resolves anchors/cues (`line:`, `pause:`, `scene:`), active speaker talk envelope, per-scene camera interpolation, scene fade, captions (word-highlight), pause banners, answer badges, brand bug. Scene renderers: `title_card`, `story`, `four_forces`, `wing_cutaway`, `thrust_drag` (propeller + jet), `try_it` (paper_strip / paper_plane), `recap_quiz`, `outro`.
- **characters.js:** 4 original rigs (Milo, Tilly, Zuzu, Gale) with expressions/gestures/blink/talk; deterministic pure functions of `t`.
- **environments.js / props.js / diagrams.js / overlays.js:** 7 environments, Skyhopper plane, airfoil (cambered NACA-style section), streamlines (speed-coloured lanes with downwash), pressure arrows, deflection arrow, force arrows, jet cutaway, paper-strip demo, overlays.
- **Determinism:** no `Math.random()` / `Date.now()`; seeded RNG from `tiny.js`. Same spec + timing → identical frames (pixel-identical apart from JPEG encoding).

### Visual-tech evaluation (what we chose and why)

| Option | Verdict for v2 | Reasoning |
|---|---|---|
| **Canvas 2D (existing ExplainerStage)** | **Chosen** | Deterministic, $0, fast enough (≈ 8–15 fps aggregate render on CPU), perfect for flat/vector storybook art, character rigs, diagram labels, and engine readcheck text audit. Reuses proven infrastructure. |
| Three.js (already in engine) | Available, not needed for pilot | Good for 2.5D depth/3D cutaways later; heavier renders; the pilot's diagrams read better as clean 2D vector. |
| SVG / DOM | Rejected | Slower frame capture, text/layout less controllable in deterministic seek mode. |
| Raw WebGL / shaders | Rejected | No benefit for flat vector style; high complexity. |
| Blender / GLB / glTF | Rejected for v2 pilot | Adds asset pipeline, render farm, character rigging & licensing complexity; measurable benefit requires 3D-first episode concepts (re-evaluate later). |
| GSAP / Hyperframes | Not adopted | edu-channel's HTML+GSAP chapter pipeline exists but lacks character rigs/readcheck/dual-aspect QA; CSS/GSAP timelines are harder to seek deterministically than `render(t)` functions. |
| GenerKAI video APIs | Rejected | Cost ($5–30/video), non-determinism, garbled text, COPPA/asset licensing risk. |

## 6. Audio architecture

- **TTS provider:** **Kokoro-82M** via `kokoro-onnx` 0.4.7 in the existing venv `C:/Users/Y.CHEHBOUB/AppData/Local/ffpmeg-kokoro-venv` (model + voices at `C:/Users/Y.CHEHBOUB/.cache/hyperframes/tts/`). Apache-2.0; runs locally; 4 separate character voices + narrator option.
- **Evaluation vs Edge-TTS:** see `MONETIZATION_AND_COMPLIANCE.md` §3 — Edge-TTS is an unofficial client of Microsoft Edge's online TTS and is **not** used for v2 production audio; v1 prototype keeps it only as a dev fixture.
- **Stems & timing:** `voice_lines/*.wav`, `voice_by_speaker/*.wav`, `voice_full.wav`, `music.wav`, `ambience.wav`, `sfx.wav`, `master.wav`; `captions.srt`; `timing.json`; `audio_report.json`.
- **Automated audio checks:** all lines present, −14 LUFS ±1.5, true peak ≤ −1.0 dBTP (`true_peak_le_-1.0dbtp`), zero-clipping, voice-over-music ≥ 6 dB while speaking, caption-sync consistency (order, in-line bounds, first-word alignment, **no consecutive-cue overlap**), speech-rate guideline (long ≤ 190 wpm, Shorts ≤ 200 wpm — `speech_rate_guideline`), no unexpected > 4 s silence.
- **Profiles:** `music_voice_sfx` (default), `music_voice`, `voice_only`, `sfx_only` via `spec.audio.profile`.

## 7. Renderer

- `render_fast.mjs` launches one headless Chrome and N worker pages with **software 2D canvas** flags, load the staged `work/<prod>/index.html`, and pull frames from a shared counter: `seekTo(t)` + `page.screenshot(jpeg q92)` written to `_frames_<name>/f_%06d.jpg`. Existing frames are skipped (`--resume`).
- ffmpeg encodes `libx264 -preset fast -crf 18`, converting JPEG full-range → **yuv420p TV-range BT.709**; AAC 192 kbps 48 kHz from `master.wav`; `+faststart`.
- **Resumable / incremental:** TTS cache + `--resume` frames; re-rendering only happens if spec/timing changed.
- **Benchmarks (measured on the final rebuilt pilot, this machine, 14 logical CPUs, 6 workers, software 2D canvas):** Shorts — `airplanes-short-lift` 1,371 frames in 161.9 s render (8.47 fps aggregate; audio stage 70.4 s (10 freshly synthesized + 2 cached lines), readcheck 31.2 s, video QA 18.8 s, whole build 335.9 s); `airplanes-short-thrust` 1,382 frames in 153.2 s render (9.02 fps; audio stage 14.3 s fully from TTS cache, readcheck 15.6 s, video QA 13.7 s, whole build 201.9 s); out dir 75.1–78.7 MB incl. stems and TTS cache, work dir 0.37 MB. Long-form: audio stage 77.7 s (all 83 lines served from the TTS cache, incl. music synthesis), readcheck 12.8 s, render 10,928 frames in 822.6 s (13.29 fps aggregate, ≈ 13.7 min), video QA 43.6 s, whole build 960.0 s (≈ 16.0 min), out dir 738.0 MB (video 92.2 MB + five ~70 MB WAV stems + `_tts_cache`), work dir 0.69 MB. Earlier pre-review build with the same engine is recorded in git history / round-1 reports (long render 9,669 frames @ 8.38 fps). Frame counts are `ceil(duration × fps)` as rendered and screenshot-captured; for the two Shorts the encoder emits one fewer frame (ffprobe `nb_frames` 1,370 / 1,381, a 33 ms tail difference) — duration/QA checks still pass. Paid API $0. Full values: `out/<prod>/reports/production_report.json`.
- **Why parallel:** single-page sequential render of v1 gave ~5–6 fps; 6 workers give 8–15 fps aggregate and keep the machine responsive.
- **Debugging notes (fixed):** (1) an early render showed intermittent dark frames; root cause was an unbalanced `ctx.save()` in overlay `pill()`/`captionBar()` leaking `globalAlpha` across frames — found by the flash QA scan and fixed by restoring state in every overlay; final flash readings: long 3 reversals (0.49/min, max delta 0.0815), short-lift 0, short-thrust 0. (2) During the post-review rebuild the G9 gate **failed the long-form build non-zero** (`max_reversal_delta` 0.2328 > 0.18): splitting the wing lab into s05a→s05b produced a dark→cream→dark swing because the scene-start cream fade ran between two dark winglab scenes. Fixed by skipping the cream fade when consecutive scenes share the same environment (also removed the one reversal at the short-thrust airfield→airfield cut). This is evidence that the QA gate now blocks regressions instead of being advisory.

## 8. Quality gate coupling

`studio_build.py` runs: schema validation (`qa/schema_validation.json`) → audio build (fails non-zero on audio checks) → engine readcheck **both aspects** (`qa/readcheck.json`; non-zero exit on failure, before spending render time) → render (`qa/render_benchmark.json`) → `qa_video.py` (`qa/video_qa.json` + `preview/contact_sheet.jpg`; stale `video_qa.json` is deleted first, and a non-zero exit or `passed != true` fails the build) → `reports/production_report.json` (`gates{}`, `all_gates_passed`; the build exits 2 unless schema, audio, readcheck and videoQA all passed). A gate only counts as passed when its stage actually ran in the same invocation: dev flags `--skip-audio`, `--skip-readcheck` and `--skip-render` leave the corresponding gate not-passed rather than reusing an earlier report. `qa_video.py` is run with a Python that has Pillow (the TTS venv does not install PIL).

## 9. Cost & time model

- **Paid API cost: $0** — Kokoro local, music/SFX procedural, art code, render local, ffmpeg local.
- Human time is the only real cost; pipeline wall time measured per stage (audio, readcheck, render, QA).
- Cost per finished minute (API) = $0.00; compute-time per finished minute is reported as `render_wall_s / finishedMinutes`.
- Storage per production (measured, final rebuild): shorts out dir 75.1–78.7 MB (video 9.9–11.8 MB + five WAV stems + `_tts_cache`) and work dir **0.37 MB** (render frames are written to a temporary `_frames_video/` in the out dir and deleted after encoding); long-form out dir 738.0 MB (video 92.2 MB + five ~70 MB WAV stems + `_tts_cache`), work dir 0.69 MB. Per-production numbers: `reports/production_report.json` `storage_mb`.

## 10. Reproducible commands

```powershell
cd C:\Users\Y.CHEHBOUB\PERSONAL__DO_NOT_TOUCH\kids-channel
# author specs/storyboards (only when dialogue changes)
python episodes/airplanes/scripts/author_pilot_specs.py
# build everything for one production (validate → audio → readcheck → render → QA → report)
python pipeline/studio_build.py episodes/airplanes/specs/long.json
python pipeline/studio_build.py episodes/airplanes/specs/short-lift.json
python pipeline/studio_build.py episodes/airplanes/specs/short-thrust.json
# thumbnails (run after author_pilot_specs.py so copy matches the final specs)
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/long.json" --out episodes/airplanes/out/airplanes-long/thumbnails/thumb_1280x720.jpg --w 1280 --h 720
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/long.json" --out episodes/airplanes/out/airplanes-long/thumbnails/thumb_1920x1080.jpg --w 1920 --h 1080
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/short-lift.json" --out episodes/airplanes/out/airplanes-short-lift/thumbnails/thumb_1080x1920.jpg --w 1080 --h 1920
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/short-thrust.json" --out episodes/airplanes/out/airplanes-short-thrust/thumbnails/thumb_1080x1920.jpg --w 1080 --h 1920
# dry-run distribution plan
python pipeline/plan_distribution.py episodes/airplanes/specs/long.json
# v1 regression fixture still builds
python pipeline/build_episode.py projects/rainbow-fruit-dance
```
