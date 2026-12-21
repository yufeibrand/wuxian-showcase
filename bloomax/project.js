;(()=>{
 'use strict'
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
 const media=matchMedia('(prefers-reduced-motion:reduce)'), motion=$('.motion'), html=document.documentElement
 let playing=true
 try{playing=sessionStorage.getItem('wx-motion')!=='off'}catch{}
 function sync(){
  const on=!media.matches&&playing
  html.classList.toggle('play',on)
  motion.hidden=false;motion.disabled=media.matches
  motion.setAttribute('aria-pressed',String(on))
  motion.querySelector('span').textContent=on?'动效开':'动效关'
 }
 motion.onclick=()=>{playing=!playing;sync();try{sessionStorage.setItem('wx-motion',playing?'on':'off')}catch{}}
 sync()
 if(media.addEventListener)media.addEventListener('change',sync);else media.addListener(sync)
 // Always retain the first visible source, even when a sharper image fails to arrive.
 const failed=new Set(),busy=new WeakMap(),hint=$('.notice')
 function flag(i){failed.add(i);hint.hidden=false}
 function load(i,file=i.dataset.hq){
   if(!file||busy.has(i))return
   let n=0
   const id={};busy.set(i,id)
   const timer=setTimeout(()=>{if(busy.get(i)===id)flag(i)},7000)
   function attempt(){
     if(busy.get(i)!==id)return
     const im=new Image()
     im.decoding='async'
     im.onload=()=>{
       if(busy.get(i)!==id)return
       clearTimeout(timer);i.src=im.src;busy.delete(i);failed.delete(i)
       if(!failed.size)hint.hidden=true
     }
     im.onerror=()=>{
       if(busy.get(i)!==id)return
       if(n<2&&navigator.onLine!==false){setTimeout(attempt,450*++n);return}
       clearTimeout(timer);busy.delete(i);flag(i)
     }
     im.src=n?file+'?retry='+n:file
   }
   attempt()
 }
 function retry(){hint.hidden=true;for(const i of [...failed]){busy.delete(i);failed.delete(i);load(i)}}
 hint.querySelector('button').onclick=retry
 window.addEventListener('online',retry)
 const near='IntersectionObserver' in window?new IntersectionObserver(entries=>{
   for(const entry of entries)if(entry.isIntersecting){near.unobserve(entry.target);load(entry.target)}
 },{rootMargin:'180px 0px'}):null
 all('img[data-hq]').forEach(i=>near?near.observe(i):load(i))
 const sign=$('.sign'),toggle=$('.toggle')
 sign.classList.add('detail')
 toggle.hidden=false
 toggle.onclick=()=>{
   const detail=sign.classList.toggle('detail')
   sign.classList.remove('arrive')
   toggle.setAttribute('aria-pressed',String(!detail))
   toggle.querySelector('span').textContent=detail?'看完整字标':'看双 M 细节'
 }
 if('IntersectionObserver'in window){
   const arrive=new IntersectionObserver(entries=>{
     if(entries[0].isIntersecting){sign.classList.add('arrive');arrive.disconnect()}
   },{threshold:.25})
   arrive.observe(sign)
 }
 const options=all('.variants button'),plates=all('.dial a'),dial=$('.dial')
 let active=0
 function show(n){
   active=(n+plates.length)%plates.length
   options.forEach((button,k)=>{
     const selected=k===active
     button.setAttribute('aria-pressed',String(selected))
     plates[k].classList.toggle('current',selected)
     plates[k].setAttribute('aria-hidden',String(!selected))
     plates[k].tabIndex=selected?0:-1
   })
 }
 show(0)
 dial.classList.add('ready')
 $('.variants').hidden=false
 options.forEach((button,k)=>{
   button.onclick=()=>show(k)
   button.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'||e.key==='ArrowUp'||e.key==='ArrowDown'){
       e.preventDefault()
       show(active+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))
       options[active].focus({preventScroll:true})
     }
   }
 })
 let start=null,changedAt=0
 dial.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 dial.addEventListener('touchend',e=>{
   if(!start)return
   const pt=e.changedTouches[0],x=pt.clientX-start.clientX,y=pt.clientY-start.clientY
   if(Math.abs(x)>36&&Math.abs(x)>1.45*Math.abs(y)){show(active+(x<0?1:-1));changedAt=Date.now()}
   start=null
 },{passive:true})
 const dialog=$('dialog'),view=$('.viewport'),photo=$('.viewport img'),photos=all('[data-image]'),zoom=$('.zoom')
 if(!dialog.showModal)return
 let index=0,last
 function detail(large,x=.5,y=.5){
   view.classList.toggle('big',large)
   zoom.textContent=large?'查看全图':'放大细节'
   view.scrollLeft=large?x*view.scrollWidth-view.clientWidth/2:0
   view.scrollTop=large?y*view.scrollHeight-view.clientHeight/2:0
 }
 function present(n){
   index=(n+photos.length)%photos.length
   const item=photos[index],img=item.querySelector('img')
   $('.bar span').textContent=item.dataset.image
   photo.alt=img.alt
   photo.width=img.getAttribute("width");photo.height=img.getAttribute("height")
   photo.src=img.src
   if(!img.currentSrc.includes(img.dataset.hq)){
     const sharp=new Image()
     sharp.onload=()=>{if(photos[index]===item&&dialog.open)photo.src=sharp.src}
     sharp.src=item.href
   }
   detail(false)
 }
 photos.forEach((a,k)=>a.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(Date.now()-changedAt<350)return
   last=a
   html.classList.add('inspect')
   dialog.showModal()
   present(k)
 })
 zoom.onclick=()=>detail(!view.classList.contains('big'))
 photo.onclick=e=>{
   if(view.classList.contains('big'))return detail(false)
   const w=Math.min(view.clientWidth,view.clientHeight*photo.naturalWidth/photo.naturalHeight)
   const h=w*photo.naturalHeight/photo.naturalWidth
   detail(true,(e.offsetX-(view.clientWidth-w)/2)/w,(e.offsetY-(view.clientHeight-h)/2)/h)
 }
 $('.prev').onclick=()=>present(index-1)
 $('.next').onclick=()=>present(index+1)
 $('.close').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
   if(view.classList.contains('big'))return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();present(index+(e.key==='ArrowLeft'?-1:1))}
 }
 dialog.onclose=()=>{
   html.classList.remove('inspect')
   if(last)last.focus({preventScroll:true})
 }
})()
