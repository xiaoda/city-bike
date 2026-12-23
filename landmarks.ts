import * as T from 'three'

export function landmarkLabel(scene:T.Object3D){
 return function label(text,x,y,z,w,h,angle=0,bg='#212729',ink='#ffdc8d'){
   const cv=document.createElement('canvas')
   cv.width=768;cv.height=Math.round(768*h/w)
   const g=cv.getContext('2d')!
   g.fillStyle=bg;g.fillRect(0,0,768,cv.height)
   g.strokeStyle=g.fillStyle=ink;g.lineWidth=5;g.strokeRect(9,9,750,cv.height-18)
   g.textAlign='center';g.textBaseline='middle';g.font='bold '+Math.min(cv.height*.8,680/text.length)+'px KaiTi,serif'
   g.fillText(text,384,cv.height*.53)
   const map=new T.CanvasTexture(cv);map.colorSpace=T.SRGBColorSpace
   const m=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map}))
   m.position.set(x,y,z);m.rotation.y=angle;scene.add(m)
 }
}
