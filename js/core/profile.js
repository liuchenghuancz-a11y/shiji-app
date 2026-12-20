/* Body profile fields and greeting */

const BODY={gSex:'sex',gAge:'age',gH:'height',gW:'weight',gBf:'bf',gTW:'tw',gTBf:'tbf',gDays:'days',gMin:'mins',gGoal:'goal',tW:'weight',tGoal:'tGoal',pName:'name',pCity:'city'};
const BK=[...new Set(Object.values(BODY))];
function pickBody(o){const r={};for(const k of BK)if(o&&o[k]!=null&&o[k]!=='')r[k]=o[k];return r}
function fillBody(){hello();setTimeout(()=>{const ts=$('tSum');if(ts)ts.textContent=`体重 ${$('tW').value} kg · ${$('tGoal').value} · 备注`},0);for(const[id,k]of Object.entries(BODY)){const e=$(id),v=S.profile[k];if(e&&v!=null&&v!==''&&document.activeElement!==e)e.value=v}if($('planCard'))setGoalSeg($('gGoal').value)}
const CHEER=['今天也要好好吃饭，继续加油！','每一口都算数，你做得很好。','蛋白质吃够，力气就够。','慢慢来，坚持就是最厉害的。','多喝水，小橘猫也在陪你。','今天比昨天更好一点点就够了。','身体会记住你的每一份努力。','别忘了吃蔬菜，加油冲！','练得辛苦，吃得也要认真。','稳稳地，离目标又近一步。'];
let cheerI=Math.floor(Math.random()*CHEER.length),hiPart='';
function hello(next){const h=new Date().getHours(),g=h<5?'晚安':h<11?'早安':h<14?'中午好':h<18?'下午好':h<22?'晚上好':'晚安',n=(S.profile?.name||'').trim();
 if(next)cheerI=(cheerI+1+Math.floor(Math.random()*(CHEER.length-1)))%CHEER.length;
 const hi=$('hi'),c=$('cheer');if(!hi)return;hi.textContent=n?`${g}，${n}`:g;
 c.textContent=(g==='晚安'?'早点休息，明天继续努力。':CHEER[cheerI]);document.title=(n?n+'的':'')+'食记'}
