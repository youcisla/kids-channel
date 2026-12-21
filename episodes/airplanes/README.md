# Episode 001 — "How Do Airplanes Fly?" (pilot package)

Brand: **Tiny Encounters** · Series: *The Tiny Encounters* · Pillar: Machines, vehicles & engineering
Audience: ages 4–8 · English · made for kids (`madeForKids: true`)

> Navigation index for the owner/reviewers; no implementation reads this file.

## Deliverables

| # | Deliverable | Path |
|---|---|---|
| 1 | Long-form adventure (16:9, 1920×1080, 30 fps, **6:04**, 92.2 MB) | `out/airplanes-long/video.mp4` |
| 2 | Vertical Short A — LIFT "Why Don't Airplanes Fall?" (9:16, **0:46**, 12.4 MB) | `out/airplanes-short-lift/video.mp4` |
| 3 | Vertical Short B — THRUST & DRAG "What Pushes an Airplane Forward?" (9:16, **0:46**, 10.4 MB) | `out/airplanes-short-thrust/video.mp4` |
| 4 | Thumbnails | `out/airplanes-long/thumbnails/thumb_1280x720.jpg`, `thumb_1920x1080.jpg`; `out/airplanes-short-lift/thumbnails/thumb_1080x1920.jpg`; `out/airplanes-short-thrust/thumbnails/thumb_1080x1920.jpg` |
| 5 | Captions & timing | `out/<prod>/captions.srt`, `timing.json`; burned-in captions in video |
| 6 | Scripts | `docs/scripts/script_long.md`, `script_short_lift.md`, `script_short_thrust.md` |
| 7 | Storyboards | `docs/storyboard_long.md`, `storyboard_short_lift.md`, `storyboard_short_thrust.md` |
| 8 | Source references | `research/airplanes_research.md`, `research/claims.json` (20 claims, 11 misconceptions, 38 sources) |
| 9 | Audio stems | `out/<prod>/voice_lines/*.wav`, `voice_by_speaker/*.wav`, `voice_full.wav`, `music.wav`, `ambience.wav`, `sfx.wav`, `master.wav` |
| 10 | Contact sheets & previews | `out/<prod>/preview/contact_sheet.jpg`, `out/<prod>/poster.jpg` |
| 11 | QA reports | `out/<prod>/qa/readcheck.json`, `video_qa.json`, `schema_validation.json`, `out/<prod>/audio_report.json`; independent reviews `docs/reviews/educational_review.md`, `docs/reviews/independent_review.md` (round-1 reports kept alongside; copies in `out/airplanes-long/qa/`) |
| 12 | Production report (time/cost/storage) | `out/<prod>/reports/production_report.json` |
| 13 | Dry-run distribution plan | `out/distribution_plan.dryrun.json` |
| 14 | Production specs (schema v2) | `specs/long.json`, `specs/short-lift.json`, `specs/short-thrust.json` |
| 15 | Authoring source of record | `scripts/author_pilot_specs.py` |
| 16 | Thumbnail data | `thumbs/long.json`, `thumbs/short-lift.json`, `thumbs/short-thrust.json` |

## QA summary (automated)

| Production | Audio | Readcheck (both aspects) | Video QA | Flash screen | Loudness | Peak |
|---|---|---|---|---|---|---|
| airplanes-long (6:04, 83 lines, 179.5 wpm) | passed 8/8 | passed (0 issues) | passed | passed (3 reversals, 0.49/min, max 0.0815) | −14.6 LUFS | −1.4 dBFS |
| airplanes-short-lift (0:46, 12 lines, 167.9 wpm) | passed 8/8 | passed (0 issues) | passed | passed (0 reversals) | −14.6 LUFS | −1.5 dBFS |
| airplanes-short-thrust (0:46, 12 lines, 175.9 wpm) | passed 8/8 | passed (0 issues) | passed | passed (0 reversals) | −14.9 LUFS | −1.4 dBFS |

All three were rebuilt after the round-1 independent reviews; `reports/production_report.json` records `gates{schema,audio,readcheck,videoQA}` and `all_gates_passed: true` for each.

Human-required checks (not automatable): audio audition (voice timbre, pronunciation, speech rate), creative/charm review, child-comprehension playtest. Independent agent reviews: **round 2 — educational PASS (0 Critical/Major/Minor, 8 Notes) and QA & completeness PASS (0 Critical/Major/Moderate)**; reports in `docs/reviews/` (round-1 findings kept alongside).

Recommended release sequence once the owner approves: long-form first, then one Short a few days apart (see `out/distribution_plan.dryrun.json` slots) — nothing has been uploaded, drafted, scheduled or published.

## Rebuild

```powershell
cd C:\Users\Y.CHEHBOUB\PERSONAL__DO_NOT_TOUCH\kids-channel
python episodes/airplanes/scripts/author_pilot_specs.py
python pipeline/studio_build.py episodes/airplanes/specs/long.json
python pipeline/studio_build.py episodes/airplanes/specs/short-lift.json
python pipeline/studio_build.py episodes/airplanes/specs/short-thrust.json
```
