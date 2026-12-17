'use strict';
const modal=document.querySelector('dialog'), slide=modal.querySelector('.roll'), label=modal.querySelector('strong');
const names=["菠萝味","香桔味","葡萄味","黄桃味"];
let page=0, here=false;
function setCaption(i){
  page=i;
  label.textContent=names[page];
  slide.querySelectorAll('figure').forEach((el,k)=>el.setAttribute('aria-hidden',String(k!==page)));
}
function move(i){
  const n=(i+names.length)%names.length;
  slide.scrollLeft=n*slide.clientWidth;
  setCaption(n);
}
function openPack(i){
  if(modal.open) return;
  here=true;
  document.documentElement.classList.add('present');
  modal.showModal();
  modal.querySelectorAll('image[data-original]').forEach(image=>{
    const file=image.getAttribute('data-original');
    image.setAttribute('href',file);
    if(image.hasAttribute('xlink:href'))image.setAttributeNS('http://www.w3.org/1999/xlink','xlink:href',file);
    image.removeAttribute('data-original');
  });
  move(i);
  history.pushState({single:true},'',location.href);
}
function exit(){
  if(!modal.open)return;
  modal.close();
  if(here && history.state?.single)history.back();
  here=false;
}
modal.addEventListener('cancel',e=>{e.preventDefault();exit()});
modal.addEventListener('close',()=>document.documentElement.classList.remove('present'));
window.addEventListener('popstate',()=>{
 if(modal.open){here=false;modal.close()}
});
modal.querySelector('.close').onclick=exit;
modal.querySelector('.prev').onclick=()=>move(page-1);
modal.querySelector('.next').onclick=()=>move(page+1);
modal.addEventListener('keydown',e=>{
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
  e.preventDefault();
  move(page+(e.key==='ArrowLeft'?-1:1));
 }
});
modal.addEventListener('click',e=>{if(e.target===modal)exit()});
slide.addEventListener('scroll',()=>{
 if(!modal.open||!slide.clientWidth)return;
 const i=Math.min(names.length-1,Math.max(0,Math.round(slide.scrollLeft/slide.clientWidth)));
 if(i!==page)setCaption(i);
},{passive:true});
window.addEventListener('resize',()=>{if(modal.open)move(page)});

document.querySelectorAll('[data-product]').forEach(b=>b.onclick=()=>openPack(+b.dataset.product));

const tray=document.querySelector('#taste .tastes');
const switches=[...document.querySelectorAll('#taste .pick')];
const targets=[...tray.querySelectorAll('[data-product]')];
let chosen=0;
function mark(i){
 chosen=i;
 switches.forEach((b,j)=>{
  b.setAttribute('aria-pressed',String(j===i));
  targets[j].tabIndex=j===i?0:-1;
 });
}
function displayTaste(i){
 mark(i);
 tray.scrollLeft=i*tray.clientWidth;
}
switches.forEach((b,i)=>{
 b.onclick=()=>displayTaste(i);
 b.onkeydown=(e)=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const total=switches.length;
  const j=e.key==='Home'?0:e.key==='End'?total-1:(i+total+(e.key==='ArrowRight'?1:-1))%total;
  displayTaste(j);
  switches[j].focus({preventScroll:true});
 };
});
tray.addEventListener('scroll',()=>{
 if(!tray.clientWidth)return;
 const i=Math.max(0,Math.min(switches.length-1,Math.round(tray.scrollLeft/tray.clientWidth)));
 if(i!==chosen)mark(i);
},{passive:true});
function onFragment(){
 const start=switches.findIndex(b=>location.hash==='#'+b.getAttribute('aria-controls'));
 if(start>=0)displayTaste(start);
 else if(location.hash==='#taste')displayTaste(0);
 else mark(chosen);
}
onFragment();
window.addEventListener('hashchange',onFragment);
window.addEventListener('resize',()=>displayTaste(chosen));
