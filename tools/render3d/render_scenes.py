"""Cenas publicitárias dos produtos: o print real entra como textura da tela.
Uso: python render_scenes.py <pasta_prints> <pasta_saida> <largura> <amostras> [cena ...]
Os prints já devem estar com dados demonstrativos (nunca dados reais)."""
import bpy, sys, os, math
A = sys.argv; sys.argv = [A[0], '.', '100', '16']
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import render_devices as R
from mathutils import Vector
PR, OUT, W, SPP, ONLY = A[1], A[2], int(A[3]), int(A[4]), A[5:]

def print_mat(path, k=.88):
    m = bpy.data.materials.new('p'); m.use_nodes = True; t = m.node_tree; t.nodes.clear()
    o = t.nodes.new('ShaderNodeOutputMaterial'); e = t.nodes.new('ShaderNodeEmission'); i = t.nodes.new('ShaderNodeTexImage')
    g = t.nodes.new('ShaderNodeBsdfGlossy'); a = t.nodes.new('ShaderNodeAddShader')
    i.image = bpy.data.images.load(os.path.abspath(path)); i.interpolation = 'Cubic'; e.inputs[1].default_value = k
    g.inputs[0].default_value = (.018, .018, .02, 1); g.inputs[1].default_value = .12
    t.links.new(i.outputs[0], e.inputs[0]); t.links.new(e.outputs[0], a.inputs[0]); t.links.new(g.outputs[0], a.inputs[1]); t.links.new(a.outputs[0], o.inputs[0])
    return m

def put(sc, path):
    _, p, par = sc
    me = bpy.data.meshes.new('s'); me.from_pydata([tuple(v + Vector((0, 0, .003))) for v in p], [], [(3, 2, 1, 0)])
    uv = me.uv_layers.new().data
    for l, c in zip(uv, ((0, 0), (1, 0), (1, 1), (0, 1))): l.uv = c
    ob = bpy.data.objects.new('s', me); bpy.context.collection.objects.link(ob); ob.parent = par; me.materials.append(print_mat(path))

def ribbon(pts, col, w=.012, s=1.0):
    c = bpy.data.curves.new('r', 'CURVE'); c.dimensions = '3D'; c.bevel_depth = w; c.resolution_u = 40
    sp = c.splines.new('NURBS'); sp.points.add(len(pts) - 1); sp.order_u = 4; sp.use_endpoint_u = True
    for a, b in zip(sp.points, pts): a.co = (*b, 1)
    o = bpy.data.objects.new('r', c); bpy.context.collection.objects.link(o)
    c.materials.append(R.mat('rb', (0, 0, 0), 0, .5, 0, col, s))

def base(cam, tgt, focal, warm):
    R.SPP = SPP; s = R.reset(); s.render.film_transparent = False
    s.render.resolution_x = W; s.render.resolution_y = W * 9 // 16
    s.view_settings.view_transform = 'Standard'; s.view_settings.look = 'None'
    s.cycles.sample_clamp_indirect = 4; s.cycles.adaptive_threshold = .025
    b = s.world.node_tree.nodes['Background'].inputs; b[0].default_value = (.0025, .007, .024, 1)
    fl = R.mat('floor', (.004, .008, .018), .0, .23, .6)
    bpy.ops.mesh.primitive_plane_add(size=80, location=(0, 0, 0)); bpy.context.object.data.materials.append(fl)
    wall = R.mat('wall', (.006, .02, .06), 0, .75)
    bpy.ops.mesh.primitive_plane_add(size=60, location=(0, 11, 0), rotation=(math.pi/2, 0, 0)); bpy.context.object.data.materials.append(wall)
    R.light((0, 6.5, 3.4), (5, 1), 105, (.03, .22, 1), (0, 11, 2.2))
    R.light((-6, -3, 6), (4, 2), 260, (.8, .9, 1), tgt)
    R.light((6.5, 1.5, 3), (1.2, 5), 330, warm, tgt)
    R.light((-6.5, 2.5, 2.4), (1, 5), 330, (0, .5, 1), tgt)
    R.light((0, 3.8, 7), (8, 2), 330, (.7, .84, 1), tgt)
    cd = bpy.data.cameras.new('c'); cd.lens = focal; cd.dof.use_dof = True; cd.dof.aperture_fstop = 9
    c = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(c); c.location = cam
    c.rotation_euler = (Vector(tgt) - Vector(cam)).to_track_quat('-Z', 'Y').to_euler(); cd.dof.focus_distance = (Vector(tgt) - Vector(cam)).length
    s.camera = c
    return s

def conect():
    s = base((0, -11.4, 2.2), (.1, 0, 1.3), 50, (1, .62, .2)); M = R.materials()
    put(R.monitor(M, R.empty((-1.75, .55, 0), (0, 0, 13))), os.path.join(PR, 'conect-painel.png'))
    put(R.laptop(M, R.empty((1.95, -.95, 0), (0, 0, -17)), 1.665), os.path.join(PR, 'conect-acesso.png'))
    G = (1, .52, .1)
    ribbon([(-9, 6, 1.1), (-4, 5, 3.6), (0, 6, 4.3), (4, 5, 2.4), (9, 6, 4.6)], G, .016)
    ribbon([(-9, 7, .5), (-3, 6, 1.6), (2, 7, 4.4), (5, 6, 3.4), (10, 7, 1.2)], (.02, .3, 1), .012)
    ribbon([(-9, 3, .03), (-3, 2.2, .03), (3, 3.2, .03), (9, 1.6, .03)], G, .012, .8)
    return s

def nexus():
    s = base((0, -9.4, 2.15), (.05, 0, .98), 69, (.35, .2, 1)); M = R.materials()
    put(R.laptop(M, R.empty((.1, -.2, 0), (0, 0, 17)), 1.665), os.path.join(PR, 'nexus-visao.png'))
    ribbon([(-9, 6, 3.6), (-4, 5, 1.2), (0, 6, 3.6), (4, 5, 3.0), (9, 6, .8)], (0, .55, 1), .016)
    ribbon([(-9, 7, 1), (-4, 6, 3.4), (1, 7, 2.6), (5, 6, 1.2), (10, 7, 4.4)], (.3, .16, 1), .015)
    ribbon([(-7, 1.6, .03), (-2, 2.4, .03), (3, 1.4, .03), (8, 2.6, .03)], (0, .55, 1), .012, .8)
    return s

def ai():
    s = base((0, -9.4, 2.15), (-.05, 0, .98), 69, (0, .5, 1)); M = R.materials()
    put(R.laptop(M, R.empty((-.1, -.2, 0), (0, 0, -17)), 1.665), os.path.join(PR, 'ai-agentes.png'))
    ribbon([(-9, 6, 1.4), (-4, 5, 3.5), (0, 6, 3.2), (4, 5, 1.0), (9, 6, 3.6)], (0, .75, 1), .016)
    ribbon([(-9, 7, 4), (-4, 6, 1.4), (1, 7, 3.4), (5, 6, 3.0), (10, 7, .6)], (.02, .2, 1), .014)
    ribbon([(-7, 2.4, .03), (-2, 1.5, .03), (3, 2.6, .03), (8, 1.5, .03)], (0, .75, 1), .012, .8)
    return s

def performance():
    s = base((0, -11.4, 2.1), (.05, 0, 1.46), 67, (0, .8, .75)); M = R.materials()
    put(R.monitor(M, R.empty((.05, 0, 0), (0, 0, -15))), os.path.join(PR, 'performance-painel.png'))
    ribbon([(-9, 6, .8), (-4, 5, 2.2), (0, 6, 2.6), (4, 5, 4.2), (9, 6, 4.4)], (0, .8, .7), .016)
    ribbon([(-9, 7, 2.4), (-4, 6, 1.2), (1, 7, 3.6), (5, 6, 2.6), (10, 7, 3.6)], (.02, .25, 1), .014)
    ribbon([(-7, 1.8, .03), (-2, 2.8, .03), (3, 1.6, .03), (8, 2.6, .03)], (0, .8, .7), .012, .8)
    return s

os.makedirs(OUT, exist_ok=True)
for n, f in (('conect', conect), ('nexus', nexus), ('ai', ai), ('performance', performance)):
    if ONLY and n not in ONLY: continue
    s = f(); s.render.filepath = os.path.join(OUT, n + '.png'); s.render.image_settings.color_mode = 'RGB'; bpy.ops.render.render(write_still=True)
    # brilho óptico (bloom) das fitas de luz e telas
    from PIL import Image, ImageChops, ImageFilter
    im = Image.open(s.render.filepath).convert('RGB'); q = im.resize((W // 4, W * 9 // 64))
    r_, g_, b_ = q.split(); mn = ImageChops.darker(ImageChops.darker(r_, g_), b_)  # só luz colorida: telas brancas não estouram
    hi = Image.merge('RGB', [ImageChops.subtract(c, mn) for c in (r_, g_, b_)]).point(lambda v: max(0, v - 45) * 1.6)
    for r, k in ((W / 700, .55), (W / 220, .6), (W / 60, .55)):
        im = ImageChops.screen(im, hi.filter(ImageFilter.GaussianBlur(r)).point(lambda v: v * k).resize(im.size, Image.BICUBIC))
    im.save(s.render.filepath)
