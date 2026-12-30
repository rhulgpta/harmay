"""Studio photographs of the Gypsy with the flint autonomy kit fitted.

Model: "Suzuki Gypsy" by Nieve5677, CC BY 4.0
https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92

  pip install bpy numpy pillow          (Python 3.13)
  python scripts/gypsy-render.py suzuki_gypsy.glb OUT_FOLDER WIDTH SAMPLES SHOT...

SHOT is a name from SHOTS below, or turn-0 to turn-23 for the pictures the vehicle turns through. Each writes a .webp,
and a .json with the outlines of the kit parts in that picture, as fractions of its width and height.
The kit is a draft design. Sizes are in cm: x the vehicle's left, y up, z towards the front.
"""
import json, math, os, random, struct, sys, tempfile
import bpy, bmesh, numpy as np
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Matrix, Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

src, folder, width, samples, wanted = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5:]  # WIDTH 0 writes only the .json
ASPECT = 1.5
CM = Matrix(((0.01, 0, 0, 0), (0, 0, -0.01, 0), (0, 0.01, 0, 0), (0, 0, 0, 1)))  # cm to Blender metres
P = lambda x, y, z: CM @ Vector((x, y, z))

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- materials ----------
def material(name, colour, rough, metal=0.0, coat=0.0, grain=None, edge=0.0, spec=0.5, coat_rough=0.06, vary=0.0, glow=0.0):
    """grain: (size, depth) of the surface texture. edge: rounds sharp corners, in metres. vary: uneven sheen."""
    m = bpy.data.materials.new(name); m.use_nodes = True
    t = m.node_tree; b = t.nodes["Principled BSDF"]; new, link = t.nodes.new, t.links.new
    for k, v in {"Base Color": (*colour, 1), "Roughness": rough, "Metallic": metal, "Coat Weight": coat, "Coat Roughness": coat_rough, "Specular IOR Level": spec}.items(): b.inputs[k].default_value = v
    if glow: b.inputs["Emission Color"].default_value = (*colour, 1); b.inputs["Emission Strength"].default_value = glow
    geo = new("ShaderNodeNewGeometry"); normal = None
    if edge:
        e = new("ShaderNodeBevel"); e.samples = 4; e.inputs["Radius"].default_value = edge; normal = e.outputs[0]
    if grain:
        n = new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = grain[0]; n.inputs["Detail"].default_value = 3; link(geo.outputs["Position"], n.inputs["Vector"])
        k = new("ShaderNodeBump"); k.inputs["Strength"].default_value = grain[1]; k.inputs["Distance"].default_value = 0.001; link(n.outputs["Fac"], k.inputs["Height"])
        if normal: link(normal, k.inputs["Normal"])
        normal = k.outputs[0]
    if normal:
        link(normal, b.inputs["Normal"])
        if coat and not grain: link(normal, b.inputs["Coat Normal"])
    if vary:
        n = new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 3.5; n.inputs["Detail"].default_value = 6; link(geo.outputs["Position"], n.inputs["Vector"])
        r = new("ShaderNodeMapRange"); r.inputs["From Min"].default_value = 0.3; r.inputs["From Max"].default_value = 0.7; r.inputs["To Min"].default_value = rough - vary; r.inputs["To Max"].default_value = rough + vary
        link(n.outputs["Fac"], r.inputs["Value"]); link(r.outputs[0], b.inputs["Roughness"])
    return m

def glass(name, tint, base, ridges=0):
    """Thin glass: see-through, with reflections that grow at shallow angles. ridges: the fluting of a headlamp."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); new, link = t.nodes.new, t.links.new
    o = new("ShaderNodeOutputMaterial"); a = new("ShaderNodeBsdfTransparent"); a.inputs[0].default_value = (*tint, 1)
    g = new("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = 0.01; f = new("ShaderNodeLayerWeight"); f.inputs["Blend"].default_value = 0.5
    p = new("ShaderNodeMath"); p.operation = "POWER"; p.inputs[1].default_value = 3.5; link(f.outputs["Facing"], p.inputs[0])
    k = new("ShaderNodeMath"); k.operation = "MULTIPLY_ADD"; k.inputs[1].default_value = 0.85; k.inputs[2].default_value = base; link(p.outputs[0], k.inputs[0])
    if ridges:
        geo = new("ShaderNodeNewGeometry"); w = new("ShaderNodeTexWave"); w.inputs["Scale"].default_value = ridges; link(geo.outputs["Position"], w.inputs["Vector"])
        u = new("ShaderNodeBump"); u.inputs["Strength"].default_value = 0.6; u.inputs["Distance"].default_value = 0.002; link(w.outputs["Fac"], u.inputs["Height"]); link(u.outputs[0], g.inputs["Normal"])
    x = new("ShaderNodeMixShader"); link(k.outputs[0], x.inputs[0]); link(a.outputs[0], x.inputs[1]); link(g.outputs[0], x.inputs[2]); link(x.outputs[0], o.inputs[0])
    return m

green = material("body", (0.043, 0.047, 0.027), 0.33, coat=0.55, coat_rough=0.09, edge=0.004, vary=0.04)
top = material("top", (0.043, 0.047, 0.027), 0.4, coat=0.35, coat_rough=0.16, edge=0.004, vary=0.05)
tub = material("tub", (0.043, 0.047, 0.027), 0.5, coat=0.15, coat_rough=0.3, edge=0.004, vary=0.05)
black = material("trim", (0.013, 0.013, 0.014), 0.48, grain=(900, 0.25), edge=0.003)
rubber = material("tyre", (0.016, 0.016, 0.0165), 0.74, grain=(420, 0.3), spec=0.35, vary=0.08)
steel = material("wheel", (0.42, 0.42, 0.41), 0.36, metal=0.75, coat=0.2, coat_rough=0.2, edge=0.002, vary=0.06)
dark = material("underside", (0.012, 0.012, 0.012), 0.6, grain=(500, 0.3), edge=0.003)
PAINT = {"carpaint": green, "carpaint_second": top, "black": black, "rim_second": dark, "tire": rubber, "interior": tub, "chrome": steel, "mattemetal": steel, "material": steel, "brakedisk": steel,
         "clearglass": glass("lamp", (0.96, 0.97, 0.98), 0.07, 60), "orangeglass": material("indicator", (0.62, 0.17, 0.012), 0.12, coat=1), "redglass": material("tail", (0.3, 0.012, 0.01), 0.12, coat=1),
         "windowglass": glass("window", (0.5, 0.545, 0.52), 0.05)}

# ---------- vehicle ----------
f = open(src, "rb"); f.read(12); n, _ = struct.unpack("<II", f.read(8)); j = json.loads(f.read(n)); n, _ = struct.unpack("<II", f.read(8)); B = f.read(n)
T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    t = np.dtype(T[a["componentType"]]); k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; s = v.get("byteStride", t.itemsize * k)
    return np.ndarray((a["count"], k), t, B, o, (s, t.itemsize)).copy()
# Left out: maker's lettering and badges, number plates, duplicate tyre layers, the seats (60), and the door mirrors (1, 23), where the side sensors go.
SKIP = set(range(41, 53)) | {54, 55, 56, 57, 58, 4, 5, 6, 7, 2, 12, 67, 69, 71, 73, 60, 1, 23}
turn = lambda V: np.c_[V[:, 0], V[:, 2], -V[:, 1]]  # the file is y down, z back
DOOR = (-12, 74)  # where the door opening starts and ends, front to back
dash = material("dashboard", (0.02, 0.02, 0.021), 0.62, grain=(1300, 0.6), edge=0.004)
names = [m["name"] for m in j["materials"]]; car = {}; roof_tris = [[], []]
def mesh(name, V, F, N, mat):
    me = bpy.data.meshes.new(name); me.from_pydata((turn(V) / 100).tolist(), [], F.tolist()); me.shade_smooth()
    if N is not None: me.normals_split_custom_set_from_vertices(turn(N).tolist())
    me.materials.append(mat); o = bpy.data.objects.new(name, me); scene.collection.objects.link(o); car[name] = o
for i, m in enumerate(j["meshes"]):
    if i in SKIP: continue
    p = m["primitives"][0]; name = names[p["material"]]; V = acc(p["attributes"]["POSITION"]).astype(float); F = acc(p["indices"]).reshape(-1, 3).astype(int)
    N = acc(p["attributes"]["NORMAL"]) if "NORMAL" in p["attributes"] else None
    c = V[F].mean(1); x, y, z = c[:, 0], -c[:, 1], -c[:, 2]
    if name != "black": F = F[~((abs(x) < 9) & (y > 55) & (y < 82) & (z > 172))]; c = V[F].mean(1); x, y, z = c[:, 0], -c[:, 1], -c[:, 2]
    if i == 61:  # the cabin: shell, dashboard, mirror and steering wheel in one. The wheel goes.
        wheel = (x > 10) & (x < 43) & (y > 90) & (y < 120) & (z > 32.5) & (z < 60.5); hang = (abs(x) < 17) & (y > 146) & (z > 48) & (z < 59) & (y < 158)
        mesh("cabin", V, F[~wheel & ~hang], N, tub); o = car.pop("cabin"); bm = bmesh.new(); bm.from_mesh(o.data)
        # Cut cleanly along the door openings, the waistline and the dashboard, then sort the pieces.
        for co, no in (((0, 0, DOOR[0]), 2), ((0, 0, DOOR[1]), 2), ((0, 0, 36), 2), ((59, 0, 0), 0), ((-59, 0, 0), 0), ((0, 109, 0), 1), ((0, 57, 0), 1)):
            bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=P(*co), plane_no=CM.to_3x3() @ Vector([k == no for k in range(3)]))
        def piece(q):
            v = CM.inverted() @ q.calc_center_median()
            if abs(v.x) > 59 and DOOR[0] < v.z < DOOR[1] and v.y > 57: return "cabin-door-" + ("left" if v.x > 0 else "right")
            return "cabin-high" if v.y > 109 and v.z < 36 else "cabin-dash" if v.z > 36 else "cabin-low"
        sort = {}; [sort.setdefault(piece(q), []).append(q.index) for q in bm.faces]
        sort.pop("cabin-dash")  # rebuilt below
        for key in sort:
            keep = set(sort[key]); b2 = bm.copy(); b2.faces.ensure_lookup_table(); bmesh.ops.delete(b2, geom=[q for k, q in enumerate(b2.faces) if k not in keep], context="FACES")
            me = bpy.data.meshes.new(key); b2.to_mesh(me); me.materials.clear(); me.materials.append(tub); q = bpy.data.objects.new(key, me); scene.collection.objects.link(q); car[key] = q
        bpy.data.objects.remove(o); continue
    if i in (3, 34, 35): k = len(roof_tris[0]); roof_tris[0] += [tuple(q) for q in V * [1, -1, -1]]; roof_tris[1] += (F + k).tolist()
    if name in ("black", "chrome") and i > 13:  # handles and pulls that belong to the doors
        on_door = (abs(x) > 55) & (z > DOOR[0]) & (z < DOOR[1]) & (y > 60) & (y < 112)
        if on_door.any(): mesh(f"trim-door-{i}", V, F[on_door], N, PAINT[name]); F = F[~on_door]
        if not len(F): continue
    mesh(f"g{i}", V, F, N, PAINT[name])
roof = BVHTree.FromPolygons(*roof_tris)
def roof_at(x, z): return roof.ray_cast(Vector((x, 300, z)), Vector((0, -1, 0)))[0].y

# ---------- parts builder: everything in cm, in a frame that can be moved and tilted ----------
frame = Matrix(); kit_objects = []; group = None; groups = {}; wires = {}
coat = material("powder coat", (0.011, 0.0112, 0.012), 0.5, grain=(1500, 0.45), edge=0.0008, vary=0.05)
anod = material("anodised", (0.014, 0.0145, 0.016), 0.36, metal=0.55, grain=(2600, 0.12), edge=0.0005)
alu = material("machined aluminium", (0.62, 0.62, 0.63), 0.24, metal=1, edge=0.0004, vary=0.05)
zinc = material("fastener", (0.5, 0.5, 0.5), 0.3, metal=1)
optic = material("sensor window", (0.004, 0.0035, 0.006), 0.03, coat=1, coat_rough=0.01, spec=0.8)
violet = material("coated window", (0.05, 0.03, 0.1), 0.03, metal=0.7, coat=1, coat_rough=0.01, spec=0.9)
hole = material("hole", (0.001, 0.001, 0.001), 1, spec=0)
ruby = material("lens coating", (0.07, 0.006, 0.01), 0.08, coat=1, metal=0.3)
teal = material("lens coating 2", (0.012, 0.04, 0.045), 0.08, coat=1, metal=0.3)
clear = glass("lens", (0.95, 0.96, 0.97), 0.05)
ivory = material("radome", (0.2, 0.205, 0.19), 0.42, coat=0.2, coat_rough=0.25, grain=(1200, 0.1))
sleeve = material("cable", (0.012, 0.012, 0.012), 0.62, grain=(2200, 0.6)); brass = material("gold contact", (0.65, 0.42, 0.15), 0.25, metal=1)
power_red = material("red cable", (0.24, 0.012, 0.01), 0.45); label = material("plate", (0.7, 0.7, 0.68), 0.4, metal=0.4)

def place(o, at, axis, mat, bevel, seg=3):
    turned = {"up": Matrix.Rotation(-math.pi / 2, 4, "X"), "front": Matrix(), "left": Matrix.Rotation(math.pi / 2, 4, "Y")}[axis]
    o.matrix_world = CM @ frame @ Matrix.Translation(at) @ turned; o.data.materials.append(mat); o.data.shade_smooth()
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel; b.segments = seg; b.limit_method = "ANGLE"; b.angle_limit = math.radians(25); b.harden_normals = True
    else:
        o.data.set_sharp_from_angle(angle=math.radians(35))
    if o.name not in scene.collection.objects: scene.collection.objects.link(o)
    kit_objects.append(o); groups.setdefault(group, []).append(o)
    return o
def obj(bm, name="part"):
    me = bpy.data.meshes.new(name); bm.normal_update(); bm.to_mesh(me); bm.free(); return bpy.data.objects.new(name, me)
def box(size, at, mat=coat, bevel=0.35):
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1, matrix=Matrix.Diagonal((*size, 1))); return place(obj(bm), at, "front", mat, bevel)
def tube(r, h, at, mat=coat, axis="up", bevel=0.15, r2=None, n=72):
    """A cylinder centred on `at`; r2 is the radius at its far end."""
    bm = bmesh.new(); bmesh.ops.create_cone(bm, cap_ends=True, segments=n, radius1=r, radius2=r if r2 is None else r2, depth=h); return place(obj(bm), at, axis, mat, bevel)
def ring(r, inner, h, at, mat=coat, axis="up", bevel=0.12, n=72):
    bm = bmesh.new(); L = []
    for rr, zz in ((inner, -h / 2), (r, -h / 2), (r, h / 2), (inner, h / 2)): L.append([bm.verts.new((rr * math.cos(a), rr * math.sin(a), zz)) for a in np.linspace(0, 2 * math.pi, n, endpoint=False)])
    for a in range(4):
        for k in range(n): bm.faces.new((L[a][k], L[a][(k + 1) % n], L[(a + 1) % 4][(k + 1) % n], L[(a + 1) % 4][k]))
    return place(obj(bm), at, axis, mat, bevel)
def hull(points, mat=coat, bevel=0.5):
    bm = bmesh.new(); [bm.verts.new(p) for p in points]; bmesh.ops.convex_hull(bm, input=bm.verts); bmesh.ops.dissolve_limit(bm, angle_limit=0.03, verts=bm.verts, edges=bm.edges); return place(obj(bm), (0, 0, 0), "front", mat, bevel)
def screw(at, axis="front", r=0.42):
    tube(r, 0.36, at, zinc, axis, 0.08, n=24); d = {"front": (0, 0, 0.16), "up": (0, 0.16, 0), "left": (0.16, 0, 0)}[axis]; tube(r * 0.5, 0.1, tuple(np.add(at, d)), hole, axis, 0, n=6)
def camera(at, r=1.6, axis="front", tint=teal):
    d = np.array({"front": (0, 0, 1), "left": (1, 0, 0), "right": (-1, 0, 0)}[axis]); a = "left" if axis == "right" else axis; q = lambda k: tuple(np.array(at) + d * k)
    ring(r, r * 0.74, 1.0, q(0.2), anod, a); ring(r * 0.76, r * 0.5, 0.7, q(0.05), coat, a, 0.05); tube(r * 0.5, 0.3, q(-0.1), tint, a, 0.05); tube(r * 0.24, 0.3, q(0), optic, a, 0.05)
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=40, v_segments=20, radius=r * 0.74); [v.co.__setitem__(slice(None), (v.co.x, v.co.y, v.co.z * 0.42)) for v in bm.verts]
    place(obj(bm), q(0.35), a, clear, 0)
def cable(points, r=0.55, mat=sleeve):
    cu = bpy.data.curves.new("cable", "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = r; cu.bevel_resolution = 5; cu.resolution_u = 14; s = cu.splines.new("NURBS"); s.points.add(len(points) - 1); s.use_endpoint_u = True; s.order_u = 4
    for q, p in zip(s.points, points): q.co = (*p, 1)
    o = bpy.data.objects.new("cable", cu); cu.materials.append(mat); o.matrix_world = CM @ frame; scene.collection.objects.link(o); kit_objects.append(o); wires.setdefault(group, []).append(o)
def plug(at, axis="front", r=1.5, out=5):
    """A round military connector with its cable boot. Returns where the cable starts."""
    d = np.array({"front": (0, 0, 1), "left": (1, 0, 0), "right": (-1, 0, 0), "up": (0, 1, 0), "back": (0, 0, -1)}[axis]); a = {"right": "left", "back": "front"}.get(axis, axis); q = lambda k: tuple(np.array(at) + d * k)
    ring(r * 1.35, r * 0.7, 0.4, q(0.2), anod, a); tube(r, 1.6, q(1.1), alu, a, 0.1); ring(r * 1.14, r * 0.8, 1.1, q(1.7), anod, a, 0.1, n=20); tube(r * 0.62, out - 2, q(2 + (out - 2) / 2), sleeve, a, 0.2); return q(out)
def fins(size, at, count, along="x", mat=anod):
    w, h, d = size
    for k in range(count):
        t = (k + 0.5) / count - 0.5
        box((w / count * 0.36, h, d), (at[0] + t * w, at[1], at[2]), mat, 0.06) if along == "x" else box((w, h, d / count * 0.36), (at[0], at[1], at[2] + t * d), mat, 0.06)
def moved(at, yaw=0, pitch=0, roll=0): return Matrix.Translation(at) @ Matrix.Rotation(math.radians(yaw), 4, "Y") @ Matrix.Rotation(math.radians(pitch), 4, "X") @ Matrix.Rotation(math.radians(roll), 4, "Z")

def lidar(y, r=5.6):
    """A spinning lidar: machined, finned caps with a dark window between them."""
    tube(r * 1.05, 2.4, (0, y + 1.2, 0), alu, bevel=0.2, r2=r * 0.98)
    for k in range(22):
        a = k / 22 * 2 * math.pi
        if abs(math.remainder(a - math.pi / 2, 2 * math.pi)) > 0.5: tube(0.62, 2.6, (math.cos(a) * r * 0.99, y + 1.5, math.sin(a) * r * 0.99), alu, bevel=0.2, r2=0.3, n=20)
    tube(r * 0.93, 4.6, (0, y + 4.9, 0), optic, bevel=0.05); tube(r * 0.98, 1.1, (0, y + 7.6, 0), alu, bevel=0.15); tube(r * 0.6, 2.2, (0, y + 8.8, 0), alu, bevel=0.1)
    global frame; keep = frame
    for k in range(30):
        frame = keep @ Matrix.Rotation(k / 30 * 2 * math.pi, 4, "Y"); box((0.26, 1.9, r * 0.42), (0, y + 8.9, r * 0.76), alu, 0.05)
    frame = keep

# ---------- 1 perception ----------
group = "perception"
ry = roof_at(0, 46)
hull([(s * a, ry + b, c) for s in (1, -1) for a, b, c in ((26, -2.5, 77), (27.5, 14.5, 72.5), (41, -1.5, 52), (37, 9, 45), (33, 1, 8), (28, 3.5, 8), (27, 14.5, 58))], coat, 0.45)
frame = moved((0, ry + 6.2, 75.2), pitch=-14.8)
box((39, 0.9, 12.8)[::2] + (0.9,), (0, 0, 0.2), coat, 0.12)
for s in (-1, 1): box((39, 1.7, 1.5), (0, s * 5.6, 0.75), coat, 0.18); box((1.9, 9.6, 1.5), (s * 18.55, 0, 0.75), coat, 0.18)
for x in (-18.4, -6.4, 6.4, 18.4):
    for s in (-1, 1): screw((x, s * 5.6, 1.55), r=0.5)
box((33.4, 4.9, 0.7), (0, 1.9, 0.75), anod, 0.2); box((31.8, 3.7, 0.4), (0, 1.9, 1.02), violet, 0.12)
for x, tint in ((-9.5, teal), (0, ruby), (9.5, teal)): camera((x, -2.55, 0.9), 1.5, tint=tint)
for x in (-14.6, -4.8, 4.8, 14.6):
    for y in (-1.35, -3.9): tube(0.42, 0.1, (x, y, 0.68), hole, "front", 0, n=20)
frame = Matrix()
for x in (-18, 18): tube(1.5, 0.9, (x, ry - 2.4, 66), alu, bevel=0.2); tube(0.6, 0.2, (x, ry - 2.9, 66), hole, bevel=0)
for s, side in ((1, "left"), (-1, "right")):  # one on each side, where the mirrors were
    group = "side-" + side
    frame = Matrix(); box((4, 25, 11), (s * 74.5, 119, 60), coat, 0.6)
    for y in (109, 129): [screw((s * 76.7, y, z), "left", 0.6) for z in (57, 63)]
    box((9, 3.2, 8), (s * 80, 127.5, 60), coat, 0.5); box((9, 3.2, 8), (s * 80, 110, 60), coat, 0.5)
    frame = moved((s * 89.5, 0, 63), yaw=s * 33)
    tube(9.2, 6.4, (0, 109.6, 0), coat, bevel=0.5); tube(9.3, 1.5, (0, 113.5, 0), coat, bevel=0.3, r2=7.6)
    box((13.4, 4.4, 1.4), (0, 109.4, 8.5), coat, 0.4); camera((-3.2, 109.4, 9.2), 1.45); camera((3.2, 109.4, 9.2), 1.45, tint=ruby)
    for k in range(10): a = k / 10 * 2 * math.pi; tube(0.3, 0.1, (math.cos(a) * 7, 114.25, math.sin(a) * 7), hole, bevel=0, n=16)
    lidar(114.2)
    tube(6.4, 1, (0, 124.9, 0), coat, bevel=0.2)
    hull([(a * 7.4, b, c) for a in (-1, 1) for b in (125.4, 137.6) for c in (-6.5, 4.6)] + [(a * 5.6, b, 7.2) for a in (-1, 1) for b in (126, 137)], coat, 0.5)
    for x in (-3, 3): screw((x, 137.8, -4), "up", 0.5)
    frame = Matrix(); cable([(s * 82, 105, 56), (s * 80, 100, 54), (s * 76, 99, 55), (s * 72, 103, 57)], 0.7)

# ---------- 2 navigation: two satellite aerials ----------
for x in (-30, 30):
    group = "navigation" if x > 0 else "navigation-2"; h = roof_at(x, -38); frame = moved((x, h, -38), roll=-math.copysign(3, x))
    box((17, 0.8, 17), (0, 0.9, 0), alu, 0.2); [screw((a, 1.4, b), "up", 0.45) for a in (-7, 7) for b in (-7, 7)]
    tube(7.6, 2.4, (0, 2.5, 0), ivory, bevel=0.4); tube(7.6, 2.6, (0, 5, 0), ivory, bevel=1.1, r2=5.6)
    frame = Matrix(); cable([(x, h + 2.4, -46), (x, h + 1.6, -52), (x * 0.9, h + 0.7, -60), (x * 0.55, roof_at(x * 0.5, -86) + 0.7, -86), (x * 0.45, roof_at(x * 0.4, -100) + 2.4, -99)], 0.42)

# ---------- 3 comms: radio with two whips ----------
group = "comms"; h = roof_at(0, -122); frame = moved((0, h, -122))
box((46, 1, 30), (0, 1, 0), alu, 0.25); box((42, 7, 26), (0, 5, 0), anod, 0.7); fins((38, 2, 24), (0, 9.2, 0), 19)
for x in (-14, -5, 5, 14): e = plug((x, 5, 13), "front", 1.2, 4)
for x in (-31, 31):
    yy = roof_at(x, -122) - h; tube(3.4, 1.4, (x, yy + 0.7, 0), coat, bevel=0.3); tube(1.7, 5, (x, yy + 3.6, 0), coat, bevel=0.3)
    for k in range(9): ring(1.35, 0.8, 0.42, (x, yy + 6.6 + k * 0.62, 0), zinc, bevel=0.18, n=32)
    tube(1, 2, (x, yy + 13, 0), alu, bevel=0.2); tube(0.45, 44, (x, yy + 35, 0), coat, bevel=0, r2=0.2, n=20)
frame = Matrix()

# ---------- cabin: a flat deck where the seats were ----------
group = None; DECK = 62; COL_X = -26.5
box((112, 1.6, 158), (0, DECK - 1, -94), material("deck", (0.03, 0.031, 0.032), 0.45, metal=0.3, grain=(700, 0.25)), 0.4)
for z in (-160, -120, -80, -40):
    for x in (-50, 50): screw((x, DECK, z), "up", 0.8)

# The front of the cabin: bulkhead, floor, gearbox tunnel and a plain dashboard with nothing left to hold.
F0 = DECK - 4
box((124, 58, 1.2), (0, 81, 86), tub, 0.3); box((124, 1.4, 104), (0, F0 - 0.7, 36), tub, 0.3); box((108, 0.6, 62), (0, F0 + 0.3, 42), sleeve, 0.2)
for s in (-1, 1): box((1.6, 56, 16), (s * 63, 82, 80), tub, 0.4); box((9, 53, 5), (s * 65.5, 82.5, -13), tub, 1.2); box((8, 5, 90), (s * 66, F0 - 0.5, 32), tub, 1)
hull([(s * a, b, z) for s in (-1, 1) for a, b, z in ((13, F0, -30), (13, F0, 84), (9, 69, -26), (9, 69, 40), (9, 69, 84))], tub, 1.8)
hull([(s * 62, b, z) for s in (-1, 1) for b, z in ((111, 84), (110, 56), (106.5, 51.5), (93, 52.5), (89, 58), (88, 84))], dash, 1.6)
box((46, 11, 1), (30, 100, 51.4), coat, 0.4); [screw((x, y, 50.8), r=0.55) for x in (9.5, 30, 50.5) for y in (96, 104)]
box((13, 9, 1), (0, 100, 51.4), anod, 0.3); tube(2.9, 1.6, (0, 100, 50.4), power_red, "front", 0.5); ring(3.8, 2.9, 1, (0, 100, 50.7), alu, "front", 0.15)
for x in (15, 21, 27): ring(1.5, 0.8, 1.6, (x, 100, 50.4), alu, "front", 0.15); tube(0.8, 0.6, (x, 100, 50.6), hole, "front", 0)
cable([(COL_X - 13, 107, 49), (COL_X - 15, 112, 44), (COL_X - 20, 106, 42), (COL_X - 21, 94, 50), (COL_X - 21, 86, 62), (COL_X - 21, 80, 80)], 0.6)

# ---------- 4 compute ----------
group = "compute"; frame = moved((14, DECK, -88))
for x in (-20, 20):
    for z in (-19, 19): tube(2.6, 2.8, (x, 1.4, z), sleeve, bevel=0.5); screw((x, 3.2, z), "up", 0.8)
box((50, 1.4, 48), (0, 3.6, 0), alu, 0.3); box((44, 19, 42), (0, 14, 0), anod, 0.9); fins((42, 4.4, 40), (0, 25.4, 0), 24)
for s in (-1, 1):
    for k in range(9): box((1.1, 1.1, 38), (s * 22.4, 6.8 + k * 1.75, 0), anod, 0.12)
box((38, 13.5, 0.9), (0, 13.5, 21.2), coat, 0.3); [screw((a, b, 21.7), r=0.5) for a in (-17.6, 17.6) for b in (8.2, 18.8)]
ends = [plug((x, 10.2, 21.6), "front", 1.55, 6) for x in (-13, -6.5, 0, 6.5, 13)] + [plug((x, 16.4, 21.6), "front", 1.1, 5) for x in (-13, -7.5, -2)]
for k in range(4): tube(0.35, 0.4, (4 + k * 2.2, 16.4, 21.7), material("led", (0.95, 0.5, 0.05), 0.3, glow=3) if k < 3 else hole, "front", 0.1, n=20)
for k, e in enumerate(ends[:5]): cable([e, (e[0], e[1] - 0.6, e[2] + 5), (e[0] - 5 - k, 3, e[2] + 8 + k * 1.6), (-26 - k * 1.8, 1.4, e[2] + 13), (-34 - k * 1.8, 1.2, e[2] + 34), (-34 - k * 1.8, 1.2, 100)], 0.75)
for k, e in enumerate(ends[5:]): cable([e, (e[0], e[1], e[2] + 5), (e[0] - 9, 8, e[2] + 9), (-28, 1.4, e[2] + 6), (-31, 1.2, 8 - k * 5), (-33, 3, -6 - k * 5), (-36.5, 7, -8 - k * 5)], 0.5)
for x in (-17, 17): ring(1.0, 0.5, 11, (x, 22, 23.4), coat, "left", 0.2, n=24)
frame = Matrix()

# ---------- 5 power ----------
group = "power"; frame = moved((-34, DECK, -118))
box((27, 1.2, 40), (0, 0.8, 0), alu, 0.3); box((25, 19, 36), (0, 11, 0), coat, 0.9); box((26, 4, 37), (0, 21.6, 0), coat, 0.8)
for x, m in ((-7, power_red), (7, sleeve)): tube(1.6, 2.4, (x, 24.4, 12), brass, bevel=0.2); tube(2.3, 2.6, (x, 25.2, 12), m, bevel=0.5); cable([(x, 25.4, 13), (x, 26, 18), (x, 20, 24), (x * 0.7 + 5, 4, 26), (22, 2.4, 30), (36, 6, 48 - 10)], 0.95, m)
box((12, 5, 7), (0, 25.6, -6), anod, 0.4); tube(1.7, 1.6, (0, 28.6, -6), power_red, bevel=0.3); box((3.6, 0.8, 1), (0, 29.6, -6), power_red, 0.2)
for z in (-12, 6): box((27.4, 26, 2.4), (0, 12.2, z), sleeve, 0.3)
box((9, 5, 0.2), (0, 11, 18.1), label, 0.05); frame = Matrix()

# ---------- 6 drive-by-wire. Right-hand drive, as Gypsys are in India ----------
group = "steering"; COL = COL_X
frame = moved((COL, 103, 41), pitch=28)   # z runs down the column's axis, towards the driver when negative
tube(2.1, 46, (0, 0, 25), alu, "front", 0.2); tube(3.2, 16, (0, 0, 12), coat, "front", 0.4)
tube(10.4, 6.2, (0, 0, 0), anod, "front", 0.6); ring(10.9, 9, 1.4, (0, 0, 2.2), alu, "front", 0.2); tube(7.2, 1.6, (0, 0, -3.8), alu, "front", 0.3); tube(3.6, 1.2, (0, 0, -5), anod, "front", 0.2); tube(1.5, 0.8, (0, 0, -5.9), zinc, "front", 0.1, n=6)
for k in range(12): a = k / 12 * 2 * math.pi; screw((math.cos(a) * 8.9, math.sin(a) * 8.9, -3.2), r=0.55)
for k in range(6): a = k / 6 * 2 * math.pi; screw((math.cos(a) * 5.4, math.sin(a) * 5.4, -4.6), r=0.42)
for k in range(44): a = k / 44 * 2 * math.pi; tube(0.3, 5, (math.cos(a) * 10.45, math.sin(a) * 10.45, -0.4), anod, "front", 0, n=8)
tube(3.7, 13, (12.6, -2, 5), anod, "front", 0.4); tube(3.9, 1, (12.6, -2, -1.8), alu, "front", 0.2); box((9, 7, 4), (8, -1.5, 3.4), alu, 0.5)
for k in range(9): ring(3.95, 3.4, 0.5, (12.6, -2, 0.6 + k * 1.2), anod, "front", 0.1)
e = plug((12.6, 1.6, 8), "up", 1, 4)
for s in (-1, 1): box((2.2, 3, 17), (s * 6.6, -8.4, 9), alu, 0.4)
frame = Matrix()
group = "gears"; frame = moved((0, 70, 14))
box((25, 1.2, 34), (0, -1, 0), alu, 0.3); box((15, 12, 19), (0, 6, -4), anod, 0.8); box((13, 1, 17), (0, 12.4, -4), alu, 0.3); [screw((a, 13, b), "up", 0.45) for a in (-5.2, 5.2) for b in (-11, 3)]
tube(4.1, 15, (-13.5, 6, -4), anod, "front", 0.4); [ring(4.35, 3.8, 0.5, (-13.5, 6, -10 + k * 1.3), anod, "front", 0.1) for k in range(9)]; tube(4.3, 1.1, (-13.5, 6, 4), alu, "front", 0.2); tube(3.5, 12, (6.5, 6, -19), anod, "front", 0.4); tube(3.7, 1, (6.5, 6, -13.6), alu, "front", 0.2)
for x in (-3.6, 3.6): tube(0.9, 17, (x, 7.5, 13), alu, "front", 0.1)
box((13, 5, 4), (0, 7.5, 16), alu, 0.5); tube(2.4, 3.4, (0, 10.6, 16), alu, bevel=0.3); tube(1.1, 15, (0, 3, 16), zinc, bevel=0.1); tube(4.6, 5, (0, -2, 16), sleeve, bevel=0.8, r2=2.4)
e1 = plug((-13.5, 6, -11.5), "back", 1.1, 5); e2 = plug((6.5, 6, -25), "back", 1.1, 5); frame = Matrix()
cable([(-13.5, 76, 14 + e1[2]), (-13.5, 75, 6 + e1[2]), (-17, DECK + 1.6, -22), (-18, DECK + 1.2, -36), (-16, DECK + 1.2, -52)], 0.7)
cable([(6.5, 76, 14 + e2[2]), (6.5, 76, 8 + e2[2]), (14, 73, -26), (19, DECK + 1.6, -36), (20, DECK + 1.2, -50), (17, DECK + 5, -62)], 0.7)
group = None
box((38, 1.2, 40), (COL, DECK - 2.6, 38), alu, 0.3)
group = "pedals"
for x, reach in ((-17, 0), (-31, 3)):  # throttle and brake: an electric cylinder pushes each pedal
    frame = moved((x, DECK + 4.5, 24), pitch=-14)
    box((7, 7, 9), (0, 0, -8), anod, 0.6); tube(3.1, 20, (0, 0, 5), anod, "front", 0.3); ring(3.5, 2.6, 1.8, (0, 0, 14.6), alu, "front", 0.2); tube(1.3, 13 + reach, (0, 0, 21), alu, "front", 0.1); box((3.4, 3, 3.6), (0, 0, 27 + reach), alu, 0.3); tube(0.7, 5, (0, 0, 27.6 + reach), zinc, "left", 0.1)
    tube(2.7, 12, (0, 6.4, -4), anod, "front", 0.3); tube(2.9, 0.9, (0, 6.4, 2), alu, "front", 0.15); [screw((a, b, -12.6), r=0.4) for a in (-2.6, 2.6) for b in (-2.6, 2.6)]
    frame = moved((x, 83.5, 46.5 + reach), pitch=-24); box((2, 24, 1.4), (0, 0, 0), coat, 0.3); box((7.5, 6.5, 1.6), (0, -11, -0.6), rubber, 0.5)
frame = Matrix(); group = None

# ---------- what is under the floor ----------
for x in (-34, 34): box((6, 9, 330), (x, 44, 4), dark, 0.6)
for z in (-120, -30, 60, 150): box((66, 6, 7), (0, 44, z), dark, 0.6)
for z in (142, -94): tube(4, 116, (0, 34, z), dark, "left", 0.4); tube(12, 14, (8, 34, z), dark, "front", 3)
tube(2.6, 104, (8, 40, 84), dark, "front", 0.3); tube(2.6, 80, (8, 40, -52), dark, "front", 0.3); box((24, 24, 60), (0, 52, 10), dark, 3); box((44, 40, 62), (0, 66, 112), dark, 3)
for x in (-50, 50):  # headlamp: reflector and bulb
    bm = bmesh.new(); bmesh.ops.create_uvsphere(bm, u_segments=64, v_segments=32, radius=9.6); bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z > 0.5], context="VERTS")
    place(obj(bm), (x, 67.5, 188.5), "front", material("reflector", (0.92, 0.92, 0.92), 0.05, metal=1), 0); tube(1.3, 5, (x, 67.5, 184), alu, "front", 0.4)

# ---------- studio ----------
floor_mat = material("floor", (0.72, 0.72, 0.72), 0.32, grain=(60, 0.02), spec=0.35)
bpy.ops.mesh.primitive_plane_add(size=60); floor = bpy.context.object; floor.data.materials.append(floor_mat)
def lamp(at, aim, size, power, colour=(1, 1, 1), spread=180):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = colour; d.spread = math.radians(spread)
    o = bpy.data.objects.new("l", d); o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); scene.collection.objects.link(o); o.visible_camera = False; return o
lamp((0.6, 0.2, 4.2), (0.2, 0, 0), (2.0, 6.0), 430, (1, 0.985, 0.965))      # one large overhead softbox: the long highlight on the bonnet and shoulders
lamp((6.4, -2.6, 2.6), (0.6, -0.2, 0.8), (1.5, 2.6), 170, (1, 0.97, 0.93))  # key, front left
lamp((-4.6, -6.4, 1.9), (0, -1.4, 0.8), (1.0, 3.0), 130, (0.93, 0.96, 1))   # narrow strip on the grille
lamp((3.6, 6.2, 3.0), (0, 1.2, 1.2), (3.6, 1.0), 260, (0.95, 0.97, 1))
lamp((7.5, 1.6, 1.25), (0, 0.6, 1.0), (7.0, 0.5), 120, (0.96, 0.98, 1))      # a low, long strip: the crisp line along the side
lamp((0, 0.1, 1.68), (0, 0.1, 0), (0.9, 1.6), 60)                          # the cabin, seen through the glass      # edge light from behind
w = bpy.data.worlds.new("w"); scene.world = w; w.use_nodes = True; t = w.node_tree
env = t.nodes.new("ShaderNodeTexEnvironment"); env.image = bpy.data.images.load(os.path.join(bpy.utils.system_resource("DATAFILES"), "studiolights", "world", "studio.exr")); t.links.new(env.outputs[0], t.nodes["Background"].inputs[0]); t.nodes["Background"].inputs[1].default_value = 0.3

fill = lamp((-1.7, 1.2, 2.5), (-0.1, -0.3, 0.8), (1.4, 1.0), 45)          # only for the pictures of the open cabin
r = scene.render; r.engine = "CYCLES"; r.resolution_x = width or 1500; r.resolution_y = round((width or 1500) / ASPECT); r.film_transparent = True; r.use_persistent_data = True
c = scene.cycles; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.015; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 10; c.transparent_max_bounces = 32; c.sample_clamp_indirect = 8; c.filter_width = 1.3
scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast"
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"

plain = bpy.data.materials.new("plain")

# ---------- pictures ----------
cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); scene.collection.objects.link(cam); scene.camera = cam
# target, camera position (cm), lens (mm), aperture, what is taken off
SHOTS = {
    "perception": ((37, 144, 64), (205, 172, 330), 74, 5.6, ()),
    "navigation": ((8, 190, -46), (205, 268, 150), 98, 5.6, ()),
    "comms": ((-2, 206, -118), (250, 262, 120), 84, 5.6, ()),
    "drive-by-wire": ((-14, 85, 25), (-166, 150, -8), 42, 5.6, ("top", "doors")),
    "compute": ((-4, 74, -84), (118, 188, 62), 48, 5.6, ("top", "doors", "screen")),
}
TURN = 24
for k in range(TURN):
    a = math.radians(16 + 62 * k / (TURN - 1)); d = 1040; SHOTS[f"turn-{k}"] = ((2, 93, 0), (2 + math.sin(a) * d, 165, math.cos(a) * d), 80, 11, ())
OFF = {"top": ["g34", "g35", "g3", "cabin-high", "g18"], "doors": ["g32", "cabin-door-left", "cabin-door-right"] + [k for k in car if k.startswith("trim-door")], "screen": ["g17", "g14"]}
roof_kit = [o for g in ("navigation", "navigation-2", "comms") for o in groups[g]] + [o for o in kit_objects if o.name.startswith("cable") and (o.matrix_world @ Vector(o.data.splines[0].points[0].co[:3])).z > 1.6]
inside = {"compute", "power", "steering", "gears", "pedals"}

TOGETHER = {"satnav": ["navigation", "navigation-2"], "drive": ["steering", "gears", "pedals"]}  # parts that also get one box round them all
def outline(name):
    """The eight corners of a part's box, squared to the vehicle, in the picture."""
    lo, hi = np.full(3, 1e9), np.full(3, -1e9)
    for g, o in ((g, o) for g in TOGETHER.get(name, [name]) for o in groups[g]):
        for q in o.data.vertices:
            v = CM.inverted() @ (o.matrix_world @ q.co)
            if (g == "comms" and v.y > 214) or (g == "steering" and v.z > 54): continue
            lo = np.minimum(lo, v); hi = np.maximum(hi, v)
    pts = []
    for a in range(8):
        q = [hi[k] + 1.5 if a >> k & 1 else lo[k] - 1.5 for k in range(3)]; v = world_to_camera_view(scene, cam, P(*q)); pts.append([round(v.x, 4), round(1 - v.y, 4)])
    return pts

def shoot(path, spp): c.samples = spp; r.filepath = path; bpy.ops.render.render(write_still=True); return np.asarray(Image.open(path).convert("RGBA")).astype(float)
vehicle = [o for o in scene.objects if o.type in ("MESH", "CURVE") and o != floor]
for name in wanted:
    aim, at, lens, stop, off = SHOTS[name]; aim, at = P(*aim), P(*at)
    cam.location = at; cam.rotation_euler = (aim - at).to_track_quat("-Z", "Y").to_euler(); cam.data.lens = lens; cam.data.dof.use_dof = True; cam.data.dof.focus_distance = (aim - at).length * 0.97; cam.data.dof.aperture_fstop = stop
    gone = {car[g] for k in off for g in OFF[k]} | (set(roof_kit) if "top" in off else set()) | ({o for o in kit_objects if o in groups["perception"]} if "screen" in off else set()) | ({o for s in ("left", "right") for o in groups["side-" + s] + wires["side-" + s]} if "doors" in off else set())
    for o in vehicle: o.hide_render = o in gone
    fill.hide_render = "doors" not in off
    bpy.context.view_layer.update()
    json.dump({g: outline(g) for g in [*groups, *TOGETHER] if g}, open(f"{folder}/{name}.json", "w"))
    if not width: continue
    with tempfile.TemporaryDirectory() as tmp:
        full = shoot(tmp + "/a.png", samples)
        floor.visible_camera = False; bpy.context.view_layer.material_override = plain; c.max_bounces = 0
        mask = shoot(tmp + "/m.png", 32)[..., 3:] / 255; floor.visible_camera = True; bpy.context.view_layer.material_override = None; c.max_bounces = 10
        for o in vehicle: o.hide_render = True
        bare = shoot(tmp + "/b.png", 24)
    # The floor becomes the page's own grey, keeping only what the vehicle does to it: its shadow and its reflection.
    page = np.clip(full[..., :3] / np.maximum(bare[..., :3], 1), 0, 1.02) * 229
    page = np.where(bare[..., 3:] > 254, page, 229)
    page = 229 + np.sign(page - 229) * np.maximum(abs(page - 229) - 2.5, 0)  # leaves the empty page perfectly even
    pic = full[..., :3] * mask + page * (1 - mask)
    pic += np.random.default_rng(4).normal(0, 1.1, pic.shape[:2])[..., None] * mask  # a trace of film grain
    Image.fromarray(np.clip(pic, 0, 255).round().astype(np.uint8)).save(f"{folder}/{name}.webp", quality=96, method=4); print("DONE", name, flush=True)
