#!/usr/bin/env python
"""3D cast trait gate: renders lib3d/trait_sheet.html with Playwright and runs the pixel trait gate."""
import os, sys, json, base64, threading, functools, http.server, subprocess
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LIB3D = os.path.join(ROOT, "lib3d")
OUT = os.path.join(ROOT, "design", "cast3d_sheet.jpg")

TRAITS = [
    {"id": "nora_amber_face", "who": "nora", "trait": "amber face", "rgb": [244, 185, 91], "tol": 30, "minPx": 12000},
    {"id": "nora_dark_bun", "who": "nora", "trait": "dark bun", "rgb": [47, 35, 68], "tol": 24, "minPx": 15000},
    {"id": "nora_gold_pins", "who": "nora", "trait": "two gold pins", "rgb": [245, 185, 66], "tol": 26, "minPx": 8000},
    {"id": "nora_teal_glasses", "who": "nora", "trait": "teal round glasses", "rgb": [23, 112, 109], "tol": 28, "minPx": 12000},
    {"id": "nora_teal_coat", "who": "nora", "trait": "teal coat", "rgb": [35, 138, 142], "tol": 28, "minPx": 12000},
    {"id": "nora_coral_tote", "who": "nora", "trait": "coral tote", "rgb": [255, 93, 71], "tol": 24, "minPx": 3000},
    {"id": "slick_violet_body", "who": "slick", "trait": "violet body", "rgb": [122, 76, 216], "tol": 30, "minPx": 5000},
    {"id": "slick_rubbery_arms", "who": "slick", "trait": "rubbery arms", "rgb": [122, 76, 216], "tol": 30, "minPx": 5000},
    {"id": "slick_coral_bow_tie", "who": "slick", "trait": "coral bow tie", "rgb": [255, 93, 71], "tol": 24, "minPx": 400},
    {"id": "slick_smile_mask", "who": "slick", "trait": "smile mask", "rgb": [255, 241, 216], "tol": 20, "minPx": 3000},
    {"id": "slick_red_string", "who": "slick", "trait": "red string", "rgb": [229, 72, 59], "tol": 20, "minPx": 1000},
]

def main():
    src = open(os.path.join(LIB3D, "cast3d.js"), encoding="utf-8").read()
    missing = [n for n in ("export function makeNora", "export function makeSlick", "maskSlip") if n not in src]
    if missing:
        print(json.dumps({"ok": False, "missing": [f"rig source: {n}" for n in missing]}))
        sys.exit(1)

    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=LIB3D)
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), handler)
    port = srv.server_address[1]
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    with sync_playwright() as p:
        b = p.chromium.launch(channel="chrome", args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
        pg = b.new_page(viewport={"width": 1280, "height": 960}, device_scale_factor=1)
        errs = []
        pg.on("pageerror", lambda e: errs.append(str(e)))
        pg.goto(f"http://127.0.0.1:{port}/trait_sheet.html")
        try:
            pg.wait_for_function("window.ready === true", timeout=30000)
        except Exception:
            print(json.dumps({"ok": False, "missing": ["3D sheet did not load", *errs[:3]]}))
            sys.exit(1)
        data_url = pg.evaluate("still()")
        b.close()
    srv.shutdown()
    with open(OUT, "wb") as f:
        f.write(base64.b64decode(data_url.split(",")[1]))
    res = subprocess.run([sys.executable, os.path.join(HERE, "check_cast_traits.py"), OUT, json.dumps(TRAITS)], cwd=ROOT, encoding="utf-8", capture_output=True, text=True)
    sys.stdout.write(res.stdout)
    if res.stderr:
        sys.stderr.write(res.stderr)
    sys.exit(res.returncode)

if __name__ == "__main__":
    main()
