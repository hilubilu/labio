'use strict';
/* ===== Chemistry scenes: mole bridge, ionic dissolution, combustion balance, limiting reactant, concentration, precipitation ===== */
const CHC={re:'#2563EB',pr:'#059669',lim:'#DC2626',ex:'#D97706',vi:'#7C3AED',gr:'#94a3b8'};
const chRnd=i=>{const v=Math.sin(i*127.1+11.7)*43758.5453;return v-Math.floor(v)};
/* CH1: mass -> moles -> particles */
SC.CH1={box:[380,260],dur:1,slow:1,
 modes:[{id:'h2',label:'H₂'},{id:'ch4',label:'CH₄'},{id:'h2o',label:'H₂O'}],
 params:[{id:'m',label:'מסה (גרם)',min:.5,max:10,step:.5,val:.5,fmt:v=>nf(v,1)}],
 build(S,st){st.box=[];st.bt=[];st.bv=[];[[265,'מסה'],[140,'מולים'],[15,'אטומים']].forEach(([x,l],i)=>{st.box.push(S.rect(x,150,100,60,'cell',{style:'fill:none;stroke:#94a3b8;stroke-width:2'}));st.bt.push(S.text(x+50,196,l,'lbl muted'));st.bv.push(S.text(x+50,168,'','lbl strong'))});
  S.text(127,178,'←','lbl muted');S.text(252,178,'←','lbl muted');
  st.at=[];for(let i=0;i<5;i++)st.at.push(S.circle(0,0,9,'obj'));
  st.t1=S.text(190,78,'','lbl strong');st.t2=S.text(190,54,'','lbl muted');st.t3=S.text(190,30,'','lbl muted');st.t4=S.text(190,8,'','lbl muted')},
 update(st,t,P,S){
  const M={h2:{M:2,a:2,c:[['#2563EB',-9,0],['#2563EB',9,0]],f:'H₂'},ch4:{M:16,a:5,c:[['#475569',0,0],['#2563EB',-18,10],['#2563EB',18,10],['#2563EB',-18,-10],['#2563EB',18,-10]],f:'CH₄'},h2o:{M:18,a:3,c:[['#DC2626',0,5],['#2563EB',-17,-8],['#2563EB',17,-8]],f:'H₂O'}}[P.mode];
  const n=P.m/M.M,N=n*M.a*6.02;
  for(let i=0;i<5;i++){const on=i<M.c.length;st.at[i].style.display=on?'':'none';if(on){S.setCircle(st.at[i],190+M.c[i][1],118+M.c[i][2]);st.at[i].style.fill=M.c[i][0]}}
  S.setText(st.bv[0],315,168,nf(P.m,1)+' g');S.setText(st.bv[1],190,168,nf(n,3)+' mol');S.setText(st.bv[2],65,168,nf(N,2)+'×10²³');
  S.setText(st.t1,190,78,`n = m / Mw = ${nf(P.m,1)} / ${M.M} = ${nf(n,3)} mol`);
  S.setText(st.t2,190,54,`בכל מולקולת ${M.f}: ${M.a} אטומים, לכן ${nf(n*M.a,3)} mol אטומים`);
  S.setText(st.t3,190,30,`N = n × N_A, N_A = 6.02×10²³`);
  S.setText(st.t4,190,8,'');
 }};
/* CH2: dissolution of an ionic lattice */
SC.CH2={box:[380,260],dur:1,slow:1,
 modes:[{id:'nacl',label:'NaCl'},{id:'cacl2',label:'CaCl₂'},{id:'al2',label:'Al₂(SO₄)₃'}],
 params:[{id:'n',label:'מולי המלח',min:.1,max:1,step:.1,val:.5,fmt:v=>nf(v,1)}],
 build(S,st){st.lat=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)st.lat.push(S.circle(35+c*26,150-r*26+12,9,'obj',{style:'fill:'+((r+c)%2?CHC.lim:CHC.re)}));
  st.sol=S.rect(190,100,170,100,'cell',{style:'fill:rgba(37,99,235,.08);stroke:#94a3b8;stroke-width:2'});S.text(145,150,'→','lbl muted');
  st.io=[];for(let i=0;i<5;i++)st.io.push(S.circle(0,0,10,'obj'));
  st.t0=S.text(70,88,'סריג','lbl muted');st.t0b=S.text(275,88,'בתמיסה','lbl muted');
  st.t1=S.text(190,66,'','lbl strong');st.t2=S.text(190,42,'','lbl muted');st.t3=S.text(190,18,'','lbl muted')},
 update(st,t,P,S){
  const D={nacl:{c:1,a:1,f:'NaCl → Na⁺ + Cl⁻',cn:'Na⁺',an:'Cl⁻'},cacl2:{c:1,a:2,f:'CaCl₂ → Ca²⁺ + 2Cl⁻',cn:'Ca²⁺',an:'Cl⁻'},al2:{c:2,a:3,f:'Al₂(SO₄)₃ → 2Al³⁺ + 3SO₄²⁻',cn:'Al³⁺',an:'SO₄²⁻'}}[P.mode];
  const tot=D.c+D.a;for(let i=0;i<5;i++){const on=i<tot;st.io[i].style.display=on?'':'none';if(on){S.setCircle(st.io[i],215+i*31+(i%2?0:0),150+(i%2?-18:18));st.io[i].style.fill=i<D.c?CHC.re:CHC.lim}}
  S.setText(st.t1,190,66,D.f);S.setText(st.t2,190,42,`${nf(P.n,1)} mol מלח: ${nf(P.n*D.c,2)} mol ${D.cn} ו־${nf(P.n*D.a,2)} mol ${D.an}`);
  S.setText(st.t3,190,18,`סך היונים: ${nf(P.n*tot,2)} mol`);
 }};
/* CH3: combustion atom balance */
SC.CH3={box:[380,260],dur:1,slow:1,
 modes:[{id:'ch4',label:'CH₄'},{id:'c3h8',label:'C₃H₈'},{id:'c8h18',label:'C₈H₁₈'}],
 params:[{id:'o2',label:'מקדם O₂',min:.5,max:14,step:.5,val:1,fmt:v=>nf(v,1)}],
 build(S,st){st.l=[];st.r=[];st.lt=[];['C','H','O'].forEach((e,i)=>{const y=150-i*44;st.lt.push(S.text(26,y+10,e,'lbl strong'));st.l.push(S.rect(44,y+14,1,10,'cell',{style:'fill:'+CHC.re}));st.r.push(S.rect(44,y,1,10,'cell',{style:'fill:'+CHC.pr}))});
  st.ct=[];for(let i=0;i<3;i++)st.ct.push(S.text(345,150-i*44+10,'','lbl idx'));
  st.t0=S.text(190,222,'','lbl strong');st.t1=S.text(190,30,'','lbl strong');st.t2=S.text(190,8,'','lbl muted');S.text(100,196,'כחול: מגיבים','lbl muted');S.text(280,196,'ירוק: תוצרים','lbl muted')},
 update(st,t,P,S){
  const F={ch4:[1,4,'CH₄'],c3h8:[3,8,'C₃H₈'],c8h18:[8,18,'C₈H₁₈']}[P.mode],x=F[0],y=F[1],need=x+y/4;
  const left=[x,y,2*P.o2],right=[x,y,2*x+y/2],mx=Math.max(...left,...right),sc=270/mx;
  for(let i=0;i<3;i++){const yb=150-i*44;setR(st.l[i],44,yb+14,Math.max(left[i]*sc,1),10,S);setR(st.r[i],44,yb,Math.max(right[i]*sc,1),10,S);
   const ok=left[i]===right[i];S.setText(st.ct[i],345,yb+10,`${nf(left[i],1)} = ${nf(right[i],1)}`);st.ct[i].style.fill=ok?CHC.pr:CHC.lim;st.ct[i].style.opacity=1}
  st.l[2].style.fill=left[2]===right[2]?CHC.re:CHC.lim;
  S.setText(st.t0,190,222,`1 ${F[2]} + ${nf(P.o2,1)} O₂ → ${x} CO₂ + ${nf(y/2,1)} H₂O`);
  S.setText(st.t1,190,30,left[2]===right[2]?'מאוזן: מספר אטומי החמצן שווה':'לא מאוזן: מספר אטומי החמצן שונה');
  S.setText(st.t2,190,8,'מאזנים C, אחר כך H ובסוף O');
 }};
/* CH4: limiting reactant, C3H8 + 5 O2 -> 3 CO2 + 4 H2O */
SC.CH4={box:[380,260],dur:1,slow:1,
 params:[{id:'mf',label:'מסת פרופאן (גרם)',min:.5,max:5,step:.1,val:1.1,fmt:v=>nf(v,1)},{id:'mo',label:'מסת חמצן (גרם)',min:1,max:10,step:.1,val:2.5,fmt:v=>nf(v,1)}],
 build(S,st){S.line(60,110,320,110,'axis',{},S.gBack);st.b1=S.rect(0,0,1,1,'cell');st.b2=S.rect(0,0,1,1,'cell');
  st.x1=S.text(125,98,'C₃H₈','lbl strong');st.x2=S.text(255,98,'O₂','lbl strong');st.v1=S.text(125,0,'','lbl idx');st.v2=S.text(255,0,'','lbl idx');
  st.t1=S.text(190,70,'','lbl strong');st.t2=S.text(190,48,'','lbl muted');st.t3=S.text(190,26,'','lbl muted');st.t4=S.text(190,4,'','lbl muted')},
 update(st,t,P,S){
  const nf1=P.mf/44,no=P.mo/32,q1=nf1,q2=no/5,mx=Math.max(q1,q2),h1=q1/mx*80,h2=q2/mx*80;
  const lim=q2<q1?2:q1<q2?1:0;
  setR(st.b1,95,110,60,h1,S);setR(st.b2,225,110,60,h2,S);
  st.b1.style.fill=lim===1||lim===0?CHC.lim:CHC.re;st.b2.style.fill=lim===2||lim===0?CHC.lim:CHC.re;
  S.setText(st.v1,125,110+h1+8,nf(q1,4));S.setText(st.v2,255,110+h2+8,nf(q2,4));
  S.setText(st.t1,190,70,lim===0?'שני המגיבים מגבילים':`הגורם המגביל: ${lim===1?'פרופאן C₃H₈':'חמצן O₂'}`);
  S.setText(st.t2,190,48,`n(C₃H₈) = ${nf(nf1,4)} mol, n(O₂) = ${nf(no,4)} mol`);
  S.setText(st.t3,190,26,'עמודות: n חלקי המקדם. הקצרה היא המגבילה');
  const left=lim===2?nf1-q2:lim===1?no-5*nf1:0;
  S.setText(st.t4,190,4,lim===0?'אין עודף':`עודף: ${nf(left,4)} mol ${lim===2?'פרופאן':'חמצן'}`);
 }};
/* CH5: concentration, dilution and evaporation */
SC.CH5={box:[380,260],dur:1,slow:1,
 params:[{id:'n',label:'מולי המומס',min:.1,max:1,step:.1,val:.5,fmt:v=>nf(v,1)},{id:'V',label:'נפח התחלתי (מ״ל)',min:100,max:500,step:50,val:200,fmt:v=>nf(v,0)},{id:'d',label:'שינוי נפח (מ״ל)',min:-50,max:400,step:50,val:100,fmt:v=>nf(v,0)}],
 build(S,st){st.w1=S.rect(0,0,1,1,'cell',{style:'fill:rgba(37,99,235,.2);stroke:#2563EB;stroke-width:2'});st.w2=S.rect(0,0,1,1,'cell',{style:'fill:rgba(37,99,235,.2);stroke:#2563EB;stroke-width:2'});
  st.fr1=S.rect(30,120,130,100,'cell',{style:'fill:none;stroke:#94a3b8;stroke-width:2'});st.fr2=S.rect(220,120,130,100,'cell',{style:'fill:none;stroke:#94a3b8;stroke-width:2'});
  st.d1=[];st.d2=[];for(let i=0;i<10;i++){st.d1.push(S.circle(0,0,4,'obj',{style:'fill:#D97706'}));st.d2.push(S.circle(0,0,4,'obj',{style:'fill:#D97706'}))}
  S.text(95,230,'לפני','lbl muted');S.text(285,230,'אחרי','lbl muted');S.text(190,170,'→','lbl strong');
  st.t1=S.text(190,92,'','lbl strong');st.t2=S.text(190,68,'','lbl strong');st.t3=S.text(190,42,'','lbl muted');st.t4=S.text(190,18,'','lbl muted')},
 update(st,t,P,S){
  const V1=P.V,V2=Math.max(P.V+P.d,25),C1=P.n/V1*1000,C2=P.n/V2*1000,h1=V1/900*100,h2=V2/900*100,k=Math.round(P.n*10);
  setR(st.w1,30,120,130,h1,S);setR(st.w2,220,120,130,h2,S);
  for(let i=0;i<10;i++){const on=i<k;[[st.d1,30,h1],[st.d2,220,h2]].forEach(([d,x,h])=>{d[i].style.display=on?'':'none';if(on)S.setCircle(d[i],x+10+chRnd(i+1)*110,120+6+chRnd(i+20)*Math.max(h-12,2))})}
  S.setText(st.t1,190,92,`C₁ = ${nf(P.n,1)} / ${nf(V1/1000,2)} = ${nf(C1,2)} M`);
  S.setText(st.t2,190,68,`C₂ = ${nf(P.n,1)} / ${nf(V2/1000,3)} = ${nf(C2,2)} M`);
  S.setText(st.t3,190,42,P.d>0?'מיהול: מוסיפים מים, n קבוע, הריכוז יורד':P.d<0?'אידוי: הנפח קטן, n קבוע, הריכוז עולה':'ללא שינוי בנפח');
  S.setText(st.t4,190,18,'מספר המולים נשאר זהה בשני הכלים');
 }};
/* CH6: precipitation CaSO4 and spectator ions */
SC.CH6={box:[380,260],dur:1,slow:1,
 params:[{id:'ca',label:'מולי Ca²⁺',min:.01,max:.1,step:.005,val:.045,fmt:v=>nf(v,3)},{id:'so',label:'מולי SO₄²⁻',min:.01,max:.1,step:.005,val:.025,fmt:v=>nf(v,3)},{id:'V',label:'נפח כולל (מ״ל)',min:50,max:300,step:25,val:125,fmt:v=>nf(v,0)}],
 build(S,st){S.line(40,120,340,120,'axis',{},S.gBack);st.b=[0,1,2].map(()=>S.rect(0,0,1,1,'cell'));st.x=[S.text(95,108,'Ca²⁺','lbl strong'),S.text(190,108,'SO₄²⁻','lbl strong'),S.text(285,108,'CaSO₄ (משקע)','lbl strong')];st.v=[0,1,2].map(()=>S.text(0,0,'','lbl idx'));
  st.t1=S.text(190,82,'','lbl strong');st.t2=S.text(190,60,'','lbl muted');st.t3=S.text(190,36,'','lbl muted');st.t4=S.text(190,12,'','lbl muted')},
 update(st,t,P,S){
  const p=Math.min(P.ca,P.so),mx=Math.max(P.ca,P.so),sc=90/mx,vals=[P.ca,P.so,p],cols=[CHC.re,CHC.vi,CHC.pr],xs=[75,170,265];
  for(let i=0;i<3;i++){setR(st.b[i],xs[i],120,40,vals[i]*sc,S);st.b[i].style.fill=cols[i];S.setText(st.v[i],xs[i]+20,120+vals[i]*sc+8,nf(vals[i],3))}
  const lim=P.so<P.ca?'SO₄²⁻':P.ca<P.so?'Ca²⁺':'שניהם';
  S.setText(st.t1,190,82,`גורם מגביל: ${lim}`);S.setText(st.t2,190,60,`משקע: ${nf(p,3)} mol = ${nf(p*136,2)} g (Mw = 136)`);
  S.setText(st.t3,190,36,`[Cl⁻] = ${nf(2*P.ca/P.V*1000,2)} M     [Na⁺] = ${nf(2*P.so/P.V*1000,2)} M`);S.setText(st.t4,190,12,'יונים משקיפים אינם משתתפים בשיקוע');
 }};
