/* Tab navigation */
/* ---------- tabs ---------- */
function go(t,push){if(!document.querySelector(`[data-tab="${t}"]`))t='today';const was=S.tab;S.tab=t;document.body.dataset.tab=t;
 document.querySelectorAll('section[data-tab]').forEach(s=>s.classList.toggle('on',s.dataset.tab===t));
 const nt=t==='food'?'log':t;document.querySelectorAll('#tabs a').forEach(a=>{const on=a.dataset.t===nt;a.classList.toggle('on',on);on?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current')});
 if(location.hash.slice(1)!==t){if(push)history.pushState(null,'','#'+t);else history.replaceState(null,'','#'+t)}
 if(was&&was!==t&&!(was==='log'&&t==='food'||was==='food'&&t==='log'))scrollTo(0,0);
 if(t==='log'&&!S.draft.length&&!S.mealPick)$('meal').value=curMeal();S.mealPick=null;}
addEventListener('hashchange',()=>go(location.hash.slice(1)));
