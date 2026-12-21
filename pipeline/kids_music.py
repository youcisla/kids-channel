#!/usr/bin/env python3
"""Procedural kids' nursery-pop music bed (glockenspiel, marimba, soft bass, shaker, woodblock).

120 BPM, C major, 8 scenes of 4 s = 32 s. Pure NumPy synthesis, no samples.
Optionally layers the explainer-video engine's procedural Foley cues (pop/chime/whoosh).
"""
import argparse
import math
import os
import sys
import wave

import numpy as np

SR = 48000


def midi(m):
    return 440.0 * (2.0 ** ((m - 69) / 12.0))


def place(buf, sig, t0, pan=0.0, gain=1.0):
    i0 = int(round(t0 * SR))
    if i0 >= len(buf) or i0 < 0:
        return
    n = min(len(sig), len(buf) - i0)
    s = sig[:n] * gain
    ang = (float(np.clip(pan, -1, 1)) + 1.0) * math.pi / 4.0
    buf[i0 : i0 + n, 0] += s * math.cos(ang) * 1.41421356
    buf[i0 : i0 + n, 1] += s * math.sin(ang) * 1.41421356


def glock(freq, dur=0.7, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * freq * t) * np.exp(-t * 5.5)
        + 0.30 * np.sin(2 * np.pi * freq * 2.756 * t) * np.exp(-t * 11.0)
        + 0.10 * np.sin(2 * np.pi * freq * 5.404 * t) * np.exp(-t * 18.0)
    )
    a = int(0.004 * SR)
    sig[:a] *= np.linspace(0, 1, a)
    return sig * amp * 0.5


def marimba(freq, dur=0.42, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = np.sin(2 * np.pi * freq * t) * np.exp(-t * 9.0) + 0.22 * np.sin(2 * np.pi * freq * 3.93 * t) * np.exp(-t * 22.0)
    a = int(0.003 * SR)
    sig[:a] *= np.linspace(0, 1, a)
    return sig * amp * 0.5


def bass(freq, dur=0.55, amp=1.0):
    n = int(dur * SR)
    t = np.arange(n) / SR
    sig = (
        np.sin(2 * np.pi * freq * t)
        + 0.35 * np.sin(2 * np.pi * freq * 2 * t) * np.exp(-t * 6)
        + 0.10 * np.sin(2 * np.pi * freq * 3 * t) * np.exp(-t * 10)
    ) * np.exp(-t * 3.6)
    a = int(0.008 * SR)
    sig[:a] *= np.linspace(0, 1, a)
    r = int(0.05 * SR)
    sig[-r:] *= np.linspace(1, 0, r)
    return sig * amp * 0.55


def softkick(amp=1.0):
    n = int(0.22 * SR)
    t = np.arange(n) / SR
    f = 105 * np.exp(-t * 24) + 42
    ph = 2 * np.pi * np.cumsum(f) / SR
    sig = np.sin(ph) * np.exp(-t * 19)
    return sig * amp * 0.85


def woodblock(amp=1.0, freq=940.0):
    n = int(0.09 * SR)
    t = np.arange(n) / SR
    sig = (np.sin(2 * np.pi * freq * t) + 0.5 * np.sin(2 * np.pi * freq * 1.52 * t)) * np.exp(-t * 55)
    return sig * amp * 0.3


def shaker(amp=1.0, seed=1):
    rng = np.random.default_rng(seed)
    n = int(0.075 * SR)
    t = np.arange(n) / SR
    noise = rng.standard_normal(n)
    hp = np.diff(noise, prepend=0.0)
    hp = np.diff(hp, prepend=0.0)
    env = np.exp(-t * 42) * np.minimum(1, t / 0.004)
    return hp * env * amp * 0.16


def chord_defs():
    # (bass midi, [triad midi])
    return {
        "C": (48, [60, 64, 67]),
        "F": (41, [65, 69, 72]),
        "G": (43, [67, 71, 74]),
        "Am": (45, [69, 72, 76]),
    }


# per 4-second scene: 8 melody slots (0.5 s each) + 2 chords (2 s each)
MELODY = [
    [72, 76, 79, 76, 72, 76, 79, 84],   # intro fanfare
    [76, 74, 72, 74, 76, 76, 76, None], # red apple
    [79, 76, 79, 81, 79, 76, 72, None], # yellow banana
    [72, 74, 76, 79, 76, 74, 72, None], # orange
    [69, 72, 76, 81, 79, 76, 74, None], # purple grapes
    [76, 79, 76, 74, 72, 76, 74, None], # green pear
    [72, 76, 79, 84, 81, 79, 76, 79],   # dance party
    [76, 74, 72, 76, 72, None, None, None],  # bye-bye
]
CHORDS = [
    ["C", "C"],
    ["C", "C"],
    ["F", "C"],
    ["C", "G"],
    ["Am", "F"],
    ["F", "G"],
    ["C", "G"],
    ["F", "C"],
]


def build(duration, engine_dir=None, bpm=120):
    beat = 60.0 / bpm
    scene = 4.0
    total = np.zeros((int(round(duration * SR)), 2), dtype=np.float64)
    chords = chord_defs()
    n_scenes = int(math.ceil(duration / scene))

    for s in range(min(n_scenes, len(MELODY))):
        t0 = s * scene
        # --- chords + bass + marimba arpeggio (two 2 s halves)
        for half in range(2):
            name = CHORDS[s][half]
            root, triad = chords[name]
            th = t0 + half * 2.0
            # bass: every 1.0 s (beats 1 and 3 of the 2 s half-bar)
            place(total, bass(midi(root), 0.55, 1.0), th + 0.0, 0.0, 0.95)
            place(total, bass(midi(root), 0.55, 0.85), th + 1.0, 0.0, 0.9)
            # marimba eighth-note arpeggio
            arp = [0, 1, 2, 1, 0, 1, 2, 1]
            for k, a in enumerate(arp):
                note = triad[a]
                place(total, marimba(midi(note), 0.42, 0.30), th + k * 0.25, 0.38 if k % 2 else -0.38, 1.0)

        # --- melody on glockenspiel with soft marimba octave-down doubling
        for k, note in enumerate(MELODY[s]):
            if note is None:
                continue
            ts = t0 + k * beat
            if ts >= duration - 0.1:
                continue
            hold = 1.0 if s == 7 and k == 4 else 0.7
            place(total, glock(midi(note), hold, 1.0), ts, 0.22 if k % 2 else -0.22, 1.0)
            place(total, marimba(midi(note - 12), 0.45, 0.35), ts, -0.12 if k % 2 else 0.12, 1.0)

        # --- percussion: soft kick on every 1.0 s, woodblock off-beats, shaker eighths
        for b in range(8):
            tb = t0 + b * beat
            if b % 2 == 0:
                place(total, softkick(1.0 if b in (0, 4) else 0.7), tb, 0.0, 0.9)
            else:
                place(total, woodblock(0.8, 880 if b in (1, 5) else 1040), tb, 0.25 if b == 1 else -0.25, 0.9)
        for k in range(16):
            tk = t0 + k * 0.25
            acc = 1.0 if k % 2 == 1 else 0.45
            place(total, shaker(acc, seed=1000 + s * 20 + k), tk, 0.3 if k % 2 else -0.3, 0.85)

        # --- scene-change sparkle arpeggio
        if s > 0:
            for j, note in enumerate([72, 76, 79, 84]):
                place(total, glock(midi(note), 0.5, 0.55), t0 + j * 0.07, -0.3 + j * 0.2, 1.0)

    # --- final resolve: sparkling C major arpeggio at 30.0 s + chime
    end_run = 30.0 if duration >= 31 else duration - 2.0
    for j, note in enumerate([72, 76, 79, 84, 88]):
        place(total, glock(midi(note), 0.9, 0.6), end_run + j * 0.09, -0.4 + j * 0.2, 1.0)
    for note in [60, 64, 67, 48]:
        place(total, marimba(midi(note), 1.2, 0.5), end_run, 0.0, 1.0)

    # --- optional engine Foley (pop at each scene start, chime at intro/finale/end)
    if engine_dir:
        audio_dir = os.path.join(engine_dir, "core", "audio")
        if os.path.isdir(audio_dir):
            sys.path.insert(0, audio_dir)
            try:
                from synth_audio import synth_sfx

                def sfx(kind, t0, gain, pan=0.0):
                    s = synth_sfx(kind)
                    if s.ndim == 1:
                        s = np.stack([s, s], axis=-1)
                    i0 = int(round(t0 * SR))
                    n = min(len(s), len(total) - i0)
                    if n > 0:
                        total[i0 : i0 + n] += s[:n] * gain

                for s in range(min(n_scenes, len(MELODY))):
                    sfx("pop", s * scene + 0.02, 0.55)
                for t_chime in (0.05, 24.05, end_run + 0.45, duration - 1.6):
                    if t_chime < duration - 0.3:
                        sfx("chime", t_chime, 0.5)
                for t_w in (4.0, 8.0, 12.0, 16.0, 20.0, 24.0, 28.0):
                    sfx("whoosh", t_w - 0.18, 0.28)
            except Exception as exc:  # Foley is optional; keep the music bed working
                print(f"[music] Foley layer skipped: {exc}", file=sys.stderr)

    # --- gentle fade in/out + peak normalize
    fi = int(0.04 * SR)
    fo = int(0.35 * SR)
    total[:fi] *= np.linspace(0, 1, fi)[:, None]
    total[-fo:] *= np.linspace(1, 0, fo)[:, None]
    peak = float(np.max(np.abs(total))) or 1.0
    total = total / peak * 0.88
    return total


def write_wav(path, data):
    pcm = np.clip(data * 32767.0, -32767, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", required=True)
    ap.add_argument("--duration", type=float, default=32.0)
    ap.add_argument("--bpm", type=float, default=120.0)
    ap.add_argument("--engine", default=None)
    args = ap.parse_args()
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    data = build(args.duration, args.engine, args.bpm)
    write_wav(args.out, data)
    rms = float(np.sqrt(np.mean(data**2)))
    print(f"[music] wrote {args.out} ({args.duration:.1f}s, peak {np.max(np.abs(data)):.2f}, rms {rms:.3f})")


if __name__ == "__main__":
    main()
