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
const cases=all('#landscape .options button')
const hills=all('.valley .field')
const position=buttons=>buttons.findIndex(b=>b.getAttribute('aria-pressed')==='true')
changed($('#landscape .options'),()=>{
 const i=position(cases)
 if(i<0)return
 article.dataset.tone=i
 hills.forEach((el,k)=>el.hidden=i!==k)
 $('.valley b').textContent=['蜜桃粉','可可棕','芝士黄'][i]
 flash($('.valley'))
 all('#texture .options button')[i].click()
})
changed($('#texture .options'),()=>flash($('#texture .frames')))
watch('.valley')

})()
