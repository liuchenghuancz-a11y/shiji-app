/* Supermarket product browser */
/* ---------- 布拉格超市商品（本地数据，不需要 AI） ---------- */
const MK_CATS=[['all','全部'],['snack','咸味零食'],['sweet','巧克力和糖果'],['bisc','饼干蛋糕'],['drink','饮料'],['dairy','奶制品'],['bread','面包'],['meat','肉和香肠'],['cereal','早餐谷物'],['meal','速食和酱料'],['other','其他']];
let mkCat='all';
const mkNorm=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
const MK_IDX=MK.p.map(p=>mkNorm(p[0]+' '+p[1]));
function mkRender(){
 const q=mkNorm($('mkQ').value).trim().split(/\s+/).filter(Boolean),ci=MK.c.indexOf(mkCat),res=[];
 for(let i=0;i<MK.p.length&&res.length<40;i++){const p=MK.p[i];if(mkCat!=='all'&&p[5]!==ci)continue;if(q.length&&!q.every(w=>MK_IDX[i].includes(w)))continue;res.push(i)}
 const box=$('mkList');box.replaceChildren();
 if(!res.length){const e=document.createElement('p');e.className='note';e.textContent='没找到这个商品，试试品牌名或捷克语名字。';box.append(e);return}
 for(const i of res){const p=MK.p[i],b=document.createElement('button');b.type='button';b.className='mki';
  const s=document.createElement('span'),n=document.createElement('b'),m=document.createElement('small'),k=document.createElement('em');
  n.textContent=p[0];m.textContent=[p[1],p[2],p[6]].filter(Boolean).join(' · ');k.textContent=Math.round(p[7])+' 千卡/100克';
  s.append(n,m);b.append(s,k);b.addEventListener('click',()=>mkOpen(i));box.append(b)}
}
function mkOpen(i){const p=MK.p[i],por=[];
 if(p[3]>0)por.push({label:'一整包'+(p[2]?' '+p[2]:''),grams:p[3]});
 if(p[4]>0&&p[4]!==p[3])por.push({label:'一份',grams:p[4]});
 por.push({label:'100 克',grams:100});
 renderFood({name:p[0]+(p[1]?'（'+p[1]+'）':''),per:'100克',kcal:p[7],protein:p[8],carbs:p[9],fat:p[10],fiber:p[11],sugar:p[12],sodium:p[13]*400,
  highlights:p[6]?p[6].split(', '):[],gi:false,portions:por,sources:[{title:'Open Food Facts',url:'https://world.openfoodfacts.org/product/'+p[14]}]});
 $('fOut').scrollIntoView({behavior:'smooth',block:'start'})}
for(const[c,l]of MK_CATS){if(c!=='all'&&!MK.p.some(p=>p[5]===MK.c.indexOf(c)))continue;const b=document.createElement('button');b.type='button';b.className='chip mkc';b.textContent=l;b.setAttribute('aria-pressed',c===mkCat);
 b.addEventListener('click',()=>{mkCat=c;for(const x of $('mkCats').children)x.setAttribute('aria-pressed',x===b);mkRender()});$('mkCats').append(b)}
$('mkQ').addEventListener('input',mkRender);mkRender();
