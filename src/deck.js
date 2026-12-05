'use strict';
/* ===== curriculum navigator, horizontal slide deck, golden lesson ===== */
const lessonHref=id=>id.startsWith('deck-')?id:'les-'+id;
const lessonTitle=id=>id.startsWith('deck-')?(DECKS[id.slice(5)]||{title:id}).title:(CS.find(c=>c.id===id)||{title:id}).title;
function chapterCards(host){
  CH.forEach(ch=>{
    const b=document.createElement('button');b.type='button';b.className='qcard';
    b.innerHTML=`<div class="bdg">${ch.n}</div><div class="tx"><div class="meta">פרק ${ch.n} · ${ch.lessons.length} שיעורים</div><h3>${ch.title}</h3></div>`;
    b.onclick=()=>{location.hash='ch-'+ch.n};host.appendChild(b)});
}
function viewChapter(n){
  stopAll();document.body.classList.remove('deckmode');
  const ch=CH.find(c=>c.n===+n);if(!ch){location.hash='cs-data';return}
  const mode=store.get('chmode','learn');
  const v=el(`<button type="button" class="back">‹ לכל הפרקים</button><div class="qhead"><h2>פרק ${ch.n}: ${ch.title}</h2></div><div class="modeslot"></div><div class="area"></div>`);
  $('.back',v).onclick=()=>{location.hash='cs-data'};
  const m=el(`<div class="chips mode"><button type="button" data-m="learn" aria-pressed="${mode==='learn'}">מצב למידה</button><button type="button" data-m="practice" aria-pressed="${mode==='practice'}">עמוד תרגול</button></div>`).firstElementChild;
  $$('button',m).forEach(b=>b.onclick=()=>{store.set('chmode',b.dataset.m);viewChapter(n)});$('.modeslot',v).appendChild(m);
  const area=$('.area',v);
  if(mode==='learn'){
    area.innerHTML='<div class="list"></div>';
    ch.lessons.forEach(([sh,id,tier],i)=>{const b=document.createElement('button');b.type='button';b.className='qcard';
      b.innerHTML=`<div class="bdg">${i+1}</div><div class="tx"><div class="meta">${tier}${id.startsWith('deck-')?' · 8 שקפים':''}</div><h3>${lessonTitle(id)}</h3></div>`;
      b.onclick=()=>{location.hash=lessonHref(id)};$('.list',area).appendChild(b)});
  }else{
    area.innerHTML='<p class="lead">תרגול של הפרק: שאלות מכל שיעורי הפרק.</p><div class="bq"></div>';
    const bq=$('.bq',area);let k=0;
    ch.lessons.forEach(([sh,id])=>{
      if(id.startsWith('deck-')){const d=el(`<div class="q2"><div class="qq"><span class="qn">${++k}</span>${sh}: אתגרים אינטראקטיביים</div><div class="btnrow"><button type="button" class="btn pri">לעמוד התרגול של השיעור</button></div></div>`).firstElementChild;$('.btn',d).onclick=()=>{store.set('deckpos_'+id.slice(5),7);location.hash=id};bq.appendChild(d);return}
      const c=CS.find(x=>x.id===id);(c&&c.ex||[]).forEach(x=>{
        const d=el(`<div class="q2"><div class="qq"><span class="qn">${++k}</span>${x.q}</div><div class="btnrow"><button type="button" class="btn">הצג תשובה</button></div><div class="sol" hidden><div class="step">${x.a}</div></div></div>`).firstElementChild;
        const b=$('.btn',d),s=$('.sol',d);b.onclick=()=>{s.hidden=!s.hidden;b.textContent=s.hidden?'הצג תשובה':'הסתר תשובה'};bq.appendChild(d)})});
  }
  app.replaceChildren(v);
}

/* ---------- helpers for the deck ---------- */
const ltr=h=>String(h);
function mcq(host,q,opts,correct,why,hint){q=ltr(q);opts=opts.map(ltr);why=ltr(why);hint=hint?ltr(hint):'';
  const d=el(`<div class="mq"><div class="mqq">${q}</div><div class="mqo"></div><div class="mqf" hidden aria-live="polite"></div></div>`).firstElementChild;
  const ord=opts.map((o,i)=>i);for(let i=ord.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[ord[i],ord[j]]=[ord[j],ord[i]]}
  let wrong=0;
  ord.forEach(i=>{const o=opts[i],b=document.createElement('button');b.type='button';b.className='btn mqb';b.innerHTML=o;
    b.onclick=()=>{$$('.mqb',d).forEach(x=>x.classList.remove('ok','no'));const ok=i===correct;b.classList.add(ok?'ok':'no');const f=$('.mqf',d);f.hidden=false;
      if(ok)f.innerHTML='<b>נכון.</b> '+why;else{wrong++;f.innerHTML=wrong===1&&hint?'<b>רמז:</b> '+hint:'<b>איפה הקושי:</b> '+why+' נסו שוב.'}};
    $('.mqo',d).appendChild(b)});
  host.appendChild(d);return d;
}
function describeKey(k,P){
  const c=nnCalc(P.x1,P.x2,1),x=[P.x1,P.x2],m=k.match(/^(a0|a1|a2|w1|w2|b1|b2)_(\d)(?:_(\d))?$/);if(!m)return null;
  const T=m[1],i=+m[2],j=+m[3];
  const sup=(l)=>`<sup>[${l}]</sup>`;
  if(T==='a0')return{t:`קלט: a<sub>${i}</sub>${sup(0)} = x<sub>${i}</sub>`,eq:`a<sub>${i}</sub>${sup(0)} = ${nf(x[i-1],1)}`,m:'נוירון קלט: הערך של המאפיין ה־'+i+'.'};
  if(T==='a1')return{t:`נוירון ${i} בשכבה [1]`,eq:`z<sub>${i}</sub>${sup(1)} = ${nf(c.z[i-1],2)} &emsp; a<sub>${i}</sub>${sup(1)} = σ(z) = ${nf(c.h[i-1],2)}`,m:'שני שלבים: סכום לינארי z ואז הפעלה σ.'};
  if(T==='a2')return{t:'נוירון הפלט',eq:`z${sup(2)} = ${nf(c.z2,2)} &emsp; ŷ = a<sub>1</sub>${sup(2)} = σ(z) = ${nf(c.yh,3)}`,m:'הניבוי של הרשת.'};
  if(T==='w1'){const w=NN.W1[i-1][j-1];return{t:`משקל w<sub>${i},${j}</sub>${sup(1)}`,eq:`w<sub>${i},${j}</sub>${sup(1)} = ${w} &emsp; w·a<sub>${j}</sub>${sup(0)} = ${w}·${nf(x[j-1],1)} = ${nf(w*x[j-1],2)}`,m:`אינדקס ראשון ${i}: נוירון היעד בשכבה [1]. אינדקס שני ${j}: נוירון המקור בשכבה [0].`}}
  if(T==='w2'){const w=NN.W2[j-1];return{t:`משקל w<sub>1,${j}</sub>${sup(2)}`,eq:`w<sub>1,${j}</sub>${sup(2)} = ${w} &emsp; w·a<sub>${j}</sub>${sup(1)} = ${w}·${nf(c.h[j-1],2)} = ${nf(w*c.h[j-1],2)}`,m:`יעד: נוירון 1 בשכבה [2]. מקור: נוירון ${j} בשכבה [1].`}}
  if(T==='b1')return{t:`הטיה b<sub>${i}</sub>${sup(1)}`,eq:`b<sub>${i}</sub>${sup(1)} = ${NN.b1[i-1]}`,m:'קבוע שמתווסף לסכום של נוירון '+i+' בשכבה [1].'};
  return{t:`הטיה b<sub>1</sub>${sup(2)}`,eq:`b<sub>1</sub>${sup(2)} = ${NN.b2}`,m:'קבוע שמתווסף לסכום נוירון הפלט.'};
}
function inspector(d){return d?`<div class="insp"><div class="it">${d.t}</div><div class="eq" dir="ltr">${d.eq}</div><div class="im">${d.m}</div></div>`:`<div class="insp muted">לחצו על נוירון, על קו (משקל) או על ריבוע b כדי לראות את האינדקסים והערך החי.</div>`}


const why=(html)=>`<details class="why"><summary>איך הגענו לזה? (הסבר צעד-אחר-צעד)</summary><div class="wb">${html}</div></details>`;
const HOOK={
 newton:'כשאתה עומד באוטובוס והנהג לוחץ פתאום על הגז, למה אתה מרגיש שמשהו דוחף אותך אחורה, והאם באמת יש כוח שדוחף אותך?',
 ball:'כשמטוס כיבוי טס ישר קדימה ומשחרר מיכל מים מעל שריפה, למה הטייס חייב לשחרר את המים הרבה לפני שהוא מגיע מעל האש?',
 circ:'למה רוכב אופנוע חייב להישען הצידה לתוך הסיבוב בכיכר, ומה יקרה אם הכביש יהיה רטוב חלק לגמרי?',
 mom:'למה כשקופצים מגובה מכופפים ברכיים בנחיתה ולא נוחתים עם רגליים ישרות, למרות שמהירות הפגיעה זהה?',
 energy:'למה רכבת הרים לעולם לא יכולה לטפס לגבעה שנייה שגבוהה יותר מהגבעה הראשונה שממנה ירדה (בלי מנוע)?',
 shm:'כשילד מתנדנד בנדנדה ואח שלו הגדול מתיישב לידו, האם הנדנדה תתנדנד לאט יותר או באותו קצב בדיוק?',
 wave:'כשאתה שומע מוזיקה מרמקול, האם האוויר שיוצא מהרמקול טס פיזית עד לאוזן שלך?'};
Object.keys(HOOK).forEach(k=>{if(LES[k]&&LES[k][0])LES[k][0].hook=HOOK[k]});
/* ---------- the golden lesson ---------- */
const ICON={ch:'<svg class="ico" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6"/></svg>'};
const DECKS={};

function viewDeck(id){
  stopAll();const D=DECKS[id];if(!D){location.hash='cs-data';return}
  document.body.classList.add('deckmode');
  const N=D.slides.length;let cur=Math.min(store.get('deckpos_'+id,0),N-1);store.set('deckpos_'+id,0);
  const v=el(`<div class="topbar"><button type="button" class="back">‹ למפה</button><div class="chips mode dm"><button type="button" data-m="learn">מצב למידה</button><button type="button" data-m="practice">זירת תרגול</button></div></div>
   <div class="stepper">${D.slides.map((s,i)=>`<button type="button" data-i="${i}" aria-label="${s.name}"><i></i><span>${s.name}</span></button>`).join('')}</div>
   <div class="deck"></div>
   <div class="decknav"><button type="button" class="btn prev">${ICON.ch}הקודם</button><span class="cnt" dir="ltr"></span><button type="button" class="btn pri next">הבא${ICON.ch}</button></div>`);
  const deck=$('.deck',v),slides=D.slides.map((s,i)=>{const e=document.createElement('section');e.className='slide';e.dataset.i=i;deck.appendChild(e);return e});
  const done=new Set(),cx={go:n=>show(n),mount(host,key,root,cb){const api=mountScene(host,SC[key],root);live.push(api);wireLinks(root);if(cb)cb(api);return api}};
  function show(n){
    n=clamp(n,0,N-1);live.forEach(a=>a&&a.stop&&a.stop());
    cur=n;slides.forEach((s,i)=>{s.style.transform=`translateX(${(cur-i)*100}%)`;s.classList.toggle('cur',i===cur);s.inert=i!==cur});
    if(!done.has(n)){done.add(n);D.slides[n].render(slides[n],cx)}
    $$('.stepper button',v).forEach((b,i)=>{b.classList.toggle('on',i===cur);b.classList.toggle('dn',i<cur)});
    $$('.dm button',v).forEach(b=>b.setAttribute('aria-pressed',String((b.dataset.m==='practice')===(cur===N-1))));
    $('.cnt',v).textContent=`${cur+1} / ${N}`;if(cur===N-1)(store.set('vis_deck-'+id,1),id==='ball'&&store.set('vis_ball_0',1));$('.prev',v).disabled=cur===0;$('.next',v).disabled=cur===N-1;
    slides[cur].scrollTop=0;
  }
  $('.back',v).onclick=()=>{location.hash=D.back};
  $('.prev',v).onclick=()=>show(cur-1);$('.next',v).onclick=()=>show(cur+1);
  $$('.stepper button',v).forEach(b=>b.onclick=()=>show(+b.dataset.i));
  $$('.dm button',v).forEach(b=>b.onclick=()=>show(b.dataset.m==='practice'?N-1:0));
  app.replaceChildren(v);
  const fit=()=>{const r=deck.getBoundingClientRect(),tabs=$('.tabs').offsetHeight,nav=$('.decknav',v).offsetHeight;deck.style.height=Math.max(340,innerHeight-r.top-nav-tabs-18)+'px'};
  fit();addEventListener('resize',fit);
  const key=e=>{if(!document.body.classList.contains('deckmode'))return;if(/INPUT|TEXTAREA/.test((e.target||{}).tagName))return;if(e.key==='ArrowLeft')show(cur+1);if(e.key==='ArrowRight')show(cur-1);if(e.key==='Escape'&&slides[cur].reset)slides[cur].reset();if(e.key===' '&&!/BUTTON|A/.test((e.target||{}).tagName)){const pb=$('.play',slides[cur]);if(pb){pb.click();e.preventDefault()}}};
  document.addEventListener('keydown',key);
  let sx=null;deck.addEventListener('touchstart',e=>{sx=e.touches[0].clientX},{passive:true});
  deck.addEventListener('touchend',e=>{if(sx==null)return;const dx=e.changedTouches[0].clientX-sx;sx=null;if(Math.abs(dx)>70&&!e.target.closest('input,.scn-wrap svg'))show(cur+(dx<0?1:-1))},{passive:true});
  show(cur);
}

/* ---------- ballistics flagship deck (physics unit 2, lesson 1) ---------- */
const BALL_SLIDES=[
 {name:'שאלה',render(h){h.innerHTML='<div class="bigq">כשמטוס כיבוי טס ישר קדימה ומשחרר מיכל מים מעל שריפה, למה הטייס חייב לשחרר את המים הרבה לפני שהוא מגיע מעל האש?</div><p class="sub">שיעור מבוא · יחידה 2: בליסטיקה</p>'}},
 {name:'דוגמה חיה',render(h,cx){h.innerHTML='<h3 class="sh">דוגמה חיה: מטוס כיבוי</h3><p>המטוס טס במהירות 80 מ״ש בגובה 300 מ׳. המים משתחררים עם המהירות האופקית של המטוס, ולכן ממשיכים קדימה בזמן שהם נופלים. שימו לב: המטוס נשאר ישירות מעל המים כל הזמן.</p><div class="cv"></div>';
   cx.mount($('.cv',h),'PB1',h,api=>{api.set({v:80,H:300,d:630},0);api.play()})}},
 {name:'העמקה',render(h){h.innerHTML=`<h3 class="sh">שני צירים שלא מפריעים זה לזה</h3><div class="cards3">
  <div class="ncard"><b>1. אופקית: מהירות קבועה</b><p>אחרי השחרור אף כוח אופקי לא פועל (מתעלמים מהאוויר), ולכן:</p><div class="eq" dir="ltr">x = v·t</div>${why('<p>1. כוח שקול אופקי הוא 0, ולכן תאוצה אופקית היא 0.</p><p>2. מהירות אופקית נשארת v כל הזמן.</p><p>3. מרחק = מהירות · זמן, ולכן x = v·t. למשל 80·2 = 160 מ׳ אחרי 2 שניות.</p>')}</div>
  <div class="ncard"><b>2. אנכית: נפילה חופשית</b><p>המים מתחילים בלי מהירות אנכית ומואצים בתאוצת הכובד:</p><div class="eq" dir="ltr">h = ½·g·t²</div>${why('<p>1. תאוצה אנכית g = 9.8 מ״ש² כלפי מטה, ומהירות התחלתית אנכית 0.</p><p>2. הנפילה אחרי t שניות היא ½·g·t². אחרי 2 שניות: ½·9.8·4 = 19.6 מ׳.</p><p>3. נפילה של H = 300 מ׳ מסתיימת כש־½·9.8·t² = 300, כלומר t² = 61.2 ו־t ≈ 7.8 שניות.</p>')}</div>
  <div class="ncard"><b>3. חיבור הצירים</b><p>הזמן הוא המשותף לשני הצירים:</p><div class="eq" dir="ltr">T = √(2H/g) &emsp; R = v·T</div>${why('<p>1. מהציר האנכי: T = √(2H/g) = √(2·300/9.8) ≈ 7.82 שנ׳.</p><p>2. מהציר האופקי: R = v·T = 80·7.82 ≈ 626 מ׳.</p><p>3. לכן הטייס משחרר כ־626 מטר לפני האש. הוא לא יכול להמתין, כי המים כבר זזו קדימה במהירות המטוס.</p>')}</div></div>`}},
 {name:'בדיקת צירים',render(h,cx){h.innerHTML='<h3 class="sh">לחצו על גודל כדי לראות את הערך החי</h3><div class="cv"></div><div class="chips pb"><button type="button" data-k="vx">v<sub>x</sub></button><button type="button" data-k="vy">v<sub>y</sub></button><button type="button" data-k="T">T</button><button type="button" data-k="R">R</button></div><div class="ins"></div>';
   const ins=$('.ins',h);ins.innerHTML=inspector(null);let api;
   const show=k=>{const P=api.P,T=Math.sqrt(2*P.H/9.8),R=P.v*T,E={
     vx:{t:'v<sub>x</sub>: מהירות אופקית',eq:`v<sub>x</sub> = v = ${nf(P.v,0)} m/s`,m:'קבועה לכל אורך הנפילה, כי אין כוח אופקי.'},
     vy:{t:'v<sub>y</sub>: מהירות אנכית',eq:`v<sub>y</sub> = g·t &emsp; בנחיתה: ${nf(9.8*T,1)} m/s`,m:'גדלה בקצב קבוע של 9.8 מ״ש בכל שנייה.'},
     T:{t:'T: זמן הנפילה',eq:`T = √(2H/g) = √(2·${P.H}/9.8) = ${nf(T,2)} s`,m:'תלוי רק בגובה, לא במהירות המטוס.'},
     R:{t:'R: הטווח האופקי',eq:`R = v·T = ${nf(P.v,0)}·${nf(T,2)} = ${nf(R,0)} m`,m:'המרחק שבו צריך לשחרר לפני האש.'}}[k];ins.innerHTML=inspector(E)};
   cx.mount($('.cv',h),'PB1',h,a=>{api=a;a.set({v:80,H:300,d:630},.9);h.addEventListener('click',e=>{const k=e.target.closest&&e.target.closest('[data-k]');if(k&&/^(vx|vy|T|R)$/.test(k.dataset.k))show(k.dataset.k)})});
   $$('.pb button',h).forEach(b=>b.onclick=()=>show(b.dataset.k))}},
 {name:'בדיקה',render(h,cx){h.innerHTML='<h3 class="sh">בדיקת הבנה</h3><div class="task"></div><div class="cv"></div>';
   const task=$('.task',h);let step=0,api;
   const mk=()=>{task.innerHTML=`<div class="mqq">שאלה ${step+1} מתוך 3</div>`;
     const nx=()=>{const b=document.createElement('button');b.type='button';b.className='btn pri';b.textContent='הבא';b.onclick=()=>{step++;mk()};task.appendChild(b)};
     if(step===0){task.insertAdjacentHTML('beforeend','<p>כוונו את "מרחק שחרור" כך שהמים ייפלו על האש, ואז לחצו על בדיקה.</p><button type="button" class="btn pri chk">בדיקה</button><div class="fb"></div>');
       $('.chk',task).onclick=()=>{const P=api.P,R=P.v*Math.sqrt(2*P.H/9.8),ok=Math.abs(P.d-R)<=30;$('.fb',task).innerHTML=ok?'<b class="okc">נכון!</b> המרחק הנכון הוא בערך '+nf(R,0)+' מ׳.':`לא בדיוק. השחרור היה ב־${nf(P.d,0)} מ׳ אבל הטווח הוא ${nf(R,0)} מ׳. ${P.d>R?'שחררתם מוקדם מדי':'שחררתם מאוחר מדי'}.`;if(ok)nx()}}
     if(step===1){mcq(task,'המטוס טס פי 2 מהר יותר, באותו גובה. הטווח האופקי R ישתנה פי:',['√2','2','4'],1,'T תלוי רק בגובה ונשאר זהה, ו־R = v·T, ולכן R גדל פי 2.');nx()}
     if(step===2){mcq(task,'הגובה גדל פי 4. זמן הנפילה T ישתנה פי:',['2','4','16'],0,'T = √(2H/g), ולכן פי 4 בגובה נותן פי √4 = 2 בזמן.');nx()}
     if(step===3)task.innerHTML='<p><b class="okc">סיימתם את הבדיקה.</b></p>'};
   mk();cx.mount($('.cv',h),'PB1',h,a=>{api=a})}},
 {name:'נוסחאות',render(h,cx){h.innerHTML=`<h3 class="sh">יחידות ומעבדה</h3><div class="shapes" dir="ltr"><span>x = v·t : (m/s)·s = m</span><span>T = √(2H/g) : √(m / (m/s²)) = s</span><span>R = v·T : (m/s)·s = m</span></div><div class="cv"></div>${why('<p>בדיקת יחידות היא דרך לגלות טעויות. ב־T: m חלקי m/s² נותן s², ושורש של s² הוא s. אם יצאו יחידות אחרות, הנוסחה שגויה.</p>')}`;
   cx.mount($('.cv',h),'PB1',h,a=>a.play())}},
 {name:'סיכום',render(h,cx){h.innerHTML=`<h3 class="sh">שאלות סיכום</h3><div class="qs"></div><div class="sumcardx"><b>סיכום השיעור</b><div class="eq" dir="ltr">x = v·t &emsp; h = ½gt² &emsp; T = √(2H/g) &emsp; R = v·T</div><p>שני הצירים בלתי תלויים וקשורים רק דרך הזמן. המהירות האופקית לא משפיעה על זמן הנפילה.</p>${why('<p>כדור שנזרק אופקית וכדור שנופל חופשי מאותו גובה נוחתים באותו רגע, כי הציר האנכי זהה אצלם: מהירות התחלתית אנכית 0.</p>')}</div><button type="button" class="btn pri go">מעבר לעמוד התרגול</button>`;
   const qs=$('.qs',h);
   mcq(qs,'למה הטייס משחרר את המים לפני שהוא מעל האש?',['המים ממשיכים קדימה במהירות המטוס בזמן הנפילה','הכבידה דוחפת אותם אחורה','המים נעצרים באוויר'],0,'המהירות האופקית נשמרת, ובזמן הנפילה המים עוברים R = v·T קדימה.');
   mcq(qs,'מה גורם לזמן הנפילה?',['מהירות המטוס','הגובה בלבד','משקל המים'],1,'T = √(2H/g) תלוי רק בגובה ובתאוצת הכובד.');
   mcq(qs,'איפה המטוס ביחס למים בזמן הנפילה (בלי התנגדות אוויר)?',['לפני המים','מאחורי המים','ישירות מעל המים'],2,'לשניהם אותה מהירות אופקית, ולכן אותו x בכל רגע.');
   $('.go',h).onclick=()=>cx.go(7)}},
 {name:'תרגול',render(h,cx){h.innerHTML='<h3 class="sh">עמוד התרגול</h3><div class="chips pr"><button type="button" aria-pressed="true" data-i="0">1 חישוב</button><button type="button" aria-pressed="false" data-i="1">2 נפילה חופשית</button><button type="button" aria-pressed="false" data-i="2">3 גובה</button></div><div class="pa"></div>';
   const pa=$('.pa',h);
   const run=i=>{$$('.pr button',h).forEach(b=>b.setAttribute('aria-pressed',String(+b.dataset.i===i)));pa.innerHTML='';
    if(i===0){pa.innerHTML='<p>המטוס טס ב־100 מ״ש בגובה 200 מ׳. כוונו את מרחק השחרור כדי לפגוע באש.</p><div class="cv"></div><button type="button" class="btn pri chk">בדיקה</button><div class="fb"></div>';let api;
      cx.mount($('.cv',pa),'PB1',h,a=>{api=a;a.set({v:100,H:200,d:300},0)});
      $('.chk',pa).onclick=()=>{const T=Math.sqrt(2*200/9.8),R=100*T,ok=Math.abs(api.P.d-R)<=30&&api.P.v===100&&api.P.H===200;$('.fb',pa).innerHTML=ok?`<b class="okc">נכון!</b> T = ${nf(T,2)} שנ׳ ו־R ≈ ${nf(R,0)} מ׳.`:`עדיין לא. ודאו שהמהירות 100 והגובה 200, ושימוש ב־R = v·√(2H/g).`}}
    if(i===1)mcq(pa,'כדור נזרק אופקית וכדור אחר נופל חופשי, שניהם מאותו גובה באותו רגע. איזה נוחת קודם?',['הנופל חופשי','הנזרק אופקית','שניהם יחד'],2,'הציר האנכי זהה: מהירות התחלתית אנכית 0 ואותו גובה, ולכן אותו T.');
    if(i===2)mcq(pa,'מטוס שחרר מים מגובה 500 מ׳ במקום 125 מ׳, באותה מהירות. הטווח האופקי גדל פי:',['2','4','√2'],0,'H גדל פי 4, T גדל פי 2, ו־R = v·T גדל פי 2.')};
   $$('.pr button',h).forEach(b=>b.onclick=()=>run(+b.dataset.i));run(0)}}];
DECKS.ball={title:'בליסטיקה: מטוס כיבוי וצירים בלתי תלויים',back:'phys-ball',slides:BALL_SLIDES};

/* ---------- winding skill map ---------- */
const SVGNS='http://www.w3.org/2000/svg';
function windingMap(nodes){
  const W=360,step=96,H=nodes.length*step+30,pts=nodes.map((n,i)=>[180+Math.sin(i*1.25)*92,50+i*step]);
  const svg=document.createElementNS(SVGNS,'svg');svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.setAttribute('class','wmap');
  let d='M'+pts[0].join(',');for(let i=1;i<pts.length;i++){const a=pts[i-1],b=pts[i],my=(a[1]+b[1])/2;d+=` C${a[0]},${my} ${b[0]},${my} ${b[0]},${b[1]}`}
  const path=document.createElementNS(SVGNS,'path');path.setAttribute('d',d);path.setAttribute('class','wpath');svg.appendChild(path);
  nodes.forEach((n,i)=>{const [x,y]=pts[i],g=document.createElementNS(SVGNS,'g');g.setAttribute('class','wn '+n.state);g.setAttribute('tabindex','0');g.setAttribute('role','button');g.setAttribute('aria-label',n.label+' '+n.sub);
    g.innerHTML=`${n.state==='cur'?`<circle class="ring" cx="${x}" cy="${y}" r="30"/>`:''}<circle class="nd" cx="${x}" cy="${y}" r="27"/>${n.state==='done'?`<path class="ck" d="M${x-10},${y} l7,8 l13,-16"/>`:n.last?`<path class="ck" d="M${x-9},${y-9} l18,9 l-18,9z"/>`:`<text class="nn" x="${x}" y="${y+6}">${i+1}</text>`}<text class="nl" x="${x}" y="${y+46}">${n.label}</text><text class="ns" x="${x}" y="${y+61}">${n.sub}</text>`;
    g.onclick=n.go;g.onkeydown=e=>{if(e.key==='Enter'||e.key===' ')n.go()};svg.appendChild(g)});
  return svg;
}
const mastery=ids=>{const d=ids.filter(i=>store.get('vis_'+i,0)).length;return `<div class="xp"><div class="xpb"><i style="width:${ids.length?Math.round(d/ids.length*100):0}%"></i></div><span>שליטה: ${d} מתוך ${ids.length} שיעורים</span></div>`};
function dataMap(host){
  const ids=CH.flatMap(c=>c.lessons.map(l=>l[1]));host.insertAdjacentHTML('beforebegin',mastery(ids));
  CH.forEach(ch=>{
    const sec=document.createElement('section');sec.className='unit';sec.innerHTML=`<div class="ban"><span>פרק ${ch.n}</span><h3>${ch.title}</h3></div>`;
    let curSet=false;
    const nodes=ch.lessons.map(([sh,id,tier])=>{const done=!!store.get('vis_'+id,0);const st=done?'done':(!curSet?(curSet=true,'cur'):'av');return{label:sh,sub:tier,state:st,go:()=>{location.hash=lessonHref(id)}}});
    nodes.push({label:'זירת תרגול',sub:'',state:'av',last:true,go:()=>{store.set('chmode','practice');location.hash='ch-'+ch.n}});
    sec.appendChild(windingMap(nodes));host.appendChild(sec)});
}
const UNITS=[['newton','יחידה 1: חוק שני של ניוטון'],['ball','יחידה 2: בליסטיקה'],['circ','יחידה 3: תנועה מעגלית'],['mom','יחידה 4: מתקף ותנע'],['energy','יחידה 5: עבודה ואנרגיה'],['shm','יחידה 6: תנועה הרמונית'],['wave','יחידה 7: גלים']];
const TIER=['שיעור מבוא','שיעור המשך','שיעור העמקה'];
function viewMap(){
  stopAll();document.body.classList.remove('deckmode');
  const v=el(`<p class="lead">מסלול הפיזיקה: כל יחידה פותחת בחידה מהחיים. לחצו על תחנה כדי להתחיל.</p><div class="units"></div>`);
  const ids=[];UNITS.forEach(([t])=>(LES[t]||[]).forEach((_,i)=>ids.push(`${t}_${i}`)));
  $('.units',v).insertAdjacentHTML('beforebegin',mastery(ids));
  let curSet=false;
  UNITS.forEach(([t,title])=>{
    const sec=document.createElement('section');sec.className='unit';sec.innerHTML=`<div class="ban"><span>${title.split(':')[0]}</span><h3>${title.split(': ')[1]}</h3></div>`;
    const nodes=(LES[t]||[]).map((s,i)=>{const done=!!store.get(`vis_${t}_${i}`,0);const st=done?'done':(!curSet?(curSet=true,'cur'):'av');
      return{label:TIER[i]||('שלב '+(i+1)),sub:(t==='ball'&&i===0)?'8 שקפים':'',state:st,go:()=>{if(t==='ball'&&i===0){location.hash='deck-ball';return}store.set('st_'+t,i);store.set('mode','lesson');location.hash='phys-'+t}}});
    nodes.push({label:'זירת תרגול',sub:'',state:'av',last:true,go:()=>{store.set('mode','practice');location.hash='phys-'+t}});
    sec.appendChild(windingMap(nodes));$('.units',v).appendChild(sec)});
  app.replaceChildren(v);
}

/* ---------- home: choose lesson or practice, then subject ---------- */
function viewHome(){
  stopAll();document.body.classList.remove('deckmode');
  const mode=store.get('hm','lesson');
  const v=el(`<h2 class="hq">מה עושים היום?</h2>
   <div class="hchoice"><button type="button" data-m="lesson" aria-pressed="${mode==='lesson'}"><b>שיעור</b><small>לומדים דבר אחד בכל פעם, עם דיאגרמות</small></button><button type="button" data-m="practice" aria-pressed="${mode==='practice'}"><b>תרגול</b><small>שאלות, אתגרים ושאלות בגרות</small></button></div>
   <p class="lead">${mode==='lesson'?'בחרו נושא ופתחו את מפת השיעורים:':'בחרו נושא ופתחו את זירת התרגול:'}</p><div class="list hs"></div>`);
  $$('.hchoice button',v).forEach(b=>b.onclick=()=>{store.set('hm',b.dataset.m);viewHome()});
  const go=(grp)=>{
    if(grp==='phys'){if(mode==='lesson')location.hash='map-phys';else{store.set('mode','practice');location.hash='phys-'+store.get('ptopic','ball')}}
    if(grp==='math'){if(mode==='lesson')location.hash='map-math';else{store.set('mode','practice');location.hash='phys-'+store.get('mtopic','calc')}}
    if(grp==='chem')location.hash='map-chem';
    if(grp==='cs'){if(mode==='lesson')location.hash='cs-data';else{store.set('chmode','practice');location.hash='ch-1'}}};
  [['phys','פיזיקה','חוק שני, בליסטיקה, תנועה מעגלית, תנע, אנרגיה, תנודות וגלים'],['math','מתמטיקה','שאלון 571: אינדוקציה, סדרות, הסתברות, גאומטריה, טריגונומטריה וחדו״א'],['chem','כימיה','מול, חומרים יוניים, שריפה, גורם מגביל, ריכוז ושיקוע'],['cs','מדעי המחשב','פרקים: וקטורים ומטריצות, התפלגות, K-Means, גרדיאנט, רגרסיה ורשתות נוירונים']].forEach(([g,t,s])=>{
    const b=document.createElement('button');b.type='button';b.className='qcard';b.innerHTML=`<div class="tx"><h3>${t}</h3><div class="meta">${s}</div></div>`;b.onclick=()=>go(g);$('.hs',v).appendChild(b)});
  app.replaceChildren(v);
}
