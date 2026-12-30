"""Lights the room with Cycles and writes everything the site loads to public/room.

    python bake.py room-source.glb ../../public/room [--size 2048] [--samples 256]

Needs Python 3.11 with `bpy` (or Blender's own Python), numpy and pillow.
"""
import argparse, gzip, io, json, math, os, struct, tempfile, time

import bpy
import bmesh
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from PIL import Image

args = argparse.ArgumentParser()
args.add_argument("source")
args.add_argument("out")
args.add_argument("--size", type=int, default=2048)
args.add_argument("--samples", type=int, default=256)
args = args.parse_args()
os.makedirs(args.out, exist_ok=True)
started = time.time()
say = lambda *m: print(f"[{time.time() - started:5.0f}s]", *m, flush=True)

to_blender = lambda p: (p[0], -p[2], p[1])

# ---- Read the export --------------------------------------------------------
raw = open(args.source, "rb").read()
json_length = struct.unpack("<I", raw[12:16])[0]
gltf = json.loads(raw[20 : 20 + json_length])
blob = raw[28 + json_length :]
extras = next(n["extras"] for n in gltf["nodes"] if "bulbs" in n.get("extras", {}))

for material in gltf["materials"]:
    texture = material.get("pbrMetallicRoughness", {}).get("baseColorTexture")
    if not texture or material["name"] == "screen":
        continue
    view = gltf["bufferViews"][gltf["images"][gltf["textures"][texture["index"]]["source"]]["bufferView"]]
    start = view.get("byteOffset", 0)
    picture = Image.open(io.BytesIO(blob[start : start + view["byteLength"]])).convert("RGB")
    picture.save(f"{args.out}/{material['name']}.webp", quality=86, method=6)

bpy.ops.wm.read_factory_settings(use_empty=True)
bpy.ops.import_scene.gltf(filepath=os.path.abspath(args.source))
scene = bpy.context.scene
objects = [o for o in scene.objects if o.type == "MESH"]
for o in objects:
    world = o.matrix_world.copy()
    o.parent = None
    o.matrix_world = world
part = lambda o: o.name.split("|")[0]
surface = lambda o: o.name.split("|")[1].split(".")[0]


def select(items):
    bpy.ops.object.select_all(action="DESELECT")
    for o in items:
        o.select_set(True)
    bpy.context.view_layer.objects.active = items[0]


# ---- Unwrap everything into one light map -----------------------------------
select(objects)
bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
for o in objects:
    if not o.data.uv_layers:
        o.data.uv_layers.new(name="UVMap")
    o.data.uv_layers.active = o.data.uv_layers.new(name="light")
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.mesh.remove_doubles(threshold=1e-5)
bpy.ops.object.mode_set(mode="OBJECT")
# Joining vertices scrambles the imported normals, so work them out afresh.
for o in objects:
    bpy.context.view_layer.objects.active = o
    if o.data.has_custom_normals:
        bpy.ops.mesh.customdata_custom_splitnormals_clear()
bpy.ops.object.shade_smooth_by_angle(angle=math.radians(50))

# ---- Set aside whatever no visitor can see ----------------------------------
# Backs, undersides and buried faces still block light, but get no light map and
# are not sent to the browser. Things that move are kept whole and hide nothing.
moves = lambda o: "pivot" in o

# Large faces are cut into tiles, so the part behind the furniture can go.
TILE = 0.3
for o in objects:
    if moves(o) or part(o) != "room":
        continue
    b = bmesh.new()
    b.from_mesh(o.data)
    for axis in range(3):
        for k in range(-20, 21):
            large = [f for f in b.faces if f.calc_area() > TILE * TILE * 1.2]
            pieces = {x for f in large for x in (f, *f.edges, *f.verts)}
            if pieces:
                normal = [float(i == axis) for i in range(3)]
                bmesh.ops.bisect_plane(b, geom=list(pieces), plane_co=[k * TILE * n for n in normal], plane_no=normal)
    b.to_mesh(o.data)
    b.free()

corners, sides = [], []
for o in objects:
    if not moves(o):
        sides += [[i + len(corners) for i in p.vertices] for p in o.data.polygons]
        corners += [v.co.copy() for v in o.data.vertices]
walls = BVHTree.FromPolygons(corners, sides)
# Everywhere the camera goes, and a little further.
eyes = [Vector(to_blender((x, y, z))) for x in (-0.85, 0.15, 1.2) for y in (0.5, 1.3, 2.3) for z in (1.4, 2.6, 4.2)]
eyes += [Vector(to_blender(p)) for p in (
    (-0.64, 1.12, 0.42), (-0.7, 1.3, 0.55), (-0.7, 0.95, 0.3), (-0.97, 1.52, 0.6), (-0.8, 1.6, 0.5), (-1.12, 1.42, 0.55),
    (0.6, 1.35, 0.92), (0.75, 1.6, 0.8), (0.9, 1.1, 0.8), (1.02, 2.4, 1.52), (1.2, 2.55, 1.6), (1.0, 2.3, 1.1),
    (-0.28, 1.0, 0.72), (-0.1, 1.15, 0.7), (-0.5, 0.95, 0.7), (0.4, 1.8, 1.0), (-0.3, 1.9, 1.1))]


def seen(o, polygon, both):
    points = [o.data.vertices[i].co for i in polygon.vertices]
    middle = polygon.center
    n = min(24, 1 + int(math.sqrt(polygon.area) / 0.05))
    spots = [middle] + [middle.lerp(p, 0.9) for p in points]
    if n > 1:
        # A grid over each triangle of the face.
        for a, b in zip(points, points[1:] + points[:1]):
            spots += [middle + (a - middle) * (i / n) + (b - middle) * (j / n) for i in range(n) for j in range(n - i)]
    for eye in eyes:
        facing = (eye - middle).dot(polygon.normal)
        if facing <= 0 and not both:
            continue
        for spot in spots:
            to = eye - spot
            if walls.ray_cast(spot + to.normalized() * 0.0015, to.normalized(), to.length)[0] is None:
                return True
    return False


shadows = []
for o in objects:
    if moves(o):
        continue
    unseen = [p.index for p in o.data.polygons if not seen(o, p, surface(o) in ("curtain", "shade", "knit"))]
    if not unseen:
        continue
    copy = o.copy()
    copy.data = o.data.copy()
    copy.name = "shadow"
    scene.collection.objects.link(copy)
    shadows.append((copy, surface(o)))
    for mesh, drop in ((o.data, set(unseen)), (copy.data, set(range(len(o.data.polygons))) - set(unseen))):
        b = bmesh.new()
        b.from_mesh(mesh)
        bmesh.ops.delete(b, geom=[f for f in b.faces if f.index in drop], context="FACES")
        b.to_mesh(mesh)
        b.free()
objects = [o for o in objects if len(o.data.polygons)]
say("kept", sum(len(o.data.polygons) for o in objects), "faces, set aside", sum(len(c.data.polygons) for c, _ in shadows))

select(objects)
bpy.ops.object.mode_set(mode="EDIT")
bpy.ops.mesh.select_all(action="SELECT")
bpy.ops.uv.smart_project(angle_limit=math.radians(66), island_margin=0, correct_aspect=False, scale_to_bounds=False)
bpy.ops.object.mode_set(mode="OBJECT")
# That cuts round things into shards, and the joins show. The ones seen close up are
# opened flat instead, like an orange peeled in halves or the label off a can.
# Where, how far it reaches, its radius, and which way the halves face.
ROUND = [
    ((1.6, 2.42, 0.86), 0.24, 0.17, "x"),  # helmet
    ((-0.565, 1.44, 0.14), 0.055, 0.04, "z"),  # speaker
    ((-1.175, 1.437, 0.205), 0.065, 0.045, "z"),  # pouch
    ((-0.63, 0.77, 0.42), 0.065, 0.045, "z"),  # mouse
    ((-0.665, 1.468, 0.17), 0.06, 0.0316, "label"),  # can
]
count = 0
for o in objects:
    if surface(o) not in ("gloss", "decals"):
        continue
    b = bmesh.new()
    b.from_mesh(o.data)
    layer = b.loops.layers.uv["light"]
    size = lambda f: abs(sum(p[layer].uv.cross(q[layer].uv) for p, q in zip(f.loops, [*f.loops[1:], f.loops[0]]))) / 2
    scale = math.sqrt(sum(size(f) for f in b.faces) / sum(f.calc_area() for f in b.faces)) * 1.4
    for place, reach, radius, facing in ROUND:
        middle = Vector(to_blender(place))
        left = {f for f in b.faces if all(abs(v) < reach for v in f.calc_center_median() - middle)}
        if facing == "label":
            left = {f for f in left if abs(f.normal.z) < 0.8 and (f.calc_center_median() - middle).xy.length > radius * 0.8}
        while left:
            piece, edge = set(), [left.pop()]
            while edge:
                f = edge.pop()
                piece.add(f)
                for other in {g for e in f.edges for g in e.link_faces} & left:
                    left.discard(other)
                    edge.append(other)
            if len(piece) < 50:
                continue
            count += 1
            for f in piece:
                centre = f.calc_center_median() - middle
                # Blender's y runs away from the window's side of the room.
                side = 1 if (centre.x if facing == "x" else -centre.y) > 0 else -1
                turned = math.atan2(centre.x, -centre.y)
                for corner in f.loops:
                    x, y, z = corner.vert.co - middle
                    if facing == "label":
                        turn = math.atan2(x, -y)
                        turn += math.tau * round((turned - turn) / math.tau)
                        u, v = turn * radius, z
                    else:
                        out, along = (x, y) if facing == "x" else (-y, x)
                        around = math.hypot(along, z) or 1e-9
                        bend = math.atan2(around, out * side) * radius
                        u, v = along / around * bend + side * 10, z / around * bend
                    corner[layer].uv = (u * scale, (v + count * 10) * scale)
    b.to_mesh(o.data)
    b.free()
say("peeled", count, "round pieces")
# Pleats and folds would be cut into slivers, so cloth keeps its own flat layout.
for o in objects:
    size = {"curtain": (0.72, 2.13), "knit": (0.8, 1.05), "shade": (0.37, 0.13)}.get(surface(o))
    if size:
        flat_uv = np.empty(len(o.data.loops) * 2, dtype=np.float32)
        o.data.uv_layers[0].data.foreach_get("uv", flat_uv)
        flat_uv = flat_uv.reshape(-1, 2)
        flat_uv = (flat_uv - flat_uv.min(0)) / np.ptp(flat_uv, axis=0) * np.float32(size)
        o.data.uv_layers["light"].data.foreach_set("uv", flat_uv.ravel())
# The same number of pixels per metre everywhere, except more on small things.
for o in objects:
    m = o.data
    m.calc_loop_triangles()
    uv = np.empty(len(m.loops) * 2, dtype=np.float32)
    m.uv_layers["light"].data.foreach_get("uv", uv)
    triangles = np.array([t.loops[:] for t in m.loop_triangles])
    a, b, c = (uv.reshape(-1, 2)[triangles[:, k]] for k in range(3))
    covered = np.abs((b - a)[:, 0] * (c - a)[:, 1] - (b - a)[:, 1] * (c - a)[:, 0]).sum() / 2
    scale = math.sqrt(sum(p.area for p in m.polygons) / covered)
    m.uv_layers["light"].data.foreach_set("uv", uv * scale * (1 if part(o) in ("room", "chair", "fan") else 2.2))


def pack():
    """Upright, as a thin strip at an angle comes out dashed."""
    bpy.ops.object.mode_set(mode="EDIT")
    bpy.ops.uv.select_all(action="SELECT")
    bpy.ops.uv.pack_islands(rotate=True, rotate_method="AXIS_ALIGNED", margin_method="FRACTION", margin=2.5 / args.size)
    bpy.ops.object.mode_set(mode="OBJECT")


def widen(least):
    """Makes every piece at least so wide, so that thin edges get light of their own."""
    widened = 0
    for o in objects:
        b = bmesh.new()
        b.from_mesh(o.data)
        layer = b.loops.layers.uv["light"]
        left = set(b.faces)
        while left:
            piece, edge = [], [left.pop()]
            while edge:
                f = edge.pop()
                piece.append(f)
                for corner in f.loops:
                    for other in corner.edge.link_loops:
                        if other.face not in left:
                            continue
                        mine = (corner[layer].uv, corner.link_loop_next[layer].uv)
                        theirs = (other[layer].uv, other.link_loop_next[layer].uv)
                        if other.vert != corner.vert:
                            theirs = theirs[::-1]
                        if all((p - q).length < 1e-6 for p, q in zip(mine, theirs)):
                            left.discard(other.face)
                            edge.append(other.face)
            spots = [corner[layer] for f in piece for corner in f.loops]
            for axis in (0, 1):
                low, high = min(s.uv[axis] for s in spots), max(s.uv[axis] for s in spots)
                if high - low < least:
                    widened += 1
                    grow = least / max(high - low, 1e-7)
                    for s in spots:
                        s.uv[axis] = low + (s.uv[axis] - low) * grow
        b.to_mesh(o.data)
        b.free()
    say("widened", widened, "thin pieces")


pack()
widen(3 / args.size)
pack()
for name in ("room|white", "detail|paint"):
    o = bpy.data.objects[name]
    points = [v.co for v in o.data.vertices]
    uv = o.data.uv_layers["light"].data
    side = lambda a, b, of: (of(a) - of(b)).length
    ends = [o.data.loops[p.loop_start].index for p in o.data.polygons[:400]]
    true = sum(side(i, i + 1, lambda k: points[o.data.loops[k].vertex_index]) for i in ends)
    flat = sum(side(i, i + 1, lambda k: uv[k].uv) for i in ends)
    say(name, round(flat * args.size / true), "pixels per metre")
say("unwrapped", len(objects), "meshes")

# ---- Surfaces ---------------------------------------------------------------
image = bpy.data.images.new("bake", args.size, args.size, float_buffer=True, alpha=False)
image.colorspace_settings.name = "Non-Color"
for o, kind in [(o, surface(o)) for o in objects] + shadows:
    old = o.data.materials[0]
    picture = next((n.image for n in old.node_tree.nodes if n.type == "TEX_IMAGE"), None)
    m = bpy.data.materials.new(o.name)
    m.use_nodes = True
    nodes, links = m.node_tree.nodes, m.node_tree.links
    nodes.clear()
    diffuse = nodes.new("ShaderNodeBsdfDiffuse")
    output = nodes.new("ShaderNodeOutputMaterial")
    # Light on near-black things is measured by dividing by almost nothing, which
    # comes out as speckle. Here they are a dark grey; the site shows the real colour.
    floor = nodes.new("ShaderNodeVectorMath")
    floor.operation = "MAXIMUM"
    floor.inputs[1].default_value = (0.06, 0.06, 0.06)
    if picture:
        sample, uv = nodes.new("ShaderNodeTexImage"), nodes.new("ShaderNodeUVMap")
        sample.image, uv.uv_map = picture, o.data.uv_layers[0].name
        links.new(uv.outputs[0], sample.inputs[0])
        links.new(sample.outputs[0], floor.inputs[0])
        links.new(floor.outputs[0], diffuse.inputs[0])
    elif kind in ("paint", "gloss"):
        colour, square = nodes.new("ShaderNodeVertexColor"), nodes.new("ShaderNodeVectorMath")
        colour.layer_name = o.data.color_attributes[0].name
        square.operation = "MULTIPLY"
        links.new(colour.outputs[0], square.inputs[0])
        links.new(colour.outputs[0], square.inputs[1])
        links.new(square.outputs[0], floor.inputs[0])
        links.new(floor.outputs[0], diffuse.inputs[0])
    else:
        diffuse.inputs[0].default_value = (0.86, 0.85, 0.82, 1) if kind == "curtain" else (0.85, 0.72, 0.52, 1)
    result = diffuse.outputs[0]
    if kind in ("curtain", "shade"):
        # Thin cloth lets light through as well as reflecting it.
        through, mix = nodes.new("ShaderNodeBsdfTranslucent"), nodes.new("ShaderNodeMixShader")
        through.inputs[0].default_value = diffuse.inputs[0].default_value
        mix.inputs[0].default_value = 0.5
        links.new(result, mix.inputs[1])
        links.new(through.outputs[0], mix.inputs[2])
        result = mix.outputs[0]
    links.new(result, output.inputs[0])
    target = nodes.new("ShaderNodeTexImage")
    target.image = image
    nodes.active = target
    o.data.materials.clear()
    o.data.materials.append(m)


def flat(name, colour):
    m = bpy.data.materials.new(name)
    m.use_nodes = True
    m.node_tree.nodes["Principled BSDF"].inputs["Base Color"].default_value = (*colour, 1)
    return m


# The wall behind the visitor, and the display, exist only for the light.
def box(size, at, colour):
    bpy.ops.mesh.primitive_cube_add(size=1, location=to_blender(at))
    o = bpy.context.object
    o.scale = (size[0], size[2], size[1])
    o.data.materials.append(flat("extra", colour))
    return o


box((3.8, 2.9, 0.05), (0, 1.35, 4.66), (0.45, 0.6, 0.68))
box((0.62, 0.37, 0.02), (-0.9, 1.055, 0.186), (0.01, 0.01, 0.01))

# ---- Light rigs, one per layer ----------------------------------------------
rigs = {"day": [], "fairy": [], "lamp": [], "screen": []}


def light(rig, kind, at, power, colour, **settings):
    data = bpy.data.lights.new(rig, kind)
    data.energy, data.color = power, colour
    for key, value in settings.items():
        if key != "aim":
            setattr(data, key, value)
    o = bpy.data.objects.new(rig, data)
    o.location = to_blender(at)
    if "aim" in settings:
        # Lights shine along their local -Z.
        o.rotation_euler = Vector(to_blender(settings["aim"])).to_track_quat("-Z", "Y").to_euler()
    scene.collection.objects.link(o)
    rigs[rig].append(o)


light("day", "SUN", (0.9, 3.6, -3.4), 7, (1, 0.88, 0.7), angle=math.radians(4), aim=(-0.18, -0.6, 0.78))
light("day", "AREA", (0.2, 1.3, -0.45), 90, (0.86, 0.94, 1), shape="RECTANGLE", size=1.7, size_y=2.3, aim=(0, 0, 1))
for bulb in extras["bulbs"]:
    light("fairy", "POINT", bulb, 0.2, (1, 0.6, 0.27), shadow_soft_size=0.006)
light("lamp", "POINT", extras["lamp"], 5, (1, 0.62, 0.32), shadow_soft_size=0.018)
light("screen", "AREA", (-0.9, 1.06, 0.202), 5, (0.84, 0.91, 1), shape="RECTANGLE", size=0.56, size_y=0.33, aim=(0, 0, 1))
light("screen", "AREA", (-0.315, 0.87, 0.2), 0.7, (0.12, 0.8, 0.34), shape="RECTANGLE", size=0.32, size_y=0.2, aim=(0.06, 0.28, 0.96))

# ---- Bake -------------------------------------------------------------------
receivers = [o for o in objects if surface(o) != "screen"]
select(receivers)
bpy.ops.object.duplicate()
bpy.ops.object.join()
joined = bpy.context.object
for o in receivers:
    o.hide_render = True
joined.data.uv_layers.active = joined.data.uv_layers["light"]

scene.render.engine = "CYCLES"
preferences = bpy.context.preferences.addons["cycles"].preferences
for kind in ("OPTIX", "CUDA", "METAL", "HIP"):
    try:
        preferences.compute_device_type = kind
        preferences.get_devices()
    except TypeError:
        continue
    if any(d.type == kind for d in preferences.devices):
        for d in preferences.devices:
            d.use = d.type == kind
        scene.cycles.device = "GPU"
        break
scene.cycles.samples = args.samples
scene.cycles.max_bounces = scene.cycles.diffuse_bounces = 8
scene.cycles.transmission_bounces = 8
scene.cycles.sample_clamp_indirect = 4
scene.cycles.light_sampling_threshold = 0
scene.render.bake.use_clear = True


def denoise(pixels):
    """Runs the pixels through Blender's denoiser by way of the compositor."""
    folder = tempfile.mkdtemp()
    source = bpy.data.images.new("noisy", args.size, args.size, float_buffer=True, alpha=False)
    source.colorspace_settings.name = "Non-Color"
    source.pixels.foreach_set(pixels.ravel())
    source.filepath_raw, source.file_format = f"{folder}/in.exr", "OPEN_EXR"
    source.save()
    clean = bpy.data.scenes.new("denoise")
    clean.render.resolution_x = clean.render.resolution_y = args.size
    clean.render.resolution_percentage = 100
    clean.view_settings.view_transform = "Raw"
    clean.camera = bpy.data.objects.new("camera", bpy.data.cameras.new("camera"))
    clean.collection.objects.link(clean.camera)
    clean.render.image_settings.file_format = "OPEN_EXR"
    clean.render.image_settings.color_depth = "32"
    clean.render.filepath = f"{folder}/out.exr"
    clean.use_nodes = True
    tree = clean.node_tree
    tree.nodes.clear()
    a, b, c = (tree.nodes.new(f"CompositorNode{n}") for n in ("Image", "Denoise", "Composite"))
    a.image = bpy.data.images.load(f"{folder}/in.exr")
    a.image.colorspace_settings.name = "Non-Color"
    tree.links.new(a.outputs[0], b.inputs[0])
    tree.links.new(b.outputs[0], c.inputs[0])
    bpy.ops.render.render(write_still=True, scene=clean.name)
    result = bpy.data.images.load(f"{folder}/out.exr")
    result.colorspace_settings.name = "Non-Color"
    out = np.empty(args.size * args.size * 4, dtype=np.float32)
    result.pixels.foreach_get(out)
    return out.reshape(args.size, args.size, 4)


layers = {}
for name in rigs:
    for rig, lights in rigs.items():
        for o in lights:
            o.hide_render = rig != name
    select([joined])
    bpy.ops.object.bake(type="DIFFUSE", pass_filter={"DIRECT", "INDIRECT"}, margin=5, margin_type="EXTEND")
    pixels = np.empty(args.size * args.size * 4, dtype=np.float32)
    image.pixels.foreach_get(pixels)
    light_map = np.maximum(denoise(pixels.reshape(args.size, args.size, 4))[::-1, :, :3], 0)
    peak = float(np.percentile(light_map[light_map.sum(2) > 0].max(1), 99.7))
    # Fourth roots keep detail in the shadows once squeezed into eight bits.
    coded = (np.clip(light_map / peak, 0, 1) ** 0.25 * 255 + 0.5).astype(np.uint8)
    full = Image.fromarray(coded)
    # WebP halves the colour resolution, which shows as blocks on dim walls.
    settings = {"quality": 85, "subsampling": "4:4:4", "speed": 3}
    full.save(f"{args.out}/light-{name}.avif", **settings)
    full.resize((args.size // 2,) * 2, Image.LANCZOS).save(f"{args.out}/light-{name}-small.avif", **settings)
    layers[name] = peak
    say(name, "baked, peak", round(peak, 3), "mean", round(float(light_map.mean()), 4))

# ---- Geometry, as small as it goes ------------------------------------------
data = bytearray()
meshes = []


def store(array):
    while len(data) % 4:
        data.append(0)
    offset = len(data)
    data.extend(array.tobytes())
    return offset


def squeeze(values):
    """Sixteen bits per number, plus what it takes to undo it."""
    low = values.min(0)
    span = np.maximum(values.max(0) - low, 1e-9)
    return np.round((values - low) / span * 65535).astype(np.uint16), low.tolist(), span.tolist()


for o in objects:
    m = o.data
    m.calc_loop_triangles()
    corners = np.empty(len(m.loop_triangles) * 3, dtype=np.int32)
    m.loop_triangles.foreach_get("loops", corners)
    vertex = np.empty(len(m.loops), dtype=np.int32)
    m.loops.foreach_get("vertex_index", vertex)
    position = np.empty(len(m.vertices) * 3, dtype=np.float32)
    m.vertices.foreach_get("co", position)
    position = position.reshape(-1, 3)[vertex[corners]][:, [0, 2, 1]] * np.float32([1, 1, -1])
    columns = {}

    def uv_of(name):
        uv = np.empty(len(m.loops) * 2, dtype=np.float32)
        m.uv_layers[name].data.foreach_get("uv", uv)
        return uv.reshape(-1, 2)[corners]

    entry = {"part": part(o), "surface": surface(o)}
    if "pivot" in o:
        entry["pivot"] = [round(v, 5) for v in o["pivot"]]
    columns["position"], *entry["position"] = squeeze(position)
    columns["light"], *entry["light"] = squeeze(uv_of("light"))
    if surface(o) in ("paint", "gloss"):
        attribute = m.color_attributes[0]
        colour = np.empty(len(attribute.data) * 4, dtype=np.float32)
        attribute.data.foreach_get("color", colour)
        colour = colour.reshape(-1, 4)[corners if attribute.domain == "CORNER" else vertex[corners]]
        columns["color"] = np.round(np.clip(colour, 0, 1) * 255).astype(np.uint8)
    elif surface(o) not in ("curtain", "shade"):
        columns["uv"], *entry["uv"] = squeeze(uv_of(m.uv_layers[0].name))
    if surface(o) == "gloss":
        normal = np.empty(len(m.loops) * 3, dtype=np.float32)
        m.corner_normals.foreach_get("vector", normal)
        normal = normal.reshape(-1, 3)[corners][:, [0, 2, 1]] * np.float32([1, 1, -1])
        columns["normal"] = np.pad(np.round(normal * 127).astype(np.int8), ((0, 0), (0, 1)))
    rows = np.concatenate([c.reshape(len(c), -1).astype(np.int32) for c in columns.values()], axis=1)
    _, first, index = np.unique(rows, axis=0, return_index=True, return_inverse=True)
    order = np.argsort(np.argsort(first))
    keep = np.sort(first)
    index = order[index.ravel()]
    entry["vertices"], entry["indices"] = len(keep), len(index)
    entry["wide"] = len(keep) > 65535
    entry["at"] = {name: store(c[keep]) for name, c in columns.items()}
    entry["at"]["index"] = store(index.astype(np.uint32 if entry["wide"] else np.uint16))
    meshes.append(entry)

header = json.dumps({"meshes": meshes, "layers": layers}, separators=(",", ":")).encode()
header += b" " * (-(len(header) + 4) % 4)
packed = gzip.compress(struct.pack("<I", len(header)) + header + bytes(data), 9, mtime=0)
open(f"{args.out}/room.bin", "wb").write(packed)
say("done:", sum(e["indices"] for e in meshes) // 3, "triangles,", sum(e["vertices"] for e in meshes), "vertices,",
    len(meshes), "meshes,", len(packed) // 1024, "KB")
