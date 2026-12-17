(()=>{
'use strict'
const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)]
const motion=$('.motion'),page=document.documentElement,article=$('article'),media=matchMedia('(prefers-reduced-motion: reduce)')
let enabled,stop
const off=()=>!enabled
function play(active){
 enabled=active;page.classList.toggle('play',enabled)
 motion.setAttribute('aria-pressed',String(enabled));motion.querySelector('span').textContent=enabled?'动效开':'动效关'
 if(!enabled&&stop)stop()
}
function watch(el,fn,threshold=.23){
 if(typeof el==='string')el=$(el)
 if(!el||!('IntersectionObserver' in window))return
 const observer=new IntersectionObserver(events=>events.forEach(ev=>{
   if(ev.isIntersecting){observer.unobserve(el);if(enabled){el.classList.add('arrived');fn?.()}}
 }),{threshold})
 observer.observe(el)
}
function flash(el){
 el.classList.remove('switching');if(!enabled)return
 void el.offsetHeight;el.classList.add('switching')
}
function pressed(els,i){els.forEach((el,k)=>el.setAttribute('aria-pressed',String(i===k)))}
function changed(el,fn){
 new MutationObserver(()=>fn()).observe(el,{attributeFilter:['aria-pressed'],subtree:true})
}
play(!media.matches&&localStorageSafe()!=='off')
function localStorageSafe(){try{return sessionStorage.getItem('wx-motion')}catch{return null}}
motion.onclick=()=>{play(!enabled);try{sessionStorage.setItem('wx-motion',enabled?'on':'off')}catch{}}
media.addEventListener('change',()=>play(!media.matches))
const btn=$('.closer'), taste=$('#taste'), zone=$('#taste .scroller')
function lens(on) {
 btn.setAttribute('aria-pressed',String(on));btn.textContent=on?'收起放大镜 −':'放大脆片 ＋'
 taste.classList.toggle('loupe',on)
 if(on) move(48,65)
}
function move(x,y){
 const w=zone.clientWidth,h=zone.clientHeight,dx=22,dy=22*w/h
 x=Math.max(dx,Math.min(100-dx,x));y=Math.max(dy,Math.min(100-dy,y))
 for(const [key,v] of Object.entries({x,y,bx:(2.2*x-dx)/1.76,by:(2.2*y-dy)/(2.2-dy*.02)}))zone.style.setProperty('--'+key,v+'%')
}
function inspect(ev){
 if(!taste.classList.contains('loupe'))return
 const rect=zone.getBoundingClientRect()
 move((ev.clientX-rect.x)*100/rect.width,(ev.clientY-rect.y)*100/rect.height)
}
btn.onclick=()=>lens(!taste.classList.contains('loupe'))
zone.addEventListener('pointerdown',ev=>{if(taste.classList.contains('loupe')){zone.setPointerCapture(ev.pointerId);inspect(ev)}})
zone.addEventListener('pointermove',inspect)
zone.addEventListener('pointerup',inspect)
btn.addEventListener('keydown',e=>{
 if(!taste.classList.contains('loupe'))return
 if(e.key==='Escape'){lens(false);return}
 const i=['ArrowLeft','ArrowUp','ArrowRight','ArrowDown'].indexOf(e.key)
 if(i<0)return
 e.preventDefault()
 move(parseFloat(zone.style.getPropertyValue('--x'))+[-7,0,7,0][i],parseFloat(zone.style.getPropertyValue('--y'))+[0,-7,0,7][i])
})
all('#taste .pickers button').forEach(b=>b.addEventListener('click',()=>lens(false)))
all('[data-choice]').forEach((b,i)=>b.addEventListener('click',()=>{lens(false);zone.scrollLeft=i*zone.clientWidth}))

})()
