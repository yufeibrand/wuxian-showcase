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
 function load(i,file=i.dataset.src){
   if(!file||busy.has(i)||i.dataset.ready)return
   let n=0
   const id={};busy.set(i,id)
   const timer=setTimeout(()=>{if(busy.get(i)===id)flag(i)},7000)
   function attempt(){
     if(busy.get(i)!==id)return
     const im=new Image()
     im.decoding='async'
     im.onload=()=>{
       if(busy.get(i)!==id)return
       clearTimeout(timer);i.setAttribute(i.tagName==="image"?"href":"src",im.src);i.dataset.ready="true";busy.delete(i);failed.delete(i)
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
 const flavors=['兔肉秋葵甘蓝味','鹌鹑山药枸杞味','乳鸽莲藕蓝莓味','南极虾姜黄甘蓝味']
 const tabs=all('.flavors button'),sets=all('.set'),section=$('#series'),tray=$('.tray')
 const opener=$('.open'),modes=all('.view button'),family=$('.all')
 let active=0,expanded=false,swipe=0
 function near(element,act,ahead=300){
   if(!('IntersectionObserver'in window)){act();return}
   const check=new IntersectionObserver(entries=>{
     if(entries.some(r=>r.isIntersecting)){check.disconnect();act()}
   },{rootMargin:ahead+'px 0px'})
   check.observe(element)
 }
 function upgrade(i){for(const key of ['bag','f','s','t'])load($('#'+key+i))}
 all('img[data-src]').forEach(img=>near(img,()=>load(img)))
 load($('#bag2'))
 near(tray,()=>{
   upgrade(active)
   for(let i=0;i<4;i++) load($('#bag'+i))
 },55)
 near($('.earstory'),()=>load($('#t3')))
 near($('.ears'),()=>$('.earstory').classList.add('arrive'),-30)
 function reveal(value){
   expanded=value
   tray.classList.toggle('unlidded',expanded)
   opener.setAttribute('aria-expanded',String(expanded))
   opener.querySelector('span').textContent=expanded?'还原纸盒':'沿线开盒'
 }
 function select(i){
   active=(i+4)%4
   tabs.forEach((b,k)=>{
     b.setAttribute('aria-pressed',String(active===k))
     sets[k].hidden=k!==active
   })
   section.dataset.active=active
   $('.showcase h2').textContent=flavors[active]
   tray.classList.remove('changed');void tray.offsetWidth;tray.classList.add('changed')
   upgrade(active)
 }
 tabs.forEach((button,i)=>{
   button.onclick=()=>select(i)
   button.onkeydown=e=>{
     if(e.key==='ArrowRight'||e.key==='ArrowLeft'){
       e.preventDefault();select(i+(e.key==='ArrowRight'?1:-1));tabs[active].focus({preventScroll:true})
     }
   }
 })
 let start=null
 tray.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
 tray.addEventListener('touchend',e=>{
   if(!start)return
   const pt=e.changedTouches[0],x=pt.clientX-start.clientX,y=pt.clientY-start.clientY
   if(Math.abs(x)>38&&Math.abs(x)>1.5*Math.abs(y)){select(active+(x<0?1:-1));swipe=Date.now()}
   start=null
 },{passive:true})
 opener.hidden=false
 opener.onclick=()=>reveal(!expanded)
 $('.view').hidden=false
 modes.forEach((btn,n)=>btn.onclick=()=>{
   modes.forEach((b,k)=>b.setAttribute('aria-pressed',String(k===n)))
   family.classList.toggle('boxes',!!n)
   family.classList.remove('switched');void family.offsetWidth;family.classList.add('switched')
   all('.all a').forEach((a,i)=>{
     a.dataset.image=n?'box':'bag'
     a.href=(n?'f':'p')+i+'.webp'
     load($('#'+(n?'f':'bag')+i))
   })
 })
 const dialog=$('dialog'),view=$('.viewport'),frame=$('.bigframe'),photo=$('.bigframe img'),zoom=$('.zoom'),kinds=all('.viewer-tabs button')
 if(!dialog.showModal)return
 let index=0,kind='',last,serial=0
 const ratio={back:130/158,box:130/158,bag:1748/2126,food:1}
 function detail(large,rx=.5,ry=.5){
   if(!kind)return
   const x=view.clientWidth,y=view.clientHeight,r=ratio[kind]
   const width=large?Math.max(kind==='food'?840:960,x*1.63):Math.min(x*.95,y*r*.97)
   frame.style.width=width+'px'
   frame.style.height=width/r+'px'
   view.classList.toggle('big',large)
   zoom.textContent=large?'查看全图':'放大细节'
   view.scrollLeft=large?rx*view.scrollWidth-x/2:0
   view.scrollTop=large?ry*view.scrollHeight-y/2:0
 }
 function show(what,i){
   const rev=++serial
   index=(i+4)%4
   kind=what
   dialog.classList.toggle('food',kind==='food')
   frame.dataset.kind=kind
   const name=kind==='food'?'湿粮质地特写':flavors[index]
   $('.bar span').textContent=name
   kinds.forEach(k=>k.setAttribute('aria-pressed',String(k.dataset.kind===kind)))
   const url=kind==='food'?'spoon.webp':({bag:'p',box:'f',back:'back'})[kind]+index+'.webp'
   photo.alt=name
   const src=kind==='food'?$('.still img').src:$('#'+(kind==='bag'?'bag':'f')+index).getAttribute('href')
   const note=$('.status')
   const wait=kind==='back'
   note.textContent='加载中…'
   note.hidden=!wait
   photo.style.visibility=wait?'hidden':'visible'
   photo.src=src
   detail(false)
   const full=new Image()
   full.onload=()=>{
      if(!dialog.open||rev!==serial)return
      photo.src=full.src
      note.hidden=true
      photo.style.visibility='visible'
   }
   full.onerror=()=>{
     if(!dialog.open||rev!==serial)return
     note.hidden=false;note.textContent='点此重试'
     note.onclick=()=>show(kind,index)
   }
   note.onclick=null
   full.src=url
 }
 all('[data-image]').forEach(el=>el.onclick=e=>{
   if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
   e.preventDefault()
   if(Date.now()-swipe<320)return
   last=el
   html.classList.add('inspect')
   dialog.showModal()
   show(el.dataset.image,+(el.dataset.i||0))
 })
 kinds.forEach(k=>k.onclick=()=>show(k.dataset.kind,index))
 zoom.onclick=()=>detail(!view.classList.contains('big'))
 frame.onclick=e=>{
   const bounds=frame.getBoundingClientRect()
   detail(!view.classList.contains('big'),(e.clientX-bounds.left)/bounds.width,(e.clientY-bounds.top)/bounds.height)
 }
 $('.prev').onclick=()=>show(kind,index-1)
 $('.next').onclick=()=>show(kind,index+1)
 $('.close').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
   if(kind==='food'||view.classList.contains('big'))return
   if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();show(kind,index+(e.key==='ArrowLeft'?-1:1))}
 }
 dialog.onclose=()=>{
   html.classList.remove('inspect');serial++
   if(last)last.focus({preventScroll:true})
 }
 window.addEventListener('resize',()=>{if(dialog.open)detail(false)})
})()
