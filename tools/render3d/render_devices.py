"""Renderiza os dispositivos 3D da vitrine (Blender/Cycles, fundo transparente).
Uso:  pip install bpy==5.3.1 pillow
      python render_devices.py <pasta_saida> <largura_px> <amostras> [nome ...]
Gera <nome>.png recortado e quads.json com os 4 cantos da tela de cada
dispositivo (em px, ordem: sup-esq, sup-dir, inf-dir, inf-esq). O site usa esses
cantos para encaixar a interface (ou a imagem definitiva) em perspectiva."""
import bpy, sys, json, math, os
from mathutils import Vector, Matrix
from bpy_extras.object_utils import world_to_camera_view
from PIL import Image

OUT, RES, SPP = sys.argv[1], int(sys.argv[2]), int(sys.argv[3])
ONLY = sys.argv[4:]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    s = bpy.context.scene
    s.render.engine = 'CYCLES'
    s.cycles.samples = SPP
    s.cycles.use_denoising = True
    s.cycles.max_bounces = 6
    s.render.film_transparent = True
    s.render.resolution_x = s.render.resolution_y = RES
    s.render.image_settings.color_mode = 'RGBA'
    s.view_settings.view_transform = 'AgX'
    s.view_settings.look = 'AgX - Medium High Contrast'
    w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True
    w.node_tree.nodes['Background'].inputs[0].default_value = (.012, .03, .075, 1)
    w.node_tree.nodes['Background'].inputs[1].default_value = 1.0
    return s

def mat(name, col, metal=0., rough=.4, coat=0., emit=None, es=0.):
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF'].inputs
    b['Base Color'].default_value = (*col, 1); b['Metallic'].default_value = metal
    b['Roughness'].default_value = rough; b['Coat Weight'].default_value = coat
    if emit:
        b['Emission Color'].default_value = (*emit, 1); b['Emission Strength'].default_value = es
    return m

def slab(w, h, r, t, bev, m, loc=(0, 0, 0), parent=None):
    """Placa w x h com cantos r, espessura t e aresta arredondada bev (plano XY, centro na origem)."""
    c = bpy.data.curves.new('c', 'CURVE'); c.dimensions = '2D'; c.fill_mode = 'BOTH'
    c.extrude = max(t / 2 - bev, .0001); c.bevel_depth = bev; c.bevel_resolution = 5; c.offset = -bev
    pts = []; n = 14
    for cx, cy, a0 in ((w/2-r, h/2-r, 0), (-w/2+r, h/2-r, 90), (-w/2+r, -h/2+r, 180), (w/2-r, -h/2+r, 270)):
        for i in range(n + 1):
            a = math.radians(a0 + 90 * i / n); pts.append((cx + r*math.cos(a), cy + r*math.sin(a)))
    sp = c.splines.new('POLY'); sp.points.add(len(pts) - 1)
    for p, q in zip(sp.points, pts): p.co = (*q, 0, 1)
    sp.use_cyclic_u = True
    o = bpy.data.objects.new('slab', c); bpy.context.collection.objects.link(o)
    o.data.materials.append(m); o.location = loc; o.parent = parent
    return o

def empty(loc=(0, 0, 0), rot=(0, 0, 0), parent=None):
    e = bpy.data.objects.new('e', None); bpy.context.collection.objects.link(e)
    e.location = loc; e.rotation_euler = [math.radians(a) for a in rot]; e.parent = parent
    return e

def light(loc, size, power, col, target=(0, 0, .8)):
    l = bpy.data.lights.new('l', 'AREA'); l.shape = 'RECTANGLE'; l.size, l.size_y = size
    l.energy = power; l.color = col
    o = bpy.data.objects.new('l', l); bpy.context.collection.objects.link(o); o.location = loc
    o.rotation_euler = (Vector(target) - Vector(loc)).to_track_quat('-Z', 'Y').to_euler()

def screen(w, h, r, z, parent, m):
    s = slab(w, h, r, .002, .0005, m, (0, 0, z), parent)
    return s, [Vector((-w/2, h/2, z)), Vector((w/2, h/2, z)), Vector((w/2, -h/2, z)), Vector((-w/2, -h/2, z))], parent

def materials():
    return dict(
        alu=mat('alu', (.46, .49, .55), 1, .34), edge=mat('edge', (.42, .46, .54), 1, .2),
        glass=mat('glass', (.004, .005, .008), 0, .06, 1), key=mat('key', (.012, .014, .02), 0, .42),
        well=mat('well', (.02, .024, .034), .6, .5), pad=mat('pad', (.38, .41, .47), 1, .26),
        scr=mat('scr', (.002, .004, .01), 0, .1, 0, (.05, .22, .62), .55))

def laptop(M, root, sh=1.85):
    slab(3.12, 2.16, .13, .11, .035, M['alu'], (0, 0, .055), root)
    slab(2.72, 1.0, .04, .004, .001, M['well'], (0, .36, .111), root)
    rows = [(14, .11), (14, .165), (14, .165), (13, .165), (12, .165)]
    y = .82
    for n, kh in rows:
        kw = 2.66 / n
        for i in range(n):
            slab(kw - .025, kh - .02, .018, .022, .006, M['key'], (-1.33 + kw*(i+.5), y - kh/2, .118), root)
        y -= kh + .008
    for x, w in ((-1.14, .38), (-.84, .18), (0, 1.36), (.84, .18), (1.14, .38)):
        slab(w - .02, .15, .018, .022, .006, M['key'], (x, y - .08, .118), root)
    slab(1.18, .72, .04, .003, .001, M['pad'], (0, -.62, .111), root)
    slab(.5, .05, .02, .01, .003, M['well'], (0, -1.066, .105), root)
    hinge = empty((0, 1.05, .10), (102 - 0, 0, 0), root)
    slab(2.3, .07, .03, .07, .03, M['well'], (0, .0, 0), hinge)
    slab(3.12, sh + .21, .13, .05, .02, M["alu"], (0, sh/2 + .125, -.02), hinge)
    slab(3.07, sh + .16, .11, .006, .002, M["glass"], (0, sh/2 + .125, .006), hinge)
    c = empty((0, sh/2 + .14, 0), parent=hinge)
    return screen(2.96, sh, .05, .0105, c, M['scr'])

def monitor(M, root):
    slab(1.35, .95, .1, .05, .02, M['alu'], (0, .15, .025), root)
    st = empty((0, .32, .0), (90, 0, 0), root)
    slab(.42, 1.5, .04, .07, .025, M['alu'], (0, .75, 0), st)
    h = empty((0, .16, 1.72), (88, 0, 0), root)
    slab(4.1, 2.42, .09, .1, .035, M['alu'], (0, 0, 0), h)
    slab(4.06, 2.38, .07, .006, .002, M['glass'], (0, 0, .051), h)
    c = empty((0, 0, 0), parent=h)
    return screen(3.95, 2.222, .03, .0555, c, M['scr'])

def tablet(M, root):
    slab(2.5, 1.79, .15, .07, .03, M['edge'], (0, 0, 0), root)
    slab(2.455, 1.745, .13, .006, .002, M['glass'], (0, 0, .034), root)
    return screen(2.32, 1.61, .07, .0385, empty(parent=root), M['scr'])

def phone(M, root):
    slab(.76, 1.6, .145, .085, .036, M['edge'], (0, 0, 0), root)
    slab(.728, 1.568, .13, .006, .002, M['glass'], (0, 0, .0415), root)
    slab(.012, .16, .005, .04, .004, M['edge'], (.381, .25, 0), root)
    return screen(.69, 1.53, .11, .046, empty(parent=root), M['scr'])

# nome: (modelo, rotação do objeto, câmera, alvo, foco)
UP = 90
SHOTS = {
    'notebook-a': (laptop, (0, 0, -24), (0, -9.5, 2.5), (0, .2, .95), 62),
    'notebook-b': (laptop, (0, 0, 20), (0, -9.5, 2.1), (0, .2, .95), 62),
    'monitor':    (monitor, (0, 0, -18), (0, -12, 2.2), (0, .1, 1.4), 70),
    'tablet':     (tablet, (62, 8, -26), (0, -9.5, 1.2), (0, 0, 0), 80),
    'celular-a':  (phone, (80, -7, 26), (0, -8, .8), (0, 0, 0), 100),
    'celular-b':  (phone, (78, 7, -28), (0, -8, .8), (0, 0, 0), 100),
}

def main():
    os.makedirs(OUT, exist_ok=True); qf = os.path.join(OUT, 'quads.json')
    quads = json.load(open(qf)) if os.path.exists(qf) else {}
    for name, (fn, rot, cam_loc, tgt, focal) in SHOTS.items():
        if ONLY and name not in ONLY: continue
        s = reset(); M = materials(); root = empty((0, 0, 0), rot)
        _, pts, par = fn(M, root)
        z = tgt[2]
        light((-4.5, -3.5, 5 + z), (4, 2.2), 420, (.80, .90, 1), tgt)
        light((5.5, .5, 2.2 + z), (1.2, 5), 520, (.06, .30, 1), tgt)
        light((-5, 2.6, 1.6 + z), (1, 5), 420, (0, .62, 1), tgt)
        light((0, 3.6, 5.5 + z), (6, 2), 640, (.72, .84, 1), tgt)
        light((1.5, -8, 5.5 + z), (6, 1.2), 160, (.75, .86, 1), tgt)
        cd = bpy.data.cameras.new('c'); cd.lens = focal
        cam = bpy.data.objects.new('c', cd); bpy.context.collection.objects.link(cam)
        cam.location = cam_loc
        cam.rotation_euler = (Vector(tgt) - Vector(cam_loc)).to_track_quat('-Z', 'Y').to_euler()
        s.camera = cam; bpy.context.view_layer.update()
        q = []
        for p in pts:
            v = world_to_camera_view(s, cam, par.matrix_world @ p); q.append((v.x * RES, (1 - v.y) * RES))
        raw = os.path.join(OUT, name + '_raw.png'); s.render.filepath = raw
        bpy.ops.render.render(write_still=True)
        im = Image.open(raw); box = im.getchannel('A').point(lambda a: 255 if a > 8 else 0).getbbox()
        im.crop(box).save(os.path.join(OUT, name + '.png')); os.remove(raw)
        quads[name] = dict(w=box[2]-box[0], h=box[3]-box[1], quad=[[round(x-box[0], 2), round(y-box[1], 2)] for x, y in q])
        json.dump(quads, open(qf, 'w'), indent=1)
        print(name, box, quads[name], flush=True)
if __name__ == "__main__":
    main()
