#!/usr/bin/env python3
"""studio_music.py — original mood-driven score, environmental ambience and contextual Foley stems.

Reuses the instrument primitives from kids_music.py (glockenspiel, marimba, bass, kick, woodblock, shaker)
and the explainer-video engine's procedural Foley library. Everything is synthesised locally (NumPy) —
no samples, no third-party music, no licensing obligations.
"""
import argparse
import json
import math
import os
import sys

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from kids_music import SR, midi, place, glock, marimba, bass, softkick, woodblock, shaker  # noqa: E402

# ---------------------------------------------------------------------------
# Harmony & mood definitions (C major / A minor family)
# ---------------------------------------------------------------------------
CHORDS = {
    "C": (48, [60, 64, 67]),
    "F": (41, [65, 69, 72]),
    "G": (43, [67, 71, 74]),
    "Am": (45, [69, 72, 76]),
    "Dm": (50, [62, 65, 69]),
    "Em": (52, [64, 67, 71]),
}
# pentatonic offsets in C major (semitones above C4=60)
PENTA = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]

MOODS = {
    "adventure": {
        "bpm": 108, "chords": ["C", "G", "Am", "F"], "arp": 0.34, "mel": 0.95, "kick": 0.85, "shaker": 0.8, "wood": 0.6, "pad": 0.0,
        "motifs": [
            [0, 2, 4, 5, 4, 2, 3, 2], [0, 3, 4, 5, 7, 5, 4, 3], [4, 4, 5, 4, 2, 2, 3, 1], [0, 2, 3, 4, 5, 4, 3, 0],
        ],
    },
    "curious": {
        "bpm": 100, "chords": ["Am", "F", "C", "G"], "arp": 0.30, "mel": 0.7, "kick": 0.5, "shaker": 0.45, "wood": 0.5, "pad": 0.22,
        "motifs": [[0, 2, 3, None, 4, 3, 2, None], [2, None, 3, 4, 5, None, 4, 2], [0, None, 2, None, 3, 4, 3, None], [4, 3, 2, 3, 1, None, 0, None]],
    },
    "playful": {
        "bpm": 116, "chords": ["C", "F", "G", "C"], "arp": 0.32, "mel": 0.95, "kick": 0.85, "shaker": 0.85, "wood": 0.8, "pad": 0.0,
        "motifs": [[4, 5, 4, 2, 0, 2, 4, None], [0, 2, 4, 2, 5, 4, 2, 0], [5, 4, 5, 7, 5, 4, 2, None], [4, 2, 0, 2, 4, 5, 4, None]],
    },
    "calm": {
        "bpm": 84, "chords": ["C", "Am", "F", "G"], "arp": 0.22, "mel": 0.55, "kick": 0.0, "shaker": 0.0, "wood": 0.0, "pad": 0.34,
        "motifs": [[0, None, 2, None, 4, None, None, None], [4, None, 3, 2, None, None, None, None], [2, None, None, 4, None, 2, None, None], [0, None, 4, None, 2, None, None, None]],
    },
    "mystery": {
        "bpm": 96, "chords": ["Am", "Em", "F", "G"], "arp": 0.26, "mel": 0.6, "kick": 0.35, "shaker": 0.3, "wood": 0.45, "pad": 0.26,
        "motifs": [[0, None, 2, 1, None, 4, 3, None], [4, None, 3, None, 2, 1, None, None], [0, None, None, 3, None, 2, 1, None], [2, None, 1, None, 0, None, None, None]],
    },
    "celebrate": {
        "bpm": 120, "chords": ["C", "F", "G", "C"], "arp": 0.34, "mel": 1.0, "kick": 0.9, "shaker": 0.9, "wood": 0.85, "pad": 0.0,
        "motifs": [[4, 5, 7, 5, 4, 5, 4, 2], [0, 2, 4, 5, 7, 5, 4, 5], [5, 7, 5, 4, 5, 4, 2, 0], [4, 4, 5, 4, 2, 4, 5, None]],
    },
    "quiz": {
        "bpm": 104, "chords": ["C", "Am", "F", "G"], "arp": 0.26, "mel": 0.6, "kick": 0.5, "shaker": 0.55, "wood": 0.6, "pad": 0.12,
        "motifs": [[0, 2, None, 4, None, 3, 2, None], [2, 4, None, 5, None, 4, 2, None], [0, None, 3, None, 4, None, 2, None], [4, 3, 2, None, 0, None, None, None]],
    },
}


def mood_at(scenes, t, default="adventure"):
    for s in scenes:
        if s["start"] <= t < s["end"]:
            return s.get("mood") or default
    return default


def build_score(duration, scene_moods, default_mood="adventure", intro_outro=True):
    """Render a continuous original score that follows scene moods. Returns (N,2) float array."""
    total = np.zeros((int(round(duration * SR)) + SR // 2, 2), dtype=np.float64)
    block = 2.0  # re-evaluate mood every 2 seconds
    n_blocks = int(math.ceil(duration / block))
    cur_bpm = None
    beat = 0.5
    bar = 0
    for b in range(n_blocks):
        t0b = b * block
        mood_name = mood_at(scene_moods, t0b + 0.01, default_mood)
        M = MOODS.get(mood_name, MOODS[default_mood])
        beat = 60.0 / M["bpm"]
        bar_len = beat * 4
        t0 = b * block
        # chord progression advances every 2-second block (approximation is musically fine for bed music)
        chord_name = M["chords"][b % len(M["chords"])]
        root, triad = CHORDS[chord_name]
        rng = np.random.default_rng(7000 + b)

        # --- bass
        if M["pad"] < 0.3 or mood_name != "calm":
            place(total, bass(midi(root), 0.55, 1.0), t0, 0.0, 0.55)
            if block >= bar_len * 1.4:
                place(total, bass(midi(root), 0.5, 0.8), t0 + bar_len, 0.0, 0.5)
        # --- soft pad for calm / curious
        if M["pad"] > 0:
            n = int(block * 1.3 * SR)
            tt = np.arange(n) / SR
            env = np.minimum(1, tt / 0.5) * np.minimum(1, (block * 1.3 - tt) / 0.5)
            pad = np.zeros((n, 2))
            for i, note in enumerate(triad):
                f = midi(note - 12)
                s = (np.sin(2 * np.pi * f * tt) + 0.35 * np.sin(2 * np.pi * f * 2.003 * tt)) * env * 0.055 * M["pad"]
                pan = -0.4 + i * 0.4
                rate = (pan + 1) * math.pi / 4
                pad[:, 0] += s * math.cos(rate)
                pad[:, 1] += s * math.sin(rate)
            i0 = int(t0 * SR)
            total[i0:i0 + n] += pad[: max(0, min(n, len(total) - i0))]
        # --- marimba arpeggio (8 eighths across the 4-beat cycle spread over block)
        if M["arp"] > 0:
            arp_pattern = [0, 1, 2, 1, 0, 1, 2, 1]
            step = block / 8.0
            for k, a in enumerate(arp_pattern):
                tk = t0 + k * step
                if tk >= duration - 0.05:
                    break
                if mood_name == "calm" and k % 2 == 1:
                    continue
                place(total, marimba(midi(triad[a]), 0.46, M["arp"]), tk, 0.38 if k % 2 else -0.38, 1.0)
        # --- melody motif (glock + soft marimba octave)
        mel = M["motifs"][b % len(M["motifs"])]
        slots = min(8, max(4, int(round(block / (beat / 1.0)))))
        step = block / slots
        for k, deg in enumerate(mel[:slots]):
            if deg is None:
                continue
            tk = t0 + k * step
            if tk >= duration - 0.05:
                break
            note = 60 + PENTA[deg % len(PENTA)]
            # keep melody inside chord colour: on strong beats snap to a triad tone if close
            if k % 2 == 0:
                cands = triad + [n + 12 for n in triad]
                note = min(cands, key=lambda c: abs(c - note))
            hold = 0.9 if k == 0 and mood_name == "calm" else 0.7
            place(total, glock(midi(note), hold, 0.65 * M["mel"]), tk, 0.22 if k % 2 else -0.22, 1.0)
            place(total, marimba(midi(note - 12), 0.45, 0.3 * M["mel"]), tk, -0.12 if k % 2 else 0.12, 1.0)
        # --- percussion (grid aligned to beat inside the block)
        beats = int(round(block / (beat / 2.0)))  # eighth-note slots
        for k in range(beats):
            tk = t0 + k * (beat / 2.0)
            if tk >= duration - 0.05:
                break
            is_beat = k % 2 == 0
            beat_idx = k // 2
            if is_beat and M["kick"] > 0 and beat_idx % 2 == 0:
                place(total, softkick(1.0 if beat_idx % 4 == 0 else 0.75), tk, 0.0, M["kick"])
            if is_beat and M["wood"] > 0 and beat_idx % 2 == 1:
                place(total, woodblock(0.8, 880 if beat_idx % 4 == 1 else 1040), tk, 0.25 if beat_idx % 4 == 1 else -0.25, M["wood"])
            if M["shaker"] > 0:
                acc = 1.0 if k % 2 == 1 else 0.45
                place(total, shaker(acc, seed=3000 + b * 20 + k), tk, 0.3 if k % 2 else -0.3, M["shaker"])
    total = total[: int(round(duration * SR))]
    # global fades
    fi = int(0.25 * SR)
    fo = int(min(1.2, duration * 0.1) * SR)
    total[:fi] *= np.linspace(0, 1, fi)[:, None]
    total[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = float(np.max(np.abs(total))) or 1.0
    total = total / peak * 0.82
    return total


# ---------------------------------------------------------------------------
# Procedural ambience beds
# ---------------------------------------------------------------------------
def _noise_bed(n, rng, cutoff_lp=900, cutoff_hp=80):
    white = rng.standard_normal(n)
    # simple one-pole lowpass + highpass via cumulative filters (fast, deterministic)
    alpha = min(0.99, cutoff_lp / (SR / 2))
    lp = np.zeros(n)
    acc = 0.0
    # vectorised approximation: moving average windows
    w1 = max(1, int(SR * 0.018))
    k1 = np.ones(w1) / w1
    lp = np.convolve(white, k1, mode="same")
    w2 = max(1, int((SR / 2) / cutoff_hp * 0.35))
    k2 = np.ones(w2) / w2
    lp = lp - np.convolve(lp, k2, mode="same")
    return lp


def build_ambience(scenes, duration):
    """scenes: [{start,end,environment}] → (N,2) quiet environmental bed with crossfades."""
    total = np.zeros((int(round(duration * SR)), 2), dtype=np.float64)
    for i, s in enumerate(scenes):
        a = max(0.0, s["start"] - 0.25)
        b = min(duration, s["end"] + 0.25)
        if b - a < 0.4:
            continue
        n = int((b - a) * SR)
        t = np.arange(n) / SR
        env_name = s.get("environment", "meadow")
        rng = np.random.default_rng(9000 + i * 17)
        sig = np.zeros((n, 2))
        if env_name in ("meadow", "coast"):
            base = _noise_bed(n, rng, 700, 60)
            if env_name == "coast":
                swell = 0.55 + 0.45 * np.sin(2 * np.pi * t / 5.2 + i) ** 2
                sig[:, 0] += base * swell * 0.5
                sig[:, 1] += base * swell * 0.5
                # occasional gull
                for g in range(max(1, int((b - a) / 9))):
                    g0 = int((1.5 + g * 9 + rng.random() * 3))
                    if g0 + int(0.6 * SR) < n:
                        tt = np.arange(int(0.6 * SR)) / SR
                        f = 1500 - 620 * tt / 0.6 + 60 * np.sin(2 * np.pi * 9 * tt)
                        cry = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / 0.6) ** 2 * 0.06
                        pan = -0.5 + rng.random()
                        rate = (pan + 1) * math.pi / 4
                        sig[g0:g0 + len(tt), 0] += cry * math.cos(rate)
                        sig[g0:g0 + len(tt), 1] += cry * math.sin(rate)
            else:
                sig[:, 0] += base * 0.32
                sig[:, 1] += np.roll(base, 400) * 0.32
                for c in range(max(1, int((b - a) / 3.2))):
                    c0 = int((0.8 + c * 3.2 + rng.random() * 1.6) * SR)
                    dur_c = 0.14 + rng.random() * 0.1
                    if c0 + int(dur_c * SR) < n:
                        tt = np.arange(int(dur_c * SR)) / SR
                        f0 = 2400 + rng.random() * 1200
                        f = f0 + 700 * np.sin(2 * np.pi * 11 * tt) * (tt / dur_c)
                        chirp = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * tt / dur_c) ** 2 * 0.07
                        pan = -0.6 + rng.random() * 1.2
                        rate = (pan + 1) * math.pi / 4
                        sig[c0:c0 + len(tt), 0] += chirp * math.cos(rate)
                        sig[c0:c0 + len(tt), 1] += chirp * math.sin(rate)
        elif env_name == "hangar":
            hum = np.sin(2 * np.pi * 82 * t) * 0.055 + np.sin(2 * np.pi * 123 * t) * 0.022
            air = _noise_bed(n, rng, 380, 40) * 0.22
            sig[:, 0] += hum + air
            sig[:, 1] += hum * 0.96 + np.roll(air, 300)
        elif env_name in ("cloudcanyon", "airfield"):
            wind = _noise_bed(n, rng, 520, 50) * (0.55 + 0.45 * np.sin(2 * np.pi * t / 4.6 + i))
            sig[:, 0] += wind * 0.34
            sig[:, 1] += np.roll(wind, 500) * 0.34
        elif env_name == "winglab":
            # shimmering airy pad
            for j, f in enumerate([262, 330, 392, 523]):
                trem = 0.55 + 0.45 * np.sin(2 * np.pi * (0.11 + j * 0.03) * t + j)
                s = np.sin(2 * np.pi * f * t) * trem * 0.028
                sig[:, 0] += s * (0.8 if j % 2 else 1.0)
                sig[:, 1] += s * (1.0 if j % 2 else 0.8)
        elif env_name == "windtunnel":
            fan = np.sin(2 * np.pi * 172 * t + 0.6 * np.sin(2 * np.pi * 2.1 * t)) * 0.04 + _noise_bed(n, rng, 620, 80) * 0.36
            sig[:, 0] += fan
            sig[:, 1] += fan * 0.94
        # fade edges
        fa = int(min(0.35 * SR, n / 3))
        sig[:fa] *= np.linspace(0, 1, fa)[:, None]
        sig[-fa:] *= np.linspace(1, 0, fa)[:, None]
        i0 = int(a * SR)
        i1 = min(len(total), i0 + n)
        total[i0:i1] += sig[: i1 - i0]
    peak = float(np.max(np.abs(total))) or 1.0
    if peak > 0.5:
        total = total / peak * 0.5
    return total


# ---------------------------------------------------------------------------
# Foley stem (engine procedural SFX placed at absolute times)
# ---------------------------------------------------------------------------
def load_engine_sfx():
    eng_audio = os.path.normpath(os.path.join(HERE, "..", "engine", "core", "audio"))
    if not os.path.isdir(eng_audio):
        return None
    if eng_audio not in sys.path:
        sys.path.insert(0, eng_audio)
    try:
        from synth_audio import synth_sfx
        return synth_sfx
    except Exception as exc:
        print(f"[music] engine Foley unavailable: {exc}", file=sys.stderr)
        return None


def build_sfx(cues, duration):
    """cues: [{t, sfx, gain, pan}] absolute seconds → (N,2)."""
    total = np.zeros((int(round(duration * SR)), 2), dtype=np.float64)
    synth_sfx = load_engine_sfx()
    if synth_sfx is None:
        return total
    for c in cues or []:
        t0 = float(c.get("t", 0))
        if t0 < 0 or t0 >= duration:
            continue
        try:
            s = synth_sfx(c["sfx"])
        except Exception:
            continue
        s = np.asarray(s, dtype=np.float64)
        if s.ndim == 1:
            s = np.stack([s, s], axis=-1)
        if s.shape[1] != 2:
            s = np.stack([s[:, 0], s[:, 0]], axis=-1)
        s = s * float(c.get("gain", 0.7))
        pan = float(c.get("pan", 0.0))
        if pan:
            pan = max(-1.0, min(1.0, pan))
            s[:, 0] *= math.sqrt((1 - pan) / 2) * 1.4142
            s[:, 1] *= math.sqrt((1 + pan) / 2) * 1.4142
        i0 = int(round(t0 * SR))
        n = min(len(s), len(total) - i0)
        if n > 0:
            total[i0:i0 + n] += s[:n]
    return total


def write_wav(path, data):
    import wave
    pcm = np.clip(data * 32767.0, -32767, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser(description="Studio music + ambience + sfx stem builder")
    ap.add_argument("--mode", choices=["score", "ambience", "sfx"], required=True)
    ap.add_argument("--timing", help="timing.json (for scenes/anchors)")
    ap.add_argument("--spec", help="production spec json (for sfx cues)")
    ap.add_argument("--duration", type=float)
    ap.add_argument("--out", required=True)
    ap.add_argument("--default-mood", default="adventure")
    args = ap.parse_args()

    if args.mode == "score":
        with open(args.timing, "r", encoding="utf-8") as f:
            timing = json.load(f)
        spec_moods = {}
        if args.spec and os.path.exists(args.spec):
            with open(args.spec, "r", encoding="utf-8") as f:
                spec = json.load(f)
            spec_moods = {s["id"]: s.get("music", {}).get("mood") for s in spec.get("scenes", [])}
        scene_moods = [{"start": s["start"], "end": s["end"], "mood": spec_moods.get(s["id"], args.default_mood)} for s in timing["scenes"]]
        data = build_score(timing["duration"], scene_moods, args.default_mood)
        write_wav(args.out, data)
        print(f"[score] {args.out} ({timing['duration']:.1f}s)")
    elif args.mode == "ambience":
        with open(args.timing, "r", encoding="utf-8") as f:
            timing = json.load(f)
        scenes = [{"start": s["start"], "end": s["end"], "environment": s.get("environment", "meadow")} for s in timing["scenes"]]
        data = build_ambience(scenes, timing["duration"])
        write_wav(args.out, data)
        print(f"[ambience] {args.out}")
    elif args.mode == "sfx":
        with open(args.timing, "r", encoding="utf-8") as f:
            timing = json.load(f)
        with open(args.spec, "r", encoding="utf-8") as f:
            spec = json.load(f)
        data = build_sfx(spec.get("sfxCues") or [], timing["duration"])
        write_wav(args.out, data)
        print(f"[sfx] {args.out}")


if __name__ == "__main__":
    main()
