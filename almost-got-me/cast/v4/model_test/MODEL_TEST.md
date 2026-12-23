# V4 model test — shot 4 (quiet acting) and shot 11 (the crash), 5 s each at 720p/768p (23 Dec 2026)

Run right after Gate A approval of Option B (cast/v4/v1). Two key frames were animated for 5 s by each of the
three video models through kie.ai. Nothing here is scheduled or published. **Owner picks the model.**

## Live kie.ai prices read before calling (rule 7)
- MiniMax H3 image-to-video (`minimax-h3/image-to-video`, 768P): 8 credits/s = **$0.04/s**; audio track always included. Page label: Commercial use.
- Wan 3.0 video (`wan/3-0-video`, 720P): 16 credits/s = **$0.08/s**; audio optional (default on). Page label: Commercial use.
- Kling 4.0 keyframe-to-video (`kling-4.0/keyframe-to-video`, 720p): 28.5 credits/s = **$0.1425/s**. Page label: Commercial use.
All three match the plan's figures. Shortest clip used: 5 s (H3 min 4 s; Wan 5 s; Kling min 3 s).

## What was generated (all success)
| Job | Model | State | Task ID | Settings | File |
|---|---|---|---|---|---|
| kf_shot04_h3 | `minimax-h3/image-to-video` | success | `7484316d7e6718952682c7297b3cb54d` | H3 768P 5s | `kf_shot04_h3.mp4` |
| kf_shot04_wan | `wan/3-0-video` | success | `21d9d937969dee3a328773b70b7915b9` | Wan 3.0 720P 5s | `kf_shot04_wan.mp4` |
| kf_shot04_kling | `kling-4.0/keyframe-to-video` | success | `6005c32a77a5064c5626e78f6ce84941` | Kling 4.0 keyframe-to-video 720p 5s | `kf_shot04_kling.mp4` |
| kf_shot11_h3 | `minimax-h3/image-to-video` | success | `0a7eea34adfa22babb7eccde55d55290` | H3 768P 5s | `kf_shot11_h3.mp4` |
| kf_shot11_wan | `wan/3-0-video` | success | `bd5132c23caa7721ba209724c9dc88b0` | Wan 3.0 720P 5s | `kf_shot11_wan.mp4` |
| kf_shot11_kling | `kling-4.0/keyframe-to-video` | success | `83044488a6b557882d3c4419b16f42b2` | Kling 4.0 keyframe-to-video 720p 5s | `kf_shot11_kling.mp4` |

- Key frames (9:16, 2K, Nano Banana 3 from the locked sheets): `../v1/keyframes/kf_shot04.jpg`, `../v1/keyframes/kf_shot11.jpg`.
- Outputs: 9:16, 5.0 s — H3 768x1344 24 fps; Wan 720x1280 30 fps; Kling 720x1280 24 fps; each has an audio track (no speech prompts were used; mute or replace in the edit).
- Side-by-side comparison (left = H3 768P, middle = Wan 3.0 720P, right = Kling 4.0 720p), local MP4s (git ignores MP4):
  - `side_by_side_shot04.mp4` — `almost-got-me/cast/v4/model_test/side_by_side_shot04.mp4`
  - `side_by_side_shot11.mp4` — `almost-got-me/cast/v4/model_test/side_by_side_shot11.mp4`
- Frame sheets committed in git: `frames/sheet_kf_shot04.jpg`, `frames/sheet_kf_shot11.jpg` (t = 0.1 s, 2.5 s, 4.8 s).
- Individual clips: `kf_shot04_{h3,wan,kling}.mp4`, `kf_shot11_{h3,wan,kling}.mp4` (local, git-ignored).

## Prompt used (both shots, same for all three models)
- Shot 4: "The adult woman in the teal coat and yellow scarf stands at the shop counter, she presses her hand gently to her heart and clutches her phone to her chest; her eyes glisten with emotion, she gives a soft touched smile and a small sigh, breathing softly with a slight head tilt; the warm lamp light flickers gently and rain streaks on the window behind shimmer slowly. Fixed camera with a subtle slow push-in. Hand-painted 2D cartoon animation, gentle quiet acting. No text, no captions, no speech."
- Shot 11: "The tall violet trickster in the oversized suit staggers backward, his huge coral tie snagged on the wire gift-card rack behind him; the rack tilts further and further as he windmills his arms, then it tips over and hundreds of blank coloured gift cards pour out and scatter over him until they pile up and bury him. Fixed camera with a slight shake on the crash, snappy cartoon timing, clear anticipation before the fall, hand-painted 2D cartoon animation. No text, no captions, no speech." (Kling prompt prefixed "Starting from @first_frame: ".)

## What the frames show (producer's notes; owner decides)
- Shot 4: all three keep Nora on-model (glasses, coat, scarf, bun). H3 changes expression the most (warm smile at 2.5 s); Wan and Kling stay closer to the start frame with gentler motion.
- Shot 11: all three deliver anticipation, the tipping rack and the burying card pile. H3 keeps Slick's painted smile mask; Wan and Kling let the mask change expression (open/scared face at 2.5 s) and Kling briefly reshapes the mask — a checklist risk (mask must never move).

## Cost (logged in `../../../operations/costs.csv`)
- 6 videos: 2 x (H3 40 cr + Wan 80 cr + Kling 142.5 cr) = **525 credits ($2.625)**.
- kie.ai credit balance: 698.5 -> **173.5** (above the owner's 100-credit floor; no further paid call made after this).

## Status
Stopped for the owner's model choice (default if no clear winner: H3). Publishing remains frozen.
