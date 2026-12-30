"""Turn the Gypsy GLB into a small solid model: positions, smooth normals with crisp creases, a paint number and baked soft shadow.

Model: "Suzuki Gypsy" by Nieve5677, CC BY 4.0
https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92

  pip install numpy fast_simplification trimesh embreex
  python scripts/gypsy-solid.py suzuki_gypsy.glb public/models/gypsy.solid

Output, gzipped: u32 vertex, solid index, glass index, line vertex and line index counts; f32 min xyz, max xyz (cm);
u16 vertices xyz (0..4095 across min..max); u16 line vertices xyz; i8 normals xyz; u8 paint; u8 light; padding to 4 bytes;
i32 solid and glass indices, then line indices, each stored as the step from the one before; then a 64x96 u8 ground shadow, over GROUND (cm).
Axes: x to the vehicle's left, y up from the ground, z towards the front.
"""
import gzip, json, struct, sys
import numpy as np, fast_simplification as fs, trimesh

src, out = sys.argv[1:3]
f = open(src, "rb"); f.read(12)
n, _ = struct.unpack("<II", f.read(8)); j = json.loads(f.read(n))
n, _ = struct.unpack("<II", f.read(8)); B = f.read(n)
T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}; N = {"SCALAR": 1, "VEC3": 3}
GROUND = (-170, 170, -270, 270)
rng = np.random.default_rng(1)

def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    t = np.dtype(T[a["componentType"]]); k = N[a["type"]]; s = v.get("byteStride", t.itemsize * k)
    return np.ndarray((a["count"], k), t, B, o, (s, t.itemsize)).copy()

def weld(V, F, eps):
    _, ix, inv = np.unique(np.round(V / eps).astype(np.int64), axis=0, return_index=True, return_inverse=True)
    F = inv.reshape(-1)[F]; V = V[ix]
    F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
    return V, F[np.unique(np.sort(F, 1), axis=0, return_index=True)[1]]

def normals(V, F, angle):
    """One vertex per corner, sharing normals only across faces that meet at less than `angle`."""
    t = V[F]; fn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); L = np.linalg.norm(fn, axis=1); u = fn / (L[:, None] + 1e-12)
    corner = F.reshape(-1); face = np.repeat(np.arange(len(F)), 3); order = np.argsort(corner, kind="stable")
    starts = np.r_[0, np.flatnonzero(np.diff(corner[order])) + 1, len(corner)]; out = np.zeros((len(corner), 3)); lim = np.cos(np.radians(angle))
    for a, b in zip(starts[:-1], starts[1:]):
        c = order[a:b]; g = face[c]; out[c] = ((u[g] @ u[g].T) > lim).astype(float) @ fn[g]
    out /= np.linalg.norm(out, axis=1)[:, None] + 1e-12
    return V[corner], out

def edges(V, F, ang):
    t = V[F]; nn = np.cross(t[:, 1] - t[:, 0], t[:, 2] - t[:, 0]); nn /= np.linalg.norm(nn, axis=1)[:, None] + 1e-12
    E = np.sort(np.concatenate([F[:, [0, 1]], F[:, [1, 2]], F[:, [2, 0]]]), 1); fi = np.tile(np.arange(len(F)), 3)
    o = np.lexsort((E[:, 1], E[:, 0])); E, fi = E[o], fi[o]; st = np.flatnonzero(np.r_[True, (E[1:] != E[:-1]).any(1)])
    c = np.diff(np.r_[st, len(E)]); keep = c != 2; two = c == 2
    keep[np.flatnonzero(two)] = np.einsum("ij,ij->i", nn[fi[st[two]]], nn[fi[st[two] + 1]]) < np.cos(np.radians(ang))
    return E[st[keep]]

mats = [m["name"] for m in j["materials"]]
# Left out: maker's badges and lettering, number plates, wheel nuts, hidden duplicate tyre layers.
SKIP = set(range(41, 53)) | {54, 55, 56, 57, 58} | {4, 5, 6, 7, 21, 22, 24, 27, 25, 26, 2, 12, 67, 69, 71, 73}
PAINT = {"carpaint": 0, "carpaint_second": 1, "black": 2, "tire": 3, "interior": 4, "chrome": 5, "mattemetal": 5, "material": 5, "mirror": 5,
         "brakedisk": 5, "rim_second": 2, "clearglass": 6, "orangeglass": 7, "redglass": 8, "windowglass": 9}
RATIO = {"carpaint": 0.2, "carpaint_second": 0.12, "tire": 0.26, "chrome": 0.06, "interior": 0.05, "black": 0.05, "material": 0.045, "brakedisk": 0.03, "windowglass": 0.3}
VV, NN, PP, LL = [], [], [], []
for i, m in enumerate(j["meshes"]):
    if i in SKIP: continue
    p = m["primitives"][0]; name = mats[p["material"]]
    V = acc(p["attributes"]["POSITION"]).astype(float) * [1, -1, -1]; F = acc(p["indices"]).reshape(-1, 3).astype(np.int64)
    V, F = weld(V, F, 0.05)
    if name != "black":  # the maker's badge on the grille
        c = V[F].mean(1); F = F[~((abs(c[:, 0]) < 9) & (c[:, 1] > 55) & (c[:, 1] < 82) & (c[:, 2] > 172))]
    want = int(max(300, len(F) * RATIO.get(name, 0.15)))
    if len(F) > want:
        v, g = fs.simplify(V.astype(np.float32), F.astype(np.int32), target_count=want, agg=5); V, F = weld(v.astype(float), g.astype(np.int64), 0.05)
    v, nn = normals(V, F, 35)
    VV.append(v); NN.append(nn); PP.append(np.full(len(v), PAINT[name]))
    if name in ("carpaint", "carpaint_second"):
        s = V[edges(V, F, 32)]; LL.append(s[np.linalg.norm(s[:, 0] - s[:, 1], axis=1) > 0.8].reshape(-1, 3))
V = np.concatenate(VV); NO = np.concatenate(NN); P = np.concatenate(PP); S = np.concatenate(LL)

lo = np.minimum(V.min(0), S.min(0)); hi = np.maximum(V.max(0), S.max(0)); q = lambda a: np.round((a - lo) / (hi - lo) * 4095).astype("<u2")
key = np.c_[q(V), np.round(NO * 31).astype(np.int32) * 4, P]; u, inv = np.unique(key, axis=0, return_inverse=True); F = inv.reshape(-1, 3)
F = F[(F[:, 0] != F[:, 1]) & (F[:, 1] != F[:, 2]) & (F[:, 0] != F[:, 2])]
# Solid first, then glass, with vertices numbered in the order they are drawn. That order zips much smaller.
F = F[np.argsort(u[F[:, 0], 6] == 9, kind="stable")]
_, first, back = np.unique(F, return_index=True, return_inverse=True); rank = np.empty(len(first), int); rank[np.argsort(first)] = np.arange(len(first))
u = u[np.unique(F)][np.argsort(first)]; F = rank[back].reshape(-1, 3)
pos = u[:, :3] / 4095 * (hi - lo) + lo; nor = u[:, 3:6] / 124; paint = u[:, 6]
glass = paint[F[:, 0]] == 9
print("vertices", len(u), "triangles", len(F), "lines", len(S) // 2)

# Soft shadow: how much open sky each point sees. The ground counts too; window glass does not.
solid = trimesh.Trimesh(pos, F[~glass], process=False)
def sky(points, norms, rays):
    seen = np.zeros(len(points))
    for _ in range(rays):
        d = rng.normal(size=points.shape); d /= np.linalg.norm(d, axis=1)[:, None]; d += norms * 1.001; d /= np.linalg.norm(d, axis=1)[:, None]
        hit = solid.ray.intersects_any(points + norms * 0.4 + d * 0.2, d)
        seen += np.where(hit, 0, np.where(d[:, 1] < 0, 0.45, 1))
    return seen / rays
light = sky(pos, nor, 96); light[paint == 9] = 0.85
gx, gz = np.meshgrid(np.linspace(GROUND[0], GROUND[1], 64), np.linspace(GROUND[2], GROUND[3], 96))
g = np.c_[gx.ravel(), np.zeros(gx.size), gz.ravel()]; shade = 1 - sky(g, np.tile([0, 1.0, 0], (len(g), 1)), 400)
# Only the darker part, fading out before the edge of the picture.
away = np.hypot(gx / GROUND[1], gz / GROUND[3]).ravel(); shade = np.clip((shade - 0.1) / 0.9, 0, 1) * np.clip((1 - away) / 0.35, 0, 1) ** 1.5
soft = shade.reshape(gx.shape)
for _ in range(2):
    for ax in (0, 1): soft = (np.roll(soft, 1, ax) + 2 * soft + np.roll(soft, -1, ax)) / 4
shade = soft.ravel()
ls, li = np.unique(q(S), axis=0, return_inverse=True)

b = struct.pack("<5I6f", len(u), (~glass).sum() * 3, glass.sum() * 3, len(ls), li.size, *lo, *hi)
diff = lambda a: np.diff(a.astype("<i4"), prepend=np.int32(0)).astype("<i4")  # each value less the one before it
b += u[:, :3].astype("<u2").tobytes() + ls.astype("<u2").tobytes() + u[:, 3:6].astype("i1").tobytes() + paint.astype("u1").tobytes() + np.round(light * 255).astype("u1").tobytes()
b += b"\0" * (-len(b) % 4)
b += diff(F.reshape(-1)).tobytes() + diff(li.reshape(-1)).tobytes() + np.round(shade * 255).astype("u1").tobytes()
z = gzip.compress(b, 9, mtime=0); open(out, "wb").write(z); print("bytes", len(b), "gz", len(z), lo, hi)
