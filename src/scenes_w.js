'use strict';
/* ===== waves ===== */
Object.assign(COLOR,{lam:'dim',Aw:'dim',Tw:'dim',vw:'v',vP:'v2',Lw:'dim'});
const TAU=Math.PI*2;
function wAxes(S,x0,yc,w,h){S.line(x0,yc-h,x0,yc+h,'axis',{},S.gBack);S.line(x0,yc,x0+w,yc,'axis',{},S.gBack)}
function wTick(S,x,yc,txt){S.line(x,yc-3,x,yc+3,'st thin',{},S.gBack);S.text(x,yc-14,txt,'lbl idx')}
function wTickY(S,x0,y,txt){S.line(x0-3,y,x0+3,y,'st thin',{},S.gBack);S.text(x0-17,y-3,txt,'lbl idx')}

/* WS: travelling wave summary */
SC.WS={box:[380,236],dur:1,slow:4,tfmt:null,
 params:[{id:'lam',label:'λ',min:1,max:4,step:.25,val:2.5,fmt:v=>nf(v,2)+' m'},{id:'f',label:'f',min:.5,max:2,step:.25,val:1,fmt:v=>nf(v,2)+' Hz'}],
 layers:[{id:'part',label:'חלקיק התווך',on:true}],
 build(S,st){
  S.line(20,120,370,120,'axis',{},S.gBack);
  st.w=S.path([[0,0]],'curve');
  st.p=S.circle(0,0,6,'ball');st.pl=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.lam=S.dim('lam');st.A=S.dim('Aw');st.v=S.arrow('vw','v',{lx:4});
  st.vp=S.arrow('vP','v_P');
  st.t1=S.text(12,38,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,18,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const A=40,s=40,X0=20,Y0=120,lam=P.lam,f=P.f,tt=t*3;
  const pts=[];for(let i=0;i<=120;i++){const x=i*9/120;pts.push([X0+s*x,Y0+A*Math.sin(TAU*(x/lam-f*tt))])}
  st.w.setAttribute('points',S.pts(pts));
  let x1=lam*((.25+f*tt)%1);const cy=Y0+A+0;
  st.lam.set(X0+s*x1,Y0+A+14,X0+s*(x1+lam),Y0+A+14,'λ',0,-1);
  st.A.set(X0+s*.15,Y0,X0+s*.15,Y0+A,'A',-12,0);
  st.v.set(250,Y0+A+36,300,Y0+A+36).show(true);
  const xp=3,ph=TAU*(xp/lam-f*tt),py=Y0+A*Math.sin(ph),px=X0+s*xp,vy=-Math.cos(ph);
  const on=P.layers.part;
  S.setCircle(st.p,px,py);st.p.style.display=on?'':'none';S.setLine(st.pl,px,Y0-A-4,px,Y0+A+4);st.pl.style.display=on?'':'none';
  st.vp.set(px+12,py,px+12,py+22*vy).show(on);
  S.setText(st.t1,12,38,`v = λ·f = ${nf(lam*f,2)} m/s`);
  S.setText(st.t2,12,18,`T = 1/f = ${nf(1/f,2)} s`);
 }};

/* W1: travelling wave, graphs y(x) and y(t) */
SC.W1={box:[380,284],dur:1,slow:3.5,tfmt:t=>'t = '+nf(t*.8,2)+' s',
 modes:[{id:'A',label:'הגל מתקדם'}],
 build(S,st){
  const X0=40;
  wAxes(S,X0,205,330,40);wAxes(S,X0,80,330,40);
  [.6,1.2,1.8,2.4].forEach(x=>wTick(S,X0+135*x,205,String(x)));
  [.2,.4,.6].forEach(x=>wTick(S,X0+400*x,80,String(x)));
  wTickY(S,X0,235,'0.05');wTickY(S,X0,175,'−0.05');wTickY(S,X0,110,'0.05');wTickY(S,X0,50,'−0.05');
  S.text(358,216,'x (m)','lbl idx',{'text-anchor':'end'});S.text(352,68,'t (s)','lbl idx',{'text-anchor':'end'});
  S.text(46,262,'y(x)','lbl muted',{'text-anchor':'start'});S.text(46,126,'y(t)  ·  x = 0','lbl muted',{'text-anchor':'start'});
  st.c1=S.path([[0,0]],'curve');st.c2=S.path([[0,0]],'curve');
  st.pt=S.circle(0,0,5.5,'ball');st.o=S.circle(0,0,5.5,'ball');
  st.lam=S.dim('lam');st.T=S.dim('Tw');st.v=S.arrow('vw','v',{lx:4});st.vp=S.arrow('vP','v_P');
 },
 update(st,t,P,S){
  const tt=t*.8,v=3,lam=1.2,T=.4,X0=40;
  const p1=[];for(let i=0;i<=120;i++){const x=i*2.4/120;p1.push([X0+135*x,205+30*Math.sin(TAU*(x/lam-tt/T))])}
  st.c1.setAttribute('points',S.pts(p1));
  const p2=[];for(let i=0;i<=80;i++){const q=i*.8/80;p2.push([X0+400*q,80-30*Math.sin(TAU*q/T)])}
  st.c2.setAttribute('points',S.pts(p2));
  const x1=(.3+v*tt)%lam;
  st.lam.set(X0+135*x1,205+30+16,X0+135*(x1+lam),205+30+16,'λ',0,-1);
  st.T.set(X0+400*.3,80+30+16,X0+400*.7,80+30+16,'T',0,-1);
  st.v.set(60,160,100,160);
  const ph=TAU*(.15/lam-tt/T),py=205+30*Math.sin(ph),px=X0+135*.15;
  S.setCircle(st.pt,px,py);st.vp.set(px+11,py,px+11,py-22*Math.cos(ph));
  S.setCircle(st.o,X0+400*tt,80-30*Math.sin(TAU*tt/T));
 }};

/* W2: standing wave on a string */
SC.W2={box:[380,236],dur:1,slow:3,tfmt:null,
 modes:[{id:'n1',label:'n = 1'},{id:'n2',label:'n = 2'},{id:'n3',label:'n = 3'}],
 params:[{id:'F',label:'מתיחות F',min:4,max:20,step:1,val:8,fmt:v=>v+' N'}],
 build(S,st){
  S.line(40,100,40,180,'post',{},S.gBack);S.line(340,100,340,180,'post',{},S.gBack);
  st.e1=S.path([[0,0]],'curve alt');st.e2=S.path([[0,0]],'curve alt');st.s=S.path([[0,0]],'curve');
  st.n=[];for(let i=0;i<=3;i++)st.n.push(S.circle(0,0,4.5,'ball'));
  st.lam=S.dim('lam');st.L=S.dim('Lw');
  st.t1=S.text(12,38,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,18,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const n=+P.mode.slice(1),A=34,Y0=140,X0=40,Lp=300,v=Math.sqrt(P.F/.005),f=n*v/1;
  const ph=Math.cos(TAU*n*t),e=[],e2=[],s=[];
  for(let i=0;i<=120;i++){const x=i/120,g=Math.sin(n*Math.PI*x);e.push([X0+Lp*x,Y0+A*g]);e2.push([X0+Lp*x,Y0-A*g]);s.push([X0+Lp*x,Y0+A*g*ph])}
  st.e1.setAttribute('points',S.pts(e));st.e2.setAttribute('points',S.pts(e2));st.s.setAttribute('points',S.pts(s));
  st.n.forEach((c,i)=>{if(i<=n)S.setCircle(c,X0+Lp*i/n,Y0);c.style.display=i<=n?'':'none'});
  st.lam.show(n>1);if(n>1)st.lam.set(X0,Y0-A-22,X0+Lp*2/n,Y0-A-22,'λ',0,-1);
  st.L.set(X0,Y0+A+20,X0+Lp,Y0+A+20,'L',0,-1);
  S.setText(st.t1,12,38,`v = √(F/μ) = ${nf(v,1)} m/s`);
  S.setText(st.t2,12,18,`f = ${n}·v/2L = ${nf(f,0)} Hz    λ = ${nf(1/n,2)} m`);
 }};
