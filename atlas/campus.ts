import {dist,segment,type Point,type Way} from '../geo'
import {landmarkLabel} from '../landmarks'
import type {Scene} from 'three'

type Kit={
 scene:Scene,ways:Record<string,Way>,g:CanvasRenderingContext2D,
 frame:(x:number,z:number,r:number)=>(u:number,y:number,v:number)=>Point,
 box:(x:number,y:number,z:number,w:number,h:number,d:number,col:string,r?:number)=>void,
 beam:(a:Point,b:Point,w:number,h:number,col:string)=>void,
 roof:(x:number,z:number,r:number,w:number,d:number,h:number,rich:boolean,traditional:boolean)=>void,
 lots:{x:number,z:number,w:number,d:number,h:number,p:Point[],name:string}[]
}
export const schoolBlocks=[505633400,505633401,1286965188,1286953455]
export function campus({scene,ways,g,frame,box,beam,roof,lots}:Kit){
 const label=landmarkLabel(scene)
 const red='#a9583e',stone='#f1dfb7',trim='#fff3d6',glass='#38595b'
 function local(x:number,z:number,r:number){
   const f=frame(x,z,r)
   return (u:number,y:number,v:number,w:number,h:number,d:number,color:string)=>{
     const [a,,b]=f(u,y,v);box(a,y,b,w,h,d,color,r)
   }
 }
 // 楼栋长边及方位取轮廓，不把楼栋标签中的住宅用途当作校史。
 for(const id of schoolBlocks){
   const p=ways[id].p,[a,b,c]=p
   const x=(a[0]+c[0])/2,z=(a[1]+c[1])/2
   let r=Math.atan2(a[1]-b[1],b[0]-a[0])
   if(Math.cos(r)<0)r+=Math.PI
   const part=local(x,z,r),w=dist(a,b),d=dist(b,c)
   const ten=id===505633400||id===505633401
   const levels=ten?5:id===1286965188?4:3,h=levels*3.45
   lots.push({x,z,p,w,d,h,name:ten?'上海市第十中学':'敬业中学'})
   part(0,h/2,0,w,h,d,ten?stone:'#c37853')
   part(0,.5,0,w+.3,1,d+.25,'#918576')
   part(0,h,0,w+.6,.48,d+.6,trim)
   part(0,h+.32,0,w-.3,.21,d-.4,'#908d83')
   for(const s of [-1,1]){
     part(0,h+.62,s*d/2,w,.9,.22,stone)
     part(s*w/2,h+.62,0,.22,.9,d,stone)
     const n=Math.floor(w/3.25)
     for(let j=0;j<n;j++){
       const u=((j+.5)/n-.5)*w
       for(let k=0;k<levels;k++){
         const y=1.9+k*3.45
         part(u,y,s*d/2,w/n-.69,2.01,.17,glass)
         part(u,y+.44,s*(d/2+.12),w/n-.6,.085,.11,trim)
         for(const t of [-1,1])part(u+t*.46,y,s*(d/2+.12),.09,2.04,.12,trim)
       }
     }
     for(let k=1;k<=levels;k++)part(0,k*3.45-.36,s*(d/2+.05),w,.34,.47,ten?red:trim)
     for(const t of [-1,1])part(t*(w/2-.5),h/2,s*(d/2+.16),.92,h,.55,ten?red:trim)
     part(s*w/2,h/2,0,.26,h,4,ten?red:stone)
   }
   part(0,h/2,d/2+.24,5.4,h,.89,ten?red:stone)
   part(0,h*.55,d/2+.74,3.82,h*.77,.18,glass)
   for(let k=1;k<levels;k++)part(0,k*3.45,d/2+.88,4,.17,.22,trim)
   part(0,3.19,d/2+1.6,7.7,.34,3.4,trim)
   part(0,1.46,d/2+.86,4.4,2.91,.35,'#273f3f')
   part(0,h+1.25,2,7.2,2.35,6,stone)
   part(0,h+2.5,2,7.7,.25,6.4,trim)
   if(!ten)roof(x,z,r,w+.5,d+.3,h+1,false,false)
 }
 function court(x:number,z:number,r:number,w:number,d:number){
   g.save();g.translate(x,z);g.rotate(-r)
   g.fillStyle='#ac6146';g.fillRect(-w/2,-d/2,w,d)
   g.fillStyle='#568a78';g.fillRect(1-w/2,1-d/2,w-2,d-2)
   g.strokeStyle='#ffefcb';g.lineWidth=.19
   g.strokeRect(1-w/2,1-d/2,w-2,d-2)
   g.beginPath();g.moveTo(1-w/2,0);g.lineTo(w/2-1,0);g.stroke()
   g.beginPath();g.arc(0,0,1.81,0,Math.PI*2);g.stroke()
   const part=local(x,z,r)
   for(const s of [-1,1]){
     const v=s*(d/2-1)
     g.strokeRect(-2,v,4,-s*4.1)
     g.beginPath();g.arc(0,v-s*4.1,1.7,0,Math.PI*2);g.stroke()
     part(0,1.6,v,.16,3.2,.16,'#285742')
     part(0,3.4,v-s*.5,1.9,1.15,.15,trim)
     part(0,2.95,v-s*.86,.62,.09,.63,red)
   }
   g.restore()
 }
 for(const id of [1287054213,1287054214,1287054215,1287054216]){
   const [a,b,c]=ways[id].p
   court((a[0]+c[0])/2,(a[1]+c[1])/2,Math.atan2(a[1]-b[1],b[0]-a[0]),dist(a,b)-.3,dist(b,c))
 }
 // 市十中学北部留出的空地，球场为示意，校门面向永宁街。
 const f=frame(-260,1120,.555)
 const [cx,,cz]=f(-1,0,-21)
 court(cx,cz,.555+Math.PI/2,14,27)
 const [gx,,gz]=f(14,0,26.3)
 const gate=local(gx,gz,.555)
 for(const s of [-1,1]){
   gate(4.8*s,2.05,0,1.03,4.1,1.15,red)
   gate(4.8*s,4.15,0,1.24,.23,1.34,trim)
   gate(4*s,.82,-1.75,.11,1.64,3.4,'#43554e')
 }
 gate(0,4.33,0,11.4,1.1,1.28,stone)
 gate(0,4.98,0,12,.22,1.69,red)
 const [sx,,sz]=frame(gx,gz,.555)(0,0,.67)
 label('上海市第十中学',sx,4.34,sz,9.15,1.05,.555,'#f5dfb1','#882e23')
 const [px,,pz]=f(-8,0,20)
 box(px,5,pz,.16,10,.16,'#c7bc9f')
 box(px+1.35,9,pz,2.7,1.7,.05,'#c13c2c')
 for(const id of [1201483593,407439217,494565149]){
   segment(ways[id].p,(a,b)=>{
     const temple=id===494565149
     const gate=id===1201483593&&a[1]>1125&&b[1]>1125&&dist(a,b)>65
     const sections=gate?[[0,.105],[.232,1]]:temple&&a[1]>946&&b[1]>946||id===407439217&&a[1]<960&&b[1]<960?[[0,.37],[.63,1]]:[[0,1]]
     const pt=(t:number,y:number)=>[a[0]+(b[0]-a[0])*t,y,a[1]+(b[1]-a[1])*t]
     const h=temple?2.65:1.5
     for(const [l,u] of sections){
       beam(pt(l,h/2),pt(u,h/2),.37,h,temple?'#e4ceae':stone)
       beam(pt(l,h),pt(u,h),.52,.18,temple?'#454b47':red)
     }
   })
 }
 // 文庙路临街石坊，以实测步道为轴。
 const arch=local(-334,946,.435)
 for(const u of [-7,-3,3,7]){
   arch(u,3.22,0,.61,6.44,.68,'#dfceb1')
   arch(u,.74,0,1.24,1.48,1.42,'#aca48e')
 }
 for(const u of [-5,0,5]){
   const h=u?5.74:7.33
   arch(u,h-.84,0,u?4.4:6.67,1.75,.69,'#b49565')
   const [xx,,zz]=frame(-334,946,.435)(u,0,0)
   roof(xx,zz,.435,u?4.68:7.1,2.5,h,true,true)
 }
 label('文庙',-333.82,6.6,946.38,3.1,1.22,.435)
}
