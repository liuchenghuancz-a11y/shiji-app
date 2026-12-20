/* Nutrition totals */
/* ---------- totals ---------- */
const saltOf=e=>e.salt!=null?num(e.salt):num(e.sodium)*2.5/1000;
const sum=arr=>arr.reduce((a,e)=>{a.kcal+=num(e.kcal);for(const[k]of NK)a[k]+=k==='salt'?saltOf(e):num(e[k]);return a},{kcal:0,protein:0,carbs:0,fat:0,fiber:0,sugar:0,salt:0});
const dayEntries=d=>S.days[d]||[];
