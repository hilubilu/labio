'use strict';
document.documentElement.setAttribute('dir','rtl');document.documentElement.setAttribute('lang','he');
const TOPICS=[{id:'ball',label:'בליסטיקה'},{id:'newton',label:'מדרון וחוק שני'},{id:'circ',label:'תנועה מעגלית'},{id:'mom',label:'תנע ומתקף'}];
const CSG=[{id:'basics',label:'יסודות'},{id:'data',label:'מדעי הנתונים'}];
const app=$('#app');let live=[];
const done=store.get('done',{});
const isDone=(q,n)=>!!done[q+'.'+n];
const setDone=(q,n,v)=>{if(v)done[q+'.'+n]=1;else delete done[q+'.'+n];store.set('done',done)};
function stopAll(){live.forEach(a=>a&&a.stop&&a.stop());live=[]}
function el(html){const d=document.createElement('div');d.innerHTML=html;return d}

/* ---------- routing ---------- */
function route(){
  stopAll();
  const h=location.hash.slice(1)||'phys';
  const [a,b]=[h.split('-')[0],h.split('-').slice(1).join('-')];
  $$('.tabs button').forEach(t=>t.setAttribute('aria-selected',String((t.dataset.t==='cs')===(a==='cs')||(t.dataset.t==='phys'&&a==='q'))));
  if(a==='q'){const q=PHYS.find(x=>x.id===b);if(q){viewQ(q);window.scrollTo(0,0);return}}
  if(a==='cs')viewCS(b||store.get('csg','basics'));
  else viewPhys(b||store.get('topic','ball'));
}
addEventListener('hashchange',route);

/* ---------- physics list ---------- */
function viewPhys(topic){
  store.set('topic',topic);
  const v=el(`<div class="chips" role="tablist">${TOPICS.map(t=>`<button type="button" aria-pressed="${t.id===topic}" data-t="${t.id}">${t.label}</button>`).join('')}</div>
   <p class="lead">כל תרגול הוא שאלת בגרות מלאה: כל הסעיפים, שרטוט מדויק, ואנימציה עם כפתור ניגון. לחיצה על גודל במשוואה מדגישה אותו בשרטוט, ולהפך.</p><div class="list"></div>`);
  const list=$('.list',v);
  PHYS.filter(q=>q.topic===topic).forEach(q=>{
    const dn=q.parts.filter(p=>isDone(q.id,p.n)).length;
    const b=document.createElement('button');b.type='button';b.className='qcard';
    b.innerHTML=`<div class="bdg${dn===q.parts.length?' full':''}">${dn===q.parts.length?'✓':q.year}</div><div class="tx"><div class="meta">שאלה ${q.q} · ${q.parts.length} סעיפים</div><h3>${q.title}</h3><p>${q.blurb}</p><div class="prog"><i style="width:${dn/q.parts.length*100}%"></i></div></div>`;
    b.onclick=()=>{location.hash='q-'+q.id};list.appendChild(b)});
  $$('.chips button',v).forEach(b=>b.onclick=()=>{location.hash='phys-'+b.dataset.t});
  app.replaceChildren(v);
}

function formSheet(t){
  const F=FORM[t];if(!F)return'';const open=store.get('fopen',true);
  return `<details class="fsheet"${open?' open':''}><summary>נוסחאות בסיסיות</summary><div class="fg">${F.map(f=>`<div class="f"><div class="ft">${f[0]}</div>${f[1]}</div>`).join('')}</div><div class="hint">לחצו על גודל בנוסחה כדי להדגיש אותו בשרטוט, ולהפך</div></details>`}
/* ---------- a full bagrut question ---------- */
function viewQ(q){
  const v=el(`<button type="button" class="back">‹ חזרה לרשימה</button>
   <div class="qhead"><h2>${q.title}</h2><div class="meta">בגרות ${q.year} · שאלה ${q.q} · ${TOPICS.find(t=>t.id===q.topic).label}</div></div>
   <div class="intro">${q.intro}${q.given?`<div class="given">${q.given.map(g=>`<span>${g}</span>`).join('')}</div>`:''}</div>
   <div class="stage"></div>${formSheet(q.topic)}<div class="parts"></div>`);
  $('.back',v).onclick=()=>{location.hash='phys-'+q.topic};
  const api=mountScene($('.stage',v),SC[q.sc],v);live.push(api);wireLinks(v);
  if(q.init)api.set(q.init.set,q.init.t);
  const parts=$('.parts',v);
  q.parts.forEach((p,pi)=>{
    const d=document.createElement('section');d.className='part'+(isDone(q.id,p.n)?' done':'');
    d.innerHTML=`<header><span class="n">${p.n}</span><div class="qt">${p.q}</div></header>
     <div class="body" hidden><div class="btnrow"><button type="button" class="btn pri show">▶ הצג בשרטוט</button><button type="button" class="btn sol-t">הצג פתרון</button><button type="button" class="btn dn">${isDone(q.id,p.n)?'✓ סימנתי כפתור':'סמן כפתור'}</button></div>
     <div class="sol" hidden>${p.sol.map(s=>s.startsWith('<div class="eq"')?s:`<div class="step">${s}</div>`).join('')}<div class="ans">${p.ans}</div>${p.hint?`<div class="hint">${p.hint}</div>`:''}</div></div>`;
    const body=$('.body',d),sol=$('.sol',d);
    const focus=(play)=>{
      if(p.set||p.t!=null){api.set(p.set||{},p.t==null?0:p.t)}
      if(p.fl)v.flash(p.fl,3200);
      if(play){api.set(p.set||{},p.play==='noreset'?undefined:0);api.play()}
    };
    $('header',d).onclick=()=>{const open=body.hidden;$$('.part .body',v).forEach(b=>b.hidden=true);body.hidden=!open;if(open){focus(false);d.scrollIntoView({block:'nearest',behavior:'smooth'})}};
    $('.show',d).onclick=()=>focus(true);
    $('.sol-t',d).onclick=e=>{sol.hidden=!sol.hidden;e.target.textContent=sol.hidden?'הצג פתרון':'הסתר פתרון';if(!sol.hidden&&p.fl)v.flash(p.fl,3200)};
    $('.dn',d).onclick=e=>{const nv=!isDone(q.id,p.n);setDone(q.id,p.n,nv);d.classList.toggle('done',nv);e.target.textContent=nv?'✓ סימנתי כפתור':'סמן כפתור'};
    parts.appendChild(d);
    if(pi===0){body.hidden=false}
  });
  const fs=$('.fsheet',v);if(fs)fs.addEventListener('toggle',()=>store.set('fopen',fs.open));
  app.replaceChildren(v);
}

/* ---------- computer science ---------- */
function viewCS(g){
  store.set('csg',g);
  const v=el(`<div class="chips" role="tablist">${CSG.map(t=>`<button type="button" aria-pressed="${t.id===g}" data-t="${t.id}">${t.label}</button>`).join('')}</div>
   <p class="lead">${g==='basics'?'יסודות: מערכים, אינדקסים, לולאות ואלגוריתמים. כל נושא מלווה באנימציה שאפשר להריץ, לעצור ולהזיז.':'מדעי הנתונים: וקטורים, מטריצות, אינדקסים, סיגמואיד, פונקציות הפסד ורשת נוירונים. כל פעולה מלווה באנימציה ובדיאגרמה.'}</p><div class="tl"></div>`);
  $$('.chips button',v).forEach(b=>b.onclick=()=>{location.hash='cs-'+b.dataset.t});
  const tl=$('.tl',v);
  CS.filter(c=>c.group===g).forEach(c=>{
    const t=el(`<article class="topic"><div class="th"><div class="tag">${c.tag}</div><h3>${c.title}</h3></div><div class="exp">${c.exp}</div><div class="sc"></div>
     <div class="eqs"><div class="ft">נוסחאות</div>${c.eqs}<div class="hint">לחצו על גודל במשוואה כדי לראות אותו בדיאגרמה, ולהפך</div></div>
     <div class="ex">${(c.ex||[]).map((x,i)=>`<div class="q2"><div class="qq">${x.q}</div><div class="btnrow"><button type="button" class="btn">הצג תשובה</button></div><div class="sol" hidden><div class="step">${x.a}</div></div></div>`).join('')}</div></article>`).firstElementChild;
    $$('.q2',t).forEach(q=>{const b=$('.btn',q),s=$('.sol',q);b.onclick=()=>{s.hidden=!s.hidden;b.textContent=s.hidden?'הצג תשובה':'הסתר תשובה'}});
    tl.appendChild(t);
    const api=mountScene($('.sc',t),SC[c.sc],t);wireLinks(t);live.push(api);
    if(c.init)api.set(c.init.set,c.init.t);
  });
  app.replaceChildren(v);
}

/* ---------- theme + boot ---------- */
(function(){
  const root=document.documentElement,tb=$('#theme');
  const apply=m=>{if(m)root.setAttribute('data-theme',m);else root.removeAttribute('data-theme')};
  apply(store.get('theme',null));
  tb.onclick=()=>{const dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme:dark)').matches);const n=dark?'light':'dark';apply(n);store.set('theme',n)};
  $$('.tabs button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.t==='cs'?'cs-'+store.get('csg','basics'):'phys-'+store.get('topic','ball')});
  route();
})();
