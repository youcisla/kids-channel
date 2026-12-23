#!/usr/bin/env python3
"""Seek-order regression test for the 3D cast (audit B1 / M10).

Usage: check_seek_order.py [episode ...]      (default: s1e01 s1e02 s1e03 s1e04 s1e05 s1e06 l1)

For each episode, renders the same timestamp t twice: once on a fresh page, once after seeking
to 0.9 s (the walk-in, where `walk != null`) and to 0.0 s. A stateless rig must produce an
identical frame; any pixel difference means pose state leaked from a previous frame.
Exit code 0 = all pass, 1 = at least one failure.
"""
import functools
import http.server
import io
import json
import pathlib
import sys
import threading

import numpy as np
from PIL import Image
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parents[1]
PORT = 8799
DEFAULT_EPS = ['s1e01', 's1e02', 's1e03', 's1e04', 's1e05', 's1e06', 'l1']


def shot(pg):
    return np.asarray(Image.open(io.BytesIO(pg.screenshot(type='jpeg', quality=95))).convert('RGB'), dtype=np.int16)


def main(eps):
    handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=str(ROOT))
    http.server.SimpleHTTPRequestHandler.log_message = lambda *a: None
    srv = http.server.ThreadingHTTPServer(('127.0.0.1', PORT), handler)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    failures = 0
    with sync_playwright() as p:
        b = p.chromium.launch(channel='chrome', args=['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'])
        for ep in eps:
            spec = json.load(open(ROOT / 'episodes' / ep / 'spec.json', encoding='utf-8'))
            timing = json.load(open(ROOT / 'episodes' / ep / 'timing.json', encoding='utf-8'))
            w = spec['render']['width']; h = spec['render']['height']; dur = timing['duration']
            times = [round(min(8.0, dur * 0.2), 2), round(min(20.0, dur * 0.45), 2)]
            for t in times:
                pg = b.new_page(viewport={'width': w, 'height': h}, device_scale_factor=1)
                pg.goto(f'http://127.0.0.1:{PORT}/episodes/{ep}/hf/index.html')
                pg.wait_for_function('window.READY === true', timeout=60000)
                pg.evaluate('x=>window.seek(x)', t); pg.wait_for_timeout(80); A = shot(pg)
                pg.evaluate('x=>window.seek(x)', 0.9); pg.wait_for_timeout(60); pg.evaluate('x=>window.seek(x)', t); pg.wait_for_timeout(80); B = shot(pg)
                pg.evaluate('x=>window.seek(x)', 0.0); pg.wait_for_timeout(60); pg.evaluate('x=>window.seek(x)', t); pg.wait_for_timeout(80); C = shot(pg)
                d1 = int((np.abs(A - B).sum(axis=2) > 24).sum()); d2 = int((np.abs(A - C).sum(axis=2) > 24).sum())
                ok = d1 == 0 and d2 == 0
                if not ok:
                    failures += 1
                print(f"{ep} t={t}: fresh-vs-after-0.9s={d1}px fresh-vs-after-0s={d2}px {'PASS' if ok else 'FAIL'}")
                pg.close()
        b.close()
    print('RESULT:', 'PASS' if failures == 0 else f'FAIL ({failures} cases)')
    return 0 if failures == 0 else 1


if __name__ == '__main__':
    raise SystemExit(main(sys.argv[1:] or DEFAULT_EPS))
