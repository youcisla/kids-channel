# Image-to-video models on kie.ai, fal.ai and Higgsfield — value ranking (23 Dec 2026)

Question: which video model is the best cheapest one for Almost Got Me V4 shots (animate one approved key frame
into a 5-second 9:16 cartoon shot at 720p or higher)?

Method: catalogues read from the live pages on 23 Dec 2026 — kie.ai/pricing (166 rows; 50 per-second models),
fal.ai/pricing (video model table; page has a "Show more" expansion so it may list more), higgsfield.ai/pricing.md
(agent-facing markdown, "Last updated: 2026-12-23") plus Higgsfield's help pages. 74 image-to-video candidates were
scored with Jev (`~/ .claude/jev-presets/video-model-value.json`, model `~typesafe/jev-latest`), question "value" on an
ordered 0-4 scale + an eligibility check. Values below come from `model_value_jev.jsonl` (cost $0.0010).

## The score scale (ordered, lowest first)
0. Not a single-shot image/keyframe-to-video generator (text-only, avatar/lip-sync, upscaler, audio or editing tool).
1. Image-to-video capable, but lowest published price ≥ $0.10/s, OR no per-second price published (subscription credits only).
2. Image-to-video capable at 720p+ with lowest published price $0.05–$0.0999/s.
3. Image-to-video capable at 720p+ with lowest published price $0.03–$0.0499/s.
4. Image-to-video capable at 720p+ with lowest published price below $0.03/s.

Counts by rounded level: level 4 = 2, level 3 = 11, level 2 = 28, level 1 = 32, level 0 = 1.
Items with confidence ≥ 0.6 (the "sure" line): 59 of 74.

## Headline
- **Best proven cheapest: MiniMax H3 image-to-video at 768P — 8 credits/s = $0.04/s** (also sold on fal.ai as H3 Max Turbo Image to Video at $0.04/s, 768p). It is the one we tested end-to-end: 5 s 768P clip cost 40 credits (~$0.20), kept the painted smile mask and character design on shot 11, and includes audio. Level 3 on the scale.
- Jev's top two are the kie.ai **PixVerse V6** entries (score 3.98, eligible 0.97) because kie.ai advertises them "from $0.02/s" ($0.024/s max). Caution: that is an entry-tier price (resolution of that tier not stated); fal.ai lists PixVerse V6 Image To Video at $0.045/s at 720p, so at a true 720p it is level 3, not 4. PixVerse V6 has not been tested by us.
- Very cheap models with unclear image-to-video support (not confirmed by Jev: eligible ≈ 0.02–0.03): bytedance seedance-v1-lite ($0.01/s), seedance-2-mini and grok-imagine ($0.012/s), seedance-v1-pro ($0.014/s), gemini-omni-flash ($0.02/s). Their "from" prices are entry tiers and the catalogue does not state whether their i2v modes cost the same at 720p+.
- On fal.ai the cheapest true 720p/768p image-to-video row is H3 Max Turbo Image to Video at $0.04/s; fal's own Wan 3.0 i2v is $0.20/s at 1080p and Kling v3 starts at $0.13/s — 3-5× dearer than the same models on kie.ai.
- Higgsfield publishes no per-model per-second price, only credit plans: Starter $19/270 credits ($0.070/credit), Plus annual $30/1,200 ($0.025/credit), Ultra 9000 annual $119/9,000 ($0.0132/credit). Every Higgsfield entry therefore scores level 1 and cannot be verified as cheapest without the in-app credit cost per generation.

## Full ranked table (Jev order: score desc, then eligibility, then price)
| Rank | Model | Provider | $/s (lowest tier) | Price basis | Eligible (Jev) | Jev score /4 | Conf | Level |
|---|---|---|---|---|---|---|---|---|
| 1 | pixverse-v6 | kie.ai | 0.02 | from $0.02/s | 0.97 | 3.98 | 0.99 | 4 |
| 2 | pixverse-v6-max | kie.ai | 0.024 | from $0.024/s | 0.97 | 3.98 | 0.99 | 4 |
| 3 | grok-imagine | kie.ai | 0.012 | from $0.012/s | 0.03 | 3.11 | 0.25 | 3 |
| 4 | H3 Max Turbo Image to Video | fal.ai | 0.04 | $0.04/s (example 5 s 768p = $0.20) | 0.99 | 3.00 | 1.00 | 3 |
| 5 | PixVerse V6 Image To Video | fal.ai | 0.045 | $0.045/s (example 5 s 720p = $0.23) | 0.99 | 3.00 | 1.00 | 3 |
| 6 | MiniMax H3 image-to-video | kie.ai | 0.04 | 768P: 8 credits/s = $0.04; 2K: 13 credits/s = $0.065 | 0.99 | 2.99 | 0.99 | 3 |
| 7 | Wan 2.2 A14B Turbo API image to Video | kie.ai | 0.04 | from $0.04/s | 0.99 | 2.98 | 0.99 | 3 |
| 8 | wan 2.2 Animate | kie.ai | 0.03 | from $0.03/s | 0.86 | 2.82 | 0.85 | 3 |
| 9 | google/gemini-omni-flash-1-2 | kie.ai | 0.02 | from $0.02/s | 0.02 | 2.75 | 0.00 | 3 |
| 10 | google/gemini-omni-flash-1-1 | kie.ai | 0.02 | from $0.02/s | 0.02 | 2.71 | 0.00 | 3 |
| 11 | pixverse-v7 | kie.ai | 0.036 | from $0.036/s | 0.02 | 2.59 | 0.65 | 3 |
| 12 | HappyWan Prime | kie.ai | 0.0408 | from $0.0408/s | 0.02 | 2.55 | 0.62 | 3 |
| 13 | Vidu Q4 | kie.ai | 0.036 | from $0.036/s | 0.02 | 2.52 | 0.58 | 3 |
| 14 | volcengine | kie.ai | 0.04 | from $0.04/s | 0.02 | 2.40 | 0.49 | 2 |
| 15 | bytedance/seedance-2 fast | kie.ai | 0.034 | from $0.034/s (entry tier resolution not stated) | 0.02 | 2.38 | 0.49 | 2 |
| 16 | grok-imagine-video-1-5-preview | kie.ai | 0.012 | from $0.012/s | 0.02 | 2.36 | 0.00 | 2 |
| 17 | Kling 4.0 | kie.ai | 0.0425 | pricing page from $0.0425/s; model page keyframe-to-video 720p: 28.5 cr/s = $0.1425 | 0.98 | 2.26 | 0.38 | 2 |
| 18 | Wan 3.0 video | kie.ai | 0.04 | 480P: $0.04; 720P: $0.08; 1080P: $0.16 | 0.99 | 2.18 | 0.82 | 2 |
| 19 | Muse Video 2.0 | kie.ai | 0.03 | from $0.03/s | 0.02 | 2.17 | 0.29 | 2 |
| 20 | Grok Imagine Video (image-to-video) | fal.ai | 0.07 | $0.07/s (example 6 s 720p = $0.42) | 0.99 | 2.00 | 1.00 | 2 |
| 21 | Kling O3 Image to Video [Standard] | fal.ai | 0.084 | $0.084/s (no audio) | 0.99 | 1.99 | 0.99 | 2 |
| 22 | wan3.0 video prime | kie.ai | 0.0612 | from $0.0612/s (lowest tier) | 0.89 | 1.99 | 0.99 | 2 |
| 23 | H3 Max Image to Video | fal.ai | 0.08 | $0.08/s (example 5 s 768p = $0.40) | 0.98 | 1.98 | 0.98 | 2 |
| 24 | bytedance/seedance-v1-pro | kie.ai | 0.014 | from $0.014/s (entry tier; resolution not stated) | 0.02 | 1.96 | 0.00 | 2 |
| 25 | Kling O3 Reference to Video [Standard] | fal.ai | 0.084 | $0.084/s (no audio) | 0.97 | 1.94 | 0.94 | 2 |
| 26 | Grok Imagine Reference to Video | fal.ai | 0.05 | $0.05/s (example 8 s 480p = $0.40) | 0.97 | 1.88 | 0.90 | 2 |
| 27 | gemini-omni-video | kie.ai | 0.045 | from $0.045/s | 0.02 | 1.86 | 0.05 | 2 |
| 28 | kling 4.0 flash | kie.ai | 0.0565 | from $0.0565/s | 0.02 | 1.83 | 0.86 | 2 |
| 29 | kling 2.6 motion control | kie.ai | 0.063 | from $0.063/s | 0.14 | 1.81 | 0.84 | 2 |
| 30 | kling 3.0 omni | kie.ai | 0.0755 | from $0.0755/s | 0.03 | 1.80 | 0.83 | 2 |
| 31 | bytedance/seedance-2-mini | kie.ai | 0.012 | from $0.012/s (entry tier; resolution not stated) | 0.02 | 1.79 | 0.00 | 2 |
| 32 | Kling Video | fal.ai | 0.07 | $0.07/s | 0.02 | 1.77 | 0.81 | 2 |
| 33 | kling 4.5 preview | kie.ai | 0.059 | from $0.059/s | 0.02 | 1.73 | 0.78 | 2 |
| 34 | bytedance/seedance-2-5-flash | kie.ai | 0.0575 | from $0.0575/s | 0.02 | 1.72 | 0.76 | 2 |
| 35 | LTX 2.5 Fast | kie.ai | 0.054 | from $0.054/s | 0.03 | 1.69 | 0.74 | 2 |
| 36 | LTX 2.5 Pro | kie.ai | 0.072 | from $0.072/s | 0.02 | 1.69 | 0.73 | 2 |
| 37 | Kling 3.0 | kie.ai | 0.0755 | from $0.0755/s | 0.02 | 1.68 | 0.73 | 2 |
| 38 | bytedance/seedance-2-5 | kie.ai | 0.085 | from $0.085/s | 0.02 | 1.67 | 0.72 | 2 |
| 39 | bytedance/seedance-v1-lite | kie.ai | 0.01 | from $0.01/s (entry tier; resolution not stated) | 0.02 | 1.59 | 0.00 | 2 |
| 40 | bytedance/seedance-2-6-flash | kie.ai | 0.0825 | from $0.0825/s | 0.02 | 1.58 | 0.65 | 2 |
| 41 | bytedance/seedance-2 | kie.ai | 0.057 | from $0.057/s (entry tier resolution not stated) | 0.02 | 1.56 | 0.63 | 2 |
| 42 | HappyWan | kie.ai | 0.05 | from $0.05/s | 0.02 | 1.34 | 0.44 | 1 |
| 43 | wan 2.7 video | kie.ai | 0.08 | from $0.08/s (lowest tier) | 0.02 | 1.24 | 0.36 | 1 |
| 44 | Kling O3 Image to Video [Pro] | fal.ai | 0.11 | $0.11/s (no audio) | 0.99 | 1.00 | 1.00 | 1 |
| 45 | Kling Video v3 Image to Video [Standard] | fal.ai | 0.13 | $0.13/s (with audio) | 0.99 | 1.00 | 1.00 | 1 |
| 46 | Kling Video v2.6 Image to Video | fal.ai | 0.14 | $0.14/s (with audio) | 0.99 | 1.00 | 1.00 | 1 |
| 47 | Seedance 2.0 Mini Image to Video | fal.ai | 0.15 | $0.15/s (example 5 s 720p = $0.76) | 0.99 | 1.00 | 1.00 | 1 |
| 48 | Veo 3.1 Fast Image to Video | fal.ai | 0.15 | $0.15/s (example 8 s 720p audio = $1.20) | 0.99 | 1.00 | 1.00 | 1 |
| 49 | Kling Video v3 Image to Video [Pro] | fal.ai | 0.17 | $0.17/s (with audio) | 0.99 | 1.00 | 1.00 | 1 |
| 50 | FLUX 3 Max Image to Video | fal.ai | 0.17 | $0.17/s (5 s 720p = $0.85) | 0.99 | 1.00 | 1.00 | 1 |
| 51 | Wan 3.0 image-to-video | fal.ai | 0.20 | $0.20/s (example 5 s 1080p = $1.00) | 0.99 | 1.00 | 1.00 | 1 |
| 52 | Seedance 2.5 Image to Video | fal.ai | 0.47 | $0.47/s (example 5 s 720p = $2.33) | 0.99 | 1.00 | 1.00 | 1 |
| 53 | Seedance 2.0 Fast Image to Video | fal.ai | 0.24 | $0.24/s (example 5 s 720p = $1.22) | 0.98 | 1.00 | 1.00 | 1 |
| 54 | Soul Cinema | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.09 | 0.99 | 0.98 | 1 |
| 55 | Veo 3.1 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.06 | 0.99 | 0.98 | 1 |
| 56 | Kling O3 Reference to Video [Pro] | fal.ai | 0.11 | $0.11/s (no audio) | 0.98 | 0.98 | 0.98 | 1 |
| 57 | kling 3.0 motion control | kie.ai | 0.1135 | from $0.1135/s | 0.15 | 0.98 | 0.98 | 1 |
| 58 | Kling 4.5 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.07 | 0.98 | 0.98 | 1 |
| 59 | DoP (Higgsfield) | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.07 | 0.98 | 0.98 | 1 |
| 60 | Higgsfield Genjutsu | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.07 | 0.98 | 0.98 | 1 |
| 61 | Seedance 2.0 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.06 | 0.98 | 0.98 | 1 |
| 62 | Sora 2 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.06 | 0.98 | 0.98 | 1 |
| 63 | Muse 2 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.06 | 0.98 | 0.98 | 1 |
| 64 | Seedance 2.6 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.05 | 0.98 | 0.98 | 1 |
| 65 | Wan 2.6 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.05 | 0.98 | 0.98 | 1 |
| 66 | Kling 3.0 | higgsfield.ai | not published | credit plans: Starter $19/270 cr ($0.070/cr); Plus annual $30/1200 ($0.025/cr); Ultra 9000 | 0.04 | 0.98 | 0.98 | 1 |
| 67 | Wan 3.0 reference-to-video | fal.ai | 0.20 | $0.20/s (5 s 1080p = $1.00) | 0.98 | 0.95 | 0.95 | 1 |
| 68 | kling 3.0 turbo | kie.ai | 0.101 | from $0.101/s | 0.02 | 0.95 | 0.95 | 1 |
| 69 | Veo 3.1 Fast First/Last Frame to Video | fal.ai | 0.15 | $0.15/s (8 s 720p audio = $1.20) | 0.98 | 0.92 | 0.93 | 1 |
| 70 | HappyHorse-1.1 | kie.ai | 0.1125 | from $0.1125/s | 0.02 | 0.87 | 0.88 | 1 |
| 71 | HappyHorse-1.0 | kie.ai | 0.14 | from $0.14/s | 0.02 | 0.83 | 0.85 | 1 |
| 72 | bytedance/seedance-2-6 | kie.ai | 0.2025 | from $0.2025/s | 0.02 | 0.81 | 0.84 | 1 |
| 73 | Wan 3.0 Prime | fal.ai | 0.28 | $0.28/s (5 s 1080p = $1.40) | 0.02 | 0.65 | 0.70 | 1 |
| 74 | PixVerse V6 Extend | fal.ai | 0.045 | $0.045/s (5 s 720p = $0.23) | 0.02 | 0.04 | 0.98 | 0 |

## Caveats
- "from $X/s" prices are the lowest advertised tier; at 720p or 1080p the same model often costs 2-4× more (e.g. Wan 3.0: $0.04 at 480P, $0.08 at 720P, $0.16 at 1080P; Kling 4.0 pricing-page "from $0.0425/s" vs keyframe-to-video 720p $0.1425/s on its model page).
- Jev confidence below 0.6 flags items where the catalogue text did not clearly state image-to-video support; treat those as unverified rather than recommended.
- fal.ai/pricing shows a "Show more" control; its table may include further models beyond the 23 video rows read here.
- Pricing changes; re-read the live pages before spending. Higgsfield per-model credit costs were not public on pricing.md.
- Sources: kie.ai/pricing and docs.kie.ai model pages (mini-banana, minimax-h3, wan/3-0-video, kling-4-0); fal.ai/pricing; higgsfield.ai/pricing.md + llms.txt.
