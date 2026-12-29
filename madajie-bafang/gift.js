(() => {
  const q = s => document.querySelector(s)
  const motion = q('#motion'), reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const network = navigator.connection || {}
  const saveData = network.saveData || ['slow-2g','2g'].includes(network.effectiveType)
  let enabled=true, moving=false
  try { enabled=sessionStorage.getItem('wx-motion')!=='off' } catch {}
  function setMotion(){
    moving = enabled && !reduce.matches
    document.documentElement.classList.toggle('motion-on',moving)
    motion.disabled = reduce.matches
    motion.setAttribute('aria-pressed',String(moving))
    motion.querySelector('span').textContent = reduce.matches ? '动效已关' : moving ? '关闭动效' : '开启动效'
    if(!moving) document.querySelectorAll('.leaving').forEach(el=>el.remove())
  }
  setMotion()
  if(reduce.addEventListener)reduce.addEventListener('change',setMotion)
  else reduce.addListener(setMotion)
  motion.onclick=()=>{
    enabled=!enabled
    try {sessionStorage.setItem('wx-motion',enabled?'on':'off')} catch {}
    setMotion()
  }
  const angles=[
    ['box-01','礼盒正面'],['box-03','立盒侧面'],['box-04','合盖俯拍'],
    ['box-06','提起盒盖'],['box-02','开盖全景']
  ]
  const sweets=['巴旦木牛轧糖','生椰奶脆','巴旦木太妃脆','黑糖话梅糖','大金玉米味软糖','芝麻酥心糖','桔味软糖','北京酥糖']
  const shades=['#e43886','#afe0c8','#d8a570','#623223','#f4cf5b','#a08ed3','#f36439','#d72421']
  const pad=i=>String(i).padStart(2,'0')
  const loader=new Map()
  function load(src){
    if(!loader.has(src)){
      const photo=new Image()
      photo.src=src
      const decoded=photo.decode?photo.decode():new Promise((ok,no)=>{photo.onload=ok;photo.onerror=no})
      loader.set(src,decoded.then(()=>photo).catch(()=>{loader.delete(src);throw new Error(src)}))
    }
    return loader.get(src)
  }
  function createDeck(selector,menu,controls,frames,onChange){
    let current=0,wanted=0,sequence=0,drag=null
    const stage=q(selector), nav=q(menu)
    const options=frames.map(([src,title],i)=>{
      const b=document.createElement('button')
      b.type='button'
      b.setAttribute('aria-label',title)
      if(selector==='#sugar')b.style.setProperty('--swatch',shades[i])
      b.onclick=()=>show(i)
      nav.appendChild(b)
      return b
    })
    function mark(i){
      options.forEach((b,n)=>b.setAttribute('aria-pressed',String(n===i)))
      onChange(i)
    }
    mark(0)
    async function show(index){
      const pos=wanted=(index+frames.length)%frames.length
      const token=++sequence
      const [file,name]=frames[pos]
      const compact=file==='box-01' && innerWidth<760 && (innerWidth*devicePixelRatio<=820 || saveData)
      const url=compact?'first.webp':file+'.webp'
      stage.setAttribute('aria-busy','true')
      try {
        await load(url)
        if(token!==sequence)return
        if(pos!==current){
          const photo=stage.querySelector('img:not(.leaving)')
          stage.querySelectorAll('.leaving').forEach(el=>el.remove())
          if(moving && photo.animate){
            const old=photo.cloneNode()
            old.removeAttribute('id')
            old.classList.add('leaving')
            old.setAttribute('aria-hidden','true')
            stage.appendChild(old)
            old.animate([{opacity:1},{opacity:0}],{duration:380,easing:'ease-out',fill:'forwards'}).onfinish=()=>old.remove()
          }
          photo.removeAttribute('srcset')
          photo.dataset.slide=String(pos)
          photo.src=url
          photo.alt=name
          current=pos
        }
        mark(pos)
      }catch{
        if(token===sequence){
          wanted=current
          q('#status').textContent='图片加载失败，请重试'
        }
      }finally{
        if(token===sequence)stage.setAttribute('aria-busy','false')
      }
    }
    const by=delta=>show(wanted+delta)
    q(controls+' .prev').onclick=()=>by(-1)
    q(controls+' .next').onclick=()=>by(1)
    stage.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return
      drag={x:e.clientX,y:e.clientY}
      stage.setPointerCapture(e.pointerId)
    }
    stage.onpointercancel=()=>{drag=null}
    stage.onpointerup=e=>{
      if(!drag)return
      const dx=e.clientX-drag.x,dy=e.clientY-drag.y
      drag=null
      if(Math.abs(dx)>Math.max(30,1.25*Math.abs(dy)))by(dx<0?1:-1)
      else if(Math.hypot(dx,dy)<8) by(1)
    }
    stage.parentNode.addEventListener('keydown',e=>{
      if(['ArrowLeft','ArrowRight'].includes(e.key)){
        e.preventDefault()
        by(e.key==='ArrowRight'?1:-1)
      }
    })
    return {show,position:()=>wanted}
  }
  const gift=createDeck('#box','.dots','.box-controls',angles,i=>{
    q('#gift').dataset.view=String(i)
    q('.unbox span').textContent=i===4?'合上礼盒':'打开礼盒'
    q('#status').textContent=angles[i][1]
  })
  q('.unbox').onclick=()=>gift.show(gift.position()===4?0:4)
  const candy=createDeck('#sugar','.colors','.candy-controls',sweets.map((s,i)=>['candy-'+pad(i+1),s]),i=>{
    q('.current small').textContent=pad(i+1)+' / 08'
    q('h3').textContent=sweets[i]
  })
  sweets.forEach((name,i)=>{
    const b=document.createElement('button')
    b.type='button'
    b.setAttribute('aria-label','查看'+name)
    b.innerHTML='<img loading="lazy" src="m'+(i+1)+'.webp" alt="'+name+'" width="336" height="597">'
    b.onclick=()=>{
      candy.show(i)
      q('.colors').children[i].focus({preventScroll:true})
      const area=q('#sugar').getBoundingClientRect(),end=q('.selector').getBoundingClientRect()
      const offset=innerWidth>=760?(area.height-window.innerHeight)/2:Math.max((end.bottom-area.top-innerHeight)/2, end.bottom-area.top-innerHeight)
      window.scrollTo({top:scrollY+area.top+offset,behavior:moving?'smooth':'instant'})
    }
    q('.family').appendChild(b)
  })
  if(!saveData){
    const prefetch=src=>load(src).catch(()=>{})
    prefetch('box-02.webp')
    prefetch('box-03.webp')
    if('IntersectionObserver'in window){
      const observer=new IntersectionObserver(entries=>{
        if(!entries[0].isIntersecting)return
        observer.disconnect()
        for(let n of [2,8,3,4,5,6,7])prefetch('candy-'+pad(n)+'.webp')
      },{rootMargin:'300px'})
      observer.observe(q('#sugar'))
    }
  }
})()
