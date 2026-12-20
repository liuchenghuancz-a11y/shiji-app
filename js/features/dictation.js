/* Voice dictation */
/* ---------- dictation ---------- */
let DIC=null,micT=null;
function webDictation(){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return null;
 let fin=()=>{},par=()=>{},st=()=>{},rec=null,on=false;
 return{onFinal(f){fin=f},onPartial(f){par=f},onState(f){st=f},active(){return on},async stop(){try{rec&&rec.stop()}catch(e){}},
  async start(){rec=new SR();rec.lang=LANG==='en'?'en-US':LANG==='cs'?'cs-CZ':'zh-CN';rec.interimResults=true;rec.continuous=true;
   rec.onstart=()=>{on=true;st({state:'listening'})};
   rec.onresult=e=>{let t='';for(let i=e.resultIndex;i<e.results.length;i++){const r=e.results[i];if(r.isFinal)fin({text:r[0].transcript});else t+=r[0].transcript}par({text:t})};
   rec.onerror=e=>{on=false;st({state:'idle',reason:e.error==='not-allowed'||e.error==='service-not-allowed'?'not_granted':e.error==='no-speech'||e.error==='aborted'?'':'upstream_error'})};
   rec.onend=()=>{if(on){on=false;st({state:'idle'})}};
   try{rec.start()}catch(e){st({state:'idle',reason:'upstream_error'})}}}}
async function initDic(){
 DIC=webDictation();
 if(!DIC)return;document.body.classList.add('hasmic');
 DIC.onFinal(({text})=>{const f=$(micT);if(!f||!text)return;f.value=f.value?f.value+text:text.trimStart();f.dispatchEvent(new Event('input',{bubbles:true}))});
 DIC.onPartial(({text})=>{const p=$('mp-'+micT);if(p)p.textContent=text});
 DIC.onState(({state,reason})=>{
  document.querySelectorAll('[data-mic]').forEach(b=>{const on=state!=='idle'&&b.dataset.mic===micT;b.classList.toggle('on',on);b.querySelector('span').textContent=on?'说完了，停止':(b.dataset.lab||'语音输入')});
  if(state==='listening'){const p=$('mp-'+micT);if(p)p.textContent='正在听…'}
  if(state==='idle'){document.querySelectorAll('.micp').forEach(p=>p.textContent='');
   if(reason==='unavailable')document.body.classList.remove('hasmic');
   else if(reason==='not_granted')toast('没有麦克风权限，可以在页面的权限菜单里打开');
   else if(reason==='rate_limited')toast('语音暂时忙，稍后再试');
   else if(reason==='upstream_error')toast('语音识别出错了，再试一次')}
 });
}
document.querySelectorAll('[data-mic]').forEach(b=>b.dataset.lab=b.querySelector('span').textContent);
document.addEventListener('click',e=>{const b=e.target.closest('[data-mic]');if(!b||!DIC)return;
 if(DIC.active()&&micT===b.dataset.mic){DIC.stop().catch(()=>{});return}
 if(DIC.active())DIC.stop().catch(()=>{});
 micT=b.dataset.mic;
 DIC.start().catch(err=>{if(err?.code==='not_granted')toast('没有麦克风权限，可以继续打字');else if(err?.code==='unavailable')document.body.classList.remove('hasmic');else if(err?.code!=='stopped'&&err?.code!=='dismissed')toast('语音没能启动，再试一次')});
});
