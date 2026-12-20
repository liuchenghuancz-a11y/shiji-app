/* Saving and loading records in this browser (localStorage) */
/* ---------- storage ---------- */
function loadLocal(){try{const j=JSON.parse(localStorage.getItem('shiji-v1')||'null');if(j){S.days=j.days||{};S.acts=j.acts||{};S.water=j.water||{};S.profile={goals:{...DEF,...(j.profile?.goals||{})},pantry:j.profile?.pantry||[],...pickBody(j.profile),theme:j.profile?.theme,tourSeen:j.profile?.tourSeen}}}catch(e){}}
function saveLocal(){try{localStorage.setItem('shiji-v1',JSON.stringify({days:S.days,acts:S.acts,water:S.water,profile:S.profile}))}catch(e){}}
function saveDay(date){saveLocal()}
function saveProfile(){saveLocal()}
loadLocal();
