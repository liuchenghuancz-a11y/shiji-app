/* Theme colour and pattern */
/* ---------- theme ---------- */
const COLORS=[['#e2412b','番茄红'],['#f07a1a','橘子橙'],['#3f8f5a','抹茶绿'],['#1f9e9a','薄荷青'],['#2f7fd0','海盐蓝'],['#e0577f','樱花粉'],['#7a4fc4','葡萄紫'],['#9a6b4f','奶茶棕'],['#3a4150','夜空灰']];
const PATS=[['solid','纯色'],['dots','圆点'],['stripes','条纹'],['paws','猫爪印'],['grid','格子'],['glow','柔光']];
function curTheme(){const t=S.profile.theme||{};let c=/^#[0-9a-f]{6}$/i.test(t.c||'')?t.c:null,pt=PATS.some(x=>x[0]===t.p)?t.p:null;
 if(!c||!pt){try{const l=JSON.parse(localStorage.getItem('shiji-theme')||'{}');c=c||(/^#[0-9a-f]{6}$/i.test(l.c||'')?l.c:null);pt=pt||(PATS.some(x=>x[0]===l.p)?l.p:null)}catch(e){}}
 return{c:c||'#e2412b',p:pt||'solid'}}
function applyTheme(){const t=curTheme();document.documentElement.style.setProperty('--th',t.c);document.querySelector('.band').dataset.pat=t.p;
 try{localStorage.setItem('shiji-theme',JSON.stringify(t))}catch(e){}
 $('swatches').innerHTML=COLORS.map(([c,n])=>`<button style="background:${c}" data-c="${c}" class="${c===t.c?'on':''}" aria-label="${n}" title="${n}"></button>`).join('');
 $('pats').innerHTML=PATS.map(([k,n])=>`<button data-pat="${k}" class="${k===t.p?'on':''}">${n}</button>`).join('');
 if(document.activeElement!==$('thC'))$('thC').value=t.c;
 document.querySelector('meta[name=theme-color]')?.setAttribute('content',t.c);}
function setTheme(ch){S.profile.theme={...curTheme(),...ch};applyTheme();saveProfile()}
$('swatches').addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(b)setTheme({c:b.dataset.c})});
$('pats').addEventListener('click',e=>{const b=e.target.closest('[data-pat]');if(b)setTheme({p:b.dataset.pat})});
$('thC').addEventListener('input',e=>{document.documentElement.style.setProperty('--th',e.target.value)});
$('thC').addEventListener('change',e=>setTheme({c:e.target.value}));
