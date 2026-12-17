(()=>{
 'use strict'
 const $=(s,el=document)=>el.querySelector(s),all=s=>[...document.querySelectorAll(s)]

 if(document.body.classList.contains('library')){
   const buttons=all('.views button')
   for(const el of buttons)el.addEventListener('click',()=>{
     document.body.classList.toggle('turned',el.dataset.side==='1')
     for(const item of buttons)item.setAttribute('aria-pressed',String(item===el))
   })
   return
 }
 const media=matchMedia('(prefers-reduced-motion: reduce)'),motion=$('.motion'),cover=$('.cover'),tastes=$('.tastes'),dialog=$('dialog')
 const heroes=all('.hero'),plates=all('.plate'),options=all('.option'),n=heroes.length
 let home=0,selected=plates.findIndex(el=>!el.hidden),zoom=0,enabled=true
 try{enabled=sessionStorage.getItem('wx-motion')!=='off'}catch{}
 function setMotion(){
   const on=enabled&&!media.matches
   motion.disabled=media.matches
   motion.setAttribute('aria-pressed',String(on))
   $('span',motion).textContent=on?'动效开':'动效关'
   document.body.classList.toggle('running',on)
 }
 setMotion()
 if(media.addEventListener)media.addEventListener('change',setMotion);else media.addListener(setMotion)
 motion.onclick=()=>{enabled=!enabled;try{sessionStorage.setItem('wx-motion',enabled?'on':'off')}catch{}setMotion()}
 const cycle=i=>(i+n)%n

 function loadImg(im){
    im.loading='eager'
    if(im.dataset.src){im.src=im.dataset.src;delete im.dataset.src}
    return im
 }
 function warm(el){el.querySelectorAll('img').forEach(loadImg);return $('img',el)}
 function whenNear(el,fn){
   if(!('IntersectionObserver' in window)){fn();return}
   const observer=new IntersectionObserver(entries=>{
      if(entries.some(e=>e.isIntersecting)){observer.disconnect();fn()}
   },{rootMargin:'260px 0px'})
   observer.observe(el)
 }
 function select(i){
   const wasFocused=plates[selected].contains(document.activeElement)
   selected=cycle(i)
   const current=plates[selected]
   warm(current)
   plates.forEach((el,m)=>el.hidden=m!==selected)
   $('.taste-top em').textContent=current.dataset.en
   $('.taste-top span').textContent='0'+(selected+1)+' ／ 09'
   tastes.style.setProperty('--shade',current.style.getPropertyValue('--ink'))
   if(wasFocused)$('.large',current).focus({preventScroll:true})
 }
 function openCover(i){
   home=cycle(i)
   warm(heroes[home])
   heroes.forEach((el,j)=>{el.hidden=home!==j;options[j].setAttribute('aria-pressed',String(home===j))})
   select(home)
 }

 const cards=all('.packCard'),gallery=$('.collection'),photo=$('.lightPhoto'),pane=$('.photoPane'),swap=$('.swap'),enlarge=$('.enlarge')
 let part=null,face=0
 whenNear(tastes,()=>warm(plates[selected]))
 whenNear(gallery,()=>turn(face))
 function syncZoom(){
   dialog.classList.remove('reading')
   enlarge.setAttribute('aria-label','放大果冻')
   pane.scrollLeft=pane.scrollTop=0
 }
 function show(i,side=part){
   zoom=cycle(i);part=side;syncZoom()
   const curr=plates[zoom], name=$('h2',curr).textContent,location=$('figcaption span',curr).textContent, isArt=side!==null
   dialog.classList.toggle('original',isArt)
   photo.hidden=isArt; pane.hidden=swap.hidden=!isArt
   if(isArt){
     const label=$('img.'+(side?'reverse':'obverse'),cards[zoom]).cloneNode()
     label.className='raw';loadImg(label)
     enlarge.replaceChildren(label)
     all('.swap button').forEach(button=>button.setAttribute('aria-pressed',String(+button.dataset.side===part)))
   }else{
     photo.style.cssText=curr.style.cssText
     photo.replaceChildren(warm(curr).cloneNode())
   }
   $('.top span').textContent=location
   $('.switch b').textContent=name
   if(!dialog.open){dialog.showModal();document.documentElement.classList.add('lock')}
 }
 function turn(side){
   face=side
   gallery.classList.toggle('turned',!!face)
   all('.views button').forEach(x=>x.setAttribute('aria-pressed',String(+x.dataset.side===face)))
   cards.forEach(x=>{
      const image=$(face?'img.reverse':'img.obverse',x)
      loadImg(image);x.setAttribute('aria-label','放大'+image.alt)
   })
 }
 enlarge.onclick=()=>{
   if(dialog.classList.contains('reading')){syncZoom();return}
   dialog.classList.add('reading')
   enlarge.setAttribute('aria-label','缩小果冻')
   pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2
   pane.scrollTop=(pane.scrollHeight-pane.clientHeight)/2
 }
 all('.views button').forEach(x=>x.onclick=()=>turn(+x.dataset.side))
 all('.swap button').forEach(x=>x.onclick=()=>show(zoom,+x.dataset.side))
 cards.forEach(x=>x.onclick=()=>show(+x.dataset.n,face))
 all('.lid').forEach(x=>x.onclick=()=>show(+x.dataset.n,Number(cover.classList.contains('flipped'))))
 all('.matchLid').forEach(x=>x.onclick=()=>show(+x.dataset.n,1))
 all('.flip').forEach(x=>x.onclick=()=>{
   const flip=cover.classList.toggle('flipped')
   warm(heroes[home])
   all('.flip').forEach(btn=>{btn.setAttribute('aria-pressed',String(flip));$('span',btn).textContent=flip?'正放看包装':'倒扣看果肉'})
 })
 all('.large').forEach(x=>x.onclick=()=>show(+x.dataset.n,null))
 function swipe(el,fn){
   let start=null,last=0
   el.addEventListener('touchstart',e=>{start=e.touches.length===1&&!(el===dialog&&dialog.classList.contains("reading"))?e.touches[0]:null},{passive:true})
   el.addEventListener('touchcancel',()=>{start=null},{passive:true})
   el.addEventListener('touchend',e=>{
     if(!start||!e.changedTouches.length)return
     const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
     start=null
     if(Math.abs(dx)>34&&Math.abs(dx)>Math.abs(dy)*1.25){last=Date.now();fn(dx<0?1:-1)}
   },{passive:true})
   el.addEventListener('click',e=>{if(e.detail&&Date.now()-last<340){e.stopPropagation();e.preventDefault()}},true)
 }
 function keyboard(el,fn){el.onkeydown=e=>{if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();fn(e.key==='ArrowRight'?1:-1)}}}
 options.forEach((el,i)=>el.onclick=()=>openCover(i))
 $('.turn .prev').onclick=()=>select(selected-1)
 $('.turn .next').onclick=()=>select(selected+1)
 $('.switch .prev').onclick=()=>show(zoom-1)
 $('.switch .next').onclick=()=>show(zoom+1)
 $('.close').onclick=()=>dialog.close()
 dialog.addEventListener('close',()=>{document.documentElement.classList.remove('lock');syncZoom();if(part===null)select(zoom)})
 keyboard($('.select'),d=>{openCover(home+d);options[home].focus({preventScroll:true})})
 keyboard(tastes,d=>select(selected+d))
 keyboard(dialog,d=>show(zoom+d))
 const which=new URLSearchParams(location.search).get("fruit")
 const deep=heroes.findIndex(el=>el.classList.item(1)===which)
 if(deep>=0)openCover(deep)
 swipe(cover,d=>openCover(home+d))
 swipe($('.exhibit'),d=>select(selected+d))
 swipe(dialog,d=>show(zoom+d))
 tastes.style.setProperty('--shade',plates[selected].style.getPropertyValue('--ink'))
})()
