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
const reels=all('article .scroller')
let side=0
function tell(i,origin){
 if(i===side)return
 side=i;article.dataset.sister=i
 const t=$('.sister-taste strong')
 t.textContent=['白桃味','综合果味'][i];flash(t)
 const second=reels[1-origin]
 second.scrollLeft=i*second.clientWidth
}
reels.forEach((el,k)=>el.addEventListener('scroll',()=>{
 const ratio=el.scrollLeft/el.clientWidth
 if(ratio<.08||ratio>.92)tell(Math.min(1,Math.max(0,Math.round(ratio))),k)
},{passive:true}))
all('.selector button').forEach((b,i)=>{b.addEventListener('click',()=>{if(off()){const s=reels[Math.floor(i/2)];s.scrollLeft=(i%2)*s.clientWidth}})})
all('#pair button').forEach((b,i)=>b.addEventListener('click',()=>{reels.forEach(el=>el.scrollLeft=i*el.clientWidth);tell(i,0)}))

})()
