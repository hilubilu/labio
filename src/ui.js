'use strict';
document.documentElement.setAttribute('dir','rtl');document.documentElement.setAttribute('lang','he');
const TOPICS=[{id:'ball',label:'בליסטיקה',g:'phys'},{id:'newton',label:'מדרון וחוק שני',g:'phys'},{id:'circ',label:'תנועה מעגלית',g:'phys'},{id:'mom',label:'תנע ומתקף',g:'phys'},{id:'energy',label:'עבודה ואנרגיה',g:'phys'},{id:'shm',label:'תנועה הרמונית',g:'phys'},{id:'wave',label:'גלים',g:'phys'},
{id:'calc',label:'חדו״א',g:'math'},{id:'geo',label:'גאומטריה',g:'math'},{id:'trig',label:'טריגונומטריה',g:'math'}];
const tgrp=id=>(TOPICS.find(t=>t.id===id)||{g:'phys'}).g;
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
  const h=location.hash.slice(1)||'home';
  const [a,b]=[h.split('-')[0],h.split('-').slice(1).join('-')];
  const cur=a==='home'?'':a==='map'?(b==='math'?'math':b==='chem'?'chem':'phys'):a==='deck'&&b==='ball'?'phys':a==='deck'&&/^m\d/.test(b)?'math':a==='deck'&&/^c\d/.test(b)?'chem':a==='cs'||a==='les'||a==='ch'||a==='deck'||(a==='sum'&&SUM[b]&&SUM[b].cs)?'cs':a==='q'?tgrp((PHYS.find(x=>x.id===b)||{}).topic):a==='sum'?tgrp(b):tgrp(h.split('-')[1]||store.get('topic','ball'));
  $$('.tabs button').forEach(t=>t.setAttribute('aria-selected',String(t.dataset.t===cur)));
  if(a==='q'){const q=PHYS.find(x=>x.id===b);if(q){viewQ(q);window.scrollTo(0,0);return}}
  if(a==='sum'&&SUM[b]){viewSum(b);window.scrollTo(0,0);return}
  if(a==='home'){viewHome();window.scrollTo(0,0);return}
  if(a==='map'){b==='math'?viewMapMath():b==='chem'?viewMapChem():viewMap();window.scrollTo(0,0);return}
  if(a==='les')store.set('vis_'+b,1);
  if(a==='deck'){viewDeck(b);window.scrollTo(0,0);return}
  if(a==='ch'){viewChapter(b);window.scrollTo(0,0);return}
  document.body.classList.remove('deckmode');
  if(a==='les'){viewLes(b);window.scrollTo(0,0);return}
  if(a==='cs')viewCS(b||store.get('csg','basics'));
  else viewPhys(b||store.get('topic','ball'));
}
addEventListener('hashchange',route);

/* ---------- shared lesson player (5 beats) ---------- */
const BEAT_L=['שאלה מנחה','תשובה קצרה','תשובה ויזואלית','ניסוח מתמטי','דוגמה חיה'];
const ICON_PLAY='<svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg>';
function beatsOf(L,math){
  return [{l:BEAT_L[0],h:`${L.hook?`<p class="hookq">${L.hook}</p>`:''}<p class="bq1">${L.q}</p>`,act:'init'},{l:BEAT_L[1],h:`<p>${L.short}</p>`,act:'init'},{l:BEAT_L[2],h:`<p>${L.visual}</p>`,act:'vis'},
   {l:BEAT_L[3],h:`<div class="mathbox">${math||''}</div><div class="hint">לחצו על גודל במשוואה כדי להדגיש אותו בשרטוט</div>`,act:'math'},{l:BEAT_L[4],h:`<p>${L.example}</p>`,act:'ex'}]}
function mountLesson(host,scKey,L,beats,onEnd,endLabel){
  host.innerHTML='<div class="les"><div class="stage"></div><div class="script"></div></div>';
  const api=mountScene($('.stage',host),SC[scKey],host);live.push(api);wireLinks(host);
  const sc=$('.script',host);const vis=L.vis||{set:L.set||{},t:0};
  function show(i){
    api.stop();const b=beats[i],last=i===beats.length-1;
    sc.innerHTML=`<div class="dots">${beats.map((_,k)=>`<i class="${k<i?'dn':k===i?'on':''}"></i>`).join('')}</div><div class="beat-l"><span>${i+1}/${beats.length}</span>${b.l}</div><div class="beat-b">${b.h}</div><div class="btnrow"><button type="button" class="btn prev"${i?'':' disabled'}>הקודם</button>${last?`<button type="button" class="btn pri end">${endLabel}</button>`:'<button type="button" class="btn pri next">הבא</button>'}</div>`;
    $('.prev',sc).onclick=()=>show(i-1);const nx=$('.next',sc);if(nx)nx.onclick=()=>show(i+1);const en=$('.end',sc);if(en)en.onclick=onEnd;
    if(b.act==='init')api.set(vis.set||{},vis.t||0);
    if(b.act==='vis'){api.set(vis.set||{},0);api.play()}
    if(b.act==='math'){api.set(vis.set||{},vis.t||0);setTimeout(()=>host.flash&&host.flash(L.mfl||[],4200),60)}
    if(b.act==='ex'){const e=L.ex||vis;api.set(e.set||{},e.t==null?1:e.t)}
  }
  show(0);return api;
}
function modeToggle(mode,onSet){
  const d=el(`<div class="chips mode" role="tablist"><button type="button" data-m="lesson" aria-pressed="${mode==='lesson'}">מצב שיעור</button><button type="button" data-m="practice" aria-pressed="${mode==='practice'}">זירת תרגול</button></div>`).firstElementChild;
  $$('button',d).forEach(b=>b.onclick=()=>onSet(b.dataset.m));return d;
}

/* ---------- physics / math topic ---------- */
function viewPhys(topic){
  stopAll();store.set('topic',topic);store.set(tgrp(topic)==='math'?'mtopic':'ptopic',topic);
  const hasL=!!LES[topic],mode=hasL?store.get('mode','lesson'):'practice';
  const v=el(`<div class="chips" role="tablist">${TOPICS.filter(t=>t.g===tgrp(topic)).map(t=>`<button type="button" aria-pressed="${t.id===topic}" data-t="${t.id}">${t.label}</button>`).join('')}</div><div class="modeslot"></div><div class="area"></div>`);
  $$('.chips button[data-t]',v).forEach(b=>b.onclick=()=>{location.hash='phys-'+b.dataset.t});
  const area=$('.area',v);
  if(tgrp(topic)==='phys'){const bk=el('<button type="button" class="back">‹ למפת המסלול</button>').firstElementChild;bk.onclick=()=>{location.hash='map-phys'};v.insertBefore(bk,v.firstChild)}
  if(hasL)$('.modeslot',v).appendChild(modeToggle(mode,m=>{store.set('mode',m);viewPhys(topic)}));
  if(mode==='lesson'){
    const L=LES[topic],si=Math.min(store.get('st_'+topic,0),L.length-1);store.set(`vis_${topic}_${si}`,1);
    const tabs=el(`<div class="chips stages">${L.map((s,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===si}">${s.title}</button>`).join('')}</div>`).firstElementChild;
    $$('button',tabs).forEach(b=>b.onclick=()=>{store.set('st_'+topic,+b.dataset.i);viewPhys(topic)});
    area.appendChild(tabs);const host=document.createElement('div');area.appendChild(host);
    const s=L[si];mountLesson(host,s.sc,s,beatsOf(s,s.math),()=>{store.set('mode','practice');viewPhys(topic)},'לזירת התרגול');
  }else{
    area.innerHTML=`<p class="lead">זירת תרגול: סיכום הנושא, ושאלות מלאות עם כל הסעיפים, שרטוט מדויק ואנימציה.</p><button type="button" class="sumcard"><span class="si"><svg class="ico" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M9 8h6"/></svg></span><span><b>סיכום הנושא</b><small>מבוא, דיאגרמה, כל הנוסחאות ושאלות בסיסיות</small></span></button><div class="list"></div>`;
    const sb=$('.sumcard',area);if(SUM[topic])sb.onclick=()=>{location.hash='sum-'+topic};else sb.remove();
    const list=$('.list',area);
    PHYS.filter(q=>q.topic===topic).forEach(q=>{
      const dn=q.parts.filter(p=>isDone(q.id,p.n)).length;
      const b=document.createElement('button');b.type='button';b.className='qcard';
      b.innerHTML=`<div class="bdg${dn===q.parts.length?' full':''}">${dn===q.parts.length?'✓':(q.orig?'<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M12 2l3 7 7 .6-5.3 4.7 1.7 7.2L12 17.8 5.6 21.5l1.7-7.2L2 9.6 9 9z"/></svg>':q.year)}</div><div class="tx"><div class="meta">${q.orig?'תרגול בסגנון בגרות':'שאלה '+q.q} · ${q.parts.length} סעיפים</div><h3>${q.title}</h3><p>${q.blurb}</p><div class="prog"><i style="width:${dn/q.parts.length*100}%"></i></div></div>`;
      b.onclick=()=>{location.hash='q-'+q.id};list.appendChild(b)});
  }
  app.replaceChildren(v);
}

function formSheet(t){
  const F=FORM[t];if(!F)return'';const open=store.get('fopen',true);
  return `<details class="fsheet"${open?' open':''}><summary>נוסחאות בסיסיות</summary><div class="fg">${F.map(f=>`<div class="f"><div class="ft">${f[0]}</div>${f[1]}</div>`).join('')}</div><div class="hint">לחצו על גודל בנוסחה כדי להדגיש אותו בשרטוט, ולהפך</div></details>`}
/* ---------- a full bagrut question ---------- */
function viewQ(q){
  const v=el(`<button type="button" class="back">‹ חזרה לרשימה</button>
   <div class="qhead"><h2>${q.title}</h2><div class="meta">${q.orig?'תרגול בסגנון בגרות':'בגרות '+q.year+' · שאלה '+q.q} · ${TOPICS.find(t=>t.id===q.topic).label}</div></div>
   <div class="qgrid"><div class="intro">${q.intro}${q.given?`<div class="given">${q.given.map(g=>`<span>${g}</span>`).join('')}</div>`:''}</div>
   <div class="qside"><div class="stage"></div>${formSheet(q.topic)}</div><div class="parts"></div></div>`);
  $('.back',v).onclick=()=>{location.hash='phys-'+q.topic};
  const api=mountScene($('.stage',v),SC[q.sc],v);live.push(api);wireLinks(v);
  if(q.init)api.set(q.init.set,q.init.t);
  const parts=$('.parts',v);
  q.parts.forEach((p,pi)=>{
    const d=document.createElement('section');d.className='part'+(isDone(q.id,p.n)?' done':'');
    d.innerHTML=`<header><span class="n">${p.n}</span><div class="qt">${p.q}</div></header>
     <div class="body" hidden><div class="btnrow"><button type="button" class="btn pri show"><svg class="ico" viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M7 4l13 8-13 8z"/></svg> הצג בשרטוט</button><button type="button" class="btn sol-t">הצג פתרון</button><button type="button" class="btn dn">${isDone(q.id,p.n)?'✓ סימנתי כפתור':'סמן כפתור'}</button></div>
     <div class="sol" hidden>${p.sol.map(s=>s.startsWith('<div class="eq"')?s:`<div class="step">${s}</div>`).join('')}<div class="ans">${p.ans}</div>${p.hint?`<div class="hint">${p.hint}</div>`:''}</div></div>`;
    const body=$('.body',d),sol=$('.sol',d);
    const focus=(play)=>{
      if(p.set||p.t!=null){api.set(p.set||{},p.t==null?0:p.t)}
      if(p.fl)v.flash(p.fl,3200);
      if(play){api.set(p.set||{},p.play==='noreset'?undefined:0);api.play();const st=$('.stage',v),r=st.getBoundingClientRect();if(r.top<0||r.bottom>innerHeight)st.scrollIntoView({block:'center',behavior:'smooth'})}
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

/* ---------- computer science: topic list, then one lesson at a time ---------- */
function viewCS(g){
  stopAll();store.set('csg',g);
  const v=el(`<div class="chips" role="tablist">${CSG.map(t=>`<button type="button" aria-pressed="${t.id===g}" data-t="${t.id}">${t.label}</button>`).join('')}</div>
   <p class="lead">${g==='basics'?'יסודות: מערכים, אינדקסים, לולאות ואלגוריתמים.':'מדעי הנתונים: וקטורים, מטריצות, התפלגות נורמלית, K-Means, גרדיאנט ורשת נוירונים.'} בחרו שיעור: כל שיעור מציג דיאגרמה אחת בכל רגע.</p>
   <button type="button" class="sumcard"><span class="si"><svg class="ico" viewBox="0 0 24 24" width="26" height="26" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5a2 2 0 0 1 2-2h13v16H6a2 2 0 0 0-2 2z"/><path d="M4 21V5"/><path d="M9 8h6"/></svg></span><span><b>סיכום הנושא</b><small>מבוא, דיאגרמה, כל הנוסחאות ושאלות בסיסיות</small></span></button><div class="list"></div>`);
  $$('.chips button',v).forEach(b=>b.onclick=()=>{location.hash='cs-'+b.dataset.t});
  $('.sumcard',v).onclick=()=>{location.hash='sum-'+g};
  const list=$('.list',v);
  if(g==='data'){app.replaceChildren(v);dataMap(list);return}
  CS.filter(c=>c.group===g).forEach((c,i)=>{
    const b=document.createElement('button');b.type='button';b.className='qcard';
    b.innerHTML=`<div class="bdg">${i+1}</div><div class="tx"><div class="meta">${c.tag}${LESCS[c.id]?' · שיעור עם תסריט':''}</div><h3>${c.title}</h3></div>`;
    b.onclick=()=>{location.hash='les-'+c.id};list.appendChild(b)});
  app.replaceChildren(v);
}
function viewLes(id){
  stopAll();const c=CS.find(x=>x.id===id);if(!c){viewCS(store.get('csg','basics'));return}
  const L=LESCS[id],mode=store.get('cmode','lesson');
  const v=el(`<button type="button" class="back">‹ חזרה לשיעורים</button><div class="qhead"><h2>${c.title}</h2><div class="meta">${c.tag}</div></div><div class="modeslot"></div><div class="area"></div>`);
  $('.back',v).onclick=()=>{location.hash='cs-'+c.group};
  $('.modeslot',v).appendChild(modeToggle(mode,m=>{store.set('cmode',m);viewLes(id)}));
  const area=$('.area',v);
  if(mode==='lesson'){
    const host=document.createElement('div');area.appendChild(host);
    const beats=L?beatsOf(L,L.math||c.eqs):[{l:'הסבר',h:c.exp,act:'vis'},{l:BEAT_L[3],h:`<div class="mathbox">${c.eqs}</div><div class="hint">לחצו על גודל במשוואה כדי להדגיש אותו בשרטוט</div>`,act:'math'}];
    const Lx=Object.assign({set:{}},L||{},c.init?{vis:{set:c.init.set,t:c.init.t}}:{});
    mountLesson(host,c.sc,Lx,beats,()=>{store.set('cmode','practice');viewLes(id)},'לזירת התרגול');
  }else{
    area.innerHTML=`<div class="intro">${c.exp}</div><section class="sumsec"><h3>נוסחאות</h3><div class="eqs">${c.eqs}</div></section><section class="sumsec"><h3>תרגול</h3><div class="bq"></div></section>`;
    const bq=$('.bq',area);
    (c.ex||[]).forEach((x,i)=>{const d=el(`<div class="q2"><div class="qq"><span class="qn">${i+1}</span>${x.q}</div><div class="btnrow"><button type="button" class="btn">הצג תשובה</button></div><div class="sol" hidden><div class="step">${x.a}</div></div></div>`).firstElementChild;
      const b=$('.btn',d),so=$('.sol',d);b.onclick=()=>{so.hidden=!so.hidden;b.textContent=so.hidden?'הצג תשובה':'הסתר תשובה'};bq.appendChild(d)});
  }
  app.replaceChildren(v);
}

/* ---------- topic summary ---------- */
function viewSum(id){
  const s=SUM[id];
  const v=el(`<button type="button" class="back">‹ חזרה</button>
   <div class="qhead"><h2>סיכום: ${s.title}</h2><div class="meta">${s.tag}</div></div>
   <div class="intro sumintro">${s.intro}</div>
   <div class="stage"></div>
   <section class="sumsec"><h3>כל הנוסחאות</h3><div class="hint">לחצו על גודל בנוסחה כדי להדגיש אותו בשרטוט, ולהפך</div><div class="fg">${s.formulas.map(f=>`<div class="f"><div class="ft">${f[0]}</div>${f[1]}</div>`).join('')}</div></section>
   <section class="sumsec"><h3>שאלות בסיסיות</h3><div class="bq"></div></section>
   <button type="button" class="btn pri go">${s.cs?'לנושאי '+CSG.find(c=>c.id===id).label:'לשאלות הבגרות בנושא'} ›</button>`);
  $('.back',v).onclick=()=>{location.hash=(s.cs?'cs-':'phys-')+id};
  $('.go',v).onclick=()=>{location.hash=(s.cs?'cs-':'phys-')+id};
  const bq=$('.bq',v);
  s.qs.forEach((x,i)=>{const d=el(`<div class="q2"><div class="qq"><span class="qn">${i+1}</span>${x.q}</div><div class="btnrow"><button type="button" class="btn">הצג תשובה</button></div><div class="sol" hidden><div class="step">${x.a}</div></div></div>`).firstElementChild;
    const b=$('.btn',d),so=$('.sol',d);b.onclick=()=>{so.hidden=!so.hidden;b.textContent=so.hidden?'הצג תשובה':'הסתר תשובה'};bq.appendChild(d)});
  const api=mountScene($('.stage',v),SC[s.sc],v);live.push(api);wireLinks(v);
  app.replaceChildren(v);
}

/* ---------- theme + boot ---------- */
(function(){
  const root=document.documentElement,tb=$('#theme');
  const apply=m=>{if(m)root.setAttribute('data-theme',m);else root.removeAttribute('data-theme')};
  apply(store.get('theme',null));
  tb.onclick=()=>{const dark=root.getAttribute('data-theme')==='dark'||(!root.getAttribute('data-theme')&&matchMedia('(prefers-color-scheme:dark)').matches);const n=dark?'light':'dark';apply(n);store.set('theme',n)};
  $$('.tabs button').forEach(b=>b.onclick=()=>{location.hash=b.dataset.t==='cs'?'cs-'+store.get('csg','basics'):(b.dataset.t==='math'?'map-math':b.dataset.t==='chem'?'map-chem':'map-phys')});
  route();
})();

(function(){const s=document.getElementById('splash');if(!s)return;let done=false;const hide=()=>{if(done)return;done=true;s.classList.add('out');setTimeout(()=>s.remove(),450)};
 s.addEventListener('click',hide);setTimeout(hide,matchMedia('(prefers-reduced-motion:reduce)').matches?500:1900)})();

/* clean math: X_{...} / X_y / ^{...} in text become real sub/superscripts */
/* universal math rendering: every math run in math-lesson text becomes LaTeX -> native MathML (stacked fractions, full root roofs, real sub/superscripts) */
(function(){
  const E='A-Za-z0-9\\)\\]\\}¹²³⁰-⁹⁺⁻ⁿᵏ₀-₉′°π%!∞',B='A-Za-z0-9\\s=,.+\\-−·•×÷\\/^_(){}\\[\\]¹²³⁰-⁹⁺⁻ⁿᵏ₀-₉₊₋′°√∛π∫Σ∑∞⟹⟺→≥≤≠<>|!%∈∧±≈αβγδθλμω',
   re=new RegExp('(?:\\$[^$\\n]+\\$)|(?:-(?=[0-9A-Za-z√(]))?[A-Za-z0-9\\(√∛π∫Σ∑∞−\\[\\{][A-Za-z0-9\\(√∛π∫Σ∑∞′\\{]*(?:['+B+']*['+E+'])?','g');
  const skip=/^(SCRIPT|STYLE|TEXTAREA|INPUT|OPTION|MATH|SVG|svg|text|tspan|TITLE)$/,HEB=/[֐-׿]/;
  const on=()=>/^#(deck-m\d|map-math)/.test(location.hash);
  const mk=src=>{const tex=src[0]==='$'?src.slice(1,-1):MML.raw2tex(src);const s=document.createElement('span');s.className='mt';s.dir='ltr';s.innerHTML=MML.tex2mml(tex);if(s.firstChild.getAttribute&&s.firstChild.getAttribute('display')==='block')s.classList.add('blk');return s};
  const wrap=(n,force)=>{
    if(n.nodeType===3){const s=n.nodeValue,p=n.parentNode;if(!p||skip.test(p.nodeName)||p.closest('.mt,svg,math'))return;
      const f=force||p.closest('.eq,.mqb');const sig=/[=≥≤√∫→⟹²³ⁿ₀-₉]|[A-Za-z0-9)]\/[A-Za-z0-9(]/.test(s);if(!/[A-Za-z0-9√∫]|\$/.test(s)||(!f&&!sig&&!HEB.test(s)))return;
      re.lastIndex=0;const fr=document.createDocumentFragment();let last=0,m,any=false;
      while((m=re.exec(s))){if(!m[0].trim())continue;if(/^[0-9]+\.?$/.test(m[0])&&HEB.test(s)&&!p.closest('.eq,.mqb'))continue;fr.appendChild(document.createTextNode(s.slice(last,m.index)));fr.appendChild(mk(m[0]));last=m.index+m[0].length;any=true}
      if(!any)return;fr.appendChild(document.createTextNode(s.slice(last)));p.replaceChild(fr,n);return}
    if(n.nodeType===1&&!skip.test(n.nodeName)&&!n.closest('svg,.mt'))[...n.childNodes].forEach(c=>wrap(c,force))};
  const root=document.getElementById('app')||document.body;
  new MutationObserver(ms=>{if(!on())return;for(const m of ms)for(const a of m.addedNodes)wrap(a)}).observe(root,{childList:true,subtree:true});
  window.addEventListener('hashchange',()=>setTimeout(()=>on()&&wrap(root),60));if(on())wrap(root);
})();
