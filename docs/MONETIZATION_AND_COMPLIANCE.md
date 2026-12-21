# Tiny Encounters — Monetization & Compliance

## 1. Made-for-kids reality (YouTube / COPPA)

- Content aimed at children must be designated **made for kids** on YouTube. Tiny Encounters sets `audience.madeForKids: true` and `publication.youtube.madeForKids: true` in every spec; the v2 planner/CLI **blocks** YouTube publication if `madeForKids` is not explicitly `true`.
- Consequences (YouTube Help, 2026): no personalised ads (contextual ads only), no end screens, no info cards, no comments, no notification bell, no memberships/Super Chat/merch shelf, restricted mini-player autoplay on some surfaces.
- Do **not** mislabel kids content to chase higher RPM — COPPA enforcement is the FTC's domain and platform penalties include channel termination.
- Brightbean MCP verification (read-only `tools/list` saved in `studio/config/brightbean_tool_schemas.json`): `social_create_draft` → `perAccount.<id>.options.youtube` explicitly includes **`madeForKids: boolean`**, plus `privacyStatus`, `containsSyntheticMedia`, `tags`, `categoryId`, `thumbnail`. **Explicit designation is supported.** (Tool schema verified; live publish not exercised.)
- `containsSyntheticMedia`: our videos are fully animated vector cartoons with synthetic voices (no realistic synthetic depiction of real people/events); plan sets `false`; a human may switch to `true` if they prefer maximum disclosure — YouTube's altered/synthetic content policy targets realistic content.

## 2. Revenue reality (all revenue figures are studies/estimates, not platform disclosures)

| Source | Metric | Value |
|---|---|---|
| AIR Media-Tech 2026-10-01 (300 channels; **<10 kids channels — directional**) | Kids & Teens median long-form RPM | **$0.33 / 1,000 views** (P25–P75 $0.16–$0.88) |
| AIR Media-Tech | All-niche median / Education & Science | $2.30 / $10.22 per 1,000 views |
| InfluencerMetric calculator 2026-12-14 (ESTIMATE) | US kids/family RPM band | $0.60–$2.20 |
| Prior session Shorts analysis | Shorts RPM for large Kids channels | ~$0.02–$0.20 per 1,000 views |

Modelling (illustrative, not a promise): 100,000 long-form views ≈ **$33–$220** ad revenue; Shorts add little. Therefore:
- treat this channel as **low-cost brand/IP building** (near-zero production cost) with revenue optionality from licensing, spin-off products, parent-facing partnerships, or long compilations/streams;
- never trade educational accuracy or child safety for speculative revenue.

## 3. Voice provider assessment & commercial-use rights

| Option | Quality | Licence / rights | Cost | Decision |
|---|---|---|---|---|
| **Edge-TTS (current v1 prototype)** | Good neural voices | PyPI `edge-tts` is an **unofficial** client of Microsoft Edge's online "Read aloud" TTS service; the package and Microsoft grant **no commercial-use licence** for standalone/monetised synthesis (Edge terms restrict use to the browser feature; service can change/rate-limit without notice). | free / ToS-risky | **Not approved for monetised production.** Kept only for the v1 prototype fixture; v2 does not call Edge-TTS. |
| **Kokoro-82M via kokoro-onnx** | Good–excellent for short dialogue; 54 voices; style-controlled by voice embedding; fast on CPU (~3–5 s per line) | Model: **Apache-2.0** (verified on HuggingFace `hexgrad/Kokoro-82M`, 13.8 M downloads, 2026-12-21). `kokoro-onnx` runtime: MIT-style open source (0.4.7 installed). Voices ship with the model repo under the same Apache-2.0 release. | **$0**, local | **Adopted for v2.** |
| ElevenLabs / OpenAI TTS / Azure TTS | Higher human-likeness | Commercial terms require paid plan; API key & per-character cost | paid | Not used (no approved purchases). Revisit only if human review finds Kokoro voices unsuitable. |
| Piper / local open TTS | Decent | MIT model; voices have per-voice licences (CC-BY etc.) | $0 | Not needed — Kokoro already installed and Apache-2.0. |

**Human verification still required:** perceptual voice quality/pronunciation was not auditioned by a human in this session; automated checks cover timing/loudness only.

## 4. Asset & licence registry (pilot)

| Asset | Source | Licence | Commercial use |
|---|---|---|---|
| Engine runtime, readcheck, Foley synth | doorlessai/explainer-video | MIT | Yes |
| Fredoka font | Google Fonts | SIL OFL 1.1 | Yes |
| Kokoro-82M voices | hexgrad/Kokoro-82M via kokoro-onnx | Apache-2.0 | Yes |
| Music, ambience, sound design | Original procedural synthesis (`studio_music.py`, `kids_music.py`) | Original — Tiny Encounters | Yes |
| Characters, environments, props, diagrams, thumbnails | Original Canvas 2D code (`studio/lib`, `thumb.html`) | Original — Tiny Encounters | Yes |
| Research facts | NASA Glenn Beginner's Guide to Aeronautics, Smithsonian How Things Fly, Britannica, Babinsky 2003 — cited, paraphrased only | Facts not copyrightable; no text copied into video | Yes |

Machine-readable registry is in each spec's `assets.provenance[]`.

## 5. Brightbean MCP distribution — verified capabilities & constraints

Schemas inspected 2026-12-21 via read-only `tools/list` (38 tools). Relevant facts:

| Platform | Verified MCP fields | Constraints & required handling |
|---|---|---|
| **YouTube (Shorts & long-form)** | `perAccount[id].title`, `options.youtube{privacyStatus: public/unlisted/private, madeForKids, containsSyntheticMedia, tags[], categoryId, thumbnail{assetId|coverFrame}}`; channel capability: title ≤ 100, mediaRequired=video, charLimit 5000; categories read via `social_list_youtube_categories` (account region FR; `27` = Éducation) | Shorts vs long-form is decided by aspect/duration by YouTube, not a Brightbean flag (9:16 ≤ 60 s → Shorts; 16:9 → regular). `madeForKids: true` enforced by our planner/CLI. |
| **TikTok** | `options.tiktok{privacyLevel: PUBLIC_TO_EVERYONE / MUTUAL_FOLLOW_FRIENDS / FOLLOWER_OF_CREATOR / SELF_ONLY, allowComment, allowDuet, allowStitch, disclose, brandOrganic, brandContent, aiGenerated, coverMs, autoAddMusic}` | Tool description: **must call `social_get_tiktok_creator_info` before each post** and use one of the privacy levels it returns; longest allowed video duration is returned there (client must check; not in draft schema). `autoAddMusic: false` (we supply original audio). Audience eligibility for kids content on TikTok must be confirmed in-app. Accounts: `baby🐥` (likely kids) and `JC SHOP` (shop — not allowlisted). |
| **Instagram** | `options.instagram{publishAs: feed|story, publishAsFrom, aiGenerated}` | **No explicit "reel" enum** — a 9:16 `feed` video is normally published as a Reel by Instagram, but this must be verified before enabling IG distribution automatically. Account candidate: `cute.baby_family`. |
| **Facebook** | `options.facebook{publishAs: video|reel|story, aiGenerated}` | `reel` supported explicitly. Pages: Jarche / Mixelc — which one is the children's page must be confirmed by the owner before allowlisting. |

Other verified MCP capabilities used by the v2 design: `social_request_media_upload` + `social_sign_upload_parts` + `social_finalize_media_upload` (presigned multipart for >20 MB; our long-form video will use this path), `social_upload_media` (small base64 uploads; `brightbean.mjs` uses this inline path only when the file is **≤ 14 MB**, leaving headroom under the MCP's 20 MB limit, and the presigned multipart path above 14 MB), `social_schedule_post{mode: at|queue|prioritise, at ISO-8601 with offset, timezone}`, `social_list_posts` (supports `updatedSince` + `status` filters, pagination cursor), `social_get_post`, `social_cancel_post`, `social_get_analytics{postId|platformPostId|accountId, windowDays:30}`.

**Not verified live (by instruction):** upload, draft creation, scheduling, publishing. The presigned multipart upload path and scheduling are implemented from the published schema but untested against the live API. Nothing has been uploaded, drafted, scheduled or published.

## 6. Account isolation & publishing safety (implemented)

- `studio/config/distribution_policy.json`: **allowlist** of children's-brand accounts (currently only YouTube @Tiny Encounters `f6fc4ff0-4936-48a6-987a-6bac32af2682`); all other accounts disabled until the owner confirms them. Explicit **blocklist/markers** (`"financial"`, other brand names) that the CLI refuses to post to. The financial-content pipeline is a separate project and is never referenced or touched by `kids-channel`.
- `brightbean.mjs` v2 guards: refuses `--yes` write commands unless every target account is allowlisted, `format` and aspect match the platform rule, and for YouTube `madeForKids === true`; idempotency keys on all writes; exponential retry for upload steps; `reconcile` compares local plan IDs with `social_list_posts` to detect duplicates/failures; default is dry-run.
- `plan_distribution.py`: produces `out/distribution_plan.dryrun.json` per production with exact payload previews, schedule hypotheses, preflight steps (e.g. TikTok creator info), compliance validation against the saved MCP schemas, and `approvalRequired: true`. Exit code non-zero if any compliance rule fails.
- Approval gate: no scheduled task has been created; no background posting exists.

## 7. Costs & unit economics

- Paid API spend this pilot: **$0.00** (Kokoro local, procedural music/SFX, Canvas art, local render).
- Storage (measured, final rebuild): shorts ≈ 75–79 MB output dir each (video 9.9–11.8 MB + stems + TTS cache) and 0.37 MB work dir; long-form 738 MB output dir (video 92.2 MB + stems + cache) and 0.69 MB work dir. See `reports/production_report.json` `storage_mb`.
- Production time: measured per stage in `out/<prod>/reports/production_report.json`; rendering dominates machine time; human review time is the main real cost.
- Formulas implemented in `pipeline/feedback_report.py`: revenue per finished video = revenue / videos; revenue per production hour = revenue / (pipeline hours + human hours); production cost per minute = cost / finished minutes.

## 8. Remaining compliance limitations

- Human listening/viewing required before publication (audio quality, charm, child comprehension).
- Kokoro voice licences: model release is Apache-2.0; check HuggingFace voice cards again if you later swap in community voices.
- TikTok/Instagram/Facebook children's-audience settings are managed inside each platform's app; Brightbean's schema does not expose a "kids audience" switch for those platforms — confirm on-platform before posting.
- YouTube "made for kids" via Brightbean is supported in schema but not yet exercised live.
- Platform policies (AI disclosure, kids quality principles, duration limits) change frequently — re-verify quarterly.
