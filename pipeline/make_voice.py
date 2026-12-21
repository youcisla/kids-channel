#!/usr/bin/env python3
"""Synthesize narration lines with edge-tts and assemble a frame-accurate voice track.

Input : script.json  { duration, voice, rate, pitch, lines: [{id, start, text, caption}] }
Output: voice.wav (48 kHz stereo), timing.json, captions.srt
"""
import argparse
import asyncio
import json
import os
import subprocess
import sys
import wave

import numpy as np

SR = 48000


async def synth_line(edge_tts, text, voice, rate, pitch, mp3_path):
    comm = edge_tts.Communicate(text, voice=voice, rate=rate, pitch=pitch, boundary="WordBoundary")
    words = []
    with open(mp3_path, "wb") as f:
        async for ch in comm.stream():
            if ch["type"] == "audio":
                f.write(ch["data"])
            elif ch["type"] == "WordBoundary":
                off = ch["offset"] / 10_000_000.0
                dur = ch["duration"] / 10_000_000.0
                words.append({"text": ch["text"], "start": round(off, 3), "end": round(off + dur, 3)})
    return words


def mp3_to_wav(mp3_path, wav_path):
    subprocess.run(
        ["ffmpeg", "-y", "-loglevel", "error", "-i", mp3_path, "-ar", str(SR), "-ac", "1", "-c:a", "pcm_s16le", wav_path],
        check=True,
    )


def read_mono(wav_path):
    with wave.open(wav_path, "rb") as w:
        if w.getframerate() != SR or w.getnchannels() != 1:
            raise RuntimeError(f"unexpected wav format: {w.getframerate()} Hz {w.getnchannels()} ch")
        raw = w.readframes(w.getnframes())
    return np.frombuffer(raw, dtype=np.int16).astype(np.float32) / 32768.0


def srt_time(sec):
    ms = max(0, int(round(sec * 1000)))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    s, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"


async def run(script_path, out_dir):
    import edge_tts

    with open(script_path, "r", encoding="utf-8") as f:
        script = json.load(f)

    duration = float(script["duration"])
    voice = script["voice"]
    rate = script.get("rate", "+0%")
    pitch = script.get("pitch", "+0Hz")
    tmp_dir = os.path.join(out_dir, "_voice_parts")
    os.makedirs(tmp_dir, exist_ok=True)

    track = np.zeros(int(round(duration * SR)), dtype=np.float32)
    timing_lines = []
    srt_entries = []

    for idx, line in enumerate(script["lines"]):
        mp3_path = os.path.join(tmp_dir, f"{idx:02d}_{line['id']}.mp3")
        wav_path = os.path.join(tmp_dir, f"{idx:02d}_{line['id']}.wav")
        words = await synth_line(edge_tts, line["text"], voice, rate, pitch, mp3_path)
        mp3_to_wav(mp3_path, wav_path)
        arr = read_mono(wav_path)

        # 8 ms fades avoid clicks at clip edges
        fade = int(0.008 * SR)
        if len(arr) > 2 * fade:
            arr[:fade] *= np.linspace(0, 1, fade, dtype=np.float32)
            arr[-fade:] *= np.linspace(1, 0, fade, dtype=np.float32)

        start = float(line["start"])
        i0 = int(round(start * SR))
        if i0 + len(arr) > len(track):
            print(f"WARNING: line '{line['id']}' overruns video duration by {(i0 + len(arr) - len(track)) / SR:.2f}s", file=sys.stderr)
            arr = arr[: len(track) - i0]
        track[i0 : i0 + len(arr)] += arr
        dur = len(arr) / SR
        end = start + dur

        caption = line.get("caption", line["text"])
        timing_lines.append(
            {
                "id": line["id"],
                "start": round(start, 3),
                "end": round(end, 3),
                "dur": round(dur, 3),
                "text": line["text"],
                "caption": caption,
                "words": [{**w, "start": round(w["start"] + start, 3), "end": round(w["end"] + start, 3)} for w in words],
            }
        )
        srt_entries.append((start, min(duration, end + 0.15), caption))
        print(f"[voice] {line['id']:8s} start={start:5.2f}s dur={dur:5.2f}s end={end:5.2f}s  \"{line['text']}\"")

    # check line overlaps
    for a, b in zip(timing_lines, timing_lines[1:]):
        if a["end"] > b["start"] - 0.05:
            print(f"WARNING: '{a['id']}' ends at {a['end']:.2f}s, overlapping '{b['id']}' start {b['start']:.2f}s", file=sys.stderr)
    if timing_lines and timing_lines[-1]["end"] > duration - 0.1:
        print(f"WARNING: last line ends at {timing_lines[-1]['end']:.2f}s (duration {duration:.2f}s)", file=sys.stderr)

    # write stereo voice.wav (identical channels)
    stereo = np.stack([track, track], axis=-1)
    pcm = np.clip(stereo * 32767.0, -32767, 32767).astype("<i2")
    voice_wav = os.path.join(out_dir, "voice.wav")
    with wave.open(voice_wav, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())

    with open(os.path.join(out_dir, "timing.json"), "w", encoding="utf-8") as f:
        json.dump({"duration": duration, "bpm": script.get("bpm", 120), "voice": voice, "lines": timing_lines}, f, indent=2)

    with open(os.path.join(out_dir, "captions.srt"), "w", encoding="utf-8") as f:
        for i, (s, e, text) in enumerate(srt_entries, 1):
            f.write(f"{i}\n{srt_time(s)} --> {srt_time(e)}\n{text}\n\n")

    print(f"[voice] wrote {voice_wav}, timing.json, captions.srt")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--script", required=True)
    ap.add_argument("--out-dir", required=True)
    args = ap.parse_args()
    os.makedirs(args.out_dir, exist_ok=True)
    asyncio.run(run(args.script, args.out_dir))


if __name__ == "__main__":
    main()
