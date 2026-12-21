#!/usr/bin/env python3
"""Mix narration + procedural music with voice-activated ducking, then master to -14 LUFS."""
import argparse
import os
import subprocess
import wave

import numpy as np

SR = 48000


def read_stereo(path):
    with wave.open(path, "rb") as w:
        if w.getframerate() != SR:
            raise RuntimeError(f"{path}: expected {SR} Hz, got {w.getframerate()}")
        ch = w.getnchannels()
        raw = w.readframes(w.getnframes())
    arr = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch == 1:
        arr = np.stack([arr, arr], axis=-1)
    else:
        arr = arr.reshape(-1, ch)[:, :2]
    return arr


def duck_envelope(voice, total_n, depth_db=-10.0, attack=0.10, release=0.26):
    n = min(len(voice), total_n)
    env = np.ones(total_n, dtype=np.float64)
    if n == 0:
        return env
    mono = np.max(np.abs(voice[:n]), axis=1)
    win = max(1, int(0.05 * SR))
    level = np.convolve(mono, np.ones(win) / win, mode="same")
    active = (level > 0.012).astype(np.float64)
    # asymmetric smoothing: fast attack, slower release
    out = np.zeros(n)
    ca = 1.0 / max(1, int(attack * SR))
    cr = 1.0 / max(1, int(release * SR))
    v = 0.0
    for i in range(n):
        target = active[i]
        v += (target - v) * (ca if target > v else cr)
        out[i] = v
    duck = 10.0 ** (depth_db / 20.0)
    env[:n] = 1.0 - out * (1.0 - duck)
    return env


def write_wav(path, data):
    pcm = np.clip(data * 32767.0, -32767, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--voice", required=True)
    ap.add_argument("--music", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--duration", type=float, required=True)
    ap.add_argument("--voice-gain", type=float, default=1.0)
    ap.add_argument("--music-gain", type=float, default=0.32)
    args = ap.parse_args()

    n = int(round(args.duration * SR))
    voice = read_stereo(args.voice)
    music = read_stereo(args.music)
    if len(voice) < n:
        voice = np.pad(voice, ((0, n - len(voice)), (0, 0)))
    if len(music) < n:
        music = np.pad(music, ((0, n - len(music)), (0, 0)))
    voice = voice[:n]
    music = music[:n]

    vpeak = float(np.max(np.abs(voice))) or 1.0
    voice = voice / vpeak * 0.92 * args.voice_gain
    env = duck_envelope(voice, n)
    mix = voice + music * env[:, None] * args.music_gain

    # leave headroom for loudnorm
    peak = float(np.max(np.abs(mix))) or 1.0
    if peak > 0.97:
        mix = mix / peak * 0.97

    out_dir = os.path.dirname(os.path.abspath(args.out))
    os.makedirs(out_dir, exist_ok=True)
    tmp = os.path.join(out_dir, "_premaster.wav")
    write_wav(tmp, mix)

    subprocess.run(
        [
            "ffmpeg", "-y", "-loglevel", "error", "-i", tmp,
            "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true",
            "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", args.out,
        ],
        check=True,
    )
    os.remove(tmp)
    print(f"[mix] wrote {args.out} ({args.duration:.1f}s, pre-master peak {peak:.2f})")


if __name__ == "__main__":
    main()
