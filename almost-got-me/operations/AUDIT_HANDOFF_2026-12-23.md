# Almost Got Me — Audit Handoff (2026-12-23)

Purpose: hand-off of everything produced for "Almost Got Me" (v2 rules) so an independent auditor can verify the work, the scheduled posts and the repo state. Written 2026-12-23 ~12:40 UTC by the production session. Baseline commit before this document: `67d9d70` (equals `origin/master` at time of writing).

Repo: `kids-channel` (GitHub `youcisla/kids-channel`, branch `master`). Project folder: `almost-got-me/`. Nothing in this handoff is secret; no API keys, tokens or credentials are stored in the repo.

> **UPDATE 2026-12-23 ~12:57 UTC — P1 RESOLVED (schedule now starts today).** Owner replied *"Start today"*. E01 moved from 24 Dec to **today 23 Dec** (FB 15:00, IG 18:00, TT 19:00, YT 22:00 Paris); E02 moved 25→24 Dec; E03 moved 26→25 Dec; E04 moved 27→26 Dec. L1 (Sun 27 Dec 16:00) and E05 (28 Dec) / E06 (29 Dec) are unchanged. Same post IDs, same media assets, same copy; only `scheduledAt` changed via `pipeline/reschedule_episode.mjs` (get → cancel → update draft → schedule → get). Receipts `operations/receipts/<ep>-<platform>-reschedule.json`; ledger rows updated (date, scheduled_at, notes); `publication.json` + `spec.json` dates updated. Re-listed on Brightbean after the change: 28 posts, 7 per account, all `scheduled`, no duplicates. Idempotency keys still contain the original dates (kept so post identity/ledger stays traceable).

---

## 0. TL;DR for the auditor

- 7 productions were built / rebuilt under v2 rules (3D cast, ElevenLabs v2 voice, real-audio timing, HyperFrames render): S1E01–S1E06 (9:16 shorts) and L1 (16:9 long episode).
- S1E01–S1E03 are **remakes** that replaced the earlier v1-era scheduled posts **in place** (same post IDs, new media). S1E04, L1, S1E05, S1E06 are new posts.
- 28 posts (7 productions x 4 platforms) exist in Brightbean with status `scheduled`, verified by API readback on 2026-12-23. **None is published/live yet.**
- **P1 (schedule start date) — RESOLVED 2026-12-23 ~12:57 UTC.** Originally everything started 2026-12-24 15:00 Paris; the owner said it had to start today and then confirmed *"Start today"*. E01 is now scheduled **today 23 Dec** 15:00/18:00/19:00/22:00 Paris; E02→24 Dec, E03→25 Dec, E04→26 Dec; L1 stays Sun 27 Dec 16:00; E05 28 Dec; E06 29 Dec. Auditor: verify the new times/receipts (§4, §7).
- Everything that belongs to Almost Got Me is committed and pushed to GitHub. The rendered MP4s are **not** in git (ignored `**/out/`, `**/*.mp4`); they live on Brightbean media and on the local disk (`almost-got-me/episodes/<ep>/out/video_v2.mp4`), and Brightbean holds the uploaded media assets listed in §4.
- Audio has only been **measured**, never auditioned by a human/model. Official-source facts were verified through web-search summaries because direct page fetches were blocked in the environment (§8).

---

## 1. Operating rules the work followed (v2)

Source: `docs/almost-got-me/AGENT_INSTRUCTIONS.md`, `docs/almost-got-me/VOICE_GUIDE.md`, `docs/almost-got-me/season1_scripts.md`, `docs/almost-got-me/speech_shorts.txt`, `docs/almost-got-me/speech_long.txt`, `docs/almost-got-me/voice.json`.

- Verify every scam claim against an official source before building the episode.
- Voice: ElevenLabs v2 via `almost-got-me/pipeline/tts_eleven.py` (voice `VCgLBmBjldJmfphyB8sZ`), `prepare_eleven_cache.py` pointing at `audio/eleven_v2`, then `pipeline/studio_audio.py --skip-tts`. `ELEVENLABS_API_KEY` is read from the user environment / `[Environment]::GetEnvironmentVariable(...,"User")`; never printed or committed.
- Timing: real audio; speech fills most of the video; no silent gap > 2.5 s; shorts 62–85 s; L1 long 4–5 min; quiz pauses up to 5 s allowed; no repeated footage; captions/lip sync driven by real character timings (tags stripped).
- Cast: original 3D characters Nora (target) and Slick (scammer) from `lib3d/cast3d.js`, rendered through HyperFrames' three adapter (`three@0.188.0`), driven only by `hf-seek`. Walk cycle, lip sync, one set per episode, props, close-ups every 2–4 s, 9:16 framing for shorts. Style changes staging only; same two characters. Trait gate `pipeline/check_cast3d.py` must stay green.
- Publishing via Brightbean MCP: accounts FB `5bf7dd9d-ad2a-4e08-a95a-b6c97510b189`, IG `a008b60e-c274-418d-b21c-70bd9c9ee86f`, TikTok `0c9351b6-4005-4c84-87b9-08bf54c27b22`, YouTube `5bfaf9bb-2c5e-42b7-8864-7e6221a97212`. Posting times Europe/Paris: FB 15:00, IG 18:00, TikTok 19:00, YouTube 22:00; long episode Sunday 16:00. Schedule on all four, read back, ledger, commit, push. No duplicate scheduled posts. No approval needed except S1E04 (which was approved earlier).
- Order followed: S1E04 → remakes S1E01–E03 (replace scheduled posts in place) → L1 (before Sun 27 Dec 16:00) → continue in date order (S1E05, S1E06).

---

## 2. What was produced (commit by commit)

Commits on `origin/master` (newest last):

| Commit | What it added |
|---|---|
| `493b0f2` | Apply Almost Got Me v2 instructions, voice scripts, 3D character handoff (earlier session) |
| `a4c57b9` | Add Almost Got Me S1E04 'The Refund With Extra Zeros' in 3D style D (previous session) |
| `83a7a41` | Add Almost Got Me L1 'The Holiday Trap Marathon' in 3D style A (previous session) |
| `9fd8cfa` | Remake Almost Got Me S1E01 'The Parcel That Wasn't' with v2 voice and 3D style A |
| `148ff04` | Remake Almost Got Me S1E02 'The Boss Who Wasn't' with v2 voice and 3D style B |
| `3fcc5d5` | Remake Almost Got Me S1E03 'Grandma, It's Me' with v2 voice and 3D style C |
| `f249c44` | Add Almost Got Me S1E05 'Your Computer Is Screaming' in 3D style A |
| `67d9d70` | Add Almost Got Me S1E06 'The Prize You Never Entered' in 3D style B |
| (this doc) | Audit handoff added under `almost-got-me/operations/` |

Also in `lib3d/` + `pipeline/check_cast3d.py` + `design/cast3d_sheet.jpg` + `lib3d/trait_sheet.html`: the 3D cast, walk cycle, and the 11-trait cast gate (committed in earlier commits).

### 2.1 Episode summary table

| Ep | Title | Style | Aspect | Duration (master) | Cues | Master loudness / true peak | Video file (local, gitignored) |
|---|---|---|---|---|---|---|---|
| S1E01 | The Parcel That Wasn't (remake) | A Satire Punch | 9:16 | 65.44 s | 19 | −13.7 LUFS / −1.5 dBFS | `episodes/s1e01/out/video_v2.mp4` |
| S1E02 | The Boss Who Wasn't (remake) | B Deadpan Doodle | 9:16 | 64.56 s | 18 | −13.8 LUFS / −1.5 dBFS | `episodes/s1e02/out/video_v2.mp4` |
| S1E03 | Grandma, It's Me (remake) | C Editor Chrome | 9:16 | 66.64 s | 18 | −14.0 LUFS / −1.4 dBFS | `episodes/s1e03/out/video_v2.mp4` |
| S1E04 | The Refund With Extra Zeros | D Archive/Bank | 9:16 | 62.53 s | 28 | −14.2 LUFS / −1.5 dBFS | `episodes/s1e04/out/video_v2.mp4` |
| L1 | The Holiday Trap Marathon | A Satire Punch | 16:9 | 244.26 s | 75 | −14.1 LUFS / −1.5 dBFS | `episodes/l1/out/video_v2.mp4` |
| S1E05 | Your Computer Is Screaming | A Satire Punch | 9:16 | 66.16 s (muxed video 66.13 s) | 19 | −14.9 LUFS / −1.5 dBFS (muxed MP4 measured −14.9 / −1.5) | `episodes/s1e05/out/video_v2.mp4` |
| S1E06 | The Prize You Never Entered | B Deadpan Doodle | 9:16 | 64.00 s | 19 | −14.9 LUFS / −1.5 dBFS (muxed MP4 measured −14.9 / −1.4) | `episodes/s1e06/out/video_v2.mp4` |

All `audio_report.json` files report `passed: true`; all timing files use `timingMethod: elevenlabs-character-alignment` (100 % character match against ElevenLabs timestamps, `[tag]` spans skipped). Loudness −14.9 on E05/E06 is at the low edge of the −14 LUFS tolerance but within it.

### 2.2 What is tracked in git per episode

- `spec.json` — production spec (topic, key facts, source URLs, scenes, moods, publication block; status `scheduled` + description for published episodes).
- `timing.json` — real character/word/cue timings.
- `hf/index.html`, `hf/stage.js` — HyperFrames composition (portrait 1080×1920 for shorts, 1920×1080 for L1). Root-relative asset paths (`/episodes/<ep>/hf/stage.js`, `/episodes/<ep>/timing.json`, `/lib3d/...`, `/assets/Fredoka.ttf`).
- `covers.html`, `covers/{facebook,instagram,tiktok,youtube,still,still_wide}.jpg` — cover art rendered with Playwright.
- `publication.json` — platform copy, scheduled times, covers, idempotency keys, options.
- `audio/eleven_v2/NN_*.mp3` + `.json` (ElevenLabs character alignment) + `lines.json` (clean `text`, TTS text with tags).
- S1E01–S1E03 also contain legacy v1 files (`episode.js`, `index.html`, `audio/eleven/*.mp3`) that predate the v2 remakes; they are not used by the v2 HyperFrames render.

Not in git (ignored): `**/out/` (renders, master.wav, stems, srt, audio_report.json), `**/work/`, `tmp/`, `**/node_modules/`, `**/*.mp4`, `**/*.wav`. The E01–E03/E04/L1 local `out/` folders exist on this machine only; the Brightbean media assets are the durable copies.

### 2.3 Per-episode scene content (what the auditor should watch for)

- **S1E01 The Parcel That Wasn't** (style A dark chalkboard set): delivery-text scam — "parcel stuck, pay £1.99"; Nora walking in with a tote; phone board states msg/link/card/app/tell/cta; message burst; Slick box costume; phone-close shots hide the cast at x ±3.4. Source: FTC "Think that text message is from USPS? It could be a scam".
- **S1E02 The Boss Who Wasn't** (style B white doodle set, blue/tan panels): boss-impersonation gift-card scam; boss text; five gift cards; 26-card avalanche around Slick; phone-close hides cast. Source: FTC "No, that's not your boss asking you to buy gift cards" + "Avoid gift card scams this Mother's Day". (Details in commit `148ff04`.)
- **S1E03 Grandma, It's Me** (style C desktop-editor chrome): grandparent/relative-in-trouble call scam; marquee boxes, phone call card states, name tags, grey wig on Slick. Source verified in earlier session (commit `3fcc5d5`).
- **S1E04 The Refund With Extra Zeros** (style D archive/bank set): overpayment / fake cheque scam; approved by the user earlier and scheduled. Sources: FTC fake check scams article + "Selling stuff online? Here's how to avoid a scam".
- **L1 The Holiday Trap Marathon** (style A, 1920×1080): 244 s four-station holiday workshop long episode (quiz, rule, end card), 75 cues, 86 shots. Source facts from the four FTC scam sources of E01–E04.
- **S1E05 Your Computer Is Screaming** (style A portrait, dark chalkboard + cyan border): tech-support scam — fake "WARNING! VIRUS DETECTED! Call this number immediately: 0800 555 0199" pop-up; monitor states alert(A/B flashing)/countdown ("YOUR PHOTOS ARE NEXT — DELETING IN 00:04")/remote-access request/problems ("12 TERRIBLE PROBLEMS… TOTAL £746")/bank page/tell A+B/action/CTA. Props: sandwich thrown to ceiling, lab coat + "POOF!" reveal, price tags (£99/£149/£199/£299), remote-access laptop, seven "TRICK n OF 8" pop-ups after Slick's own pop-up slams shut. Sources: FTC alert "Seemingly urgent security messages could lead to tech support scams" + Microsoft Support "Protect yourself from tech support scams".
- **S1E06 The Prize You Never Entered** (style B portrait doodle): prize/sweepstakes scam — "CONGRATS! You've WON! Just pay the fee →"; rolling cart with gold trophy + drum roll + confetti + certificate; price tags popping (PROCESSING FEE £4.99, DELIVERY CHARGE £12.50, TAX — PAY TODAY £87.00; total £104.49); six "tiny step" blocks (FEE, DELIVERY, TAX, FEE 2, FEE 3, …) rising between Nora and the prize; magnifier "small print" beat; CTA reveal: trophy becomes a grey wheelie bin ("NOT A PRIZE") and Slick's own gold-paint tin tips over his head. Source: FTC "Fake Prize, Sweepstakes, and Lottery Scams".

---

## 3. Verification evidence already collected (re-check before trusting)

| Check | Result | Where / how |
|---|---|---|
| 3D trait gate | 11/11 ok, `missing: []` | `almost-got-me/pipeline/check_cast3d.py` (last run 2026-12-23 for E06) |
| ffprobe | 1080×1920, 30 fps, h264 + AAC 48 kHz stereo (L1: 1920×1080) | ffprobe on `out/video_v2.mp4` (E05 66.13 s/1984 frames; E06 64.00 s/1920 frames) |
| Final MP4 loudness | E05 −14.9 LUFS / −1.5 dBFS; E06 −14.9 LUFS / −1.4 dBFS | `ffmpeg -af ebur128=peak=true`; master reports in `out/audio_report.json` |
| Silences ≥ 2.5 s at −45 dB | 0 (E05, E06; earlier episodes same gate) | `ffmpeg -af silencedetect=noise=-45dB:d=2.5` |
| Freezes ≥ 1 s at −60 dB | 0 (E05, E06) | `ffmpeg -vf freezedetect=n=-60dB:d=1` |
| Frame uniqueness (2 fps, 60×107 gray diff) | E05: min consec 1.41, min 6 s-apart 5.73; E06: min consec 2.59, min 6 s-apart 6.23, min 12 s-apart 18.31 | inline numpy over `ffmpeg fps=2,scale=60:107 -f rawvideo` |
| DOM audit (Playwright, every cue) | E05: 19 cues, max caption width 818.7 px, 0 overlaps (caption/footer/stamp/chapter), 0 stamp issues, 0 page errors. E06: 19 cues, max 827.6 px, 0 overlaps, 0 page errors. | inline Playwright script saved in `tmp/e05_audit.log`, `tmp/e06_audit.log` (tmp is gitignored) |
| Visual stills / final frames | Contact sheets and final-MP4 frames visually inspected in session; frames matched stills | `tmp/e05_stills/`, `tmp/e06_stills/`, `tmp/e05_vidframes/`, `tmp/e06_vidframes/` (gitignored) |
| Brightbean readback (list) | 28 posts open, all `scheduled`, 7 per account, each episode once per platform, no duplicates. Re-checked after the 23 Dec reschedule: E01 23 Dec, E02 24, E03 25, E04 26, L1 27, E05 28, E06 29 | `tmp/e05_verify.mjs` (gitignored, generic for all accounts), run 2026-12-23 before and after reschedule |
| Secrets scan of staged text files | 0 hits (`sk_…`, `eyJ…`, `xi-api-key`, `Bearer …`, `ELEVENLABS_API_KEY`) | inline regex over staged files before each commit |
| Git | `HEAD == origin/master == 67d9d70` at handoff; only untracked left in `almost-got-me/` is `.claude-flow/` | `git status`, `git rev-parse` |

Not verified (see §8): audio content by listening, raw official-source page text, live platform UI before scheduled time, platform-side media playback.

---

## 4. Publishing ledger — 28 posts (all `scheduled`)

Source of truth: `almost-got-me/operations/ledger.csv` (28 rows), `almost-got-me/operations/media.json`, `almost-got-me/operations/receipts/` (78 JSON files incl. create + readback + upload per episode). Scheduled times below are UTC from the ledger; Paris = UTC+1 in December.

### S1E01 — The Parcel That Wasn't (remake; replaced v1 posts in place; rescheduled to 2026-12-23; key prefix `agm-s1e01-parcel-…-2026-12-24` unchanged), media asset `07b8e4d3-7be1-4161-ba6d-649b69c59e81`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `03fee463-a763-4b42-8bf8-9f08138ee625` | 2026-12-23 14:00Z → 15:00 | covers/facebook.jpg; publishAs reel, aiGenerated |
| Instagram | `cb967d83-bd49-4379-9b74-8273013b2602` | 2026-12-23 17:00Z → 18:00 | covers/instagram.jpg; publishAs feed, aiGenerated |
| TikTok | `6a930d2f-3f5a-436f-bbb5-43cf9292a04f` | 2026-12-23 18:00Z → 19:00 | covers/tiktok.jpg; coverMs 59000 |
| YouTube | `56b6dd26-b7d5-4dea-9637-72376713bc2f` | 2026-12-23 21:00Z → 22:00 | covers/youtube.jpg; thumbnail asset `5d8026a7-63ca-46b3-9d28-8865f8ddf0fe`; madeForKids=false; synthetic media flagged |

### S1E02 — The Boss Who Wasn't (remake; replaced in place; rescheduled to 2026-12-24; key prefix `agm-s1e02-boss-…-2026-12-25` unchanged), media `42ba66bc-e4c3-43fe-be3d-e49ae0ba1ad5`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `1ec2e7fa-542f-49a3-8e70-4e7ba72851e2` | 2026-12-24 14:00Z → 15:00 | facebook.jpg; reel, aiGenerated |
| Instagram | `b3967357-b829-4130-8502-41756d9d17ab` | 2026-12-24 17:00Z → 18:00 | instagram.jpg; feed, aiGenerated |
| TikTok | `4b8243b0-b902-4d45-b606-cb629fae7e2e` | 2026-12-24 18:00Z → 19:00 | tiktok.jpg; coverMs 59000 |
| YouTube | `5d08830a-30dc-4b77-9fe7-648fa4194b88` | 2026-12-24 21:00Z → 22:00 | youtube.jpg; thumbnail `a03347f2-41fd-42ff-bf8a-4f13b452c7f9` |

### S1E03 — Grandma, It's Me (remake; replaced in place; rescheduled to 2026-12-25; key prefix `agm-s1e03-grandma-…-2026-12-26` unchanged), media `3214604d-c96e-4dcb-9b2d-6a9e2ad0a2a6`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `80d2faa4-6529-418f-99d5-de522add142c` | 2026-12-25 14:00Z → 15:00 | facebook.jpg; reel, aiGenerated |
| Instagram | `2a10ab81-4269-439e-8521-5e034e19e9b8` | 2026-12-25 17:00Z → 18:00 | instagram.jpg; feed, aiGenerated |
| TikTok | `d9a99d41-397e-4843-99b1-6c68f376528b` | 2026-12-25 18:00Z → 19:00 | tiktok.jpg; coverMs 59500 |
| YouTube | `9505f219-0b08-4700-87db-30fc8f06ca46` | 2026-12-25 21:00Z → 22:00 | youtube.jpg; thumbnail `822e6fb3-9f9f-4832-9e0e-545ff742fde4` |

### S1E04 — The Refund With Extra Zeros (rescheduled to 2026-12-26; key prefix `agm-s1e04-refund-…-2026-12-27` unchanged), media `d403bfbf-848b-45e7-9352-7c99324c965f`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `3361f66c-6add-41f5-aa41-d1aff9f28903` | 2026-12-26 14:00Z → 15:00 | facebook.jpg; reel, aiGenerated |
| Instagram | `6da3d010-073b-47ec-bac1-6989a871945f` | 2026-12-26 17:00Z → 18:00 | instagram.jpg; feed, aiGenerated |
| TikTok | `e462b135-0aa7-44b1-9892-6e5a34dc59bf` | 2026-12-26 18:00Z → 19:00 | tiktok.jpg; coverMs 38900 |
| YouTube | `16cd48a7-03f1-48fb-bd80-1af8bf57ea2f` | 2026-12-26 21:00Z → 22:00 | youtube.jpg; thumbnail `b83da1f1-adf1-49a8-80c6-8c092f2775b7` |

### L1 — The Holiday Trap Marathon (long, 16:9; prefix `agm-l1-holiday-…-2026-12-27`), media `f6423d7a-49f0-489f-ac9b-f4e22bbaea6a`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `c2272b15-3b61-415f-88cf-6d0d136bd065` | 2026-12-27 15:00Z → 16:00 | facebook.jpg; aiGenerated |
| Instagram | `a1d0b1c1-3e2d-469f-af64-ad3f923a5d7a` | 2026-12-27 15:00Z → 16:00 | instagram.jpg; aiGenerated |
| TikTok | `8d1825be-78f6-4cbf-a26e-83cd76d6ef3e` | 2026-12-27 15:00Z → 16:00 | tiktok.jpg; coverMs 235000 |
| YouTube | `d9e783f3-ae0d-4ac2-8def-87fd5eec98ce` | 2026-12-27 15:00Z → 16:00 | youtube.jpg; thumbnail `ee42a0ed-87af-4b5d-b5c9-634bb3d13785` |

### S1E05 — Your Computer Is Screaming (prefix `agm-s1e05-virus-…-2026-12-28`), media `4e868486-a8bc-46af-9ef9-d38a90e7da99`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `9e7c03ff-eff2-4467-ae26-9b937c6c3db4` | 2026-12-28 14:00Z → 15:00 | facebook.jpg; reel, aiGenerated |
| Instagram | `5fe20a29-34e3-4083-ab7d-27c4da994c4e` | 2026-12-28 17:00Z → 18:00 | instagram.jpg; feed, aiGenerated |
| TikTok | `082b6041-9b00-46dc-93db-04de4147974f` | 2026-12-28 18:00Z → 19:00 | tiktok.jpg; coverMs 59200 |
| YouTube | `66874231-1fac-4a18-9a42-2eead472c3a3` | 2026-12-28 21:00Z → 22:00 | youtube.jpg; thumbnail `82fc701c-7c92-4609-830e-255c760ab3e7` |

### S1E06 — The Prize You Never Entered (prefix `agm-s1e06-prize-…-2026-12-29`), media `7c339a4f-76dc-4096-9c61-fdbc4a261dc4`

| Platform | Post ID | Scheduled (UTC → Paris) | Cover / options |
|---|---|---|---|
| Facebook | `49545af7-3c49-4763-b0d7-5b586a6a9afc` | 2026-12-29 14:00Z → 15:00 | facebook.jpg; reel, aiGenerated |
| Instagram | `0806cddf-b384-4bd1-a59b-19a6d7647c53` | 2026-12-29 17:00Z → 18:00 | instagram.jpg; feed, aiGenerated |
| TikTok | `8d1530f2-cf55-43bb-87ed-7dc3f84af0bc` | 2026-12-29 18:00Z → 19:00 | tiktok.jpg; coverMs 58500 |
| YouTube | `3e4b259b-94c5-4167-b6f0-7d5a45e68097` | 2026-12-29 21:00Z → 22:00 | youtube.jpg; thumbnail `5719bf83-6173-4472-b146-e51a6ad8992e` |

All posts were created with `almost-got-me/pipeline/publish_episode.mjs <publication.json> --yes`, which uploads media, schedules per platform, reads each post back (`social_get_post`), writes `operations/receipts/<ep>-<platform>-{create,readback}.json`, appends to `ledger.csv` and `media.json`. S1E01–E03 were updated in place with `almost-got-me/pipeline/replace_episode.mjs` (get → cancel → update_draft with new media/caption/options → schedule → get; receipts `<ep>-<platform>-replace.json` + `<ep>-upload-video-v2.json`).

---

## 5. Code / pipeline changes made

All committed under `almost-got-me/`:

- `pipeline/publish_episode.mjs` — duration preflight for shorts widened from 65–80 s to 62–85 s; added `format: "long"` support (1920×1080, 240–300 s, YouTube short-duration check skipped, "animated long episode" alt text).
- `pipeline/replace_episode.mjs` — **new**: in-place replacement of already-scheduled posts (uploads v2 media under new media key, cancel → update_draft → schedule → get per platform; writes replace receipts; updates ledger row keeping post_id/idempotency_key; updates media.json). Preflight currently only accepts short 1080×1920 62–85 s.
- `pipeline/reschedule_episode.mjs` — **new (2026-12-23)**: date-only reschedule of already-scheduled posts in place (get → cancel → update draft with existing media/copy/options → schedule at new time → get readback; writes `*-reschedule.json` receipts; updates ledger date/scheduled_at/notes; keeps post IDs and idempotency keys). Requires the new `scheduledAt` to be ≥ 5 minutes in the future.
- `lib3d/cast3d.js` — walk cycle (`walk` param, lateral sway, shoes), Slick scale/head placement touched (committed earlier with the trait gate).
- `lib3d/trait_sheet.html`, `pipeline/check_cast3d.py`, `design/cast3d_sheet.jpg` — 3D cast trait gate (11 traits: Nora amber face, dark bun, two gold pins, teal glasses, teal coat, coral tote; Slick violet body, rubbery arms, coral bow tie, smile mask, red string).
- `episodes/<ep>/hf/stage.js` + `hf/index.html`, `covers.html`, `spec.json`, `timing.json`, `publication.json`, `audio/eleven_v2/*` for E01–E06, L1 as listed in §2.
- Repo-root `docs/almost-got-me/` source docs (instructions v2, voice guide, season scripts, speech shorts/long, voice.json) committed in `493b0f2`.
- Not part of Almost Got Me and **left uncommitted on purpose**: pre-existing unrelated modifications elsewhere in `kids-channel` (`docs/BRAND_BIBLE.md`, `docs/assets/*`, `episodes/airplanes/**`, `studio/`, `README.md`, `pipeline/studio_audio.py`, `pipeline/schedule_week1.mjs` — the last two modify a WonderSprouts scheduler/voice from 22 Dec), untracked root `operations/` (WonderSprouts audit files from 22 Dec), and `.claude-flow/` state directories. Do not attribute these to this work.

### Rebuild / re-render commands (from `kids-channel/almost-got-me`)

```
# voice (only if missing)
python pipeline/tts_eleven.py S1E05 --dry-run
powershell -NoProfile -Command '$env:ELEVENLABS_API_KEY=[Environment]::GetEnvironmentVariable("ELEVENLABS_API_KEY","User"); & "C:/Users/Y.CHEHBOUB/AppData/Local/Python/pythoncore-3.14-64/python.exe" "pipeline/tts_eleven.py" S1E05'
python pipeline/prepare_eleven_cache.py episodes/s1e05/spec.json episodes/s1e05/audio/eleven_v2 episodes/s1e05/out
python ../pipeline/studio_audio.py --spec episodes/s1e05/spec.json --work-dir episodes/s1e05/work --out-dir episodes/s1e05/out --skip-tts
# timing enrichment: inline python in session (ElevenLabs character alignment → timing.json + captions.srt + audio_report.json)
# render
/c/Users/Y.CHEHBOUB/AppData/Roaming/npm/hyperframes render . -c episodes/s1e05/hf/index.html -o episodes/s1e05/out/video_v2_hf.mp4 -f 30 -q high --workers 4
# mux
ffmpeg -y -loglevel error -i out/video_v2_hf.mp4 -i out/master.wav -map 0:v:0 -map 1:a:0 -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart out/video_v2.mp4
# trait gate
python pipeline/check_cast3d.py
# publish (dry run first, then live)
node pipeline/publish_episode.mjs episodes/s1e05/publication.json
node pipeline/publish_episode.mjs episodes/s1e05/publication.json --yes
```

Scratch scripts (gitignored, in `kids-channel/tmp/`): `e01_stills.py` … `e06_stills.py`, `l1_stills.py` (Playwright still capture, ports 8784–8791), `e05_verify.mjs` (lists open posts per Brightbean account; generic, works for all episodes), `l1_render.cmd`, plus logs `e0X_*.log`.

---

## 6. Official sources used (fact-check map)

| Ep | Claim(s) in speech | Official source (verified 2026-12-23) |
|---|---|---|
| S1E01 | Delivery texts claiming parcel stuck ask for small fee/link/card | FTC Consumer Advice: "Think that text message is from USPS? It could be a scam" — https://consumer.ftc.gov/consumer-alerts/2025/04/think-text-message-usps-it-could-be-scam ; "Selling stuff online? Here's how to avoid a scam" — https://consumer.ftc.gov/consumer-alerts/2022/07/selling-stuff-online-heres-how-avoid-scam |
| S1E02 | Boss gift-card request, urgent/secret, cards photographed | FTC: "No, that's not your boss asking you to buy gift cards" — https://consumer.ftc.gov/consumer-alerts/2026/01/no-thats-not-your-boss-asking-you-buy-gift-cards ; "Avoid gift card scams this Mother's Day" — https://consumer.ftc.gov/consumer-alerts/2025/05/avoid-gift-card-scams-mothers-day ; "Gift Card Scams" — https://consumer.ftc.gov/gift-card-scams |
| S1E03 | Grandparent/relative emergency call asking money | FTC: "“Grandpa, I need your help!” How to spot and avoid grandkid scams" — https://consumer.ftc.gov/consumer-alerts/2026/11/grandpa-i-need-your-help-how-spot-and-avoid-grandkid-scams ; "Scammers use AI to enhance their family emergency schemes" — https://consumer.ftc.gov/consumer-alerts/2023/03/scammers-use-ai-enhance-their-family-emergency-schemes ; "Scammers Use Fake Emergencies To Steal Your Money" — https://consumer.ftc.gov/articles/scammers-use-fake-emergencies-steal-your-money ; FBI Elder Fraud — https://www.fbi.gov/how-we-can-help-you/common-frauds-and-scams/elder-fraud |
| S1E04 | Fake cheque / overpayment refund | FTC: "How To Spot, Avoid, and Report Fake Check Scams" — https://consumer.ftc.gov/articles/how-spot-avoid-and-report-fake-check-scams ; "Selling stuff online? Here's how to avoid a scam" — https://consumer.ftc.gov/consumer-alerts/2022/07/selling-stuff-online-heres-how-avoid-scam |
| L1 | Delivery text, boss gift cards, fake cheque, prize scam | FTC: the S1E01 + S1E02 + S1E04 sources above, plus "Don't pay for a prize (scam)" — https://consumer.ftc.gov/consumer-alerts/2025/06/dont-pay-prize-scam |
| S1E05 | Fake security pop-ups ask to call a number; remote access, invented problems with prices, bank page request; real warnings don't ask to call; close/restart, never remote access | FTC Consumer Alert (Apr 2025): "Seemingly urgent security messages could lead to tech support scams" — https://consumer.ftc.gov/consumer-alerts/2025/04/seemingly-urgent-security-messages-could-lead-tech-support-scams ; Microsoft Support: "Protect yourself from tech support scams" — https://support.microsoft.com/en-us/office/protect-yourself-from-tech-support-scams |
| S1E06 | You must pay to get a prize = scam; real prizes are free; win a contest you never entered; don't reply, look up named company yourself | FTC Consumer Advice: "Fake Prize, Sweepstakes, and Lottery Scams" — https://consumer.ftc.gov/articles/fake-prize-sweepstakes-and-lottery-scams |

Also stored in each episode's `spec.json` (`research.sources` / `topic.keyFacts`).

---

## 7. Schedule start date (P1) — resolved

- **Before:** the earliest post was 2026-12-24 14:00 UTC (S1E01 Facebook, 15:00 Paris), so all profiles were empty on 23 Dec.
- **Owner decision (2026-12-23 ~12:55 UTC):** *"Start today"*.
- **Action taken (~12:55 UTC):** `pipeline/reschedule_episode.mjs` was run with `--yes` for `episodes/s1e01` … `episodes/s1e04` (get → cancel → update draft with the existing media/copy/options → schedule at new time → get readback). No media was re-uploaded; post IDs did not change. Receipts: `operations/receipts/<ep>-<platform>-reschedule.json` (16 files).
- **New calendar (Europe/Paris; FB 15:00, IG 18:00, TikTok 19:00, YouTube 22:00 unless noted):**
  - Wed 23 Dec — S1E01 (four posts; UTC 14:00 / 17:00 / 18:00 / 21:00)
  - Thu 24 Dec — S1E02
  - Fri 25 Dec — S1E03
  - Sat 26 Dec — S1E04
  - Sun 27 Dec — L1 long episode at 16:00 (all four; unchanged)
  - Mon 28 Dec — S1E05 (unchanged)
  - Tue 29 Dec — S1E06 (unchanged)
- Post-reschedule Brightbean list readback (23 Dec ~12:57 UTC): 28 open posts, all `scheduled`, 7 per account, no duplicates.
- Idempotency keys were intentionally left as originally generated (they embed the old dates, e.g. `…-2026-12-24`); ledger rows now carry the new `date` / `scheduled_at` plus note `rescheduled to <date> (was <old>); original idempotency key kept`.
- Platforms still receive each post at its scheduled minute; the public profiles will fill from 23 Dec 15:00 Paris onward. Auditors should check after each slot that the platform actually shows the post and that the ledger row can be marked `published`.

## 8. Known limitations / not verified

1. **Audio never auditioned.** All voice/audio checks are measurements (duration, LUFS, peak, silence, alignment match, caption sync). No human or model listened for pronunciation, tone, volume dips or artefacts.
2. **Official pages read via search summaries.** Direct fetches of `consumer.ftc.gov` / `support.microsoft.com` were blocked in this environment (WebFetch blocked by hook; curl 404s). Facts were confirmed from WebSearch results that quote the FTC articles (including the exact FTC article URLs above). Raw page text was not re-read. An auditor should open the URLs and confirm the claims, especially S1E06 "processing fee" wording and S1E05 "never ask you to call a number".
3. **Platform-side state unseen.** Verification used Brightbean API readback + list, not the public FB/IG/TikTok/YouTube UIs. Whether the platforms will accept and publish at the scheduled minute is only proven after 24 Dec 15:00 Paris (or after P1 is resolved).
4. **Renders not in git.** `out/` is gitignored; GitHub holds sources/specs/covers/audio lines, not MP4s. Local MP4s exist on this machine; Brightbean media assets (§4) are the durable copies.
5. **Loudness at low edge.** E05/E06 masters measure −14.9 LUFS (target −14 ± tolerance; `audio_report.json` `passed: true`). E01–E04/L1 are −13.7 to −14.2.
6. **Stale metadata fields in `out/audio_report.json`** for episodes synthesised with the ElevenLabs cache path: `voices` still lists the Kokoro defaults plus `narrator` = ElevenLabs voice id, and `tts.provider` still says `kokoro-onnx`. Only `timing_method`, `speech.cues` and the `caption_sync` detail were overwritten. Cosmetic/report-only, but an auditor should know.
7. **Legacy files in S1E01–S1E03.** The folders still contain v1 `episode.js` / `index.html` / `audio/eleven/*.mp3` from before the remake; they are not referenced by `hf/index.html` (v2) or by `publication.json` (which points at `out/video_v2.mp4`).
8. **S1E06 is the shortest recent short.** 64.0 s (62–85 range) with 48.4 s of speech; silent lead-in 1.2 s, gaps ~2.4 s, tail 2.4 s — all within rules but close to the lower bound.
9. **Unrelated repo noise left in place** (see §5 last bullet) and `.claude-flow/` (untracked). `git status` on `master` is **not** clean because of these pre-existing unrelated files; that is intentional, not missing work.

---

## 9. Audit checklist (what to do and what to verify)

Use this as the working list. "Evidence" column says where to look; do not trust this document alone.

### A. Repo & git
- [ ] `git log --oneline -8` shows the commits in §2 and `origin/master == HEAD`.
- [ ] `git show --stat <commit>` for each Almost Got Me commit: changes touch only `almost-got-me/**`, `docs/almost-got-me/**`, `lib3d/**`, `design/**`, `pipeline/check_cast3d.py` (plus nothing unrelated).
- [ ] No secrets anywhere: `git grep -nE "sk_|eyJ|xi-api-key|ELEVENLABS_API_KEY|Bearer " -- almost-got-me docs/almost-got-me lib3d` (tokens are only read at runtime from env / `~/.claude.json`, never printed).
- [ ] Confirm unrelated modified files (`docs/BRAND_BIBLE.md`, `episodes/airplanes/**`, `pipeline/studio_audio.py`, `pipeline/schedule_week1.mjs`, root `operations/`) are not authored by this work and were not committed.
- [ ] Check `.gitignore` explains why `out/`, `tmp/`, `*.mp4`, `*.wav` are absent.

### B. Scheduled/published posts (Brightbean)
- [ ] Query `social_list_posts` per account (status `draft,pending_approval,approved,queued,scheduled,publishing`) — expect 7 posts per account, all `scheduled` as in §4; `tmp/e05_verify.mjs` does this (needs `~/.claude.json` Brightbean config; never print its token).
- [ ] For each post `social_get_post`: verify status, scheduled time, caption/title match `publication.json`, media asset id matches §4, cover/thumbnail set (YouTube thumbnail asset, TikTok coverMs), options (aiGenerated flag, madeForKids false, synthetic media true), no duplicates.
- [ ] Confirm the S1E01–S1E03 post IDs are the same as the original scheduled posts and their media was swapped to the v2 assets (`operations/receipts/s1e01-*-replace.json` etc.).
- [x] **P1** resolved: E01–E04 rescheduled one day earlier (E01 live-from 23 Dec); verify new `scheduledAt`s, 16 `*-reschedule.json` receipts and updated ledger rows; confirm post IDs/media/copy unchanged.
- [ ] After each slot (first: 23 Dec 15:00 Paris): confirm the post actually published on the platform; update ledger status from `scheduled` to `published`.

### C. Rendered videos (local `out/video_v2.mp4` or Brightbean media)
- [ ] `ffprobe`: 1080×1920 (L1 1920×1080), 30 fps, AAC 48 kHz stereo, shorts 62–85 s, L1 240–300 s.
- [ ] Watch/listen each of the 7 videos end-to-end: voice clarity/pronunciation/pacing, lip sync, captions align with audio, no silent gap > 2.5 s, close-ups every 2–4 s, no repeated footage, props land on the right words, claims match §6, 9:16 framing (nothing important cropped), Slick/Nora consistent with the trait sheet.
- [ ] Re-run `python almost-got-me/pipeline/check_cast3d.py` → 11/11.
- [ ] Spot-check `audio_report.json` (`passed`, loudness) and `timing.json` (`timingMethod = elevenlabs-character-alignment`).
- [ ] Spot-check covers (`episodes/<ep>/covers/*.jpg`): no text overflow (E05/E06 checked via Playwright rects), readable at thumbnail size, correct episode title/ribbon.

### D. Content & fact-check
- [ ] Open every URL in §6 and confirm the claims in the voice-over (especially S1E05 "real security warnings don't ask you to call a number" and S1E06 "real prizes are free / never entered / look up the company yourself").
- [ ] Confirm no real brand is named as a villain (E05 phone number is fictional 0800 555 0199; E06 uses generic "CONGRATS" wording and "company.com" placeholder).
- [ ] Confirm captions/descriptions include the source credit + "Educational only. Not financial or investment advice. No real brand or person is depicted as a villain." and disclosures (`aiGenerated`, synthetic media).

### E. Pipeline code
- [ ] Review the diffs in `almost-got-me/pipeline/publish_episode.mjs`, `replace_episode.mjs`, `lib3d/cast3d.js`, `pipeline/check_cast3d.py` for correctness, idempotency, and no accidental key logging.
- [ ] Confirm re-running `publish_episode.mjs` on an already-scheduled episode is a no-op (ledger row exists → skips), so it cannot create duplicates.

### F. Open decisions / follow-ups
- [ ] **P1**: schedule start date (today 23 Dec vs 24 Dec) — owner decision + action.
- [ ] Optional: add the ElevenLabs provider metadata fix (§8.6) and optionally trim legacy v1 files from S1E01–S1E03 if the owner wants a cleaner tree.
- [ ] After each scheduled slot fires: verify the post is actually `published` on the platform, the video plays with audio, and the ledger row status is updated from `scheduled` to `published`.

---

## 10. Contact points in repo

- Instructions: `docs/almost-got-me/AGENT_INSTRUCTIONS.md`, `docs/almost-got-me/VOICE_GUIDE.md`
- Ops: `almost-got-me/operations/ledger.csv`, `media.json`, `receipts/`
- Per-episode spec/source facts: `almost-got-me/episodes/<ep>/spec.json`
- Episode prompts/copy: `almost-got-me/episodes/<ep>/publication.json`
- Render source: `almost-got-me/episodes/<ep>/hf/stage.js`, `hf/index.html`
- Covers source: `almost-got-me/episodes/<ep>/covers.html`
- Pipeline: `almost-got-me/pipeline/{tts_eleven.py,prepare_eleven_cache.py,publish_episode.mjs,replace_episode.mjs,check_cast3d.py}`
