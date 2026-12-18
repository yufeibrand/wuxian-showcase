(()=>{
 'use strict'
 const $=s=>document.querySelector(s)
 const recipes=[
  ['chicken','鸡肉羊乳','粉色','鱼油磷虾油晶球','#ffd5dc'],
  ['pigeon','乳鸽','浅绿','叶黄素晶球','#d3f4a6'],
  ['salmon','三文鱼鱼油','天蓝','虾青素晶球','#a9eff5']
 ]
 const root=document.documentElement,reduce=matchMedia('(prefers-reduced-motion: reduce)')
 let current=0,disabled=false
 try{disabled=sessionStorage.getItem('wx-motion')==='off'}catch{}
 function motion(){
   const on=!reduce.matches&&!disabled
   root.classList.toggle('on',on)
   $('.motion').setAttribute('aria-pressed',String(on))
   $('.motion b').textContent=on?'动效开':'动效关'
   $('.motion').disabled=reduce.matches
 }
 motion()
 reduce.addEventListener('change',motion)
 $('.motion').onclick=()=>{
   disabled=!disabled
   try{sessionStorage.setItem('wx-motion',disabled?'off':'on')}catch{}
   motion()
 }
 const controls=[...document.querySelectorAll('[data-choice]')]
 function select(i){
   current=(i+recipes.length)%recipes.length
   const [id,flavor,color,bead,hue]=recipes[current]
   root.style.setProperty('--hue',hue)
   $('.count').textContent='0'+(current+1)+' / 03'
   $('.pack img').src=id+'.webp'
   $('.pack img').alt=flavor+'配方，'+color+'袋角'
   $('.food img').src=id+'-detail.webp'
   $('.food img').alt=flavor+'配方肉泥与'+bead
   $('.line').textContent=flavor+'配方'
   $('.caption h2').textContent=bead
   controls.forEach((btn,n)=>btn.setAttribute('aria-pressed',String(n===current)))
   for(const el of [$('.pack'),$('.food')]){
     el.classList.remove('change')
     if(root.classList.contains('on')){void el.offsetWidth;el.classList.add('change')}
   }
 }
 controls.forEach((btn,n)=>{
  btn.onclick=()=>select(n)
  btn.onkeydown=e=>{
   if(!['ArrowRight','ArrowLeft'].includes(e.key))return
   e.preventDefault()
   select(current+(e.key==='ArrowRight'?1:-1))
   controls[current].focus()
  }
 })
 document.querySelectorAll('[data-step]').forEach(btn=>btn.onclick=()=>select(current+Number(btn.dataset.step)))
 for(const el of [$('.stage'),$('.food')]){
  let start
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true})
  el.addEventListener('touchend',e=>{
   if(!start)return
   const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY
   if(Math.abs(dx)>36&&Math.abs(dx)>1.35*Math.abs(dy))select(current+Math.sign(-dx))
   start=null
  },{passive:true})
 }
 const dialog=$('dialog'),photo=$('dialog img')
 document.querySelectorAll('[data-full]').forEach(btn=>btn.onclick=()=>{
  const center=()=>{
   const pane=photo.parentElement
   pane.scrollLeft=(pane.scrollWidth-pane.clientWidth)/2
   pane.scrollTop=0
  }
  photo.onload=center
  photo.src=btn.dataset.full
  photo.alt=btn.querySelector('img').alt
  dialog.style.setProperty('--native',btn.querySelector('img').getAttribute('width')+'px')
  dialog.showModal()
  center()
 })
 dialog.onclick=()=>dialog.close()
})()
