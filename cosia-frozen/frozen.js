'use strict';
const one=s=>document.querySelector(s);
const cast=['安娜','艾莎','雪宝'];
const packets=[
 {id:4,role:0,flavor:'巧克力'}, {id:3,role:0,flavor:'可乐'}, {id:6,role:0,flavor:'蜜桃'},
 {id:2,role:1,flavor:'酸奶'}, {id:5,role:1,flavor:'草莓'}, {id:7,role:1,flavor:'香橙'},
 {id:1,role:1,flavor:'玉米'}, {id:0,role:2,flavor:'酸奶'}
];
const src=i=>'./pack/'+packets[i].id+'.jpg';
const title=i=>packets[i].flavor+'味 · '+cast[packets[i].role];
const pad=n=>String(n).padStart(2,'0');
const button=(label,content,doIt)=>{
 const b=document.createElement('button');
 b.type='button'; b.setAttribute('aria-label',label); b.innerHTML=content; b.addEventListener('click',doIt);
 return b;
};
// All 8 unedited print files share a 1240 × 3307 artboard. Only the visible
// contour is clipped. No perspective mapping or independent axis scaling.
const teeth=Array.from({length:17},(_,j)=>' L'+((j+.5)*506/17)+' 16 L'+((j+1)*506/17)+' 0').join('');
const cut='M0 0'+teeth+' V137 Q467 319 469 503 L469 2812 Q469 3007 506 3170 V3307 '+
 Array.from({length:17},(_,j)=>' L'+(506-(j+.5)*506/17)+' 3291 L'+(506-(j+1)*506/17)+' 3307').join('')+
 ' V3170 Q37 2994 37 2812 L37 503 Q38 319 0 137 Z';
let counter=0;
function face(i){
 const u='wrap'+(++counter);
 return '<span class="pack"><svg viewBox="0 0 506 3307" preserveAspectRatio="xMidYMid meet" role="img" aria-label="'+title(i)+'包装正面">'+
 '<defs><clipPath id="'+u+'"><path d="'+cut+'"/></clipPath>'+
 '<linearGradient id="'+u+'g"><stop stop-color="#fff" stop-opacity=".35"/><stop offset=".09" stop-color="#fff" stop-opacity="0"/><stop offset=".91" stop-opacity="0"/><stop offset="1" stop-opacity=".24"/></linearGradient>'+
 '<linearGradient id="'+u+'s" x2="0" y2="1"><stop stop-opacity=".04"/><stop offset=".12" stop-color="#fff" stop-opacity=".24"/><stop offset=".35" stop-opacity=".05"/><stop offset=".47" stop-color="#fff" stop-opacity=".34"/><stop offset=".60" stop-opacity=".04"/><stop offset=".71" stop-color="#fff" stop-opacity=".19"/><stop offset=".92" stop-opacity=".05"/><stop offset="1" stop-opacity="0"/></linearGradient></defs>'+
 '<g clip-path="url(#'+u+')"><image x="-367" y="0" width="1240" height="3307" href="'+src(i)+'" preserveAspectRatio="xMidYMid meet"/>'+
 '<path d="'+cut+'" fill="none" stroke="#f8ffff" stroke-opacity=".44" stroke-width="4"/>'+
 '<path d="M0 0h506v104H0zM0 3307h506v-104H0z" fill="url(#'+u+'g)"/>'+
 '<path d="M0 5h506v97H0z" fill="url(#'+u+'s)"/><path d="M0 5h506v97H0z" transform="translate(0 3307) scale(1 -1)" fill="url(#'+u+'s)"/></g></svg></span>';
}
const hero=one('#trio');
for(const i of [2,4,7])hero.append(button('放大'+title(i),'',()=>inspect(i)));
const roles=one('.roles'),tastes=one('.tastes');
function tile(kind,i){return '<span class="'+kind+'"><img alt="" loading="lazy" decoding="async" src="thumb/'+kind+i+'.jpg" srcset="../light/cosia-frozen/thumb/'+kind+i+'-232.webp"></span>'}
let role=1;
function choose(k){
 role=k;
 [...roles.children].forEach((b,j)=>b.setAttribute('aria-pressed',j===k?'true':'false'));
 tastes.replaceChildren();
 packets.forEach((v,i)=>{
  if(v.role!==k)return;
  const html=tile('flavor',i)+'<b>'+v.flavor+'</b>';
  tastes.append(button('查看'+title(i),html,()=>inspect(i)));
 });
}
[2,3,7].forEach((i,k)=>{
 const count=packets.filter(p=>p.role===k).length;
 const c=tile('portrait',k);
 roles.append(button('选择'+cast[k]+'，'+count+'款',c+'<span class="name">'+cast[k]+'<i>'+pad(count)+'</i></span>',()=>choose(k)));
});
choose(1);
packets.forEach((v,i)=>one('.lineup').append(button('查看'+title(i),'<span class="pack"><img loading="lazy" decoding="async" src="thumb/sleeve'+i+'.jpg" srcset="../light/cosia-frozen/thumb/sleeve'+i+'-152.webp" alt="" fetchpriority="low"></span><b>'+v.flavor+'</b>',()=>inspect(i))));
const dialog=one('dialog'),stage=one('.stage'),flip=one('.flip');
let current=0,mode='face';
function inspect(i,format='face'){
 current=(i+packets.length)%packets.length;
 mode=format;
 const both=mode==='duo',flat=mode==='flat';
 stage.replaceChildren();
 stage.classList.toggle('dual',both);
 one('#selected').textContent=both?'同一种酸奶味':title(current);
 one('#subtitle').textContent=both?'轻触其中一支，查看包装细节':pad(current+1)+' / 08　'+(flat?'展开原稿 · 点图查看原尺寸':'包装正面 · 82 mL');
 one('.prev').hidden=one('.next').hidden=both;
 flip.textContent=both?'返回系列':flat?'看包装正面':'看展开稿';
 if(both){
  for(const n of [3,7])stage.append(button(title(n),face(n)+'<b>'+cast[packets[n].role]+'</b>',()=>inspect(n)));
 }else if(flat){
  stage.innerHTML='<a href="'+src(current)+'" target="_blank" rel="noopener"><img src="'+src(current)+'" alt="'+title(current)+'展开稿"></a>';
 }else stage.innerHTML=face(current);
 if(!dialog.open)dialog.showModal();
}
one('.close').onclick=()=>dialog.close();

one('#sibling').onclick=()=>inspect(3,'duo');
one('.prev').onclick=()=>inspect(current-1,mode);
one('.next').onclick=()=>inspect(current+1,mode);
flip.onclick=()=>mode==='duo'?dialog.close():inspect(current,mode==='flat'?'face':'flat');
dialog.addEventListener('keydown',e=>{
 if(mode!=='duo'&&['ArrowLeft','ArrowRight'].includes(e.key))inspect(current+(e.key==='ArrowRight'?1:-1),mode);
});
dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close()});
function swipe(el,select){
 let start=null;
 el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
 el.addEventListener('touchend',e=>{
  if(!start||e.touches.length)return;
  const dx=e.changedTouches[0].clientX-start.clientX,dy=e.changedTouches[0].clientY-start.clientY;
  start=null;
  if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.6)select(dx<0?1:-1);
 },{passive:true});
}
swipe(stage,d=>{if(mode!=='duo')inspect(current+d,mode)});
swipe(one('#series'),d=>choose((role+d+3)%3));

const gallery=one('#strawberry'),photos=[...gallery.querySelectorAll('.ice-shot')];
let shot=0;
photos.forEach(photo=>{
 photo.querySelectorAll('[data-ice]').forEach(hit=>{
  const i=packets.findIndex(p=>p.id===Number(hit.dataset.ice));
  hit.setAttribute('aria-label','查看'+title(i)+'的正面和展开稿');
  hit.addEventListener('click',()=>inspect(i));
 });
});
function showShot(n){
 shot=(n+photos.length)%photos.length;
 photos.forEach((photo,i)=>photo.hidden=i!==shot);
 one('#ice-title').textContent=photos[shot].dataset.title;
 one('#ice-no').textContent=pad(shot+1);
}
one('.ice-back').onclick=()=>showShot(shot-1);
one('.ice-ahead').onclick=()=>showShot(shot+1);
gallery.addEventListener('keydown',e=>{
 if(e.key!=='ArrowLeft'&&e.key!=='ArrowRight')return;
 e.preventDefault();
 const src=e.target.closest('.ice-shot');
 showShot(shot+(e.key==='ArrowRight'?1:-1));
 if(src)photos[shot].querySelector('button').focus({preventScroll:true});
});
swipe(gallery,d=>showShot(shot+d));
