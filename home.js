(()=>{
 'use strict'
 const page=document.documentElement,works=document.querySelector('main'),projects=[...works.children],nav=document.querySelector('header')
 const view=nav.querySelector('.view'),cursor=document.querySelector('.pointer')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)')
 const color=document.querySelector('meta[name=theme-color]')
 let grid=false,moving=false,anchor=0
 function hideCursor(){page.classList.remove('focus-project')}
 function position(y){
  const top=y<nav.offsetHeight*.27 || y < document.querySelector(".feature").offsetHeight
  if(top||grid||nav.contains(document.activeElement)&&nav.matches(':focus-within')&&nav.querySelector(':focus-visible'))nav.classList.remove('away')
  else if(y>anchor+14&&y>nav.offsetHeight)nav.classList.add('away')
  else if(y<anchor-8)nav.classList.remove('away')
  if(Math.abs(y-anchor)>=8||top)anchor=y
 }
 function enableMotion(){
  let wanted=!reduce.matches
  try{if(sessionStorage.getItem('wx-motion')==='off')wanted=false}catch{}
  moving=wanted
  page.classList.toggle('motion',wanted)
  if(!moving)hideCursor()
 }
 function display(next,scroll){
  grid=next;hideCursor()
  page.classList.toggle('index',grid)
  works.classList.toggle('stack',grid)
  view.setAttribute('aria-pressed',String(grid))
  view.setAttribute('aria-label',grid?'切换到大图':'切换到作品网格')
  color.content=grid?'#101010':'#ffffff'
  if(scroll){window.scrollTo({top:0,behavior:'instant'});anchor=0;nav.classList.remove('away')}
  position(scrollY)
 }
 enableMotion()
 reduce.addEventListener('change',enableMotion)
 // Returning through a case's own back link creates a new history entry.
 // Leave browser back/forward and reload to native restoration.
 document.querySelector('.catalog').hidden=false
 const key='wx-home-e16-'+location.pathname
 // Keep a shareable URL and a working back link for every collection.
 const tabs=[...document.querySelectorAll('.catalog a')]
 const query=new URLSearchParams(location.search)
 if(['candy','jelly'].includes(query.get('category'))){
  query.set('category','snacks')
  history.replaceState(history.state,'','?'+query+location.hash)
 }
 const valid=k=>tabs.some(a=>a.dataset.kind===k)
 let selection=valid(query.get('category'))?query.get('category'):'all'
 const announcement=document.querySelector('#case-count')
 function filterBy(kind,reset=false){
  selection=kind
  page.classList.toggle("filtered",kind!=="all")
  let total=0
  tabs.forEach(a=>{
   if(a.dataset.kind===kind)a.setAttribute('aria-current','page')
   else a.removeAttribute('aria-current')
  })
  for(const project of projects){
   const url=new URL(project.href)
   if(kind==='all')url.searchParams.delete('category')
   else url.searchParams.set('category',kind)
   project.href=url.href
   project.hidden=kind!=='all'&&project.dataset.kind!==kind
   if(!project.hidden)project.style.setProperty('--n',total++)
  }
  works.toggleAttribute('data-single',total===1)
  announcement.textContent=total+' 组案例'
  if(reset){
   const url=new URL(location.href)
   url.hash=''
   if(kind==='all')url.searchParams.delete('category')
   else url.searchParams.set('category',kind)
   history.replaceState({...history.state,grid},'',url)
   display(grid,true)
   if(!grid&&kind==='all'){
    window.scrollTo({top:document.querySelector('.feature').offsetHeight,behavior:'instant'})
    anchor=scrollY
   }
  }
 }
 filterBy(selection)
 tabs.forEach(a=>a.addEventListener('click',e=>{
  if(e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  filterBy(a.dataset.kind,true)
 }))

 let previous=null
 try{
  const stored=JSON.parse(sessionStorage.getItem(key))
  if(performance.getEntriesByType('navigation')[0]?.type==='navigate'&&stored&&stored.category===selection&&document.referrer===stored.href&&Date.now()-stored.at<3600000)previous=stored
  sessionStorage.removeItem(key)
 }catch{}
 display(previous?previous.grid:Boolean(history.state?.grid),false)
 if(previous){
  const origin=previous.n>=0?projects[previous.n]:null
  history.replaceState({...history.state,grid},'')
  if(origin){
   window.scrollTo({top:previous.w===innerWidth?previous.y:origin.offsetTop-previous.ratio*innerHeight,behavior:'instant'})
   anchor=scrollY
   nav.classList.toggle('away',!grid&&previous.away&&scrollY>nav.offsetHeight)
  }
 }

 works.addEventListener('click',e=>{
  const link=e.target.closest('.work')
  if(!link||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  try{
   sessionStorage.setItem(key,JSON.stringify({grid,category:selection,w:innerWidth,y:scrollY,n:projects.indexOf(link),href:link.href,at:Date.now(),ratio:(link.offsetTop-scrollY)/innerHeight,away:nav.classList.contains('away')}))
  }catch{}
 })
 document.querySelector('.browse').addEventListener('click',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  e.preventDefault()
  if(selection!=='all')filterBy('all',true)
  const menu=document.querySelector('.catalog')
  const start=document.querySelector('.feature').offsetHeight
  window.scrollTo({top:start,behavior:moving?'smooth':'instant'})
  if(!e.detail)menu.querySelector('[aria-current]').focus({preventScroll:true})
 })
 document.querySelector('.up').addEventListener('click',e=>{
  e.preventDefault()
  nav.querySelector('.brand').focus({preventScroll:true})
  scrollTo({top:0,behavior:moving?'smooth':'instant'})
 })
 view.addEventListener('click',()=>{
  display(!grid,true)
  history.replaceState({...history.state,grid},'')
 })
 window.addEventListener('scroll',()=>{position(scrollY);hideCursor()},{passive:true})
 nav.addEventListener('focusin',()=>nav.classList.remove('away'))
 window.addEventListener('pageshow',()=>{hideCursor();position(scrollY)})
 window.addEventListener('blur',hideCursor)
 document.addEventListener('pointermove',e=>{
  if(!moving||!mouse.matches||grid||e.pointerType!=='mouse'||!e.target.closest('.work .art')){hideCursor();return}
  cursor.style.translate='calc('+e.clientX+'px - 50%) calc('+e.clientY+'px - 50%)'
  page.classList.add('focus-project')
 },{passive:true})
 document.addEventListener('pointerleave',hideCursor)
})()

;(()=>{
 'use strict'
 const root=document.querySelector('.feature')
 if(!root)return
 const slides=Array.from(root.querySelectorAll('.frame-link'))
 const dots=Array.from(root.querySelectorAll('.jump'))
 const play=root.querySelector('.pause'),status=root.querySelector('.spoken')
 const motion=matchMedia('(prefers-reduced-motion:reduce)')
 const storageKey='wx-feature-ice-'+location.pathname
 const light=navigator.connection?.saveData || ['slow-2g','2g'].includes(navigator.connection?.effectiveType)
 let stopped=motion.matches||!!light,visible=true,timer,preload,gesture,blockedUntil=0
 let current=0,desired=0,request=0,byKey=false
 const loaded=new Map()
 const wrap=n=>(n+slides.length)%slides.length
 function preferences(){
  try{if(sessionStorage.getItem('wx-motion')==='off')stopped=true}catch{}
  root.toggleAttribute('data-motion',!motion.matches && !stopped)
  play.classList.toggle('stopped',stopped)
  play.setAttribute('aria-label',stopped?'播放重点项目':'暂停重点项目')
 }
 const shown=()=>!document.hidden&&visible&&root.offsetHeight>0
 function clear(){clearTimeout(timer);clearTimeout(preload)}
 function tick(){
  clear()
  if(!shown()||stopped||gesture||byKey)return
  if(!light)preload=setTimeout(()=>prepare(wrap(current+1)),3500)
  timer=setTimeout(()=>show(current+1,false),7600)
 }
 function prepare(n){
  if(loaded.has(n))return loaded.get(n)
  const slide=slides[n],slot=slide.querySelector('template')
  if(slot)slot.replaceWith(slot.content.cloneNode(true))
  const ready=Promise.all(Array.from(slide.querySelectorAll('img'),image=>{
   if(image.complete&&image.naturalWidth)return true
   return new Promise(resolve=>{
    const end=()=>{image.removeEventListener('load',end);image.removeEventListener('error',end);resolve(!!image.naturalWidth)}
    image.addEventListener('load',end)
    image.addEventListener('error',end)
    if(image.complete&&image.currentSrc)queueMicrotask(()=>{if(image.complete)end()})
   })
  })).then(parts=>parts.every(Boolean))
  loaded.set(n,ready)
  return ready
 }
 async function show(n,manual){
  clear()
  const i=wrap(n),id=++request
  desired=i
  if(i===current){tick();return}
  const ready=await prepare(i)
  if(id!==request)return
  if(!ready||(!manual&&(!shown()||stopped))){
   desired=current
   if(!ready){
    loaded.delete(i)
    slides[i].querySelectorAll('img').forEach(im=>{if(!im.naturalWidth)im.src=im.src})
    status.textContent='这张图暂时无法加载，请稍后再试。'
   }
   tick()
   return
  }
  const focusLink=document.activeElement===slides[current]
  slides[current].classList.remove('is-current')
  slides[current].setAttribute('aria-hidden','true')
  slides[current].tabIndex=-1
  dots[current].removeAttribute('aria-current')
  current=i
  const active=slides[i]
  active.classList.add('is-current')
  active.removeAttribute('aria-hidden')
  active.removeAttribute('tabindex')
  dots[i].setAttribute('aria-current','true')
  if(focusLink)active.focus({preventScroll:true})
  if(manual)status.textContent=active.querySelector('strong').textContent+'，第 '+(i+1)+' 项，共 '+slides.length+' 项'
  history.replaceState({...history.state,featured:i},'')
  tick()
 }
 preferences()
 root.querySelector('.pager').hidden=false
 dots.forEach((dot,i)=>{
  dot.addEventListener('click',()=>show(i,true))
  dot.addEventListener('pointerenter',e=>{if(e.pointerType==='mouse'&&!light)prepare(i)})
 })
 play.addEventListener('click',()=>{
  stopped=!stopped
  if(stopped){request++;desired=current}
  byKey=false
  preferences()
  tick()
 })
 root.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key)||e.altKey||e.ctrlKey||e.metaKey)return
  e.preventDefault()
  const i=e.key==='Home'?0:e.key==='End'?slides.length-1:wrap(desired+(e.key==='ArrowLeft'?-1:1))
  if(e.target.matches('.jump'))dots[i].focus({preventScroll:true})
  show(i,true)
 })
 root.addEventListener('focusin',e=>{
  if(e.target.matches(':focus-visible')){byKey=true;clear()}
 })
 root.addEventListener('focusout',e=>{
  if(!root.contains(e.relatedTarget)){byKey=false;tick()}
 })
 root.addEventListener('dragstart',e=>e.preventDefault())
 root.addEventListener('pointerdown',e=>{
  if(!e.isPrimary||e.button!==0||!e.target.closest('.frame-link'))return
  clear()
  gesture={x:e.clientX,y:e.clientY,id:e.pointerId}
 })
 window.addEventListener('pointermove',e=>{
  if(!gesture||e.pointerId!==gesture.id)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  if(Math.abs(dx)>14&&Math.abs(dx)>1.3*Math.abs(dy))prepare(wrap(current+(dx<0?1:-1)))
 },{passive:true})
 function finish(e){
  if(!gesture||e.pointerId!==gesture.id)return
  const dx=e.clientX-gesture.x,dy=e.clientY-gesture.y
  gesture=null
  if(e.type==='pointerup'&&Math.abs(dx)>Math.min(56,root.clientWidth*.09)&&Math.abs(dx)>Math.abs(dy)*1.25){
   blockedUntil=performance.now()+400
   show(current+(dx<0?1:-1),true)
  }else tick()
 }
 window.addEventListener('pointerup',finish)
 window.addEventListener('pointercancel',finish)
 root.addEventListener('click',e=>{
  const link=e.target.closest('.frame-link')
  if(!link)return
  if(e.detail&&performance.now()<blockedUntil){e.preventDefault();return}
  if(!e.ctrlKey&&!e.metaKey&&!e.shiftKey&&!e.altKey){
   try{sessionStorage.setItem(storageKey,JSON.stringify({url:link.href,n:current,at:Date.now(),paused:stopped}))}catch{}
  }
 })
 if('IntersectionObserver' in window)new IntersectionObserver(entries=>{
  visible=entries[0].intersectionRatio>.12
  tick()
 },{threshold:[0,.12]}).observe(root)
 document.addEventListener('visibilitychange',tick)
 window.addEventListener('pagehide',clear)
 window.addEventListener('pageshow',tick)
 motion.addEventListener('change',()=>{if(motion.matches)stopped=true;preferences();tick()})
 // A new visit or reload opens the lead image. Back navigation restores the project.
 const navType=performance.getEntriesByType?.('navigation')?.[0]?.type
 let restore=navType==='back_forward'?history.state?.featured:null
 try{
  const from=JSON.parse(sessionStorage.getItem(storageKey))
  sessionStorage.removeItem(storageKey)
  if(from&&document.referrer===from.url&&Date.now()-from.at<3600000){
   restore=from.n;stopped=stopped||from.paused;preferences()
  }
 }catch{}
 if(restore>0&&restore<slides.length&&root.offsetHeight)show(restore,true)
 else tick()
})()
