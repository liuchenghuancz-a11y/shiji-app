/* Today view: render, meal cards, week chart, day review */
$('meals').addEventListener('click',e=>{const t=e.target.closest('[data-tog]');if(!t)return;const m=t.dataset.tog;if(MEAL_OPEN.has(m))MEAL_OPEN.delete(m);else MEAL_OPEN.add(m);try{localStorage.setItem('shiji-meal-open',JSON.stringify([...MEAL_OPEN]))}catch(x){}
 const op=MEAL_OPEN.has(m);t.setAttribute('aria-expanded',op);t.closest('.mc').querySelector('.its').hidden=!op});
$('meals').addEventListener('click',e=>{const b=e.target.closest('[data-addm]');if(!b)return;S.mealPick=b.dataset.addm;go('log',1);$('meal').value=b.dataset.addm;const sb=$('saveDraft');if(sb)sb.textContent='保存到'+b.dataset.addm});


/* ---------- render: hero + today ---------- */
function renderDay(){
 const d=S.date,today=ymd(new Date()),g=S.profile.goals,list=dayEntries(d),t=sum(list);
 $('date').value=d;$('today').hidden=d===today;
 const label=d===today?'今天':d===addD(today,-1)?'昨天':`${pd(d).getMonth()+1}月${pd(d).getDate()}日`;
 $('dlabel').textContent=label+'已吃';
 $('kcal').textContent=r0(t.kcal);
 const burned=(S.acts[d]||[]).reduce((a,x)=>a+num(x.kcal),0),budget=num(g.kcal)+burned;
 $('burn').textContent=burned?`含运动消耗 +${r0(burned)} 千卡`:'';
 const left=r0(budget-t.kcal);
 $('kleft').textContent=left>=0?`还可以吃 ${left} 千卡`:`超出 ${-left} 千卡`;
 const C=2*Math.PI*86,p=Math.min(t.kcal/(budget||1),1);
 drawRing(t.kcal/(budget||1));
 $('mini').innerHTML=`<b>${r0(t.kcal)}</b><span>/ ${r0(budget)} 千卡<br>蛋白 ${r0(t.protein)} / ${r0(g.protein)} g</span><div class="mb"><i style="width:${Math.min(t.kcal/(budget||1)*100,100)}%"></i></div><span>${left>=0?'还可以吃 '+left:'超出 '+(-left)} 千卡</span>`;
 $('macros').innerHTML=NK.slice(0,3).map(([k,n,u])=>{const v=t[k],gg=num(g[k])||1,w=Math.min(v/gg*100,100);
  return `<div class="mac"><div class="h"><span>${n}</span><span><b>${r0(v)}</b> / ${r0(gg)}${u}</span></div><div class="bar"><i class="${v>gg&&k!=='protein'&&k!=='fiber'?'over':''}" style="width:${w}%"></i></div></div>`}).join('')+`<div class="more3" style="grid-column:1/-1">${NK.slice(3).map(([k,n,u])=>{const v=t[k],gg=num(g[k])||1,w=Math.min(v/gg*100,100);return `<div class="sm"><div class="h"><span>${n==='膳食纤维'?'纤维':n}</span><span><b>${k==='salt'?r1(v):r0(v)}</b>/${r1(gg)}${u}</span></div><div class="bar"><i class="${v>gg&&k!=='fiber'?'over':''}" style="width:${w}%"></i></div></div>`}).join('')}</div>`;
 $('dayTitle').textContent=label+'吃了什么';
 $('daySum').textContent=list.length?'':'还没有记录。拍张照或点「记一餐」开始吧。';
 $('meals').innerHTML=MEALS.map(m=>{const its=list.filter(e=>mealOf(e)===m),s=sum(its);
  const op=MEAL_OPEN.has(m);
  return `<div class="mc"><div class="mh">${its.length?`<button type="button" class="mtog" data-tog="${m}" aria-expanded="${op}"><i class="md" style="background:${MEAL_IC[m]}"></i><b>${m}</b><span>${its.length} 样 · ${r0(s.kcal)} 千卡</span><svg class="chev" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m6 9 6 6 6-6"/></svg></button>`:`<i class="md" style="background:${MEAL_IC[m]}"></i><b>${m}</b><span></span>`}<button class="add" data-addm="${m}" aria-label="给${m}添加食物"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg></button></div><div class="its"${op?'':' hidden'}>${its.map(e=>`<div class="it"><div><div class="n">${esc(e.name)}</div><div class="s">${e.amount?esc(e.amount)+' · ':''}蛋白 ${r1(e.protein)}g</div></div><div class="k">${r0(e.kcal)}</div><button class="x" data-del="${esc(e.id)}" aria-label="删除 ${esc(e.name)}">×</button></div>`).join('')}</div></div>`}).join('');
 renderWater();
 // remain
 const gg2={...g,kcal:budget};const rem=[['kcal','热量','千卡'],['protein','蛋白质','克'],['carbs','碳水','克'],['fat','脂肪','克'],['fiber','膳食纤维','克'],['sugar','糖','克'],['salt','盐','克']];
 if($('remain'))$('remain').innerHTML=rem.map(([k,n,u])=>{const v=k==='salt'?r1(num(gg2[k])-t[k]):r0(num(gg2[k])-t[k]);return `<div><b style="color:${v<0?'var(--red)':'inherit'}">${v<0?'+'+(-v):v}</b><span>${n}${v<0?'已超出':(k==='sugar'||k==='salt')?'还可以吃':'还差'}（${u}）</span></div>`}).join('');
 // week
 const days=[...Array(7)].map((_,i)=>addD(d,i-6)),vals=days.map(x=>sum(dayEntries(x)).kcal),mx=Math.max(g.kcal*1.25,...vals,1);
 $('week').innerHTML=days.map((x,i)=>{const v=vals[i];return `<button class="col ${x===d?'cur':''}" data-day="${x}" aria-label="${x} ${r0(v)} 千卡"><span>${v?r0(v):''}</span><i class="${v>g.kcal?'o':''}" style="height:${v/mx*100}%"></i><span>${pd(x).getMonth()+1}/${pd(x).getDate()}</span></button>`}).join('')+`<div class="gl" style="bottom:calc(${g.kcal/mx*100}% * (130 - 44) / 130 + 22px)"></div>`;
 // recent
 const seen=new Map();Object.keys(S.days).sort().reverse().forEach(k=>S.days[k].forEach(e=>{if(!seen.has(e.name)&&seen.size<16)seen.set(e.name,e)}));
 const rec=[...seen.values()];
 $('recent').innerHTML=rec.length?rec.map((e,i)=>`<button class="chip" data-re="${i}">${esc(e.name)} <span class="note">${r0(e.kcal)}</span></button>`).join(''):'<span class="note">记录过的食物会出现在这里。</span>';
 renderDay.rec=rec;
}
function curMeal(){const d=new Date(),h=d.getHours()+d.getMinutes()/60;return h<10?'早餐':h<11.5?'上午加餐':h<14?'午餐':h<17.5?'下午加餐':h<21?'晚餐':'夜宵'}
function addEntries(items,meal,date=S.date){
 const arr=[...dayEntries(date)];
 items.forEach(it=>arr.push({id:uid(),meal,name:String(it.name||'食物').slice(0,80),amount:String(it.amount||'').slice(0,60),grams:r0(it.grams),kcal:r0(it.kcal),protein:r1(it.protein),carbs:r1(it.carbs),fat:r1(it.fat),fiber:r1(it.fiber),sugar:r1(it.sugar),salt:r1(it.salt!=null?it.salt:num(it.sodium)*2.5/1000),ts:Date.now()}));
 const q0=quarters(date);S.days[date]=arr;saveDay(date);renderDay();const q1=quarters(date);if(q1>q0)celebrate(q1);
}

/* ---------- today actions ---------- */
$('meals').addEventListener('click',e=>{const b=e.target.closest('[data-del]');if(!b)return;const id=b.dataset.del;const arr=dayEntries(S.date);const gone=arr.find(x=>x.id===id),d=S.date;S.days[d]=arr.filter(x=>x.id!==id);saveDay(d);renderDay();if(gone)toast('已删除 '+gone.name,()=>{S.days[d]=[...dayEntries(d),gone];saveDay(d);renderDay()})});
$('week').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b){S.date=b.dataset.day;renderDay()}});
$('recent').addEventListener('click',e=>{const b=e.target.closest('[data-re]');if(!b)return;const it=renderDay.rec[+b.dataset.re];addEntries([it],curMeal());toast(`已把「${it.name}」记到${curMeal()}`)});
$('goLog').addEventListener('click',()=>go('log',1));
$('prev').addEventListener('click',()=>{S.date=addD(S.date,-1);renderDay()});
$('next').addEventListener('click',()=>{S.date=addD(S.date,1);renderDay()});
$('today').addEventListener('click',()=>{S.date=ymd(new Date());renderDay()});
$('date').addEventListener('change',e=>{if(e.target.value){S.date=e.target.value;renderDay()}});
$('review').addEventListener('click',async()=>{
 const list=dayEntries(S.date);if(!list.length)return toast('这一天还没有记录');
 const out=$('reviewOut');out.innerHTML='<p class="busy">AI 正在看你的饮食…</p>';$('review').disabled=true;
 try{const t=sum(list),g=S.profile.goals;
  const v=await askJSON(`你是亲切专业的营养师。下面是用户一天的饮食记录和目标，请用中文点评：做得好的地方、主要问题（热量、蛋白质、蔬菜纤维、糖、盐、油脂等）、明天可以怎么调整（具体到食物）。简洁，不超过 200 字，不要用 Markdown 标记。
目标：${JSON.stringify(g)}
合计：${JSON.stringify({kcal:r0(t.kcal),protein:r1(t.protein),carbs:r1(t.carbs),fat:r1(t.fat),fiber:r1(t.fiber),sugar:r1(t.sugar),salt:r1(t.salt)})}
明细：${JSON.stringify(list.map(e=>({meal:e.meal,name:e.name,amount:e.amount,kcal:e.kcal,protein:e.protein,sugar:e.sugar,salt:r1(saltOf(e))})))}
只返回 JSON：{"text":"点评内容"}`);
  out.innerHTML='';const d=document.createElement('div');d.className='ai-txt';d.textContent=String(v?.text||'');out.append(d);
 }catch(e){out.innerHTML=`<p class="note">${esc('点评失败：'+(e.message||''))}</p>`}
 $('review').disabled=false;
});
