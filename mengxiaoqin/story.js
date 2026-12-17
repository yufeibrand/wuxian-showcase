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
const togg=$('.lids'),veil=$('.veil'),flavors=all('.guess button')
function lids(hide){
 veil.classList.add('touched')
 togg.setAttribute('aria-pressed',String(hide))
 togg.textContent=hide?'展开杯身':'只看杯盖'
 veil.classList.toggle('closed',hide)
}
togg.onclick=()=>lids(!veil.classList.contains('closed'))
function choose(i){
 if(i<0)return
 pressed(flavors,i)
 article.dataset.flavor=i
 $('.scoop-title p').innerHTML=['把杯身上的青瓜切片<br>放到果冻旁边。','橙色的杯盖，<br>配一勺透亮的桔子味。','一串葡萄的紫，<br>落到勺尖上。'][i]
}
flavors.forEach((b,i)=>b.onclick=()=>{lids(false);choose(i);all('.pick')[i].click()})
changed($('.picks'),()=>choose(all('.pick').findIndex(b=>b.getAttribute('aria-pressed')==='true')))
choose(Math.max(0,all('.pick').findIndex(b=>b.getAttribute('aria-pressed')==='true')))
watch('.peek')

})()
