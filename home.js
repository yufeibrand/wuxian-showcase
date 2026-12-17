(()=>{
 'use strict'
 const page=document.documentElement,works=document.querySelector('main'),projects=[...works.children],nav=document.querySelector('header')
 const view=nav.querySelector('.view'),cursor=document.querySelector('.pointer')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)')
 const color=document.querySelector('meta[name=theme-color]')
 let grid=false,moving=false,anchor=0
 function hideCursor(){if(page.classList.contains('focus-project'))page.classList.remove('focus-project')}
 function position(y){
  const top=y<nav.offsetHeight*.27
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
 const key='wx-home-e11-'+location.pathname
 let previous=null
 try{
  const stored=JSON.parse(sessionStorage.getItem(key))
  if(performance.getEntriesByType('navigation')[0]?.type==='navigate'&&stored&&document.referrer===stored.href&&Date.now()-stored.at<3600000)previous=stored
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
 projects.forEach((project,i)=>project.style.setProperty('--n',i))
 works.addEventListener('click',e=>{
  const link=e.target.closest('.work')
  if(!link||e.button!==0||e.ctrlKey||e.metaKey||e.shiftKey||e.altKey)return
  try{
   sessionStorage.setItem(key,JSON.stringify({grid,w:innerWidth,y:scrollY,n:projects.indexOf(link),href:link.href,at:Date.now(),ratio:(link.offsetTop-scrollY)/innerHeight,away:nav.classList.contains('away')}))
  }catch{}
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
 let queued=false
 window.addEventListener('scroll',()=>{
  if(queued)return
  queued=true
  requestAnimationFrame(()=>{queued=false;position(scrollY);hideCursor()})
 },{passive:true})
 nav.addEventListener('focusin',()=>nav.classList.remove('away'))
 window.addEventListener('pageshow',()=>{hideCursor();position(scrollY)})
 window.addEventListener('blur',hideCursor)
 document.addEventListener('pointermove',e=>{
  if(e.pointerType==='touch')return
  if(!moving||!mouse.matches||grid||e.pointerType!=='mouse'||!e.target.closest('.work .art')){hideCursor();return}
  cursor.style.translate='calc('+e.clientX+'px - 50%) calc('+e.clientY+'px - 50%)'
  page.classList.add('focus-project')
 },{passive:true})
 document.addEventListener('pointerleave',hideCursor)
})()
