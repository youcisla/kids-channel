#!/usr/bin/env python3
"""Usage: tts_eleven.py S1E04 | L1   (needs ELEVENLABS_API_KEY in the environment)
Writes NN_name.mp3 and NN_name.json (character timings) per line, plus lines.json."""
import base64, json, os, re, sys, pathlib, urllib.request, urllib.error
DOCS = pathlib.Path(__file__).resolve().parents[2] / "docs" / "almost-got-me"
NAMES = {"H": "hook", "P": "promise", "C": "chase", "T": "tell", "D": "action", "Q": "quiz", "R": "rule", "E": "cta"}

def lines(ep):
    long = ep.upper().startswith("L")
    num = int(re.sub(r"\D", "", ep.upper().split("E")[-1] if not long else ep))
    head = f"# L{num} " if long else f"# {num:02d} "
    out, on = [], False
    for row in (DOCS / ("speech_long.txt" if long else "speech_shorts.txt")).read_text(encoding="utf-8").splitlines():
        if row.startswith("# "):
            on = row.startswith(head)
        elif on and ":" in row:
            tag, tts = row.split(":", 1)
            text = re.sub(r"\[[^\]]*\]\s*", "", tts).strip()
            out.append({"id": f"{len(out)+1:02d}_{NAMES[tag[0]]}", "tts": tts.strip(), "text": text})
    if not out:
        sys.exit(f"no speech found for {ep}")
    return out

def main():
    ep = sys.argv[1]
    cfg = json.loads((DOCS / "voice.json").read_text())
    dest = DOCS.parents[1] / "almost-got-me" / "episodes" / ep.lower() / "audio" / "eleven_v2"
    dest.mkdir(parents=True, exist_ok=True)
    todo = lines(ep)
    (dest / "lines.json").write_text(json.dumps(todo, indent=1), encoding="utf-8")
    if "--dry-run" in sys.argv:
        print(len(todo), "lines,", sum(len(x["tts"]) for x in todo), "characters")
        return
    key = os.environ["ELEVENLABS_API_KEY"]
    url = f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}/with-timestamps?output_format={cfg['output_format']}"
    for line in todo:
        mp3 = dest / f"{line['id']}.mp3"
        stamp = dest / f"{line['id']}.json"
        if mp3.exists() and stamp.exists() and json.loads(stamp.read_text())["tts"] == line["tts"]:
            continue  # already paid for
        body = json.dumps({"text": line["tts"], "model_id": cfg["model_id"], "seed": cfg["seed"],
                           "voice_settings": cfg["voice_settings"]}).encode()
        req = urllib.request.Request(url, body, {"xi-api-key": key, "Content-Type": "application/json"})
        try:
            with urllib.request.urlopen(req, timeout=120) as r:
                data = json.load(r)
        except urllib.error.HTTPError as e:
            sys.exit(f"ElevenLabs {e.code}: {e.read().decode()[:400]}")
        mp3.write_bytes(base64.b64decode(data["audio_base64"]))
        stamp.write_text(json.dumps({"tts": line["tts"], "alignment": data.get("alignment")}))
        print("made", mp3.name)

if __name__ == "__main__":
    main()
