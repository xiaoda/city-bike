import wm from './wenmiao.json'
import wmUrl from './wenmiao.json?url'
import {estates} from './skyline'
import * as T from 'three'
import {OrbitControls} from 'three/addons/controls/OrbitControls.js'
import {makeAtlas} from './model'
import {places} from './places'
import {showArchive} from './archive'
import {ways,contains,projection} from '../geo'
import east from './east.json'
import eastUrl from './east.json?url'
import pathsUrl from './paths.json?url'
import mapUrl from '../map.json?url'

const $=(id:string)=>document.getElementById(id)!
const icons={
 search:'M16 16l5 5 M18 10.5a7.5 7.5 0 1 0-15 0 7.5 7.5 0 1 0 15 0',
 bookmark:'M6 4q0-1 1-1h10q1 0 1 1v17l-6-4-6 4Z',
 info:'M21.5 12a9.5 9.5 0 1 0-19 0 9.5 9.5 0 1 0 19 0 M12 11v5m0-9v.5',
 plus:'M5 12h14M12 5v14',minus:'M5 12h14',up:'M7 14l5-5 5 5',
 layers:'M2 8l10-5 10 5-10 5Z M2 12l10 5 10-5 M2 16l10 5 10-5',
 target:'M20 12a8 8 0 1 0-16 0 8 8 0 1 0 16 0 M12 1v5m0 12v5M1 12h5m12 0h5 M13 12a1 1 0 1 0-2 0 1 1 0 1 0 2 0',
 close:'M6 6l12 12M18 6L6 18'
}
function icon(k:string){return `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${icons[k]}"/></svg>`}
document.querySelectorAll<HTMLElement>('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon!))
const scene=new T.Scene(),cam=new T.OrthographicCamera(-1,1,1,-1,.1,2300)
const render=new T.WebGLRenderer({antialias:true,alpha:false,preserveDrawingBuffer:true})
render.setPixelRatio(Math.min(2,devicePixelRatio))
render.setClearColor(0xeae1ce)
render.shadowMap.enabled=true;render.shadowMap.type=T.PCFSoftShadowMap;render.shadowMap.autoUpdate=false
const canvas=render.domElement;$('stage').append(canvas)
const sun=new T.DirectionalLight(0xfff1d6,2.16)
sun.target.position.set(-55,0,500);scene.add(sun.target);sun.position.set(-790,1120,-78);sun.castShadow=true;sun.shadow.mapSize.set(4096,4096)
Object.assign(sun.shadow.camera,{left:-1160,right:1160,top:1160,bottom:-1160,near:.5,far:2650})
sun.shadow.normalBias=.095;sun.shadow.bias=-.00013
scene.add(sun,new T.HemisphereLight(0xfffaf0,0xe6dbdc,1.83))
const {lots,ready,plan}=makeAtlas(scene)
const controls=new OrbitControls(cam,canvas)
controls.mouseButtons.LEFT=T.MOUSE.PAN;controls.mouseButtons.RIGHT=T.MOUSE.ROTATE
controls.touches.ONE=T.TOUCH.PAN;controls.touches.TWO=T.TOUCH.DOLLY_ROTATE
controls.screenSpacePanning=false;controls.enableDamping=true;controls.dampingFactor=.2
controls.minZoom=.25;controls.maxZoom=9;controls.minPolarAngle=.001;controls.maxPolarAngle=1.24

const origin=new T.Vector3(46,0,-52)
const fixed=(v,min,max)=>Math.max(min,Math.min(v,max))
let dirty=true,selected=-1,timer=0
function note(s:string){
 clearTimeout(timer);$('status').hidden=false;$('status').textContent=s
 timer=window.setTimeout(()=>$('status').hidden=true,3150)
}
function size(){
 const h=innerWidth<640?255:Math.min(295,Math.max(216,innerHeight*.325)),w=h*innerWidth/innerHeight
 cam.left=-w/2;cam.right=w/2;cam.top=h/2;cam.bottom=-h/2;cam.updateProjectionMatrix()
 render.setSize(innerWidth,innerHeight);dirty=true
}
size();window.onresize=size
controls.target.copy(origin)
cam.position.copy(origin).add(new T.Vector3().setFromSphericalCoords(850,.82,-.19))
controls.update()
controls.addEventListener('change',()=>dirty=true)
let flight:any=null
controls.addEventListener('start',()=>flight=null)
function fly(target=controls.target.clone(),zoom=cam.zoom,theta=controls.getAzimuthalAngle(),phi=controls.getPolarAngle()){
 const a=controls.getAzimuthalAngle()
 flight={t:performance.now(),from:controls.target.clone(),target,z:cam.zoom,zoom:fixed(zoom,.25,9),a,theta:a+Math.atan2(Math.sin(theta-a),Math.cos(theta-a)),p:controls.getPolarAngle(),phi}
}
$('in').onclick=()=>fly(undefined,cam.zoom*1.45)
$('out').onclick=()=>fly(undefined,cam.zoom/1.45)
$('north').onclick=()=>fly(undefined,cam.zoom,0)
$('home').onclick=()=>{close();resetRoute();fly(origin.clone(),1,-.19,.82)}
$('flat').onclick=()=>fly(undefined,cam.zoom,0,controls.getPolarAngle()<.1?.82:.001)
$('styles').onclick=()=>$('looks').hidden=!$('looks').hidden
document.querySelectorAll<HTMLButtonElement>('[data-style]').forEach((b,i)=>b.onclick=()=>{
 document.body.dataset.theme=String(i);$('looks').hidden=true
 $('styles').querySelector('span')!.textContent=['沙盘','复古','彩绘'][i]
 fly(undefined,cam.zoom,undefined,i===1?.001:.82)
})
const drawer=$('drawer'),results=$('results'),query=$('query') as HTMLInputElement
const favorites=new Set<number>(JSON.parse(localStorage.getItem('nanshi-stars')||'[]').filter((i:number)=>Number.isInteger(i)&&places[i]))
function close(){
 drawer.hidden=results.hidden=$('looks').hidden=true;selected=-1;dirty=true
}
function open(html:string){
 close();drawer.classList.remove('archive');drawer.hidden=false;drawer.scrollTop=0
 drawer.innerHTML='<button class="close" aria-label="关闭">'+icon('close')+'</button>'+html
 drawer.querySelector('button')!.onclick=()=>{close()}
}
const wmIds=['上海市第十中学','敬业中学','上海文庙','南市区少年宫'].map(name=>places.findIndex(p=>p[0]===name))
const wmAliases=[['市十中学','永宁街25号'],['蓬莱路345号'],['文庙路215号'],['南市少年宫','文庙路273号']]
const oldSchools=[
 {id:places.findIndex(p=>p[0]==='福佑路第一小学'),hash:'fuyou-school',aliases:['福佑路一小','福佑一小','福佑路144号','永安路幼儿园']},
]
const isSchool=(i:number)=>oldSchools.some(s=>s.id===i)
function focus(i:number){
 const [,x,z]=places[i]
 showArchive(i,drawer,open)
 selected=i
 const star=()=>{$('star').innerHTML=icon('bookmark')+(favorites.has(i)?'已收藏 · 点击取消':'收藏地点');$('star').classList.toggle('active',favorites.has(i));document.getElementById('star')!.setAttribute('aria-pressed',String(favorites.has(i)))}
 $('star').onclick=()=>{favorites.has(i)?favorites.delete(i):favorites.add(i);localStorage.setItem('nanshi-stars',JSON.stringify([...favorites]));star()};star()
 const zoom=wmIds.includes(i)?Math.min(cam.right*1.4/155,cam.top*1.4/140):isSchool(i)?(innerWidth<=630?3.1:3.25):i===0||i===5?1.24:i>=10?1.53:i===4?4.25:i===3?3.3:2.52
 const planar=controls.getPolarAngle()<.08
 const a=planar?0:wmIds.includes(i)?.55:isSchool(i)?Math.PI-.13:i===4?-1.06:i===3?.48:i===1?.37:controls.getAzimuthalAngle(),shift=innerWidth>630?cam.right*390/innerWidth/zoom:0
 const target=new T.Vector3(x-shift*Math.cos(a),0,z+shift*Math.sin(a)-(isSchool(i)?11:0))
 if(innerWidth<=630)target.add(new T.Vector3(Math.sin(a),0,Math.cos(a)).multiplyScalar(cam.top*.72/zoom))
 fly(target,zoom,a,!planar&&isSchool(i)?.59:!planar&&[1,3,4].includes(i)?1.13:controls.getPolarAngle())
}
function list(el:HTMLElement,ids:number[]){
 ids.forEach(i=>{
  const b=document.createElement('button');b.className='entry'
  b.innerHTML=places[i][0]+'<small>'+places[i][3]+'</small>';b.onclick=()=>{query.value='';focus(i)}
  el.append(b)
 })
}
$('saved').onclick=()=>{
 open('<small>我的上海</small><h2>收藏地点</h2>'+(favorites.size?'':'<p>点开地图上的地名，就能收藏地点。收藏只保存在此浏览器中。</p>'))
 list(drawer,[...favorites])
}
$('info').onclick=()=>open(`<small>南市漫游　/　01</small><h2>上海老城厢</h2>
<p>拖动平移，滚轮缩放，按住右键旋转。点击地名查看档案，点建筑查看轮廓信息。按 / 搜索。</p>
<p>地图依据现代开放地图绘制。档案中的年份仅说明该地点的历史，不会改变地图。老照片与周边参照影像分别标注。未收录的街坊用示意体块补齐。太阳都市花园一期和新地苑按底图楼栋轮廓建模，层数参考<a href="https://www.huxing.com/xiaoqu-2de737bf367a11ee90eb00f1f30222b6-taiyangdoushihuayuan%28nanqu%29.html" target="_blank" rel="noopener">太阳都市花园资料</a>与<a href="https://www.huxing.com/xiaoqu-e75b3022367911ee90eb00f1f30222b6-xindiyuan.html" target="_blank" rel="noopener">新地苑资料</a>，楼高分配、庭院和外观为示意。沉香阁殿堂位置、王医马弄走向为推定。街坊平面图中，浅色民居为补配示意，深褐色为依据底图轮廓拆分的屋面。</p>
<p class="ref">© <a target="_blank" rel="noopener" href="https://www.openstreetmap.org/copyright">OpenStreetMap 贡献者</a> · ODbL · <a href="${mapUrl}" download="nanshi.json">下载底图</a> · <a href="${eastUrl}" download="east.json">东区</a> · <a href="${wmUrl}" download="wenmiao.json">文庙街区</a> · <a href="${pathsUrl}" download="paths.json">步道</a></p>`)
// 路口直接引用底图节点，二维、三维和搜索共用同一定位。
const streetMap={...ways,...east.extra,...wm.ways}
const node=(id:number,i:number)=>streetMap[id].p.at(i)!
const san=444342367,si=444342365,dan=40034444
const routes=[
 {id:'dan',hash:'danfeng',name:'丹凤路',center:node(dan,6),zoom:1.02,
  stops:[['福佑路',node(dan,-1)],['梧桐路',node(dan,6)],['方浜中路',node(dan,0)]]},
 {id:'san',hash:'sanpailou',name:'三牌楼路',center:node(san,2),zoom:.79,
  stops:[['方浜中路',node(san,-1)],['昼锦路',node(san,3)],['学院路',node(san,1)],['复兴东路',node(san,0)]]},
 {id:'si',hash:'sipailou',name:'四牌楼路',center:node(si,9),zoom:.79,
  stops:[['方浜中路',node(si,-1)],['县左街',node(si,13)],['学院路',node(si,3)],['复兴东路',node(si,0)]]},
 {id:'fu',hash:'fuxing',name:'复兴东路',center:node(39697507,-1),zoom:.66,
  stops:[['三牌楼路',node(san,0)],['光启路',node(39697507,-1)],['四牌楼路',node(si,0)],['东街',node(39697652,-1)]]},
 {id:'hou',hash:'houjia',name:'侯家路',center:[-181,-27],zoom:.91,
  stops:[['沉香阁',[-136,-140]],['王医马弄',node(116884321,4)],['紫华路',node(1223689724,1)],['方浜中路',node(39697113,-1)]]},
 {id:'core',hash:'nanshi',name:'南市中心',center:[-153,396],zoom:.78,
  stops:[['太阳都市花园',estates[0].center],['新地苑',estates[1].center],['河南南路口',[-150,469]]]},
 {id:'wen',hash:'wenmiao',name:'文庙街区',center:[-342,975],zoom:.8,
  stops:[['市十中学',[-260,1121]],['敬业中学',[-326,990]],['上海文庙',[-348,878]],['少年宫·约',[-449,969]]]}
] as const
function resetRoute(){
 $('stops').hidden=true
 routes.forEach(r=>$(r.id).setAttribute('aria-expanded','false'))
}
function visit(i:number,route=0){
 close();query.value='';query.blur()
 const r=routes[route]
 if(route===4&&i===1)note('王医马弄 · 弄口与走向为推定')
 resetRoute();$(r.id).setAttribute('aria-expanded','true')
 $('stops').replaceChildren()
 r.stops.forEach(([name],j)=>{
   const b=document.createElement('button')
   b.textContent=name;b.title=route===6?'文庙街区 · '+name:route===5?'南市中心 · '+name:route===4?'侯家路街区 · '+name:r.name+' × '+name;b.setAttribute('aria-pressed',String(j===i))
   b.onclick=()=>visit(j,route);$('stops').append(b)
 })
 $('stops').hidden=false
 const [x,z]=i<0?r.center:r.stops[i][1]
 const flat=controls.getPolarAngle()<.08
 if(route===6){
   if(i===3)note('文庙路 273 号 · 约略位置，院界待核实')
   const width=[135,186,190,175][i]??315
   const height=[106,155,198,150][i]??320
   const zoom=Math.min(cam.right*1.65/width,cam.top*1.32/height)
   fly(new T.Vector3(x,0,z),zoom,flat?0:i<0?-.18:.55,flat?.001:i<0?.62:i===0?.46:.75)
   return
 }
 if(route===5){
   const overview=i<0||i===2
   const width=overview?390:i===0?200:158
   const height=overview?228:i===0?205:159
   const zoom=Math.min(cam.right*1.78/width,cam.top*1.42/height)
   const angle=flat?0:i===0?.68:i===1?-.26:.16
   const offset=flat?0:overview?61:79
   fly(new T.Vector3(x-offset*Math.sin(angle),0,z-offset*Math.cos(angle)),zoom,angle,flat?.001:overview?.95:1.09)
   return
 }
 const zoom=route===4?([innerWidth<640?2.65:3.15,2.15,1.85,2.55][i]??r.zoom):i>=0?(route===3||i===3?2.45:3.5):r.zoom
 fly(new T.Vector3(x,0,z),zoom,flat?0:route===4?(i===0?.49:.15):route===3?-.04:.065,flat?.001:i<0?.89:.91)
}
routes.forEach((r,j)=>{
 const btn=$(r.id)
 btn.setAttribute('aria-controls','stops')
 btn.onclick=()=>btn.getAttribute('aria-expanded')==='true'?resetRoute():visit(-1,j)
})
const westRoads=[39697113,116884321,1223689724,39697252]
const wmRoads=[50322906,985862548,40040118,39751079,40040178,40109239,40138655,1273251150,50323225]
const nearby=[...wmRoads,39697541,39697507,39697464,116894326,39697662,39697652,495101838,116982875,39751017,116866374]
function goStreet(id:number){
 if(id===1085107737){visit(2,5);return}
 if(westRoads.includes(id)){
   visit([-1,1,2,0][westRoads.indexOf(id)],4)
   return
 }
 close();resetRoute();query.value='';query.blur()
 const line=streetMap[id].p
 if(wmRoads.includes(id)){
   const [x,z]=id===985862548?[-252,1152]:line[Math.floor(line.length/2)]
   fly(new T.Vector3(x,0,z),1.5);return
 }
 const [x,z]=line.reduce((best,q)=>Math.abs(q[1]-320)<Math.abs(best[1]-320)?q:best,line[Math.floor(line.length/2)])
 fly(new T.Vector3(x,0,Math.min(z,480)),1.5)
}
function find(){
 close();results.hidden=false;results.innerHTML=''
 const q=query.value.trim()
 const ids=places.map((p,i)=>p[0].includes(q)||p[3].includes(q)||wmAliases[wmIds.indexOf(i)]?.some(a=>a.includes(q))||oldSchools.some(s=>s.id===i&&s.aliases.some(alias=>alias.includes(q)))||q==='弄堂'&&i===5?i:-1).filter(i=>i>=0)
 if('丹凤路'.includes(q)||q==='福佑旧里'||q==='梧桐路'){
   const b=document.createElement('button');b.className='entry';b.innerHTML='丹凤路<small>福佑旧里 · 看街区</small>'
   b.onclick=()=>visit(q==='梧桐路'?1:-1);results.append(b)
 }
 if(q){
   list(results,ids.filter(isSchool))
   for(const {name,center} of east.campuses){
     if(!name.includes(q))continue
     const b=document.createElement('button');b.className='entry';b.textContent=name
     b.onclick=()=>{close();resetRoute();query.value='';query.blur();fly(new T.Vector3(center[0],0,center[1]),2)}
     results.append(b)
   }
   const entry=(name:string,fn:()=>void)=>{
     if(!name.includes(q))return
     const b=document.createElement('button');b.className='entry';b.textContent=name;b.onclick=fn;results.append(b)
   }
   estates.forEach((e,i)=>entry(e.name,()=>visit(i,5)))
   routes.forEach((r,j)=>{if(j)entry(r.name,()=>visit(-1,j))})
   westRoads.slice(1).forEach(id=>entry(streetMap[id].n,()=>goStreet(id)))
   nearby.forEach(id=>entry(streetMap[id].n,()=>goStreet(id)))
 }
 if(!ids.length&&!results.children.length)results.innerHTML='<p>暂未收录这个地点</p>'
 list(results,ids.filter(i=>!q||!isSchool(i)).slice(0,9))
}
query.oninput=query.onfocus=find
query.onkeydown=e=>{if(e.key==='Enter'){results.querySelector('button')?.click();query.blur()}}
window.onkeydown=e=>{
 if(document.querySelector('dialog[open]'))return
 if(e.key==='Escape'){close();query.blur();}
 if(e.key==='/'&&document.activeElement!==query){e.preventDefault();query.focus()}
}
const pins=places.map(([name],i)=>{
 const b=document.createElement('button')
 b.className='pin'+(isSchool(i)||wmIds.slice(0,2).includes(i)?' oldSchool':[0,1,3,wmIds[2]].includes(i)?' main':'');b.textContent=i===wmIds[3]?name+'·约':name;b.onclick=()=>{focus(i)}
 $('labels').append(b);return b
})
const roadLabels=places.map(([name],i)=>{
 const d=document.createElement('span');d.className='road';d.textContent=name
 if([10,12,13,14,15].includes(i))$('labels').append(d);return d
})
const project=(x,z,y=0)=>{
 const v=new T.Vector3(x,y,z).project(cam)
 return [(v.x+1)*innerWidth/2,(1-v.y)*innerHeight/2]
}
const eastLabels=[
 ['丹凤路',346,-86,10,45],['梧桐路',303,-51,50,-10],['福佑路',360,-192,50,-1],
 ['方浜中路',335,57,45,17],['马园街',281,-7,6,44],
 ['硝皮弄',197,-110,2,50],['人民路',501,-95,23,45],['康家弄',455,106,55,7]
] as const
const eastNames=eastLabels.map(([name],i)=>{
 const el=document.createElement(i===0?'button':'span')
 el.className=i===0?'pin danPin':'road localRoad';el.textContent=name
 if(i===0)el.onclick=()=>visit(controls.target.z< -130?0:controls.target.z>6?2:1)
 $('labels').append(el);return el
})
const southNames=[1085107737,1085107738,...westRoads,san,si,1235501858,1067953250,...nearby].map(id=>{
 const el=document.createElement('button'),way=streetMap[id]
 const route=id===50322906?6:id===1085107738?3:id===39697113?4:id===san?1:id===si?2:way.n==='复兴东路'?3:0
 el.textContent=way.n+(id===116884321?'·推定':'');el.className=route?'pin danPin':'road localRoad'
 el.onclick=()=>route?visit(-1,route):goStreet(id)
 $('labels').append(el)
 return {el,line:way.p,route}
})
const schools=east.campuses.filter(c=>c.name).map(c=>{
 const el=document.createElement('span');el.className='road schoolName';el.textContent=c.name
 $('labels').append(el);return {el,center:c.center}
})
const estatePins=estates.map((e,i)=>{
 const b=document.createElement('button');b.textContent=e.name;b.className='pin estatePin'
 b.onclick=()=>visit(i,5);$('labels').append(b);return b
})
function labels(){
 const used:number[][]=[]
 estates.forEach((e,i)=>{
   const b=estatePins[i],flat=controls.getPolarAngle()<.08
   const [u,roofY]=flat?project(e.center[0],e.center[1],0):i===0?project(-290,321,119):project(-34,409,105)
   const v=Math.max(roofY,roofY>55?120:roofY)
   b.hidden=u<56||u>innerWidth-56||v<89||v>innerHeight-100||used.some(([x,y])=>Math.abs(x-u)<130&&Math.abs(y-v)<38)
   if(!b.hidden){
     b.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-100%)'
     used.push([u,v,135])
   }
 })
 const order=[selected,...wmIds,...oldSchools.map(s=>s.id),0,1,3,8,5,2,4,9,6,7,11].filter(i=>i>=0)
 pins.forEach(b=>b.hidden=true)
 for(const i of new Set(order)){
   if(i!==selected&&[6,7,11].includes(i)&&cam.zoom<1.65)continue
   const b=pins[i],[,x,z]=places[i]
   const [u,v]=project(x,z,isSchool(i)?(controls.getPolarAngle()<.08?0:16):i===1?14:i===2?3:i===3?13:10)

   const w=places[i][0].length*19+26
   if(u<w/2||u>innerWidth-w/2||v<88||v>innerHeight-42||used.some(([a,c,s])=>Math.abs(a-u)<(w+s)/2+7&&Math.abs(c-v)<36))continue
   used.push([u,v,w]);b.hidden=false;b.classList.toggle('selected',i===selected)
   b.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-100%)'
 }
 for(const i of [10,12,13,14,15]){
   const [,x,z]=places[i],b=roadLabels[i]
   const [u,v]=project(x,z,3),[a,c]=i===10?project(25,89,3):i===14?project(80,-203,3):project(x+10,z+50,3)
   let angle=Math.atan2(c-v,a-u);if(Math.cos(angle)<0)angle+=Math.PI
   b.hidden=v<80||v>innerHeight-93||used.some(([a,c])=>Math.abs(a-u)<70&&Math.abs(c-v)<46)
   b.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%) rotate('+angle+'rad)'
 }
 eastLabels.forEach(([,x,z,dx,dz],i)=>{
   const el=eastNames[i]
   let anchor=[x,z],next=[x+dx,z+dz]
   if(cam.zoom>1.6&&i<=3){
     const line=[east.extra[40034444].p,ways[40034436].p,ways[702173484].p,ways[238219464].p][i]
     const target=[controls.target.x,controls.target.z]
     let best=Infinity
     for(let k=1;k<line.length;k++){
       const a=line[k-1],b=line[k],q=projection(target,a,b)
       const error=Math.hypot(q[0]-target[0],q[1]-target[1])
       if(error>=best)continue
       best=error
       const t=Math.min(.86,Math.max(.14,Math.hypot(q[0]-a[0],q[1]-a[1])/(Math.hypot(b[0]-a[0],b[1]-a[1])||1)))
       anchor=a.map((v,j)=>v+(b[j]-v)*t);next=b
     }
     if(i===0){const shift=cam.zoom>4?5:11;anchor[1]-=shift;anchor[0]-=shift*.21}
   }
   const [u,v]=project(anchor[0],anchor[1],0),[a,b]=project(next[0],next[1],0)
   const angle=Math.atan2(b-v,a-u)
   el.hidden=u<42||u>innerWidth-42||v<90||v>innerHeight-(innerWidth<=850?225:137)||used.some(([px,py])=>Math.abs(px-u)<83&&Math.abs(py-v)<35)
   if(el.hidden)return
   used.push([u,v,72])
   el.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%) rotate('+(i?angle+(Math.cos(angle)<0?Math.PI:0):0)+'rad)'
 })
 const seen=new Set<string>()
 for(const {el,line,route} of southNames){
   el.hidden=true
   if(seen.has(el.textContent!)||!route&&cam.zoom<.68&&el.textContent!=='河南南路')continue
   let best=Infinity,position:number[]=[]
   for(let j=1;j<line.length;j++){
     const a=line[j-1],b=line[j]
     const [ax,ay]=project(a[0],a[1],0),[bx,by]=project(b[0],b[1],0)
     for(const t of [.2,.5,.8]){
       const u=ax+(bx-ax)*t,v=ay+(by-ay)*t
       if(route===3&&Math.abs(a[0]+t*(b[0]-a[0])+150)<46)continue
       if(u<53||u>innerWidth-53||v<97||v>innerHeight-(innerWidth<=690?186:135))continue
       if(used.some(([x,y])=>Math.abs(x-u)<108&&Math.abs(y-v)<39))continue
       const score=Math.hypot(u-innerWidth*.5,v-innerHeight*(route===3?.62:.43))
       if(score<best){best=score;position=[u,v,Math.atan2(by-ay,bx-ax)]}
     }
   }
   if(!position.length)continue
   const [u,v,r]=position
   el.hidden=false;seen.add(el.textContent!);used.push([u,v,92])
   el.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%) rotate('+(route?0:r+(Math.cos(r)<0?Math.PI:0))+'rad)'
 }
 for(const {el,center} of schools){
   const [u,v]=project(center[0],center[1],0)
   el.hidden=cam.zoom<1.05||u<90||u>innerWidth-90||v<90||v>innerHeight-120||used.some(([x,y])=>Math.abs(x-u)<138&&Math.abs(y-v)<37)
   if(el.hidden)continue
   used.push([u,v,130]);el.style.transform='translate('+u+'px,'+v+'px) translate(-50%,-50%)'
 }
 const ppm=innerHeight*cam.zoom/(cam.top*2)
 const m=[1,2,5,10,20,50,100,200].filter(m=>m*ppm<100).pop()||1
 $('scale').textContent=m+' m';$('scale').style.width=m*ppm+'px'
 $('north').style.transform='rotate('+(-controls.getAzimuthalAngle())+'rad)'
 $('flat').textContent=controls.getPolarAngle()<.1?'3D':'2D'
}
let startX=0,startY=0
canvas.addEventListener('pointerdown',e=>{startX=e.clientX;startY=e.clientY;results.hidden=$('looks').hidden=true;query.blur()})
canvas.onclick=e=>{
 if(Math.hypot(e.clientX-startX,e.clientY-startY)>5)return
 if(!drawer.hidden){close();return}
 const ray=new T.Raycaster()
 ray.setFromCamera(new T.Vector2(e.clientX/innerWidth*2-1,1-e.clientY/innerHeight*2),cam)
 const hit=new T.Vector3(),plane=new T.Plane(new T.Vector3(0,1,0))
 ray.ray.intersectPlane(plane,hit)

 const near=places.findIndex(([,x,z],i)=>i!==0&&Math.hypot(hit.x-x,hit.z-z)<9)
 if(near!==-1){focus(near);return}
 if(controls.getPolarAngle()>.08){
   for(const lot of lots){
     const estate=estates.findIndex(e=>e.name===lot.name)
     if(estate<0)continue
     for(let y=lot.h;y>=0;y-=2){
       plane.constant=-y;ray.ray.intersectPlane(plane,hit)
       if(contains([hit.x,hit.z],lot.p)){visit(estate,5);return}
     }
   }
 }
 const lot=lots.find(l=>{plane.constant=controls.getPolarAngle()<.08?0:-l.h;ray.ray.intersectPlane(plane,hit);return contains([hit.x,hit.z],l.p)})
 if(lot){
   const estate=estates.findIndex(e=>e.name===lot.name)
   if(estate>=0){visit(estate,5);return}
   if(lot.name.startsWith('里弄民居')){
     fly(new T.Vector3(lot.x,0,lot.z),Math.max(cam.zoom,5))
     note(lot.name+' · 立面与楼高为示意');return
   }
   const named=places.findIndex(p=>p[0]===lot.name)
   if(named>=0){focus(named);return}
   open('<small>老城厢 · 建筑</small><h2>'+(lot.name||'街坊建筑')+'</h2><p>此处为建筑体量示意。楼高、立面与屋顶为艺术化表现，未逐栋考证。</p>')
   fly(new T.Vector3(lot.x,0,lot.z),Math.max(cam.zoom,2))
 }
}
function draw(){
 requestAnimationFrame(draw)
 if(flight){
   const f=flight,t=Math.min(1,(performance.now()-f.t)/740),k=t*t*(3-2*t)
   controls.target.lerpVectors(f.from,f.target,k)
   cam.position.setFromSphericalCoords(850,f.p+(f.phi-f.p)*k,f.a+(f.theta-f.a)*k).add(controls.target)
   cam.zoom=f.z+(f.zoom-f.z)*k;cam.updateProjectionMatrix()
   if(t===1)flight=null
   dirty=true
 }
 controls.update()
 if(!dirty)return
 const {x,z}=controls.target,dx=fixed(x,-675,547)-x,dz=fixed(z,-243,1270)-z
 controls.target.x+=dx;controls.target.z+=dz;cam.position.x+=dx;cam.position.z+=dz
 cam.updateMatrixWorld()
 render.render(controls.getPolarAngle()<.08?plan:scene,cam)
 labels();dirty=false
}
function openRoute(){
 const wmStop=['shizhong','jingye','shwenmiao','shaoniangong'].indexOf(location.hash.slice(1))
 if(wmStop>=0){visit(wmStop,6);return}
 const school=oldSchools.find(s=>s.hash===location.hash.slice(1))
 if(school){focus(school.id);return}
 if(location.hash==='#schools'){
   close();resetRoute()
   fly(new T.Vector3(152,0,-179),innerWidth<640?2.3:3.05,Math.PI-.13,.57)
   return
 }
 const estateStop=['taiyang','xindi'].indexOf(location.hash.slice(1))
 if(estateStop>=0){visit(estateStop,5);return}
 const westStop=['chenxiang','wangyima','zihua'].indexOf(location.hash.slice(1))
 if(westStop>=0){visit(westStop,4);return}
 const initial=routes.findIndex(r=>r.hash===location.hash.slice(1))
 if(initial>=0)visit(-1,initial)
}
window.addEventListener('hashchange',openRoute)
openRoute()
render.shadowMap.needsUpdate=true;draw()
ready.then(()=>{render.shadowMap.needsUpdate=true;dirty=true;$('status').hidden=true}).catch(()=>note('地标模型载入失败，请刷新页面'))
