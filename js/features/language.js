/* Language selector */
$('langSel').value=LANG;$('langSel').addEventListener('change',e=>{try{localStorage.setItem('shiji-lang',e.target.value)}catch(_){}location.reload()});
