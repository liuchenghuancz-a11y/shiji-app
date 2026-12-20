/* Training log, post-workout plan, duration/intensity parsing */
/* ---------- training ---------- */
let lastPlan=null;
function renderActs(){
 const d=ymd(new Date()),a=S.acts[d]||[];
 $('actList').innerHTML=a.length?a.map(x=>`<div class="it${x.full?' tap':''}" data-aid="${esc(x.id)}"><div><div class="n">${esc(x.name)}</div><div class="s">${esc(x.dur)} · ${esc(x.intensity||'')}${x.plan?` · 建议补蛋白 ${r0(x.plan.protein)}g、碳水 ${r0(x.plan.carbs)}g`:''}${x.full?' · 点开看方案':''}</div></div><div class="k">-${r0(x.kcal)} 千卡</div><button class="x" data-dact="${esc(x.id)}" aria-label="删除这次运动">×</button></div>`).join(''):'<p class="empty">还没有记录运动。</p>';
}
$('actList').addEventListener('click',e=>{const d=ymd(new Date()),b=e.target.closest('[data-dact]');
 if(!b){const row=e.target.closest('[data-aid]');const x=row&&(S.acts[d]||[]).find(a=>a.id===row.dataset.aid);if(x?.full){lastPlan=x.full;renderPlan(x.full);$('tOut').scrollIntoView({behavior:'smooth'})}return}
 const prev=S.acts[d]||[],gone=prev.find(x=>x.id===b.dataset.dact);S.acts[d]=prev.filter(x=>x.id!==b.dataset.dact);saveDay(d);renderActs();renderDay();
 if(gone)toast('已删除 '+gone.name,()=>{S.acts[d]=[...(S.acts[d]||[]),gone];saveDay(d);renderActs();renderDay()})});
$('tGo').addEventListener('click',async()=>{
 const act=$('tAct').value.trim();if(!act)return toast('先写一下做了什么运动');
 const mins=Math.round(num($('tH').value)*60+num($('tM').value));if(mins<=0)return toast('填一下时长');
 const w=num($('tW').value);if(w<=0)return toast('填一下体重');
 const d=ymd(new Date()),t=sum(dayEntries(d)),g=S.profile.goals;
 $('tGo').disabled=true;$('tStatus').innerHTML='<span class="busy">正在计算消耗和补给方案…</span>';$('tOut').innerHTML='';
 try{
  const v=await askJSON(`你是运动营养师（参考 ISSN、ACSM 的运动营养建议）。用户刚完成训练，请估算消耗并给出练后补给方案。
运动内容：${act}
总时长：${mins} 分钟；强度：${$('tInt').value}；体重：${w} kg；训练目标：${$('tGoal').value}；其他：${$('tNote').value||'无'}
今天已经吃了：${r0(t.kcal)} 千卡，蛋白质 ${r0(t.protein)}g，碳水 ${r0(t.carbs)}g；每日目标：蛋白质 ${g.protein}g，碳水 ${g.carbs}g，热量 ${g.kcal} 千卡（不含运动）。
用户手边的食材：${S.profile.pantry.join('、')||'未知'}。
要求：用 MET 值估算热量（扣除静息消耗前的总消耗即可）；估算消耗的肌糖原克数；练后补给按体重给出具体克数（蛋白质通常 0.25-0.4 g/kg，碳水依据糖原消耗和目标，减脂时适当少一些）；补水按时长和强度给毫升数；说明最佳时间窗口；推荐 2-3 个具体吃法（优先用手边食材，也可以是常见超市食品），每个给出份量和营养。
只返回 JSON：{"name":"运动简称","kcal":数字,"met":数字,"glycogen_g":数字,"summary":"一两句话说明这次训练的消耗特点","plan":{"protein":数字,"carbs":数字,"fat":数字,"water_ml":数字,"electrolytes":"钠钾等建议，一句话","timing":"什么时候吃","leucine":"是否需要注意亮氨酸等，一句话"},"options":[{"name":"吃法名称","detail":"具体吃什么、多少","kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"salt":数字}],"rest_of_day":"今天剩下的时间还应该怎么吃，一两句话"}`,{modelTier:'default'});
  if(!v||!num(v.kcal))throw{message:'没算出来，换个说法试试'};
  const h=Math.floor(mins/60),mm=mins%60,dur=(h?h+' 小时':'')+(mm?mm+' 分钟':'');
  const full=JSON.parse(JSON.stringify({kcal:v.kcal,glycogen_g:v.glycogen_g,summary:String(v.summary||'').slice(0,400),plan:v.plan||{},options:(Array.isArray(v.options)?v.options:[]).slice(0,4),rest_of_day:String(v.rest_of_day||'').slice(0,400)}));
  const rec={full,id:uid(),name:String(v.name||act).slice(0,40),detail:act.slice(0,200),dur,intensity:$('tInt').value,mins,kcal:r0(v.kcal),glycogen:r0(v.glycogen_g),plan:{protein:r0(v.plan?.protein),carbs:r0(v.plan?.carbs),water:r0(v.plan?.water_ml)},ts:Date.now()};
  S.acts[d]=[...(S.acts[d]||[]),rec];saveDay(d);renderActs();renderDay();
  lastPlan=full;renderPlan(full);$('tStatus').textContent='已记录这次运动，消耗已加到今天的热量额度里。';
 }catch(e){$('tStatus').textContent='计算失败：'+(e.message||'请稍后再试')}
 $('tGo').disabled=false;
});
function renderPlan(v){
 const p=v.plan||{},o=(Array.isArray(v.options)?v.options:[]).slice(0,4);
 const tiles=[[r0(v.kcal),'千卡 消耗'],[r0(v.glycogen_g),'克 糖原消耗'],[r0(p.protein),'克 蛋白质 现在补'],[r0(p.carbs),'克 碳水 现在补'],[r0(p.water_ml),'毫升 水']];
 $('tOut').innerHTML=`<h3>补给方案</h3><p>${esc(v.summary||'')}</p><div class="gplan">${tiles.map(([n,l])=>`<div><b>${n}</b><span>${l}</span></div>`).join('')}</div>
 <p><b>什么时候吃：</b>${esc(p.timing||'')}</p>${p.electrolytes?`<p><b>电解质：</b>${esc(p.electrolytes)}</p>`:''}${p.leucine?`<p class="note">${esc(p.leucine)}</p>`:''}
 <div class="recipes">${o.map((x,i)=>`<article class="card rc"><h4>${esc(x.name)}</h4><p>${esc(x.detail||'')}</p><div class="nut"><span><b>${r0(x.kcal)}</b> 千卡</span>${NK.slice(0,3).map(([k,nm,u,c])=>`<span><i class="dot" style="background:var(${c})"></i>${nm} <b>${r1(x[k])}</b>${u}</span>`).join('')}</div><button class="red sm" data-po="${i}">吃了这个，记到这一餐</button></article>`).join('')}</div>
 ${v.rest_of_day?`<div class="ai-txt">${esc(v.rest_of_day)}</div>`:''}
 <p class="note">这是基于常见运动营养建议的估算，不是医疗建议。</p>`;
}
$('tOut').addEventListener('click',e=>{const b=e.target.closest('[data-po]');if(!b||!lastPlan)return;const x=lastPlan.options[+b.dataset.po];addEntries([{...x,amount:x.detail}],curMeal(),ymd(new Date()));toast(`已把「${x.name}」记到今天`)});


/* ---------- duration & intensity from words ---------- */
const CNN={零:0,〇:0,一:1,二:2,两:2,俩:2,三:3,四:4,五:5,六:6,七:7,八:8,九:9};
function cn2n(t){if(/^[0-9.]+$/.test(t))return parseFloat(t);let n=0,c=0;for(const ch of t){if(ch==='十'){n+=(c||1)*10;c=0}else if(ch==='百'){n+=(c||1)*100;c=0}else c=CNN[ch]??0}return n+c}
function parseDur(s){
 s=s.replace(/个/g,'');const N='([0-9.]+|[零〇一二两俩三四五六七八九十百]+)';let m=0,ok=false;
 for(const r of s.matchAll(new RegExp(N+'\\s*(半)?\\s*(?:小时|钟头|hours?|hrs?|h(?![a-z]))','gi'))){m+=cn2n(r[1])*60+(r[2]?30:0);ok=true}
 if(!ok&&/半小时|半钟头/.test(s)){m+=30;ok=true}
 for(const r of s.matchAll(new RegExp(N+'\\s*(?:分钟|分(?!饱|组)|min)','gi'))){m+=cn2n(r[1]);ok=true}
 return ok&&m>0?Math.round(m):null}
function parseInt2(s){if(/力竭|比赛|极限/.test(s))return '力竭/比赛';if(/高强度|很累|特别累|冲刺|HIIT|大重量|全力|间歇/i.test(s))return '高强度';if(/轻松|慢走|散步|拉伸|瑜伽|放松|随便/.test(s))return '轻松';if(/中等|正常|一般/.test(s))return '中等';return null}
$('tAct').addEventListener('input',()=>{const t=$('tAct').value,m=parseDur(t),i=parseInt2(t),msg=[];
 if(m){$('tH').value=Math.floor(m/60);$('tM').value=m%60;msg.push(`时长 ${Math.floor(m/60)?Math.floor(m/60)+' 小时 ':''}${m%60?m%60+' 分钟':''}`.trim())}
 if(i){$('tInt').value=i;msg.push('强度「'+i+'」')}
 $('tAuto').textContent=msg.length?'已从描述里自动识别：'+msg.join('，')+'。不对可以直接改。':''});
