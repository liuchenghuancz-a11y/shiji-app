/* Kitty lying on the ring */
/* ---------- lying kitty ---------- */
let lyT=null,lyN=0;
$('lying').addEventListener('click',()=>{
 const el=$('lying'),acts=['poke','roll','stretch'],a=acts[lyN++%3];
 const d=S.date,q=quarters(d),g=S.profile.goals,burned=(S.acts[d]||[]).reduce((x,y)=>x+num(y.kcal),0),left=r0(num(g.kcal)+burned-sum(dayEntries(d)).kcal);
 const lines=[['喵~ 还没吃东西呢','先去吃点好的吧'],['喵！开了个好头','继续加油'],['一半啦，喵呜','蛋白质别忘了'],['快到了喵','再来一点点'],['今天吃饱啦','摸摸肚子，喵']][q];
 const extra=left>0?`还可以吃 ${left} 千卡`:left<0?`超出 ${-left} 千卡，喵…`:'刚刚好';
 const msg=[lines[0],lines[1],extra,'呼噜呼噜…','别戳我啦喵'][lyN%5];
 el.classList.remove('poke','roll','stretch');void el.offsetWidth;el.classList.add('awake',a);
 $('lbub').textContent=msg;$('lbub').classList.add('on');
 try{navigator.vibrate?.(20)}catch(e){}
 clearTimeout(lyT);lyT=setTimeout(()=>{el.classList.remove('awake','poke','roll','stretch');$('lbub').classList.remove('on')},2600);
});
