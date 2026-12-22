#!/usr/bin/env python
"""Pixel-trait gate for Almost Got Me character sheets. Fails if a required cast trait is absent."""
import sys, json
from PIL import Image

def main():
    sheet, traits_json = sys.argv[1], sys.argv[2]
    traits = json.loads(traits_json)
    im = Image.open(sheet).convert("RGB")
    W, H = im.size
    px = im.load()
    missing = []
    results = []
    for tr in traits:
        r, g, b = tr["rgb"]
        x0, x1 = (0, W // 2) if tr["who"] == "nora" else (W // 2, W)
        tol = int(tr.get("tol", 12))
        count = 0
        for yy in range(0, H, 2):
            for xx in range(x0, x1, 2):
                pr, pg, pb = px[xx, yy]
                if abs(pr - r) <= tol and abs(pg - g) <= tol and abs(pb - b) <= tol:
                    count += 1
        # sampled every 2px in x and y -> multiply by 4 for approximate full-res count
        approx = count * 4
        ok = approx >= int(tr["minPx"])
        results.append({"id": tr["id"], "who": tr["who"], "trait": tr["trait"], "approx_px": approx, "min_px": tr["minPx"], "ok": ok})
        if not ok:
            missing.append(f'{tr["who"]}: {tr["trait"]} ({tr["id"]}, ~{approx}px < {tr["minPx"]})')
    print(json.dumps({"sheet": sheet, "ok": len(missing) == 0, "missing": missing, "results": results}))
    sys.exit(0 if not missing else 1)

if __name__ == "__main__":
    main()
