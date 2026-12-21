# Tiny Encounters — Kids Cartoon Pipeline

Faceless YouTube Shorts channel for babies & toddlers (0–4) built on
[doorlessai/explainer-video](https://github.com/doorlessai/explainer-video) (MIT, pure-code Canvas/Three.js → 1080p MP4, $0 AI-video cost).

Channel: **Tiny Encounters** (YouTube handle on Brightbean) · Series: **Tiny Tunes** · Format: **Dancing Fruit / baby sensory color cartoons** (9:16, 25–40 s, 120 BPM).

## Layout

```
kids-channel/
├── engine/                 explainer-video clone (sparse: core/, styles/, skills/, docs/) + node_modules
├── assets/fonts/           Fredoka (OFL) rounded display font
├── pipeline/
│   ├── build_episode.py    one-command build: voice → music → mix → readcheck → render MP4(s)
│   ├── make_voice.py       edge-tts narration + timing.json + captions.srt
│   ├── kids_music.py       procedural 120-BPM nursery-pop bed (glock, marimba, bass, shaker) + engine Foley
│   ├── mix_audio.py        voice-activated ducking + -14 LUFS master
│   ├── snap.mjs            visual QA snapshots at chosen timestamps
│   └── brightbean.mjs      Brightbean MCP client (dry-run unless --yes)
└── projects/<episode>/
    ├── script.json         duration, bpm, voice, lines [{id,start,text,caption}]
    ├── index.html          deterministic Canvas 2D scene (ExplainerStage, imports engine runtime)
    ├── meta.json           YouTube title/description/tags + per-platform captions & targets
    ├── Fredoka.ttf
    └── out/                voice.wav, music.wav, audio.wav, timing.json, captions.srt,
                            <id>-9x16.mp4, <id>-16x9.mp4, poster.webp, thumbnail-9x16.jpg
```

## Build

```powershell
cd C:\Users\Y.CHEHBOUB\PERSONAL__DO_NOT_TOUCH\kids-channel
python pipeline/build_episode.py projects/rainbow-fruit-dance
```

Requirements already on this machine: Node 26, Python 3.14 (numpy, scipy, edge-tts, Pillow), ffmpeg, Chrome.

## Posting (Brightbean MCP)

The connection is read from `~/.claude.json` → `projects[...FFPmeg-n8n].mcpServers.brightbean`
(`https://api-platform.brightbean.xyz/api/v1/mcp`), so no token lives in this repo.

```powershell
node pipeline/brightbean.mjs accounts
node pipeline/brightbean.mjs posts --limit 10
# dry-run first (prints plan, calls nothing)
node pipeline/brightbean.mjs post-at projects/rainbow-fruit-dance/meta.json --at 2026-12-22T10:00:00+01:00
# real schedule when approved
node pipeline/brightbean.mjs post-at projects/rainbow-fruit-dance/meta.json --at 2026-12-22T10:00:00+01:00 --yes
```

Enabled targets live in `meta.json` → `targets`. Candidates for TikTok/Instagram/Facebook are listed
under `candidateTargets` until the right account per platform is confirmed.
