const $=q=>document.querySelector(q);
const tabs=[...document.querySelectorAll('.switch button')];
const strip=$('.panels'),paragraph=$('#description');
const copy=[paragraph.textContent,'朝外，取货口与抽奖屏并排。\n路过展厅，停下脚步就能参与。'];
function paint(i){
 if(tabs[i].getAttribute('aria-pressed')==='true')return;
 tabs.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));
 paragraph.textContent=copy[i];
}
const reduce=matchMedia('(prefers-reduced-motion: reduce)');
tabs.forEach((button,j)=>button.onclick=()=>strip.scrollTo({left:strip.clientWidth*j,behavior:(!document.documentElement.classList.contains('play'))?'instant':'smooth'}));
strip.addEventListener('scroll',()=>paint(strip.scrollLeft>strip.clientWidth/2?1:0),{passive:true});
const modal=$('dialog'),viewport=$('.window'),image=$('#original'),zoom=$('.zoom');
const shots=[...document.querySelectorAll('[data-frame]')],labels=JSON.parse($('#labels').textContent);
let index=0,point=null;
function size(enlarge,x=.5,y=.5){
 viewport.classList.toggle('large',enlarge);
 zoom.textContent=enlarge?'还原':'放大';
 zoom.setAttribute('aria-pressed',String(enlarge));
 if(enlarge){
  const w=viewport.clientWidth,h=viewport.clientHeight;
  const scale=Math.min(w/image.naturalWidth,h/image.naturalHeight);
  const target=Math.max(Math.min(scale*2.2,1.8),Math.min(1,scale*2.9));
  image.style.width=Math.round(target*image.naturalWidth)+'px';
  image.style.height=Math.round(target*image.naturalHeight)+'px';
  viewport.scrollLeft=image.offsetWidth*x-w/2;
  viewport.scrollTop=image.offsetHeight*y-h/2;
 }else{
  image.removeAttribute('style');
  viewport.scrollTo(0,0);
 }
}
function show(j){
 index=(j+shots.length)%shots.length;
 const original=shots[index].querySelector('img');
 image.src=original.src;image.alt=original.alt;
 $('#current').textContent=labels[index]+'    '+String(index+1).padStart(2,'0')+' / 06';
 size(false);
}
shots.forEach((b,i)=>b.onclick=()=>{
 modal.showModal();
 document.documentElement.classList.add('zoomed');show(i);
});
modal.addEventListener('close',()=>document.documentElement.classList.remove('zoomed'));
$('.close').onclick=()=>modal.close();
$('.next').onclick=()=>show(index+1);$('.prev').onclick=()=>show(index-1);
zoom.onclick=()=>size(!viewport.classList.contains('large'));
image.onclick=e=>{
 const box=image.getBoundingClientRect();
 const k=Math.min(box.width/image.naturalWidth,box.height/image.naturalHeight);
 const x=.5+(e.clientX-box.x-box.width/2)/(image.naturalWidth*k);
 const y=.5+(e.clientY-box.y-box.height/2)/(image.naturalHeight*k);
 if(!viewport.classList.contains('large')&&(x<0||x>1||y<0||y>1)){modal.close();return}
 size(!viewport.classList.contains('large'),x,y);
};
modal.addEventListener('keydown',e=>{
 if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();show(index+(e.key==='ArrowRight'?1:-1))}
});
viewport.addEventListener('touchstart',e=>{
 point=(!viewport.classList.contains('large')&&e.touches.length===1)?e.touches[0]:null;
},{passive:true});
viewport.addEventListener('touchend',e=>{
 if(!point)return;
 const t=e.changedTouches[0],dx=t.clientX-point.clientX,dy=t.clientY-point.clientY;
 if(Math.abs(dx)>40&&Math.abs(dx)>1.4*Math.abs(dy))show(index+(dx<0?1:-1));
 point=null;
},{passive:true});
viewport.addEventListener('touchcancel',()=>point=null);
