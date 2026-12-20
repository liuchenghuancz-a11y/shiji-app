/* Daily nutrition goals */
/* ---------- goals ---------- */
const GF=[['kcal','热量（千卡）'],['protein','蛋白质（克）'],['carbs','碳水（克）'],['fat','脂肪（克）'],['fiber','膳食纤维（克）'],['sugar','糖上限（克）'],['salt','盐上限（克）'],['water','喝水目标（毫升）']];
function renderGoals(){if($('goalFields').contains(document.activeElement))return;$('goalFields').innerHTML=GF.map(([k,n])=>`<div><label for="g-${k}">${n}</label><input id="g-${k}" type="number" inputmode="decimal" value="${r1(S.profile.goals[k])}"></div>`).join('')}
$('saveGoals').addEventListener('click',()=>{const g={};for(const[k]of GF){const v=num($('g-'+k).value);if(v<=0)return toast('目标要大于 0');g[k]=v}S.profile.goals=g;saveProfile();renderDay();toast('目标已保存')});
