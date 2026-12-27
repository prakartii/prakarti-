import sys, os, math, time, bpy, bmesh
import numpy as np, cv2
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
from floors import F
from build import light
OUT=os.path.join(os.path.dirname(os.path.abspath(__file__)),'out'); os.makedirs(OUT,exist_ok=True)
RES=2048
def select(objs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
def cull(o):
    """drop faces no camera angle can see: undersides and the outside of the two walls"""
    bm=bmesh.new(); bm.from_mesh(o.data); M=o.matrix_world; R=M.to_3x3()
    dead=[]
    for f in bm.faces:
        n=(R@f.normal).normalized(); c=M@f.calc_center_median()
        if (n.z<-0.9) or (n.y>0.9 and c.y>5.08) or (n.x<-0.9 and c.x<-5.08): dead.append(f)
    bmesh.ops.delete(bm,geom=dead,context='FACES'); bm.to_mesh(o.data); bm.free()
def run(n):
    t0=time.time(); reset()
    lib.FONT=bpy.data.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')
    F[n](); light(); realise()
    meshes=[o for o in bpy.context.scene.objects if o.type=='MESH']
    texts=[o for o in meshes if o.name.startswith('t_')]
    dyn=[o for o in meshes if o.name.startswith('d_')]
    static=[o for o in meshes if o not in texts and o not in dyn]
    select(static); bpy.ops.object.join(); st=bpy.context.view_layer.objects.active; st.name='static'
    cull(st)
    bake=[st]+dyn
    select(bake); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=math.radians(62), island_margin=0.0, area_weight=0.0)
    bpy.ops.uv.select_all(action='SELECT'); bpy.ops.uv.average_islands_scale()
    bpy.ops.uv.pack_islands(margin=0.0012, margin_method='FRACTION', rotate=True, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    img=bpy.data.images.new('bake',RES,RES,float_buffer=True)
    for m in bpy.data.materials:
        if not m.use_nodes: continue
        node=m.node_tree.nodes.new('ShaderNodeTexImage'); node.image=img; m.node_tree.nodes.active=node
    sc=bpy.context.scene; sc.cycles.samples=24; sc.cycles.adaptive_threshold=0.035; sc.view_settings.view_transform='Standard'
    select(bake)
    bpy.ops.object.bake(type='COMBINED', pass_filter={'DIRECT','INDIRECT','DIFFUSE','EMIT','COLOR'}, margin=5, use_clear=True)
    img.file_format='PNG'; img.save_render(f'{OUT}/{n}.png')
    a=cv2.imread(f'{OUT}/{n}.png',cv2.IMREAD_COLOR)
    a=cv2.fastNlMeansDenoisingColored(a,None,3,3,5,11)
    cv2.imwrite(f'{OUT}/{n}.webp',a,[cv2.IMWRITE_WEBP_QUALITY,86]); os.remove(f'{OUT}/{n}.png')
    # text: one mesh per colour
    by={}
    for o in texts: by.setdefault(o.name[2:].split('.')[0],[]).append(o)
    out=list(bake)
    for c,objs in by.items():
        select(objs)
        if len(objs)>1: bpy.ops.object.join()
        o=bpy.context.view_layer.objects.active; o.name=f't_{c}'; out.append(o)
    select(out)
    bpy.ops.export_scene.gltf(filepath=f'{OUT}/{n}.glb', use_selection=True, export_format='GLB', export_materials='NONE', export_normals=False, export_yup=True, export_apply=True)
    print(n,'baked',round(time.time()-t0),'s', os.path.getsize(f'{OUT}/{n}.glb')//1024,'KB glb', os.path.getsize(f'{OUT}/{n}.webp')//1024,'KB tex', flush=True)
for n in sys.argv[1:]: run(n)
