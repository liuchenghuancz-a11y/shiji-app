/* Shared helpers, constants, app state, toast */
const $=i=>document.getElementById(i);
const MEAL_OPEN=new Set((()=>{try{return JSON.parse(localStorage.getItem('shiji-meal-open')||'[]')}catch(e){return[]}})());
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const num=v=>{const n=parseFloat(v);return isFinite(n)?n:0};
const r0=v=>Math.round(num(v));
const r1=v=>Math.round(num(v)*10)/10;
const ymd=d=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;
const pd=s=>{const[a,b,c]=s.split('-').map(Number);return new Date(a,b-1,c)};
const addD=(s,n)=>{const d=pd(s);d.setDate(d.getDate()+n);return ymd(d)};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,7);
const MEALS=['早餐','上午加餐','午餐','下午加餐','晚餐','夜宵'];
const MEAL_IC={'早餐':'#f5b400','上午加餐':'#f0a000','午餐':'#e2412b','下午加餐':'#f0a000','晚餐':'#3a7bd5','夜宵':'#6b5fc4'};
const mealOf=e=>e.meal==='加餐'?'下午加餐':e.meal;
const NK=[['protein','蛋白质','g','--p'],['carbs','碳水','g','--c'],['fat','脂肪','g','--f'],['fiber','膳食纤维','g','--fb'],['sugar','糖','g','--s'],['salt','盐','g','--sa']];
const DEF={kcal:3091,protein:190,carbs:373,fat:86.3,fiber:23,sugar:60,salt:5,water:2500};
const S={days:{},acts:{},water:{},profile:{goals:{...DEF},pantry:[]},date:ymd(new Date()),draft:[],tab:'today'};
let AI=null,lim={};

function toast(t,undo){if($('cat')?.classList.contains('on'))return;const e=$('toast');e.textContent=t;e.classList.toggle('act',!!undo);
 if(undo){const b=document.createElement('button');b.textContent='撤销';b.onclick=()=>{undo();e.classList.remove('on','act');clearTimeout(toast.t)};e.append(b)}
 e.classList.add('on');clearTimeout(toast.t);toast.t=setTimeout(()=>e.classList.remove('on','act'),undo?5000:2600)}
function setStatus(t){$('status').textContent=t}
