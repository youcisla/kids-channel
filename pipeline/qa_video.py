#!/usr/bin/env python3
"""qa_video.py — objective post-render QA for a finished Tiny Encounters MP4.

Checks: container/stream integrity, duration vs timing, loudness/peak, flash-safety heuristics
(mean-luminance delta + large-area change between 12 Hz samples), and builds a labelled contact sheet.
Writes a JSON report; exits non-zero when a hard check fails.
"""
import argparse
import json
import os
import re
import subprocess
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFont


def run(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, **kw)


def ffprobe(path):
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration,size,bit_rate:stream=index,codec_type,codec_name,width,height,r_frame_rate,pix_fmt,channels,sample_rate", "-of", "json", path], text=True)
    if r.returncode != 0:
        return {"error": r.stderr[:400]}
    return json.loads(r.stdout)


def loudness(path):
    r = run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], text=True)
    out = r.stderr
    I = [float(x) for x in re.findall(r"\bI:\s+(-?[\d.]+)\s+LUFS", out)]
    TP = [float(x) for x in re.findall(r"Peak:\s+(-?[\d.]+)\s+dBFS", out)]
    LRA = [float(x) for x in re.findall(r"LRA:\s+(-?[\d.]+)\s+LU", out)]
    return {"integrated_lufs": I[-1] if I else None, "true_peak_dbfs": TP[-1] if TP else None, "lra_lu": LRA[-1] if LRA else None}


def flash_scan(video, fps=12, w=160, h=90):
    r = run(["ffmpeg", "-loglevel", "error", "-i", video, "-vf", f"fps={fps},scale={w}:{h},format=gray", "-f", "rawvideo", "-"])
    if r.returncode != 0:
        return {"error": r.stderr.decode()[:300], "passed": False}
    raw = r.stdout
    n = len(raw) // (w * h)
    frames = np.frombuffer(raw[: n * w * h], dtype=np.uint8).reshape(n, h, w).astype(np.float32) / 255.0
    means = frames.mean(axis=(1, 2))
    diffs = np.abs(np.diff(means))
    signed = np.diff(means)
    area = (np.abs(np.diff(frames, axis=0)) > 0.25).mean(axis=(1, 2))
    # A single scene cut is one directional luminance change (possibly across 2-3 fade samples)
    # and is NOT a flash. A strobe shows up as rapid REVERSALS: consecutive samples where the
    # luminance swings up then down (or down then up) by a meaningful amplitude.
    reversals = 0
    max_rev = 0.0
    max_rev_area = 0.0
    for i in range(1, len(signed)):
        if signed[i] * signed[i - 1] < 0:
            a = float(min(abs(signed[i]), abs(signed[i - 1])))
            if a > 0.06:
                reversals += 1
                max_rev = max(max_rev, a)
                max_rev_area = max(max_rev_area, float(min(area[i], area[i - 1])))
    minutes = max(n / fps / 60.0, 1e-6)
    per_min = reversals / minutes
    max_delta = float(diffs.max()) if len(diffs) else 0.0
    max_area = float(area.max()) if len(area) else 0.0
    # Heuristic thresholds (conservative screen, below broadcast Harding limits):
    # no strobe-like reversals above 0.06 mean luminance (max 3/min) and no reversal pair larger than 0.18.
    passed = bool(per_min <= 3.0 and max_rev < 0.18 and max_rev_area < 0.5)
    return {
        "samples": int(n), "sample_fps": fps, "max_mean_luminance_delta": round(max_delta, 4),
        "max_large_area_change_fraction": round(max_area, 4),
        "luminance_reversals": int(reversals), "reversals_per_min": round(per_min, 2),
        "max_reversal_delta": round(max_rev, 4), "max_reversal_area_fraction": round(max_rev_area, 4),
        "passed": passed,
        "method": "12 Hz gray samples: counts up/down/up luminance REVERSALS (strobe indicator), so single scene cuts are not misclassified; heuristic screen, not a certified Harding test",
    }


def contact_sheet(video, timing, out_path, cols=4, frame_w=480, title=""):
    scenes = timing["scenes"]
    picks = []
    for s in scenes:
        t = (s["start"] + s["end"]) / 2.0
        if s["end"] - s["start"] > 6:
            # pick a moment when the most recent line is active if possible
            lines = [l for l in timing["lines"] if l["sceneId"] == s["id"]]
            if lines:
                mid = next((l for l in lines if l["start"] <= t <= l["end"]), None)
                if mid:
                    t = round((mid["start"] + mid["end"]) / 2.0, 2)
        picks.append((s["id"], round(t, 2)))
    imgs = []
    tmpdir = os.path.join(os.path.dirname(os.path.abspath(out_path)), "_contact_tmp")
    os.makedirs(tmpdir, exist_ok=True)
    for i, (sid, t) in enumerate(picks):
        fp = os.path.join(tmpdir, f"{i:02d}.jpg")
        run(["ffmpeg", "-y", "-loglevel", "error", "-ss", str(t), "-i", video, "-frames:v", "1", "-vf", f"scale={frame_w}:-2", fp])
        if os.path.exists(fp):
            im = Image.open(fp).convert("RGB")
        else:
            im = Image.new("RGB", (frame_w, int(frame_w * 9 / 16)), (30, 30, 50))
        draw = ImageDraw.Draw(im)
        label = f"{sid}  t={t}s"
        draw.rectangle([0, im.height - 30, im.width, im.height], fill=(12, 20, 44))
        draw.text((8, im.height - 24), label, fill=(255, 240, 190))
        imgs.append(im)
    if not imgs:
        return None
    w, h = imgs[0].size
    rows = int(np.ceil(len(imgs) / cols))
    sheet = Image.new("RGB", (cols * w, rows * h), (10, 14, 30))
    for i, im in enumerate(imgs):
        sheet.paste(im.resize((w, h)), ((i % cols) * w, (i // cols) * h))
    os.makedirs(os.path.dirname(os.path.abspath(out_path)), exist_ok=True)
    sheet.save(out_path, quality=88)
    for f in os.listdir(tmpdir):
        os.remove(os.path.join(tmpdir, f))
    os.rmdir(tmpdir)
    return {"path": out_path, "frames": picks, "size": list(sheet.size)}


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--video", required=True)
    ap.add_argument("--timing", required=True)
    ap.add_argument("--out", required=True)
    ap.add_argument("--contact", default=None)
    ap.add_argument("--title", default="")
    args = ap.parse_args()

    with open(args.timing, "r", encoding="utf-8") as f:
        timing = json.load(f)
    probe = ffprobe(args.video)
    streams = probe.get("streams", [])
    v = next((s for s in streams if s.get("codec_type") == "video"), {})
    a = next((s for s in streams if s.get("codec_type") == "audio"), {})
    dur = float(probe.get("format", {}).get("duration", 0) or 0)
    expected = float(timing["duration"])
    loud = loudness(args.video)
    flash = flash_scan(args.video)
    contact = contact_sheet(args.video, timing, args.contact, cols=4, title=args.title) if args.contact else None

    checks = [
        {"name": "video_stream_h264_yuv420p", "passed": v.get("codec_name") == "h264" and v.get("pix_fmt") == "yuv420p", "detail": f"{v.get('codec_name')} {v.get('pix_fmt')} {v.get('width')}x{v.get('height')}"},
        {"name": "audio_stream_aac_stereo_48k", "passed": a.get("codec_name") == "aac" and int(a.get("channels", 0)) == 2 and int(a.get("sample_rate", 0)) == 48000, "detail": f"{a.get('codec_name')} {a.get('channels')}ch {a.get('sample_rate')}Hz"},
        {"name": "duration_matches_timing", "passed": abs(dur - expected) < 0.25, "detail": f"video={dur:.2f}s timing={expected:.2f}s"},
        {"name": "loudness_-14lufs_tolerance", "passed": loud["integrated_lufs"] is not None and -15.5 <= loud["integrated_lufs"] <= -13.0, "detail": f"{loud['integrated_lufs']} LUFS"},
        {"name": "true_peak_-1.0dbtp_or_lower", "passed": loud["true_peak_dbfs"] is not None and loud["true_peak_dbfs"] <= -1.0, "detail": f"{loud['true_peak_dbfs']} dBFS"},
        {"name": "flash_safety_heuristic", "passed": bool(flash.get("passed")), "detail": f"reversals={flash.get('luminance_reversals')} ({flash.get('reversals_per_min')}/min) max_rev={flash.get('max_reversal_delta')} rev_area={flash.get('max_reversal_area_fraction')}"},
    ]
    for c in checks:
        c["passed"] = bool(c["passed"])
    report = {
        "video": os.path.abspath(args.video), "size_bytes": os.path.getsize(args.video),
        "streams": {"video": v, "audio": a}, "duration_sec": dur, "expected_duration_sec": expected,
        "bitrate": probe.get("format", {}).get("bit_rate"),
        "loudness": loud, "flash_scan": flash, "contact_sheet": contact,
        "checks": checks, "passed": bool(all(c["passed"] for c in checks)),
        "not_automated_here": ["subjective visual polish", "voice timbre/pronunciation by ear", "educational accuracy (see claims/QA review)", "caption legibility by human review"],
    }
    os.makedirs(os.path.dirname(os.path.abspath(args.out)), exist_ok=True)
    with open(args.out, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"[qa_video] {os.path.basename(args.video)}: {dur:.2f}s, {v.get('width')}x{v.get('height')}, {loud['integrated_lufs']} LUFS, peak {loud['true_peak_dbfs']} dBFS, flash_pass={flash.get('passed')}, passed={report['passed']}")
    for c in checks:
        if not c["passed"]:
            print("  [FAIL]", c["name"], "-", c["detail"])
    if not report["passed"]:
        sys.exit(2)


if __name__ == "__main__":
    main()
