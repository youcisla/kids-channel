# Instructions for Claude Code: Almost Got Me (version 2, 23 Dec 2026)

Replaces version 1 and any earlier handoff. season1_scripts.md stays for dates, styles and visual gags.
Its narration lines are replaced by speech_shorts.txt and speech_long.txt.

## Keep doing
Verify each scam against an official source before rendering. Produce one episode at a time, gate it,
schedule it on all four platforms, read it back, ledger it, commit and push. No approval needed,
except the one below. Posting times (Paris): Facebook 15:00, Instagram 18:00, TikTok 19:00,
YouTube 22:00, long episodes Sunday 16:00. Never leave duplicates scheduled. Never commit a key.

## Voice
Follow VOICE_GUIDE.md. Generate with almost-got-me/pipeline/tts_eleven.py (try --dry-run first).
If ELEVENLABS_API_KEY is missing, ask me to set it; never ask me to paste it in chat.
Point prepare_eleven_cache.py at audio/eleven_v2. Keep "text" clean in spec.json so captions have no tags.
Fact-check every claim in the speech against the episode's source and fix the line if unsupported.

## Timing
Build the timeline from the real audio. Speech should fill most of the video: no silent gap longer
than 2.5 s. Shorts 62-85 s. Long episodes 4-5 min for now (mid-roll ads need 8 min, not relevant before the
channel is in the Partner Program), with quiz pauses up to 5 s allowed, never
repeated footage. Use the returned character timings for captions and mouth shapes (ignore tag characters).

## Characters
Use almost-got-me/lib3d (cast3d.js, stage.html, shoot.py; three@0.188.0). Run it through HyperFrames'
three adapter, driven by hf-seek time only. Add a walk cycle, lip sync, one set per episode, props,
close-ups every 2-4 s and 9:16 framing. The four styles now change staging only, same two characters.
Keep the trait gate, updated for 3D.

## Order of work
1. Make S1E04 with new voice and characters. Show it to me. This is the only approval.
2. Then re-make S1E01-E03. Replace each scheduled post only if the new one passes all gates in time.
3. Make L1 before Sunday 27 Dec 16:00. If it cannot pass the gates, move it, don't cut corners.
4. Continue in date order, two days ahead of the calendar.
