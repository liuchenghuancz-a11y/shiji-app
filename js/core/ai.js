/* AI: calls our own /api/ai backend with the user's access code */
/* ---------- AI ---------- */
const AIC_KEY='shiji-aicode';
function imgToData(b){return new Promise((ok,no)=>{const u=URL.createObjectURL(b),im=new Image();
 im.onload=()=>{const s=Math.min(1,1568/Math.max(im.naturalWidth,im.naturalHeight));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(im.naturalWidth*s));c.height=Math.max(1,Math.round(im.naturalHeight*s));c.getContext('2d').drawImage(im,0,0,c.width,c.height);URL.revokeObjectURL(u);ok(c.toDataURL('image/jpeg',.85))};
 im.onerror=()=>{URL.revokeObjectURL(u);no({message:'这张照片读不出来，换一张试试'})};im.src=u})}
function needCode(msg){$('aiCodeMsg').textContent=msg;go('goals');setTimeout(()=>{$('aiCodeCard').scrollIntoView({block:'center',behavior:'smooth'});$('aiCode').focus()},200)}
const remoteAI={
 async limits(){return{images:true,webSearch:true}},
 async json(prompt,opts={}){
  const code=localStorage.getItem(AIC_KEY)||'';
  if(!code){needCode('先填上 AI 使用码');throw{message:'先在「我的」里填 AI 使用码'}}
  const images=[];for(const b of(opts.images||[]))images.push(typeof b==='string'?b:await imgToData(b));
  let r,j={};
  try{r=await fetch('/api/ai',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code,prompt,images,webSearch:!!opts.webSearch})})}
  catch(e){throw{message:'连不上网络，稍后再试'}}
  try{j=await r.json()}catch(e){}
  if(r.ok&&j&&'data'in j)return j.data;
  if(r.status===404&&!j.error)throw{message:'这个网址没有 AI 后台，请用 Vercel 的网址打开'};
  if(j.reason==='no_code'||j.reason==='bad_code'){needCode('使用码不对，请检查一下');throw{message:'使用码不对，请检查一下'}}
  if(j.reason==='off'){needCode('这个使用码已经被关闭');throw{message:'这个使用码已经被关闭'}}
  if(j.reason==='daily')throw{message:'今天的 AI 次数用完了，明天再来'};
  throw{message:j.error||'AI 请求失败'};
 }
};
function initCodeCard(){
 $('aiCodeCard').hidden=false;$('aiCode').value=localStorage.getItem(AIC_KEY)||'';
 $('aiCodeMsg').textContent=$('aiCode').value?'已填好使用码，可以使用 AI':'还没填使用码，AI 功能用不了';
 $('aiCodeSave').addEventListener('click',()=>{const v=$('aiCode').value.trim();if(v)localStorage.setItem(AIC_KEY,v);else localStorage.removeItem(AIC_KEY);
  $('aiCodeMsg').textContent=v?'已保存，可以使用 AI':'已清空使用码';toast(v?'已保存，可以使用 AI':'已清空使用码')});
}
async function initAI(){AI=remoteAI;lim=await AI.limits();$('wsWrap').style.display='block';initCodeCard()}
function localCtx(){const c=String(S.profile?.city??'布拉格').trim();if(!c)return '';
 const cz=/布拉格|捷克|布尔诺|prag|praha|czech|česk|brno|ostrava|plzeň|plzen/i.test(c);
 return `\n\n背景：用户住在${c}${cz&&!/捷克|czech|česk/i.test(c)?'（捷克）':''}。识别、查询食物和推荐吃什么时，优先按当地常见的食物理解：当地餐厅、面包店、快餐和外卖的常见做法与份量`+(cz?`（例如 svíčková、guláš、knedlíky、smažený sýr、řízek、chlebíčky、kolache、trdelník、párek v rohlíku）`:'')+`，以及当地超市卖的包装食品`+(cz?`（Albert、Lidl、Billa、Kaufland、Penny、Tesco、Globus、Rohlik.cz 等；包装上的捷克语、德语要能看懂，营养表一般按每 100 g 标注）`:'')+`。联网搜索时先查当地网站`+(cz?`（如 kaloricketabulky.cz、超市官网、rohlik.cz）`:'')+`，查不到再查别的。推荐菜谱和食材时，尽量用在当地容易买到的东西。`}
async function askJSON(prompt,opts={}){
 if(!AI)throw{message:'AI 是付费功能，暂时不开放'};
 prompt+=localCtx();
 if(LI>=0)prompt+=`\n\n重要：所有给用户看的文字（食物名称、份量描述、说明、建议、步骤、提示等）都必须用${LANG==='en'?'English':'Czech (čeština)'}写；JSON 键名和数字保持不变。`;
 try{return await AI.json(prompt,opts)}
 catch(e){throw{message:e?.message||'AI 请求失败'}}
}
const NUT_SCHEMA='每样食物字段：name(中文名), amount(份量描述，如"1碗约200克"), grams(估计克数), kcal, protein, carbs, fat, fiber, sugar(添加糖+天然糖), salt(食盐当量)，以上单位均为克，数字保留1位小数';
