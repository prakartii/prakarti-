from lib import *
F={}
def floor(fn): F[fn.__name__]=fn; return fn

def carton(x,y,z,s,a=0,c='card'):
    o=[box((s,s,s*0.82),(x,y,z+s*0.41),c,0.025,(0,0,a)), box((s*0.16,s+0.004,0.008),(x,y,z+s*0.82+0.002),'butter',0,(0,0,a)),
       box((s*0.34,0.006,s*0.2),(x+math.sin(a)*(s/2+0.002),y-math.cos(a)*(s/2+0.002),z+s*0.42),'white',0,(0,0,a))]
    for i in range(5): o.append(box((s*0.025,0.004,s*0.1),(x+math.sin(a)*(s/2+0.006)+math.cos(a)*(-0.08+i*0.035)*s,y-math.cos(a)*(s/2+0.006)+math.sin(a)*(-0.08+i*0.035)*s,z+s*0.42),'ink',0,(0,0,a)))
    return o
def pallet(x,y,z=0.04):
    for dy in (-0.55,0,0.55): box((1.5,0.16,0.14),(x,y+dy,z+0.07),'wood2',0.012)
    for i in range(6): box((0.21,1.3,0.05),(x-0.64+i*0.256,y,z+0.165),'wood',0.01)

@floor
def trace():
    room('mint','cream','sage',plank=False,window=False)
    sign('TRACE','sage')
    # racking along the back wall
    for x in (-4.3,-2.1,0.1,2.3):
        for y in (3.75,4.6): box((0.12,0.12,3.7),(x,y,1.89),'blue',0.02)
    for z in (0.25,1.45,2.65):
        box((6.8,1.0,0.09),(-1.0,4.18,z),'peach',0.02)
        x=-4.0
        while x<2.0:
            s=random.uniform(0.5,0.82); carton(x+s/2,4.2,z+0.05,s,random.uniform(-.08,.08),random.choice(('card','card','wood','peach'))); x+=s+random.uniform(0.08,0.35)
    # work pallets
    pallet(-0.4,0.3)
    for p in ((-0.75,0.0),(-0.05,0.0),(-0.75,0.66),(-0.05,0.66)): carton(p[0],p[1],0.235,0.66)
    carton(-0.4,0.33,0.79,0.66,0.12)
    group(carton(-0.4,0.33,2.6,0.62,0.0,'butter'),'d_load',(-0.4,0.33,2.9))
    pallet(-3.3,-2.2); carton(-3.6,-2.3,0.235,0.7,0.1); carton(-2.9,-1.95,0.235,0.55,-0.2); carton(-3.45,-2.25,0.81,0.5,-0.15)
    # forklift
    fx,fy=2.9,-0.6
    box((1.5,1.15,0.55),(fx+0.3,fy,0.65),'butter',0.18); box((0.55,1.15,0.45),(fx+0.85,fy,1.05),'butter',0.2)
    box((0.45,0.55,0.12),(fx+0.45,fy,1.0),'ink',0.05); box((0.1,0.55,0.5),(fx+0.68,fy,1.28),'ink',0.05)
    for dx in (-0.25,0.85):
        for dy in (-0.55,0.55): cyl(0.34,0.24,(fx+dx,fy+dy,0.38),'black',0.07,(math.pi/2,0,0)); cyl(0.14,0.27,(fx+dx,fy+dy,0.38),'metal',0.03,(math.pi/2,0,0))
    for dx in (-0.15,0.85):
        for dy in (-0.5,0.5): box((0.07,0.07,1.35),(fx+dx,fy+dy,1.55),'slate',0.02)
    box((1.2,1.14,0.08),(fx+0.35,fy,2.25),'slate',0.03); ball(0.09,(fx+0.35,fy,2.36),'coral',emit=3)
    for dy in (-0.33,0.33): box((0.09,0.09,2.1),(fx-0.55,fy+dy,1.15),'metal',0.02)
    fork=[box((0.9,0.14,0.07),(fx-1.05,fy+dy,0.3),'metal',0.015) for dy in (-0.3,0.3)]+[box((0.08,0.85,0.4),(fx-0.62,fy,0.45),'slate',0.02)]
    fork+=carton(fx-1.07,fy,0.34,0.7,0.0,'card'); group(fork,'d_fork',(fx-0.6,fy,0.3))
    # supervisor station
    desk(-3.3,1.6,2.0,0.95,drawers=False,a=math.pi/2); monitor(-3.45,1.6,1.36,1.25,0.78,a=math.pi/2); keyboard(-3.0,1.6,1.36,math.pi/2); mug(-3.2,0.85,1.36,'coral'); chair(-2.2,1.55,-math.pi/2+0.25,'sage')
    # hazard floor tape, cones, camera
    for i in range(14):
        box((0.22,0.1,0.01),(-1.9+i*0.23,-1.1,0.05),'butter' if i%2 else 'ink',0,(0,0,0.0))
    for p in ((1.0,-2.6),(-1.7,-2.9)):
        box((0.5,0.5,0.07),(p[0],p[1],0.08),'coral',0.02); cyl(0.19,0.62,(p[0],p[1],0.42),'coral',0.02,r2=0.04); cyl(0.135,0.12,(p[0],p[1],0.42),'white',0,r2=0.11)
    box((0.3,0.1,0.1),(-4.75,3.0,3.9),'metal',0.02); box((0.55,0.28,0.28),(-4.35,3.0,3.8),'white',0.09,(0,0.35,-0.4)); ball(0.085,(-4.08,2.89,3.72),'ink')
    plant(3.9,3.9,s=1.15,pot='lilac'); frame(3.7,2.9,1.6,1.1,'butter','SAFETY','plan before you place')
    for x,y in ((-1.5,0.5),(2.4,0.5)): pendant(x,y,3.7,'butter')

def filmreel(x,z,y,r,c,name=None):
    o=[cyl(r,0.09,(x,y,z),c,0.02,(math.pi/2,0,0),seg=40)]
    for i in range(5):
        a=i*1.2566; o.append(cyl(r*0.23,0.1,(x+math.cos(a)*r*0.56,y-0.004,z+math.sin(a)*r*0.56),'ink',0.008,(math.pi/2,0,0),seg=20))
    o.append(cyl(r*0.14,0.14,(x,y,z),'butter',0.02,(math.pi/2,0,0)))
    return group(o,name,(x,y,z)) if name else o

@floor
def rewind():
    room('blush','wood','rose')
    sign('REWIND','rose')
    # editing bench with three screens
    desk(-0.9,3.9,4.2,1.25,drawers=True)
    monitor(-2.3,4.1,1.36,1.25,0.8,a=-0.18); monitor(-0.85,4.2,1.36,1.5,0.95); monitor(0.65,4.1,1.36,1.25,0.8,a=0.18)
    # timeline strip on main screen
    for i in range(14): box((0.078,0.012,0.11),(-1.47+i*0.096,4.11,1.72),'coral' if i in (3,4,10) else 'slate',0,emit=0.6)
    keyboard(-0.85,3.55,1.36); mug(0.7,3.6,1.36,'mint'); lamp(-2.75,3.7,1.36,'lilac'); chair(-0.7,2.4,0.15,'lilac')
    # headset on stand
    box((0.34,0.34,0.05),(0.95,3.55,1.39),'metal',0.02); cyl(0.03,0.35,(0.95,3.55,1.58),'metal')
    box((0.52,0.26,0.24),(0.95,3.52,1.86),'white',0.1); box((0.4,0.02,0.13),(0.95,3.385,1.86),'ink',0.008); torus(0.22,0.028,(0.95,3.6,1.9),'slate',(math.pi/2,0,0))
    # cinema camera on tripod
    cx,cy=2.5,-0.5
    for a in (0.3,2.4,4.5): tube([(cx+math.cos(a)*0.75,cy+math.sin(a)*0.75,0.07),(cx,cy,1.55)],0.04,'slate'); ball(0.08,(cx+math.cos(a)*0.75,cy+math.sin(a)*0.75,0.1),'black')
    cyl(0.1,0.3,(cx,cy,1.65),'metal'); box((0.95,0.55,0.6),(cx,cy,2.1),'lilac',0.1)
    cyl(0.22,0.4,(cx-0.65,cy,2.1),'ink',0.04,(0,math.pi/2,0)); cyl(0.27,0.12,(cx-0.9,cy,2.1),'metal',0.02,(0,math.pi/2,0)); cyl(0.19,0.02,(cx-0.97,cy,2.1),'blue',0,(0,math.pi/2,0),emit=0.4)
    filmreel(cx-0.15,2.82,cy,0.42,'metal','d_reelA'); filmreel(cx+0.55,2.72,cy,0.32,'metal','d_reelB')
    box((0.16,0.1,0.14),(cx+0.3,cy-0.3,2.3),'coral',0.03,emit=0.6)
    # film strip curling across the floor
    pts=[(-3.6+i*0.34, -2.2+math.sin(i*0.55)*0.55, 0.09) for i in range(14)]
    for i,(p,q) in enumerate(zip(pts,pts[1:])):
        a=math.atan2(q[1]-p[1],q[0]-p[0]); m=((p[0]+q[0])/2,(p[1]+q[1])/2,0.085)
        box((0.37,0.42,0.03),m,'ink',0.006,(0,0,a))
        box((0.25,0.26,0.012),(m[0],m[1],0.104),('sky','butter','mint','blush','peach')[i%5],0.004,(0,0,a))
    # director chair, clapper, popcorn
    for s in (-0.38,0.38):
        tube([(-3.2+s,-0.6,0.07),(-3.2+s,0.0,1.0)],0.035,'wood2'); tube([(-3.2+s,0.0,0.07),(-3.2+s,-0.6,1.0)],0.035,'wood2')
    box((0.86,0.66,0.07),(-3.2,-0.3,1.0),'coral',0.03); box((0.9,0.07,0.34),(-3.2,0.08,1.62),'coral',0.03)
    for s in (-0.42,0.42): cyl(0.03,0.85,(-3.2+s,0.08,1.4),'wood2')
    box((0.9,0.09,0.55),(3.6,-2.6,0.34),'ink',0.02,(0,0,0.5))
    for i in range(5): box((0.1,0.1,0.14),(3.6+(-0.36+i*0.18)*math.cos(0.5),-2.6+(-0.36+i*0.18)*math.sin(0.5),0.68),'white' if i%2 else 'ink',0.01,(0,0,0.5))
    text('TAKE 15%',0.14,(3.63,-2.66,0.34),'white',(math.pi/2,0,0.5),0.006)
    cyl(0.27,0.6,(3.7,1.2,0.34),'white',0.02,r2=0.36)
    for i in range(6): box((0.07,0.02,0.55),(3.7+math.cos(i*1.05)*0.31,1.2+math.sin(i*1.05)*0.31,0.34),'coral',0.004,(0,0,i*1.05+math.pi/2))
    for i in range(45): a=random.random()*6.28; r=random.random()*0.3; ball(0.07,(3.7+math.cos(a)*r,1.2+math.sin(a)*r,0.66+random.random()*0.14),random.choice(('butter','cream','white')),sub=1)
    plant(-4.1,3.8,s=1.2,pot='sky'); frame(3.4,3.1,1.7,1.15,'sky','SAMSUNG XR','hackathon track 4')
    shelf(-4.7,-2.6,2.1,1.8,math.pi/2); books(-4.7,-3.3,2.14,6,math.pi/2); plant(-4.65,-1.95,2.14,0.45,'blush')
    rug(0,0.6,3.4,2.6,'lilac','blush'); pendant(2.6,2.0,3.6,'blush')

@floor
def proofloop():
    room('sky','white','blue',plank=False)
    sign('Proofloop','blue')
    # conveyor
    box((7.6,1.25,0.22),(0,-0.4,0.82),'slate',0.08); box((7.5,1.0,0.06),(0,-0.4,0.95),'ink',0.02)
    for i in range(24): cyl(0.07,1.02,(-3.6+i*0.313,-0.4,0.96),'metal',0.01,(math.pi/2,0,0),seg=14)
    for x in (-3.4,-1.1,1.2,3.4):
        for y in (-0.9,0.1): box((0.13,0.13,0.72),(x,y,0.4),'metal',0.03)
    for i,x in enumerate((-2.9,-1.5,2.2,3.3)):
        group(robot(x,-0.4,1.01,('mint','butter','mint','lilac')[i],0.95),f'd_bot{i}',(x,-0.4,1.01))
    group(robot(-0.3,-0.4,1.01,'coral',0.95),'d_bad',(-0.3,-0.4,1.01))
    # gate
    for y in (-1.3,0.5):
        box((0.42,0.34,2.5),(0.6,y,1.29),'white',0.12); box((0.5,0.42,0.14),(0.6,y,0.1),'blue',0.05)
        for k,c in enumerate(('mint','butter','coral')): ball(0.075,(0.38,y,2.2-k*0.22),c,emit=1.8)
    box((0.55,2.15,0.42),(0.6,-0.4,2.72),'blue',0.14); text('PASS',0.25,(0.31,-0.4,2.72),'white',(math.pi/2,0,-math.pi/2),0.015,emit=1)
    arm=[box((0.1,1.5,0.12),(0.6,-0.55,1.95),'white',0.03)]+[box((0.104,0.2,0.124),(0.6,-1.15+i*0.42,1.95),'coral',0.02) for i in range(4)]
    group(arm,'d_arm',(0.6,0.3,1.95))
    # rulebook terminal
    desk(2.6,3.6,2.6,1.1); monitor(2.1,3.8,1.36,1.3,0.82); keyboard(2.1,3.35,1.36); books(3.1,3.6,1.36,5); mug(3.75,3.3,1.36,'blush'); chair(2.1,2.3,0.2,'blue')
    frame(-3.3,2.9,1.55,1.9,'white','RULES','1 check the claim')
    for i,t in enumerate(('2 ask a human','3 no leaked data')): text(t,0.12,(-3.3,4.75,2.4-i*0.28),'ink',depth=0.005)
    box((1.6,0.9,1.7),(-2.9,3.9,0.9),'lilac',0.12)
    for i in range(3):
        box((1.4,0.03,0.42),(-2.9,3.44,0.45+i*0.48),'white',0.02); box((0.4,0.05,0.07),(-2.9,3.41,0.5+i*0.48),'ink',0.02)
    plant(-2.9,3.9,1.75,0.55,'butter')
    plant(4.1,-3.8,s=1.1,pot='mint'); plant(-4.1,-3.9,s=0.85,pot='blush')
    for i in range(16): box((0.3,0.16,0.01),(-3.75+i*0.5,-2.0,0.05),'butter' if i%2 else 'blue',0)
    for x,y in ((-2,1.2),(3.3,0.8)): pendant(x,y,3.65,'mint')

@floor
def traceopt():
    room('butter','wood','peach')
    sign('TraceOpt','coral')
    # proving machine
    mx,my=1.4,2.9
    box((3.2,1.7,2.2),(mx,my,1.15),'lilac',0.28); box((3.0,0.1,1.5),(mx,my-0.86,1.3),'white',0.05)
    box((1.5,0.04,0.85),(mx-0.6,my-0.92,1.55),'ink',0.02,emit=0.1)
    for i,h in enumerate((0.55,0.5,0.62,0.33,0.3,0.27,0.2)): box((0.12,0.02,h),(mx-1.17+i*0.19,my-0.95,1.2+h/2),'coral' if i<3 else 'mint',0.008,emit=0.9)
    for i,c in enumerate(('coral','butter','mint')): cyl(0.11,0.08,(mx+0.5+i*0.33,my-0.93,1.85),c,0.02,(math.pi/2,0,0),emit=0.8)
    for i in range(3):
        cyl(0.17,0.09,(mx+0.55+i*0.35,my-0.93,1.3),'metal',0.02,(math.pi/2,0,0)); box((0.03,0.02,0.13),(mx+0.55+i*0.35,my-0.98,1.36),'ink',0.005)
    for dx in (-0.9,0.8):
        cyl(0.22,0.9,(mx+dx,my,2.7),'metal',0.04); torus(0.24,0.05,(mx+dx,my,3.1),'peach')
    tube([(mx-0.9,my,3.1),(mx-0.6,my,3.75),(mx+0.5,my,3.75),(mx+0.8,my,3.1)],0.09,'peach')
    g=[cyl(0.55,0.14,(3.45,2.0,1.4),'butter',0.02,(math.pi/2,0,0))]+[box((0.2,0.14,0.2),(3.45+math.cos(i*0.628)*0.6,2.0,1.4+math.sin(i*0.628)*0.6),'butter',0.03,(0,-i*0.628,0)) for i in range(10)]+[cyl(0.16,0.2,(3.45,2.0,1.4),'coral',0.02,(math.pi/2,0,0))]
    group(g,'d_gear',(3.45,2.0,1.4))
    # trace cells on a low table: 8 x 4 blocks
    box((3.9,2.2,0.12),(-0.6,-1.2,0.95),'white',0.05)
    for x in (-2.35,1.15):
        for y in (-2.1,-0.3): box((0.16,0.16,0.9),(x,y,0.45),'wood2',0.04)
    for i in range(8):
        for j in range(4):
            group([box((0.36,0.38,0.34),(-2.2+i*0.46,-2.0+j*0.53,1.19),'mint' if (i*4+j)<18 else 'white',0.07)],f'd_cell{i*4+j:02d}',(-2.2+i*0.46,-2.0+j*0.53,1.02))
    # chalkboard
    box((3.0,0.08,1.8),(-3.0,4.8,2.45),'wood',0.03); box((2.84,0.03,1.64),(-3.0,4.74,2.45),'ink',0.01)
    for i,t in enumerate(('for i in 0..n','  unroll x4','cost = pad(2^k)','prove, then pick')): text(t,0.21,(-4.25,4.71,2.95-i*0.33),'white',depth=0.004,align='LEFT',emit=0.3)
    desk(-3.6,1.0,1.9,0.9,drawers=False,a=math.pi/2); monitor(-3.75,1.0,1.36,1.1,0.7,a=math.pi/2); keyboard(-3.35,1.0,1.36,math.pi/2); chair(-2.55,0.9,-math.pi/2,'peach'); lamp(-3.6,1.75,1.36,'mint')
    plant(4.1,-3.7,s=1.2,pot='lilac'); plant(4.2,4.1,s=0.9,pot='blush'); rug(2.3,-1.6,2.2,2.6,'peach','butter'); pendant(-1.0,1.8,3.6,'coral')
    books(2.6,-2.2,0.1,6,0.3)

@floor
def logrotator():
    room('lilac','white','violet',plank=False,window=False)
    sign('Log Rotator','violet',size=0.42)
    for k,x in enumerate((-3.5,-2.2,-0.9)):
        box((1.15,1.15,3.3),(x,4.0,1.7),'slate',0.1)
        for i in range(9):
            z=0.4+i*0.32; box((0.98,0.05,0.25),(x,3.42,z),'metal',0.02)
            for j in range(3): ball(0.035,(x-0.33+j*0.12,3.39,z),random.choice(('mint','mint','butter','coral')),emit=3,sub=1)
            for j in range(5): box((0.025,0.02,0.15),(x+0.05+j*0.07,3.39,z),'ink',0)
    for i,c in enumerate(('coral','sky','butter')):
        tube([(-3.5+i*1.3,4.3,3.35),(-2.8+i*1.3,4.3,3.9),(-1.2+i*1.3,4.4,3.6),(2.4,4.5,3.2-i*0.3)],0.035,c)
    # the log drum
    dx,dy=1.4,0.2
    cyl(1.35,0.3,(dx,dy,0.2),'violet',0.1,seg=48)
    for i in range(6): a=i*1.047; cyl(0.05,2.6,(dx+math.cos(a)*1.2,dy+math.sin(a)*1.2,1.65),'metal')
    torus(1.22,0.09,(dx,dy,2.95),'violet'); torus(1.22,0.045,(dx,dy,1.65),'metal')
    for i in range(10):
        group([cyl(1.0,0.19,(dx,dy,0.47+i*0.22),('sky','white')[i%2],0.06,seg=48)]+[box((0.5,0.03,0.035),(dx-0.3,dy-1.0,0.47+i*0.22),'ink',0)],f'd_log{i}',(dx,dy,0.47+i*0.22))
    box((0.35,0.35,4.0),(dx+1.75,dy+0.7,2.05),'white',0.1); tube([(dx+1.75,dy+0.7,3.9),(dx+0.9,dy+0.35,4.2),(dx,dy,3.75)],0.09,'metal'); cyl(0.24,0.36,(dx,dy,3.6),'coral',0.05,r2=0.13)
    group([cyl(0.42,0.1,(dx,dy,3.2),'butter',0.04)],'d_drop',(dx,dy,3.2))
    # gzip crate and terminal
    box((1.25,1.25,1.05),(-1.3,-1.8,0.57),'peach',0.14); box((0.24,1.28,1.08),(-1.3,-1.8,0.57),'butter',0.03); text('.gz',0.42,(-1.68,-2.44,0.62),'ink',depth=0.01)
    box((1.0,1.0,0.7),(-2.7,-2.4,0.39),'mint',0.12); text('.gz',0.3,(-2.7,-2.92,0.42),'ink',depth=0.01)
    desk(-3.6,0.9,2.1,1.0,drawers=False,a=math.pi/2); monitor(-3.75,0.9,1.36,1.3,0.85,a=math.pi/2); keyboard(-3.35,0.9,1.36,math.pi/2); mug(-3.5,0.1,1.36,'butter'); chair(-2.45,0.9,-math.pi/2-0.3,'violet')
    plant(4.0,-3.8,s=1.15,pot='peach'); frame(2.9,1.9,2.0,0.95,'mint','SAME INODE','truncate in place')
    rug(2.4,-2.6,2.6,1.7,'sky','lilac')

@floor
def agentgit():
    room('peach','wood','coral')
    sign('AgentGit','coral')
    # branch sculpture on a plinth
    box((4.6,1.5,0.7),(0.3,1.4,0.39),'white',0.16)
    main=[(-1.6+i*0.95,1.4,1.9) for i in range(5)]
    tube(main,0.07,'slate')
    for i,p in enumerate(main): ball(0.27,p,('sky','mint','butter','lilac','blush')[i]); cyl(0.035,1.1,(p[0],p[1],1.28),'metal')
    f=[main[2],(1.0,1.4,2.75),(1.95,1.4,3.05)]
    tube(f,0.065,'coral')
    for i,p in enumerate(f[1:]): group([ball(0.27,p,'coral')],f'd_fork{i}',p)
    group([torus(0.4,0.04,main[0],'butter',(0,math.pi/2,0),emit=2)],'d_head',main[0])
    for i,t in enumerate(('record','replay','fork','diff')): text(t,0.2,(-1.5+i*1.15,0.63,0.45),'ink',depth=0.008)
    # developer corner
    desk(-3.6,-0.8,2.4,1.15,a=math.pi/2); monitor(-3.8,-1.2,1.36,1.15,0.75,a=math.pi/2-0.15); monitor(-3.75,0.05,1.36,0.8,1.0,a=math.pi/2+0.2); keyboard(-3.3,-0.8,1.36,math.pi/2); chair(-2.2,-0.8,-math.pi/2+0.2,'coral'); mug(-3.4,-1.8,1.36,'sky')
    group(robot(2.9,-1.6,0.04,'mint',1.5),'d_helper',(2.9,-1.6,0.04))
    for z in (1.5,2.45): shelf(3.1,4.65,z,2.4); books(2.1,4.65,z+0.04,7)
    plant(3.95,4.65,2.49,0.4,'mint'); plant(4.1,3.4,s=1.3,pot='sky'); plant(-4.1,3.9,s=1.0,pot='butter')
    rug(0.4,-1.6,3.6,2.4,'coral','peach'); pendant(-2.2,2.0,3.55,'sky')

@floor
def studio():
    """every other project, as framed work and objects"""
    room('cream','wood','peach',window=False)
    sign('More builds','coral',size=0.4)
    for x,z,c,t,s in ((-3.5,3.15,'mint','QuantLab','trading platform'),(-1.2,3.15,'blush','Maatri','maternal care'),(1.1,3.15,'sky','AKSHA','satellite retrieval'),(3.4,3.15,'lilac','ToolSeal','in progress'),
                      (-3.5,1.65,'butter','Sakhi','for women founders'),(-1.2,1.65,'peach','INTENT','creator insights'),(1.1,1.65,'mint','CitySpell','web app'),(3.4,1.65,'blush','Chat','real-time messaging')):
        frame(x,z,1.95,1.2,c,t,s)
    # table of objects
    box((5.4,1.5,0.14),(0,1.9,0.85),'white',0.06)
    for x in (-2.5,2.5):
        for y in (1.35,2.45): cyl(0.07,0.8,(x,y,0.42),'wood2')
    # candlesticks (QuantLab)
    for i,h in enumerate((0.3,0.45,0.35,0.6,0.75)): 
        box((0.14,0.14,h),(-2.3+i*0.23,1.9,1.05+i*0.08+h/2),'mint' if i!=2 else 'coral',0.03); cyl(0.012,h+0.25,(-2.3+i*0.23,1.9,1.05+i*0.08+h/2),'ink',0)
    # heart with cross (Maatri)
    for s in (-1,1): ball(0.2,(-0.85+s*0.13,1.9,1.45),'rose')
    cyl(0.29,0.42,(-0.85,1.9,1.19),'rose',0.02,r2=0.002,rot=(math.pi,0,0))
    # satellite and globe (AKSHA)
    ball(0.45,(0.85,1.9,1.55),'blue'); torus(0.62,0.015,(0.85,1.9,1.55),'metal',(0.5,0.35,0))
    for i in range(14):
        v=(random.uniform(-1,1),random.uniform(-1,0.3),random.uniform(-0.7,1)); n=math.sqrt(sum(a*a for a in v)); ball(0.13,(0.85+v[0]/n*0.4,1.9+v[1]/n*0.4,1.55+v[2]/n*0.4),'leaf2',(1,1,0.6))
    sat=[box((0.2,0.16,0.16),(0.85,1.3,2.15),'white',0.04)]+[box((0.34,0.02,0.16),(0.85+s*0.29,1.3,2.15),'violet',0.005) for s in (-1,1)]
    group(sat,'d_sat',(0.85,1.9,1.55))
    # padlock (ToolSeal)
    box((0.6,0.3,0.52),(2.3,1.9,1.19),'butter',0.09); torus(0.19,0.06,(2.3,1.9,1.45),'metal',(math.pi/2,0,0)); ball(0.07,(2.3,1.74,1.22),'ink')
    # reading corner
    box((2.2,1.1,0.45),(-2.6,-2.3,0.45),'lilac',0.2); box((2.2,0.35,0.95),(-2.6,-2.8,0.95),'lilac',0.17)
    for s in (-1,1): box((0.35,1.1,0.75),(-2.6+s*1.12,-2.3,0.6),'violet',0.16)
    for x,c in ((-3.1,'butter'),(-2.1,'blush')): box((0.62,0.22,0.55),(x,-2.55,0.93),c,0.11,(-0.25,0,0))
    cyl(0.7,0.09,(0.4,-2.0,0.62),'wood',0.03); cyl(0.09,0.56,(0.4,-2.0,0.32),'wood2'); mug(0.2,-1.9,0.67,'mint'); books(0.45,-2.1,0.67,4,0.4)
    rug(-1.4,-1.8,5.0,3.0,'blush','cream'); plant(3.9,-3.2,s=1.4,pot='mint'); plant(-4.2,0.6,s=1.1,pot='lilac'); pendant(3.0,0.2,3.6,'butter')

@floor
def office():
    """four internships, one bay each"""
    room('sage','wood','leaf',window=False)
    sign('Internships','leaf',size=0.4)
    for x,c,n,sub in ((-3.55,'blush','Bahbeta AI','medical ML'),(-1.2,'lilac','LockedIn','software dev'),(1.15,'sky','Open Health','retrieval, infra'),(3.5,'butter','Laneway','full stack')):
        frame(x,3.35,2.15,0.95,c,n,sub)
        desk(x,3.0,1.9,1.05,drawers=False); monitor(x,3.3,1.36,1.15,0.72); keyboard(x-0.08,2.75,1.36); chair(x,1.75,random.uniform(-.3,.3),c)
    # scanner model (Bahbeta)
    torus(0.24,0.1,(-4.2,2.8,1.68),'white',(math.pi/2,0,0)); box((0.14,0.6,0.07),(-4.2,2.8,1.57),'blush',0.02)
    # phone (LockedIn), graph (Open Health), screens (Laneway)
    box((0.22,0.05,0.42),(-0.55,2.75,1.58),'ink',0.03,(-0.2,0,0)); box((0.18,0.012,0.34),(-0.55,2.72,1.585),'mint',0.01,(-0.2,0,0),emit=0.6)
    nodes=[(1.75,2.9,1.55),(1.95,2.7,1.9),(1.62,2.75,2.02),(1.9,3.0,2.25)]
    for i,p in enumerate(nodes): ball(0.085,p,('coral','mint','butter','lilac')[i])
    for a,b in ((0,1),(1,2),(1,3),(2,3),(0,2)): tube([nodes[a],nodes[b]],0.014,'slate')
    for i,(w,h) in enumerate(((0.18,0.32),(0.34,0.24))): box((w,0.04,h),(3.95+i*0.3,2.75,1.38+h/2),'white',0.02); box((w-0.05,0.01,h-0.06),(3.95+i*0.3,2.72,1.38+h/2),'peach',0.005,emit=0.5)
    # meeting table and coffee bar
    cyl(1.15,0.1,(0.6,-1.7,1.05),'white',0.035,seg=48); cyl(0.13,0.98,(0.6,-1.7,0.52),'metal'); cyl(0.6,0.07,(0.6,-1.7,0.08),'metal')
    for a,c in ((0.2,'coral'),(2.3,'mint'),(4.4,'butter')): chair(0.6+math.cos(a)*1.65,-1.7+math.sin(a)*1.65,a-math.pi/2,c)
    mug(0.3,-1.5,1.1,'blush'); mug(1.0,-1.9,1.1,'sky'); keyboard(0.6,-2.2,1.1,0.2)
    box((0.9,2.2,1.15),(-4.3,-1.4,0.62),'white',0.09); box((0.96,2.26,0.1),(-4.3,-1.4,1.23),'wood',0.03)
    box((0.5,0.6,0.65),(-4.35,-1.0,1.6),'coral',0.12); box((0.08,0.3,0.2),(-4.08,-1.0,1.5),'ink',0.02); 
    for i,c in enumerate(('butter','mint','lilac')): mug(-4.3,-1.75-i*0.32,1.28,c)
    plant(4.0,-3.6,s=1.4,pot='terra'); plant(-4.15,0.9,s=1.0,pot='sky'); rug(0.6,-1.7,4.6,3.6,'leaf2','cream')
    for x in (-2.4,2.3): pendant(x,0.6,3.6,'mint')

@floor
def roof():
    """top of the building: name, about, ways to reach"""
    box((10,10,0.5),(0,0,-0.25),'violet',0.14); box((9.4,9.4,0.06),(0,0,0.02),'cream',0.02)
    for s,l in (((10,0.3,0.55),(0,4.85,0.3)),((0.3,10,0.55),(-4.85,0,0.3)),((10,0.3,0.55),(0,-4.85,0.3)),((0.3,10,0.55),(4.85,0,0.3))):
        box(s,l,'lilac',0.1)
    # big letters
    for x in (-3.3,3.3): box((0.14,0.14,1.0),(x,2.9,0.5),'slate',0.02)
    box((8.4,0.4,0.16),(0,2.9,1.0),'slate',0.05)
    o=text('PRAKARTI',1.5,(0,2.9,1.9),'coral',depth=0.16,name='letters'); o.data.offset=0; o.data.space_character=1.16
    for i in range(16): ball(0.085,(-4.0+i*0.533,2.68,1.03),'butter',emit=3)
    # telescope
    for a in (0.5,2.6,4.7): tube([(2.9+math.cos(a)*0.6,-0.6+math.sin(a)*0.6,0.07),(2.9,-0.6,1.25)],0.04,'wood2')
    cyl(0.2,1.5,(2.9,-0.6,1.5),'sky',0.04,(0,math.radians(-62),0.4)); cyl(0.25,0.25,(3.5,-0.35,1.82),'butter',0.04,(0,math.radians(-62),0.4))
    # deck, table, laptop, deck chair
    for i in range(10): box((0.42,3.4,0.07),(-3.6+i*0.45,-1.9,0.09),'wood' if i%2 else 'wood2',0.015)
    cyl(0.75,0.08,(-2.0,-2.0,0.95),'white',0.03,seg=40); cyl(0.07,0.85,(-2.0,-2.0,0.52),'metal')
    box((0.8,0.55,0.045),(-2.0,-2.1,1.02),'metal',0.015); box((0.8,0.04,0.52),(-2.0,-1.8,1.27),'metal',0.015,(-0.22,0,0)); box((0.72,0.012,0.44),(-2.0,-1.83,1.27),'ink',0.004,(-0.22,0,0),emit=0.2)
    mug(-1.45,-2.2,0.99,'coral'); chair(-2.1,-3.35,math.pi,'mint')
    cyl(0.045,2.6,(-3.6,-0.8,1.35),'white'); cyl(1.45,0.55,(-3.6,-0.8,2.75),'blush',0.06,r2=0.08,seg=10); ball(0.09,(-3.6,-0.8,3.06),'butter')
    # mailbox
    box((0.14,0.14,0.95),(1.3,-3.2,0.5),'wood2',0.02); box((0.95,0.62,0.55),(1.3,-3.2,1.2),'blue',0.26); box((0.05,0.34,0.24),(1.84,-3.2,1.18),'white',0.01)
    group([box((0.06,0.06,0.5),(1.0,-3.56,1.42),'coral',0.01),box((0.3,0.05,0.2),(1.13,-3.56,1.58),'coral',0.02)],'d_flag',(1.0,-3.56,1.2))
    text('say hi',0.18,(1.3,-3.53,1.15),'white',depth=0.008)
    # tank, antenna, greenery
    cyl(0.85,1.3,(3.3,3.8,1.3),'peach',0.1); cyl(0.95,0.4,(3.3,3.8,2.15),'coral',0.04,r2=0.1)
    for dx,dy in ((-0.55,-0.55),(0.55,-0.55),(-0.55,0.55),(0.55,0.55)): box((0.1,0.1,0.65),(3.3+dx,3.8+dy,0.35),'slate',0.02)
    cyl(0.05,3.0,(-3.9,3.9,1.55),'metal')
    for z,w in ((2.2,0.9),(2.6,0.65),(2.95,0.4)): box((w,0.05,0.05),(-3.9,3.9,z),'metal',0.01)
    ball(0.11,(-3.9,3.9,3.12),'coral',emit=4)
    for x,y,s,c in ((4.0,-3.9,1.25,'blush'),(3.9,1.3,1.0,'mint'),(-4.0,1.2,0.9,'butter'),(-0.2,-4.0,0.7,'sky'),(2.8,-3.9,0.75,'lilac')): plant(x,y,s=s,pot=c)
    rug(0.6,-0.9,2.8,2.0,'mint','cream'); group(robot(0.5,-0.9,0.1,'lilac',1.35),'d_wave',(0.5,-0.9,0.1))
