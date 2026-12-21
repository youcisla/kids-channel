#!/usr/bin/env python3
"""Build one episode end-to-end: voice -> music -> mix -> readcheck QA -> render MP4(s).

Usage: python pipeline/build_episode.py projects/rainbow-fruit-dance [--aspects 9:16,16:9] [--skip-render]
"""
import argparse
import json
import os
import subprocess
import sys

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(ROOT, "engine")


def run(cmd, cwd=ROOT):
    print("\n$", " ".join(str(c) for c in cmd))
    subprocess.run(cmd, cwd=cwd, check=True)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("project", help="episode directory containing script.json and index.html")
    ap.add_argument("--aspects", default="9:16,16:9")
    ap.add_argument("--fps", default="30")
    ap.add_argument("--skip-render", action="store_true")
    args = ap.parse_args()

    proj = os.path.abspath(args.project)
    with open(os.path.join(proj, "script.json"), "r", encoding="utf-8") as f:
        script = json.load(f)
    eid = script["id"]
    duration = str(script["duration"])
    bpm = str(script.get("bpm", 120))
    out = os.path.join(proj, "out")
    os.makedirs(out, exist_ok=True)

    py = sys.executable
    run([py, "pipeline/make_voice.py", "--script", os.path.join(proj, "script.json"), "--out-dir", out])
    run([py, "pipeline/kids_music.py", "--out", os.path.join(out, "music.wav"), "--duration", duration, "--bpm", bpm, "--engine", ENGINE])
    run([py, "pipeline/mix_audio.py", "--voice", os.path.join(out, "voice.wav"), "--music", os.path.join(out, "music.wav"), "--out", os.path.join(out, "audio.wav"), "--duration", duration])

    if args.skip_render:
        print("\n[build] audio + timing ready (render skipped)")
        return

    run(["node", "core/render/readcheck.mjs", proj, "--aspect", "both"], cwd=ENGINE)

    for aspect in [a.strip() for a in args.aspects.split(",") if a.strip()]:
        tag = aspect.replace(":", "x")
        mp4 = os.path.join(out, f"{eid}-{tag}.mp4")
        poster = os.path.join(out, "poster.webp" if tag == "9x16" else f"poster-{tag}.webp")
        run([
            "node", "core/render/render-video.mjs", proj,
            "--aspect", aspect, "--fps", args.fps,
            "--out", mp4,
            "--audio", os.path.join(out, "audio.wav"),
            "--poster", poster,
            "--poster-time", str(script.get("posterTime", 5.6)),
        ], cwd=ENGINE)
        print(f"[build] {aspect} -> {mp4}")

    print("\n[build] done.")


if __name__ == "__main__":
    main()
