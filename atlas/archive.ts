import {archives,photos,places} from './places'
const source=(url:string,caption='资料出处')=>`<a class="ref" href="${url}" target="_blank" rel="noopener noreferrer">${caption} ↗</a>`
const viewer=document.createElement('dialog')
viewer.id='viewer'
viewer.setAttribute('aria-label','查看馆藏影像')
document.body.append(viewer)

export function showArchive(index:number,drawer:HTMLElement,open:(s:string)=>void){
 const [name,x,z,type,description,url]=places[index]
 const {where,items,images,context}=archives[name]
 const pos=name==="南市区少年宫"?"约略位置":((31.228-z/110870).toFixed(5)+'° N　'+(121.487+x/95270).toFixed(5)+'° E')
 const latest=items[items.length-1]
 function photo(id:number,cover=false){
   const p=photos[id]
   return `<figure>
   <button class="photo" data-id="${id}" aria-label="放大查看：${p.title}">
     <img src="/archives/${id}.jpg" alt="${p.title}" loading="${cover?'eager':'lazy'}">
     <span>${p.year}　${context?'相关影像':id===5?'县志图绘':'馆藏影像'}</span>
     <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2"><path d="M14 4h6v6M10 20H4v-6M20 4l-7 7M4 20l7-7"/></svg>
   </button>
   <figcaption>${p.title} ${source(p.url,'原档')}<div>${p.credit}</div></figcaption>
   </figure>`
 }
 open(`<div class="archive-head"><small>老城厢　/　${type}</small>
 <h2>${name}</h2>
 <button id="star" aria-label="收藏地点"></button>
 <div class="where">${where}</div>
 <div class="tabs" role="tablist" aria-label="地点档案">
 ${['地点概览','历史沿革','老照片'].slice(0,images.length?3:2).map((t,i)=>`<button role="tab" id="tab${i}" aria-controls="records">${t}</button>`).join('')}
 </div></div>
 <div id="records" role="tabpanel"></div>`)
 drawer.classList.add('archive')
 const records=drawer.querySelector<HTMLElement>('#records')!
 const tabs=Array.from(drawer.querySelectorAll<HTMLButtonElement>('[role=tab]'))
 const contextNote=context?`<div class="context">${context}</div>`:''
 function tab(n:number){
   tabs.forEach((b,i)=>{b.setAttribute('aria-selected',String(i===n));b.tabIndex=i===n?0:-1})
   records.setAttribute('aria-labelledby',tabs[n].id)
   if(n===0)records.innerHTML=`
   ${images.length?photo(images[0],true):''}${contextNote}
   <p>${description}</p>
   <button class="record-jump"><span>${items[0][0]} — ${latest[0]}</span>查看 ${items.length} 条沿革 ›</button>
   <div class="coords">地图标注点　${pos}</div>
   ${source(url||items[0][3],'延伸阅读')}`
   if(n===1)records.innerHTML='<ol class="history">'+items.map(([date,title,desc,ref,pic],j)=>`
     <li><details ${j===0?'open':''}><summary><time>${date}</time><strong>${title}</strong></summary>
     <p>${desc}</p>${pic!==undefined?photo(pic):source(ref)}</details></li>`).join('')+'</ol>'
   if(n===2)records.innerHTML=contextNote+images.map(id=>photo(id)).join('')+'<div class="coords">影像来源：维基共享资源 · 公有领域<br>年份依原档著录，可能为出版年或约数。</div>'
   records.scrollTop=0
 }
 tabs.forEach((b,i)=>{
   b.onclick=()=>tab(i)
   b.onkeydown=e=>{
     if(!['ArrowRight','ArrowLeft'].includes(e.key))return
     e.preventDefault()
     const next=(i+(e.key==='ArrowRight'?1:tabs.length-1))%tabs.length
     tab(next);tabs[next].focus()
   }
 })
 function preview(i:number){
   const id=images[i],p=photos[id]
   viewer.innerHTML=`<button class="dismiss" aria-label="关闭大图">×</button>
   <img alt="${p.title}" src="${p.src}">
   <div class="viewer-controls">
   <button class="prev" aria-label="上一张" ${images.length<2?'hidden':''}>‹</button>
   <div><strong>${p.year} · ${p.title}</strong>　${i+1} / ${images.length}<br>${p.credit}　${source(p.url,'原档')}
   ${context?'<br>'+context:''}</div>
   <button class="next" aria-label="下一张" ${images.length<2?'hidden':''}>›</button></div>`
   const move=(step:number)=>preview((i+step+images.length)%images.length)
   viewer.onclick=e=>{
     const target=e.target as HTMLElement
     if(target===viewer||target.closest('.dismiss'))viewer.close()
     if(target.closest('.prev'))move(-1)
     if(target.closest('.next'))move(1)
   }
   viewer.onkeydown=e=>{
     if(e.key==='ArrowRight')move(1)
     if(e.key==='ArrowLeft')move(-1)
   }
   if(!viewer.open)viewer.showModal()
 }
 records.onclick=e=>{
   const b=(e.target as HTMLElement).closest('button')
   if(b?.classList.contains('record-jump')){tab(1);tabs[1].focus()}
   if(b?.dataset.id)preview(images.indexOf(Number(b.dataset.id)))
 }
 tab(0)
}
