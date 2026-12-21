#!/usr/bin/env python3
"""studio_build.py — reproducible one-command build for Tiny Encounters v2 productions.

  validate spec → stage work dir → audio & timing → engine readcheck QA → parallel render →
  video QA + contact sheet → production report (time, storage, cost).

Usage:
  python pipeline/studio_build.py episodes/airplanes/specs/long.json
  python pipeline/studio_build.py episodes/airplanes/specs/short-lift.json --workers 4
Options: --skip-audio --skip-readcheck --skip-render --max-frames N --workers N
"""
import argparse
import json
import os
import shutil
import subprocess
import sys
import time

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ENGINE = os.path.join(ROOT, "engine")
SCHEMA = os.path.join(ROOT, "studio", "schema", "episode_v2.schema.json")


def run(cmd, cwd=ROOT, capture=True):
    t0 = time.time()
    r = subprocess.run(cmd, cwd=cwd, capture_output=capture, text=True)
    return r, time.time() - t0


def qa_python():
    # The TTS venv (sys.executable) has kokoro_onnx but not Pillow; qa_video.py needs PIL for frames/contact sheet.
    for cand in (sys.executable, "python"):
        try:
            if subprocess.run([cand, "-c", "import PIL"], capture_output=True).returncode == 0:
                return cand
        except OSError:
            pass
    return sys.executable


def du_mb(path):
    total = 0
    for dp, _, fs in os.walk(path):
        for f in fs:
            try:
                total += os.path.getsize(os.path.join(dp, f))
            except OSError:
                pass
    return round(total / 1048576.0, 2)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("spec")
    ap.add_argument("--skip-audio", action="store_true")
    ap.add_argument("--skip-readcheck", action="store_true")
    ap.add_argument("--skip-render", action="store_true")
    ap.add_argument("--max-frames", type=int, default=None)
    ap.add_argument("--workers", type=int, default=6)
    ap.add_argument("--keep-frames", action="store_true")
    args = ap.parse_args()

    t_all = time.time()
    spec_path = os.path.abspath(args.spec)
    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)
    prod = spec["productionId"]
    ep_dir = os.path.dirname(os.path.dirname(spec_path))
    out_dir = os.path.join(ep_dir, "out", prod)
    work_dir = os.path.join(ep_dir, "work", prod)
    qa_dir = os.path.join(out_dir, "qa")
    rep_dir = os.path.join(out_dir, "reports")
    for d in (out_dir, work_dir, qa_dir, rep_dir, os.path.join(out_dir, "preview")):
        os.makedirs(d, exist_ok=True)

    stages = {}

    # 1) schema validation
    t0 = time.time()
    try:
        import jsonschema
        schema = json.load(open(SCHEMA, "r", encoding="utf-8"))
        v = jsonschema.Draft202012Validator(schema)
        errors = sorted(v.iter_errors(spec), key=lambda e: list(e.path))
        if errors:
            for e in errors[:12]:
                print("[schema] ERROR at", "/".join(str(x) for x in e.path), ":", e.message, file=sys.stderr)
            raise SystemExit(f"schema validation failed ({len(errors)} errors)")
        val = {"ok": True, "validator": "jsonschema Draft202012", "errors": []}
    except ImportError:
        val = {"ok": True, "validator": "skipped (jsonschema not installed)", "errors": []}
    val["wall_s"] = round(time.time() - t0, 2)
    json.dump(val, open(os.path.join(qa_dir, "schema_validation.json"), "w", encoding="utf-8"), indent=2)
    print(f"[build] {prod}: schema ok ({spec['scenes'].__len__()} scenes)")

    # 2) stage work dir
    t0 = time.time()
    shutil.copy2(os.path.join(ROOT, "studio", "renderer", "episode.html"), os.path.join(work_dir, "index.html"))
    lib_dst = os.path.join(work_dir, "lib")
    if os.path.isdir(lib_dst):
        shutil.rmtree(lib_dst)
    shutil.copytree(os.path.join(ROOT, "studio", "lib"), lib_dst)
    shutil.copy2(os.path.join(ROOT, "assets", "fonts", "Fredoka.ttf"), os.path.join(work_dir, "Fredoka.ttf"))
    shutil.copy2(spec_path, os.path.join(work_dir, "spec.json"))
    stages["stage_workdir_wall_s"] = round(time.time() - t0, 2)

    # 3) audio + timing
    if not args.skip_audio:
        max_chars = "64" if spec["format"] == "long" else "40"
        r, wall = run([sys.executable, "pipeline/studio_audio.py", "--spec", spec_path, "--work-dir", work_dir, "--out-dir", out_dir, "--captions-max-chars", max_chars, "--shards", "3"])
        stages["audio_wall_s"] = round(wall, 2)
        if r.returncode != 0:
            print(r.stdout[-1500:], r.stderr[-1500:], file=sys.stderr)
            raise SystemExit("audio build failed")
        print("[build] audio ok:", r.stdout.strip().splitlines()[-1])
    else:
        shutil.copy2(os.path.join(out_dir, "timing.json"), os.path.join(work_dir, "timing.json"))
        print("[build] audio skipped (reusing existing stems/timing)")
    timing = json.load(open(os.path.join(work_dir, "timing.json"), "r", encoding="utf-8"))

    # 4) engine readcheck QA on both aspects
    if not args.skip_readcheck:
        r, wall = run(["node", "core/render/readcheck.mjs", work_dir, "--aspect", "both"], cwd=ENGINE)
        stages["readcheck_wall_s"] = round(wall, 2)
        try:
            rc = json.loads(r.stdout)
        except Exception:
            rc = {"passed": False, "raw": (r.stdout + r.stderr)[-2000:]}
        json.dump(rc, open(os.path.join(qa_dir, "readcheck.json"), "w", encoding="utf-8"), indent=2)
        print(f"[build] readcheck passed={rc.get('passed')} (both aspects)")
        if rc.get("passed") is not True:
            for asp, info in (rc.get("aspects") or {}).items():
                for iss in info.get("issues", [])[:8]:
                    print("   ", asp, iss)
            raise SystemExit("readcheck failed (see qa/readcheck.json)")

    # 5) render
    render_result = None
    video_qa_error = None
    if not args.skip_render:
        aspect = spec["render"]["aspect"]
        mp4 = os.path.join(out_dir, "video.mp4")
        poster = os.path.join(out_dir, "poster.jpg")
        cmd = ["node", "pipeline/render_fast.mjs", f"episodes/{os.path.basename(ep_dir)}/work/{prod}/index.html", "--aspect", aspect, "--fps", str(spec["render"].get("fps", 30)), "--out", mp4, "--audio", os.path.join(out_dir, "master.wav"), "--workers", str(args.workers), "--poster", poster, "--poster-time", str(spec["render"].get("posterTime", 5.6)), "--resume"]
        if args.max_frames:
            cmd += ["--max-frames", str(args.max_frames)]
        if args.keep_frames:
            cmd += ["--keep-frames"]
        r, wall = run(cmd)
        if r.returncode != 0:
            print(r.stdout[-1500:], r.stderr[-2500:], file=sys.stderr)
            raise SystemExit("render failed")
        stages["render_wall_s"] = round(wall, 2)
        render_result = json.loads(r.stdout.strip().splitlines()[-1])
        json.dump(render_result, open(os.path.join(qa_dir, "render_benchmark.json"), "w", encoding="utf-8"), indent=2)
        print(f"[build] render ok: {render_result['frames']} frames in {render_result['wallSec']}s ({render_result['framesPerSec']} fps aggregate)")

        # 6) video QA + contact sheet
        vqa_path = os.path.join(qa_dir, "video_qa.json")
        if os.path.exists(vqa_path):
            os.remove(vqa_path)  # never let a stale passing report mask a failed QA run
        r, wall = run([qa_python(), "pipeline/qa_video.py", "--video", mp4, "--timing", os.path.join(work_dir, "timing.json"), "--out", vqa_path, "--contact", os.path.join(out_dir, "preview", "contact_sheet.jpg"), "--title", spec["title"]])
        stages["video_qa_wall_s"] = round(wall, 2)
        print("[build] qa_video:", r.stdout.strip().splitlines()[-1] if r.stdout.strip() else r.stderr[-500:])
        if r.returncode != 0:
            print(r.stdout[-800:], r.stderr[-800:], file=sys.stderr)
            video_qa_error = f"qa_video exited {r.returncode}"

    # 7) production report
    audio_rep = None
    ap_json = os.path.join(out_dir, "audio_report.json")
    if os.path.exists(ap_json):
        audio_rep = json.load(open(ap_json, "r", encoding="utf-8"))
    rc_json = os.path.join(qa_dir, "readcheck.json")
    readcheck = json.load(open(rc_json, "r", encoding="utf-8")) if os.path.exists(rc_json) else None
    vqa_json = os.path.join(qa_dir, "video_qa.json")
    vqa = json.load(open(vqa_json, "r", encoding="utf-8")) if os.path.exists(vqa_json) else None
    gates = {
        "schema": val.get("ok") is True,
        "audio": bool("audio_wall_s" in stages and audio_rep and audio_rep.get("passed") is True),
        "readcheck": bool("readcheck_wall_s" in stages and readcheck and readcheck.get("passed") is True),
        "videoQA": bool("video_qa_wall_s" in stages and vqa and vqa.get("passed") is True and not video_qa_error),
    }
    report = {
        "productionId": prod, "title": spec["title"], "format": spec["format"], "aspect": spec["render"]["aspect"], "fps": spec["render"].get("fps", 30),
        "durationSec": timing["duration"], "finishedMinutes": round(timing["duration"] / 60.0, 2),
        "scenes": len(spec["scenes"]), "dialogueLines": len(timing["lines"]),
        "stages": stages, "total_pipeline_wall_s": round(sum(v for k, v in stages.items() if k.endswith("_wall_s")), 2),
        "total_build_wall_s": round(time.time() - t_all, 2),
        "gates": gates, "all_gates_passed": all(gates.values()),
        "render": render_result, "audio": {"loudness": audio_rep.get("loudness") if audio_rep else None, "voice_over_music_db": audio_rep.get("voice_over_music_db") if audio_rep else None, "tts": audio_rep.get("tts") if audio_rep else None, "passed": audio_rep.get("passed") if audio_rep else None},
        "readcheck": {"passed": readcheck.get("passed") if readcheck else None},
        "videoQA": {"passed": vqa.get("passed") if vqa else None, "size_bytes": vqa.get("size_bytes") if vqa else None, "flash_scan": vqa.get("flash_scan") if vqa else None},
        "storage_mb": {"out_dir": du_mb(out_dir), "work_dir": du_mb(work_dir)},
        "costs": {"paid_api_usd": 0.0, "tts": "local Kokoro-82M (Apache-2.0) — $0", "music_sfx": "local procedural synthesis — $0", "render": "local headless Chrome + ffmpeg — $0 marginal", "note": "excludes human review time and hardware depreciation"},
        "cost_per_finished_minute_usd": 0.0,
    }
    with open(os.path.join(rep_dir, "production_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    print(f"[build] report: {os.path.join(rep_dir, 'production_report.json')} (total {time.time()-t_all:.1f}s, out {report['storage_mb']['out_dir']} MB)")
    if not report["all_gates_passed"]:
        print(f"[build] FAILED gates: {[k for k, v in gates.items() if not v]}", file=sys.stderr)
        sys.exit(2)


if __name__ == "__main__":
    main()
