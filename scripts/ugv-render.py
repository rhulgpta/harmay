"""Studio photographs of the high-mobility UGV with each load on its deck.

  pip install bpy numpy pillow          (Python 3.13)
  python scripts/ugv-render.py public/images/ugv WIDTH SAMPLES LOAD...      LOAD: open, supply, casualty, watch
                                                                            or front, a tall picture for the product blocks

A concept, built from nothing here: replace it once there is a real design. It borrows the materials, the parts builder and the
studio from gypsy-render.py, so both vehicles look as if they were taken in the same room. Sizes are in cm: x left, y up, z front.
"""
import math, os, re, sys, tempfile
import bpy, bmesh, numpy as np
from mathutils import Matrix, Vector
from PIL import Image

folder, width, samples, wanted = sys.argv[1], int(sys.argv[2]), int(sys.argv[3]), sys.argv[4:]
ASPECT = 1.6
CM = Matrix(((0.01, 0, 0, 0), (0, 0, -0.01, 0), (0, 0.01, 0, 0), (0, 0, 0, 1)))
P = lambda x, y, z: CM @ Vector((x, y, z))
bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

shared = re.split(r"(?m)^# -{10} (.+?)(?: -{10})?$", open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "gypsy-render.py")).read())
shared = {shared[k].split(":")[0]: shared[k + 1] for k in range(1, len(shared), 2)}
exec(shared["materials"]); exec(shared["parts builder"])

# ---------- more shapes ----------
def lathe(profile, at, mat, axis="left", n=128, bevel=0):
    """profile: (radius, distance along the axis) pairs, turned round the axis."""
    bm = bmesh.new(); L = [[bm.verts.new((q * math.cos(a), q * math.sin(a), h)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)] for q, h in profile]
    for a, b in zip(L, L[1:]):
        for k in range(n): bm.faces.new((a[k], a[(k + 1) % n], b[(k + 1) % n], b[k]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces); return place(obj(bm), at, axis, mat, bevel)
def many(size, spots, at, mat, axis="front", bevel=0.4):
    """Copies of one block as one object. spots: a matrix for each."""
    bm = bmesh.new()
    for m in spots: bmesh.ops.create_cube(bm, size=1, matrix=m @ Matrix.Diagonal((*size, 1)))
    return place(obj(bm), at, axis, mat, bevel, 2)
def rod(a, b, r, mat=coat, n=32):
    a, b = Vector(a), Vector(b); d = b - a; bm = bmesh.new()
    bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r, depth=d.length, matrix=Matrix.Translation((a + b) / 2) @ d.to_track_quat("Z", "Y").to_matrix().to_4x4())
    return place(obj(bm), (0, 0, 0), "front", mat, 0.1, 2)
def coil(a, b, r, wire, turns, mat):
    a, b = Vector(a), Vector(b); d = b - a; q = d.to_track_quat("Z", "Y")
    cable([a + d * t + q @ Vector((r * math.cos(t * turns * 6.283), r * math.sin(t * turns * 6.283), 0)) for t in np.linspace(0, 1, turns * 12)], wire, mat)
both = (-1, 1)

# ---------- wheels and suspension ----------
R, TRACK, AXLE = 46, 80, 116
yellow = material("spring", (0.62, 0.3, 0.012), 0.35, coat=0.4, edge=0.0005)
def wheel(side, z):
    global frame
    frame = Matrix.Translation((side * TRACK, R, z)) @ (Matrix.Rotation(math.pi, 4, "Y") if side < 0 else Matrix()) @ Matrix.Rotation(0.21 + z, 4, "X")
    lathe([(25.5, -12), (27.5, -14), (33, -16.4), (38.5, -16.2), (42, -14), (43.2, -11), (43.4, 0), (43.2, 11), (42, 14), (38.5, 16.2), (33, 16.4), (27.5, 14), (25.5, 12)], (0, 0, 0), rubber)
    ring(36.4, 35.8, 0.8, (16.2, 0, 0), rubber, "left"); ring(31.4, 30.8, 0.8, (16.0, 0, 0), rubber, "left")
    lugs = []; shoulder = []; N = 26
    for k in range(N):
        for s in both:
            a = 2 * math.pi * (k + (0.5 if s > 0 else 0)) / N; turn = Matrix.Rotation(a, 4, "Z")
            lugs.append(turn @ Matrix.Translation((43.9, 0, s * 6.2)) @ Matrix.Rotation(s * 0.5, 4, "X"))
            shoulder.append(turn @ Matrix.Translation((41.6, 3.2, s * 14)) @ Matrix.Rotation(-s * 0.62, 4, "Y"))
    many((4.4, 4.6, 12.6), lugs, (0, 0, 0), rubber, "left", 0.5); many((4.2, 5.2, 6), shoulder, (0, 0, 0), rubber, "left", 0.5)
    # A steel rim with a bolted outer ring, and a motor in the hub.
    lathe([(25.8, -12), (24, -11), (23.4, 4), (22.6, 9), (25.8, 12.6)], (0, 0, 0), dark)
    ring(27.4, 22.6, 1.8, (13.4, 0, 0), coat, "left", 0.3); lathe([(22.8, 9), (21, 6.4), (15.6, 5.2), (13.4, 7.6), (0.1, 7.6)], (0, 0, 0), green)
    for k in range(20): a = 2 * math.pi * k / 20; screw((14.4, 25 * math.cos(a), 25 * math.sin(a)), "left", 0.75)
    for k in range(10): a = 2 * math.pi * k / 10; tube(2.5, 0.9, (5.75, 18.4 * math.cos(a), 18.4 * math.sin(a)), hole, "left", 0, n=32)
    tube(9.6, 5, (9.6, 0, 0), anod, "left", 0.7); tube(5.4, 2.2, (12.8, 0, 0), coat, "left", 0.5); tube(2, 0.8, (14, 0, 0), alu, "left", 0.2)
    for k in range(8): a = 2 * math.pi * k / 8; tube(0.95, 1.4, (12.4, 7.5 * math.cos(a), 7.5 * math.sin(a)), zinc, "left", 0.15, n=6)
    frame = Matrix()
for z in (AXLE, -AXLE):
    for s in both:
        wheel(s, z); g = lambda x, y, dz: (s * x, y, z + dz)
        tube(12, 12, g(62, R, 0), anod, "left", 0.8); hull([g(x, y, d) for x in (57, 63) for y, w in ((30, 7), (62, 5)) for d in (-w, w)], anod, 0.8)
        for d in both:
            rod(g(38, 50, 15 * d), g(60, 32, 3 * d), 2.1, coat); rod(g(40, 74, 12 * d), g(59, 60, 2.5 * d), 1.7, coat)
        t, u = g(41, 92, 10 if z < 0 else -10), g(57, 37, 5 if z < 0 else -5); t, u = Vector(t), Vector(u)
        rod(t, t.lerp(u, 0.55), 2.7, anod); rod(t, u, 1.3, alu); coil(t.lerp(u, 0.14), t.lerp(u, 0.88), 4.3, 0.75, 7, yellow)
        cable([g(40, 66, 6), g(48, 72, 8), g(55, 62, 6), g(60, 52, 3)], 0.9)

# ---------- hull ----------
hull([(x * s, y, z) for s in both for x, y, z in ((36, 44, 92), (36, 44, -92), (44, 56, 142), (44, 56, -142), (46, 92, 154), (46, 92, -154), (46, 60, 100), (46, 60, -100))], green, 1.6)
box((62, 3, 176), (0, 43, 0), dark, 1)
for s in both:  # between the wheels: a battery on each side, cooled, with a cover that opens
    hull([(s * x, y, z) for x, y, k in ((44, 50, 58), (76, 56, 58), (78, 62, 60), (78, 94, 60), (44, 94, 60)) for z in (-k, k)], green, 1.4)
    [box((3, 27, 1), (s * 79, 77, 12 + 3.2 * k), anod, 0.2) for k in range(13)]
    box((1.6, 30, 46), (s * 77.9, 77, 31), dark, 0.4); box((1.8, 30, 46), (s * 78.2, 77, -28), green, 0.9)
    for y in (66, 88):
        for z in (-47, -9): screw((s * 79.2, y, z), "left", 0.8)
    box((1.8, 3, 11), (s * 79.8, 77, -28), coat, 0.6); box((1, 1.6, 8), (s * 80.6, 77, -28), hole, 0.2)
    tube(3.6, 1.6, (s * 78.8, 84, 4), yellow, "left", 0.3); tube(2.3, 3.6, (s * 80, 84, 4), power_red, "left", 0.6)  # stop button
    rod((s * 82, 52, 62), (s * 82, 52, -62), 2.4, coat)
    for z in (-50, 0, 50): rod((s * 82, 52, z), (s * 60, 56, z), 1.9, coat)

# ---------- deck ----------
box((186, 9, 326), (0, 101, 0), green, 2.2); box((160, 1.2, 300), (0, 106, 0), black, 0.5)
many((5.2, 0.35, 1.1), [Matrix.Translation(((i - 13) * 5.6 + (j % 2) * 2.8, 0, (j - 24) * 5.6)) @ Matrix.Rotation(math.pi / 4 * (1 if (i + j) % 2 else -1), 4, "Y") for i in range(27) for j in range(49)], (0, 106.6, 0), black, "front", 0)
for x in (-84, -30, 30, 84):  # rails that loads lock into
    box((5.4, 2, 306), (x, 107, 0), alu, 0.3); box((1.6, 0.4, 304), (x, 107.95, 0), hole, 0); [tube(1.5, 0.4, (x, 107.97, z), hole, "up", 0, n=24) for z in range(-148, 149, 8)]
for s in both:
    for z in (-138, -46, 46, 138):
        box((1.4, 6, 9), (s * 93.4, 101, z), coat, 0.4); ring(3.4, 2.3, 1.1, (s * 95, 98.4, z), zinc, "left", 0.3)
    for z in (-1, 1): box((26, 2.2, 1.2), (s * 77, 101, z * 163.4), coat, 0.3)

# ---------- both ends ----------
chip = material("lamp chip", (1, 0.96, 0.88), 0.3, glow=3.5)
for e in both:
    q = lambda x, y, z: (x, y, e * z)
    rod(q(-46, 62, 164), q(46, 62, 164), 3, coat); [rod(q(x, 62, 164), q(x, 66, 146), 2.6, coat) for x in (-34, 34)]
    for x in (-24, 24):
        box((3, 8, 9), q(x, 54, 156), coat, 0.8); ring(4.6, 2.7, 1.9, q(x, 51, 162), power_red, "left", 0.5)
    box((74, 15, 5), q(0, 85, 153), coat, 1.4)
    for s in both:
        box((17, 7.4, 1.4), q(s * 26, 85, 155.8), hole, 0.5)
        for k in range(3):
            x = s * 26 + (k - 1) * 5.4; tube(2.5, 0.8, q(x, 85, 156.6), alu if e > 0 else PAINT["redglass"], "front", 0.2); tube(1.7, 0.5, q(x, 85, 157.1), chip if e > 0 else PAINT["redglass"], "front", 0.1)
    if e > 0: camera((-7, 85, 156), 3, "front", violet); camera((7, 85, 156), 3, "front", violet); box((4, 1.4, 0.6), (0, 85, 156), optic, 0.1)

# ---------- sensors: one lidar on a short post at the front, one low at each front corner, two whips at the back ----------
def spinner(x, y, z, r):
    tube(r, 2.4, (x, y + 1.2, z), anod, "up", 0.4); tube(r * 0.95, r * 0.95, (x, y + 2.4 + r * 0.475, z), optic, "up", 0.3); tube(r, 2, (x, y + 3.4 + r * 0.95, z), anod, "up", 0.6)
hull([(s * x, y, z) for s in both for x, y, z in ((17, 107, 152), (17, 107, 126), (11, 131, 147), (11, 131, 130))], green, 1.2)
box((34, 9, 17), (0, 135, 139), coat, 1.6); spinner(0, 139.5, 139, 7.4)
for x in (-11.5, 0, 11.5): camera((x, 135, 147.6), 2.6)
for s in both: camera((s * 17, 135, 139), 2.4, "left" if s > 0 else "right"); box((15, 3, 15), (s * 80, 107.5, 150), coat, 0.7); spinner(s * 80, 109, 150, 5)
for s in both: tube(2.4, 8, (s * 86, 110, -152), coat, "up", 0.5); cable([(s * 86, 113, -152), (s * 86, 150, -152), (s * 86.5, 190, -153), (s * 88, 232, -156)], 0.35)
cable([(14, 108, 128), (22, 108, 120), (24, 107.4, 112), (24, 106.5, 104)], 0.9)

# ---------- loads. Each stands on the rails, at y = 108 ----------
base = set(kit_objects); LOADS = {"open": []}
def load(name): LOADS[name] = [o for o in kit_objects if o not in base and not any(o in v for v in LOADS.values())]
canvas = material("canvas", (0.05, 0.053, 0.034), 0.85, grain=(900, 0.8), edge=0.004, vary=0.05)
strap = material("strap", (0.016, 0.016, 0.016), 0.7, grain=(3000, 0.7)); tan = material("case", (0.036, 0.038, 0.025), 0.6, grain=(1000, 0.35), edge=0.003, vary=0.05)

def case(w, h, d, x, y, z):
    box((w, h - 3, d), (x, y + h / 2, z), tan, 1.8); lid = y + h * 0.72; box((w + 1.6, 2.2, d + 1.6), (x, lid, z), tan, 0.7)
    for k in range(int(w // 11)): [box((3, h * 0.55, 1.2), (x + (k + 0.5) * w / (w // 11) - w / 2, y + h * 0.34, z + e * d / 2), tan, 0.5) for e in both]
    for k in range(int(d // 11)): [box((1.2, h * 0.55, 3), (x + e * w / 2, y + h * 0.34, z + (k + 0.5) * d / (d // 11) - d / 2), tan, 0.5) for e in both]
    for e in both: [box((1.5, 7, 5), (x + e * (w / 2 + 1), lid - 0.5, z + o * d * 0.27), coat, 0.4) for o in both]; box((1.6, 4, 14), (x + e * (w / 2 + 1), y + h * 0.42, z), coat, 0.6)
    [box((5, h + 0.6, 5), (x + a * (w / 2 - 1.6), y + h / 2, z + b * (d / 2 - 1.6)), coat, 1.2) for a in both for b in both]
for x in (-43, 43):
    for z in (-103, -22): case(78, 46, 74, x, 108, z)
for x in (-43, 43): case(78, 34, 74, x, 154, -103)
for x in (24, 46, 68): # water cans
    hull([(x + s * 7.6, y, z) for s in both for y, z in ((108, 34), (108, 66), (146, 34), (146, 58), (140, 66))], tan, 1.6); [rod((x + k * 4, 149, 38), (x + k * 4, 149, 54), 1.1, tan) for k in (-1, 0, 1)]; [rod((x + k * 4, 145, w), (x + k * 4, 149, w), 1.1, tan) for k in (-1, 0, 1) for w in (38, 54)]; tube(3, 3, (x, 147, 61), coat, "up", 0.5)
case(70, 34, 32, -43, 108, 50)
for z, h in ((-122, 188.6), (-84, 188.6), (-22, 154.6)):
    box((172, 0.5, 5), (0, h, z), strap, 0.1); [box((0.5, h - 108, 5), (s * 86, (h + 108) / 2, z), strap, 0.1) for s in both]; [box((2.6, 9, 6.4), (s * 86.8, 122, z), zinc, 0.4) for s in both]
load("supply")

for s in both:  # two stretchers, side by side, on a sprung frame
    x = s * 44
    for z in (-126, 78): box((66, 4, 6), (x, 110, z), coat, 0.7); [rod((x + e * 27, 110, z), (x + e * 27, 138, z), 1.7, alu) for e in both]; rod((x - 27, 118, z), (x + 27, 118, z), 1.3, alu)
    for e in both: rod((x + e * 27, 142, -138), (x + e * 27, 142, 92), 1.9, alu); [rod((x + e * 27, 142, z), (x + e * 27, 142, z * 1.0 + (13 if z > 0 else -13)), 2.3, rubber) for z in (92, -138)]; [box((5.6, 6, 6), (x + e * 27, 139.5, z), coat, 0.8) for z in (-126, 78)]
    N = 40; bm = bmesh.new(); rows = [[bm.verts.new((x + 26.5 * u, 143.4 - 3.4 * (1 - u * u) * (1 - 0.35 * abs(math.sin(j / N * 9))), -124 + 200 * j / N)) for u in np.linspace(-1, 1, 21)] for j in range(N + 1)]
    [bm.faces.new((rows[j][i], rows[j][i + 1], rows[j + 1][i + 1], rows[j + 1][i])) for j in range(N) for i in range(20)]
    c1 = place(obj(bm), (0, 0, 0), "front", canvas, 0); m1 = c1.modifiers.new("s", "SOLIDIFY"); m1.thickness = 0.8
    box((36, 7, 24), (x, 146, 60), canvas, 3)
    box((38, 9, 22), (x, 148, -108), canvas, 4); [box((50, 0.5, 5), (x, 143.6 + 0.2, z), strap, 0.1) for z in (-60, -5, 34)]; [box((7, 1.6, 6), (x + 6, 144.4, z), zinc, 0.4) for z in (-60, -5, 34)]
    rod((s * 82, 112, -120), (s * 82, 164, -120), 1.6, coat); rod((s * 82, 164, -120), (s * 82, 164, 60), 1.6, coat); rod((s * 82, 112, 60), (s * 82, 164, 60), 1.6, coat); rod((s * 82, 112, -30), (s * 82, 164, -30), 1.6, coat)
load("casualty")

box((112, 40, 78), (0, 128, -84), green, 2.4); box((90, 28, 1.6), (0, 129, -44.4), green, 0.8)
for x in (-38, 38): [screw((x, y, -43.2), "front", 0.9) for y in (118, 140)]
for s in both: box((1.6, 26, 50), (s * 56.4, 129, -84), dark, 0.4); [box((3, 24, 1), (s * 57, 129, -106 + 3.4 * k), anod, 0.2) for k in range(14)]
tube(15, 8, (0, 152, -84), coat, "up", 1); y = 156
for k, h in enumerate((38, 32, 28)): t = 8.6 - 1.5 * k; tube(t, h, (0, y + h / 2, -84), anod if k % 2 else coat, "up", 0.3); tube(t + 1.1, 4, (0, y + h - 2, -84), coat, "up", 0.6); y += h
box((26, 5, 18), (0, y + 2.5, -84), coat, 1.2); tube(9, 9, (0, y + 9, -84), anod, "up", 1)  # the head: turns, tilts
for s in both: box((4, 24, 13), (s * 15, y + 24, -84), coat, 1.6)
box((36, 4, 13), (0, y + 14.5, -84), coat, 1); hull([(s * 12, h, z) for s in both for h, z in ((y + 17, -94), (y + 17, -72), (y + 36, -72), (y + 36, -94), (y + 26, -98))], coat, 1.8)
ring(6.6, 5, 2.4, (-4.6, y + 27, -71.4), anod, "front", 0.4); tube(5.2, 0.8, (-4.6, y + 27, -71.4), violet, "front", 0.2); ring(4.2, 3, 2.2, (6.6, y + 30, -71.4), anod, "front", 0.4); tube(3.1, 0.8, (6.6, y + 30, -71.4), teal, "front", 0.2); tube(2, 1.4, (6.6, y + 21, -71.4), ruby, "front", 0.2)
for s in both: cable([(s * 40, 148, -112), (s * 24, 170, -100), (s * 10, 172, -90), (s * 9, 180, -86)], 0.8)
case(60, 30, 46, 0, 108, 46)
load("watch")

exec("\n".join(k for k in shared["studio"].splitlines() if "the cabin, seen through" not in k))  # that lamp would hang inside the load
r.resolution_x = width; r.resolution_y = round(width / ASPECT); fill.hide_render = True
plain = bpy.data.materials.new("plain")

# ---------- pictures ----------
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); scene.collection.objects.link(cam); scene.camera = cam
aim, at = P(-4, 132, 0), P(820, 205, 900)
cam.location = at; cam.rotation_euler = (aim - at).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 74; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (aim - at).length * 0.9; cam.data.dof.aperture_fstop = 11
def shoot(path, spp): c.samples = spp; r.filepath = path; bpy.ops.render.render(write_still=True); return np.asarray(Image.open(path).convert("RGBA")).astype(float)
for name in wanted:
    if name == "front":
        aim, at = P(0, 148, 0), P(330, 120, 1180); cam.location = at; cam.rotation_euler = (aim - at).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = 96
        r.resolution_y = round(width / 0.85); cam.data.sensor_fit = "HORIZONTAL"; cam.data.dof.focus_distance = (aim - at).length * 0.88
    for k, v in LOADS.items():
        for o in v: o.hide_render = k != ("watch" if name == "front" else name)
    for o in base: o.hide_render = False
    with tempfile.TemporaryDirectory() as tmp:
        full = shoot(tmp + "/a.png", samples)
        floor.visible_camera = False; bpy.context.view_layer.material_override = plain; c.max_bounces = 0
        mask = shoot(tmp + "/m.png", 32)[..., 3:] / 255; floor.visible_camera = True; bpy.context.view_layer.material_override = None; c.max_bounces = 10
        for o in kit_objects: o.hide_render = True
        bare = shoot(tmp + "/b.png", 24)
    # Saved with a clear background: the vehicle, and its shadow as see-through black, faded out before the edges of the picture.
    shade = np.clip((full[..., :3] / np.maximum(bare[..., :3], 1)).mean(2, keepdims=True), 0, 1); shade = np.where(bare[..., 3:] > 254, shade, 1); shade = np.minimum(shade + 0.012, 1) ** 1.2
    h, w = shade.shape[:2]; y, x = np.mgrid[0:h, 0:w]; edge = np.minimum(np.minimum(x, w - 1 - x) / (0.16 * w), (h - 1 - y) / (0.07 * h)).clip(0, 1); edge = (edge * edge * (3 - 2 * edge))[..., None]
    shade = 1 - (1 - shade) * edge * np.clip((y / h - 0.5) / 0.12, 0, 1)[..., None]
    pic = 229 * (np.clip(full[..., :3], 0, 229) / 229) ** 1.2 + np.maximum(full[..., :3] - 229, 0); pic += np.random.default_rng(4).normal(0, 1.1, (h, w))[..., None]
    alpha = 1 - (1 - mask) * shade; pic = pic * mask / np.maximum(alpha, 1e-3)
    out = Image.fromarray(np.dstack([np.clip(pic, 0, 255), alpha * 255]).round().astype(np.uint8), "RGBA")
    out.save(f"{folder}/{name}.webp", quality=88, method=6); print("DONE", name, flush=True)
