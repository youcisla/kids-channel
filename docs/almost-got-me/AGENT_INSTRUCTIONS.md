# Instructions for Claude Code: Almost Got Me (version 2, 23 Dec 2026)
> **SUPERSEDED (23 Dec 2026): follow `docs/almost-got-me/UPGRADE_PLAN_V4.md`.** V4 replaces every conflicting rule below (no-approval rule, 62-85 s length, four rotating styles). Publishing stays frozen until the owner types `APPROVED S1E0X` in chat.



Replaces version 1 and any earlier handoff. season1_scripts.md stays for dates, styles and visual gags.
Its narration lines are replaced by speech_shorts.txt and speech_long.txt.

## Keep doing
Verify each scam against an official source before rendering. Produce one episode at a time, gate it,
keep the post as a DRAFT in Brightbean, read it back, ledger it, commit and push.

**STOP ORDER (owner, 2026-12-23 14:27 UTC): nothing may be scheduled or published until the owner
writes "APPROVED" with the episode number (e.g. "APPROVED S1E01"). Until then every post stays a draft:
never schedule, re-schedule, replace or publish; never delete posts.** On 2026-12-23 all 27 scheduled
Almost Got Me posts were cancelled back to draft (see almost-got-me/operations/CANCELLATION_2026-12-23.md);
S1E01 Facebook had already published at 14:05 UTC and remains live. Once the owner writes
"APPROVED <episode>", schedule only that episode. Posting times (Paris): Facebook 15:00, Instagram 18:00,
TikTok 19:00, YouTube 22:00, long episodes Sunday 16:00. Never leave duplicates scheduled. Never commit a key.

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
1. Build and gate episodes; leave each episode's four posts as drafts in Brightbean.
2. Wait for the owner to write "APPROVED <episode>". Only then schedule that episode's four posts;
   read back, ledger and push.
3. Nothing is scheduled, re-scheduled, replaced or published without that written approval. Never delete posts.
4. Continue in date order once approved.
