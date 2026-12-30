"""Puts the pictures from gypsy-render.py where the site reads them:  python scripts/gypsy-pack.py OUT_FOLDER"""
import json, sys
from pathlib import Path
from PIL import Image, ImageFilter

src, root = Path(sys.argv[1]), Path(__file__).parent.parent
to = root / "public/images/kit"; to.mkdir(parents=True, exist_ok=True)
CLOSE = ["perception", "navigation", "comms", "compute", "drive-by-wire"]; TURN = 24
# Deepens the shadows. The page's grey, 229, stays exactly as it is.
curve = [round(229 * (v / 229) ** 1.2) if v < 229 else v for v in range(256)] * 3
develop = lambda name: Image.open(src / f"{name}.webp").convert("RGB").point(curve).filter(ImageFilter.UnsharpMask(1.2, 45, 2))
for name in CLOSE: develop(name).save(to / f"{name}.webp", quality=84, method=6)
for k in range(TURN):
    pic = develop(f"turn-{k}"); pic.save(to / f"turn-{k}.webp", quality=80, method=6)
    pic.resize((840, 560), Image.LANCZOS).save(to / f"turn-{k}-s.webp", quality=80, method=6)
load = lambda n: {g: [[round(v, 3) for v in p] for p in c] for g, c in json.load(open(src / f"{n}.json")).items()}
json.dump({"turn": [load(f"turn-{k}") for k in range(TURN)], "close": {n: load(n) for n in CLOSE}}, open(root / "src/lib/kit-outlines.json", "w"), separators=(",", ":"))
