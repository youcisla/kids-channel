#!/usr/bin/env python
"""Convert ElevenLabs MP3 lines into the TTS cache layout expected by studio_audio.py --skip-tts."""
import sys, os, json, hashlib, subprocess

def sha1(s):
    return hashlib.sha1(s.encode("utf-8")).hexdigest()[:16]

def main():
    spec_path = sys.argv[1]
    src_dir = sys.argv[2]
    out_dir = sys.argv[3]
    spec = json.load(open(spec_path, encoding="utf-8"))
    voices = spec.get("audio", {}).get("voices", {})
    cache = os.path.join(out_dir, "_tts_cache")
    os.makedirs(cache, exist_ok=True)
    n = 0
    for sc in spec.get("scenes", []):
        for b in sc.get("beats", []):
            if b.get("kind") != "say":
                continue
            vc = voices.get(b["speaker"]) or voices.get("narrator") or {"engine": "kokoro", "voice": "af_heart", "speed": 1.0, "pitch": 1.0}
            key = sha1(f"{vc.get('engine','kokoro')}|{vc['voice']}|{vc.get('speed',1.0)}|{vc.get('pitch',1.0)}|{b['text']}")
            src = os.path.join(src_dir, b["id"] + ".mp3")
            if not os.path.exists(src):
                raise SystemExit(f"missing ElevenLabs line {src}")
            dst = os.path.join(cache, key + ".wav")
            subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", src, "-ar", "48000", "-ac", "1", "-c:a", "pcm_s16le", dst], check=True)
            n += 1
            print(f"[eleven-cache] {b['id']} -> {os.path.basename(dst)}")
    print(f"[eleven-cache] {n} lines ready in {cache}")

if __name__ == "__main__":
    main()
