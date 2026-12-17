'use strict';
const find=q=>document.querySelector(q);
const all=q=>[...document.querySelectorAll(q)];
const names=['黄油芝士脆脆球','黄油可可脆脆球'];
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const reel=find('.scroller');
const box=find('dialog');
let selected=0;
function select(buttons,i){
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
}
function change(i,smooth=true){
 reel.scrollTo({left:i*(reel.scrollWidth-reel.clientWidth),behavior:!smooth||(!document.documentElement.classList.contains('play'))?'auto':'smooth'});
}
let last=-1;
function read() {
 const i=Number(reel.scrollLeft>(reel.scrollWidth-reel.clientWidth)*.5);
 if(last===i)return;
 last=i;
 select(all('[data-pick]'),i);
 if(find('.caption b').textContent!==names[i]){
  find('.caption b').textContent=names[i];
  find('.caption em').textContent='0'+(i+1);
 }
}
reel.addEventListener('scroll',read,{passive:true});
reel.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();change(Number(e.key==='ArrowRight'));
});
all('[data-pick]').forEach((b,i)=>b.onclick=()=>change(i));
const files=['cheese','cocoa'];
const shots=all('.sheet img');
let mode=0;
function show(i,m){
 selected=i;
 mode=m;
 const flavor=files[i];
 const j=m*2+i;
 find('#selected').textContent=names[i];
 find('.source').href=flavor+'-original.jpg';
 select(all('.modes button'),i);
 select(all('[data-view]'),m);
 shots.forEach((img,k)=>img.hidden=k!==j);
 if(!shots[j].hasAttribute('src')){
  shots[j].src=m?flavor+'.jpg':'front-'+flavor+'.jpg';
  shots[j].alt=names[i]+(m?'口感特写示意':'包装正面');
 }
 if(!box.open)box.showModal();
}
all('[data-choice]').forEach((b,i)=>{
 b.setAttribute('aria-label','查看'+names[i]+'特写');
 b.setAttribute('aria-haspopup','dialog');
 b.onclick=()=>show(i,1);
});
all('article [data-pack]').forEach(b=>b.onclick=()=>show(Number(b.dataset.pack),0));
all('.modes button').forEach((b,i)=>b.onclick=()=>show(i,mode));
all('[data-view]').forEach((b,i)=>b.onclick=()=>show(selected,i));
find('.close').onclick=()=>box.close();
box.addEventListener('click',e=>{if(e.target===box)box.close()});
box.addEventListener('keydown',e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();
 if(e.target.closest('.views')){
  show(selected,1-mode);
  all('[data-view]')[mode].focus();
 }else{
  show(1-selected,mode);
  if(e.target.closest('.modes'))all('.modes button')[selected].focus();
 }
});
let start;
const sheet=find('.sheet');
sheet.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
sheet.addEventListener('touchcancel',()=>{start=null},{passive:true});
sheet.addEventListener('touchend',e=>{
 if(!start||e.touches.length>0)return;
 const x=Math.abs(start.clientX-e.changedTouches[0].clientX),y=Math.abs(start.clientY-e.changedTouches[0].clientY);
 start=null;
 if(x>49&&x>1.55*y)show(1-selected,mode);
},{passive:true});
