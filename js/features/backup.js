/* Backup codes */
/* ---------- 备份码 ---------- */
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')};
const unb64=t=>{t=t.replace(/-/g,'+').replace(/_/g,'/');const s=atob(t);const u=new Uint8Array(s.length);for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i);return u};
async function pipe(u,T){const st=new Blob([u]).stream().pipeThrough(new T('deflate-raw'));return new Uint8Array(await new Response(st).arrayBuffer())}
async function makeCode(){const raw=new TextEncoder().encode(JSON.stringify({v:1,days:S.days,acts:S.acts,water:S.water,profile:S.profile}));
 if(window.CompressionStream){try{return 'SJ1-'+b64(await pipe(raw,CompressionStream))}catch(e){}}return 'SJ0-'+b64(raw)}
async function readCode(c){c=c.replace(/\s+/g,'');const m=/^SJ([01])-([A-Za-z0-9_-]+)$/.exec(c);if(!m)throw 0;let u=unb64(m[2]);if(m[1]==='1'){if(!window.DecompressionStream)throw 0;u=await pipe(u,DecompressionStream)}
 const j=JSON.parse(new TextDecoder().decode(u));if(!j||typeof j!=='object'||typeof j.days!=='object')throw 0;return j}
$('bkMake').addEventListener('click',async()=>{const c=await makeCode();const t=$('bkCode');t.value=c;t.hidden=false;$('bkCopyRow').hidden=false;t.focus();t.select();toast('备份码已生成，复制下来存好')});
$('bkCopy').addEventListener('click',async()=>{const t=$('bkCode');try{await navigator.clipboard.writeText(t.value);toast('已复制备份码')}catch(e){t.focus();t.select();toast('请长按选中后复制')}});
$('bkLoad').addEventListener('click',async()=>{let j;try{j=await readCode($('bkIn').value)}catch(e){return toast('备份码不对，检查一下是不是完整复制了')}
 const n=Object.values(j.days||{}).reduce((a,x)=>a+(Array.isArray(x)?x.length:0),0);
 S.days=j.days||{};S.acts=j.acts||{};S.water=j.water||{};if(j.profile&&typeof j.profile==='object')S.profile={goals:{...DEF,...(j.profile.goals||{})},pantry:Array.isArray(j.profile.pantry)?j.profile.pantry:[],...pickBody(j.profile),theme:j.profile.theme};
 saveLocal();$('bkIn').value='';renderDay();renderGoals();renderPantry();renderActs();fillBody();applyTheme();toast(`已恢复 ${n} 条饮食记录`)});
