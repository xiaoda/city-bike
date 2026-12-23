import {contains,dist,type Way} from '../geo'

// 太阳都市花园一期用地：OSM 50323219。新地苑用三栋楼的外缘和沿街退界估计院界。
export const estates=[
 {name:'太阳都市花园',center:[-268,377],site:[[-349.52,310.44],[-278.99,483.36],[-174.73,444.7],[-179.9,433.56],[-247.3,288.05]],towers:[[1235754995,24],[1235754996,24],[1235754997,34],[1235754998,34]]},
 {name:'新地苑',center:[-34,410],site:[[-97,378],[24,367],[31,437],[-94,447]],towers:[[447126700,29],[447126696,21],[447126699,29]]}
]
export const inEstate=(x:number,z:number)=>estates.some(e=>contains([x,z],e.site))
export const towerIds=new Set(estates.flatMap(e=>e.towers.map(t=>t[0])))
type P=number[]
type Kit={
 ways:Record<string,Way>,box:(x:number,y:number,z:number,w:number,h:number,d:number,c:string,r?:number)=>void,
 frame:(x:number,z:number,r:number)=>(u:number,y:number,v:number)=>P,
 face:(a:P,b:P,c:P,d:P|null,color:string)=>void,
 lots:{p:P[],x:number,z:number,w:number,d:number,h:number,name:string}[]
}
// 共用地图几何批次。平面取自楼栋四角，楼高、立面分间、阳台与屋顶为风貌示意。
export function buildSkyline({ways,box,frame,face,lots}:Kit){
 for(const [group,e] of estates.entries())for(const [id,count] of e.towers){
   const sun=group===0,p=ways[id].p
   const [a,b,c]=p,x=(a[0]+c[0])/2,z=(a[1]+c[1])/2
   const r=Math.atan2(a[1]-b[1],b[0]-a[0]),f=frame(x,z,r)
   const w=dist(a,b),d=dist(b,c),floor=2.94,base=5.3,h=base+(count-1)*floor
   const wall=sun?'#e6c79d':'#dfdcd0',shade=sun?'#be855d':'#8b9999'
   const rim=sun?'#ffeecc':'#f7f5e9',glass=sun?['#526467','#405156','#718181']:['#41636b','#62858d','#55767c']
   lots.push({x,z,w,d,h,p,name:e.name})
   function part(u:number,y:number,v:number,width:number,height:number,depth:number,color:string){
     const [xx,,zz]=f(u,y,v);box(xx,y,zz,width,height,depth,color,r)
   }
   part(0,base/2,0,w,base,d,shade)
   part(0,(base+h)/2,0,w-2,h-base,d-2,wall)
   for(const side of [-1,1]){
     // 两组阶梯式凸窗，竖向分隔带贯通各层
     for(const k of [-1,1]){
       part(k*w*.295,(h+base)/2,side*(d/2-1),w*.24,h-base,2,shade)
       part(k*(w/2-1.5),h/2,side*(d/2-1.35),1.05,h,1.25,rim)
     }
     for(let j=0;j<9;j++)part((j-4)*w/9,2.4,side*(d/2+.04),w/9-.66,3.6,.15,glass[0])
     part(0,base,side*d/2,w+.4,.59,1.8,rim)
     const pane=(l:number,y:number,v:number,width:number,height:number,color:string)=>{
       const point=(u:number,t:number)=>f(u,t,side*v)
       face(point(l,y),point(l+width,y),point(l+width,y+height),point(l,y+height),color)
     }
     for(let i=0;i<count-1;i++){
       const y=base+i*floor
       for(let j=-5;j<=5;j++){
         const step=(w-4)/11,u=j*step
         const bay=Math.abs(j)>=3&&Math.abs(j)<=4
         const v=d/2+(bay?.035:-.965)
         pane(u-step*.39,y+.74,v,step*.78,1.72,glass[(i*7+j*j+id)%3])
         pane(u-.05,y+.74,v+.025,.1,1.72,rim)
       }
       // 中央阳台：暖色石材实栏 / 玻璃栏板
       const span=sun?w*.24:w*.33
       part(0,y+.2,side*(d/2-.16),span,.32,2.15,rim)
       pane(-span/2,y+.32,d/2+.94,span,.78,sun?wall:glass[1])
       part(0,y+1.13,side*(d/2+.95),span,.12,.12,rim)
       if(!sun||i%4===0)part(0,y+.17,side*(d/2-.4),w-1,.22,1.02,rim)
       for(let j=-2;j<=2;j++){
         const v=j*(d-4)/5
         const q=(t:number,s:number)=>f(side*(w/2-.96),y+s,v+t)
         face(q(-1,.77),q(1,.77),q(1,2.48),q(-1,2.48),glass[(j*j+i)%3])
       }
     }
     part(side*(w/2-1),(h+base)/2,0,1.4,h-base,2.7,shade)
   }
   part(0,h,0,w+.4,.7,d+.6,rim)
   part(0,h+.74,0,w-1,.85,d-1,shade)
   part(0,h+1.32,0,w-1.6,.48,d-1.6,rim)
   part(0,h+3,-2,w*.45,4.1,d*.51,wall)
   part(0,h+5.22,-2,w*.49,.52,d*.54,rim)
   if(sun){
     for(const s of [-1,1]){
       part(s*w*.31,h+2.38,0,5,3.2,d*.59,wall)
       part(s*w*.31,h+4.17,0,5.6,.5,d*.62,rim)
     }
     part(0,h+6.4,-2,10,2.1,8,shade)
     part(0,h+7.6,-2,11,.46,9,rim)
   }else{
     for(const s of [-1,1])part(s*5,h+6,-2,1,2,9,shade)
     part(0,h+7,-2,13,.54,9,rim)
   }
 }
 // 西侧庭院入口柱廊，朝河南南路
 const f=frame(-205,375,.434)
 for(const v of [-9,-6,6,9]){
   const [x,,z]=f(0,0,v)
   box(x,3.4,z,1.15,6.8,1.15,'#f6e4bf',.434)
   for(const y of [.45,6.6])box(x,y,z,1.75,.85,1.75,'#c39b71',.434)
 }
 box(-205,7.52,375,3.1,1.45,22,'#e4c59c',.434)
 box(-205,8.35,375,3.6,.36,23,'#fff0ce',.434)
}
