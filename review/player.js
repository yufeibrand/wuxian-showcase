
const film=document.querySelector('video'),buttons=Array.from(document.querySelectorAll('li button'))
function update(){buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===Math.min(6,Math.floor(film.currentTime/7)))))}
film.addEventListener('timeupdate',update)
update()
buttons.forEach(b=>b.onclick=()=>{
 film.currentTime=Number(b.dataset.start)
 film.play().catch(()=>{})
 if(innerWidth<=735)film.scrollIntoView({block:'center'})
 update()
})
if(!matchMedia('(prefers-reduced-motion:reduce)').matches)film.play().catch(()=>{})
