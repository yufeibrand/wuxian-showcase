'use strict';
const one=s=>document.querySelector(s);
const flavors=['蜜桃','可可','芝士'];
const photos=['正面','背面','独立装'];
const viewer=one('dialog');
const versions=[...viewer.querySelectorAll('.versions button')];
const stage=one('.stage'),file=one('.stage image'),field=one('.stage svg');
const label=(i,j)=>'黄油'+(i===0&&j===2?'水':'')+flavors[i]+'脆';
const cycle=n=>(n+3)%3;
function pressed(buttons,i){
 buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===k)));
}
function gesture(el,go){
 let start;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchcancel',()=>{start=null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>1.65*Math.abs(dy))go(dx<0?1:-1);
 },{passive:true});
}
function controls(el,fn){
 const box=el.querySelector('.options');
 return flavors.map((name,i)=>{
  const b=document.createElement('button');
  b.type='button'; b.textContent=name;
  b.addEventListener('click',()=>fn(i));
  box.append(b);return b;
 });
}
function carousel(el,init){
 const frames=[...el.querySelectorAll('.shot')];
 let pos=init;
 const choose=i=>{
  const focus=frames.includes(document.activeElement);
  pos=cycle(i);
  pressed(buttons,pos);
  frames.forEach((im,k)=>im.hidden=k!==pos);
  if(focus)frames[pos].focus({preventScroll:true});
 };
 const buttons=controls(el,choose);
 choose(init);
 gesture(el,d=>choose(pos+d));
 el.addEventListener('keydown',e=>{
  if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
  e.preventDefault();choose(pos+(e.key==='ArrowRight'?1:-1));
  if(buttons.includes(e.target))buttons[pos].focus({preventScroll:true});
 });
}
carousel(one('#landscape'),0);
carousel(one('#texture'),1);
let flavor=0,mode=0;
const picker=controls(viewer,i=>show(i,mode));
// Every view is a viewport onto the original, unmodified file. No separate scaling of x and y.
function show(i,j){
 flavor=cycle(i);mode=j;
 const sachet=j===2;
 const source='original/'+(sachet?'4.png':flavor+'.jpg');
 const windowRect=sachet?[[1660,0,1170,1878],[160,0,1170,1878],[3072,0,1170,1878]][flavor]:[j?2110:330,320,1560,2020];
 const [x,y,width,height]=windowRect;
 field.setAttribute('viewBox',windowRect.join(' '));
 for(const [key,value] of Object.entries({x,y,width,height}))one('#scope rect').setAttribute(key,value);
 file.setAttribute('width',sachet?4421:4000);
 file.setAttribute('height',sachet?1878:2670);
 if(file.getAttribute('href')!==source)file.setAttribute('href',source);
 stage.style.background=sachet?['#f4bab6','#cf9162','#fff16e'][flavor]:'#fff';
 const name=label(flavor,j);
 one('#selected').textContent=name;
 one('.source').href=source;
 field.setAttribute('aria-label',name+' · '+photos[j]);
 pressed(versions,j);pressed(picker,flavor);
 if(!viewer.open)viewer.showModal();
}
versions.forEach((b,j)=>b.onclick=()=>show(flavor,j));
for(const [id,m] of [['series',2],['family',0]]){
 const row=one('#'+id+' .row');
 flavors.forEach((name,i)=>{
  const b=document.createElement('button');
  b.type='button';b.dataset.flavor=String(i);
  b.setAttribute('aria-label','查看'+label(i,m)+photos[m]);
  b.setAttribute('aria-haspopup','dialog');row.appendChild(b);
 });
}
for(const btn of document.querySelectorAll('[data-flavor]')){
 btn.addEventListener('click',()=>show(+btn.dataset.flavor,btn.closest('#series')?2:0));
}
one('.close').onclick=()=>viewer.close();
viewer.addEventListener('click',e=>{if(e.target===viewer)viewer.close()});
viewer.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();
 const d=e.key==='ArrowRight'?1:-1;
 if(versions.includes(e.target)){show(flavor,cycle(mode+d));versions[mode].focus()}
 else{show(flavor+d,mode);if(picker.includes(e.target))picker[flavor].focus()}
});
gesture(stage,d=>show(flavor+d,mode));
