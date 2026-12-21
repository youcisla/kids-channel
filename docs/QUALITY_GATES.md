# Tiny Encounters — Quality Gates

> Two kinds of verification are reported separately: **automated objective checks** (scripts, JSON evidence) and **human/independent judgment** (agent reviewer + required human listening/viewing). Passing automated checks is necessary but **not** equivalent to professional creative quality.

## 1. Gate matrix

| # | Gate | Automated? | Tool / evidence file | Pass criterion |
|---|---|---|---|---|
| G1 | Spec schema validity | Yes | `pipeline/studio_build.py` → `out/<prod>/qa/schema_validation.json` | jsonschema Draft202012, 0 errors |
| G2 | Dialogue/timing integrity | Yes | `out/<prod>/timing.json`, `audio_report.json` | every line inside its scene, no overlap, every say line synthesised |
| G3 | Audio loudness & peaks | Yes | `audio_report.json`, `qa/video_qa.json` | −14 LUFS ±1.5, true peak ≤ −1.0 dBTP, zero clipping |
| G4 | Voice intelligibility proxy | Yes (proxy) | `audio_report.json` | voice ≥ 6 dB above ducked music during speech; no unexpected >4 s silence; WPM sane |
| G5 | Caption synchronisation | Yes (structural) | `audio_report.json` | cues monotonic, inside lines, first word aligned ≤ 0.12 s; timing drives both audio placement and caption drawing |
| G6 | Visual text layout (both aspects) | Yes | engine `readcheck.mjs --aspect both` → `qa/readcheck.json` | no text outside frame, no >32 % text collisions, non-blank, motion present |
| G7 | Visual text layout (extended) | Yes (manual snapshots) | `tmp/*` snapshots + reviewer | spot checks across all scene types both aspects during build |
| G8 | Video container integrity | Yes | `pipeline/qa_video.py` → `qa/video_qa.json` | h264 yuv420p (TV/bt709), AAC stereo 48 kHz, duration within 0.25 s of timing |
| G9 | Flash / photosensitivity screen | Yes (heuristic) | `qa/video_qa.json` `flash_scan` | luminance reversals ≤ 3/min, max reversal delta < 0.18, area < 0.5 — not a certified Harding test |
| G10 | Contact sheets | Yes | `out/<prod>/preview/contact_sheet.jpg` | one mid-scene frame per scene, visually inspected |
| G11 | Educational factual accuracy | **Human/reviewer** | `claims.json` + `qa/educational_review.md` | every claim verified against cited NASA/Smithsonian sources; no listed misconception taught |
| G12 | Age appropriateness & tone | **Human/reviewer** | `qa/educational_review.md` | vocabulary, pacing, no scary/manipulative content |
| G13 | Originality & narrative coherence | **Human/reviewer** | `qa/qa_review.md` | original characters/story; no copied protected IP; story problem resolved |
| G14 | Character consistency | **Human** (sheet + frames) | `docs/assets/character_*.jpg` | proportions/expressions consistent across scenes |
| G15 | Animation quality / visual richness | **Human** | video + contact sheets | expressive motion, readable diagrams, no glitches |
| G16 | Audio perceptual quality (voice timbre, music taste, pronunciation) | **Human only** | `master.wav` | must be auditioned by a person before publication |
| G17 | Asset & voice licensing | Yes (registry) + reviewer | `spec.assets.provenance[]`, `MONETIZATION_AND_COMPLIANCE.md` | all assets MIT/OFL/Apache-2.0/original; Edge-TTS not used in v2 production |
| G18 | YouTube children's content principles | **Human/reviewer** | `qa/educational_review.md` | genuine educational value, age-appropriate, encouraging, not commercially manipulative |
| G19 | Audience designation | Yes (code gate) | `spec.audience.madeForKids=true`, `spec.publication.youtube.madeForKids=true`, `plan_distribution.py` | YouTube plan blocked if madeForKids ≠ true |
| G20 | Account isolation & publishing safety | Yes (code gate) | `studio/config/distribution_policy.json`, `brightbean.mjs` | only allowlisted kids accounts; financial accounts impossible; dry-run default; approval required; idempotency keys; no publish without `--yes` |
| G21 | Technical benchmark & cost | Yes | `reports/production_report.json` | wall time per stage, frames/sec, storage, $0 paid API |

## 2. Automated checks applied to the pilot (results recorded at build time)

Results live in the JSON files listed above. Summary at time of writing:
- **airplanes-short-lift**: audio passed (7/7 checks), readcheck passed both aspects, video QA passed (h264 yuv420p, AAC 48k stereo, −14.5 LUFS, peak −1.4 dBFS, flash screen passed), 32.27 s, 1080×1920.
- **airplanes-short-thrust**: audio passed, readcheck passed both aspects, video QA passed (−14.9 LUFS, peak −1.4 dBFS, flash screen passed), 39.52 s, 1080×1920.
- **airplanes-long**: see `episodes/airplanes/out/airplanes-long/qa/*.json` and `reports/production_report.json` (audio passed 7/7; readcheck both aspects; video QA; 5:22, 1920×1080).

## 3. Independent review protocol

- Implementation (code, scenes, audio) is reviewed by a **separate reviewer agent** that did not write the code, using the files, QA JSONs, contact sheets and script.
- Reviewer outputs: `episodes/airplanes/out/airplanes-long/qa/independent_review.md` (QA & completeness) and `qa/educational_review.md` (science accuracy & age-appropriateness against `research/claims.json`).
- Reviews are bounded (one pass, findings must cite evidence); disagreements are recorded, not silently overridden.
- **Never** claim perceptual audio quality has been verified unless a human listened to the files.

## 4. YouTube children's content quality checklist (self-assessment)

| Principle | Status | Evidence |
|---|---|---|
| Genuine educational value | Yes — one learning objective set per production, quiz + recap | `spec.topic`, `s11_recap`, research claims |
| Age-appropriate content | Yes — no violence, fear, peril, romance, or risky imitation | scripts, reviewer |
| Encourages curiosity & learning | Yes — questions, think pauses, Try-It experiments | beats `pause`, `try_it` scenes |
| Honest, accurate science | Yes — claims mapped to NASA/Smithsonian; misconceptions avoided | `claims.json`, reviewer |
| Not manipulative / no engagement bait | Yes — no "like or else", no cliffhanger spam; safe CTA "Ask a grown-up to follow" | outro |
| Calm visual safety | Yes — soft palette, no strobing (flash screen passed) | `video_qa.json` |
| Clear audio & captions | Automated + human listen required | `audio_report.json`, `captions.srt` |
| Correct audience designation | `madeForKids: true` enforced on YouTube plan | planner validation |

## 5. Known gaps in automated verification

- No automatic speech-to-text check that TTS pronunciation is correct (Kokoro may mispronounce rare words — none identified manually; human listen required).
- Word timing is estimated (character weights), not forced alignment; captions highlight per word within ~0.1–0.3 s accuracy.
- Flash screen is a 12 Hz heuristic, not a certified Harding/PSE test.
- No child-audience comprehension test (real children watching).
- Human review by an AI agent is not equivalent to an educator or child-development expert reviewing.
