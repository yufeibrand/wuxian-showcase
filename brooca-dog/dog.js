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
 if('IntersectionObserver'in window){
   const steps=new IntersectionObserver(entries=>{if(entries[0].isIntersecting){$('.poem').classList.add('arrived');steps.disconnect()}},{threshold:.6})
   steps.observe($('.poem'))
 }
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
 if(innerWidth>=740&&!navigator.connection?.saveData){
   $('.face').dataset.hq='angle.webp';$('.knit').dataset.hq='wool.webp'
   load($('.face'));load($('.knit'))
 }
 const stories=[
 ['一圈醒目的红。','薄荷青衬出小狗的白毛，红围巾的一角从金色的 BROOCA 字标下探出来。'],
 ['它正看着你。','小狗微微仰起脸，视线沿着手臂向上。拿起包装的人，刚好和它对上眼。'],
 ['伸手，摸摸头。','一只手从袋口斜伸下来，指尖轻轻搭在额头上。主人只露出这一只手。']
 ]
 let current=0
 const words=$('.words'),pins=all('[data-spot]')
 function choose(index){
   current=(index+3)%3
   pins.forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.spot)===current)))
   $('.count').textContent='0'+(current+1)+'　/　03'
   $('.words h2').textContent=stories[current][0]
   $('.words p').textContent=stories[current][1]
   words.classList.remove('changed');void words.offsetWidth;words.classList.add('changed')
 }
 pins.forEach(b=>{b.onclick=()=>choose(+b.dataset.spot);b.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return
   e.preventDefault();choose(current+(e.key==='ArrowRight'?1:-1))
   b.parentNode.querySelector('[data-spot="'+current+'"]').focus({preventScroll:true})
 }})
 let touch
 const portrait=$('.portrait')
 portrait.addEventListener('touchstart',e=>{touch=e.touches.length===1?e.touches[0]:null},{passive:true})
 portrait.addEventListener('touchend',e=>{
   if(!touch)return
   const dx=e.changedTouches[0].clientX-touch.clientX,dy=e.changedTouches[0].clientY-touch.clientY
   if(Math.abs(dx)>Math.max(34,1.5*Math.abs(dy)))choose(current+(dx<0?1:-1))
   touch=null
 },{passive:true})
 portrait.addEventListener('touchcancel',()=>touch=null,{passive:true})
 const macro=$('.macro')
 macro.onclick=()=>{
   const zoom=$('.meal').classList.toggle('near')
   macro.setAttribute('aria-pressed',String(zoom))
   macro.querySelector('span').textContent=zoom?'看全景':'看颗粒'
   macro.querySelector('use').setAttribute('href',zoom?'#less':'#glass')
 }
 const dialog=$('dialog'),sheet=$('.sheet'),paper=$('.paper')
 let enlarged=false
 function fit(){
  paper.style.setProperty('--mh',paper.clientHeight+'px')
 }
 function scale(on,event){
   const old=sheet.getBoundingClientRect()
   const x=event&&event.detail?(event.clientX-old.left)/old.width:.5
   const y=event&&event.detail?(event.clientY-old.top)/old.height:.43
   enlarged=on;sheet.setAttribute('aria-pressed',String(on))
   $('.scale').textContent=on?'完整包装':'放大细节'
   const pos=sheet.getBoundingClientRect()
   paper.scrollLeft=on?x*pos.width-paper.clientWidth/2:0
   paper.scrollTop=on?y*pos.height-paper.clientHeight/2:0
 }
 function selectView(view){
   const pic=$('.sheet .'+view)
   for(const i of all('.sheet img'))i.hidden=i!==pic
   for(const b of all('[data-view]'))b.setAttribute('aria-pressed',String(view===b.dataset.view))
   if(!pic.dataset.hq){
     if(view==='angle')pic.src=$('.face').src
     pic.dataset.hq=view+'.webp'
     load(pic)
   }
   fit();scale(false)
 }
 for(const b of all('[data-view]'))b.onclick=()=>selectView(b.dataset.view)
 for(const a of all('[data-zoom]'))a.onclick=e=>{
   if(!dialog.showModal||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey||e.button!==0)return
   e.preventDefault();html.classList.add('lock')
   dialog.showModal();dialog.append(hint);selectView(a.dataset.zoom)
 }
 $('.close').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{html.classList.remove('lock');document.body.append(hint)})
 sheet.onclick=e=>scale(!enlarged,e)
 $('.scale').onclick=()=>scale(!enlarged)
 window.addEventListener('resize',()=>{if(dialog.open)fit()})
})()
