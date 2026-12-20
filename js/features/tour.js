/* First-run tour */
/* ---------- 新手教程 ---------- */
const TOUR=[
 {tab:'today',t:'欢迎来到食记',d:'这是一个记录每天吃了什么的小工具：热量、蛋白质、碳水、脂肪都会帮你算好。花一分钟带你看看每个功能，点「继续」往下走。'},
 {tab:'today',sel:'.ring',t:'今日热量圆环',d:'中间显示今天已经吃了多少、还能吃多少。好好吃饭的话，说不定会有小惊喜。躺在圆环上的小橘猫，点它会动哦。'},
 {tab:'today',sel:'#macros',t:'三大营养素',d:'蛋白质、碳水、脂肪各有一条进度条，下面的小条是纤维、糖和盐。糖和盐超标时会变成黄色提醒你。'},
 {tab:'today',sel:'#camBtn',t:'拍照识别',d:'对着饭菜拍一张，AI 会认出是什么并估算营养。拍包装食品时，它还会上网查这个产品真实的营养成分表。'},
 {tab:'today',sel:'#yard',t:'矮脚猫小院',d:'这里住着一只矮脚猫。它会自己溜达、钻进猫窝。点右上角的羽毛拿起逗猫棒，手指划一划，它就会追着扑。'},
 {tab:'today',sel:'#meals',t:'按餐记录',d:'点一餐的名字，可以展开或收起里面的食物。早餐、午餐、晚餐和加餐分开记。点每一餐右边的 + 就能往这一餐里加食物，点 × 删除，删错了可以撤销。'},
 {tab:'today',sel:'#waterCard',t:'喝水',d:'每喝一杯（250 毫升）就点一下杯子。每次点，都会有一只小橘猫从水里爬出来。'},
 {tab:'log',sel:'section[data-tab=log] .grid2 > div',t:'记录',d:'直接打字或者用语音说「中午吃了一碗牛肉面和一个鸡蛋」，AI 会自动拆分并算好营养，确认后保存就行。也可以手动填写。'},
 {tab:'cook',sel:'#ingForm',t:'做菜',d:'把家里有的食材加进来，AI 会根据你的目标推荐能做的菜，还会告诉你每道菜的营养。'},
 {tab:'train',sel:'section[data-tab=train] .card',t:'运动补给',d:'说一句「今天健身练了一个半小时」，时长会自动填好。AI 会根据消耗给你一份补充方案：该补多少碳水和蛋白质、吃什么。'},
 {tab:'goals',sel:'section[data-tab=goals] .card',t:'我的',d:'在这里填上你的名字，首页就会跟你打招呼。还能制定增肌或减脂计划：填好现在的体重、目标体重和每周练多久，就会算出每天吃多少、大概几周能达到。'},
 {tab:'today',t:'准备好啦！',d:'现在就去记下今天的第一餐吧。想再看一遍教程，可以去「我的」页面点「重看新手教程」。'}];
let tourI=0,tourEl=null;
function tourShow(){const st=TOUR[tourI];go(st.tab);const el=st.sel&&[...document.querySelectorAll(st.sel)].find(x=>x.getClientRects().length&&x.offsetHeight>20);
 if(el)el.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
 setTimeout(()=>{if(!tourEl)return;const hole=tourEl.querySelector('.hole'),tc=tourEl.querySelector('.tc'),last=tourI===TOUR.length-1;
  tc.querySelector('h3').textContent=st.t;tc.querySelector('p').textContent=st.d;tc.querySelector('small').textContent=`${tourI+1} / ${TOUR.length}`;
  tc.querySelector('.nx').textContent=last?'开始使用':'继续';tc.querySelector('.sk').hidden=last;tc.querySelector('.bk').hidden=tourI===0;
  const H=innerHeight;let ch=tc.offsetHeight;
  if(el){const r=el.getBoundingClientRect(),pad=8;hole.className='hole';Object.assign(hole.style,{left:r.left-pad+'px',top:r.top-pad+'px',width:r.width+pad*2+'px',height:r.height+pad*2+'px'});
   const below=r.bottom+pad+14,above=r.top-pad-14-ch;tc.style.top=(below+ch<H-10?below:above>10?above:Math.max(10,H-ch-90))+'px'}
  else{hole.className='hole none';hole.removeAttribute('style');tc.style.top=Math.max(20,(H-ch)/2)+'px'}
  tc.querySelector('.nx').focus({preventScroll:true})},el?380:30)}
function tourEnd(){tourEl?.remove();tourEl=null;try{localStorage.setItem('shiji-tour','1')}catch(e){};go('today');scrollTo(0,0)}
function tourStart(){if(tourEl)return;try{localStorage.setItem('shiji-tour','1')}catch(e){}if(S.profile&&!S.profile.tourSeen){S.profile.tourSeen=1}tourI=0;tourEl=document.createElement('div');tourEl.id='tour';tourEl.setAttribute('role','dialog');tourEl.setAttribute('aria-modal','true');tourEl.setAttribute('aria-label','新手教程');
 tourEl.innerHTML='<div class="hole none"></div><div class="tc" aria-live="polite"><h3></h3><p></p><div class="tf"><small></small><button class="ghost sk">跳过</button><button class="ghost bk">上一步</button><button class="red nx">继续</button></div></div>';
 document.body.append(tourEl);
 tourEl.querySelector('.nx').onclick=()=>{if(tourI>=TOUR.length-1)return tourEnd();tourI++;tourShow()};
 tourEl.querySelector('.bk').onclick=()=>{if(tourI>0){tourI--;tourShow()}};
 tourEl.querySelector('.sk').onclick=tourEnd;
 tourEl.addEventListener('keydown',e=>{if(e.key==='Escape')tourEnd()});
 tourShow()}
addEventListener('resize',()=>{if(tourEl)tourShow()});
$('tourAgain').addEventListener('click',tourStart);
