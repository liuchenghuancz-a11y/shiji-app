/* Water tracker */
/* ---------- water ---------- */
const GL=250;
const WCAT='<svg viewBox="0 0 60 56" aria-hidden="true"><path d="M12 22 L14 4 L26 14Z M48 22 L46 4 L34 14Z" fill="#f5a623"/><path d="M15 18 L16 9 L22 14Z M45 18 L44 9 L38 14Z" fill="#ffb3c1"/><circle cx="30" cy="28" r="20" fill="#f5a623"/><path d="M30 9 v6 M25 10 l1 6 M35 10 l-1 6" stroke="#d97b0f" stroke-width="2.4" stroke-linecap="round"/><ellipse cx="30" cy="34" rx="11" ry="8" fill="#fff" opacity=".92"/><circle cx="23" cy="26" r="2.6" fill="#1d1a18"/><circle cx="37" cy="26" r="2.6" fill="#1d1a18"/><circle cx="24" cy="25" r=".9" fill="#fff"/><circle cx="38" cy="25" r=".9" fill="#fff"/><path d="M28 31 h4 l-2 2.4z" fill="#ff7a8a"/><path d="M30 33.4 q-2 2.6 -4.5 1.2 M30 33.4 q2 2.6 4.5 1.2" stroke="#1d1a18" stroke-width="1.3" fill="none" stroke-linecap="round"/><path d="M6 40 q4 -3 8 0 M46 40 q4 -3 8 0" stroke="#3b8ee8" stroke-width="2" fill="none" stroke-linecap="round" opacity=".8"/><ellipse cx="14" cy="47" rx="7" ry="5" fill="#f5a623"/><ellipse cx="46" cy="47" rx="7" ry="5" fill="#f5a623"/><circle cx="20" cy="6" r="2" fill="#7fc0ff"/><circle cx="41" cy="3" r="1.6" fill="#7fc0ff"/></svg>';
function renderWater(){
 const d=S.date,ml=num(S.water[d]),goal=num(S.profile.goals.water)||2500,n=Math.max(Math.ceil(goal/GL),Math.ceil(ml/GL)+1),f=Math.round(ml/GL);
 $('wNow').textContent=(ml/1000).toFixed(2)+' L';$('wGoal').textContent='/ '+(goal/1000).toFixed(1).replace(/\.0$/,'')+' L';
 $('wBar').style.width=Math.min(ml/goal*100,100)+'%';
 $('glasses').innerHTML=Array.from({length:Math.min(n,16)},(_,i)=>`<button data-g="${i}" class="${i<f?'on':''}" aria-label="${i<f?'第 '+(i+1)+' 杯，已喝':'喝到第 '+(i+1)+' 杯'}"><svg viewBox="0 0 40 48" aria-hidden="true"><path d="M5 4h30l-4 40H9z" fill="var(--wbg)"/><path class="wf" d="M7.6 16h24.8l-2.8 28H10.4z" fill="#3b8ee8"/><path d="M5 4h30l-4 40H9z" fill="none" stroke="var(--wln)" stroke-width="2"/></svg></button>`).join('');
}
function catFrom(i){
 const gb=$('glasses').querySelector(`[data-g="${i}"]`),w=$('gwrap');if(!gb)return;
 const r=gb.getBoundingClientRect(),R=w.getBoundingClientRect();
 const box=document.createElement('div');box.className='wbox';box.style.cssText=`left:${r.left-R.left}px;top:${r.top-R.top}px;width:${r.width}px;height:${r.height}px`;
 const c=document.createElement('span');c.className='wcat';c.innerHTML=WCAT;box.append(c);
 for(const dx of[-14,-6,8,15]){const dr=document.createElement('i');dr.className='wdrop';dr.style.setProperty('--dx',dx+'px');box.append(dr)}
 w.append(box);setTimeout(()=>box.remove(),2400);
}
function setWater(ml){const d=S.date,prev=num(S.water[d]);ml=Math.max(0,ml);S.water[d]=ml;saveDay(d);renderWater();
 if(ml>prev)catFrom(Math.round(ml/GL)-1);
 const goal=num(S.profile.goals.water)||2500;if(prev<goal&&ml>=goal)toast('今天的喝水目标完成啦');try{navigator.vibrate?.(15)}catch(e){}}
$('glasses').addEventListener('click',e=>{const b=e.target.closest('[data-g]');if(!b)return;const i=+b.dataset.g,f=Math.round(num(S.water[S.date])/GL);setWater(i<f&&i===f-1?i*GL:(i+1)*GL)});
$('wPlus').addEventListener('click',()=>setWater(num(S.water[S.date])+GL));
