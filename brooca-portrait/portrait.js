(() => {
 'use strict'
 const el=s=>document.querySelector(s)
 const root=document.documentElement, media=matchMedia('(prefers-reduced-motion: reduce)')
 const motion=el('.motion'), turn=el('.turn'), pack=el('.pack')
 const portrait=el('.portrait'), divider=el('input[type=range]')
 const presets=[...document.querySelectorAll('[data-portion]')]
 let off=false
 try{off=sessionStorage.getItem('wx-motion')==='off'}catch{}
 function applyMotion(){
  const on=!off && !media.matches
  root.classList.toggle('on',on)
  motion.setAttribute('aria-pressed',on)
  motion.querySelector('span').textContent=on?'动效开':'动效关'
  motion.disabled=media.matches
 }
 applyMotion()
 if(media.addEventListener)media.addEventListener('change',applyMotion)
 else media.addListener(applyMotion)
 motion.onclick=()=>{
  off=!off
  try{sessionStorage.setItem('wx-motion',off?'off':'on')}catch{}
  applyMotion()
 }
 function angle(side){
  turn.setAttribute('aria-pressed',side)
  turn.querySelector('span').textContent=side?'看正面':'看侧面'
  pack.classList.toggle('turned',side)
  pack.dataset.enlarge=side?'side':'front'
  pack.setAttribute('aria-label',side?'放大包装侧面':'放大包装正面')
 }
 turn.onclick=()=>angle(!pack.classList.contains('turned'))
 let start=null,swiped=false
 pack.addEventListener('touchstart',ev=>{
  start=ev.touches.length===1?ev.touches[0]:null
  swiped=false
 },{passive:true})
 pack.addEventListener('touchend',ev=>{
  if(!start)return
  const dx=ev.changedTouches[0].clientX-start.clientX,dy=ev.changedTouches[0].clientY-start.clientY
  if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.6){
   swiped=true
   turn.click()
   window.setTimeout(()=>swiped=false,420)
  }
  start=null
 },{passive:true})
 function split(val){
  divider.value=val
  portrait.style.setProperty('--cut',val+'%')
  const handle=el('.rule b')
  handle.style.left=Math.max(0,23-portrait.clientWidth*val/100)-Math.max(0,23-portrait.clientWidth*(100-val)/100)+'px'
  divider.setAttribute('aria-valuetext','素描占 '+val+'%，喂食场景占 '+(100-val)+'%')
  for(const a of presets) a.setAttribute('aria-pressed',Number(a.dataset.portion)===val)
 }
 let slide=0
 function animateTo(to,ms){
  cancelAnimationFrame(slide)
  const from=+divider.value
  if(!root.classList.contains('on')||from===to){split(to);return}
  const begin=performance.now()
  const frame=t=>{
   const k=Math.max(0,Math.min(1,(t-begin)/ms))
   split(Math.round(from+(to-from)*k*k*(3-2*k)))
   if(k<1&&root.classList.contains('on'))slide=requestAnimationFrame(frame)
   else split(to)
  }
  slide=requestAnimationFrame(frame)
 }
 let seen=false
 function stop(){seen=true;cancelAnimationFrame(slide)}
 divider.addEventListener('pointerdown',stop)
 divider.addEventListener('input',()=>{stop();split(+divider.value)})
 for(const a of presets)a.onclick=()=>{stop();animateTo(+a.dataset.portion,540)}
 split(+divider.value)
 if('IntersectionObserver' in window){
  const observer=new IntersectionObserver(rows=>{
   if(!rows[0].isIntersecting)return
   observer.disconnect()
   if(seen||!root.classList.contains('on'))return
   seen=true
   split(98)
   animateTo(45,1080)
  },{threshold:.45})
  observer.observe(portrait)
 }
 const dialog=el('dialog'),viewer=el('.viewer'),zoom=el('.zoom'),original=el('.zoom img')
 const views=[...document.querySelectorAll('[data-angle]')]
 const centres={front:.66,side:.33,both:.5}
 let active='both',bigger=false
 function view(name,detail=false,focus=null){
  active=name;bigger=detail
  const h=viewer.clientHeight,aspect=3780/2126
  viewer.style.width=name==='both'||detail?'100%':Math.min(dialog.clientWidth,h*aspect*1.30/3.10)+'px'
  const w=viewer.clientWidth
  const size=name==='both'?Math.min(w,h*aspect):Math.min(w*3.10,h*aspect*1.30)
  const width=detail?Math.min(5040,Math.max(2200,size*2)):size
  zoom.style.width=width+'px'
  zoom.classList.toggle('enlarged',detail)
  zoom.setAttribute('aria-label',detail?'缩回原图':'再放大，拖动查看细节')
  for(const btn of views)btn.setAttribute('aria-pressed',btn.dataset.angle===active)
  viewer.scrollLeft=(focus?focus[0]:centres[name])*width-w/2
  viewer.scrollTop=(focus?focus[1]:.555)*width/aspect-h/2
 }
 let loaded=false
 function show(name){
  if(!dialog.showModal){window.open(dialog.dataset.original,'_blank','noopener');return}
  if(!loaded){
   original.src=el('.front').src
   const high=new Image()
   high.onload=()=>{original.src=high.src;loaded=true}
   high.src=dialog.dataset.original
  }
  dialog.showModal()
  view(name)
 }
 for(const btn of document.querySelectorAll('[data-enlarge]')){
  btn.onclick=()=>{if(btn!==pack||!swiped)show(btn.dataset.enlarge)}
 }
 for(const btn of views)btn.onclick=()=>view(btn.dataset.angle)
 zoom.onclick=ev=>{
  const box=zoom.getBoundingClientRect()
  const focus=ev.detail?[(ev.clientX-box.left)/box.width,(ev.clientY-box.top)/box.height]:[centres[active],.555]
  view(active,!bigger,focus)
 }
 el('.close').onclick=()=>dialog.close()
 viewer.addEventListener('click',ev=>{if(ev.target===viewer)dialog.close()})
 window.addEventListener('resize',()=>{split(+divider.value); if(dialog.open)view(active,bigger)})
})()
