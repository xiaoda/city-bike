import data from './map.json'
export type Point=number[]
export type Way={ground?:Point[][],k:string,n:string,h:string,p:Point[]}
export const ways:Record<number,Way>=data
export const dist=(a:Point,b:Point)=>Math.hypot(a[0]-b[0],a[1]-b[1])
export function projection([x,z]:Point,[a,b]:Point,[c,d]:Point){
 const u=c-a,v=d-b
 const t=Math.max(0,Math.min(1,((x-a)*u+(z-b)*v)/(u*u+v*v||1)))
 return [a+t*u,b+t*v]
}
export function contains([x,z]:Point,p:Point[]){
 let hit=false
 for(let i=0,j=p.length-1;i<p.length;j=i++){
   const [a,b]=p[i],[c,d]=p[j]
   if((b>z)!==(d>z)&&x<(c-a)*(z-b)/(d-b)+a)hit=!hit
 }
 return hit
}
export const width=(w:Way)=>w.n==='河南南路'?16:w.n==='方浜中路'?10:w.n==='安仁街'?5:w.n==='福佑路'||w.n==='旧校场路'?10:w.h==='service'?3.1:w.h==='pedestrian'||w.h==='footway'?4:6
export function segment(p:Point[],fn:(a:Point,b:Point)=>void){
 for(let i=1;i<p.length;i++)if(dist(p[i-1],p[i])>.04)fn(p[i-1],p[i])
}
