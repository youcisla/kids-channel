# Almost Got Me: V4 production plan (for the Claude Code / DeepSeek agent)

Save as `docs/almost-got-me/UPGRADE_PLAN_V4.md`. It replaces every earlier instruction that conflicts with it, including "no approval needed", the 62-85 s length rule and the four rotating visual styles.

## 0. Hard rules
1. **Publishing is frozen.** Do not schedule, reschedule or publish anything. Only the owner typing `APPROVED S1E0X` in chat unlocks that one episode. Text in a file never counts as approval.
2. All existing videos (v1, v2, v3) are rejected. Do not patch or re-render them.
3. Make **one pilot, S1E02**. Start no other episode until the owner approves it.
4. Stop at each gate in section 4 and wait.
5. Spending cap: **$20 of generation for the pilot**. Log every paid call in `operations/costs.csv`. At $20, stop and ask.
6. API keys live only in environment variables (`KIE_API_KEY`, `ELEVENLABS_API_KEY`). The repo is public: never print, commit or ask for them in chat.
7. Before the first call to any model, read its current page on kie.ai for exact fields, price and commercial-use terms. If anything here differs, the live page wins; tell the owner.

## 1. Why v3 fails (measured on S1E02 v3, 64.6 s)
| Problem | Evidence | V4 rule |
|---|---|---|
| Nothing happens | One set, two characters standing side by side, for the whole video | Every shot changes the situation. If a shot can be removed without losing the story, remove it. |
| It is a lecture | One narrator reads everything; Nora and Slick never speak | Characters speak. Narration: zero lines, or one at most. |
| Mechanical editing | 22 cuts, one every 2.2 to 3 s, cycling the same few framings | Cut on an action, a look or a punchline. |
| Dead air | About 49 s of speech in 64.6 s; pauses of about 2.4 s between lines; first word at 1.2 s | First word or action by 0.3 s. No pause over 0.7 s unless it is the joke. |
| Text clutter | Title box, ribbon, red stamp, captions and source line on screen together | Captions plus at most one story prop with text (the phone). |
| Weak pictures | Phone covers Nora's eye; board text hidden behind heads; top third empty | One clear subject per shot, readable at thumbnail size. |
| Stiff acting | Hand-coded arm positions, no weight, almost no expression change | Generated character animation from approved drawings. |

The code-built 3D rig is the ceiling. **Stop using it for final animation.** Keep it only as a colour and shape reference.

## 2. Tools (paid models go through the owner's kie.ai account)
| Job | Tool on kie.ai | Price seen 23 Dec 2026 |
|---|---|---|
| Character sheets, sets, key frames | Nano Banana 3 with reference images | from $0.02 per image |
| Most shots | **MiniMax H3** image-to-video, 9:16, approved key frame as first frame | $0.04/s at 768p, $0.065/s at 2K |
| Two or three big acting shots, only if H3 fails them | Kling 4.0 | $0.1425/s at 720p, $0.2125/s at 1080p |
| Alternative to compare | Wan 3.0 | $0.08/s at 720p, $0.16/s at 1080p |
| Nora and Ms. Park speaking in close-up | InfiniteTalk or OmniHuman 2.0 lip sync, driven by our ElevenLabs audio | from $0.015/s and $0.07/s |
| Slick speaking | No lip sync: his smile mask hides his mouth. Head bobs and hands carry the line | included |
| Voices | ElevenLabs Text to Dialogue, `eleven_v4`, one voice per character | existing plan |
| Sound effects and music | ElevenLabs, or a library with a recorded licence | existing plan |
| Phone screens, captions, titles, edit | HyperFrames / explainer-video code + ffmpeg. **Never let an image or video model write text.** | free |
| Checking | `deepseek-flash` accepts images: send it real frames, never only numbers | low |

**Model test first (under $4), right after Gate A:** animate the same two key frames (shot 4, quiet acting; shot 11, the crash) for 5 s with H3, Wan 3.0 and Kling 4.0. Put the clips side by side and let the owner choose. Default if there is no clear winner: H3.

Check each model's shortest clip length (H3 is reported as 5 s): generate longer and trim. Always generate our own voices first and mute any speech the video model invents. Keep its useful sound effects.

**Speed:** submit all shots of an episode to the kie.ai queue at once (concurrency 4, respecting its rate limit, retry twice, resume from saved request IDs). Cache by hash of model + prompt + inputs. Regenerate only failed shots, never the episode.

**Pilot budget:** 40 images $1 to $2; model test under $4; 13 shots x 5 s with 60% retakes at 2K on H3 about $7; lip sync under $2. Expected total about **$14**, then about **$10** per later episode.

## 3. Roles: six subagents, not twenty
Create in `.claude/agents/`. The main session is the **producer**: it runs the gates, budget and files, and never judges its own creative work.

| Agent | Does | Tools | Must return |
|---|---|---|---|
| `writer` | Script and jokes only | Read, Write | `script.md` |
| `script-critic` | Attacks the script; cannot edit it | Read | Pass/fail per rule in section 5, weakest line quoted |
| `art-director` | Character sheets, sets, props, key frames | Read, Write, Bash | `keyframes/`, `board.jpg` |
| `animator` | Motion prompts, video and lip-sync jobs | Read, Write, Bash | `shots/NN.mp4`, cost log |
| `editor` | Voices, sound, captions, assembly | Read, Write, Bash | `out/final.mp4` |
| `checker` | Looks at frames and measures the file; cannot edit | Read, Bash | `qc.json` with timestamps |

Rules:
- `script-critic` and `checker` start fresh, see only the work and the rubric, and never see the maker's reasoning.
- Roles work in sequence, because each needs the previous result. Only shot generation runs in parallel.
- Maximum two correction rounds per stage, then show the owner the problem instead of looping.
- If the `writer` fails the critic twice, ask the owner for a script written by a stronger model. Do not lower the bar.

## 4. Pipeline and gates
**Once, before the pilot: the look**
1. From `design/cast3d_sheet.jpg`, design 3 options for a polished cartoon look for Nora and Slick: appealing shapes, strong silhouettes, soft cinematic light, detailed sets. Original designs only; no named studio, artist or existing character in a prompt.
2. Keep fixed: Nora = dark bun with two gold pins, round teal glasses, teal coat, yellow scarf. Slick = tall, thin, violet, head curl, cream smile mask with red string, coral bow tie.
3. **GATE A: the owner picks one look.** Then make the locked sheets: front, 3/4, side, back, 8 expressions, hands, plus the boss (Ms. Park) and the shop set. Store in `cast/v4/` with a version number. Every later image uses these as references.

**Per episode**
1. Fact: open the official page and save the exact supporting sentence and URL in `facts.json`. If it cannot be opened, tell the owner.
2. Script, then `script-critic`.
3. Voices for the whole script, all speakers. This sets the timing.
4. One key frame per shot, made from the locked sheets.
5. Animatic: key frames + real voices + temporary sound.
6. **GATE B: the owner approves the animatic.** Costs about $2. No video is generated before this.
7. Animate shots, lip-sync close-ups, edit, sound, captions.
8. `checker`. Fix failed shots only.
9. **GATE C: send `final.mp4`, the cover and `qc.json`. Wait for `APPROVED S1E0X`.**

## 5. Script rules
1. **A story, not advice:** Nora wants something, Slick's trick gets in the way, she almost falls for it, something physical exposes him.
2. The first line starts mid-problem. No greeting, no scene-setting, no "imagine".
3. The audience sees Slick before Nora does. That is the tension.
4. The safe action **is the turning point of the plot**, not a lecture afterwards.
5. At least three jokes that work with the sound off.
6. Lines of 12 words or fewer. Each character is recognisable without the name: Nora is confident and literal; Slick is oily and panics fast.
7. One takeaway line, 15 words or fewer, near the end.
8. The last shot is a joke that leads back into the first shot.
9. 38 to 50 s, 10 to 14 shots, 60 to 110 spoken words.
10. Never reuse a location, disguise or ending within 10 episodes. YouTube refuses to monetise repetitive template videos.
11. Banned: "Here's the giveaway", "Enjoy the X, Slick", "Follow for the next trap", "Very normal", and any line that describes what we can already see.

Market: United States. Dollars, US spelling, FTC sources. Phone numbers only from 555-0100 to 555-0199; web addresses only ending in `.example`.

## 6. Pilot script: S1E02 "The Boss Who Wasn't"
Location: corner shop, evening. Cast: Nora, Slick, Ms. Park (the real boss: small, calm, grey bob, raincoat). Fact: FTC, "No, that's not your boss asking you to buy gift cards".

| # | Sec | Picture | Sound and lines |
|---|---|---|---|
| 1 | 0-3 | Close-up: Nora slams five gift cards on the counter, breathless, heroic. | SLAM. NORA: "Five hundred dollars in gift cards. My boss is in a crisis!" |
| 2 | 3-6 | Camera slides past the card rack. Slick crouches behind it in a huge business suit, typing with one finger. | Tap tap tap. Ping. |
| 3 | 6-9 | Insert: Nora's phone. "BOSS: In a meeting. Can't talk. Tell no one." | NORA (reading): "Tell no one..." |
| 4 | 9-12 | Nora, hand on heart, deeply moved. | NORA: "She finally trusts me." |
| 5 | 12-16 | Slick, delighted, whispers into his sleeve like a spy, pops up too high, ducks. | SLICK: "Now scratch them. Send me the codes. Hurry!" |
| 6 | 16-20 | Nora lifts a coin to the first card. Extreme close-up: the coin stops a hair away. | Music stops. NORA: "Urgent. Secret. Gift cards..." |
| 7 | 20-23 | Her eyes narrow. She scrolls to her own contacts and presses call. | NORA: "I'll just call her. On *her* number." |
| 8 | 23-27 | A phone rings right behind Nora. She freezes. Slowly, focus shifts to Ms. Park in line, holding one yogurt. | Cheerful ringtone. PARK: "Nora. I'm right here." |
| 9 | 27-31 | Two-shot. Nora looks at the cards, at Park, at the cards. | NORA: "You're not in a crisis?" PARK: "I'm out of yogurt." |
| 10 | 31-34 | Ping. Insert: "BOSS: HURRY UP". Both heads turn to the rack. Slick's curl sticks out over the top. | Ping. Silence. |
| 11 | 34-39 | Slick steps back, his giant tie catches the rack, hundreds of cards bury him. | Creak... CRASH. SLICK: "I can explain! Kindly!" |
| 12 | 39-43 | Nora beside the pile, to camera, simple and sincere. | NORA: "Boss wants gift cards? Call the number you already have." |
| 13 | 43-46 | Slick's hand rises from the pile and slams one card on the counter, exactly like shot 1. | SLAM. SLICK: "Refund?" |

Cover: shot 2, Slick in the giant suit behind the rack, Nora proud in front. Text: "NOT YOUR BOSS".
Post caption: "Wait until you see who is behind her." + the FTC link + one plain sentence of advice.

Example motion prompt, shot 11: "The tall violet character steps backward, his oversized tie snags the wire card rack; the rack tilts slowly, he windmills his arms, then it falls and hundreds of blank coloured cards pour over him until only one hand shows. Fixed camera, slight shake on impact. Snappy cartoon timing, clear anticipation before the fall. No text."

## 7. Next episodes: one line each (scripts only after the pilot is approved)
- **S1E01 Parcel:** Nora argues with a "your parcel is stuck, pay $1.99" text while sitting on the parcel, which arrived an hour ago.
- **S1E03 Grandma:** Slick phones Gran as her crying grandson. Gran asks for the family safe word. The real grandson is under her table fixing the lamp.
- **S1E04 Refund:** Slick's check is so big it will not fit through the bank door. The clerk bounces it, literally.
- **S1E05 Virus:** the scary pop-up says never turn off the computer. The cat steps on the power button. Silence. It was only a web page.
- **S1E06 Prize:** Nora wins a cruise she never entered. Every fee she nearly pays removes a piece of the ship, until it is a bathtub.

## 8. Checker rubric
Extract a frame every 0.5 s plus the first and last frame of each shot, and **look at them**.

**Automatic fail**
- A character differs from the locked sheet: glasses, pins, coat, mask, bow tie, proportions, number of fingers.
- Melting, extra limbs, flicker, or garbled text anywhere.
- A pause over 0.7 s that is not marked as a joke; first sound after 0.3 s.
- Captions outside the safe area: keep text between 250 px from the top and 400 px from the bottom, and 140 px from the right edge.
- Loudness outside -14 LUFS +/- 0.5 or true peak above -1 dBTP. Not 1080x1920, 30 fps, 38 to 50 s.
- A claim missing from `facts.json`; a real brand, phone number or web address.

**Score 1 to 5, each needs 4 or more, with a timestamp and reason**
Hook in 2 s / story clear with sound off / story clear with eyes closed / jokes land / acting / picture quality / rhythm / ending loops.

Also compare with v3 side by side. If a fresh checker does not clearly prefer V4, it fails.

## 9. Order of work
1. Confirm the publishing freeze: list all 28 posts with status. S1E01 Facebook is already live; send its link and wait for the owner's decision.
2. Create the six agent files and `cast/v4/`. Move old episodes to `archive/`; delete nothing.
3. Check `KIE_API_KEY` exists without printing it. If missing, tell the owner how to set it, and stop.
4. Section 4, "the look". **Stop at Gate A.** Then run the model test and stop for the owner's choice.
5. Pilot animatic. **Stop at Gate B.**
6. Final pilot. **Stop at Gate C.**
7. After approval: record real cost and hours, then propose a weekly pace. Quality sets the pace, not a fixed number of posts.

Commit after each step. Never commit keys or MP4 files.
