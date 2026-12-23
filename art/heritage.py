"""在独立的 Blender 后台进程生成三处地标；不要在交互场景中执行。"""
import bpy, math
from mathutils import Vector
from pathlib import Path
from math import pi, sin, cos

if not bpy.app.background:
    raise RuntimeError("Use blender --background --factory-startup --python art/heritage.py")
bpy.ops.wm.read_factory_settings(use_empty=True)
root = Path(__file__).resolve().parent.parent
pts, faces, pigments = [], [], []
black='26272a'; tile='333943'; edge='59616a'; red='9f3122'; wood='632d20'
gold='dfa849'; jade='245554'; pale='e4ce9e'; stone='958e81'
def face(v, color):
    n=len(pts)
    pts.extend((x,-z,y) for x,y,z in v)
    faces.append(tuple(range(n,n+len(v))))
    pigments.extend([color]*len(v))
def beam(a,b,r,color,n=6):
    a,b=Vector(a),Vector(b)
    u=(b-a).normalized()
    v=u.orthogonal().normalized()*r
    w=u.cross(v)
    ring=[v*cos(i*2*pi/n)+w*sin(i*2*pi/n) for i in range(n)]
    for i in range(n):
        face([a+ring[i-1],a+ring[i],b+ring[i],b+ring[i-1]],color)
    face([a+t for t in ring[::-1]],color);face([b+t for t in ring],color)
def box(x,y,z,w,h,d,c):
    r=[(x+i*w/2,z+k*d/2) for i,k in [(-1,-1),(-1,1),(1,1),(1,-1)]]
    lo=[(a,y-h/2,b) for a,b in r]; hi=[(a,y+h/2,b) for a,b in r]
    face(hi,c);face(lo[::-1],c)
    for i in range(4):face([lo[i-1],lo[i],hi[i],hi[i-1]],c)
def finish(name):
    mesh=bpy.data.meshes.new(name)
    mesh.from_pydata(pts,[],faces);mesh.update()
    layer=mesh.color_attributes.new(name='COLOR_0',type='BYTE_COLOR',domain='POINT')
    cache={s:tuple(v/255 for v in bytes.fromhex(s))+(1.,) for s in set(pigments)}
    for i,c in enumerate(pigments):layer.data[i].color_srgb=cache[c]
    obj=bpy.data.objects.new(name,mesh);bpy.context.collection.objects.link(obj)
    print(name,len(pts),len(faces))
    pts.clear();faces.clear();pigments.clear()
def roof(cx,y,cz,w,d,h):
    # 歇山轮廓：四面向短脊收拢，檐角翘起，逐行铺出筒瓦。
    ridge=w*.27
    for side in [-1,1]:
        for end in [False,True]:
            def pos(t,v,offset=0):
                a=w*.5*(1-v)+ridge*v
                b=d*.5*(1-v)
                height=y+h*v**1.8+min(.96,w*.098)*t**6*(1-v)**3
                return (cx+(side*a if end else t*a),height+offset,cz+(t*b if end else side*b))
            count=max(10,int((d if end else w)*3.2))
            for i in range(count):
                u=i*2/count-1; t=(i+1)*2/count-1
                for j in range(5):
                    v=j/5;m=(j+1)/5
                    quad=[pos(u,v),pos(t,v),pos(t,m),pos(u,m)]
                    if end and j==4:quad.pop()
                    if (side>0)==end:quad.reverse()
                    face(quad,tile if i%3 else '3e444a')
                    if not end or j<4:
                        face([pos(u,v),pos(u+.014,v,.045),pos(u+.014,m,.045),pos(u,m)],edge)
                    if i==0 or i==count-1:
                        k=-1 if i==0 else 1
                        beam(pos(k,v,.06),pos(k,m,.06),.105,edge)
                for off,c in [(0,black),(-.13,gold),(-.19,wood)]:
                    face([pos(u,0,off),pos(t,0,off),pos(t,0,off-.11),pos(u,0,off-.11)],c)
            if not end:
                for s in [-1,1]:
                    a=pos(s,0,.07)
                    beam(a,(a[0]+s*.21,a[1]+.37,a[2]+side*.18),.09,edge)
    box(cx,y+h+.07,cz,ridge*2+.1,.25,.29,edge)
    box(cx,y+h+.21,cz,ridge*2,.065,.32,pale)
    for s in [-1,1]:
        x=cx+ridge*s
        beam((x-s*.28,y+h+.16,cz),(x+s*.18,y+h+.58,cz),.112,edge)
        box(x,y+h+.3,cz,.24,.38,.29,edge)
def bracket(x,y,z):
    for j in range(3):
        box(x,y+j*.145,z,.34+j*.23,.14,.36+j*.26,[red,jade,wood][j])
        for s in [-1,1]:box(x+s*(.12+j*.105),y+j*.145+.063,z,.095,.095,.41+j*.26,gold)
def lantern(x,y,z,r=.38):
    for j in range(8):
        def p(i,k):
            a=i*pi/6; b=k*pi/10+.1*pi
            return (x+r*cos(a)*sin(b),y+1.35*r*cos(b),z+r*sin(a)*sin(b))
        for i in range(12):face([p(i,j),p(i+1,j),p(i+1,j+1),p(i,j+1)],'e13516' if i%2 else 'c63319')
    for s in [-1,1]:box(x,y+s*1.26*r,z,r*.84,.086,r*.84,gold)
    beam((x,y-r*1.3,z),(x,y-r*2.2,z),.037,red)
def panel(x,y,z,w,h):
    box(x,y,z,w+.24,h+.22,.16,wood)
    box(x,y,z,w+.1,h+.11,.19,gold)
    box(x,y,z,w,h,.22,black)

# 方浜中路西口：四柱三间。
for x in [-4.88,-3,3,4.88]:
    h=6.82 if abs(x)==3 else 4.9
    beam((x,0,0),(x,h,0),.245,'462b23',12)
    for y,w,hh,c in [(.49,.67,.98,stone),(.16,.79,.28,'756f64'),(1,.72,.12,pale),(1.16,.55,.18,black),(3.82,.54,.12,gold)]:
        box(x,y,0,w,hh,w,c)
    for s in [-1,1]:
        for i in range(5):box(x,1.57+i*.39,s*.249,.095,.18,.025,gold)
for x,y,w,d,h in [(0,7,8.15,3.16,1.27),(-4,5.03,2.95,2.3,.84),(4,5.03,2.95,2.3,.84)]:
    length=6.7 if x==0 else 2.4
    roof(x,y,0,w,d,h)
    box(x,y-.86,0,length,1.21,.41,jade)
    for k in [0,1]:
        box(x,y-.47-k*.94,0,length,.18,.66,wood)
        box(x,y-.43-k*.94,0,length,.052,.69,gold)
    for i in range(-int(length/1.2),int(length/1.2)+1):
        bracket(x+i*.6,y-.53,0)
        for s in [-1,1]:box(x+i*.6,y-.93,s*.22,.24,.24,.06,gold)
    if x:lantern(x,3.14,0,.32)
for s in [-1,1]:
    box(0,5.12,0,6.55,.33,.62,wood)
    panel(0,5.78,s*.36,4.29,1.23)
    beam((s*2.98,3.94,0),(s*1.86,5.11,0),.13,wood)
    lantern(s*2.22,4.31,0,.35)
finish('OldStreet')

# 庙门：门钉、檐下彩绘、叠涩斗拱和两层屋脊。
box(0,3,0,20.5,6,7,'a84127')
for side in [-1,1]:
    for i in range(-2,3):
        x=i*3.7
        box(x,2.27,side*3.54,3.17,4.54,.18,wood)
        for s in [-1,1]:
            box(x+s*.77,2.24,side*3.66,1.5,4.35,.12,'802718')
            for j in range(5):
                for k in range(3):
                    box(x+s*(.24+.47*k),.61+j*.83,side*3.76,.087,.087,.11,gold)
            box(x+s*.24,2.05,side*3.79,.19,.26,.09,'b6893b')
        box(x,4.55,side*3.81,3.54,.16,.4,gold)
    for i in range(-3,3):
        x=(i+.5)*3.7
        beam((x,0,side*4.12),(x,5.53,side*4.12),.235,red,12)
        box(x,.25,side*4.12,.65,.5,.65,stone)
    box(0,5.08,side*3.95,20,.98,.69,jade)
    for i in range(-10,11):
        bracket(i*.96,5.54,side*4.04)
        box(i*.96,5.04,side*4.31,.4,.15,.06,gold)
    for x in [-7.42,-4.55,4.55,7.42]:lantern(x,3.99,side*4.58,.42)
panel(0,5.09,4.46,6.84,1.29)
roof(0,6.12,0,22.38,11.16,2.53)
box(0,7.41,0,10.4,2.9,6,red)
for i in range(-7,8):
    box(i*.68,8,3.03,.47,1.12,.16,wood)
    bracket(i*.68,8.43,3.12)
roof(0,8.99,0,13.9,8.66,2.86)
finish('Temple')

# 湖心亭：重檐、回廊、四面连续木格窗。
box(0,.44,0,13.3,.88,8.52,stone)
for j in range(2):
    y=.8+j*4.36
    box(0,y,0,13.78,.3,9.06,wood)
    box(0,y+2,0,11.68,4,6.8,'67231c')
    for s in [-1,1]:
        for end in [False,True]:
            def f(u,v,t,w,h,d,c):
                if end:box(s*(5.84+t),y+v,u,d,h,w,c)
                else:box(u,y+v,s*(3.4+t),w,h,d,c)
            for i in range(-3 if end else -5,4 if end else 6):
                f(i,2.11,.04,.87,2.21,.1,'e7a658')
                for k in [-.23,0,.23]:f(i+k,2.11,.11,.042,2.32,.08,wood)
                for v in [1.46,2.44,2.87]:f(i,v,.12,.94,.052,.07,wood)
                f(i,.57,.87,.09,1.1,.13,red)
                f(i,1.07,.87,1.03,.09,.15,'a3442c')
                f(i,.24,.87,1.03,.09,.15,red)
                if i%2==0:f(i,2,.71,.15,3.9,.15,red)
        for i in range(-6,7):bracket(i,3.54,4*s)
        for k in [-1,1]:lantern(5*k,3.01,4.33*s,.31)
    roof(0,y+4.02,0,15.5,10.68,3.2 if j else 1.64)
panel(0,8.04,4.15,3.55,1.13)
finish('TeaHouse')

bpy.ops.export_scene.gltf(filepath=str(root/'public'/'models'/'heritage.glb'),export_format='GLB',export_vertex_color='ACTIVE',export_materials='NONE',export_all_vertex_colors=True,export_yup=True)


# 仅在创作文件中拉开模型，GLB 保留统一的本地原点。
material=bpy.data.materials.new("彩绘木作")
material.use_nodes=True
nodes=material.node_tree.nodes
color=nodes.new("ShaderNodeVertexColor")
color.layer_name="COLOR_0"
color.location=(-500,140)
material.node_tree.links.new(color.outputs["Color"],nodes.get("Principled BSDF").inputs["Base Color"])
for name,offset in [("OldStreet",-20),("Temple",0),("TeaHouse",23)]:
    obj=bpy.data.objects[name]
    obj.location.x=offset
    obj.data.materials.append(material)
for screen in bpy.data.screens:
    for area in screen.areas:
        if area.type=='VIEW_3D':
            space=area.spaces.active
            space.shading.color_type='VERTEX'
            space.region_3d.view_distance=54
            space.region_3d.view_location=(0,0,5)
bpy.context.preferences.filepaths.save_version=0
bpy.ops.wm.save_as_mainfile(filepath=str(root/'art'/'Nanshi.blend'))
