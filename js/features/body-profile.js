/* Greeting tap and body profile inputs */
/* ---------- body profile: remember once, editable ---------- */
$('cheer').addEventListener('click',()=>hello(true));$('cheer').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();hello(true)}});setInterval(()=>hello(),60000);document.addEventListener('visibilitychange',()=>{if(!document.hidden)hello(true)});
for(const[id,k]of Object.entries(BODY))$(id).addEventListener('change',e=>{const el=e.target;let v=el.type==='number'?num(el.value):el.value;if(el.type==='number'&&v<=0){if(el.value.trim()!=='')return;v=''}if(S.profile[k]===v)return;S.profile[k]=v;fillBody();saveProfile();toast('已记住，下次自动填好')});
