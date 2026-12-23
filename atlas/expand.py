import json
from shapely import Polygon,LineString,box,union_all
raw={}
for file in ['west.tmp.json','yuyuan.tmp.json','danfeng.tmp.json','south.tmp.json']:
 for e in json.load(open(file,encoding='utf8'))['elements']:
  raw[e['type'],e['id']]=e
points={i:[round((n['lon']-121.487)*95270,2),round((31.228-n['lat'])*110870,2)] for (kind,i),n in raw.items() if kind=='node'}
base=json.load(open('map.json',encoding='utf8'))
extra={}
for (kind,i),e in raw.items():
 if kind!='way' or str(i) in base:continue
 t=e.get('tags',{})
 p=[points[j] for j in e['nodes']]
 if not any(-465<x<604 and -300<z<565 for x,z in p):continue
 if '隧道' in t.get('name','') or t.get('layer','0').startswith('-'):continue
 if 'building' in t and p[0]==p[-1]:k='house'
 elif t.get('highway') and t.get('area')!='yes' and t.get('tunnel')!='yes' and t['highway'] not in ['steps','path','motorway','motorway_link']:k='road'
 else:continue
 extra[str(i)]=dict(k=k,n=t.get('name',''),p=p,h=t.get('highway',''))
extra['444342367']={**base['444342367'],'n':'三牌楼路'}
# 王医马弄沿未命名通道推定，非精确历史测绘。
for i,name in [('39697113','侯家路'),('116884321','王医马弄'),('1223689724','紫华路'),('40035158','紫华路')]:
 extra[i]={**base[i],'n':name}
extra['116884321']['approximate']=True
ways={**base,**extra}
street=ways['40034444']['p']
# 补充周边街坊，保留原始底图。
from shapely.affinity import rotate,translate
from shapely import get_parts
from math import atan2,degrees
import random
rng=random.Random(1931)
area=Polygon([(145,-190),(255,-190),(266,-238),(376,-238),(425,-191),(501,-93),(529,70),(476,86),(421,119),(309,108),(254,29),(164,57)])
south=Polygon([(-90,207),(65,94),(250,78),(385,108),(557,133),(565,476),(315,424),(82,436),(-103,450)]).difference(area)
widths={'复兴东路':11,'三牌楼路':6.5,'四牌楼路':7,'光启路':7,'学院路':7,'昼锦路':8,'东街':8,'河南南路':16}
west=Polygon([(-372,-184),(-92,-201),(-77,-115),(-39,90),(-268,180),(-325,47)])
widths.update({'侯家路':6,'沉香阁路':5.5,'紫华路':6.5,'王医马弄':3.2})
def coords(p):
 return [[round(x,2),round(z,2)] for x,z in p.exterior.coords]
def parts(p,minarea):
 for q in get_parts(p):
  if q.geom_type=='Polygon' and q.area>minarea:yield q
def clearance(i,w):
 if w['n'] in widths:return widths[w['n']]/2+.85
 if i=='40034444':return 4.1
 if i=='40034436':return 3.9
 if i=='702173484':return 5.5
 if w['n'] in ['人民路','方浜中路','福佑路']:return 6
 if w['h']=='service':return 1.7
 return 3.2
streets=union_all([LineString(w['p']).buffer(clearance(i,w),quad_segs=2) for i,w in ways.items() if w['k']=='road'])
campuses=[]
for (kind,i),e in raw.items():
 if kind!='way':continue
 t=e.get('tags',{})
 if t.get('amenity')!='school' and t.get('leisure')!='pitch':continue
 q=Polygon([points[j] for j in e['nodes']]).buffer(0)
 if south.contains(q.centroid):
  campuses.append(dict(p=coords(q),name=t.get('name',''),center=list(q.centroid.coords[0])))
# 山门与道路之间的前场不补建，院墙外保留滴水与通行净空。
occupied=[Polygon(ways['389702081']['p']).buffer(4.8),Polygon(ways['389701908']['p']).buffer(3.8),Polygon([(-152,-115),(-93,-125),(-89,-111),(-150,-100)])]+[Polygon(c['p']) for c in campuses]
houses=[]
# 依据房屋轮廓切分坡屋面；宽度、层数及空地中的补配房屋为示意。
def add(q,fill):
 rect=list(q.minimum_rotated_rectangle.exterior.coords)
 a,b=max(zip(rect,rect[1:]),key=lambda pair:sum((v-u)**2 for u,v in zip(*pair)))
 angle=degrees(atan2(b[1]-a[1],b[0]-a[0]))%180
 if angle>90:angle-=180
 local=rotate(q,-angle,origin=(0,0))
 x,y,u,v=local.bounds
 if min(u-x,v-y)<2.5:return
 n=max(1,round((v-y)/8))
 d=(v-y)/n
 for j in range(n):
  for s in parts(local.intersection(box(x-1,y+j*d,u+1,y+(j+1)*d)),10):
   if s.minimum_rotated_rectangle.area>s.area*2.2:continue
   houses.append([coords(rotate(s,angle,origin=(0,0))),fill])
for i,w in ways.items():
 if w['k']!='house':continue
 q=Polygon(w['p']).buffer(0)
 occupied.append(q)
 tags=raw['way',int(i)].get('tags',{})
 if west.contains(q.centroid) and 'building:levels' in tags:
  extra[i]={**w,'levels':int(tags['building:levels']),'ground':[coords(s) for s in parts(q.difference(streets),6)]}
 elif west.contains(q.centroid) and not w['n'] and i!='389701908' and q.area<1900:
  extra[i]={**w,'ground':[]}
  for s in parts(q.difference(streets).simplify(.11),9):add(s,False)
 elif south.contains(q.centroid) and tags.get('building') in ['school','apartments','commercial','retail']:
  extra[i]={**w,'kind':tags['building'],'levels':int(tags.get('building:levels',4)),
            'ground':[coords(s) for s in parts(q.difference(streets),6)]}
 elif not w['n'] and (area.contains(q.centroid) or south.contains(q.centroid)) and q.area<1800:
  extra[i]={**w,'ground':[]}
  for s in parts(q.difference(streets).simplify(.12),10):add(s,False)
 elif i in extra or q.centroid.y>130:
  extra[i]=dict(w)
  extra[i]['ground']=[coords(s) for s in parts(q.difference(streets),6)]
vacant=area.difference(union_all(occupied+[streets]).buffer(.45))
# 尽量沿丹凤路连续布置，不占用已知弄口。
for side in [-1,1]:
 for j in range(27):
  t=5+j*9.6
  p=LineString(street).interpolate(t)
  band=rotate(box(p.x+side*9-4.3,p.y-4.65,p.x+side*9+4.3,p.y+4.65),-13,origin=p)
  for s in parts(band.intersection(vacant),26):add(s,True)
  vacant=vacant.difference(band.buffer(.4))
for j in range(48):
 for k in range(28):
  x=115+k*16+rng.uniform(-1,1)
  y=-287+j*9.5
  band=rotate(box(x,y,x+13.9,y+rng.uniform(6.6,8.3)),-12,origin=(320,-60))
  for s in parts(band.intersection(vacant).simplify(.17),23):add(s,True)
# 南段沿街布置，先按实测道路分出街坊，再在没有轮廓的空白处补绘。
from shapely import prepare
vacant=south.union(west).difference(union_all(occupied+[streets]).buffer(.52))
prepare(vacant)
start=len(houses)
fronts=[]
for roadId in [444342367,444342365,39697507,39697541,39697464,39697652,39697113,116884321,1223689724,39697252]:
 w=ways[str(roadId)]
 road=w['n']
 line=LineString(w['p'])
 for side in [-1,1]:
  t=0
  while t<line.length:
   length=rng.uniform(10,18)
   a=line.interpolate(t);b=line.interpolate(min(t+length,line.length))
   t+=length+1.35
   if a.distance(b)<6:continue
   angle=atan2(b.y-a.y,b.x-a.x)
   y=side*(widths[road]/2+1.5)
   shape=rotate(box(0,y,a.distance(b),y+side*8),degrees(angle),origin=(0,0))

   band=translate(shape,a.x,a.y)
   for q in parts(vacant.intersection(band),30):
    add(q,True)
    fronts.append(q)
 if fronts:
  vacant=vacant.difference(union_all(fronts).buffer(.5))
  fronts.clear()
# 弄堂排屋与小院，三片街坊采用各自临街方向。
for left,right,tilt in [(-410,-38,-10.5),(-105,83,-8),(83,253,-3.5),(253,380,-4),(380,570,-1)]:
 isWest=left==-410
 block=vacant.intersection(west if isWest else south.intersection(box(left,80,right,480)))
 prepare(block)
 for j in range(51 if isWest else 41):
  x=left-35+rng.uniform(0,12)
  while x<right+28:
   y=(-260 if isWest else 72)+j*10
   size=rng.uniform(12,24)
   band=rotate(box(x,y,x+size,y+rng.uniform(6.5,8.3)),tilt,origin=((left+right)/2,-20 if isWest else 265))
   x+=size+rng.uniform(1.5,3.3)
   if not block.intersects(band):continue
   for q in parts(band.intersection(block).simplify(.23),32):add(q,True)
# 补齐两组高层周边的空白街坊，不在小区、道路及已有房屋范围内补建。
core=box(-451,102,100,550).difference(union_all([south,west,Polygon([points[j] for j in raw['way',50323219]['nodes']]),box(-105,362,33,447)]))
core=core.difference(union_all(occupied+[streets]).buffer(1))
for j in range(51):
 x=-489+rng.uniform(0,12)
 while x<115:
  y=72+j*10
  length=rng.uniform(14,25)
  band=rotate(box(x,y,x+length,y+7.7),-14,origin=(-180,325))
  x+=length+rng.uniform(1.8,3.6)
  if not core.contains(band):continue
  add(band,True)
print(len(extra),len(houses),len(houses)-start)
json.dump(dict(extra=extra,houses=houses,widths=widths,campuses=campuses),open('atlas/east.json','w',encoding='utf8'),ensure_ascii=False,separators=(',',':'))

