"""项目根目录运行。输入 OSM map.json bbox=121.4774,31.2161,121.4876,31.2244。
新增道路与已有路段按 OSM ID 去重；排屋仅作未测绘地块的风貌示意。
"""
import json, random, math
from shapely import Polygon, LineString, box, union_all, prepare
from shapely.affinity import rotate

def read(path):
    with open(path,encoding='utf8') as f:
        return json.load(f)

data=read('wenmiao.tmp.json')['elements']
pts={n['id']:[round((n['lon']-121.487)*95270,2),round((31.228-n['lat'])*110870,2)] for n in data if n['type']=='node'}
old={**read('map.json'),**read('atlas/east.json')['extra']}
ways={}
levels={}
for e in data:
    if e['type']!='way':continue
    i=str(e['id'])
    if i in old:continue
    t=e.get('tags',{})
    p=[pts[j] for j in e['nodes']]
    if not any(-735<x<70 and 490<z<1325 for x,z in p):continue
    if t.get('tunnel')=='yes' or t.get('layer','0').startswith('-'):continue
    if t.get('amenity') in ('school','place_of_worship') and not t.get('building'):k='site'
    elif t.get('leisure')=='pitch':k='pitch'
    elif t.get('natural')=='water':k='pond'
    elif 'building' in t and p[0]==p[-1]:k='house'
    elif t.get('highway') and t.get('area')!='yes' and t.get('highway') not in ('steps','path'):k='road'
    else:continue
    ways[i]=dict(k=k,n=t.get('name',''),p=p,h=t.get('highway',''))
    if 'building:levels' in t:levels[i]=int(float(t['building:levels']))

widths={'中华路':14,'文庙路':7,'学前街':5,'蓬莱路':8,'永宁街':5,'尚文路':9,'梦花街':5,'学宫街':4.5}
blocks=[]
for w in [*old.values(),*ways.values()]:
    if not any(z>410 and x<160 for x,z in w['p']):continue
    if w['k']=='road':
        width=widths.get(w['n'],{'河南南路':16,'复兴东路':11}.get(w['n'],3.1 if w['h']=='service' else 6))
        blocks.append(LineString(w['p']).buffer(width/2+1,quad_segs=2))
    elif w['k'] in ('house','site','pond','pitch'):blocks.append(Polygon(w['p']).buffer(.6))
# 避开复兴东路已补建的房屋及少年宫待核范围。
blocks.append(box(-482,936,-412,978))
vacant=box(-685,553,60,1310).difference(union_all(blocks))
prepare(vacant)
rng=random.Random(2000)
rows=[]
def row(x,z,angle,w,d):
    shape=rotate(box(x-w/2,z-d/2,x+w/2,z+d/2),angle,origin='center',use_radians=True)
    if not vacant.contains(shape):return
    rows.append([round(x,1),round(z,1),round(-angle,4),round(w,1),round(d,1),rng.choice([4,6,6,7,8])])
    return shape
for road in ['永宁街','文庙路','蓬莱路','学前街','梦花街','学宫街','中华路','尚文路']:
    occupied=[]
    for w in ways.values():
        if w['n']!=road:continue
        line=LineString(w['p'])
        for side in [-1,1]:
            t=1
            while t<line.length:
                a=line.interpolate(t)
                t+=rng.uniform(10,20)
                b=line.interpolate(t)
                t+=1.8
                angle=math.atan2(b.y-a.y,b.x-a.x)
                off=side*(widths[road]/2+5.6)
                if a.distance(b)<7:continue
                q=row((a.x+b.x)/2-off*math.sin(angle),(a.y+b.y)/2+off*math.cos(angle),angle,a.distance(b),7.6)
                if q is not None:occupied.append(q)
    if occupied:
        vacant=vacant.difference(union_all(occupied).buffer(.6))
        prepare(vacant)
occupied=[]
for j in range(-52,53):
    u=-540
    while u<540:
        width=rng.uniform(14,26)
        v=j*11
        ang=-.50
        q=row(-310+u*math.cos(ang)-v*math.sin(ang),930+u*math.sin(ang)+v*math.cos(ang),ang,width,8.4)
        if q is not None:occupied.append(q)
        u+=width+3.2

# 在狭窄街坊补画小开间排屋，先扣除第一轮已占用的地块。
vacant=vacant.difference(union_all(occupied).buffer(.6))
prepare(vacant)
for j in range(-68,69):
    for u in range(-495,496,11):
        v=j*7.8
        x=-310+u*math.cos(ang)-v*math.sin(ang)
        z=930+u*math.sin(ang)+v*math.cos(ang)
        if -600<x<-120 and 660<z<1220:
            row(x,z,ang,9.25,5.8)
with open('atlas/wenmiao.json','w',encoding='utf8') as f:
    json.dump(dict(ways=ways,levels=levels,widths=widths,rows=rows),f,ensure_ascii=False,separators=(',',':'))
print(len(ways),len(rows))
