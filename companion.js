(()=>{'use strict';
const bank=window.COMPANION_TALKS, key='hmp-companion-v1';
const faces={neutral:'기본',smile:'웃는',surprise:'당황한',awkward:'민망한'};
const $=id=>document.getElementById(id),img=$('face'),line=$('line'),next=$('next'),rest=$('rest'),copy=$('copy'),status=$('status');
if(!Array.isArray(bank)||bank.length!==100){line.textContent='대화 파일을 불러오지 못했어. 파일을 확인해 줘.';next.disabled=rest.disabled=copy.disabled=true;return;}
const byId=new Map(bank.map(x=>[x.id,x]));let seen=[],last=null,item=null,part=0,idle=true,timer=0,back=0;
try{const x=JSON.parse(localStorage.getItem(key)||'{}');seen=Array.isArray(x.seen)?[...new Set(x.seen.filter(i=>byId.has(i)))]:[];last=byId.has(x.last)?x.last:null;}catch{}
const save=()=>{try{localStorage.setItem(key,JSON.stringify({seen,last}));}catch{}};
for(const f of Object.keys(faces)){const preload=new Image();preload.src='companion-'+f+'.webp';}
function face(f){img.src='companion-'+f+'.webp';img.alt='동료의 '+faces[f]+' 표정';img.dataset.expression=f;}
function stop(){clearTimeout(timer);clearTimeout(back);}
function show(text,f){face(f);line.textContent=text;status.textContent='';}
function draw(preferSolo=false){let pool=bank.filter(x=>!seen.includes(x.id));if(!pool.length){seen=[];pool=bank.filter(x=>x.id!==last);}if(preferSolo){const solo=pool.filter(x=>x.category==='혼잣말');if(solo.length)pool=solo;else return false;}item=pool[Math.floor(Math.random()*pool.length)];last=item.id;seen.push(last);save();part=0;idle=false;return true;}
function render(){stop();const p=item.parts[part];show(p.text,p.face);next.innerHTML=part<item.parts.length-1?'계속 듣는다 <span aria-hidden="true">→</span>':'다른 이야기 <span aria-hidden="true">→</span>';copy.disabled=false;}
function wait(){stop();idle=true;item=null;show('……', 'neutral');next.innerHTML='말을 건넨다 <span aria-hidden="true">→</span>';copy.disabled=true;timer=setTimeout(()=>{if(!idle||document.hidden)return;if(draw(true)){render();}else{show('흐흐……','smile');back=setTimeout(()=>{if(idle)show('……','neutral');},2400);}},18000+Math.random()*22000);}
next.addEventListener('click',()=>{if(idle||!item)draw();else if(part<item.parts.length-1)part++;else draw();render();});rest.addEventListener('click',wait);
copy.addEventListener('click',async()=>{if(!item)return;const text=item.parts.map(p=>p.text).join('\n\n');try{await navigator.clipboard.writeText(text);status.textContent='대화를 복사했어.';}catch{const t=document.createElement('textarea');t.value=text;t.style.position='fixed';t.style.opacity='0';document.body.appendChild(t);t.select();try{status.textContent=document.execCommand('copy')?'대화를 복사했어.':'복사하지 못했어.';}catch{status.textContent='복사하지 못했어.';}t.remove();}});
document.addEventListener('visibilitychange',()=>{if(idle){if(document.hidden)stop();else wait();}});window.addEventListener('pagehide',stop);window.addEventListener('pageshow',e=>{if(e.persisted&&idle)wait();});
// Enter with a fresh conversation; no accounts or research data are read.
draw();render();
})();
