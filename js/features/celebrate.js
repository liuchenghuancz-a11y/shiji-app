/* Calorie ring drawing and kitty rewards */
/* ---------- segmented ring + kitty rewards ---------- */
function drawRing(f){
 const C=2*Math.PI*86,p=Math.min(Math.max(0,f),1)*C,over=f>1;
 let h=`<circle cx="100" cy="100" r="86" fill="none" stroke="rgba(255,255,255,.22)" stroke-width="16"/>`;
 if(p>0)h+=`<circle cx="100" cy="100" r="86" fill="none" stroke="${over?'#f5b400':'#fff'}" stroke-width="16" stroke-linecap="round" stroke-dasharray="${p>=C-0.5?C+' 0':p+' '+C}"/>`;
 $('ringSvg').innerHTML=h;
}
function quarters(d){const g=S.profile.goals,burned=(S.acts[d]||[]).reduce((a,x)=>a+num(x.kcal),0),b=num(g.kcal)+burned,k=sum(dayEntries(d)).kcal;return Math.min(4,Math.floor(k/(b||1)*4+1e-9))}
/* 小橘猫 */
const KITTY=[
 {say:'第一段完成！',sub:'小橘猫给你点了个赞，继续好好吃饭',col:'#f5a623',pose:'wave'},
 {say:'一半啦！',sub:'奖励一条小鱼干，营养要跟上哦',col:'#f5a623',pose:'fish'},
 {say:'第三段完成！',sub:'就差最后一段，小橘猫在终点等你',col:'#f5a623',pose:'wave'},
 {say:'今天的目标完成！',sub:'满分！小橘猫为你撒花，注意别吃超啦',col:'#f5a623',pose:'party'}];
function kittySVG(c,pose){
 const arm=pose==='wave'?'<path d="M150 112 q22 -18 18 -46" stroke="'+c+'" stroke-width="16" stroke-linecap="round" fill="none"/>':pose==='party'?'<path d="M150 112 q22 -18 18 -46" stroke="'+c+'" stroke-width="16" stroke-linecap="round" fill="none"/><path d="M50 112 q-22 -18 -18 -46" stroke="'+c+'" stroke-width="16" stroke-linecap="round" fill="none"/>':'';
 const fish=pose==='fish'?'<g transform="translate(118 128)"><ellipse cx="0" cy="0" rx="22" ry="10" fill="#5aa9e6"/><path d="M20 0 l14 -10 v20z" fill="#5aa9e6"/><circle cx="-12" cy="-2" r="2.5" fill="#1d1a18"/></g>':'';
 const hat=pose==='party'?'<path d="M100 8 l-18 36 h36z" fill="#e2412b"/><circle cx="100" cy="8" r="6" fill="#f5b400"/>':'';
 return `<ellipse cx="100" cy="150" rx="52" ry="18" fill="${c}"/><rect x="58" y="100" width="84" height="56" rx="34" fill="${c}"/>${arm}
 <path d="M52 52 L60 14 L86 40Z M148 52 L140 14 L114 40Z" fill="${c}"/><path d="M60 44 L63 26 L76 38Z M140 44 L137 26 L124 38Z" fill="#ffb3c1"/>
 <circle cx="100" cy="72" r="50" fill="${c}"/><path d="M100 24 v16 M88 26 l3 14 M112 26 l-3 14" stroke="#d97b0f" stroke-width="5" stroke-linecap="round"/><path d="M62 118 q10 4 14 -2 M138 118 q-10 4 -14 -2 M66 134 q10 4 14 -2 M134 134 q-10 4 -14 -2" stroke="#d97b0f" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M146 150 q34 -4 30 -34" stroke="${c}" stroke-width="12" fill="none" stroke-linecap="round"/><path d="M170 128 l8 -4 M174 140 l8 0" stroke="#d97b0f" stroke-width="4" stroke-linecap="round"/>${hat}
 <ellipse cx="100" cy="88" rx="30" ry="20" fill="#fff" opacity=".9"/>
 <path d="M76 66 q6 -8 12 0" stroke="#1d1a18" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M112 66 q6 -8 12 0" stroke="#1d1a18" stroke-width="4" fill="none" stroke-linecap="round"/>
 <path d="M96 80 h8 l-4 5z" fill="#ff7a8a"/><path d="M100 85 q-6 8 -12 3 M100 85 q6 8 12 3" stroke="#1d1a18" stroke-width="2.5" fill="none" stroke-linecap="round"/>
 <circle cx="70" cy="84" r="6" fill="#ff9fb0" opacity=".7"/><circle cx="130" cy="84" r="6" fill="#ff9fb0" opacity=".7"/>
 <path d="M58 80 h-22 M58 88 l-20 5 M142 80 h22 M142 88 l20 5" stroke="#1d1a18" stroke-width="2" stroke-linecap="round"/>${fish}`;
}
let catT=null;
function celebrate(q){
 const k=KITTY[q-1];if(!k)return;
 $('catSay').innerHTML=`${esc(k.say)}<small>${esc(k.sub)}</small><small>${q} / 4 段</small>`;
 $('kitty').innerHTML=kittySVG(k.col,k.pose);
 const box=$('cat');box.querySelectorAll('.cf').forEach(e=>e.remove());
 const n=q===4?60:q*8,cols=['#e2412b','#f5b400','#3a7bd5','#2e9d5a','#ff9fb0','#fff'];
 for(let i=0;i<n;i++){const c=document.createElement('i');c.className='cf';c.style.left=Math.random()*100+'vw';c.style.background=cols[i%cols.length];c.style.animationDelay=Math.random()*.8+'s';c.style.animationDuration=(1.8+Math.random()*1.4)+'s';box.append(c)}
 $('toast').classList.remove('on');box.classList.add('on');clearTimeout(catT);catT=setTimeout(()=>box.classList.remove('on'),q===4?4500:3200);
 try{navigator.vibrate?.(q===4?[60,40,60]:40)}catch(e){}
}
$('cat').addEventListener('click',()=>{$('cat').classList.remove('on');clearTimeout(catT)});
addEventListener('keydown',e=>{if(e.key==='Escape'&&$('cat').classList.contains('on')){$('cat').classList.remove('on');clearTimeout(catT)}});
