/* Runtime translation of the DOM into the chosen language */
const LANG=(()=>{try{return localStorage.getItem('shiji-lang')||'zh'}catch(e){return 'zh'}})(),LI=LANG==='en'?0:LANG==='cs'?1:-1;
const CJK=/[\u4e00-\u9fff\u3000-\u303f\uff01-\uff5e·…—]+/g;
function trRun(r){const h=I18N[r];if(h)return h[LI];const out=[];let i=0;
 while(i<r.length){let k=null;for(let L=Math.min(40,r.length-i);L>0;L--){const c=r.substr(i,L);if(I18N[c]){k=c;break}}
  if(k){out.push(I18N[k][LI]);i+=k.length}else{out.push(r[i]);i++}}
 return out.filter(x=>x!=='').join(' ').replace(/\s+([,.):;!?”“])/g,'$1').replace(/([(“„])\s+/g,'$1')}
function tr(str){if(LI<0||!str||!CJK.test(str)){CJK.lastIndex=0;return str}CJK.lastIndex=0;
 return str.replace(CJK,(m,off,s)=>{let t=trRun(m);const pv=s[off-1],nx=s[off+m.length];
  if(t&&pv&&/[\w%)]/.test(pv)&&/^[\w(~“„]/.test(t))t=' '+t;if(t&&nx&&/[\w(]/.test(nx)&&/[\w%:)”“.,]$/.test(t))t=t+' ';return t}).replace(/ +([.,;:!?])(?=\s|$)/g,'$1')}
const TR_ATTR=['placeholder','aria-label','title','alt'];
function trNode(n){if(LI<0)return;
 if(n.nodeType===3){const p=n.parentNode;if(!p||/^(SCRIPT|STYLE|TEXTAREA)$/.test(p.nodeName))return;const v=n.nodeValue;if(!CJK.test(v)){CJK.lastIndex=0;return}CJK.lastIndex=0;
  if(p.nodeName==='OPTION'&&!p.hasAttribute('value'))p.setAttribute('value',p.textContent);const t=tr(v);if(t!==v)n.nodeValue=t;return}
 if(n.nodeType!==1||/^(SCRIPT|STYLE)$/.test(n.nodeName))return;
 for(const a of TR_ATTR){const v=n.getAttribute(a);if(v){const t=tr(v);if(t!==v)n.setAttribute(a,t)}}
 if(n.nodeName==='TEXTAREA')return;
 for(const c of n.childNodes)trNode(c)}
if(LI>=0){document.documentElement.lang=LANG;trNode(document.body);document.title=tr(document.title);
 new MutationObserver(ms=>{for(const m of ms){if(m.type==='childList')m.addedNodes.forEach(trNode);else if(m.type==='characterData')trNode(m.target);else if(m.type==='attributes')trNode(m.target)}
  const t=tr(document.title);if(t!==document.title)document.title=t}).observe(document.body,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:TR_ATTR})}
