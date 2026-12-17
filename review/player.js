
const film=document.querySelector('video'),buttons=Array.from(document.querySelectorAll('li button'))
let active=-1
function update(){
 const next=Math.min(6,Math.floor(film.currentTime/7))
 if(next===active)return
 active=next
 buttons.forEach((b,i)=>b.setAttribute('aria-current',String(i===active)))
}
film.addEventListener('timeupdate',update)
update()
buttons.forEach(b=>b.onclick=()=>{
 film.currentTime=Number(b.dataset.start)
 film.play().catch(()=>{})
 if(innerWidth<=735)film.scrollIntoView({block:'center'})
 update()
})
