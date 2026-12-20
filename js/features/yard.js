/* Munchkin cat yard animation */
/* ---------- munchkin yard ---------- */
(()=>{
const yard=$('yard'),mk=$('mk'),bed=$('bed'),bub=$('mkbub'),wand=$('wand'),wbtn=$('wbtn');
const MW=58,Y={x:10,tk:0,inBed:false,wand:false,wx:0,wy:0,busy:false,last:0};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
const W=()=>yard.clientWidth,bedDoor=()=>W()-4-76+26*76/80-MW/2;
mk.style.transform=`translateX(${Y.x}px)`;
function cls(c,on){mk.classList.toggle(c,on)}
function say(t,ms=1400){bub.textContent=t;bub.classList.add('on');clearTimeout(say.t);say.t=setTimeout(()=>bub.classList.remove('on'),ms)}
async function moveTo(x,speed=45,run=false){
 x=Math.max(0,Math.min(W()-MW,x));const d=Math.abs(x-Y.x);if(d<2)return;
 cls('l',x<Y.x);cls('sit',false);cls('sleepy',false);const t=d/speed;
 mk.style.transition=`transform ${t}s linear`;cls('walk',true);cls('run',run);
 mk.style.transform=`translateX(${x}px)`;Y.x=x;await wait(t*1000);cls('walk',false);cls('run',false)}
async function enterBed(){await moveTo(bedDoor(),45);cls('l',false);cls('in',true);await wait(350);Y.inBed=true;bed.classList.add('occ')}
async function exitBed(){if(!Y.inBed)return;bed.classList.remove('occ');Y.inBed=false;cls('l',true);cls('in',false);await wait(350);await moveTo(bedDoor()-40-Math.random()*40,45)}
async function life(){const tk=++Y.tk;
 while(tk===Y.tk){
  if(document.hidden||Y.wand){await wait(600);continue}
  if(Y.inBed){await wait(4000+Math.random()*5000);if(tk!==Y.tk)return;await exitBed();continue}
  const r=Math.random();
  if(r<.38)await moveTo(Math.random()*(W()-110-MW));
  else if(r<.55){cls('sit',true);await wait(2600);cls('sit',false)}
  else if(r<.68){cls('groom',true);say('舔舔');await wait(2100);cls('groom',false)}
  else if(r<.78){cls('sit',true);cls('sleepy',true);await wait(3500);cls('sleepy',false);cls('sit',false)}
  else if(r<.92)await enterBed();
  else{cls('hop',true);say('喵~');await wait(450);cls('hop',false)}
  if(tk!==Y.tk)return;await wait(900+Math.random()*1800)}}
mk.addEventListener('click',async()=>{if(Y.inBed)return;const m=['喵~','咕噜咕噜','嗯？','摸摸我','喵呜'];say(m[Math.floor(Math.random()*m.length)]);cls('hop',false);void mk.offsetWidth;cls('hop',true);setTimeout(()=>cls('hop',false),460);try{navigator.vibrate?.(12)}catch(e){}});
bed.addEventListener('click',async()=>{const tk=++Y.tk;if(Y.inBed){say('出来啦');await exitBed()}else{await enterBed()}if(tk===Y.tk&&!Y.wand)life()});
// wand
function placeWand(){wand.style.transform=`translate(${Y.wx}px,${Y.wy}px)`;wand.querySelector('.str').style.height=Y.wy+'px'}
function setWandPos(e){const r=yard.getBoundingClientRect();Y.wx=Math.max(8,Math.min(r.width-8,e.clientX-r.left));Y.wy=Math.max(14,Math.min(r.height-26,e.clientY-r.top));Y.last=Date.now();placeWand()}
yard.addEventListener('pointerdown',e=>{if(Y.wand&&!e.target.closest('#wbtn'))setWandPos(e)});
yard.addEventListener('pointermove',e=>{if(Y.wand)setWandPos(e)});
async function chase(){const tk=++Y.tk;if(Y.inBed){say('有东西！');await exitBed()}
 let t=0;while(tk===Y.tk&&Y.wand){
  if(Date.now()-Y.last>1500){t+=.35;Y.wx=W()/2+Math.sin(t)*(W()/2-40)-20;Y.wy=30+Math.abs(Math.cos(t*1.7))*30;placeWand()}
  const target=Y.wx-MW*.75;
  if(Math.abs(target-Y.x)>14)await moveTo(target+(target>Y.x?-6:6),140,true);
  else{cls('l',Y.wx<Y.x+MW/2);cls('pounce',true);if(Math.random()<.35)say(['喵！','抓到啦','嘿！'][Math.floor(Math.random()*3)],800);await wait(560);cls('pounce',false);await wait(150)}
  await wait(60)}}
wbtn.addEventListener('click',e=>{e.stopPropagation();Y.wand=!Y.wand;wbtn.setAttribute('aria-pressed',Y.wand);yard.classList.toggle('wandon',Y.wand);
 if(Y.wand){Y.wx=W()/2;Y.wy=36;Y.last=Date.now();placeWand();chase()}else{say('还想玩');life()}});
[mk.querySelector('.mkb'),bed].forEach(el=>el.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();el.click()}}));
setTimeout(life,800);
})();
