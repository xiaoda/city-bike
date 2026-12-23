import wm from './wenmiao.json'
import {campus,schoolBlocks} from './campus'
import {estates,inEstate,towerIds,buildSkyline} from './skyline'
import {landmarkLabel} from '../landmarks'
import paths from './paths.json'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {ways as base,type Way,contains,segment,width,dist,projection,type Point} from '../geo'
import east from './east.json'
const ways:Record<string,Way>={...base,...east.extra,...wm.ways}
const features=Object.values(ways),roads=features.filter(w=>w.k==='road')
const danfeng=ways[40034444].p,wutong=ways[40034436].p
type P=number[]
export function makeAtlas(scene:T.Scene){
 let seed=96134
 const rand=()=> (seed=seed*16807%2147483647)/2147483647
 const positions:number[]=[],colors:number[]=[], c=new T.Color()
 function face(a:P,b:P,d:P,e:P|null,col:string){
   c.set(col)
   for(const p of e?[a,b,d,a,d,e]:[a,b,d]){
     positions.push(...p);colors.push(c.r,c.g,c.b)
   }
 }
 const boxes:T.Matrix4[]=[],shades:string[]=[],o=new T.Object3D()
 function box(x,y,z,w,h,d,col,r=0,tilt=0){
   o.position.set(x,y,z);o.rotation.set(0,r,tilt,'YXZ');o.scale.set(w,h,d)
   o.updateMatrix();boxes.push(o.matrix.clone());shades.push(col)
 }
 function frame(x,z,r){
   const cs=Math.cos(r),sn=Math.sin(r)
   return (u,y,v)=>[x+cs*u+sn*v,y,z-sn*u+cs*v]
 }
 function beam(a,b,w,h,col){
   const l=Math.hypot(b[0]-a[0],b[2]-a[2]),dh=b[1]-a[1]
   box((a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2,Math.hypot(l,dh)+.04,h,w,col,Math.atan2(a[2]-b[2],b[0]-a[0]),Math.atan2(dh,l))
 }
 const paper=document.createElement('canvas');paper.width=paper.height=4096
 const g=paper.getContext('2d')!
 g.scale(4096/1440,4096/1780);g.translate(800,365)
 function path(p:P[]){
   g.beginPath();for(const [x,z] of p)g.lineTo(x,z)
 }
 function fill(p,col){path(p);g.fillStyle=col;g.fill()}
 g.fillStyle='#e4d9c3';g.fillRect(-800,-365,1440,1780)
 const garden=ways[40036584].p,temple=ways[40036659].p
 fill(garden,'#afbb8a');fill(temple,'#dbc39d')
 g.lineCap=g.lineJoin='round'
 for(const c of [...east.campuses].sort((a,b)=>b.name.length-a.name.length)){
   fill(c.p,c.name?'#bec69d':'#88aa85')
   g.lineWidth=c.name?.7:.28;g.strokeStyle=c.name?'#988972':'#fff1ce';g.stroke()
 }
 for(const e of estates){
   fill(e.site,'#abb882')
   g.save();path(e.site);g.clip()
   g.strokeStyle='#ece1c6';g.lineWidth=4
   if(e===estates[0]){
     path([[-301,293],[-270,361],[-237,443]]);g.stroke()
     path([[-327,386],[-270,361],[-208,334]]);g.stroke()
     for(const [radius,col] of [[15,'#ecd8ae'],[9,'#b9a484'],[7,'#65a8a6']] as const){
       g.beginPath();g.arc(-270,361,radius,0,Math.PI*2);g.fillStyle=col;g.fill()
     }
   }else{
     path([[-98,391],[32,379]]);g.stroke()
     path([[-98,436],[32,426]]);g.stroke()
   }
   g.restore()
 }
 const wenmiao=ways[494565149].p
 for(const w of Object.values(wm.ways))if(w.k==='site')fill(w.p,w.p===wenmiao?'#a3b77e':'#b9bb95')
 const lines:{a:P,b:P,w:number}[]=[]
 for(const border of [true,false])for(const w of roads){
   const size=w.p===danfeng?7:w.p===wutong?6.8:w===ways[702173484]?10:w.n==='人民路'?11:(wm.widths[w.n]??east.widths[w.n]??width(w))
   path(w.p);g.strokeStyle=border?'#cabc9f':size>=6?'#f9f0dd':'#f1e8d5'
   g.lineWidth=size+(border?.68:0);g.stroke()
   if(border)segment(w.p,(a,b)=>lines.push({a,b,w:size}))
 }
 // 石板路肩与较深的路面，路口保持贯通
 for(const p of [wutong,danfeng]){
   path(p);g.lineWidth=p===danfeng?5.3:5;g.strokeStyle='#c9b69a';g.stroke()
 }
 // 南段：双幅复兴东路与窄街采用不同路面。
 const spines=[ways[50322906],ways[40040118],ways[985862548],ways[39751079],ways[39697113],ways[39697252],ways[1223689724],ways[116884321],ways[444342367],ways[444342365],ways[39697507],ways[39697541],ways[39697464]]
 for(const w of spines){
   path(w.p);g.lineWidth=(wm.widths[w.n]??east.widths[w.n])-1.8;g.strokeStyle='#c8b89f';g.stroke()
 }
 for(const w of roads.filter(w=>w.n==='复兴东路'||w.n==='河南南路')){
   path(w.p);g.lineWidth=w.n==='河南南路'?12.5:10.6;g.strokeStyle='#a69986';g.stroke()
   g.save();g.setLineDash([3.2,4]);g.lineWidth=.24;g.strokeStyle='#fff1d6';g.stroke();g.restore()
 }
 // 河南南路口四向过街线，按各路段实际夹角分别定位。
 g.save();g.translate(-149,470);g.fillStyle='#a69986'
 g.beginPath();g.arc(0,0,15,0,Math.PI*2);g.fill()
 for(const angle of [-.09,1.15,Math.PI-.44,Math.PI+1.15]){
   g.save();g.rotate(angle);g.fillStyle='#fcf0d6'
   for(let j=-10;j<=10;j++)g.fillRect(16,j*1.08,4,.53)
   g.restore()
 }
 g.restore()
 for(const [x,z] of [ways[444342367].p[0],ways[444342365].p[0],ways[39697507].p.at(-1)!]){
   g.save();g.translate(x,z);g.rotate(x>300?.11:-.08)
   g.fillStyle='#f5e6ca'
   for(const side of [-1,1])for(let j=-4;j<=4;j++)g.fillRect(side*8-1.5,j*1.03,3,.54)
   g.restore()
 }
 for(const p of paths){
   path(p);g.lineWidth=1.6;g.strokeStyle='#f6e8ca';g.stroke()
 }
 const ponds=features.filter(w=>w.k==='pond')
 for(const w of ponds){
   path(w.p);g.strokeStyle='#f9eed6';g.lineWidth=2.2;g.stroke()
   fill(w.p,'#64a8a3')
   g.save();path(w.p);g.clip()
   g.lineWidth=1.4;g.strokeStyle='#408482';g.stroke()
   const xs=w.p.map(p=>p[0]),zs=w.p.map(p=>p[1])
   for(let i=0;i<370;i++){
     const x=Math.min(...xs)+rand()*(Math.max(...xs)-Math.min(...xs)),z=Math.min(...zs)+rand()*(Math.max(...zs)-Math.min(...zs))
     g.fillStyle=i%3?'#ffffff68':'#195b6333';g.fillRect(x,z,rand()*2.4+.2,.15)
   }
   g.restore()
 }
 const lots:{p:P[],x:number,z:number,w:number,d:number,h:number,name:string}[]=[]
 function occupied(x,z,pad=0){
   return lots.some(b=>Math.abs(b.x-x)<b.w+pad&&Math.abs(b.z-z)<b.d+pad&&contains([x,z],b.p))
 }
 const tiled=['#938678','#9d9183','#b4a496','#a99a87','#a9957c']
 function roof(x,z,r,w,d,h,rich:boolean,traditional:boolean){
   const p=frame(x,z,r),a=w*.5+.35,b=d*.5+.28
   const rise=Math.min(b*.51,traditional?3.5:2.25)
   const ridge=Math.max(a*.32,a-b*.67)
   const col=rich?['#485054','#555a59','#485252'][Math.floor(rand()*3)]:traditional?'#958575':tiled[Math.floor(rand()*5)]
   const trim=rich?'#343c3e':traditional?'#766755':'#d3c1a5'
   const up=traditional?Math.min(.93,w*.061):0
   for(const s of [-1,1]){
     const side=(u:number,t:number)=>p(u*(a*(1-t)+ridge*t),h+rise*(traditional?t*t:t)+up*u**6*(1-t)**3,s*b*(1-t))
     const n=traditional?12:2
     for(let i=0;i<n;i++){
       const u=2*i/n-1,v=u+2/n
       for(let j=0;j<(traditional?3:1);j++){
         const t=traditional?j/3:0,k=traditional?(j+1)/3:1
         face(side(u,t),side(u,k),side(v,k),side(v,t),col)
         if(traditional)beam(side(u,t),side(u,k),.072,.07,'#777770')
       }
       beam(side(u,0),side(v,0),.17,.19,trim)
     }
     const end=(v,t)=>p(s*(a*(1-t)+ridge*t),h+rise*(traditional?t*t:t)+up*v**6*(1-t)**3,v*b*(1-t))
     for(let i=0;i<n;i++){
       const u=2*i/n-1,v=u+2/n
       for(let j=0;j<(traditional?3:1);j++){
         const t=traditional?j/3:0,k=traditional?(j+1)/3:1
         face(end(u,t),end(v,t),end(v,k),end(u,k),col)
       }
       beam(end(u,0),end(v,0),.14,.15,trim)
     }
     for(const k of [-1,1]){
       for(let j=0;j<3;j++)beam(side(k,j/3),side(k,(j+1)/3),.17,.2,trim)
       if(traditional)beam(side(k,0),p(k*(a+.32),h+up+.52,s*(b+.18)),.15,.16,trim)
     }
     if(traditional)beam(p(s*ridge,h+rise,0),p(s*(ridge+.68),h+rise+.55,0),.27,.25,trim)
   }
   beam(p(-ridge,h+rise,0),p(ridge,h+rise,0),.26,.25,trim)
 }
 function building(p:P[],name='',synthetic=false,levels=0,rowHeight=0){
   const pts=p.slice(0,-1),xs=pts.map(q=>q[0]),zs=pts.map(q=>q[1])
   const x=(Math.min(...xs)+Math.max(...xs))/2,z=(Math.min(...zs)+Math.max(...zs))/2
   if(x < -740||x>604||z< -295||z>1320||pts.length<3)return
   const rich=contains([x,z],garden)||contains([x,z],temple)||contains([x,z],wenmiao)
   if(contains([x,z],wenmiao))name="上海文庙"
   const mall=!rich&&x>-88&&x<78&&z>-205&&z<87
   let r=0,long=0
   segment(p,(a,b)=>{if(dist(a,b)>long){long=dist(a,b);r=Math.atan2(a[1]-b[1],b[0]-a[0])}})
   const uv=pts.map(([a,b])=>frame(0,0,-r)(a-x,0,b-z))
   const a=uv.map(q=>q[0]),b=uv.map(q=>q[2])
   const w=Math.max(...a)-Math.min(...a),d=Math.max(...b)-Math.min(...b)
   if(w<1||d<1)return
   const area=Math.abs(T.ShapeUtils.area(pts.map(q=>new T.Vector2(...q))))
   const small=area<80
   const h=rowHeight|| (levels?Math.min(8,levels)*3.05:rich?(small?3.9:6.4):mall?(area>340?10.5:6.6):synthetic?5+rand()*4:small?4:6+rand()*5)
   lots.push({x,z,p,w:Math.max(...xs)-x,d:Math.max(...zs)-z,h,name})
   const wall=rowHeight?(rowHeight<6?'#ba886b':rowHeight>6?'#dfbf9e':'#dbc9ae'):rich?'#c4855d':mall?'#ead1aa':rand()<.65?'#f3e5cb':'#ecdbc0'
   const top=mall?'#d3bf9e':'#ded1ba'
   const traditional=rich||mall
   const shape=pts.map(q=>new T.Vector2(...q))
   for(const ids of T.ShapeUtils.triangulateShape(shape,[])){
     const [u,v,k]=ids.map(i=>[pts[i][0],h,pts[i][1]])
     face(u,v,k,null,top)
   }
   g.save();g.shadowColor='#55391980';g.shadowBlur=9;g.shadowOffsetX=3;g.shadowOffsetY=4
   fill(p,'#ae9b7e');g.restore()
   segment(p,([u,v],[a,b])=>{
     const l=Math.hypot(a-u,b-v),angle=Math.atan2(v-b,a-u)
     face([u,0,v],[a,0,b],[a,h,b],[u,h,v],wall)
     if(l<1.5)return
     const f=frame((a+u)/2,(b+v)/2,angle)
     const detail=traditional?'#8b4630':'#ae9274'
     box((a+u)/2,h-.25,(b+v)/2,l+.12,.34,traditional?.99:.55,traditional?'#69503c':'#d6c3a8',angle)
     const n=Math.max(1,Math.floor(l/2.85))
     for(let j=0;j<n;j++){
       const off=((j+.5)/n-.5)*l
       for(let y=1.72;y<h-1;y+=3.25){
         const [sx,,sz]=f(off,y,0)
         box(sx,y,sz,traditional?Math.min(2.55,l/n-.23):1.22,traditional?1.97:1.56,.17,traditional?'#67483a':'#998f7c',angle)
         if(traditional)box(sx,y,sz,.13,2,.28,'#e6b168',angle)
       }
       if(traditional){
         const [sx,,sz]=f(off-l/n/2,0,0)
         box(sx,h/2,sz,.22,h,.32,detail,angle)
       }
     }
     if(traditional&&h>5){
       box((a+u)/2,3.31,(b+v)/2,l,.24,1.04,'#714432',angle)
       box((a+u)/2,3.59,(b+v)/2,l,.23,1.35,'#514941',angle)
     }
   })
   if(!levels&&area>w*d*.72){
     const [cx,,cz]=frame(x,z,r)((Math.max(...a)+Math.min(...a))/2,0,(Math.max(...b)+Math.min(...b))/2)
     if(mall&&d>15&&w>19){
       // 大型商楼用围合屋脊与局部抬高的楼阁，避免一整片平行屋顶。
       const f=frame(cx,cz,r)
       const band=Math.min(d*.29,7.4)
       for(const s of [-1,1]){
         const [u,,v]=f(0,0,s*(d-band)*.5)
         roof(u,v,r,w,band,h,false,true)
         const [j,,k]=f(s*(w-band)*.5,0,0)
         roof(j,k,r+Math.PI/2,d-band*1.9,band,h,false,true)
       }
       if(w>26&&d>20){
         const sw=Math.min(w*.52,21),sd=Math.min(d*.52,13)
         box(cx,h+1.6,cz,sw,3.2,sd,'#a35434',r)
         for(const s of [-1,1])for(let j=-sw/2+1;j<sw/2;j+=1.55){
           const [a,,b]=f(j,0,s*sd/2)
           box(a,h+1.8,b,1.15,1.75,.09,'#edc689',r)
         }
         roof(cx,cz,r,sw+1.45,sd+1.42,h+3.2,true,true)
       }
       return
     }
     const count=d>16?Math.round(d/11):1
     for(let j=0;j<count;j++){
       const [xx,,zz]=frame(cx,cz,r)(0,0,(j-(count-1)/2)*d/count)
       roof(xx,zz,r,w,d/count,h,rich,traditional)
     }
   }else{
     segment(p,([u,v],[a,b])=>{
       const l=Math.hypot(u-a,v-b)
       if(l>1.6)box((u+a)/2,h+.24,(v+b)/2,l,.56,.46,traditional?'#716156':'#c4b79f',Math.atan2(v-b,a-u))
     })
     if(!levels&&z<120&&contains([x,z],p))roof(x,z,r,w*.64,d*.63,h+.15,rich,traditional)
   }
 }
 // 沉香阁：沿实测边界建院墙，轴线由临街南边确定，殿堂尺度为示意。
 function sanctuary(id:number,main:boolean){
   const p=ways[id].p,[a,b,c,d]=p
   const r=Math.atan2(d[1]-c[1],c[0]-d[0]),half=dist(c,d)/2,depth=dist(b,c)
   const f=frame((c[0]+d[0])/2,(c[1]+d[1])/2,r)
   const xy=(u,v)=>{const [x,,z]=f(u,0,v);return [x,z]}
   function block(u,y,v,w,h,l,col){
     const [x,z]=xy(u,v);box(x,y,z,w,h,l,col,r)
   }
   function cap(u,v,w,l,y){
     const [x,z]=xy(u,v);roof(x,z,r,w,l,y,true,true)
   }
   function footprint(u,v,w,l,h){
     const [x,z]=xy(u,v)
     const path=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([i,j])=>xy(u+i*w/2,v+j*l/2))
     lots.push({x,z,w:w/2,d:l/2,h,p:path,name:'沉香阁'})
   }
   fill(p,'#d9bd91')
   for(const side of [-1,1]){
     block(side*half,1.4,-depth/2,.4,2.8,depth,'#dfab54')
     block(side*half,2.87,-depth/2,.65,.19,depth,'#494541')
     block(side*(half+4.5)/2,1.4,0,half-4.5,2.8,.48,'#e1ac52')
     block(side*(half+4.5)/2,2.86,0,half-4.5,.22,.78,'#494541')
   }
   block(0,1.4,-depth,half*2,2.8,.48,'#dfab54')
   function hall(u,v,w,l,h,upper=false){
     footprint(u,v,w,l,h)
     block(u,.32,v,w+.8,.64,l+.82,'#b39e81')
     block(u,h/2,v,w,h,l,'#e8ad50')
     for(const side of [-1,1]){
       for(let i=-w/2+1;i<w/2;i+=1.9){
         block(u+i,h*.48,v+side*l/2,1.54,h*.62,.18,'#702d20')
         block(u+i,h*.54,v+side*(l/2+.12),1.18,h*.32,.12,'#442c24')
         block(u+i-.86,h/2,v+side*(l/2+.46),.26,h,.26,'#a03823')
       }
       block(u,h-.39,v+side*(l/2+.35),w+.65,.3,.44,'#91361d')
     }
     cap(u,v,w+1.4,l+1.52,h)
     if(upper){
       block(u,h+1.95,v,w-2,3.9,l-1.3,'#9a3820')
       for(let i=-w/2+2;i<w/2-1;i+=1.55)block(u+i,h+2.66,v+l/2-.6,1.22,1.76,.2,'#e9b264')
       cap(u,v,w+.68,l+.52,h+3.9)
     }
   }
   if(main){
     hall(0,-10,15,7,5.2)
     hall(0,-30,18,11,7.1)
     hall(0,-55,17,10,6.9,true)
     for(const side of [-1,1]){
       for(const v of [-16,-46])hall(side*13.22,v,3.6,24,4.65)
       for(const v of [-20,-42]){
         block(side*6.8,.68,v,1.65,1.36,1.65,'#b2a38c')
         block(side*6.8,1.6,v,.48,1.36,.48,'#8a7966')
         cap(side*6.8,v,1.68,1.68,2.3)
       }
     }
     footprint(0,0,10,2,5.4)
     for(const u of [-4.46,-1.95,1.95,4.46]){
       block(u,2.43,0,.44,4.86,.46,'#dad1ba')
       block(u,.58,0,.78,1.16,1.04,'#b4a68f')
     }
     for(const u of [-3.26,0,3.26]){
       const h=u?4.12:5.34
       block(u,h-.56,0,u?2.6:4.24,1.25,.53,'#993620')
       cap(u,0,u?2.96:4.86,2.31,h)
     }
     block(0,4.76,.29,2.69,.83,.16,'#262c29')
     const sign=document.createElement('canvas');sign.width=320;sign.height=96
     const brush=sign.getContext('2d')!
     brush.fillStyle='#292920';brush.fillRect(0,0,320,96)
     brush.fillStyle='#f4d589';brush.font='bold 82px serif';brush.textAlign='center'
     brush.fillText('沉香阁',160,77)
     const texture=new T.CanvasTexture(sign);texture.colorSpace=T.SRGBColorSpace
     const plaque=new T.Mesh(new T.PlaneGeometry(2.6,.8),new T.MeshBasicMaterial({map:texture}))
     const [sx,sz]=xy(0,.39);plaque.position.set(sx,4.76,sz);plaque.rotation.y=r;scene.add(plaque)
   }else{
     for(const v of [-16,-48])hall(0,v,13,18,4.5)
   }
 }
 sanctuary(389702081,true);sanctuary(389701908,false)
 buildSkyline({ways,box,frame,face,lots})
 // 福佑路第一小学：沿用后来的幼儿园楼址；楼层、北门及东侧操场按校友记忆布置。
 const schoolSite=[[135,-181],[143,-181],[143,-192],[147.3,-192],[147.3,-182],[171,-182],[171,-158],[135,-155]]
 function fuyouSchool(){
   const p=ways[408450647].p,[a,b,c]=p
   const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2,r=Math.atan2(a[1]-b[1],b[0]-a[0])
   const f=frame(x,z,r),w=dist(a,b),d=dist(b,c),h=13.6
   const wall='#ebd9b4',trim='#fff2d5',brick='#ad5944',glass='#486366'
   function part(u,y,v,l,t,k,color){
     const [xx,,zz]=f(u,y,v);box(xx,y,zz,l,t,k,color,r)
   }
   lots.push({p,x,z,w:16,d:6,h,name:'福佑路第一小学'})
   fill(schoolSite,'#d7c6a9')
   part(0,h/2,0,w,h,d,wall)
   part(0,.35,0,w+.15,.7,d+.16,'#847765')
   part(0,h+.1,0,w+.5,.35,d+.6,trim)
   part(0,h+.32,0,w-.25,.12,d-.2,'#aca498')
   for(const side of [-1,1]){
     part(side*(w/2-.1),h+.55,0,.22,.55,d,trim)
     part(0,h+.55,side*d/2,w,.55,.22,trim)
     part(side*(w/2-.5),h/2,0,1.04,h,d+.22,brick)
   }
   for(let i=0;i<4;i++){
     const y=3.4*i
     for(const side of [-1,1]){
       part(0,y+3.22,side*(d/2+.05),w,.24,.32,trim)
       for(let j=-5;j<=5;j++){
         const u=j*2.5,v=side*(d/2+.06)
         part(u,y+1.86,v,2.06,1.89,.12,glass)
         for(const k of [-1,1])part(u+k*.36,y+1.86,v+side*.09,.066,1.9,.06,trim)
         part(u,y+2.3,v+side*.09,2.09,.07,.07,trim)
         part(u,y+.88,v+side*.11,2.18,.13,.26,trim)
       }
     }
     // 北侧教室外走廊
     part(0,y+.11,-d/2-.85,w,.22,1.8,trim)
     if(i)part(0,y+.61,-d/2-1.69,w,1,.16,wall)
     if(i)part(0,y+1.14,-d/2-1.69,w,.09,.23,brick)
   }
   for(let j=-3;j<=3;j++)part(j*4.86,h/2,-d/2-1.61,.29,h,.29,trim)
   part(0,h,-d/2-.85,w+.24,.29,1.94,trim)
   part(-7.3,1.42,-d/2-.21,3.15,2.84,.26,'#34544c')
   part(-7.3,h+1.34,0,5,2.1,4.3,wall)
   part(-7.3,h+2.42,0,5.4,.2,4.7,trim)
   // 面向福佑路的校门，进门向南，左手为东。
   for(const xx of [143.42,146.91]){
     box(xx,1.57,-191,.69,3.14,.79,brick)
     box(xx,3.18,-191,.84,.18,.91,trim)
   }
   box(145.16,3.37,-191,4.56,.77,.72,trim)
   landmarkLabel(scene)('福佑路第一小学',145.16,3.37,-191.38,4.35,.67,Math.PI,'#fff2d5','#8e3024')
   for(const xx of [143.84,146.5]){
     box(xx,.68,-189.84,.1,1.36,2.26,'#39584f')
     for(let j=0;j<7;j++)box(xx,1.64,-190.8+j*.31,.06,.78,.05,'#39584f')
   }
   box(145.18,.085,-181.5,4,.09,19,'#d9ceb9')
   // 水泥小操场，球场线和旗杆为示意
   g.save();g.translate(159.35,-176.18)
   g.fillStyle='#b6b5a3';g.fillRect(-10,-5.55,20,11.1)
   g.strokeStyle='#fff2d3';g.lineWidth=.16;g.strokeRect(-8.95,-4.3,17.9,8.6)
   g.beginPath();g.moveTo(0,-4.3);g.lineTo(0,4.3);g.stroke()
   g.beginPath();g.arc(0,0,1.48,0,Math.PI*2);g.stroke()
   for(const side of [-1,1])g.strokeRect(side*8.95,-1.6,-side*3.2,3.2)
   g.restore()
   box(150,3.95,-181,.12,7.9,.12,'#a99e8a')
   box(151.02,7.1,-181,2,1.3,.04,'#b62c1e')
   box(150.47,7.39,-181.03,.24,.24,.03,'#f9c450')
   box(169,1.52,-176,.14,3.04,.14,'#39665e')
   box(168.8,3.32,-176,.13,1.16,1.86,trim)
   box(168.46,2.9,-176,.66,.08,.55,brick)
 }
 fuyouSchool()
 campus({scene,ways,g,frame,box,beam,roof,lots})
 for(const [id,w] of Object.entries(ways)){
   if(schoolBlocks.includes(+id))continue
   if(towerIds.has(+id)||+id===293400231)continue
   if(w.k!=='house'||[228035340,553893879,389702081,389701908,408450647,408450711].includes(+id))continue
   const spec=w as Way & {kind?:string,levels?:number}
   const name=spec.kind==='school'?'教学楼':spec.kind==='apartments'?'公寓楼':w.n
   for(const p of w.ground??[w.p])building(p,name,false,+id===1235754994?3:spec.levels??wm.levels[id])
 }
 // 福佑街坊：沿轮廓切出双坡山墙，邻街立面分间，细部共用实例批次。
 const brick=['#aa6549','#c78b68','#dbb596','#e1c8a6','#b99880','#ecd7b6']
 const tiles=['#57585a','#726961','#675853','#875b4c','#865144','#575653','#786c63']
 function laneHouse(p:P[],infill:boolean){
   const pts=p.slice(0,-1)
   let r=0,long=0
   segment(p,(a,b)=>{if(dist(a,b)>long){long=dist(a,b);r=Math.atan2(a[1]-b[1],b[0]-a[0])}})
   const xs=pts.map(a=>a[0]),zs=pts.map(a=>a[1])
   const w=(Math.max(...xs)-Math.min(...xs))/2,d=(Math.max(...zs)-Math.min(...zs))/2
   const x=Math.min(...xs)+w,z=Math.min(...zs)+d
   const near=(q:P[])=>Math.min(...q.slice(1).map((b,i)=>dist([x,z],projection([x,z],q[i],b))))
   const front=x< -45&&z<160?near(ways[39697113].p)<12||near(ways[116884321].p)<9:z>95?spines.some(w=>near(w.p)<11):near(danfeng)<17||near(wutong)<13
   const floors=front?rand()<.22?3:2:rand()<.25?1:2
   const h=floors*2.92+.28+rand()*.49
   lots.push({p,x,z,w,d,h,name:infill?'里弄民居 · 补配示意':'里弄民居'})
   const wall=brick[Math.floor(rand()*brick.length)],tile=tiles[Math.floor(rand()*tiles.length)]
   const wood=rand()<.45?'#3e584f':'#50392f'
   const local=frame(0,0,-r),vs=pts.map(([a,b])=>local(a,0,b)[2])
   const half=(Math.max(...vs)-Math.min(...vs))/2,mid=Math.min(...vs)+half
   const rise=Math.min(half*.48,2.15)
   const delta=(a:P)=>local(a[0],0,a[1])[2]-mid
   const top=(a:P)=>[a[0],h+rise*(1-Math.abs(delta(a))/(half||1)),a[1]]
   const cut=(a:P,b:P)=>{const t=delta(a)/(delta(a)-delta(b));return a.map((v,i)=>v+t*(b[i]-v))}
   // 在屋脊处切开每个三角形，让凹形屋面不覆盖弄堂。
   for(const ids of T.ShapeUtils.triangulateShape(pts.map(a=>new T.Vector2(...a)),[])){
     for(const sign of [-1,1]){
       const poly:P[]=[]
       ids.forEach((id,i)=>{
         const a=pts[id],b=pts[ids[(i+1)%3]]
         if(sign*delta(a)>=0)poly.push(top(a))
         if(delta(a)*delta(b)<0)poly.push(top(cut(a,b)))
       })
       for(let i=2;i<poly.length;i++)face(poly[0],poly[i-1],poly[i],null,tile)
     }
   }
   const ridge:P[]=[]
   segment(p,(a,b)=>{
     const l=dist(a,b),angle=Math.atan2(a[1]-b[1],b[0]-a[0])
     const f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,angle)
     const out=contains([f(0,0,.08)[0],f(0,0,.08)[2]],p)?-1:1
     function detail(u,y,v,w,h,d,color){
       const q=f(u,y,v*out);box(q[0],y,q[2],w,h,d,color,angle)
     }
     const edge=(u:P,v:P)=>{
       face([u[0],0,u[1]],[v[0],0,v[1]],top(v),top(u),wall)
       beam(top(u),top(v),.25,.17,'#493f38')
     }
     if(delta(a)*delta(b)<0){
       const m=cut(a,b);ridge.push(m);edge(a,m);edge(m,b)
     }else edge(a,b)
     if(l<2.6)return
     const n=Math.max(1,Math.floor(l/2.6))
     detail(0,.32,0,l,.64,.13,'#897361')
     for(let j=0;j<n;j++){
       const u=((j+.5)/n-.5)*l
       for(let k=0;k<floors;k++){
         const y=1.75+2.92*k
         if(!k&&j%2===0){
           detail(u,1.23,.04,1.57,2.46,.18,'#e9cfaa')
           detail(u,1.09,.13,1.23,2.18,.13,wood)
           detail(u,2.52,.17,1.85,.18,.47,'#514b43')
           if(front&&rand()<(z>95?.2:.36)){
             const cloth=['#a74732','#2b6c65','#c78942','#465e67'][Math.floor(rand()*4)]
             detail(u,2.61,.61,2.44,.13,1.27,cloth)
             detail(u,2.45,1.18,2.44,.27,.1,cloth)
             for(let k=-1;k<=1;k++)detail(u+k*.73,2.69,.65,.14,.025,1.1,'#f4dbac')
           }else if(front||n>2){
             detail(u,1.1,.21,.05,2.15,.05,'#322d29')
             detail(u,2.77,.18,1.6,.27,.21,'#cfb394')
             detail(u,2.94,.22,1.91,.1,.32,'#665140')
             for(const sign of [-1,1]){
               detail(u+sign*.68,1.2,.16,.16,2.4,.16,'#eed8af')
               detail(u+sign*.13,1.22,.23,.07,.14,.06,'#c0a057')
             }
           }
         }else{
           detail(u,y,.04,1.36,1.5,.16,wood)
           detail(u,y-.8,.09,1.57,.13,.31,'#f3dbb1')
           if(front){
             detail(u,y,.15,.08,1.51,.08,'#e7c499')
             detail(u,y+.2,.15,1.38,.07,.08,'#e7c499')
           }
           if(k===1&&rand()<.18){
             detail(u,y+.17,.66,2.3,.055,.07,'#674a33')
             for(const side of [-1,1]){
               detail(u+side*.94,y+.17,.33,.055,.07,.72,'#674a33')
               detail(u+side*.44,y-.22,.66,.65,.8,.05,side===1?'#fff2d8':'#71949c')
             }
           }
         }
       }
     }
   })
   ridge.sort((a,b)=>a[0]-b[0]||a[1]-b[1])
   for(let i=1;i<ridge.length;i+=2)beam(top(ridge[i-1]),top(ridge[i]),.24,.22,'#a89580')
   // 长排住宅的分户山墙与天窗
   if(ridge.length===2){
     const [a,b]=ridge,L=dist(a,b),angle=Math.atan2(a[1]-b[1],b[0]-a[0])
     const f=frame(a[0],a[1],angle)
     for(let u=3;u<L-1.9;u+=5.5){
       for(const side of [-1,1]){
         const q=f(u,h+.13,side*half*.96)
         if(!contains([q[0],q[2]],p))continue
         beam(f(u,h+rise+.12,0),q,.17,.19,'#a49280')
         if(rand()<.38&&half>2.5&&u<L-3){
           const [tx,,tz]=f(u+1.6,0,side*half*.48)
           if(!contains([tx,tz],p))continue
           box(tx,h+rise*.64,tz,1.42,.95,1.24,wall,angle)
           box(tx,h+rise*.64+.51,tz,1.68,.15,1.48,'#4c4642',angle)
           const [wx,,wz]=f(u+1.6,0,side*(half*.48+.63))
           box(wx,h+rise*.64+.11,wz,1.05,.55,.06,wood,angle)
         }
       }
     }
   }
   if(contains([x,z],p)&&rand()<.34){
     box(x,h+rise*.62,z,.66,2.4,.76,'#996750',r)
     box(x,h+rise*.62+1.22,z,.82,.17,.9,'#e3cbae',r)
   }
 }
 for(const [p,infill] of east.houses as [P[],boolean][]){
   if(infill&&p.some(q=>contains(q,schoolSite)))continue
   if(infill&&p.some(([x,z])=>inEstate(x,z)||Math.hypot(x+150,z-469)<51))continue
   if(infill&&p[0][1]>475&&p[0][0]<33)building(p,'',true)
   else laneHouse(p,infill)
 }

 // 按道路折线布设路侧电杆与下垂架空线，避开交叉口。
 let last:P|undefined
 for(const i of [0,2,4,5,6,7,10,12,13]){
   const [x,z]=danfeng[i],a=[x-3.24,8,z+(i===0?-8:i===13?8:-6)]
   box(a[0],4,a[2],.23,8,.23,'#716657')
   box(a[0],7.72,a[2],1.68,.12,.13,'#483d36')
   box(a[0]+.65,5.6,a[2],1.38,.09,.1,'#4f463e')
   box(a[0]+1.29,5.45,a[2],.63,.22,.34,'#f8dea1')
   for(const side of [-.62,.62]){
     box(a[0]+side,7.9,a[2],.14,.27,.14,'#d7d7c6')
     if(!last)continue
     const point=(t:number)=>[last![0]*(1-t)+a[0]*t+side,8-2.55*t*(1-t),last![2]*(1-t)+a[2]*t]
     for(let j=0;j<6;j++)beam(point(j/6),point((j+1)/6),.046,.046,'#493f35')
   }
   last=a
 }
 // 未测绘地块以低对比度体块填充，不挪动真实建筑或街道。
 for(const l of lines){
   const {a,b,w}=l,len=dist(a,b),count=Math.floor(len/10)
   for(let j=0;j<count;j++)for(const s of [-1,1]){
     const t=(j+.5)/count,r=Math.atan2(a[1]-b[1],b[0]-a[0])
     const origin=frame(a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1]),r)(0,0,s*(w/2+5.5))
     const [x,,z]=origin
     if(z>390&&roads.some(q=>q.n==='复兴东路'&&q.p.slice(1).some((b,i)=>dist([x,z],projection([x,z],q.p[i],b))<20)))continue
     if(contains([x,z],schoolSite))continue
     if(east.campuses.some(c=>contains([x,z],c.p)))continue
     if(x<33&&x> -451&&z>102&&z<550||inEstate(x,z)||x < -455||x< -39&&x> -372&&z> -198&&z<165||x>602||z< -276||z>548||z>105&&z<455&&x> -95&&x<563||x>145&&x<520&&z> -190&&z<55||x>266&&x<380&&z> -238&&z< -190||x>309&&x<440&&z>50&&z<111||x>-92&&x<150&&z>-208&&z<90)continue
     const f=frame(x,z,r),corners=[[-4,-3.7],[4,-3.7],[4,3.7],[-4,3.7],[-4,-3.7]].map(([u,v])=>{const [a,,b]=f(u,0,v);return [a,b]})
     if([...corners,[x,z]].some(q=>occupied(q[0],q[1])||lines.some(t=>dist(q,projection(q,t.a,t.b))<t.w*.5+.37)))continue
     building(corners,'',true)
   }
 }
 const bridge=ways[62072384]
 segment(bridge.p,(a,b)=>{
   const r=Math.atan2(a[1]-b[1],b[0]-a[0]),l=dist(a,b)
   const f=frame((a[0]+b[0])/2,(a[1]+b[1])/2,r)
   box((a[0]+b[0])/2,.59,(a[1]+b[1])/2,l+1.98,.55,2.38,'#f8ddad',r)
   for(const s of [-1,1]){
     beam(f(-l/2,1.8,s),f(l/2,1.8,s),.17,.19,'#a43821')
     for(let k=0;k<l;k+=1.3){
       const [x,,z]=f(k-l/2,0,s);box(x,1.26,z,.16,1.31,.16,'#913421',r)
     }
   }
 })
 for(const [x,z,r,w,d,h] of wm.rows){
   const f=frame(x,z,r)
   const p=[[-1,-1],[1,-1],[1,1],[-1,1],[-1,-1]].map(([u,v])=>{
     const [xx,,zz]=f(u*w/2,0,v*d/2)
     return [xx,zz]
   })
   building(p,'',true,0,h)
 }
 const trees:T.Matrix4[]=[],leaves:string[]=[]
 function tree(x,z,size){
   if(contains([x,z],schoolSite)||Math.hypot(x-145,z+191)<5)return
   if(z>260&&x<50&&(Math.hypot(x+149,z-470)<32||lines.some(l=>l.w>=10&&dist([x,z],projection([x,z],l.a,l.b))<l.w*.52)))return
   if(z>395&&[ways[444342367],ways[444342365],ways[39697507]].some(w=>dist([x,z],w.p[w.n==='光启路'?w.p.length-1:0])<13))return
   if(z>110&&spines.some(w=>w.p.some(q=>dist(q,[x,z])<6)))return
   if(x>285&&x<411&&[danfeng[0],danfeng[6],danfeng[13]].some(a=>dist(a,[x,z])<12))return
   if(x> -154&&x< -112&&z> -118&&z< -96)return
   if(contains([x,z],ways[389702081].p)||contains([x,z],ways[389701908].p)||occupied(x,z)||ponds.some(w=>contains([x,z],w.p)))return
   if(Math.hypot(x-108,z-72)>=12&&Math.hypot(x+241,z-172)>=9)box(x,size,z,.25,size*2,.25,'#836b4c')
   for(let j=0;j<3;j++){
     o.position.set(x+size*(rand()-.5),size*(1.52+rand()*.64),z+size*(rand()-.5))
     o.rotation.set(.2,rand()*4,.2);o.scale.setScalar(size*(.61+rand()*.39));o.scale.y*=1.17
     const hidden=Math.hypot(x-108,z-72)<12||Math.hypot(x+241,z-172)<9
     if(hidden){rand();continue}
     o.updateMatrix();trees.push(o.matrix.clone())
     leaves.push(['#80945f','#9da563','#687f51','#99a361','#708b5d'][Math.floor(rand()*5)])
   }
 }
 for(let i=0;i<470;i++){
   const x=rand()*150,z=-rand()*200
   if(contains([x,z],garden))tree(x,z,1.18+rand()*2.3)
 }
 for(const {a,b,w} of lines){
   if(w<5)continue
   const r=Math.atan2(a[1]-b[1],b[0]-a[0])
   for(let k=4;k<dist(a,b)-1;k+=9+rand()*6)for(const s of [-1,1]){
     const [x,,z]=frame(a[0],a[1],r)(k,0,s*(w/2+.7))
     if(x> -740&&x<600&&z> -285&&z<1320&&rand()<.82)tree(x,z,1.8+rand()*1.22)
   }
 }
 for(let i=0;i<92;i++){
   const x=11+rand()*56,z=-46-rand()*54
   if(!contains([x,z],ways[62072388].p))tree(x,z,.75+rand()*1.42)
 }
 for(let i=0;i<145;i++){
   const x=14+rand()*50,z=-102+rand()*52
   if(!contains([x,z],ways[62072388].p)||Math.abs(x-38)<13&&Math.abs(z+74)<7)continue
   g.fillStyle=i%3?'#93ae6c':'#647f4e'
   g.beginPath();g.arc(x,z,.24+rand()*.42,0,Math.PI*2);g.fill()
 }
 // 园墙沿园界走，南门处留出开口。
 segment(garden,(a,b)=>{
   if(a[1]>-116&&a[1]<-94&&a[0]<55)return
   beam([a[0],1.23,a[1]],[b[0],1.23,b[1]],.41,2.46,'#f9f0d9')
   beam([a[0],2.5,a[1]],[b[0],2.5,b[1]],.66,.24,'#53534a')
 })
 for(let i=0;i<680;i++){
   const x=-350+rand()*385,z=290+rand()*190
   if(inEstate(x,z)&&Math.hypot(x+270,z-361)>15&&Math.hypot(x+205,z-375)>12)tree(x,z,1.65+rand()*1.56)
 }
 for(let i=0;i<160;i++){
   const x=-425+rand()*156,z=784+rand()*170
   if(contains([x,z],wenmiao))tree(x,z,1.9+rand()*1.3)
 }
 const texture=new T.CanvasTexture(paper);texture.colorSpace=T.SRGBColorSpace;texture.anisotropy=8
 const plane=new T.Mesh(new T.PlaneGeometry(1440,1780),new T.MeshLambertMaterial({map:texture}))
 plane.position.set(-80,0,525);plane.rotation.x=-Math.PI/2;plane.receiveShadow=true;scene.add(plane)
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(positions,3));geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));geo.computeVertexNormals()
 const mass=new T.Mesh(geo,new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide}))
 mass.castShadow=mass.receiveShadow=true;scene.add(mass)
 function batch(geo,instances,cols){
   const m=new T.InstancedMesh(geo,new T.MeshLambertMaterial(),instances.length)
   instances.forEach((o,i)=>{m.setMatrixAt(i,o);m.setColorAt(i,new T.Color(cols[i]))})
   m.castShadow=m.receiveShadow=true;scene.add(m)
 }
 batch(new T.BoxGeometry(),boxes,shades);batch(new T.DodecahedronGeometry(),trees,leaves)
 const ready=new GLTFLoader().loadAsync('/models/heritage.glb').then(({scene:assets})=>{
   const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
   for(const [name,x,z,r] of [['OldStreet',-241,172,-1.164],['Temple',107,65,.185],['TeaHouse',40,-73,.15]] as const){
     const mesh=assets.getObjectByName(name) as T.Mesh
     mesh.material=mat;mesh.position.set(x,0,z);mesh.rotation.y=r
     mesh.castShadow=mesh.receiveShadow=true;scene.add(mesh)
     const label=landmarkLabel(mesh)
     if(name==='Temple')label('上海城隍庙',0,5.09,4.61,6.81,1.27,0,'#181d20','#ffdb81')
     if(name==='TeaHouse')label('湖心亭',0,8.04,4.3,3.51,1.11)
     if(name==='OldStreet')label('上海老街',0,5.78,.49,4.24,1.19,0,'#171b1b','#ffda83')
   }
 })
 // 独立的平面版：轮廓、园林水体、步道和桥，始终和三维坐标重合。
 const plan=new T.Scene(),sheet=document.createElement('canvas')
 sheet.width=sheet.height=4096
 const ctx=sheet.getContext('2d')!
 ctx.drawImage(paper,0,0);ctx.scale(4096/1440,4096/1780);ctx.translate(800,365)
 function ink(p:Point[],fill:string){
   ctx.beginPath();p.forEach(([x,z])=>ctx.lineTo(x,z));ctx.closePath()
   ctx.fillStyle=fill;ctx.fill();ctx.lineWidth=.36;ctx.strokeStyle='#897c66';ctx.stroke()
 }
 lots.forEach(b=>ink(b.p,estates.some(e=>e.name===b.name)?'#a9583b':b.name==='福佑路第一小学'?'#a96a4d':b.name==='沉香阁'?'#a65239':b.name==='里弄民居'?'#b38669':b.name==='里弄民居 · 补配示意'?'#e1d5bc':contains([b.x,b.z],garden)||contains([b.x,b.z],temple)||contains([b.x,b.z],wenmiao)?'#c08968':'#cebfa7'))
 for(const id of [228035340,553893879])ink(ways[id].p,'#ad5035')
 ctx.beginPath();bridge.p.forEach(([x,z])=>ctx.lineTo(x,z))
 ctx.strokeStyle='#994628';ctx.lineWidth=2;ctx.stroke()
 for(let i=0;i<trees.length;i+=3){
   const v=trees[i].elements
   ctx.beginPath();ctx.arc(v[12],v[14],1.34,0,Math.PI*2);ctx.fillStyle='#8e9a65a6';ctx.fill()
 }
 const inkTexture=new T.CanvasTexture(sheet);inkTexture.colorSpace=T.SRGBColorSpace;inkTexture.anisotropy=8
 const print=new T.Mesh(plane.geometry,new T.MeshBasicMaterial({map:inkTexture}))
 print.position.set(-80,0,525);print.rotation.x=-Math.PI/2;plan.add(print)
 return {lots,ready,plan}
}



