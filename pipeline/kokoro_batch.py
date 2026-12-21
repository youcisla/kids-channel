#!/usr/bin/env python3
"""kokoro_batch.py — batched local TTS through Kokoro-82M (Apache-2.0) via kokoro-onnx.

Must run with the Kokoro virtualenv python:
  C:/Users/Y.CHEHBOUB/AppData/Local/ffpmeg-kokoro-venv/Scripts/python.exe pipeline/kokoro_batch.py --jobs jobs.json --out-dir out/tts [--shard i/n]

jobs.json: { "model": "...onnx", "voices": "...bin", "jobs": [ {"id","text","voice","speed","lang"} ] }
Writes <out-dir>/<id>.wav (24 kHz mono) and <out-dir>/index_<shard>.json with durations.
"""
import argparse
import json
import os
import sys
import time
import wave

import numpy as np


def save_wav(path, samples, sr):
    pcm = np.clip(samples * 32767.0, -32767, 32767).astype("<i2")
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(sr)
        w.writeframes(pcm.tobytes())


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--jobs", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--shard", default="0/1")
    args = ap.parse_args()

    with open(args.jobs, "r", encoding="utf-8") as f:
        cfg = json.load(f)
    shard_i, shard_n = [int(x) for x in args.shard.split("/")]
    jobs = [j for i, j in enumerate(cfg["jobs"]) if i % shard_n == shard_i]
    os.makedirs(args.out_dir, exist_ok=True)

    from kokoro_onnx import Kokoro

    t0 = time.time()
    k = Kokoro(cfg["model"], cfg["voices"])
    load_s = time.time() - t0
    out = []
    for j in jobs:
        t1 = time.time()
        try:
            samples, sr = k.create(j["text"], voice=j.get("voice", "af_heart"), speed=float(j.get("speed", 1.0)), lang=j.get("lang", "en-us"))
            samples = np.asarray(samples, dtype=np.float32)
            wav_path = os.path.join(args.out_dir, f"{j['id']}.wav")
            save_wav(wav_path, samples, sr)
            out.append({"id": j["id"], "ok": True, "sr": int(sr), "duration": round(len(samples) / sr, 4), "gen_s": round(time.time() - t1, 2), "voice": j.get("voice"), "wav": wav_path})
        except Exception as exc:  # keep the batch going; the orchestrator reports failures
            out.append({"id": j["id"], "ok": False, "error": str(exc)[:300]})
        print(f"[kokoro shard {shard_i}] {j['id']} {out[-1].get('duration', out[-1].get('error', ''))}", flush=True)
    with open(os.path.join(args.out_dir, f"index_{shard_i}.json"), "w", encoding="utf-8") as f:
        json.dump({"shard": args.shard, "load_s": round(load_s, 2), "jobs": out}, f, indent=2)
    print(f"[kokoro shard {shard_i}] done {len(jobs)} jobs in {time.time() - t0:.1f}s", flush=True)


if __name__ == "__main__":
    main()
