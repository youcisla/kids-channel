# Tiny Encounters — Educational Animation Studio (v2)

> **Tiny Encounters** — *Little adventures, big discoveries.*
> Original animated educational adventures for children aged 4–8, built in pure code on
> [doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) (MIT) with local open-source voices and procedural music — **$0 paid API cost**.

- **Brand bible & universe:** [docs/BRAND_BIBLE.md](docs/BRAND_BIBLE.md)
- **Strategy (evidence-based):** [docs/CONTENT_STRATEGY.md](docs/CONTENT_STRATEGY.md) · market data: [docs/research/MARKET_RESEARCH.md](docs/research/MARKET_RESEARCH.md)
- **Architecture & reproducible commands:** [docs/PRODUCTION_ARCHITECTURE.md](docs/PRODUCTION_ARCHITECTURE.md)
- **Quality gates & evidence:** [docs/QUALITY_GATES.md](docs/QUALITY_GATES.md)
- **Licensing, COPPA/made-for-kids, distribution compliance:** [docs/MONETIZATION_AND_COMPLIANCE.md](docs/MONETIZATION_AND_COMPLIANCE.md)
- **Plan & status:** [docs/plans/TINY_ENCOUNTERS_V2.md](docs/plans/TINY_ENCOUNTERS_V2.md)

## Pilot package — "How Do Airplanes Fly?"

Location: `episodes/airplanes/`

| Production | Format | Length | Outputs |
|---|---|---|---|
| **The Case of the Wobbly Wing** (long-form) | 16:9 · 1920×1080 · 30 fps | 6:04 | `out/airplanes-long/video.mp4`, `poster.jpg`, `thumbnails/`, `preview/contact_sheet.jpg`, `qa/`, `reports/` |
| **Why Don't Airplanes Fall?** (LIFT short) | 9:16 · 1080×1920 · 30 fps | 0:46 | `out/airplanes-short-lift/…` |
| **What Pushes an Airplane Forward?** (THRUST & DRAG short) | 9:16 · 1080×1920 · 30 fps | 0:46 | `out/airplanes-short-thrust/…` |

Supporting artifacts: `episodes/airplanes/specs/*.json` (v2 production specs), `scripts/author_pilot_specs.py` (source of record for dialogue/scenes), `docs/storyboard_*.md`, `docs/scripts/script_*.md`, `research/airplanes_research.md` + `claims.json`, audio stems (`out/*/voice_lines/`, `voice_by_speaker/`, `music.wav`, `ambience.wav`, `sfx.wav`, `master.wav`), `timing.json`, `captions.srt`, `out/distribution_plan.dryrun.json`.

## One-command build (v2)

```powershell
cd C:\Users\Y.CHEHBOUB\PERSONAL__DO_NOT_TOUCH\kids-channel
# (re)author specs & storyboards only if dialogue/scenes change
python episodes/airplanes/scripts/author_pilot_specs.py
# validate schema → audio+timing → readcheck QA (both aspects) → parallel render → video QA → report
python pipeline/studio_build.py episodes/airplanes/specs/long.json
python pipeline/studio_build.py episodes/airplanes/specs/short-lift.json
python pipeline/studio_build.py episodes/airplanes/specs/short-thrust.json
# thumbnails (dedicated per format)
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/long.json" --out episodes/airplanes/out/airplanes-long/thumbnails/thumb_1280x720.jpg --w 1280 --h 720
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/long.json" --out episodes/airplanes/out/airplanes-long/thumbnails/thumb_1920x1080.jpg --w 1920 --h 1080
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/short-lift.json" --out episodes/airplanes/out/airplanes-short-lift/thumbnails/thumb_1080x1920.jpg --w 1080 --h 1920
node pipeline/shot.mjs "studio/renderer/thumb.html?data=/episodes/airplanes/thumbs/short-thrust.json" --out episodes/airplanes/out/airplanes-short-thrust/thumbnails/thumb_1080x1920.jpg --w 1080 --h 1920
# dry-run distribution plan (never uploads/schedules)
python pipeline/plan_distribution.py episodes/airplanes/specs/long.json episodes/airplanes/specs/short-lift.json episodes/airplanes/specs/short-thrust.json
# analytics feedback report (after publishing)
python pipeline/feedback_report.py
```

Environment already present on this machine: Node 26, Python 3.14 (numpy, scipy, Pillow, jsonschema, edge-tts), ffmpeg 9, Chrome, Kokoro venv (`C:/Users/Y.CHEHBOUB/AppData/Local/ffpmeg-kokoro-venv`) with model files in `C:/Users/Y.CHEHBOUB/.cache/hyperframes/tts/`.

## Layout

```
kids-channel/
├── engine/                    explainer-video clone (sparse) + node_modules
├── pipeline/                  studio_build.py, studio_audio.py, kokoro_batch.py, studio_music.py,
│                              render_fast.mjs, studio_server.mjs, qa_video.py, shot.mjs, snap2.mjs,
│                              plan_distribution.py, brightbean.mjs, feedback_report.py,
│                              + v1 fixture: build_episode.py, make_voice.py, kids_music.py, mix_audio.py
├── studio/
│   ├── schema/episode_v2.schema.json
│   ├── lib/                   tiny, characters, props, environments, diagrams, overlays, episode
│   ├── renderer/              episode.html, thumb.html, test-characters/world/diagram.html
│   └── config/                brightbean_tool_schemas.json, distribution_policy.json, analytics_schema.json
│   └── analytics/             performance_log.jsonl
├── episodes/airplanes/        research/, scripts/, specs/, thumbs/, docs/, work/, out/
├── projects/rainbow-fruit-dance/   v1 prototype — untouched regression fixture
├── docs/                      brand bible, strategy, architecture, QA, compliance, plan, research, assets
└── research/                  market_data.json (+ raw scratch)
```

## Publishing (Brightbean MCP) — dry-run only until approval

Connection is read from `~/.claude.json` → `projects[...FFPmeg-n8n].mcpServers.brightbean` (no token in this repo).
`brightbean.mjs` v2 enforces: account allowlist (children's-brand only), platform enablement, **YouTube `madeForKids: true` required**, QA reports passed, duration/aspect limits, idempotency keys, upload retries, dry-run default, `--yes` required for writes.

```powershell
node pipeline/brightbean.mjs accounts
node pipeline/brightbean.mjs posts --limit 20
node pipeline/brightbean.mjs reconcile
# dry-run (prints plan + gates; calls nothing)
node pipeline/brightbean.mjs post-at episodes/airplanes/specs/short-lift.json --at 2026-12-24T17:30:00+01:00
```

**Nothing has been uploaded, drafted, scheduled or published.** Live write commands remain gated on explicit owner approval (see `docs/MONETIZATION_AND_COMPLIANCE.md` §6).

## v1 prototype (kept as regression fixture)

`projects/rainbow-fruit-dance/` (the dancing-fruit sensory cartoon) still builds unchanged:
`python pipeline/build_episode.py projects/rainbow-fruit-dance`.
