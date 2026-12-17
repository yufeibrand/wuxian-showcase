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
all('.pin,.map a,.spot a').forEach(a=>a.addEventListener('click',e=>{
 if(e.metaKey||e.ctrlKey||e.shiftKey||e.altKey)return
 e.preventDefault()
 const area=$(a.hash)
 area.focus({preventScroll:true})
 area.scrollIntoView({behavior:off()?'instant':'smooth',block:'start'})
}))
all('.wall,.counter,.end').forEach(el=>watch(el))

})()
