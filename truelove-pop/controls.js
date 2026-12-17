'use strict';
const find=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const names=['安娜 · 白桃味','艾莎 · 综合果味'];
const files=['peach','mix'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const box=find('dialog');
const select=(buttons,index)=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(index===k)));
function carousel(section){
 const reel=section.querySelector('.scroller');
 const tabs=[...section.querySelectorAll('.selector button')];
 const views=[...reel.children];
 const change=i=>reel.scrollTo({left:i*reel.clientWidth,behavior:(!document.documentElement.classList.contains('play'))?'auto':'smooth'});
 let previous=-1;
 function refresh(){
  const index=Math.max(0,Math.min(views.length-1,Math.round(reel.scrollLeft/reel.clientWidth)));
  if(index===previous)return;
  previous=index;
  select(tabs,index);
  views.forEach((el,k)=>el.inert=k!==index);
 }
 reel.addEventListener('scroll',refresh,{passive:true});
 reel.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
  e.preventDefault();
  const i=Number(e.key==='ArrowRight');
  if(e.target.matches('button'))tabs[i].focus({preventScroll:true});
  change(i);
 });
 tabs.forEach((b,i)=>b.onclick=()=>change(i));
 refresh();
}
all('#hero,#taste').forEach(carousel);
let selected=0;
function show(i){
 selected=i;
 const poster=i===2;
 const title=poster?'品牌海报':names[i];
 find('#selected').textContent=title;
 box.classList.toggle('show-poster',poster);
 select(all('.modes button'),i);
 const preview=find('.zoom'),link=find('.source');
 preview.src=poster?'poster.png':'front-'+files[i]+'.jpg';
 preview.alt=poster?'COSIA 冰雪奇缘系列品牌海报':title+'包装正面';
 link.href=poster?'poster.png':files[i]+'-original.jpg';
 link.textContent=poster?'海报原图 ↗':'袋面原稿 ↗';
 if(!box.open)box.showModal();
}
all('[data-pack]').forEach(b=>b.onclick=()=>show(Number(b.dataset.pack)));
find('.poster').onclick=()=>show(2);
find('.close').onclick=()=>box.close();
box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('keydown',e=>{
 if(selected===2||!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();show(1-selected);
 if(e.target.closest('.modes'))all('.modes button')[selected].focus();
});
let start;
find('.sheet').addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
find('.sheet').addEventListener('touchend',e=>{
 if(!start||e.touches.length>0||selected===2)return;
 const x=Math.abs(start.clientX-e.changedTouches[0].clientX),y=Math.abs(start.clientY-e.changedTouches[0].clientY);
 start=null;if(x>49&&x>1.55*y)show(1-selected);
},{passive:true});
