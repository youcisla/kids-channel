#!/usr/bin/env python3
"""studio_audio.py — Tiny Encounters v2 audio + timing builder.

Reads a production spec (schema v2), lays out a narrative-driven timeline (no fixed musical bars),
synthesizes multi-character voice lines with local Kokoro-82M (Apache-2.0, cached), builds music /
ambience / Foley stems, mixes + masters to -14 LUFS, writes timing.json (absolute timings, caption
cues with word-level estimates, talk envelopes) and an audio QA report.

Usage:
  python pipeline/studio_audio.py --spec episodes/airplanes/specs/long.json --work-dir episodes/airplanes/work/long --out-dir episodes/airplanes/out/long
"""
import argparse
import hashlib
import json
import os
import re
import shutil
import subprocess
import sys
import time
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
sys.path.insert(0, HERE)
from studio_music import build_score, build_ambience, build_sfx, write_wav  # noqa: E402

SR = 48000
KOKORO_VENV_PY = "C:/Users/Y.CHEHBOUB/AppData/Local/ffpmeg-kokoro-venv/Scripts/python.exe"
KOKORO_MODEL = "C:/Users/Y.CHEHBOUB/.cache/hyperframes/tts/models/kokoro-v1.0.onnx"
KOKORO_VOICES = "C:/Users/Y.CHEHBOUB/.cache/hyperframes/tts/voices/voices-v1.0.bin"

DEFAULT_VOICES = {
    "milo": {"voice": "am_puck", "speed": 1.07, "pitch": 1.0, "engine": "kokoro", "license": "Apache-2.0 (Kokoro-82M)"},
    "tilly": {"voice": "af_bella", "speed": 0.96, "pitch": 1.0, "engine": "kokoro", "license": "Apache-2.0 (Kokoro-82M)"},
    "zuzu": {"voice": "af_sky", "speed": 1.1, "pitch": 1.06, "engine": "kokoro", "license": "Apache-2.0 (Kokoro-82M)"},
    "gale": {"voice": "bm_george", "speed": 0.9, "pitch": 0.94, "engine": "kokoro", "license": "Apache-2.0 (Kokoro-82M)"},
    "narrator": {"voice": "af_heart", "speed": 1.0, "pitch": 1.0, "engine": "kokoro", "license": "Apache-2.0 (Kokoro-82M)"},
}


def read_mono(path):
    with wave.open(path, "rb") as w:
        sr, ch, n = w.getframerate(), w.getnchannels(), w.getnframes()
        raw = w.readframes(n)
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch > 1:
        a = a.reshape(-1, ch)[:, 0]
    return a, sr


def read_stereo(path):
    with wave.open(path, "rb") as w:
        sr, ch = w.getframerate(), w.getnchannels()
        raw = w.readframes(w.getnframes())
    a = np.frombuffer(raw, dtype=np.int16).astype(np.float64) / 32768.0
    if ch == 1:
        return np.stack([a, a], axis=-1), sr
    return a.reshape(-1, ch)[:, :2], sr


def estimate_words(text, start, dur):
    tokens = re.findall(r"\S+", text)
    ws = []
    for w in tokens:
        letters = len(re.sub(r"[^A-Za-z0-9]", "", w)) or 1
        ws.append(letters + (1.4 if re.search(r"[,;:.!?]$", w) else 0.0))
    total = sum(ws) or 1.0
    lead = min(0.05, dur * 0.04)
    usable = max(0.05, dur - lead * 1.6)
    t = start + lead
    out = []
    for w, wgt in zip(tokens, ws):
        d = usable * wgt / total
        out.append({"text": w, "start": round(t, 3), "end": round(t + d, 3)})
        t += d
    return out


def make_cues(line_id, text, caption, start, end, words, max_chars=58):
    if caption and caption.strip() and caption.strip() != text.strip():
        return [{"start": round(start, 3), "end": round(end, 3), "text": caption.strip(), "words": estimate_words(caption.strip(), start, end - start)}]
    # 1) group words into sentences so a cue never starts mid-sentence when it can fit whole
    groups, cur = [], []
    for w in words:
        cur.append(w)
        if re.search(r"[.!?][\"')\]]?$", w["text"]):
            groups.append(cur)
            cur = []
    if cur:
        groups.append(cur)
    # 2) split overly long sentences by max_chars, preferring breaks after punctuation
    chunks = []
    for g in groups:
        if len(" ".join(x["text"] for x in g)) <= max_chars:
            chunks.append(g)
            continue
        cur = []
        for w in g:
            cand = cur + [w]
            if len(" ".join(x["text"] for x in cand)) > max_chars and cur:
                cut = len(cur)
                for j in range(len(cur) - 1, max(-1, len(cur) - 7), -1):
                    if re.search(r"[,;:][\"')\]]?$", cur[j]["text"]):
                        cut = j + 1
                        break
                chunks.append(cur[:cut])
                cur = cur[cut:] + [w]
            else:
                cur = cand
        if cur:
            chunks.append(cur)
    cues = []
    for ch in chunks:
        if not ch:
            continue
        cues.append({"start": round(ch[0]["start"], 3), "end": round(min(end, ch[-1]["end"] + 0.05), 3), "text": " ".join(x["text"] for x in ch), "words": ch})
    # never let consecutive cues overlap (keep a 10 ms gap; players may stack overlapping cues)
    for i in range(len(cues) - 1):
        cues[i]["end"] = round(min(cues[i]["end"], cues[i + 1]["start"] - 0.01), 3)
        if cues[i]["end"] <= cues[i]["start"]:
            cues[i]["end"] = round(cues[i + 1]["start"], 3)
    return cues


def talk_envelope(mono, sr):
    hop = sr // 12
    n = max(1, len(mono) // hop)
    rms = np.array([float(np.sqrt(np.mean(mono[i * hop:(i + 1) * hop] ** 2))) if (i + 1) * hop <= len(mono) else 0.0 for i in range(n)])
    p95 = float(np.percentile(rms, 95)) if n else 1.0
    if p95 < 1e-6:
        return [0.0] * max(1, n)
    env = np.clip((rms / p95) ** 0.55, 0, 1)
    return [round(float(x), 3) for x in env]


def sha1(s):
    return hashlib.sha1(s.encode("utf-8")).hexdigest()[:16]


def ffmpeg_master(in_wav, out_wav):
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", in_wav, "-af", "loudnorm=I=-14:TP=-1.5:LRA=11:linear=true", "-ar", str(SR), "-ac", "2", "-c:a", "pcm_s16le", out_wav], check=True)


def measure_loudness(path):
    r = subprocess.run(["ffmpeg", "-hide_banner", "-nostats", "-i", path, "-filter_complex", "ebur128=peak=true", "-f", "null", "-"], capture_output=True, text=True)
    out = r.stderr
    I = [float(x) for x in re.findall(r"\bI:\s+(-?[\d.]+)\s+LUFS", out)]
    TP = [float(x) for x in re.findall(r"Peak:\s+(-?[\d.]+)\s+dBFS", out)]
    LRA = [float(x) for x in re.findall(r"LRA:\s+(-?[\d.]+)\s+LU", out)]
    return {"integrated_lufs": I[-1] if I else None, "true_peak_dbfs": TP[-1] if TP else None, "lra_lu": LRA[-1] if LRA else None}


def long_path(p):
    return os.path.abspath(p)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--spec", required=True)
    ap.add_argument("--work-dir", required=True)
    ap.add_argument("--out-dir", required=True)
    ap.add_argument("--shards", type=int, default=3)
    ap.add_argument("--kokoro-python", default=KOKORO_VENV_PY)
    ap.add_argument("--skip-tts", action="store_true", help="reuse cached TTS only (fail if a line is missing)")
    ap.add_argument("--captions-max-chars", type=int, default=58)
    args = ap.parse_args()

    t_start = time.time()
    spec_path = long_path(args.spec)
    work_dir = long_path(args.work_dir)
    out_dir = long_path(args.out_dir)
    os.makedirs(work_dir, exist_ok=True)
    os.makedirs(out_dir, exist_ok=True)
    for sub in ("voice_lines", "voice_by_speaker"):
        os.makedirs(os.path.join(out_dir, sub), exist_ok=True)

    with open(spec_path, "r", encoding="utf-8") as f:
        spec = json.load(f)

    voice_cfg = dict(DEFAULT_VOICES)
    for k, v in (spec.get("audio", {}).get("voices") or {}).items():
        voice_cfg[k] = {**voice_cfg.get(k, {}), **v}
    audio_profile = spec.get("audio", {}).get("profile", "music_voice_sfx")
    default_mood = spec.get("audio", {}).get("defaultMood", "adventure")

    # ------------------------------------------------------------------ 1. collect beats
    scenes = spec.get("scenes", [])
    say_beats = []
    for sc in scenes:
        for b in sc.get("beats", []):
            if b.get("kind") == "say":
                if not b.get("id"):
                    raise SystemExit(f"beat in scene {sc['id']} is missing an id")
                say_beats.append({**b, "sceneId": sc["id"]})
    ids = [b["id"] for b in say_beats]
    if len(ids) != len(set(ids)):
        raise SystemExit("duplicate dialogue beat ids found")

    # ------------------------------------------------------------------ 2. TTS (cached, sharded)
    cache_dir = os.path.join(out_dir, "_tts_cache")
    tts_tmp = os.path.join(out_dir, "_tts_tmp")
    os.makedirs(cache_dir, exist_ok=True)
    os.makedirs(tts_tmp, exist_ok=True)
    jobs, job_paths = [], {}
    for b in say_beats:
        vc = voice_cfg.get(b["speaker"], DEFAULT_VOICES["narrator"])
        key = sha1(f"{vc.get('engine','kokoro')}|{vc['voice']}|{vc.get('speed',1.0)}|{vc.get('pitch',1.0)}|{b['text']}")
        cached = os.path.join(cache_dir, key + ".wav")
        job_paths[b["id"]] = cached
        if not os.path.exists(cached):
            if args.skip_tts:
                raise SystemExit(f"[tts] --skip-tts set but cache miss for line {b['id']}")
            jobs.append({"id": key, "text": b["text"], "voice": vc["voice"], "speed": vc.get("speed", 1.0)})

    tts_metrics = {"provider": "kokoro-onnx (Kokoro-82M, Apache-2.0)", "lines_total": len(say_beats), "lines_synthesized": len(jobs), "lines_cached": len(say_beats) - len(jobs), "shards": 0, "wall_s": 0.0, "gen_s": 0.0}
    if jobs:
        t0 = time.time()
        job_file = os.path.join(tts_tmp, "jobs.json")
        with open(job_file, "w", encoding="utf-8") as f:
            json.dump({"model": KOKORO_MODEL, "voices": KOKORO_VOICES, "jobs": jobs}, f)
        n = max(1, min(args.shards, len(jobs)))
        procs = []
        for i in range(n):
            cmd = [args.kokoro_python, os.path.join(HERE, "kokoro_batch.py"), "--jobs", job_file, "--out-dir", cache_dir, "--shard", f"{i}/{n}"]
            env = dict(os.environ)
            env.setdefault("OMP_NUM_THREADS", str(max(1, (os.cpu_count() or 4) // n)))
            procs.append(subprocess.Popen(cmd, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True, env=env))
        gen_s = 0.0
        for i, p in enumerate(procs):
            out, _ = p.communicate()
            if p.returncode != 0:
                print(out[-2000:], file=sys.stderr)
                raise SystemExit(f"[tts] kokoro shard {i} failed")
            idx_path = os.path.join(cache_dir, f"index_{i}.json")
            if os.path.exists(idx_path):
                with open(idx_path) as f:
                    idx = json.load(f)
                for j in idx.get("jobs", []):
                    if j.get("ok"):
                        gen_s += j.get("gen_s", 0.0)
                    else:
                        raise SystemExit(f"[tts] line {j.get('id')} failed: {j.get('error')}")
        tts_metrics.update({"shards": n, "wall_s": round(time.time() - t0, 2), "gen_s": round(gen_s, 2)})
        print(f"[tts] synthesized {len(jobs)} new lines in {time.time()-t0:.1f}s across {n} shards")

    # ------------------------------------------------------------------ 3. convert to 48k mono stems per line
    line_audio = {}
    line_dur = {}
    for b in say_beats:
        vc = voice_cfg.get(b["speaker"], DEFAULT_VOICES["narrator"])
        src = job_paths[b["id"]]
        dst = os.path.join(out_dir, "voice_lines", f"{b['id']}.wav")
        pitch = float(vc.get("pitch", 1.0))
        af = ["-ar", str(SR), "-ac", "1"]
        if abs(pitch - 1.0) > 0.001:
            af = ["-af", f"asetrate=24000*{pitch:.4f},atempo={1.0/pitch:.4f},aresample={SR}", "-ac", "1"]
        subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, *af, "-c:a", "pcm_s16le", dst], check=True)
        a, sr = read_mono(dst)
        if sr != SR:
            raise SystemExit(f"[tts] unexpected sample rate for {b['id']}: {sr}")
        # tiny edge fades
        fade = int(0.006 * SR)
        if len(a) > 2 * fade:
            a[:fade] *= np.linspace(0, 1, fade)
            a[-fade:] *= np.linspace(1, 0, fade)
        line_audio[b["id"]] = a
        line_dur[b["id"]] = len(a) / SR

    # ------------------------------------------------------------------ 4. narrative timeline layout
    cursor = 0.0
    t_scenes, t_lines, t_pauses = [], [], []
    line_by_id = {}
    for sc in scenes:
        lead = float(sc.get("leadIn", 0.9))
        tail = float(sc.get("tailGap", 0.65))
        gap_default = float(sc.get("gapAfter", 0.36))
        s_start = round(cursor, 3)
        cursor = s_start + lead
        for b in sc.get("beats", []):
            kind = b.get("kind")
            if kind == "say":
                dur = line_dur[b["id"]]
                start = round(cursor, 3)
                end = round(start + dur, 3)
                words = estimate_words(b["text"], start, dur)
                cues = make_cues(b["id"], b["text"], b.get("caption"), start, end, words, args.captions_max_chars)
                line = {
                    "id": b["id"], "sceneId": sc["id"], "speaker": b["speaker"], "text": b["text"],
                    "start": start, "end": end, "dur": round(dur, 3),
                    "words": words, "cues": cues, "talkEnv": talk_envelope(line_audio[b["id"]], SR),
                    "timingMethod": "char-weight-estimate",
                }
                if b.get("caption"):
                    line["caption"] = b["caption"]
                if b.get("emote"):
                    line["emote"] = b["emote"]
                if b.get("gesture"):
                    line["gesture"] = b["gesture"]
                if b.get("pose"):
                    line["pose"] = b["pose"]
                if b.get("answer"):
                    line["answer"] = b["answer"]
                    if b.get("answerY") is not None:
                        line["answerY"] = b["answerY"]
                if b.get("music") is not None:
                    pass
                t_lines.append(line)
                line_by_id[b["id"]] = line
                cursor = end + float(b.get("gapAfter", gap_default))
            elif kind == "pause":
                dur = float(b.get("dur", 2.5))
                start = round(cursor, 3)
                end = round(start + dur, 3)
                p = {"id": b["id"], "sceneId": sc["id"], "start": start, "end": end, "prompt": b.get("prompt", "Think about it!"), "hint": b.get("hint", "Pause and think!")}
                if b.get("y") is not None:
                    p["y"] = b["y"]
                t_pauses.append(p)
                cursor = end
            elif kind == "beat":
                cursor += float(b.get("dur", 0.8))
            else:
                raise SystemExit(f"unknown beat kind in scene {sc['id']}: {kind}")
        cursor = round(cursor - gap_default + tail, 3) if sc.get("beats") else round(s_start + lead, 3)
        t_scenes.append({"id": sc["id"], "start": s_start, "end": round(cursor, 3), "environment": sc.get("environment", "meadow")})
    duration = round(cursor, 3)
    # sanity: lines inside their scenes
    for l in t_lines:
        sc = next(s for s in t_scenes if s["id"] == l["sceneId"])
        if l["start"] < sc["start"] or l["end"] > sc["end"] + 0.001:
            raise SystemExit(f"line {l['id']} falls outside scene {sc['id']}")
    timing = {
        "schemaVersion": "2.0", "productionId": spec.get("productionId"), "duration": duration, "fps": spec.get("render", {}).get("fps", 30), "sampleRate": SR,
        "scenes": t_scenes, "lines": t_lines, "pauses": t_pauses,
        "anchors": {"scenes": {s["id"]: {"start": s["start"], "end": s["end"]} for s in t_scenes}, "lines": {k: {"start": v["start"], "end": v["end"]} for k, v in line_by_id.items()}, "pauses": {p["id"]: {"start": p["start"], "end": p["end"]} for p in t_pauses}},
    }
    for dst_dir in (out_dir, work_dir):
        with open(os.path.join(dst_dir, "timing.json"), "w", encoding="utf-8") as f:
            json.dump(timing, f, indent=2)
    # SRT sidecar
    def srt_time(sec):
        ms = max(0, int(round(sec * 1000)))
        h, ms = divmod(ms, 3600000); m, ms = divmod(ms, 60000); s, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{s:02d},{ms:03d}"
    with open(os.path.join(out_dir, "captions.srt"), "w", encoding="utf-8") as f:
        all_cues = [c for l in t_lines for c in l["cues"]]
        for i, c in enumerate(all_cues, 1):
            f.write(f"{i}\n{srt_time(c['start'])} --> {srt_time(c['end'])}\n{c['text']}\n\n")

    # ------------------------------------------------------------------ 5. stems: voice
    n_total = int(round(duration * SR))
    voice_full = np.zeros(n_total, dtype=np.float64)
    speaker_tracks = {}
    for l in t_lines:
        a = line_audio[l["id"]]
        i0 = int(round(l["start"] * SR))
        n = min(len(a), n_total - i0)
        voice_full[i0:i0 + n] += a[:n]
        sp = l["speaker"]
        if sp not in speaker_tracks:
            speaker_tracks[sp] = np.zeros(n_total, dtype=np.float64)
        speaker_tracks[sp][i0:i0 + n] += a[:n]
    vpeak = float(np.max(np.abs(voice_full))) or 1.0
    voice_norm = voice_full / vpeak * 0.92
    vst = np.stack([voice_norm, voice_norm], axis=-1)
    write_wav(os.path.join(out_dir, "voice_full.wav"), vst)
    for sp, tr in speaker_tracks.items():
        write_wav(os.path.join(out_dir, "voice_by_speaker", f"{sp}.wav"), np.stack([tr, tr], axis=-1))

    # ------------------------------------------------------------------ 6. music / ambience / sfx stems
    scene_moods = []
    for sc, tsc in zip(scenes, t_scenes):
        scene_moods.append({"start": tsc["start"], "end": tsc["end"], "mood": (sc.get("music", {}) or {}).get("mood", default_mood)})
    t0 = time.time()
    music = build_score(duration, scene_moods, default_mood)
    ambience = build_ambience(t_scenes, duration)
    music_wall = round(time.time() - t0, 2)
    # resolve sfx anchors
    def anchor_abs(ref, scene_id):
        if isinstance(ref, (int, float)):
            return t_scenes_by_id[scene_id]["start"] + float(ref) if scene_id else float(ref)
        if not ref:
            return 0.0
        kind, _, rest = str(ref).partition(":")
        sid, _, suffix = rest.partition(".")
        if kind == "line" and sid in line_by_id:
            return line_by_id[sid]["end" if suffix == "end" else "start"]
        if kind == "pause":
            p = next((x for x in t_pauses if x["id"] == sid), None)
            return (p["end"] if suffix == "end" else p["start"]) if p else 0.0
        if kind == "scene":
            s = t_scenes_by_id.get(sid)
            return (s["end"] if suffix == "end" else s["start"]) if s else 0.0
        return 0.0
    t_scenes_by_id = {s["id"]: s for s in t_scenes}
    sfx_cues = []
    for c in spec.get("sfxCues", []) or []:
        scene_id = c.get("scene")
        if scene_id is None:
            ref = str(c.get("at", ""))
            if ref.startswith("line:") and ref[5:].split(".")[0] in line_by_id:
                scene_id = line_by_id[ref[5:].split(".")[0]]["sceneId"]
            else:
                scene_id = None
        t_abs = anchor_abs(c.get("at"), scene_id) + float(c.get("offset", 0.0))
        sfx_cues.append({"t": t_abs, "sfx": c["sfx"], "gain": c.get("gain", 0.65), "pan": c.get("pan", 0.0)})
    sfx = build_sfx(sfx_cues, duration)
    # make lengths exact
    def fit(x):
        if len(x) < n_total:
            return np.pad(x, ((0, n_total - len(x)), (0, 0)))
        return x[:n_total]
    music, ambience, sfx = fit(music), fit(ambience), fit(sfx)
    write_wav(os.path.join(out_dir, "music.wav"), music)
    write_wav(os.path.join(out_dir, "ambience.wav"), ambience)
    write_wav(os.path.join(out_dir, "sfx.wav"), sfx)

    # ------------------------------------------------------------------ 7. duck + mix + master
    # voice-activity envelope (fast attack, slower release) for ducking
    hop = int(0.02 * SR)
    n_hops = n_total // hop + 1
    act = np.zeros(n_hops)
    for i in range(n_hops):
        seg = voice_norm[i * hop:(i + 1) * hop]
        act[i] = 1.0 if len(seg) and np.max(np.abs(seg)) > 0.02 else 0.0
    env = np.zeros(n_hops)
    ca = 1.0 / 5.0   # 100 ms attack at 20 ms hops
    cr = 1.0 / 14.0  # 280 ms release
    v = 0.0
    for i in range(n_hops):
        v += (act[i] - v) * (ca if act[i] > v else cr)
        env[i] = v
    duck_curve = np.repeat(10.0 ** ((-7.5 * env) / 20.0), hop)[:n_total]
    if len(duck_curve) < n_total:
        duck_curve = np.pad(duck_curve, (0, n_total - len(duck_curve)), constant_values=1.0)
    music_gain = 0.4
    sfx_gain = 0.85
    amb_gain = 0.9
    if audio_profile == "voice_only":
        music_gain = sfx_gain = amb_gain = 0.0
    elif audio_profile == "sfx_only":
        voice_norm = np.zeros_like(voice_norm)
    elif audio_profile == "music_voice":
        sfx_gain = amb_gain = 0.0
    premix = np.stack([voice_norm, voice_norm], axis=-1) + music * (duck_curve[:, None] * music_gain) + ambience * amb_gain + sfx * sfx_gain
    peak = float(np.max(np.abs(premix))) or 1.0
    if peak > 0.97:
        premix = premix / peak * 0.97
    premaster_wav = os.path.join(out_dir, "_premaster.wav")
    write_wav(premaster_wav, premix)
    master_wav = os.path.join(out_dir, "master.wav")
    ffmpeg_master(premaster_wav, master_wav)
    loud = measure_loudness(master_wav)
    master_arr, _ = read_stereo(master_wav)

    # ------------------------------------------------------------------ 8. audio QA report
    def rms(x):
        return float(np.sqrt(np.mean(x ** 2))) if len(x) else 0.0
    active_mask = np.repeat(env > 0.5, hop)[:n_total]
    if len(active_mask) < n_total:
        active_mask = np.pad(active_mask, (0, n_total - len(active_mask)))
    voice_rms = rms(voice_norm[active_mask]) if active_mask.any() else 0.0
    ducked_music = music[:, 0] * duck_curve * music_gain
    music_rms_active = rms(ducked_music[active_mask]) if active_mask.any() else 0.0
    ratio_db = round(20 * np.log10((voice_rms + 1e-9) / (music_rms_active + 1e-9)), 2) if voice_rms > 0 else None
    clip_pre = int(np.sum(np.abs(premix) >= 0.999))
    clip_master = int(np.sum(np.abs(master_arr) >= 0.999))
    # unexpected silence scan (excluding planned pauses)
    planned = np.zeros(n_total, dtype=bool)
    for p in t_pauses:
        planned[int(p["start"] * SR):int(p["end"] * SR)] = True
    active_loud = np.zeros(n_total, dtype=bool)
    for l in t_lines:
        active_loud[max(0, int((l["start"] - 0.3) * SR)): min(n_total, int((l["end"] + 0.3) * SR))] = True
    long_silences = []
    i = 0
    while i < n_total:
        if not active_loud[i] and not planned[i]:
            j = i
            while j < n_total and not active_loud[j] and not planned[j]:
                j += 1
            if (j - i) / SR > 4.0:
                long_silences.append({"start": round(i / SR, 2), "end": round(j / SR, 2), "seconds": round((j - i) / SR, 2)})
            i = j
        else:
            i += 1
    # caption sync checks
    sync_issues = []
    prev_start = -1
    prev_end = None
    n_cues = 0
    for l in t_lines:
        for c in l["cues"]:
            n_cues += 1
            if c["start"] < l["start"] - 0.05 or c["end"] > l["end"] + 0.15:
                sync_issues.append(f"cue outside line {l['id']}: '{c['text'][:30]}'")
            if c["start"] < prev_start - 0.01:
                sync_issues.append(f"cue order regression at '{c['text'][:30]}'")
            if prev_end is not None and c["start"] < prev_end - 0.005:
                sync_issues.append(f"caption overlap at '{c['text'][:30]}' ({prev_end:.3f} > {c['start']:.3f})")
            prev_start = c["start"]
            prev_end = c["end"]
            if c["words"] and abs(c["words"][0]["start"] - c["start"]) > 0.12:
                sync_issues.append(f"first word misaligned in '{c['text'][:30]}'")
    # speech rate stats
    words_total = sum(len(l["words"]) for l in t_lines)
    speech_s = sum(l["dur"] for l in t_lines)
    wpm = round(words_total / max(0.01, speech_s / 60.0), 1)
    max_wpm = 190 if spec.get("format") == "long" else 200
    checks = [
        {"name": "tts_all_lines", "passed": all(os.path.exists(p) for p in job_paths.values()), "detail": f"{len(say_beats)} lines"},
        {"name": "loudness_-14lufs_tolerance", "passed": loud["integrated_lufs"] is not None and -15.5 <= loud["integrated_lufs"] <= -13.0, "detail": f"{loud['integrated_lufs']} LUFS"},
        {"name": "true_peak_le_-1.0dbtp", "passed": loud["true_peak_dbfs"] is not None and loud["true_peak_dbfs"] <= -1.0, "detail": f"{loud['true_peak_dbfs']} dBFS"},
        {"name": "no_clipping", "passed": clip_pre == 0 and clip_master == 0, "detail": f"premaster={clip_pre} master={clip_master}"},
        {"name": "voice_above_music_when_speaking", "passed": (ratio_db is None) or audio_profile != "music_voice_sfx" or ratio_db >= 6.0, "detail": f"{ratio_db} dB"},
        {"name": "caption_sync", "passed": len(sync_issues) == 0, "detail": f"{n_cues} cues, issues={len(sync_issues)}"},
        {"name": "speech_rate_guideline", "passed": wpm <= max_wpm, "detail": f"{wpm} wpm (guideline <= {max_wpm} wpm for {spec.get('format')})"},
        {"name": "no_unexpected_long_silence", "passed": len(long_silences) == 0, "detail": f"{len(long_silences)} gap(s) > 4s outside dialogue/pauses"},
    ]
    for c in checks:
        c["passed"] = bool(c["passed"])
        c["detail"] = str(c["detail"])
    report = {
        "productionId": spec.get("productionId"), "duration": duration, "sampleRate": SR, "profile": audio_profile,
        "voices": {k: {"voice": v["voice"], "speed": v.get("speed", 1.0), "pitch": v.get("pitch", 1.0), "license": v.get("license")} for k, v in voice_cfg.items()},
        "tts": tts_metrics,
        "loudness": loud,
        "clipping": {"premaster_samples": clip_pre, "master_samples": clip_master},
        "voice_over_music_db": ratio_db,
        "speech": {"lines": len(t_lines), "words": words_total, "speech_seconds": round(speech_s, 2), "words_per_minute": wpm, "cues": n_cues, "pauses": len(t_pauses)},
        "long_silences": long_silences,
        "caption_sync_issues": sync_issues[:20],
        "stems": {"voice_full": "voice_full.wav", "voice_by_speaker": sorted(os.listdir(os.path.join(out_dir, "voice_by_speaker"))), "voice_lines_dir": "voice_lines/", "music": "music.wav", "ambience": "ambience.wav", "sfx": "sfx.wav", "master": "master.wav"},
        "timing_method": "word timing = character-weight estimate within measured TTS line duration (not forced alignment)",
        "music_synthesis_wall_s": music_wall,
        "build_wall_s": round(time.time() - t_start, 2),
        "checks": checks,
        "passed": bool(all(c["passed"] for c in checks)),
    }
    with open(os.path.join(out_dir, "audio_report.json"), "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)
    os.remove(premaster_wav)
    shutil.rmtree(tts_tmp, ignore_errors=True)
    print(f"[audio] {spec.get('productionId')}: {duration:.1f}s, {len(t_lines)} lines ({words_total} words), cues={n_cues}, loud={loud['integrated_lufs']} LUFS, peak={loud['true_peak_dbfs']} dBFS, voice-over-music={ratio_db} dB, passed={report['passed']}")
    for c in checks:
        if not c["passed"]:
            print(f"[audio][FAIL] {c['name']}: {c['detail']}")
    if not report["passed"]:
        sys.exit(2)


if __name__ == "__main__":
    main()
