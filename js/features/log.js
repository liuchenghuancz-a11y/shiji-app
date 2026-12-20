/* Logging a meal: photo, AI recognition, draft editor */
/* ---------- log ---------- */
let picBlob=null;
async function setPic(f){if(!f)return false;try{picBlob=await shrink(f);$('picPrev').src=URL.createObjectURL(picBlob);$('picPrev').hidden=false;$('picClr').hidden=false;return true}catch(err){toast('照片读取失败');return false}}
$('pic').addEventListener('change',e=>setPic(e.target.files?.[0]));
$('picBtn').addEventListener('click',()=>$('pic').click());
$('camBtn3').addEventListener('click',()=>{$('cam').value='';$('cam').click()});
$('camBtn').addEventListener('click',()=>{$('camAny').value='';$('camAny').click()});
const onShot=async e=>{const ok=await setPic(e.target.files?.[0]);if(!ok)return;go('log',1);
 if(AI&&lim.images){$('analyze').click()}else{$('anStatus').textContent=AI?'当前不支持识别照片，请在上面用文字描述一下。':'AI 是付费功能，暂时不开放，请手动填写。'}};
$('cam').addEventListener('change',onShot);$('camAny').addEventListener('change',onShot);
$('picClr').addEventListener('click',()=>{picBlob=null;$('pic').value='';$('picPrev').hidden=true;$('picClr').hidden=true});
function shrink(file){return new Promise((res,rej)=>{const img=new Image();img.onload=()=>{const m=1024,s=Math.min(1,m/Math.max(img.width,img.height)),c=document.createElement('canvas');c.width=Math.round(img.width*s);c.height=Math.round(img.height*s);c.getContext('2d').drawImage(img,0,0,c.width,c.height);c.toBlob(b=>b?res(b):rej(),'image/jpeg',.85)};img.onerror=rej;img.src=URL.createObjectURL(file)})}

const NUTK=['kcal','protein','carbs','fat','fiber','sugar','salt'];
function fromPer100(name,amount,grams,p){const f=num(grams)/100,o={name,amount,grams:r0(grams),per100:{}};for(const k of NUTK){o.per100[k]=num(p?.[k]);o[k]=k==='kcal'?r0(o.per100[k]*f):r1(o.per100[k]*f)}return o}
$('analyze').addEventListener('click',async()=>{
 const desc=$('desc').value.trim();
 if(!desc&&!picBlob)return toast('先写一下吃了什么，或者加张照片');
 const opts={modelTier:'default'};
 if(picBlob){if(lim.images)opts.images=[picBlob];else if(!desc)return toast('当前不支持识别照片，请用文字描述');}
 const st=$('anStatus');$('analyze').disabled=true;st.innerHTML='<span class="busy">AI 正在识别…</span>';S.draftSrc=[];
 try{
  const v=await askJSON(`你是专业营养师，熟悉中国和欧洲常见食物、菜肴和超市包装食品。根据用户的描述${opts.images?'和照片':''}，拆分出每一样食物，估计合理份量（描述没写份量就按成年人常见一人份），并估算营养。
如果${opts.images?'照片里':'描述的'}是带包装的商品（零食、饮料、酸奶、速食等），把 packaged 设为 true，并尽量读出包装上的品牌、品名、口味/规格、净含量、条形码数字；如果包装上能看到营养成分表，把每100克（或每100毫升）的数值填进 label（盐按"食盐"克数，只写钠就换算：盐=钠毫克×2.5/1000）。
用户描述：${desc||'（只有照片）'}
只返回 JSON：{"packaged":布尔,"product":{"brand":"","name":"","variant":"","net":"净含量如 150g","barcode":"","language":"包装文字的语言"},"label":{"kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"salt":数字} 或 null,"items":[...],"note":"一句话说明估算依据或提醒"}。${NUT_SCHEMA}。`,opts);
  let items=Array.isArray(v?.items)?v.items.map(i=>({name:i.name,amount:i.amount,grams:r0(i.grams),kcal:r0(i.kcal),protein:r1(i.protein),carbs:r1(i.carbs),fat:r1(i.fat),fiber:r1(i.fiber),sugar:r1(i.sugar),salt:r1(i.salt)})):[];
  let note=String(v?.note||'');
  const pr=v?.product||{},pname=[pr.brand,pr.name,pr.variant].filter(Boolean).join(' ').trim();
  if(v?.packaged&&pname){
   const grams0=r0(items[0]?.grams)||parseFloat(pr.net)||100;
   if(lim.webSearch){
    st.innerHTML=`<span class="busy">${esc('认出是「'+pname+'」，正在网上查它的营养成分表…')}</span>`;
    try{
     const w=await askJSON(`在网上查找这款包装食品的官方营养成分表：品牌「${pr.brand||''}」，品名「${pr.name||''}」，口味/规格「${pr.variant||''}」，净含量「${pr.net||''}」${pr.barcode?`，条形码 ${pr.barcode}`:''}。优先用品牌官网、超市网站（如 Rohlik、Kosik、Tesco、Albert、天猫、京东）或 Open Food Facts 上同一款产品的数据。
只返回 JSON：{"found":布尔,"name":"产品中文名（保留品牌）","per":"100g 或 100ml","per100":{"kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"salt":数字},"package_grams":整包克数,"serving":{"label":"建议份量描述","grams":数字},"match":"一句话说明找到的是否是同一款、哪里不确定","sources":[{"title":"","url":"https://..."}]}`,{webSearch:true,modelTier:'default'});
     if(w?.found&&w.per100&&num(w.per100.kcal)>0){
      const g=num(w.package_grams)||num(w.serving?.grams)||grams0;
      items=[fromPer100(w.name||pname,num(w.package_grams)?`整包 ${r0(g)}克`:`${r0(g)}克`,g,w.per100)];
      note=`联网找到的营养表（每${w.per||'100g'}）：${r0(w.per100.kcal)} 千卡，蛋白质 ${r1(w.per100.protein)}g。默认按${num(w.package_grams)?'整包':'一份'}计算，只吃了一部分就改「克」。${w.match?' '+w.match:''}`;
      S.draftSrc=(Array.isArray(w.sources)?w.sources:[]).filter(x=>/^https:\/\//.test(x?.url||'')).slice(0,4);
     }else throw 0;
    }catch(e){
     if(v.label&&num(v.label.kcal)>0){items=[fromPer100(pname,`${r0(grams0)}克`,grams0,v.label)];note='网上没找到这款产品，已按包装上拍到的营养成分表计算，请核对克数。'}
     else note='网上没找到这款产品的营养表，下面是 AI 估算值，建议拍一张包装背面的营养成分表再识别一次。';
    }
   }else if(v.label&&num(v.label.kcal)>0){items=[fromPer100(pname,`${r0(grams0)}克`,grams0,v.label)];note='已按包装上的营养成分表计算（当前不支持联网搜索），请核对克数。'}
  }
  if(!items.length)throw{message:'没识别出食物，换个说法试试'};
  S.draft=items;S.draftNote=note;renderDraft();st.textContent='';
  if(innerWidth<=760)$('draftBox').scrollIntoView({behavior:'smooth',block:'start'});
 }catch(e){st.textContent='识别失败：'+(e.message||'请稍后再试')}
 $('analyze').disabled=false;
});
$('manual').addEventListener('click',()=>{S.draft.push({name:'',amount:'',kcal:0,protein:0,carbs:0,fat:0,fiber:0,sugar:0,salt:0});S.draftNote='';renderDraft()});
const DF=[['name','食物',''],['amount','份量',''],['grams','克','num'],['kcal','千卡','num'],['protein','蛋白','num'],['carbs','碳水','num'],['fat','脂肪','num'],['fiber','纤维','num'],['sugar','糖','num'],['salt','盐','num']];
function renderDraft(){
 if(!S.draft.length){$('draftBox').innerHTML='';return}
 const t=sum(S.draft);
 $('draftBox').innerHTML=`<div class="card"><h3 style="margin-top:0">核对一下</h3><div class="scroll"><table class="ed"><thead><tr>${DF.map(f=>`<th>${f[1]}</th>`).join('')}<th></th></tr></thead><tbody>${S.draft.map((it,i)=>`<tr>${DF.map(([k,n,c])=>`<td class="${c}"><input id="d-${i}-${k}" data-i="${i}" data-k="${k}" value="${esc(it[k]??'')}" aria-label="${n}" ${c?'inputmode="decimal"':''}></td>`).join('')}<td><button class="x" data-rm="${i}" aria-label="删除这一行">×</button></td></tr>`).join('')}</tbody></table></div>
 <p class="nut" id="draftSum"></p>${S.draftNote?`<p class="note">${esc(S.draftNote)}</p>`:''}${S.draftSrc?.length?`<p class="src">来源：${S.draftSrc.map(x=>`<a href="${esc(x.url)}" target="_blank" rel="noopener">${esc(x.title||x.url)}</a>`).join('')}</p>`:''}
 <div class="row"><button id="saveDraft" class="red">保存到${esc($('meal').value)}</button><button id="addRow" class="ghost">+ 加一行</button><button id="clrDraft" class="ghost">清空</button></div></div>`;
 drawDraftSum();
}
function drawDraftSum(){const t=sum(S.draft),e=$('draftSum');if(e)e.innerHTML=`<span>合计 <b>${r0(t.kcal)}</b> 千卡</span>`+NK.map(([k,n,u,c])=>`<span><i class="dot" style="background:var(${c})"></i>${n} <b>${r1(t[k])}</b>${u}</span>`).join('')}
$('draftBox').addEventListener('input',e=>{const i=e.target.dataset.i,k=e.target.dataset.k;if(i==null)return;const row=S.draft[i];row[k]=DF.find(f=>f[0]===k)[2]?num(e.target.value):e.target.value;
 if(k==='grams'&&row.per100){const f=num(row.grams)/100;for(const n of NUTK){row[n]=n==='kcal'?r0(row.per100[n]*f):r1(row.per100[n]*f);const el=$(`d-${i}-${n}`);if(el)el.value=row[n]}}
 else if(NUTK.includes(k))delete row.per100;
 drawDraftSum()});
$('draftBox').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.rm!=null){S.draft.splice(+b.dataset.rm,1);renderDraft()}
 else if(b.id==='addRow'){S.draft.push({name:'',amount:'',kcal:0,protein:0,carbs:0,fat:0,fiber:0,sugar:0,salt:0});renderDraft()}
 else if(b.id==='clrDraft'){S.draft=[];S.draftSrc=[];renderDraft()}
 else if(b.id==='saveDraft'){const items=S.draft.filter(x=>String(x.name).trim());if(!items.length)return toast('至少填一个食物名');addEntries(items,$('meal').value);toast(`已记到${$('meal').value}`);S.draft=[];S.draftSrc=[];$('desc').value='';$('picClr').click();renderDraft();go('today',1)}
});
$('meal').addEventListener('change',()=>{const b=$('saveDraft');if(b)b.textContent='保存到'+$('meal').value});
