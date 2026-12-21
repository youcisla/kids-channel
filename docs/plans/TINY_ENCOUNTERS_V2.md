# Tiny Encounters 2.0 — Execution Plan & Status

> Educational Animation Studio · version 2.0 · started 2026-12-21
> Brand: **Tiny Encounters** — *Little adventures, big discoveries.*
> Audience: children aged 4–8, English first, designed for localization.

## 1. Mission

Turn the existing `kids-channel` prototype (Rainbow Fruit Dance, v1) into a professional, scalable, low-cost **educational animation studio** built on the existing `doorlessai/explainer-video` engine. The financial content business is completely separate: only children's-brand accounts, allowlists and configs live in this project.

## 2. What was preserved (do not break)

| Asset | Status | Notes |
|---|---|---|
| `engine/` (explainer-video sparse clone) | untouched | MIT; used for `ExplainerStage`, `motion.js`, readcheck, Foley SFX. |
| `pipeline/make_voice.py`, `kids_music.py`, `mix_audio.py`, `build_episode.py` | kept working | v1 prototype pipeline. `kids_music.py` instruments are imported by the v2 score builder. |
| `projects/rainbow-fruit-dance/` + `out/` | untouched | **regression fixture**; still builds with `python pipeline/build_episode.py projects/rainbow-fruit-dance`. |
| `pipeline/brightbean.mjs` | extended | dry-run by default; v2 adds allowlist + madeForKids gate + retries; no live writes performed. |
| Brightbean MCP credential/config | untouched | read from `~/.claude.json` project `FFPmeg-n8n`; nothing duplicated into the repo. |
| Git checkpoint | created | `kids-channel` git repo, baseline commit `0dc788d` before any v2 change. |

## 3. Creative direction (summary — full details in `BRAND_BIBLE.md`)

- **New niche:** 4–8 educational adventures. Pillars: animals & dinosaurs · space & astronomy · science & everyday discoveries · machines, vehicles & engineering · nature, oceans & environment.
- **Original universe:** Milo (red fox explorer), Tilly (tortoise scientist-inventor), Zuzu (hover-bot helper with a Zoom Lens), Captain Gale (albatross sky pilot). All original names, designs, rigs, voices, environments; no protected characters/scripts/visual identities copied.
- **Formats:** A) 9:16 Shorts 30–60 s (one clear question/discovery) · B) 16:9 long-form 5–10 min (original narrative: beginning → challenge → discovery → resolution) · C) collections 20–40 min **later**, only once enough original episodes exist.
- **Pilot:** "How Do Airplanes Fly? — The Case of the Wobbly Wing" (long-form 6:04) + two distinct vertical micro-adventures: **Lift** ("Why Don't Airplanes Fall?", 46 s) and **Thrust & Drag** ("What Pushes an Airplane Forward?", 46 s).

## 4. Architecture implemented

- **Schema v2** (`studio/schema/episode_v2.schema.json`): versioned, narrative-driven production spec (episode/topic, audience, objectives, vocabulary, research refs, cast, environments, scene graph, beats/dialogue/cues, render config, audio voices/profiles, asset provenance, QA, publication). No fixed musical bars.
- **Studio runtime** (`studio/lib/`): 4 character rigs (expressions, gestures, lip-sync from speech envelope, blink), 7 environments, props (Skyhopper plane, paper plane…), physics diagrams (airfoil, streamlines, pressure arrows, deflection, force arrows, jet cutaway, paper-strip experiment), overlays (word-highlight captions, pills, fact cards, pause banners, speaker avatars, brand bug), data-driven `episode.js` with 8 scene types and dual-aspect native layouts.
- **Audio v2** (`pipeline/studio_audio.py`, `kokoro_batch.py`, `studio_music.py`): local multi-voice TTS (Kokoro-82M, Apache-2.0, cached by content hash), measured-duration timeline layout, character-weight word timing, lip-sync envelopes, 7 mood-driven original music beds, 7 procedural ambience beds, contextual Foley, stems per line/speaker/instrument, voice-activated ducking, −14 LUFS master, automated audio QA.
- **Render v2** (`pipeline/render_fast.mjs`, `studio_build.py`, `qa_video.py`, `shot.mjs`): parallel headless-Chrome workers, resumable frame capture, H.264 yuv420p BT.709 encode + AAC, thumbnails via `thumb.html`, video QA (streams, loudness, flash-reversal screen, contact sheets), production benchmark report.
- **Distribution v2** (dry-run only): `studio/config/distribution_policy.json`, `pipeline/plan_distribution.py`, hardened `brightbean.mjs`, verified MCP schemas saved in `studio/config/`. See `PRODUCTION_ARCHITECTURE.md`.
- **Feedback system:** `studio/config/analytics_schema.json`, `studio/analytics/performance_log.jsonl`, `pipeline/feedback_report.py`.

## 5. Milestones (status 2026-12-21)

| # | Milestone | Status | Evidence |
|---|---|---|---|
| 1 | Baseline audit + git checkpoint | done | commit `0dc788d` |
| 2 | Market research with real video data | done | `docs/research/MARKET_RESEARCH.md`, `research/market_data.json` (22 channels, 209 topic rows, 22 autocomplete seeds) |
| 3 | Educational research + claims | done | `episodes/airplanes/research/airplanes_research.md`, `claims.json` (20 claims, 11 misconceptions, 38 sources) |
| 4 | Brand bible + universe + rigs | done | `docs/BRAND_BIBLE.md`, `docs/assets/character_*.jpg`, `studio/lib/characters.js` |
| 5 | Schema v2 + validator | done | `studio/schema/episode_v2.schema.json`, build prints schema ok |
| 6 | Studio runtime (8 scene types) | done | `studio/lib/*.js`, snapshots + readcheck |
| 7 | Audio v2 (multi-voice, stems, QA) | done | `out/airplanes-long/audio_report.json` passed |
| 8 | Pilot specs (long + 2 shorts) | done | `episodes/airplanes/specs/*.json`, `docs/storyboard_*.md` |
| 9 | Render engine + thumbnails + QA | done | `out/*/video.mp4`, `thumbnails/`, `qa/`, `preview/contact_sheet.jpg` |
| 10 | Long-form pilot render | done (rebuilt after review) | `out/airplanes-long/reports/production_report.json` (10,928 frames, 822.6 s, 13.29 fps, 364.3 s, all gates passed) |
| 11 | Independent reviews | round 1: educational FAIL / QA PASS WITH FIXES → all Majors + actionable Minors fixed, all three productions rebuilt → **round 2: educational PASS, QA & completeness PASS** (optional Notes only) | `episodes/airplanes/docs/reviews/` |
| 12 | Dry-run distribution plans | done | `out/distribution_plan.dryrun.json` |
| 13 | Publishing (approval gated) | **not executed — awaiting approval** | nothing uploaded/drafted/scheduled |

## 6. Definition of done — checklist

- [x] Functioning upgraded production pipeline (`pipeline/studio_build.py`).
- [x] Original animated universe (4 characters, 7 environments, rigs, brand bible).
- [x] One complete long-form educational adventure (16:9, 6:04, "How Do Airplanes Fly?").
- [x] Two distinct vertical Shorts (9:16, 46 s LIFT, 46 s THRUST & DRAG) — not cropped excerpts.
- [x] Dedicated thumbnails per format (1280×720 + 1920×1080 long; 1080×1920 shorts).
- [x] Reproducible build commands (README + architecture).
- [x] Independent QA evidence + limitations (`docs/QUALITY_GATES.md`).
- [x] Actual production costs and rendering benchmarks (`reports/production_report.json`).
- [x] Configurable, dry-run-only publishing system (policy + planner + hardened CLI).
- [x] Clear documentation of remaining limitations.

## 7. Risks & honest limitations

- **Voice timbre/pronunciation not auditioned by a human ear**: automated checks cover timing, loudness, clarity proxies; human listening is still required before publication.
- **Word-level timings are estimates** (character-weight within measured TTS line duration), not forced alignment.
- **Music/ambience are procedural synth**: original and license-clean, but musical taste is subjective and needs human review.
- **Brightbean write path** (multipart upload, draft, schedule, publish) remains untested live by design (no uploads/drafts/schedules/publishes performed). The MCP schemas were inspected; YouTube `madeForKids` is explicitly supported.
- **Instagram Reels field**: Brightbean's Instagram options expose `publishAs: feed|story` (no explicit "reel" enum); whether a 9:16 feed video is treated as a Reel must be verified before enabling IG distribution.
- **TikTok** requires `social_get_tiktok_creator_info` before each post and enforces creator-specific privacy levels; planner marks this as a mandatory preflight.
- **Platform duration limits** are not declared in the MCP schema; client-side policy table must be kept up to date.
- **Human creative judgment** (charm, pacing, humour, educational clarity) is screened by an independent reviewer against frames/scripts, but is not equivalent to a child-audience playtest.

## 8. Next steps (after approval)

1. Human listens to the three masters; adjust voices/mix if needed.
2. Confirm which TikTok/Instagram/Facebook accounts are children's-brand accounts; add to `distribution_policy.json` allowlist.
3. Approve and schedule the pilot; reconcile via `brightbean.mjs posts`.
4. Build episodes 2–4 across pillars using the same spec/runtime; introduce collections only after ≥ 8–10 original episodes.
