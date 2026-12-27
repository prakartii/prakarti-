import sys, os, math, time, bpy
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
import lib
from lib import *
from floors import F
from mathutils import Vector

def light():
    sc=bpy.context.scene
    w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True
    bg=w.node_tree.nodes['Background']; bg.inputs['Color'].default_value=(0.78,0.76,0.92,1); bg.inputs['Strength'].default_value=0.62
    sun=bpy.data.lights.new('sun','SUN'); sun.energy=2.1; sun.color=(1,0.9,0.8); sun.angle=math.radians(25)
    o=bpy.data.objects.new('sun',sun); sc.collection.objects.link(o); o.rotation_euler=(math.radians(42),0,math.radians(28))
    a=bpy.data.lights.new('fill','AREA'); a.energy=70; a.size=5; a.color=(1,0.82,0.86)
    o=bpy.data.objects.new('fill',a); sc.collection.objects.link(o); o.location=(0.5,-0.5,4.6)
    sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.max_bounces=4; c.diffuse_bounces=3; c.glossy_bounces=1; c.use_adaptive_sampling=True

def preview(path, samples=24, w=960, h=800):
    sc=bpy.context.scene
    cam=bpy.data.cameras.new('c'); cam.lens=80; o=bpy.data.objects.new('c',cam); sc.collection.objects.link(o); sc.camera=o
    d=Vector((1,-1,0.72)).normalized(); o.location=d*36+Vector((0,0,1.6))
    o.rotation_euler=(-d).to_track_quat('-Z','Y').to_euler()
    sc.cycles.samples=samples; sc.cycles.use_denoising=True; sc.render.resolution_x=w; sc.render.resolution_y=h
    sc.view_settings.view_transform='Standard'; sc.render.film_transparent=True; sc.render.filepath=path
    bpy.ops.render.render(write_still=True)

if __name__=='__main__':
    mode=sys.argv[1]; names=sys.argv[2:]
    for n in names:
        t=time.time(); reset()
        try: lib.FONT=bpy.data.fonts.load(os.path.dirname(os.path.abspath(__file__))+'/../node_modules/@fontsource-variable/bricolage-grotesque/files/bricolage-grotesque-latin-wght-normal.woff2')
        except Exception as e: print('font',e)
        F[n](); light(); realise()
        if mode=='preview': preview(f'/tmp/blend/{n}.png')
        print(n, 'done', round(time.time()-t), 's, tris', sum(len(o.data.loop_triangles) or len(o.data.polygons) for o in bpy.context.scene.objects if o.type=='MESH'), flush=True)
