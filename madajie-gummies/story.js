(()=>{
'use strict'
const one=(s,p=document)=>p.querySelector(s), all=(s,p=document)=>[...p.querySelectorAll(s)]
const top=one('.hero'),strip=one('.switch'), modal=one('dialog'),zoom=one('.zoom'),tabs=all('[data-flavor]'), fronts=all('button',zoom), motion=one('.motion'), reduce=matchMedia('(prefers-reduced-motion:reduce)')
const full=document.body.classList.contains('full'),index=i=>(i+tabs.length)%tabs.length
let current=0,focusId=0,motionOK=true
try{motionOK=sessionStorage.getItem('wx-motion')!=='off'}catch{}
function sync(){
 const active=motionOK&&!reduce.matches
 document.body.classList.toggle('running',active)
 motion.setAttribute('aria-pressed',String(active))
 one('span',motion).textContent=active?'动效开':'动效关'
 motion.disabled=reduce.matches
 motion.setAttribute('aria-label',reduce.matches?'跟随系统减少动态效果':'页面动效')
}
sync();reduce.addEventListener('change',sync)
motion.onclick=()=>{motionOK=!motionOK;try{sessionStorage.setItem('wx-motion',motionOK?'on':'off')}catch{}sync()}
function go(i){
 current=index(i)
 const tab=tabs[current]
 one('.flavor').textContent=tab.dataset.label
 one('.selected-name').textContent=tab.dataset.label
 one('.page').textContent='0'+(current+1)
 document.body.style.setProperty('--ink',tab.dataset.color)
 tabs.forEach((t,j)=>t.setAttribute('aria-pressed',String(j===current)))
 for (const el of [top,strip]){
 all('.view',el).forEach((item,j)=>{
 item.classList.toggle('on',j===current)
 item.setAttribute('aria-hidden',String(j!==current))
 if(el===top)item.tabIndex=j===current?0:-1
 })
 }
}
function show(i){
 focusId=index(i)
 if(!modal.open){modal.showModal();document.documentElement.classList.add('showing')}
 zoom.classList.remove('wide')
 fronts.forEach((btn,j)=>btn.hidden=focusId!==j)
 one('b',modal).textContent=tabs[focusId].dataset.label
 one('.flatLink',modal).href=one('img',fronts[focusId]).src
 zoom.scrollTop=zoom.scrollLeft=0
}
one('.close').onclick=()=>modal.close()
modal.addEventListener('close',()=>document.documentElement.classList.remove('showing'))
modal.onclick=e=>{if(e.target===modal)modal.close()}
fronts.forEach(btn=>btn.onclick=()=>{
 const wide=zoom.classList.toggle('wide')
 zoom.scrollLeft=wide?(zoom.scrollWidth-zoom.offsetWidth)/2:0
 zoom.scrollTop=wide?(zoom.scrollHeight-zoom.offsetHeight)*.45:0
})
all('.view',top).forEach((btn,i)=>btn.onclick=()=>full?show(i):go(i+1))
tabs.forEach((tab,i)=>tab.onclick=()=>go(i))
if(!full)all(".view",strip).forEach((view,i)=>view.onclick=()=>go(i))
all('[data-open]').forEach(btn=>btn.onclick=()=>show(+btn.dataset.open))
all('[data-step]').forEach(btn=>btn.onclick=()=>modal.open?show(focusId+(+btn.dataset.step)):go(current+(+btn.dataset.step)))
document.addEventListener('keydown',e=>{
 if(e.altKey||e.metaKey||e.ctrlKey)return
 const d=e.key==='ArrowRight'?1:e.key==='ArrowLeft'?-1:0
 if(!d)return
 e.preventDefault()
 if(modal.open){show(focusId+d);return}
 const focus=document.activeElement
 go(current+d)
 if(tabs.includes(focus))tabs[current].focus({preventScroll:true})
 else if(top.contains(focus))one('.on',top).focus({preventScroll:true})
})
function swipe(el,change){
 let start,last=0
 el.addEventListener('touchstart',e=>{start=e.touches.length===1&&!el.classList.contains('wide')?e.touches[0]:null},{passive:true})
 el.addEventListener('touchcancel',()=>start=null)
 el.addEventListener('touchend',e=>{
 if(!start||!e.changedTouches.length)return
 const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
 start=null
 if(Math.abs(dx)>38&&Math.abs(dx)>Math.abs(dy)*1.3){last=Date.now();change(dx<0?1:-1)}
 },{passive:true})
 el.addEventListener('click',e=>{if(Date.now()-last<330&&e.detail){e.stopPropagation();e.preventDefault()}},true)
}
swipe(top,d=>go(current+d));swipe(strip,d=>go(current+d));swipe(zoom,d=>show(focusId+d))
if('IntersectionObserver' in window){
 const io=new IntersectionObserver(entries=>{for(const e of entries)if(e.isIntersecting){e.target.classList.add('revealed');io.unobserve(e.target)}},{threshold:.17})
 io.observe(one('.shelf'))
}
})()
