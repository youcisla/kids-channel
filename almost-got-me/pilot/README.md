# Pilot 01 — "The Boss Who Wasn't" (Almost Got Me)

**Status:** review cut only. Not published, not scheduled, no platform assets renamed.

- **Video:** [out/video.mp4](out/video.mp4) (9:16, 1080×1920, 30 fps, H.264/AAC)
- **Poster (trap in the first 2 seconds):** [out/poster.jpg](out/poster.jpg)
- **Spec / script:** [spec.json](spec.json), [timing.json](timing.json)
- **Page / animation source:** [index.html](index.html), [pilot.js](pilot.js)
- **Voice + caption tools reused:** `../pipeline/studio_audio.py` (Kokoro-82M local TTS,
  timing, captions, music ducking, loudness master) and `../lib/overlays.js` caption bar.

## Story beats

| Time | Beat | What happens |
| --- | --- | --- |
| 0.0–5.25 s | Trap in the first 2 seconds | Frame one shows Nora staring at a giant "BOSS" phone: "URGENT FAVOR!! Buy 5 gift cards. NOW. Send me the numbers on the back. Don't tell anyone." Five gift cards fan out, a red URGENT! sticker pulses, and Slick's gloved hand grips the phone. |
| 5.25–18.5 s | Chase + visual gags | In a generic gift-card aisle, Slick chases Nora with rubbery arms; his mask slips while he panics ("New phone! Who's this? I mean, hurry! The cards!"); a flying phone and gift cards bounce around the aisle. |
| 18.5–24.5 s | Slapstick crash | Slick's arm ties itself in a knot, gift cards fountain, he slips on his own mask and lands in a pile ("BONK!"); Nora lowers her eyebrow: "Urgent. Secret. Gift cards..." |
| 24.5–43.5 s | The warning sign | The sign stamps in: URGENT / SECRET / GIFT CARDS → "3 RED FLAGS = SCAM!" Then "THE TELL": only scammers ask for gift card numbers + a PIN; no real boss or business asks to be paid with gift cards. Slick's mask slides off. |
| 43.5–59.9 s | One thing to do | A big STOP octagon: "Don't reply to that number." Then VERIFY: check with your boss using a number or email you already know — not the number that texted you. The saved contact answers "Not me. Nice catch." and Slick slinks off, mask off. |
| 59.9–69.1 s | One CTA + source | "FOLLOW ALMOST GOT ME" button, "Spot the trap. Don't get got.", and an on-screen FTC source credit. |

## Official source (cited on screen and in the description)

1. U.S. Federal Trade Commission (Consumer Advice), **"No, that's not your boss asking you to buy gift cards"**, January 2026:
   <https://consumer.ftc.gov/consumer-alerts/2026/01/no-thats-not-your-boss-asking-you-buy-gift-cards>
2. U.S. Federal Trade Commission (Consumer Advice), **"Avoiding and Reporting Gift Card Scams"**:
   <https://consumer.ftc.gov/articles/avoiding-and-reporting-gift-card-scams>

Both pages were fetched and read on 2026-12-22. The script only teaches how to spot the scam:
urgency, secrecy, and a demand for gift-card numbers/PIN; verify with the boss on a known number
or email. It contains no investment advice, no real people or brands as villains, and no
instructions for carrying out the scam. The gift cards and phone UI are generic with no real logos.

## Production notes

- Audio build: `studio_audio.py` with Kokoro voices `nora=af_heart` (speed 0.98) and
  `slick=am_echo` (speed 1.02, pitch 0.95); 12 spoken lines, 147 words, 69.1 s, captions 40 chars max.
- Music: original procedural score from the shared `studio_music.py` (moods mystery / playful /
  curious / celebrate).
- Known limitation: the audio builder reported `engine Foley unavailable: No module named 'scipy'`
  in the Kokoro venv, so the optional procedural SFX stem was skipped. The spec lists SFX cues, but
  this review cut has voice + music only. Audio gates passed.

## QA on this review cut

- `ffprobe`: 69.067 s, H.264 1080×1920 @ 30 fps + AAC stereo 48 kHz.
- Render: 2,072 frames, 0 page errors, 8 workers, 174 s wall time; poster at 1.6 s.
- Captions: 38 cues, burned in and also written to [out/captions.srt](out/captions.srt).
- Automated text bounds/collision check: 36 sampled times, 0 out-of-bounds, 0 collisions, 0 page errors.
- Audio report: passed — −14.5 LUFS integrated, −1.5 dBFS true peak, 0 clipping, 19.0 dB
  voice-over-music, 186.9 wpm, 0 caption-sync issues, 0 unexpected silences.
- Visual QA: frames extracted from the encoded MP4 were inspected (trailer, chase, crash, warning
  sign, action, CTA); contact sheet at [out/contact_sheet.jpg](out/contact_sheet.jpg).
- Not verified: audio was checked by the builder's technical gates only; it was not auditioned
  perceptually. The procedural SFX stem is silent because the Kokoro venv lacks `scipy` (voice +
  music are present).
