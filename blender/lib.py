import bpy, bmesh, math, random
from mathutils import Vector, Euler

P = dict(cream='#FBF1E6', white='#FDFBF7', blush='#F4B9C6', rose='#E58FA6', peach='#FFC9A3', coral='#F59C86',
         butter='#FFE39A', mint='#B5E3CC', sage='#8CC7A6', sky='#B7D7F4', blue='#8AB6E8', lilac='#CDBBF2', violet='#A993E0',
         wood='#E3B98C', wood2='#C99A70', ink='#4A3D5C', slate='#7C7394', metal='#C9C7D6', card='#D9A873', leaf='#79B98A', leaf2='#9AD0A0', terra='#D9886C', black='#2F2838')
def lin(h):
    v=[int(h[i:i+2],16)/255 for i in (1,3,5)]
    return [c/12.92 if c<=0.04045 else ((c+0.055)/1.055)**2.4 for c in v]+[1]
MATS={}
def mat(c, emit=0.0, rough=0.7):
    k=(c,emit,rough)
    if k not in MATS:
        m=bpy.data.materials.new(f'{c}_{emit}_{rough}'); m.use_nodes=True
        b=m.node_tree.nodes['Principled BSDF']; col=lin(P.get(c,c))
        b.inputs['Base Color'].default_value=col; b.inputs['Roughness'].default_value=rough
        b.inputs['Specular IOR Level'].default_value=0.2
        if emit: b.inputs['Emission Color'].default_value=col; b.inputs['Emission Strength'].default_value=emit
        MATS[k]=m
    return MATS[k]

def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); MATS.clear(); random.seed(7)

def obj(name, bm, c, loc=(0,0,0), rot=(0,0,0), emit=0.0, smooth=True):
    me=bpy.data.meshes.new(name); bm.to_mesh(me); bm.free()
    o=bpy.data.objects.new(name, me); bpy.context.scene.collection.objects.link(o)
    o.location=loc; o.rotation_euler=rot; me.materials.append(mat(c,emit))
    if smooth:
        for p in me.polygons: p.use_smooth=True
        me.set_sharp_from_angle(angle=math.radians(40))
    return o

def bevel(o, w, seg=3):
    if w<=0: return o
    m=o.modifiers.new('b','BEVEL'); m.width=w; m.segments=seg; m.limit_method='ANGLE'
    return o

def box(size, loc, c, bv=0.04, rot=(0,0,0), emit=0.0, name='s'):
    bm=bmesh.new(); bmesh.ops.create_cube(bm,size=1)
    bmesh.ops.scale(bm,vec=size,verts=bm.verts)
    return bevel(obj(name,bm,c,loc,rot,emit), min(bv, min(size)*0.45), 2 if bv<0.03 else 3)

def cyl(r, h, loc, c, bv=0.02, rot=(0,0,0), emit=0.0, seg=28, r2=None, name='s'):
    bm=bmesh.new(); bmesh.ops.create_cone(bm,cap_ends=True,segments=seg,radius1=r,radius2=r if r2 is None else r2,depth=h)
    return bevel(obj(name,bm,c,loc,rot,emit), min(bv, r*0.4, h*0.4), 2)

def ball(r, loc, c, scale=(1,1,1), emit=0.0, name='s', sub=3):
    bm=bmesh.new(); bmesh.ops.create_icosphere(bm,subdivisions=sub,radius=r)
    bmesh.ops.scale(bm,vec=scale,verts=bm.verts)
    return obj(name,bm,c,loc,(0,0,0),emit)

def tube(pts, r, c, emit=0.0, name='s'):
    cu=bpy.data.curves.new(name,'CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=4; cu.use_fill_caps=True
    sp=cu.splines.new('BEZIER'); sp.bezier_points.add(len(pts)-1)
    for p,co in zip(sp.bezier_points,pts): p.co=co; p.handle_left_type=p.handle_right_type='AUTO'
    cu.resolution_u=8
    o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat(c,emit)); return o

def torus(R, r, loc, c, rot=(0,0,0), emit=0.0, name='s'):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=40, minor_segments=10, location=loc, rotation=rot)
    o=bpy.context.object; o.name=name; o.data.materials.append(mat(c,emit))
    for p in o.data.polygons: p.use_smooth=True
    return o

FONT=None
def text(s, size, loc, c, rot=(math.pi/2,0,0), depth=0.025, emit=0.0, align='CENTER', name=None):
    name=name or f't_{c}'
    cu=bpy.data.curves.new(name,'FONT'); cu.body=s; cu.size=size; cu.extrude=depth; cu.align_x=align; cu.align_y='CENTER'
    cu.bevel_depth=min(0.006,depth*0.3); cu.resolution_u=4; cu.offset=size*0.012
    if FONT: cu.font=FONT
    o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o); o.location=loc; o.rotation_euler=rot
    cu.materials.append(mat(c,emit)); return o

def group(objs, name, origin):
    """join a list into one dynamic object whose origin is `origin`"""
    realise(objs)
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active=objs[0]
    if len(objs)>1: bpy.ops.object.join()
    o=bpy.context.view_layer.objects.active; o.name=name
    bpy.context.scene.cursor.location=origin; bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    return o

def realise(objs=None):
    objs=[o for o in (objs or bpy.context.scene.objects) if o.type in ('MESH','CURVE','FONT')]
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs:
        if o.type!='MESH' or o.modifiers: o.select_set(True)
    sel=bpy.context.selected_objects
    if sel:
        bpy.context.view_layer.objects.active=sel[0]; bpy.ops.object.convert(target='MESH')
    for o in objs: o.select_set(True)

# ---------- furniture and props ----------
def room(wall, floor, trim, plank=True, window=True):
    box((10,10,0.5),(0,0,-0.25),trim,0.12)
    if plank:
        for i in range(12):
            x=-4.95+i*0.825+0.4125
            for j,(y0,y1) in enumerate(((-4.95,-4.95+random.uniform(3,7)),(None,4.95))):
                if y0 is None: y0=prev
                prev=y1
                box((0.81,y1-y0-0.015,0.04),(x,(y0+y1)/2,0.02),floor if (i+j)%3 else 'wood2' if floor=='wood' else floor,0.008)
    else:
        for i in range(8):
            for j in range(8):
                box((1.22,1.22,0.04),(-4.34+i*1.24,-4.34+j*1.24,0.02),floor if (i+j)%2 else 'white',0.012)
    # back wall (+y) with window, left wall (-x)
    H=4.4
    if window:
        box((3.2,0.3,H),(-3.4,5.0,H/2),wall,0.03); box((3.2,0.3,H),(3.4,5.0,H/2),wall,0.03)
        box((3.6,0.3,1.3),(0,5.0,0.65),wall,0.0); box((3.6,0.3,0.8),(0,5.0,4.0),wall,0.0)
        box((3.55,0.06,2.35),(0,5.12,2.45),'sky',0.0,emit=0.55)
        for dx,dz in ((-1.2,3.1),(0.7,2.8)):
            for k,(ox,r) in enumerate(((-0.3,0.2),(0,0.3),(0.32,0.22))): ball(r,(dx+ox,5.06,dz),'white',(1,0.2,0.8),emit=0.6)
        for x in (-1.8,0,1.8): box((0.09,0.16,2.4),(x,4.9,2.5),'white',0.02)
        for z in (1.3,2.5,3.65): box((3.7,0.16,0.09),(0,4.9,z),'white',0.02)
        box((3.9,0.45,0.12),(0,4.78,1.27),'white',0.04)
    else:
        box((10,0.3,H),(0,5.0,H/2),wall,0.03)
    box((0.3,10.3,H),(-5.0,0.15,H/2),wall,0.03)
    for (s,l) in (((10,0.1,0.22),(0,4.82,0.13)),((0.1,10,0.22),(-4.82,0,0.13))): box(s,l,'white',0.02)
    box((10.3,0.45,0.16),(0,5.0,H+0.06),trim,0.05); box((0.45,10.45,0.16),(-5.0,0.15,H+0.06),trim,0.05)

def rug(x,y,w,d,c1,c2):
    box((w,d,0.035),(x,y,0.055),c1,0.015); box((w-0.35,d-0.35,0.012),(x,y,0.078),c2,0.004); box((w-0.7,d-0.7,0.012),(x,y,0.085),c1,0.004)

def plant(x,y,z=0.04,s=1.0,pot='terra'):
    cyl(0.24*s,0.45*s,(x,y,z+0.225*s),pot,0.04,r2=0.33*s); torus(0.33*s,0.04*s,(x,y,z+0.45*s),pot); cyl(0.29*s,0.03,(x,y,z+0.44*s),'ink')
    for i in range(16):
        a=i*2.4; h=z+0.6*s+random.random()*0.85*s; r=random.uniform(0.12,0.42)*s
        tip=(x+math.cos(a)*r, y+math.sin(a)*r, h)
        tube([(x,y,z+0.42*s),((x+tip[0])/2,(y+tip[1])/2,h+0.08*s),tip],0.012*s,'leaf')
        o=ball(0.17*s,tip,'leaf' if i%3 else 'leaf2',(1.25,0.72,0.12),sub=2); o.rotation_euler=(random.uniform(-.5,.5),random.uniform(-.2,.6),a)

def chair(x,y,a,c):
    R=lambda dx,dy: (x+dx*math.cos(a)-dy*math.sin(a), y+dx*math.sin(a)+dy*math.cos(a))
    box((0.8,0.76,0.17),(*R(0,0),0.82),c,0.08,(0,0,a)); box((0.76,0.16,0.9),(*R(0,0.45),1.45),c,0.08,(-0.1,0,a))
    for dx in (-0.44,0.44): box((0.1,0.55,0.08),(*R(dx,0.02),1.1),'slate',0.035,(0,0,a)); box((0.07,0.07,0.28),(*R(dx,0.15),0.95),'slate',0.02,(0,0,a))
    box((0.1,0.1,0.5),(*R(0,0.38),1.0),'slate',0.02,(0,0,a)); cyl(0.07,0.55,(x,y,0.48),'metal')
    for i in range(5):
        t=a+i*1.2566; box((0.45,0.09,0.07),(x+math.cos(t)*0.22,y+math.sin(t)*0.22,0.2),'slate',0.025,(0,0,t)); ball(0.075,(x+math.cos(t)*0.43,y+math.sin(t)*0.43,0.11),'black')

def desk(x,y,w=2.6,d=1.2,top='white',leg='wood',drawers=True,a=0):
    R=lambda dx,dy: (x+dx*math.cos(a)-dy*math.sin(a), y+dx*math.sin(a)+dy*math.cos(a))
    box((w,d,0.11),(*R(0,0),1.3),top,0.035,(0,0,a))
    for dx in (-w/2+0.12,w/2-0.12):
        for dy in (-d/2+0.12,d/2-0.12): cyl(0.055,1.22,(*R(dx,dy),0.65),leg,0.01,r2=0.075)
    if drawers:
        box((0.75,d-0.2,0.6),(*R(w/2-0.55,0),0.93),leg,0.04,(0,0,a))
        for z in (1.08,0.8):
            box((0.66,0.03,0.23),(*R(w/2-0.55,-d/2+0.085),z),top,0.012,(0,0,a)); box((0.22,0.05,0.04),(*R(w/2-0.55,-d/2+0.05),z),'ink',0.015,(0,0,a))

def monitor(x,y,z,w=1.3,h=0.8,screen='ink',a=0,lines=True):
    R=lambda dx,dy: (x+dx*math.cos(a)-dy*math.sin(a), y+dx*math.sin(a)+dy*math.cos(a))
    box((w,0.09,h),(*R(0,0),z+h/2+0.22),'metal',0.035,(0,0,a))
    box((w-0.1,0.02,h-0.1),(*R(0,-0.05),z+h/2+0.22),screen,0.006,(0,0,a),emit=0.35)
    box((0.12,0.07,0.3),(*R(0,0.03),z+0.14),'metal',0.02,(0,0,a)); cyl(0.24,0.04,(*R(0,0),z+0.02),'metal')
    if lines:
        for i in range(6):
            lw=random.uniform(0.25,0.75)*(w-0.3); ind=random.choice((0,0.08,0.16))
            box((lw,0.01,0.035),(*R(-(w-0.3)/2+lw/2+ind,-0.064),z+h+0.07-i*(h-0.25)/6),random.choice(('mint','blush','butter','sky')),0,(0,0,a),emit=0.8)

def keyboard(x,y,z,a=0,c='white'):
    R=lambda dx,dy: (x+dx*math.cos(a)-dy*math.sin(a), y+dx*math.sin(a)+dy*math.cos(a))
    box((0.95,0.36,0.05),(*R(0,0),z+0.025),c,0.02,(0,0,a))
    for i in range(12):
        for j in range(4): box((0.058,0.058,0.03),(*R(-0.405+i*0.0735,-0.11+j*0.073),z+0.062),'blush' if (i in(0,11) and j==3) else 'cream',0.01,(0,0,a))
    box((0.16,0.24,0.07),(*R(0.68,0),z+0.035),c,0.035,(0,0,a))

def mug(x,y,z,c):
    cyl(0.11,0.24,(x,y,z+0.12),c,0.025); cyl(0.09,0.02,(x,y,z+0.235),'wood2'); torus(0.07,0.022,(x+0.13,y,z+0.12),c,(math.pi/2,0,0))

def books(x,y,z,n=5,a=0):
    cur=0
    for i in range(n):
        t=random.uniform(0.08,0.15); h=random.uniform(0.45,0.65)
        box((t,0.36,h),(x+cur*math.cos(a),y+cur*math.sin(a),z+h/2),random.choice(('blush','mint','butter','sky','lilac','peach','coral')),0.012,(0,0,a))
        box((t+0.004,0.364,0.04),(x+cur*math.cos(a),y+cur*math.sin(a),z+h*0.75),'white',0.004,(0,0,a)); cur+=t+0.012

def lamp(x,y,z,c):
    cyl(0.2,0.05,(x,y,z+0.025),c); tube([(x,y,z),(x-0.02,y,z+0.55),(x+0.25,y,z+0.85),(x+0.45,y,z+0.72)],0.028,'metal')
    cyl(0.22,0.24,(x+0.48,y,z+0.66),c,0.02,rot=(0,-0.35,0),r2=0.08); ball(0.08,(x+0.51,y,z+0.57),'butter',emit=4)

def pendant(x,y,z,c):
    cyl(0.012,4.4-z,(x,y,z+(4.4-z)/2),'ink',0); cyl(0.42,0.3,(x,y,z),c,0.02,r2=0.1); ball(0.15,(x,y,z-0.14),'butter',emit=3)

def frame(x,z,w,h,c,title,sub=None,wall='back',y=0):
    if wall=='back':
        Y=4.82
        box((w,0.07,h),(x,Y,z),'wood',0.025); box((w-0.14,0.02,h-0.14),(x,Y-0.04,z),c,0.008)
        text(title,min(0.24,(w-0.3)/max(1,len(title))*1.7),(x,Y-0.06,z+(0.1 if sub else 0)),'ink',depth=0.008)
        if sub: text(sub,min(0.12,(w-0.3)/max(1,len(sub))*1.8),(x,Y-0.06,z-0.2),'ink',depth=0.005)
    else:
        X=-4.82; r=(math.pi/2,0,math.pi/2)
        box((0.07,w,h),(X,y,z),'wood',0.025); box((0.02,w-0.14,h-0.14),(X+0.04,y,z),c,0.008)
        text(title,min(0.24,(w-0.3)/max(1,len(title))*1.7),(X+0.06,y,z+(0.1 if sub else 0)),'ink',r,0.008)
        if sub: text(sub,min(0.12,(w-0.3)/max(1,len(sub))*1.8),(X+0.06,y,z-0.2),'ink',r,0.005)

def sign(label, c, y=-0.2, z=3.55, size=0.5):
    """big name plate on the left wall"""
    r=(math.pi/2,0,math.pi/2); w=len(label)*size*0.6+0.6
    box((0.12,w,size*1.55),(-4.78,y,z),c,0.14); text(label,size,(-4.69,y,z),'white',r,0.035,emit=0.25)
    for d in (-w/2+0.18,w/2-0.18): ball(0.055,(-4.7,y+d,z),'butter',emit=2)

def shelf(x,y,z,w,a=0):
    box((w,0.4,0.07),(x,y,z),'wood',0.02,(0,0,a))

def robot(x,y,z,c,s=1.0):
    out=[cyl(0.22*s,0.34*s,(x,y,z+0.3*s),c,0.09*s), box((0.5*s,0.42*s,0.36*s),(x,y,z+0.68*s),'white',0.14*s),
         box((0.36*s,0.02,0.2*s),(x,y-0.215*s,z+0.69*s),'ink',0.008), cyl(0.012,0.18*s,(x,y,z+0.94*s),'metal'), ball(0.05*s,(x,y,z+1.04*s),'coral',emit=2)]
    for dx in (-0.08,0.08): out.append(ball(0.035*s,(x+dx*s,y-0.23*s,z+0.7*s),'mint',emit=3))
    for dx in (-0.28,0.28): out.append(ball(0.08*s,(x+dx*s,y,z+0.33*s),c,(0.7,0.8,1.5)))
    for dx in (-0.12,0.12): out.append(ball(0.09*s,(x+dx*s,y,z+0.09*s),'slate',(1,1.3,0.8)))
    return out
