/* Food nutrition lookup */
/* ---------- food lookup ---------- */
$('fForm').addEventListener('submit',async e=>{
 e.preventDefault();const q=$('fq').value.trim();if(!q)return;
 if(!AI){$('mkQ').value=q;mkRender();$('fOut').innerHTML='';$('mkCard').scrollIntoView({behavior:'smooth',block:'start'});return}
 const out=$('fOut');out.innerHTML='<p class="busy">正在查询…</p>';
 const opts={};const web=lim.webSearch&&$('ws').checked;if(web)opts.webSearch=true;
 try{const v=await askJSON(`你是营养数据库。用户想查询的食物：「${q}」。给出它的营养信息（以中国食物成分表或 USDA 数据为参考，菜肴按常见做法估算）。
只返回 JSON：{"name":"标准中文名","per":"100克","kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"sodium":毫克数字,"highlights":["主要的维生素或矿物质，如 维生素C 丰富"],"gi":"低/中/高 或 不适用","portions":[{"label":"常见份量描述","grams":数字}],"tips":"一两句健康建议"${web?',"sources":[{"title":"","url":"https://..."}]':''}}`,opts);
  renderFood(v);
 }catch(err){out.innerHTML=`<p class="note">${esc('查询失败：'+(err.message||''))}</p>`}
});
function renderFood(v){
 const out=$('fOut');if(!v||!v.name){out.innerHTML='<p class="note">没查到，换个名字试试。</p>';return}
 const pr=(Array.isArray(v.portions)?v.portions:[]).filter(p=>num(p.grams)>0).slice(0,5);
 const facts=[['蛋白质',v.protein,'克'],['碳水',v.carbs,'克'],['脂肪',v.fat,'克'],['膳食纤维',v.fiber,'克'],['糖',v.sugar,'克'],['盐',num(v.sodium)*2.5/1000,'克'],['钠',v.sodium,'毫克']];
 const src=(Array.isArray(v.sources)?v.sources:[]).filter(s=>/^https:\/\//.test(s?.url||''));
 out.innerHTML=`<div class="card"><div class="row" style="align-items:flex-end"><div><h3 style="margin:0">${esc(v.name)}</h3><span class="note">每${esc(v.per||'100克')}</span></div><div style="text-align:right;flex:0 0 auto"><span class="big">${r0(v.kcal)}</span> 千卡</div></div>
 <div class="fact">${facts.map(([n,x,u])=>`<div><b>${r1(x)}</b><span>${n}（${u}）</span></div>`).join('')}</div>
 ${Array.isArray(v.highlights)&&v.highlights.length?`<div class="chips" style="margin-bottom:10px">${v.highlights.slice(0,6).map(h=>`<span class="chip">${esc(h)}</span>`).join('')}</div>`:''}
 ${v.gi===false?'':`<p class="note">升糖指数：${esc(v.gi||'未知')}</p>`}${v.tips?`<p>${esc(v.tips)}</p>`:''}
 <h3>记到今天</h3>
 <div class="row"><div><label for="fPor">份量</label><select id="fPor">${pr.map((p,i)=>`<option value="${i}">${esc(p.label)}（${r0(p.grams)}克）</option>`).join('')}<option value="c">自定义克数</option></select></div>
 <div><label for="fG">克数</label><input id="fG" type="number" inputmode="decimal" value="${pr[0]?r0(pr[0].grams):100}"></div>
 <div><label for="fMeal">餐次</label><select id="fMeal">${MEALS.map(m=>`<option ${m===curMeal()?'selected':''}>${m}</option>`).join('')}</select></div>
 <button id="fAdd" class="red">加入</button></div>
 ${src.length?`<p class="src">来源：${src.slice(0,4).map(s=>`<a href="${esc(s.url)}" target="_blank" rel="noopener">${esc(s.title||s.url)}</a>`).join('')}</p>`:''}</div>`;
 $('fPor').addEventListener('change',e=>{if(e.target.value!=='c')$('fG').value=r0(pr[+e.target.value].grams)});
 $('fAdd').addEventListener('click',()=>{const g=num($('fG').value);if(g<=0)return toast('填一下克数');const f=g/100,sel=$('fPor').value;
  addEntries([{name:v.name,amount:(sel!=='c'&&pr[+sel]?pr[+sel].label+'，':'')+r0(g)+'克',grams:g,kcal:v.kcal*f,protein:v.protein*f,carbs:v.carbs*f,fat:v.fat*f,fiber:v.fiber*f,sugar:v.sugar*f,sodium:v.sodium*f}],$('fMeal').value,ymd(new Date()));
  toast(`已把「${v.name}」记到今天${$('fMeal').value}`)});
}
