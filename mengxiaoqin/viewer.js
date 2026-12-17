'use strict';
const modal=document.querySelector('dialog'), slide=modal.querySelector('.roll'), label=modal.querySelector('strong');
const names=['青瓜味','桔子味','葡萄味'];
let page=0, here=false;
function setCaption(i){
  page=i;
  label.textContent=names[page];
  slide.querySelectorAll('figure').forEach((el,k)=>el.setAttribute('aria-hidden',String(k!==page)));
}
function move(i){
  const n=(i+3)%3;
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
 const i=Math.min(2,Math.max(0,Math.round(slide.scrollLeft/slide.clientWidth)));
 if(i!==page)setCaption(i);
},{passive:true});
window.addEventListener('resize',()=>{if(modal.open)move(page)});
if(modal.showModal){
 for(const figure of document.querySelectorAll('article figure:not(.spoon)')){
  names.forEach((name,i)=>{
    const target=document.createElement('button');
    target.className='focus-item id'+i;
    target.setAttribute('aria-label','放大'+name+'包装');
    target.setAttribute('aria-haspopup','dialog');
    target.onclick=()=>openPack(i);
    figure.appendChild(target);
  });
 }
}

// Native horizontal panning and the flavor buttons share one current item.
const tray=document.querySelector('.tastes');
const picks=[...document.querySelectorAll('.pick')];
const packs=[...tray.querySelectorAll('button[data-pack]')];
let flavor=0;
function selectFlavor(i) {
  flavor=i;
  picks.forEach((button,j)=>{
    button.setAttribute('aria-pressed',String(i===j));
    packs[j].tabIndex=i===j?0:-1;
  });
}
function goToFlavor(i){
  selectFlavor(i);
  tray.scrollLeft=tray.clientWidth*i;
}
picks.forEach((button,i)=>{
 button.onclick=()=>goToFlavor(i);
 button.onkeydown=e=>{
  if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;
  e.preventDefault();
  const next=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:-1)+3)%3;
  goToFlavor(next);
  picks[next].focus({preventScroll:true});
 };
 packs[i].onclick=()=>openPack(i);
});
tray.addEventListener('scroll',()=>{
 if(!tray.clientWidth)return;
 const i=Math.min(2,Math.max(0,Math.round(tray.scrollLeft/tray.clientWidth)));
 if(i!==flavor)selectFlavor(i);
},{passive:true});
window.addEventListener('resize',()=>goToFlavor(flavor));
function currentHash(){
 const target=picks.findIndex(el=>('#'+el.getAttribute('aria-controls'))===location.hash);
 if(target!==-1)goToFlavor(target);
 else selectFlavor(flavor);
}
currentHash();
window.addEventListener('hashchange',currentHash);
