(()=>{
 'use strict'
 const $=s=>document.querySelector(s)
 const root=document.documentElement
 const media=matchMedia('(prefers-reduced-motion: reduce)')
 let paused=false
 try{paused=sessionStorage.getItem('wx-motion')==='off'}catch{}
 function motion(){
  const active=!paused&&!media.matches
  root.classList.toggle('on',active)
  $('.motion').setAttribute('aria-pressed',String(active))
  $('.motion span').textContent=active?'动效开':'动效关'
  $('.motion').disabled=media.matches
 }
 motion()
 media.addEventListener('change',motion)
 $('.motion').onclick=()=>{
  paused=!paused;motion()
  try{sessionStorage.setItem('wx-motion',paused?'off':'on')}catch{}
 }
 const swap=$('.match')
 function mode(logo){
  swap.setAttribute('aria-pressed',String(logo))
  $('.verb').textContent=logo?'看猫眼':'看字标'
 }
 swap.onclick=()=>mode(swap.getAttribute('aria-pressed')!=='true')
 swap.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault();mode(e.key==='ArrowRight')
  }
 }
 const panel=$('dialog'), pan=$('.pan'), zoom=$('.zoom')

 const actions=Array.from(document.querySelectorAll('.views button'))
 const photo=$('.zoom img')
 let side=0
 function view(x,y=.56){
  side=x
  zoom.setAttribute('aria-pressed',String(!!x))
  for(const a of actions)a.setAttribute('aria-pressed',String(Number(a.dataset.x)===x))
  pan.scrollTo(x*zoom.offsetWidth-pan.clientWidth/2,y*zoom.offsetHeight-pan.clientHeight/2)
 }
 for(const a of actions)a.onclick=()=>view(Number(a.dataset.x))
 document.querySelectorAll('[data-front]').forEach(btn=>btn.onclick=()=>{
  // A fast preview remains visible while the print-resolution original loads.
  if(!photo.src){
   photo.src=btn.querySelector('img').src
   const full=new Image()
   full.src=panel.dataset.original
   full.decode().then(()=>photo.src=full.src).catch(()=>{})
  }
  panel.showModal()
  view(btn.closest('.cover') ? .33 : 0)
 })
 $('.exit').onclick=()=>panel.close()
 panel.onclick=e=>{if(e.target===panel||e.target===pan)panel.close()}
 zoom.onclick=e=>{
  const el=zoom.getBoundingClientRect()
  const fx=e.detail?(e.clientX-el.left)/el.width:.5
  view(side?0:(fx<.5 ? .33 : .683))
 }
 window.addEventListener('resize',()=>{if(panel.open)view(side)})
})()
