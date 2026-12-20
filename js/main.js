/* Boot */
/* ---------- boot ---------- */
function start(){
 applyTheme();
 renderDay();renderGoals();renderPantry();renderDraft();renderActs();fillBody();if(lastRecipes.length)renderRecipes();go(location.hash.slice(1)||'today');
 setTimeout(()=>{let seen=false;try{seen=!!localStorage.getItem('shiji-tour')}catch(e){}if(!seen&&!S.profile.tourSeen)tourStart()},700);
 initAI();initDic();
}
start();
