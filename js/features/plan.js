/* Bulk / cut / maintain plan calculator */
/* ---------- 计划 ---------- */
function setGoalSeg(g){if(!['bulk','cut','keep'].includes(g))g='bulk';$('gGoal').value=g;$('planCard').dataset.g=g;document.querySelectorAll('#goalSeg button').forEach(b=>b.setAttribute('aria-checked',b.dataset.g===g))}
document.querySelectorAll('#goalSeg button').forEach(b=>b.addEventListener('click',()=>{setGoalSeg(b.dataset.g);$('gGoal').dispatchEvent(new Event('change'))}));
setGoalSeg(S.profile.goal||'bulk');
let goalPlan=null;
function makePlan(){
 const sex=$('gSex').value,f=sex==='f',age=num($('gAge').value),h=num($('gH').value),w=num($('gW').value),bf=num($('gBf').value),goal=$('gGoal').value;
 let tw=num($('gTW').value);const tbf=num($('gTBf').value),days=num($('gDays').value),mins=num($('gMin').value),hrs=days*mins/60;
 if(!age||!h||!w)return{err:'先把年龄、身高和现在体重填好。'};
 if(bf&&(bf<3||bf>60))return{err:'体脂率看起来不太对，填 3 到 60 之间的数字，不知道可以空着。'};
 const lbm=bf?w*(1-bf/100):null,fat=bf?w*bf/100:null;
 const bmr=lbm?370+21.6*lbm:10*w+6.25*h-5*age+(f?-161:5);
 const af=Math.min(1.25+0.05*hrs,1.9),tdee=bmr*af;
 const pMus=hrs>=3?(f?.5:.6):(f?.35:.45);
 const notes=[];
 if(goal!=='keep'&&!tw&&tbf){
  if(!bf)return{err:'只填目标体脂率的话，也需要填现在的体脂率，我才能算出目标体重。或者直接填目标体重。'};
  if(goal==='cut')tw=lbm/(1-tbf/100);
  else{const x=(tbf/100*w-fat)/((1-pMus)-tbf/100);if(x<=0)return{err:`你现在体脂 ${bf}% ，增肌时体脂一般会慢慢上升，很难同时降到 ${tbf}%。建议先减脂到目标体脂，再开始增肌。`};tw=w+x}
  tw=Math.round(tw*10)/10;notes.push(`按体脂 ${tbf}% 算，你的目标体重大约是 ${tw} kg。`)}
 let kcal=tdee,rate=0,weeks=0;
 if(goal==='cut'){
  if(!tw)return{err:'填一下目标体重，比如从 80 kg 减到 70 kg，就填 70。'};
  if(tw>=w)return{err:'减脂的目标体重要比现在轻哦。'};
  const lean=bf&&bf<(f?22:15);rate=Math.min(Math.max(w*(lean?.005:.007),.25),1);
  const floor=Math.max(f?1200:1500,bmr*.95);kcal=tdee-rate*7700/7;
  if(kcal<floor){kcal=floor;rate=Math.max((tdee-kcal)*7/7700,.1);notes.push('为了不掉肌肉、不伤身体，热量没有再往下压，所以速度会慢一点。')}
 }else if(goal==='bulk'){
  if(!tw)return{err:'填一下目标体重，比如从 65 kg 增到 72 kg，就填 72。'};
  if(tw<=w)return{err:'增肌的目标体重要比现在重哦。'};
  const tf=hrs<2?.6:hrs<4?.85:hrs<=7?1:1.1;rate=w*(f?.0018:.0025)*tf;
  kcal=tdee+Math.min(Math.max(rate*7700/7,200),500);
  if(days<3)notes.push(`你现在每周练 ${days} 次。增肌建议每周至少练 3 次力量，练得越规律，长的越多是肌肉而不是脂肪。`);
 }
 kcal=Math.round(kcal/10)*10;
 const diff=goal==='keep'?0:Math.abs(tw-w);weeks=rate?Math.ceil(diff/rate):0;
 const pk=goal==='cut'?(f?2:2.2):goal==='bulk'?(f?1.8:2):(f?1.6:1.8);
 const pw=goal==='cut'?(w+tw)/2:w,protein=Math.round(pw*pk),fatg=Math.round(Math.max(kcal*.25/9,w*(f?.8:.7))),carbs=Math.max(Math.round((kcal-protein*4-fatg*9)/4),60);
 const g={kcal,protein,carbs,fat:fatg,fiber:Math.round(kcal/1000*14),sugar:Math.round(kcal*.1/4),salt:5,water:Math.round(w*35/100)*100};
 let bfEnd=null;if(bf&&goal!=='keep'){const fe=goal==='cut'?fat-diff*.85:fat+diff*(1-pMus);bfEnd=Math.max(fe/tw*100,3)}
 if(bf&&tbf&&bfEnd&&Math.abs(bfEnd-tbf)>2&&notes.length===0)notes.push(`按这个体重目标，预计体脂会到 ${bfEnd.toFixed(1)}% 左右，和你想要的 ${tbf}% 有差距，可以把目标体重调${(goal==='cut')===(bfEnd>tbf)?'低':'高'}一点。`);
 const end=new Date(Date.now()+weeks*7*864e5);
 return{sex,f,goal,w,tw,bf,bfEnd,days,mins,hrs,bmr,tdee,kcal,rate,weeks,end,g,notes}}
function showPlan(P){const o=$('planOut');if(P.err){o.innerHTML=`<div class="gplan"><p class="warn">${esc(P.err)}</p></div>`;return}
 goalPlan=P;const G={bulk:'增肌',cut:'减脂',keep:'保持'}[P.goal],dir=P.goal==='cut'?'减':'增';
 const mo=P.weeks?`${P.end.getFullYear()}年${P.end.getMonth()+1}月`:'';
 const train=P.goal==='bulk'?[`力量训练每周至少 3 次，最好 4 次，每次 60 分钟左右`,`每个部位每周练 10 到 20 组，重量或次数慢慢往上加（渐进超负荷）`,`有氧每周 1 到 2 次，每次 20 分钟左右，保护心肺就够了`,`每晚睡 7 到 9 小时，肌肉是在休息时长的`]
  :P.goal==='cut'?[`力量训练每周 3 到 4 次，保住肌肉，减的才主要是脂肪`,`有氧每周 2 到 3 次，每次 30 到 45 分钟，快走、骑车、游泳都行`,`每天走 8000 到 10000 步，比多练一小时更管用`,`睡够 7 小时，睡不够会更饿、更难瘦`]
  :[`力量训练每周 2 到 3 次，有氧 2 次`,`每天走 7000 步以上`];
 const eat=P.goal==='bulk'?[`主食：米饭、燕麦、红薯、全麦面包、面条，每餐都要有`,`蛋白：鸡胸肉、牛肉、鸡蛋、鱼虾、希腊酸奶、牛奶，每餐一掌心以上`,`好脂肪：坚果、牛油果、橄榄油，吃不够热量时加一把坚果最方便`,`练完 1 小时内吃一顿碳水 + 蛋白，比如米饭配鸡肉，或者香蕉加一杯牛奶`,`一天吃 4 到 5 顿，吃不下就加一杯奶昔`]
  :P.goal==='cut'?[`每餐盘子一半是蔬菜，四分之一是蛋白，四分之一是主食`,`蛋白优先：鸡胸、鱼虾、鸡蛋、瘦牛肉、豆腐、无糖酸奶，能让你不容易饿`,`主食选粗粮：燕麦、糙米、红薯、玉米，放在训练前后吃`,`少油炸、少奶茶和含糖饮料，零食换成水果或者无糖酸奶`,`每天喝够水，饿的时候先喝一杯`]
  :[`三餐规律，每餐都有蛋白、主食和蔬菜`,`少喝含糖饮料`];
 const per=n=>Math.round(P.kcal*n/10)*10;
 o.innerHTML=`<div class="gplan"><h4 style="margin-top:0">${G}计划${P.goal!=='keep'?`：${r1(P.w)} → ${r1(P.tw)} kg`:''}</h4>
 <div class="pbig"><div><small>每天吃</small><b>${P.kcal}</b><small>千卡</small></div>${P.goal!=='keep'?`<div><small>预计需要</small><b>${P.weeks} 周</b><small>约 ${mo}达到</small></div><div><small>每周${dir}</small><b>${P.rate<.3?P.rate.toFixed(2):r1(P.rate)} kg</b><small>左右</small></div>`:''}<div><small>蛋白 / 碳水 / 脂肪</small><b style="font-size:18px">${P.g.protein} / ${P.g.carbs} / ${P.g.fat}</b><small>克</small></div></div>
 ${P.notes.map(n=>`<p class="warn">${esc(n)}</p>`).join('')}
 <p class="note">基础代谢约 ${Math.round(P.bmr)} 千卡，按每周练 ${P.days} 次、每次 ${P.mins} 分钟，每天大约消耗 ${Math.round(P.tdee)} 千卡。${P.bfEnd?`达到目标时，体脂预计在 ${P.bfEnd.toFixed(1)}% 左右。`:''}${P.f?'女性的增减速度、最低热量和蛋白量都按女性标准算。':'按男性标准计算。'}</p>
 <h4>每餐大概这样分</h4><ul><li>早餐 ${per(.25)} 千卡 · 午餐 ${per(.3)} 千卡 · 晚餐 ${per(.3)} 千卡 · 加餐 ${per(.15)} 千卡</li><li>每天喝水 ${r1(P.g.water/1000)} 升左右</li></ul>
 <h4>吃什么</h4><ul>${eat.map(x=>`<li>${x}</li>`).join('')}</ul>
 <h4>怎么练</h4><ul>${train.map(x=>`<li>${x}</li>`).join('')}</ul>
 <div class="row" style="margin-top:14px"><button id="planUse" class="red">设为我的每日目标</button><button id="planAI" class="ghost">AI 帮我配一天的菜单</button></div>
 <div id="planMenu"></div>
 <p class="note">这是根据常见公式估算的，每个人情况不同。按计划吃 2 到 3 周后，看看体重变化，再回来调整。</p></div>`;
 $('planUse').onclick=()=>{S.profile.goals={...S.profile.goals,...P.g};saveProfile();renderGoals();renderDay();toast('已经设为每日目标，首页圆环也更新了')};
 $('planAI').onclick=planMenu;
 }
async function planMenu(){const P=goalPlan;if(!P)return;const box=$('planMenu'),btn=$('planAI');btn.disabled=true;box.innerHTML='<p class="note">正在配菜单…</p>';
 try{const r=await askJSON(`你是营养师。为一位${P.f?'女性':'男性'}（体重 ${P.w} kg，目标：${{bulk:'增肌',cut:'减脂',keep:'保持'}[P.goal]}）配一天的中式家常菜单。每天总量：${P.kcal} 千卡，蛋白质 ${P.g.protein} g，碳水 ${P.g.carbs} g，脂肪 ${P.g.fat} g。分早餐、午餐、晚餐、加餐。食材要在中国超市容易买到，做法简单。返回 JSON：{"meals":[{"name":"早餐","foods":[{"name":"食物","amount":"份量（克）"}],"kcal":数字,"protein":数字}],"tips":["一句提示"]}`);
  const ms=Array.isArray(r?.meals)?r.meals:[];if(!ms.length)throw{message:'没有生成菜单'};
  box.innerHTML=`<h4>一天的菜单</h4>`+ms.map(m=>`<p style="margin:8px 0"><b>${esc(m.name)}</b>（约 ${r0(num(m.kcal))} 千卡，蛋白 ${r0(num(m.protein))} g）<br>${(Array.isArray(m.foods)?m.foods:[]).map(x=>esc(x.name)+' '+esc(x.amount)).join('、')}</p>`).join('')+(Array.isArray(r.tips)&&r.tips.length?`<ul>${r.tips.slice(0,3).map(t=>`<li>${esc(t)}</li>`).join('')}</ul>`:'')}
 catch(e){box.innerHTML=`<p class="warn">${esc(e?.message||'生成失败')}，稍后再试。</p>`}
 btn.disabled=false}
$('calc').addEventListener('click',()=>{for(const[id,k]of Object.entries(BODY))if(id[0]==='g'){const el=$(id);S.profile[k]=el.type==='number'?(el.value.trim()===''?'':num(el.value)):el.value}saveProfile();fillBody();
 const P=makePlan();showPlan(P);$('planOut').scrollIntoView({block:'start',behavior:'smooth'})});
