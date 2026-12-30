"""Studio pictures of the Gypsy with the autonomy kit fitted, on a clear background with a soft shadow.

Model: "Suzuki Gypsy" by Nieve5677, CC BY 4.0
https://sketchfab.com/3d-models/suzuki-gypsy-90c46d6c3f6344d782191663b67f7a92

  pip install bpy numpy pillow          (Python 3.13)
  python scripts/gypsy-render.py suzuki_gypsy.glb out.webp WIDTH SAMPLES [cutaway]

"cutaway" turns the body to clear glass, to show the parts fitted inside. Also prints where each part lands in the
picture, as fractions of its width and height, for src/lib/kit.ts.
Kit parts and positions are drafts. Sizes below are in cm: x the vehicle's left, y up, z towards the front.
"""
import json, math, re, struct, sys, tempfile
import bpy, numpy as np
from PIL import Image
from bpy_extras.object_utils import world_to_camera_view
from mathutils import Vector

src, out, width, samples = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
cutaway = "cutaway" in sys.argv[5:]
ASPECT = 1.5
P = lambda x, y, z: (x / 100, -z / 100, y / 100)  # cm to Blender metres

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene

# ---------- paint ----------
def material(name, colour, rough, metal=0.0, coat=0.0, bump=None, dust=0.0, glow=0.0, spec=0.5):
    m = bpy.data.materials.new(name); m.use_nodes = True
    t = m.node_tree; b = t.nodes["Principled BSDF"]; new, link = t.nodes.new, t.links.new
    b.inputs["Roughness"].default_value = rough; b.inputs["Metallic"].default_value = metal
    b.inputs["Coat Weight"].default_value = coat; b.inputs["Coat Roughness"].default_value = 0.18
    b.inputs["Specular IOR Level"].default_value = spec
    rgb = (*colour, 1); b.inputs["Base Color"].default_value = rgb
    if glow:
        b.inputs["Emission Color"].default_value = rgb; b.inputs["Emission Strength"].default_value = glow
    geo = new("ShaderNodeNewGeometry")
    if bump:  # (size of grain, depth)
        n = new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = bump[0]; n.inputs["Detail"].default_value = 4
        link(geo.outputs["Position"], n.inputs["Vector"])
        k = new("ShaderNodeBump"); k.inputs["Strength"].default_value = bump[1]; k.inputs["Distance"].default_value = 0.002
        link(n.outputs["Fac"], k.inputs["Height"]); link(k.outputs["Normal"], b.inputs["Normal"])
    if dust:  # road dust: thick near the ground and on ledges, patchy
        z = new("ShaderNodeSeparateXYZ"); link(geo.outputs["Position"], z.inputs[0])
        up = new("ShaderNodeSeparateXYZ"); link(geo.outputs["Normal"], up.inputs[0])
        low = new("ShaderNodeMapRange"); low.inputs["From Min"].default_value = 0.95; low.inputs["From Max"].default_value = 0.1
        link(z.outputs["Z"], low.inputs["Value"])
        n = new("ShaderNodeTexNoise"); n.inputs["Scale"].default_value = 5; n.inputs["Detail"].default_value = 9; n.inputs["Roughness"].default_value = 0.72
        link(geo.outputs["Position"], n.inputs["Vector"])
        patch = new("ShaderNodeMapRange"); patch.inputs["From Min"].default_value = 0.35; patch.inputs["From Max"].default_value = 0.72
        link(n.outputs["Fac"], patch.inputs["Value"])
        ledge = new("ShaderNodeMath"); ledge.operation = "MULTIPLY_ADD"; ledge.use_clamp = True
        link(up.outputs["Z"], ledge.inputs[0]); ledge.inputs[1].default_value = 0.16; link(low.outputs["Result"], ledge.inputs[2])
        mul = new("ShaderNodeMath"); mul.operation = "MULTIPLY"; link(ledge.outputs[0], mul.inputs[0]); link(patch.outputs["Result"], mul.inputs[1])
        amt = new("ShaderNodeMath"); amt.operation = "MULTIPLY"; amt.use_clamp = True; link(mul.outputs[0], amt.inputs[0]); amt.inputs[1].default_value = dust
        mix = new("ShaderNodeMix"); mix.data_type = "RGBA"; mix.inputs["A"].default_value = rgb; mix.inputs["B"].default_value = (0.29, 0.235, 0.165, 1)
        link(amt.outputs[0], mix.inputs["Factor"]); link(mix.outputs["Result"], b.inputs["Base Color"])
        r = new("ShaderNodeMapRange"); r.inputs["To Min"].default_value = rough; r.inputs["To Max"].default_value = 0.95
        link(amt.outputs[0], r.inputs["Value"]); link(r.outputs["Result"], b.inputs["Roughness"])
        if coat:
            c = new("ShaderNodeMapRange"); c.inputs["To Min"].default_value = coat; c.inputs["To Max"].default_value = 0
            link(amt.outputs[0], c.inputs["Value"]); link(c.outputs["Result"], b.inputs["Coat Weight"])
    return m

def glass(name, tint, clear):
    """Thin glass: mostly see-through, with a reflection that grows at shallow angles."""
    m = bpy.data.materials.new(name); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); new, link = t.nodes.new, t.links.new
    o = new("ShaderNodeOutputMaterial"); a = new("ShaderNodeBsdfTransparent"); a.inputs[0].default_value = (*tint, 1)
    g = new("ShaderNodeBsdfGlossy"); g.inputs["Roughness"].default_value = 0.03; f = new("ShaderNodeLayerWeight"); f.inputs["Blend"].default_value = clear
    k = new("ShaderNodeMath"); k.operation = "MULTIPLY_ADD"; k.inputs[1].default_value = 0.55; k.inputs[2].default_value = 0.05; link(f.outputs["Facing"], k.inputs[0])
    x = new("ShaderNodeMixShader"); link(k.outputs[0], x.inputs[0]); link(a.outputs[0], x.inputs[1]); link(g.outputs[0], x.inputs[2]); link(x.outputs[0], o.inputs[0])
    return m

def ghost():
    """The body in the cutaway: clear, with its outline showing where it turns away."""
    m = bpy.data.materials.new("ghost"); m.use_nodes = True; t = m.node_tree; t.nodes.clear(); new, link = t.nodes.new, t.links.new
    o = new("ShaderNodeOutputMaterial"); a = new("ShaderNodeBsdfTransparent"); d = new("ShaderNodeBsdfDiffuse"); d.inputs[0].default_value = (0.07, 0.08, 0.055, 1)
    f = new("ShaderNodeLayerWeight"); f.inputs["Blend"].default_value = 0.35; p = new("ShaderNodeMapRange"); p.inputs["To Min"].default_value = 0.025; p.inputs["To Max"].default_value = 0.42
    link(f.outputs["Facing"], p.inputs["Value"]); x = new("ShaderNodeMixShader"); link(p.outputs["Result"], x.inputs[0]); link(a.outputs[0], x.inputs[1]); link(d.outputs[0], x.inputs[2]); link(x.outputs[0], o.inputs[0])
    return m

green = material("body", (0.045, 0.056, 0.029), 0.38, coat=0.45, bump=(900, 0.03), dust=1.0)
canvas = material("canvas", (0.082, 0.088, 0.058), 0.92, bump=(420, 0.55), dust=0.7, spec=0.2)
black = material("trim", (0.018, 0.018, 0.018), 0.55, bump=(700, 0.12), dust=0.85)
rubber = material("tyre", (0.017, 0.017, 0.016), 0.82, bump=(260, 0.25), dust=1.0, spec=0.3)
cabin = material("cabin", (0.11, 0.11, 0.095), 0.8, bump=(300, 0.2))
steel = material("steel", (0.36, 0.36, 0.35), 0.38, metal=0.85, dust=0.8)
PAINT = {"carpaint": green, "carpaint_second": canvas, "black": black, "rim_second": black, "tire": rubber, "interior": cabin, "chrome": steel, "mattemetal": steel,
         "material": steel, "brakedisk": steel, "mirror": material("mirror", (0.8, 0.8, 0.8), 0.04, metal=1), "clearglass": glass("lamp", (0.93, 0.94, 0.95), 0.2),
         "orangeglass": material("indicator", (0.55, 0.16, 0.015), 0.2, coat=1), "redglass": material("tail", (0.3, 0.015, 0.012), 0.2, coat=1), "windowglass": glass("window", (0.6, 0.64, 0.62), 0.3)}
if cutaway:
    g = ghost()
    for k in PAINT: PAINT[k] = g if k not in ("windowglass", "clearglass") else glass(k + "2", (0.97, 0.98, 0.97), 0.08)

# ---------- vehicle ----------
f = open(src, "rb"); f.read(12); n, _ = struct.unpack("<II", f.read(8)); j = json.loads(f.read(n)); n, _ = struct.unpack("<II", f.read(8)); B = f.read(n)
T = {5126: np.float32, 5125: np.uint32, 5123: np.uint16}
def acc(i):
    a = j["accessors"][i]; v = j["bufferViews"][a["bufferView"]]; o = v.get("byteOffset", 0) + a.get("byteOffset", 0)
    t = np.dtype(T[a["componentType"]]); k = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4}[a["type"]]; s = v.get("byteStride", t.itemsize * k)
    return np.ndarray((a["count"], k), t, B, o, (s, t.itemsize)).copy()
# Left out: maker's lettering and badges, number plates, and duplicate tyre layers.
SKIP = set(range(41, 53)) | {54, 55, 56, 57, 58, 4, 5, 6, 7, 2, 12, 67, 69, 71, 73}
turn = lambda V: np.c_[V[:, 0], V[:, 2], -V[:, 1]]  # the file is y down, z back
names = [m["name"] for m in j["materials"]]
for i, m in enumerate(j["meshes"]):
    if i in SKIP: continue
    p = m["primitives"][0]; name = names[p["material"]]; V = acc(p["attributes"]["POSITION"]).astype(float); F = acc(p["indices"]).reshape(-1, 3)
    c = V[F].mean(1)
    if name != "black": F = F[~((abs(c[:, 0]) < 9) & (c[:, 1] < -55) & (c[:, 1] > -82) & (c[:, 2] < -172))]
    me = bpy.data.meshes.new(f"g{i}"); me.from_pydata((turn(V) / 100).tolist(), [], F.tolist()); me.shade_smooth()
    if "NORMAL" in p["attributes"]: me.normals_split_custom_set_from_vertices(turn(acc(p["attributes"]["NORMAL"])).tolist())
    me.materials.append(PAINT[name]); o = bpy.data.objects.new(f"g{i}", me); scene.collection.objects.link(o)

# Bowls behind the headlamp glass.
for x in (-50, 50):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=48, ring_count=24, radius=0.105, location=P(x, 67.5, 181)); o = bpy.context.object; o.scale = (1, 0.45, 1)
    o.data.materials.append(ghost() if cutaway else material("bowl", (0.85, 0.85, 0.85), 0.3, metal=0.6)); o.data.polygons.foreach_set("use_smooth", [True] * len(o.data.polygons))

# ---------- kit ----------
case = material("case", (0.012, 0.012, 0.013), 0.46, bump=(1400, 0.25))
lens = material("lens", (0.006, 0.006, 0.008), 0.06, coat=1)
alu = material("alu", (0.3, 0.3, 0.3), 0.35, metal=1)
amber = material("amber", (1.0, 0.36, 0.0), 0.5, glow=0.75)

def finish(o, mat, bevel):
    o.data.materials.append(mat)
    if bevel:
        b = o.modifiers.new("b", "BEVEL"); b.width = bevel / 100; b.segments = 4; b.limit_method = "ANGLE"
    for q in o.data.polygons: q.use_smooth = True
    w = o.modifiers.new("n", "WEIGHTED_NORMAL"); w.keep_sharp = False
    return o
def box(size, at, mat=case, bevel=1.0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=P(*at)); o = bpy.context.object
    o.scale = (size[0] / 100, size[2] / 100, size[1] / 100); bpy.ops.object.transform_apply(location=False); return finish(o, mat, bevel)
def tube(r, h, at, mat=case, bevel=0.6, axis="up"):
    bpy.ops.mesh.primitive_cylinder_add(vertices=72, radius=r / 100, depth=h / 100, location=P(*at)); o = bpy.context.object
    if axis == "front": o.rotation_euler = (math.pi / 2, 0, 0)
    if axis == "left": o.rotation_euler = (0, math.pi / 2, 0)
    return finish(o, mat, bevel)

SIGN = dict(re.findall(r'^  "?([A-Z-])"?: "(M[^"]+)",$', open(__file__.replace("scripts/gypsy-render.py", "src/lib/lettering.ts")).read().split("SIGN_STEP")[0], re.M))
def words(text, at, size, side, tilt=0.0, mat=amber, thick=0.42):
    """Text in the sign letters, centred on `at`, facing left or front."""
    u = size / 6; w = ((len(text) - 1) * 5.7 + 4) * u; cu = bpy.data.curves.new(text, "CURVE"); cu.dimensions = "3D"; cu.bevel_depth = thick * u / 100; cu.bevel_resolution = 3; cu.use_fill_caps = True
    for k, ch in enumerate(text.upper()):
        for run in re.findall(r"M[^M]+", SIGN.get(ch, "")):
            pts, x, y = [], 0, 0; closed = "Z" in run
            for c, nums in re.findall(r"([MLHV])([^MLHVZ]*)", run):
                v = [float(q) for q in nums.split()]
                if c in "ML": x, y = v
                elif c == "H": x = v[0]
                else: y = v[0]
                pts.append((x, y))
            s = cu.splines.new("POLY"); s.points.add(len(pts) - 1); s.use_cyclic_u = closed
            for q, (px, py) in zip(s.points, pts):
                a = (px + k * 5.7) * u - w / 2; b = size / 2 - py * u
                q.co = (*(P(a, b, 0) if side == "front" else P(-b * math.sin(tilt), b * math.cos(tilt), -a)), 1)
    o = bpy.data.objects.new(text, cu); o.location = P(*at); cu.materials.append(mat); scene.collection.objects.link(o)
    o.scale = (1, 0.25, 1) if side == "front" else (0.25 if not tilt else 1, 1, 1)

# Roof bar: a lidar between two camera pods, words along the front.
box((112, 11, 13), (0, 173, 58), bevel=1.6)
for x in (-48, 48): box((5, 9, 9), (x, 164, 56), alu, 0.6)
tube(8.6, 3, (0, 180, 57)); tube(8, 7.5, (0, 185, 57), lens, 0.3); tube(8.6, 3.2, (0, 190, 57), bevel=1.2)
for x in (-43, 43):
    box((17, 11, 13), (x, 184, 57), bevel=1.6); tube(3.9, 1.4, (x, 184, 63.8), alu, 0.3, "front"); tube(3.3, 1.8, (x, 184, 64.1), lens, 0.8, "front")
words("sensors", (0, 173, 64.6), 6.4, "front")
# Satellite receiver on the roof.
box((38, 10, 40), (30, 191, -62), bevel=1.6); tube(13, 5, (30, 197.5, -62), material("dome", (0.5, 0.5, 0.48), 0.5), 2.2); words("nav", (49.2, 191.4, -62), 5.8, "left")
for z in (-78, -46): box((30, 5, 3), (30, 185, z), alu, 0.4)
# Radio on the side, with its aerial.
box((11, 21, 48), (80, 122, -150), bevel=1.6); words("comms", (85.8, 122, -150), 6.6, "left")
for z in (-134, -166): tube(2, 5, (80, 134.5, z), alu, 0.5)
tube(0.75, 78, (80, 175, -166), case, 0); tube(0.75, 46, (80, 159, -134), case, 0)
# Warning sign on the door.
if not cutaway: box((1, 8, 62), (75.4, 84, 0), bevel=0.4); words("unmanned - keep clear", (76.1, 84, 0), 2.9, "left", thick=0.46)
if cutaway:
    box((58, 30, 66), (12, 86, -96), bevel=2); words("compute", (41.6, 90, -96), 7.4, "left")
    for k in range(9): box((50, 3, 1.6), (12, 102.5, -122 + k * 6.5), case, 0.3)
    for z in (-116, -104, -92): tube(2.2, 3, (42, 78, z), alu, 0.4, "left")
    box((30, 24, 52), (24, 82, 72), bevel=2); words("drive", (39.6, 84, 72), 7.4, "left"); tube(3, 36, (24, 82, 34), alu, 0.5, "front")

# ---------- studio ----------
bpy.ops.mesh.primitive_plane_add(size=11); floor = bpy.context.object; floor.data.materials.append(material("floor", (0.6, 0.6, 0.6), 0.9)); floor.visible_camera = False
def lamp(at, aim, size, power, colour=(1, 1, 1)):
    d = bpy.data.lights.new("l", "AREA"); d.shape = "RECTANGLE"; d.size, d.size_y = size; d.energy = power; d.color = colour
    o = bpy.data.objects.new("l", d); o.location = at; o.rotation_euler = (Vector(aim) - Vector(at)).to_track_quat("-Z", "Y").to_euler(); scene.collection.objects.link(o)
lamp((1.0, -0.6, 5.6), (0, 0, 0.8), (6.5, 3.2), 420, (1, 0.985, 0.96))     # overhead
lamp((-5.5, -5.5, 3.2), (0, -0.6, 0.9), (2.2, 4), 420, (1, 0.96, 0.9))       # front
lamp((6.5, -0.5, 2.3), (0, 0, 0.9), (6, 1.3), 210, (0.92, 0.96, 1))          # a long strip along the side
lamp((2.5, 6.5, 3.4), (0, 1, 1.2), (4, 1.6), 380)                            # behind
for z in (20, -110):  # a little light in the cabin, so the windows are not black
    d = bpy.data.lights.new("in", "POINT"); d.energy = 14; d.shadow_soft_size = 0.25; o = bpy.data.objects.new("in", d); o.location = P(0, 140, z); scene.collection.objects.link(o)
w = bpy.data.worlds.new("w"); scene.world = w; w.use_nodes = True; w.node_tree.nodes["Background"].inputs[0].default_value = (0.8, 0.82, 0.85, 1); w.node_tree.nodes["Background"].inputs[1].default_value = 0.5

cam = bpy.data.objects.new("c", bpy.data.cameras.new("c")); scene.collection.objects.link(cam); scene.camera = cam
aim = Vector((0.04, 0.0, 0.94)); yaw, dist = math.radians(41), 10.0
cam.location = aim + Vector((math.sin(yaw) * dist, -math.cos(yaw) * dist, 0.95)); cam.rotation_euler = (aim - cam.location).to_track_quat("-Z", "Y").to_euler()
cam.data.lens = 78

r = scene.render; r.engine = "CYCLES"; r.resolution_x = width; r.resolution_y = round(width / ASPECT); r.film_transparent = True; r.threads_mode = "AUTO"
c = scene.cycles; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02; c.use_denoising = True; c.denoiser = "OPENIMAGEDENOISE"; c.max_bounces = 8; c.transparent_max_bounces = 40; c.sample_clamp_indirect = 6
scene.view_settings.view_transform = "AgX"; scene.view_settings.look = "AgX - Medium High Contrast"; scene.view_settings.exposure = 0.12
r.image_settings.file_format = "PNG"; r.image_settings.color_mode = "RGBA"; 
bpy.context.view_layer.update()
for name, at in {"perception": (0, 178, 62), "drive-by-wire": (39, 84, 72), "compute": (41, 88, -96), "navigation": (45, 193, -62), "comms": (85, 128, -150)}.items():
    v = world_to_camera_view(scene, cam, Vector(P(*at))); print("SPOT", name, round(v.x, 3), round(1 - v.y, 3))
def shoot(path):
    r.filepath = path; bpy.ops.render.render(write_still=True); return Image.open(path).convert("RGBA")
with tempfile.TemporaryDirectory() as tmp:
    car = shoot(tmp + "/car.png")
    # The shadow on its own, so it never shows through the windows. Both pictures use the whole vehicle's shadow.
    floor.visible_camera = True; floor.is_shadow_catcher = True
    for o in scene.objects:
        if o != floor: o.visible_camera = False
    r.resolution_percentage = 50; c.samples = max(16, samples // 2); shade = shoot(tmp + "/shade.png").resize(car.size, Image.LANCZOS)
a = np.asarray(shade).astype(float)[..., 3] / 255; h, w_ = a.shape; y, x = np.mgrid[0:h, 0:w_]
edge = np.minimum(np.minimum(x / w_, 1 - x / w_) / 0.14, (1 - y / h) / 0.16).clip(0, 1); a = a * edge * edge * (3 - 2 * edge) * (0.45 if cutaway else 0.85)
under = np.zeros((h, w_, 4), np.uint8); under[..., :3] = (18, 18, 16); under[..., 3] = np.round(a * 255)
pic = Image.fromarray(under, "RGBA"); pic.alpha_composite(car); pic.save(out, **({"quality": 86, "method": 6} if out.endswith(".webp") else {}))
