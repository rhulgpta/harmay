"""Draws the map on the sutra block: contour lines of made-up ground, a planned route, and three units on it.

  pip install numpy contourpy
  python scripts/sutra-map.py public/images/sutra-map.svg
"""
import sys
import numpy as np
from contourpy import contour_generator

W, H, STEP = 850, 1000, 10
rng = np.random.default_rng(11); x, y = np.meshgrid(np.arange(-20, W + 21, STEP), np.arange(-20, H + 21, STEP)); z = np.zeros(x.shape)
for _ in range(34):
    cx, cy = rng.uniform(-100, W + 100), rng.uniform(-100, H + 100); a, b = rng.uniform(70, 260, 2); t = rng.uniform(0, 3.14); u, v = (x - cx) * np.cos(t) + (y - cy) * np.sin(t), (y - cy) * np.cos(t) - (x - cx) * np.sin(t)
    z += rng.uniform(-0.7, 1) * np.exp(-(u / a) ** 2 - (v / b) ** 2)
def smooth(p):
    """A soft line through the middle of each pair of points."""
    loop = np.allclose(p[0], p[-1]); p = p[:-1] if loop else p; p = p[::2] if len(p) > 12 else p
    if loop: p = np.vstack([p, p[:2]])
    m = (p[1:] + p[:-1]) / 2
    return f"M{m[0][0]:.0f} {m[0][1]:.0f}" + "".join(f"Q{q[0]:.0f} {q[1]:.0f} {n[0]:.0f} {n[1]:.0f}" for q, n in zip(p[1:-1], m[1:]))
gen = contour_generator(x, y, z); thin, bold = [], []
for k, level in enumerate(np.linspace(z.min(), z.max(), 26)[1:-1]):
    for line in gen.lines(level):
        if len(line) > 8: (bold if k % 5 == 0 else thin).append(smooth(line))
route = "M560 880 C520 800 330 820 300 710 S330 560 450 540 S660 550 670 450 S600 400 625 340"
unit = lambda x, y, on=False: f'<g transform="translate({x} {y})">' + ('<circle r="46" fill="#fab413" fill-opacity=".14"/>' if on else "") + '<path d="M-26 -14V-26H-14M14 -26H26V-14M26 14V26H14M-14 26H-26V14"/><rect x="-9" y="-9" width="18" height="18" fill="#fab413" stroke="none"/></g>'
open(sys.argv[1], "w").write(f'''<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" fill="none" stroke="#fff">
<path stroke-opacity=".2" d="{"".join(thin)}"/><path stroke-opacity=".42" stroke-width="1.4" d="{"".join(bold)}"/>
<path stroke-opacity=".5" d="{"".join(f"M{a - 6} {b}H{a + 6}M{a} {b - 6}V{b + 6}" for a in range(85, W, 170) for b in range(100, H, 200))}"/>
<g stroke="#fab413" stroke-width="3"><path d="{route}" stroke-dasharray="3 11" stroke-linecap="round"/><path d="M560 880 C520 800 330 820 300 710"/>
{unit(560, 880)}{unit(300, 710, True)}{unit(735, 700)}<path d="M613 340H637M625 328V352" /><circle cx="625" cy="340" r="22"/></g></svg>''')
