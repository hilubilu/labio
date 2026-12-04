'use strict';
/* ===== energy and simple harmonic motion ===== */
Object.assign(COLOR,{Ek:'v',Ug:'mg',Qh:'f',WF:'F',xx:'dim',Fs:'F',vm:'v',Ts:'dim',Am:'dim',hA:'dim',hA1:'dim',kf:'a'});
function mkBar(S,x,w,cls){return S.rect(x,0,w,0,cls,{})}
function setBar(S,r,x,y0,w,h){r.setAttribute('x',x);r.setAttribute('width',w);r.setAttribute('y',S.Y(y0+Math.max(h,0)));r.setAttribute('height',Math.max(h,0))}
function setRect(S,r,x,y,w,h){r.setAttribute('x',x);r.setAttribute('y',S.Y(y+h));r.setAttribute('width',w);r.setAttribute('height',h)}

/* ES: energy summary */
SC.ES={box:[380,250],dur:1,slow:4,tfmt:null,
 modes:[{id:'nf',label:'ללא חיכוך'},{id:'fr',label:'עם חיכוך'}],
 params:[{id:'h',label:'גובה h',min:.2,max:1,step:.1,val:.8,fmt:v=>nf(v,1)+' m'}],
 build(S,st){
  const pts=[];for(let i=0;i<=60;i++){const x=-1+i/30;pts.push([140+x*105,50+95*x*x])}
  S.path(pts,'curve',{},S.gBack);S.line(20,50,260,50,'dash thin',{},S.gBack);
  st.b=S.circle(0,0,8,'ball');st.h=S.dim('hA');
  st.bE=[mkBar(S,0,28,'bar active'),mkBar(S,0,28,'bar sorted'),mkBar(S,0,28,'bar')];
  S.text(292,38,'E_k','lbl idx');S.text(326,38,'U_g','lbl idx');S.text(360,38,'Q','lbl idx');
  S.line(276,50,374,50,'axis',{},S.gBack);
  st.t1=S.text(12,26,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const m=.5,E0=m*G*P.h,hm=.95,fr=P.mode==='fr',loss=fr?.3:0;
  const x0=-Math.sqrt(P.h/hm),xe=Math.sqrt(P.h*(1-loss)/hm),x=x0+(xe-x0)*t,Q=loss*E0*t,Ug=m*G*hm*x*x,Ek=Math.max(0,E0-Ug-Q);
  S.setCircle(st.b,140+x*105,50+95*x*x+8);
  st.h.set(30,50,30,50+95*P.h/hm,'h',-8,0);
  setBar(S,st.bE[0],278,50,28,Ek/E0*100);setBar(S,st.bE[1],312,50,28,Ug/E0*100);setBar(S,st.bE[2],346,50,28,Q/E0*100);
  S.setText(st.t1,12,26,`E = m·g·h = ${nf(E0,2)} J`);
  S.setText(st.t2,12,8,fr?'החיכוך הופך אנרגיה לחום':'האנרגיה המכנית נשמרת');
 }};

/* E1: bagrut 2026 Q4, track ABC */
SC.E1={box:[380,262],dur:1,slow:4.5,tfmt:null,
 modes:[{id:'e1',label:'ניסוי 1'},{id:'e2',label:'ניסוי 2'},{id:'e3',label:'ניסוי 3'},{id:'e4',label:'ניסוי 4'}],
 layers:[{id:'bars',label:'עמודות אנרגיה',on:true}],
 build(S,st){
  const ang=rad(34),Bx=200,Cx=336,g0=78;Object.assign(st,{ang,Bx,Cx,g0});
  const run=h=>h/Math.tan(ang);
  S.rect(30,g0-12,Cx-30+16,12,'hatchfill',{},S.gBack);
  S.line(Bx,g0,Cx+16,g0,'ground',{},S.gBack);
  S.line(Bx,g0,Bx-run(96),g0+96,'ground',{},S.gBack);
  S.line(Bx-run(96),g0,Bx,g0,'ground',{},S.gBack);
  [['A',80],['A1',64]].forEach(([n,h])=>{const x=Bx-run(h);S.line(x-34,g0+h,x,g0+h,'dash thin',{},S.gBack);S.text(x-44,g0+h-3,n,'lbl idx')});
  S.text(Bx,g0-26,'B','lbl idx');S.text(Cx,g0-26,'C','lbl idx');
  st.hA=S.dim('hA');st.hA1=S.dim('hA1');
  st.b=S.circle(0,0,7,'obj');st.F=S.arrow('F','F');
  st.eb=[mkBar(S,0,26,'bar active'),mkBar(S,0,26,'bar sorted'),mkBar(S,0,26,'bar')];
  st.lb=[S.text(263,154,'E_k','lbl idx'),S.text(299,154,'U_g','lbl idx'),S.text(335,154,'|W_f|','lbl idx')];
  S.line(248,166,360,166,'axis',{},S.gBack);
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const m=.1,{ang,Bx,Cx,g0}=st,e=P.mode,hm=e==='e1'?.8:.64,Lin=hm*100/Math.sin(ang),LB=Cx-Bx,back=e==='e1'||e==='e2';
  const tot=LB+Lin+(back?Lin+LB:0),u=tot*ease(t),p=u/tot;
  let x,y,h,aa;
  if(u<=LB){x=Cx-u;y=g0;h=0;aa=0}
  else if(u<=LB+Lin){const d=u-LB;x=Bx-d*Math.cos(ang);y=g0+d*Math.sin(ang);h=d*Math.sin(ang)/100;aa=ang}
  else if(back&&u<=LB+2*Lin){const d=2*Lin+LB-u;x=Bx-d*Math.cos(ang);y=g0+d*Math.sin(ang);h=d*Math.sin(ang)/100;aa=ang}
  else{x=Bx+(u-LB-2*Lin);y=g0;h=0;aa=0}
  const nx=Math.sin(aa),ny=Math.cos(aa);
  S.setCircle(st.b,x+nx*7,y+ny*7);
  const E0=.8;let Wf=0,WF=0;
  if(e==='e2')Wf=-.32*p;else if(e==='e3'){Wf=-.16*p;WF=.8*p}
  const Ug=m*G*h,Ek=Math.max(0,E0-Ug+Wf+WF),on=P.layers.bars&&e!=='e4';
  st.eb.forEach(r=>r.style.display=on?'':'none');st.lb.forEach(l=>l.style.display=on?'':'none');
  if(on){const k=80;setBar(S,st.eb[0],250,166,26,Ek*k);setBar(S,st.eb[1],286,166,26,Ug*k);setBar(S,st.eb[2],322,166,26,Math.abs(Wf)*k)}
  const run=h2=>h2/Math.tan(ang);
  st.hA.set(26,g0,26,g0+80,'h',-8,0).show(true);
  st.hA1.set(44,g0,44,g0+64,'0.8h',-14,0).show(e!=='e1');
  const dirx=e==='e4'?-1:-Math.cos(aa),diry=e==='e4'?0:Math.sin(aa);
  st.F.set(x+nx*7,y+ny*7+18,x+nx*7+34*dirx,y+ny*7+18+34*diry).show((e==='e3'||e==='e4')&&u>0&&u<tot);
  S.setText(st.t1,12,44,e==='e1'?'ללא חיכוך':e==='e2'?'עם חיכוך':e==='e3'?'כוח F בכיוון התנועה':'כוח F אופקי שמאלה');
  S.setText(st.t2,12,26,e==='e4'?'סכמטי: אין מספיק נתונים לחישוב':`E_k = ${nf(Ek,2)} J    U_g = ${nf(Ug,2)} J`);
  S.setText(st.t3,12,8,e==='e3'?`W_F = ${nf(WF,2)} J`:e==='e2'?`W_f = ${nf(Wf,2)} J`:'v₀ = 4 m/s    m = 100 g');
 }};

/* HS: SHM summary: spring + x(t) */
SC.HS={box:[380,272],dur:1,slow:6,tfmt:null,
 params:[{id:'k',label:'קבוע קפיץ k',min:5,max:50,step:5,val:20,fmt:v=>v+' N/m'},{id:'m',label:'מסה m',min:.2,max:2,step:.1,val:.5,fmt:v=>nf(v,1)+' kg'},{id:'A',label:'משרעת A',min:.1,max:.3,step:.05,val:.2,fmt:v=>nf(v,2)+' m'}],
 build(S,st){
  S.line(24,205,356,205,'ground',{},S.gBack);S.rect(24,191,332,14,'hatchfill',{},S.gBack);S.line(30,205,30,258,'post',{},S.gBack);
  st.sp=S.spring(0,0,0,10,7);st.bk=S.rect(0,0,34,30,'obj');S.line(190,205,190,252,'dash thin',{},S.gBack);S.text(190,196,'0','lbl idx');
  st.Am=S.dim('Am');
  S.line(24,110,356,110,'axis',{},S.gBack);
  st.cv=S.path([[0,0]],'curve');st.dot=S.circle(0,0,5.5,'ball');st.T=S.dim('Ts');
  S.text(350,98,'t','lbl idx');
  st.t1=S.text(12,46,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,28,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,10,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const T=2*Math.PI*Math.sqrt(P.m/P.k),w=2*Math.PI/T,A=P.A,tt=t*2*T,x=A*Math.cos(w*tt),px=190+x*400;
  setRect(S,st.bk,px-17,208,34,30);st.sp.set(30,px-17,223);
  st.Am.set(190,252,190+A*400,252,'A',0,-1);
  const ga=40*A/.3,sx=316/(2*T),pts=[];for(let i=0;i<=100;i++){const q=i/100*2*T;pts.push([36+sx*q,110+ga*Math.cos(w*q)])}
  st.cv.setAttribute('points',S.pts(pts));S.setCircle(st.dot,36+sx*tt,110+ga*Math.cos(w*tt));
  st.T.set(36,162,36+sx*T,162,'T',0,-1);
  S.setText(st.t1,12,46,`T = 2π√(m/k) = ${nf(T,2)} s`);
  S.setText(st.t2,12,28,`f = ${nf(1/T,2)} Hz    ω = ${nf(w,2)} rad/s`);
  S.setText(st.t3,12,10,`v_max = ωA = ${nf(w*A,2)} m/s`);
 }};

/* H1: bagrut 2025 Q5, horizontal spring, F(x) table */
SC.H1={box:[380,262],dur:1,slow:5,tfmt:null,
 modes:[{id:'osc',label:'התנודה'},{id:'plot',label:'דיאגרמת פיזור'},{id:'vmx',label:'מהירות מרבית'}],
 build(S,st){
  const X=[60,40,20,0,-10,-30,-50],F=[-9.4,-6.5,-3,0,1.7,5,7.8];st.X=X;st.F=F;
  st.osc=[];
  st.osc.push(S.line(24,90,356,90,'ground',{},S.gBack),S.rect(24,76,332,14,'hatchfill',{},S.gBack),S.line(344,90,344,150,'post',{},S.gBack));
  st.osc.push(S.line(190,90,190,140,'dash thin',{},S.gBack));st.osc.push(S.text(190,70,'x = 0','lbl idx'));
  st.sp=S.spring(0,0,0,10,7);st.bk=S.rect(0,0,36,30,'obj');st.dx=S.dim('xx');st.Fa=S.arrow('Fs','F');st.Va=S.arrow('vm','v');
  /* plot */
  st.pl=[];
  const cx=190,cy=160,sx=2.3,sy=9;
  st.pl.push(S.line(cx-150,cy,cx+150,cy,'axis',{},S.gBack),S.line(cx,cy-96,cx,cy+96,'axis',{},S.gBack));
  [-60,-40,-20,20,40,60].forEach(v=>st.pl.push(S.text(cx+v*sx,cy-14,String(v),'lbl idx')));
  [-10,-5,5,10].forEach(v=>st.pl.push(S.text(cx-18,cy+v*sy-3,String(v),'lbl idx')));
  st.pl.push(S.text(cx+146,cy+10,'x (cm)','lbl idx',{'text-anchor':'end'}),S.text(cx+28,cy+90,'F (N)','lbl idx'));
  st.fit=S.line(cx-60*sx,cy+9.51*sy,cx+60*sx,cy-9.51*sy,'st',{style:'stroke:var(--c-a)'},S.gBack);st.pl.push(st.fit);
  X.forEach((x,i)=>st.pl.push(S.circle(cx+x*sx,cy+F[i]*sy,5,'ball')));
  st.t1=S.text(12,46,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,28,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,10,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const m=P.mode,w=5.63,A=.6,tt=t*2*(2*Math.PI/w),x=A*Math.cos(w*tt),v=-A*w*Math.sin(w*tt),px=190-x*200;
  const osc=m!=='plot';
  st.osc.forEach(e=>e.style.display=osc?'':'none');[st.bk,st.sp.e].forEach(e=>e.style.display=osc?'':'none');
  st.pl.forEach(e=>e.style.display=osc?'none':'');
  setRect(S,st.bk,px-18,92,36,30);st.sp.set(px+18,344,107);
  st.dx.set(190,150,px,150,'x',0,-1).show(osc&&Math.abs(x)>.03);
  const fk=-15.85*x;
  st.Fa.set(px,136,px+fk*5,136).show(osc&&m==='osc'&&Math.abs(fk)>.4);
  st.Va.set(px,164,px-v*30,164).show(m==='vmx'&&Math.abs(v)>.1);
  if(m==='plot'){S.setText(st.t1,12,46,'F = −k·x');S.setText(st.t2,12,28,'k ≈ 15.8 N/m  (שיפוע הקו)');S.setText(st.t3,12,10,'ω = √(k/m) ≈ 5.6 rad/s')}
  else if(m==='vmx'){S.setText(st.t1,12,46,`v = ${nf(Math.abs(v),2)} m/s`);S.setText(st.t2,12,28,`v_max = ωA ≈ ${nf(w*A,2)} m/s`);S.setText(st.t3,12,10,'המהירות מרבית ב־x = 0')}
  else{S.setText(st.t1,12,46,`x = ${nf(x*100,0)} cm`);S.setText(st.t2,12,28,`F = −k·x = ${nf(fk,1)} N`);S.setText(st.t3,12,10,'ציר x חיובי שמאלה')}
 }};
