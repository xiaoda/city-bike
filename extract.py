"""从开放街图两块原始响应提取本地米制数据。详见 docs/复原依据.md。"""
import json
data={}
for file in ['west.tmp.json','yuyuan.tmp.json']:
    for e in json.load(open(file,encoding='utf8'))['elements']:
        data[e['type'],e['id']]=e
points={i:[round((n['lon']-121.487)*95270,2),round((31.228-n['lat'])*110870,2)] for (kind,i),n in data.items() if kind=='node'}
out={}
for (kind,i),e in data.items():
    if kind!='way':continue
    t=e.get('tags',{})
    p=[points[j] for j in e['nodes']]
    if not any(-337<x<301 and -265<z<236 for x,z in p):continue
    name=t.get('name','')
    if i in (238219462,238219466):name='方浜中路'
    if i in (238219435,238219437,694630310):name='福佑路'
    if i in [40036584,40036659]:key='site'
    elif t.get('natural')=='water':key='pond'
    elif 'building' in t and p[0]==p[-1]:key='house'
    elif t.get('highway') and t.get('area')!='yes' and t['highway'] not in ['steps','path'] and i!=62072384:key='road'
    elif i==62072384:key='bridge'
    else:continue
    out[i]=dict(k=key,n=name,p=p,h=t.get('highway',''))

# 局部建筑覆盖通道/骑楼。保留原轮廓，单独生成建筑底层的裁切几何。
from shapely import LineString,Polygon,union_all, get_parts
corridors=union_all([LineString(w['p']).buffer(1.46 if w['h'] in ('service','footway') else 1.92,quad_segs=2,join_style='mitre') for w in out.values() if w['k']=='road'])
for i,w in out.items():
    if w['k']!='house' or len(w['p'])<4:continue
    p=Polygon(w['p']).buffer(0)
    if not p.intersects(corridors):continue
    cut=p.difference(corridors).simplify(.14)
    w['ground']=[[[round(x,2),round(z,2)] for x,z in q.exterior.coords] for q in get_parts(cut) if q.area>5]
print(len(out),sum('ground'in w for w in out.values()))
json.dump(out,open('map.json','w',encoding='utf8'),separators=(',',':'),ensure_ascii=False)
