#!/usr/bin/env python3
"""motion_check.py: warn when too little happens in a finished video, and say where.

Each sample is compared with the picture one second earlier. The score is the share of the
picture that visibly changed. A stretch that stays under MIN_CHANGED_AREA for at least
MIN_QUIET_SEC is reported as a time range. A scene cut ends a stretch.

Warning only: a quiet video still exits 0. Exit code 1 means the video could not be read.
The thresholds are PROVISIONAL: they come from the five videos finished by 25 Dec 2026, see
MOTION_CHECK.md. Usage: python how-things-work/motion_check.py <video.mp4> [--json]
"""
import argparse
import json
import subprocess
import sys

import numpy as np

SAMPLE_FPS = 4
WIDTH = 96                # small on purpose: averages away grain and compression noise
PIXEL_DELTA = 10          # gray levels (0-255) before a pixel counts as changed
MIN_CHANGED_AREA = 0.08   # provisional: the weak short sat near 0.05, the good videos near 0.4
MIN_QUIET_SEC = 4.0       # provisional: shorter holds are normal pacing


def read_gray(video):
    """Return the video as uint8 gray samples shaped (n, height, width)."""
    probe = subprocess.run(
        ["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
         "-of", "json", video], capture_output=True, text=True)
    streams = json.loads(probe.stdout or "{}").get("streams") if probe.returncode == 0 else None
    if not streams:
        raise ValueError(f"no readable video stream in {video}: {probe.stderr.strip()[:300]}")
    height = max(2, round(WIDTH * streams[0]["height"] / streams[0]["width"]))
    r = subprocess.run(
        ["ffmpeg", "-loglevel", "error", "-i", video, "-map", "0:v:0", "-vf",
         f"fps={SAMPLE_FPS},scale={WIDTH}:{height}:flags=area,format=gray", "-f", "rawvideo", "-"],
        capture_output=True)
    if r.returncode != 0:
        raise ValueError(f"cannot decode {video}: {r.stderr.decode(errors='replace')[:300]}")
    n = len(r.stdout) // (WIDTH * height)
    return np.frombuffer(r.stdout[: n * WIDTH * height], np.uint8).reshape(n, height, WIDTH)


def quiet_ranges(changed, min_area=MIN_CHANGED_AREA, min_sec=MIN_QUIET_SEC):
    """changed[i] compares sample i with sample i + SAMPLE_FPS. Returns quiet stretches."""
    ranges, start = [], None
    for i, quiet in enumerate([*(np.asarray(changed) < min_area), False]):
        if quiet and start is None:
            start = i
        elif not quiet and start is not None:
            begin, end = start / SAMPLE_FPS, (i - 1) / SAMPLE_FPS + 1
            if end - begin >= min_sec:
                ranges.append({"start": begin, "end": end,
                               "mean_changed_area": round(float(np.mean(changed[start:i])), 4)})
            start = None
    return ranges


def motion_scan(video, min_area=MIN_CHANGED_AREA, min_sec=MIN_QUIET_SEC):
    frames = read_gray(video)
    if len(frames) <= SAMPLE_FPS:
        raise ValueError(f"{video} is too short to measure (needs more than 1 second)")
    lag = SAMPLE_FPS
    changed = [float((np.abs(b.astype(np.int16) - a) >= PIXEL_DELTA).mean())
               for a, b in zip(frames[:-lag], frames[lag:])]
    ranges = quiet_ranges(changed, min_area, min_sec)
    return {
        "warning": bool(ranges), "quiet_ranges": ranges,
        "quiet_seconds": round(sum(r["end"] - r["start"] for r in ranges), 2),
        "median_changed_area": round(float(np.median(changed)), 4),
        "thresholds": {"min_changed_area": min_area, "min_quiet_sec": min_sec, "provisional": True},
    }


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("video")
    ap.add_argument("--json", action="store_true", help="print the full report as JSON")
    ap.add_argument("--min-area", type=float, default=MIN_CHANGED_AREA)
    ap.add_argument("--min-sec", type=float, default=MIN_QUIET_SEC)
    args = ap.parse_args()
    try:
        report = motion_scan(args.video, args.min_area, args.min_sec)
    except ValueError as e:
        print(f"[motion_check] ERROR {e}", file=sys.stderr)
        return 1
    if args.json:
        print(json.dumps(report, indent=2))
    elif report["warning"]:
        spans = ", ".join(f"{r['start']:.1f}-{r['end']:.1f}s" for r in report["quiet_ranges"])
        print(f"[motion_check] WARN little moves at {spans}")
    else:
        print("[motion_check] OK the picture keeps changing")
    return 0


if __name__ == "__main__":
    sys.exit(main())
