/* Pantry and recipe suggestions */
/* ---------- cook ---------- */
function renderPantry(){
 const p=S.profile.pantry;
 $('pantry').innerHTML=p.length?p.map((x,i)=>`<button class="chip" data-pi="${i}" aria-label="移除 ${esc(x)}">${esc(x)}<span class="del">×</span></button>`).join('')+'<button class="chip" id="pClr" style="border-style:dashed">全部清空</button>':'<span class="note">还没有食材，例如：鸡胸肉、西兰花、鸡蛋、番茄、豆腐。</span>';
}
$('ingForm').addEventListener('submit',e=>{e.preventDefault();const v=$('ing').value.split(/[,，、\s]+/).map(s=>s.trim()).filter(Boolean);if(!v.length)return;
 const set=new Set(S.profile.pantry);v.forEach(x=>set.add(x.slice(0,30)));S.profile.pantry=[...set].slice(0,60);$('ing').value='';saveProfile();renderPantry()});
$('pantry').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const prev=[...S.profile.pantry];if(b.id==='pClr')S.profile.pantry=[];else S.profile.pantry.splice(+b.dataset.pi,1);saveProfile();renderPantry();
 toast(b.id==='pClr'?'已清空食材':'已移除 '+prev[+b.dataset.pi],()=>{S.profile.pantry=prev;saveProfile();renderPantry()})});
let lastRecipes=[];
$('cook').addEventListener('click',async()=>{
 const p=S.profile.pantry;if(!p.length)return toast('先添加几样食材');
 const t=sum(dayEntries(ymd(new Date()))),g=S.profile.goals;
 const remain=$('cRemain').checked?`用户今天还差约 ${r0(g.kcal-t.kcal)} 千卡、蛋白质 ${r0(g.protein-t.protein)} 克（负数表示已超），推荐时请考虑。`:'';
 $('cook').disabled=true;$('cStatus').innerHTML='<span class="busy">正在想菜谱…</span>';$('recipes').innerHTML='';
 try{const v=await askJSON(`你是会做家常菜、懂营养的厨师。用户手边的食材：${p.join('、')}。目标：${$('cGoal').value}；时间：${$('cTime').value} 分钟以内；${$('cPpl').value} 人份；口味/忌口：${$('cTaste').value||'无'}。${remain}
推荐 3 道可以做的菜，尽量只用已有食材，可额外使用油盐酱醋等常见调料；如果必须买其他食材，放在 extra 里且尽量少。
只返回 JSON：{"recipes":[{"name":"菜名","why":"一句话说明为什么适合","time":分钟数字,"difficulty":"简单/中等","uses":["用到的已有食材"],"extra":["需要额外准备的"],"ingredients":["食材+用量，如 鸡胸肉 200克"],"steps":["步骤"],"per_serving":{"kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"salt":盐克数}}]}`,{modelTier:'default'});
  lastRecipes=(Array.isArray(v?.recipes)?v.recipes:[]).slice(0,4);
  if(!lastRecipes.length)throw{message:'没有得到菜谱，再试一次'};
  try{localStorage.setItem('shiji-recipes',JSON.stringify(lastRecipes))}catch(e){}
  renderRecipes();
  $('cStatus').textContent='';
 }catch(e){$('cStatus').textContent='推荐失败：'+(e.message||'')}
 $('cook').disabled=false;
});
function renderRecipes(){
  $('recipes').innerHTML=lastRecipes.map((r,i)=>{const n=r.per_serving||{};return `<article class="card rc"><h4>${esc(r.name)}</h4><div class="meta">${r0(r.time)} 分钟 · ${esc(r.difficulty||'')} · 每人份 ${r0(n.kcal)} 千卡</div><p>${esc(r.why||'')}</p>
  <div class="nut">${NK.map(([k,nm,u,c])=>`<span><i class="dot" style="background:var(${c})"></i>${nm} <b>${r1(n[k])}</b>${u}</span>`).join('')}</div>
  <p class="note">食材：${esc((r.ingredients||[]).join('，'))}</p>${(r.extra||[]).length?`<p class="note">需要另买：${esc(r.extra.join('、'))}</p>`:''}
  <ol>${(r.steps||[]).map(s=>`<li>${esc(s)}</li>`).join('')}</ol>
  <div class="row"><select id="rm-${i}" aria-label="餐次">${MEALS.map(m=>`<option ${m===curMeal()?'selected':''}>${m}</option>`).join('')}</select><button class="red sm" data-eat="${i}">吃了这道，记到今天</button></div></article>`}).join('');
}
try{const r=JSON.parse(localStorage.getItem('shiji-recipes')||'[]');if(Array.isArray(r))lastRecipes=r.slice(0,4)}catch(e){}
$('recipes').addEventListener('click',e=>{const b=e.target.closest('[data-eat]');if(!b)return;const i=+b.dataset.eat,r=lastRecipes[i],n=r.per_serving||{},m=$('rm-'+i).value;
 addEntries([{name:r.name,amount:'1人份',...n}],m,ymd(new Date()));toast(`已把「${r.name}」记到今天${m}`)});
