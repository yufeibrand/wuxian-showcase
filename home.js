(()=>{
 'use strict'
 const page=document.documentElement,works=document.querySelector('main'),projects=[...works.children],nav=document.querySelector('header')
 const view=nav.querySelector('.view'),cursor=document.querySelector('.pointer')
 const reduce=matchMedia('(prefers-reduced-motion:reduce)'),mouse=matchMedia('(hover:hover) and (pointer:fine)')
 const color=document.querySelector('meta[name=theme-color]')
 let grid=false,moving=false,anchor=0
 function hideCursor(){page.classList.remove('focus-project')}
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
 document.querySelector('.catalog').hidden=false
 const key='wx-home-e15-'+location.pathname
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
