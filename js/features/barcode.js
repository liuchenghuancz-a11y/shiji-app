/* Barcode scanning against the product database */
/* ---------- 扫条码：拍包装上的条码，在商品库里找 ---------- */
const MK_CODE=new Map();MK.p.forEach((p,i)=>MK_CODE.set(String(p[14]),i));
function mkFindCode(c){c=String(c).replace(/\D/g,'');for(const k of[c,c.replace(/^0+/,''),'0'+c,'00'+c]){if(MK_CODE.has(k))return MK_CODE.get(k)}return -1}
function mkLoadImg(file){return new Promise((ok,no)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>{URL.revokeObjectURL(u);ok(im)};im.onerror=()=>{URL.revokeObjectURL(u);no()};im.src=u})}
function mkCanvas(im,max,rot){const s=Math.min(1,max/Math.max(im.naturalWidth,im.naturalHeight)),w=Math.round(im.naturalWidth*s),h=Math.round(im.naturalHeight*s);
 const c=document.createElement('canvas');c.width=rot?h:w;c.height=rot?w:h;const x=c.getContext('2d',{willReadFrequently:true});
 if(rot){x.translate(h/2,w/2);x.rotate(Math.PI/2);x.drawImage(im,-w/2,-h/2,w,h)}else x.drawImage(im,0,0,w,h);return c}
async function mkDecode(im){
 if('BarcodeDetector'in window){try{const d=new BarcodeDetector({formats:['ean_13','ean_8','upc_a','upc_e']});const r=await d.detect(im);if(r[0]?.rawValue)return r[0].rawValue}catch(e){}}
 const Z=window.ZXB;if(!Z)return null;
 const hints=new Map([[Z.DecodeHintType.TRY_HARDER,true],[Z.DecodeHintType.POSSIBLE_FORMATS,[Z.BarcodeFormat.EAN_13,Z.BarcodeFormat.EAN_8,Z.BarcodeFormat.UPC_A,Z.BarcodeFormat.UPC_E]]]);
 for(const max of[1400,900,2000])for(const rot of[false,true]){
  try{const c=mkCanvas(im,max,rot),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data,g=new Uint8ClampedArray(c.width*c.height);
   for(let i=0,j=0;j<g.length;i+=4,j++)g[j]=(d[i]*306+d[i+1]*601+d[i+2]*117)>>10;
   const src=new Z.RGBLuminanceSource(g,c.width,c.height);   const res=new Z.MultiFormatUPCEANReader(hints).decode(new Z.BinaryBitmap(new Z.HybridBinarizer(src)),hints);if(res?.getText())return res.getText()}catch(e){}
  await new Promise(r=>setTimeout(r,0))}
 return null}
$('mkScan').addEventListener('click',()=>$('mkCam').click());
$('mkCam').addEventListener('change',async e=>{const f=e.target.files?.[0];e.target.value='';if(!f)return;
 const msg=$('mkScanMsg');msg.textContent='正在识别条码…';
 let code=null;try{code=await mkDecode(await mkLoadImg(f))}catch(err){}
 if(!code){$('fOut').innerHTML='';msg.textContent='没认出条码。把条码拍清楚、占满画面、别反光，再试一次。';return}
 const i=mkFindCode(code);
 if(i>=0){msg.textContent='条码 '+code+'：找到了';mkOpen(i);return}
 if(!AI){$('fOut').innerHTML='';msg.textContent='条码 '+code+'：商品库里还没有这个商品。可以用上面的搜索框按名字找。';return}
 msg.textContent='条码 '+code+'：商品库里没有，正在网上查…';const out=$('fOut');out.innerHTML='<p class="busy">正在网上查这个条码…</p>';out.scrollIntoView({behavior:'smooth',block:'start'});
 try{const v=await askJSON(`在网上查找条码（EAN）为 ${code} 的包装食品，找到它包装上的营养成分表（每 100 克或 100 毫升）。只用查到的真实数据，不要猜；查不到就返回 {"name":""}。
只返回 JSON：{"name":"商品名（品牌 + 品名）","per":"100克","kcal":数字,"protein":数字,"carbs":数字,"fat":数字,"fiber":数字,"sugar":数字,"sodium":毫克数字,"highlights":["在哪些超市有卖，或主要特点"],"gi":"不适用","portions":[{"label":"一整包","grams":净含量克数}],"tips":"一两句健康建议","sources":[{"title":"","url":"https://..."}]}`,lim.webSearch?{webSearch:true}:{});
  if(!v?.name){out.innerHTML='';msg.textContent='条码 '+code+'：网上也没查到这个商品。';return}
  msg.textContent='条码 '+code+'：网上查到了';renderFood(v)}
 catch(err){out.innerHTML='';msg.textContent='查询失败：'+(err.message||'')}
});
