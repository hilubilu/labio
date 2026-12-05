'use strict';
Object.assign(COLOR,{u1:'v2',u2:'v2',uB:'v2',uC:'v2',N1:'N',N2:'N',f1:'f',f2:'f',m:'dim',p:'dim'});

/* ---------- N1: 2019 Q2 incline with hanging mass ---------- */
const N1D=(()=>{const x=[.1,.2,.3,.4,.5,.6],y=[.45,.7,1.15,1.5,1.95,2.25],n=6,mx=.35,my=y.reduce((a,b)=>a+b)/n;let sxx=0,sxy=0;
 x.forEach((xi,i)=>{sxx+=(xi-mx)**2;sxy+=(xi-mx)*(y[i]-my)});const a=sxy/sxx,b=my-a*mx,T=0.5*(a+5),m2=T/(G-a);return{x,y,a,b,T,m2}})();
SC.N1={box:[390,240],dur:1.6,slow:2.2,
 layers:[{id:'frc',label:'כוחות',on:true},{id:'acc',label:'תאוצות',on:false}],
 tfmt:t=>'t = '+nf(t,2)+' s',
 build(S,st){
  S.ground(10,0,390,8);
  S.poly([[30,10],[30,100],[93.7,136.8],[93.7,10]],'bld');
  st.s1=S.line(0,0,0,0,'string');st.s2=S.line(0,0,0,0,'string');
  S.circle(100.7,143.7,7,'pulley');
  st.b1=rbox(S,'obj blockA',15,15);st.b2=rbox(S,'obj blockB',18,18);
  st.T1=S.arrow('T','T',{lx:-2,ly:4});st.N=S.arrow('N','N',{lx:-8});st.mg1=S.arrow('mg1','m_1g',{lx:-14});st.a1=S.arrow('a1','a_1',{ly:8});
  st.T2=S.arrow('T','T',{lx:10});st.mg2=S.arrow('mg2','m_2g',{lx:16});st.a2=S.arrow('a2','a_2',{lx:12});
  st.cut=S.text(110,200,'','lbl strong');
  st.al=S.arc('al');
 },
 update(st,t,P,S){
  const a=N1D.a,cut=t>1;let s1,d;
  if(!cut){s1=1.2+.5*a*t*t;d=.5*a*t*t}else{const u=t-1;s1=1.2+.5*a+a*u-2.5*u*u;d=.5*a+a*u+5*u*u}
  const c1=[30+.866*10*s1-4,100+.5*10*s1+6.93],c2=[107.7,126-16*d];
  st.b1.set(c1[0],c1[1],30);st.b2.set(c2[0],c2[1],0);
  const pc=[100.7,143.7];
  st.s1.style.display=cut?'none':'';st.s2.style.display=cut?'none':'';
  S.setLine(st.s1,c1[0],c1[1],pc[0],pc[1]);S.setLine(st.s2,pc[0]+7,pc[1],c2[0],c2[1]+9);
  st.cut.style.display=cut?'':'none';S.setText(st.cut,150,172,'החוט נקרע');
  const fl=P.layers.frc,al=P.layers.acc,u=[.866,.5],n=[-.5,.866];
  st.T1.set(c1[0],c1[1],c1[0]+u[0]*35,c1[1]+u[1]*35).show(fl&&!cut);
  st.N.set(c1[0],c1[1],c1[0]+n[0]*35,c1[1]+n[1]*35).show(fl);
  st.mg1.set(c1[0],c1[1],c1[0],c1[1]-40).show(fl);
  st.T2.set(c2[0],c2[1],c2[0],c2[1]+35).show(fl&&!cut);
  st.mg2.set(c2[0],c2[1],c2[0],c2[1]-N1D.m2*8).show(fl);
  const ak=cut?-5:a,a2=cut?10:a;
  st.a1.set(c1[0],c1[1],c1[0]+u[0]*ak*6,c1[1]+u[1]*ak*6).show(al);
  st.a2.set(c2[0]+14,c2[1],c2[0]+14,c2[1]-a2*6).show(al);
  st.al.set(30,100,34,0,30,'α',9);
 }};

/* ---------- N2: 2020 Q2 double incline with friction ---------- */
SC.N2={box:[380,230],
 dur:P=>P.mode==='m1down'?.5:1.4,slow:P=>P.mode==='m1down'?3.5:1.6,
 modes:[{id:'m2down',label:'מנוחה: m₂ יורד'},{id:'m1down',label:'v₀=2.6: m₁ יורד'}],
 layers:[{id:'frc',label:'כוחות',on:true},{id:'acc',label:'תאוצות',on:false}],
 build(S,st){
  S.ground(20,0,380,8);
  S.poly([[113.2,20],[113.2,92.4],[190,150],[266.8,92.4],[266.8,20]],'bld');
  st.s1=S.line(0,0,0,0,'string');st.s2=S.line(0,0,0,0,'string');
  S.circle(190,157,8,'pulley');
  st.b1=rbox(S,'obj blockA',14,14);st.b2=rbox(S,'obj blockB',22,22);
  st.mg1=S.arrow('mg1','m_1g',{lx:-12});st.N1=S.arrow('N1','N',{lx:-10});st.T1=S.arrow('T','T',{ly:6});st.f1=S.arrow('f1','f',{ly:-4});st.a1=S.arrow('a1','a_1',{ly:8});
  st.mg2=S.arrow('mg2','m_2g',{lx:14});st.N2=S.arrow('N2','N',{lx:10});st.T2=S.arrow('T','T',{ly:6});st.f2=S.arrow('f2','f',{ly:-4});st.a2=S.arrow('a2','a_2',{ly:8});
  st.al1=S.arc('al');st.al2=S.arc('al');
  st.note=S.text(18,206,'אורכי החצים בקנה מידה נפרד לכל גוף','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const dn=P.mode==='m1down';let d1,d2;
  if(!dn){d2=1+t*t;d1=3-t*t}else{d1=1+2.6*t-2.6*t*t;d2=3-(d1-1)}
  const sc=20,u1=[-.8,-.6],u2=[.8,-.6],n1=[-.6,.8],n2=[.6,.8],A=[190,150];
  const c1=[A[0]+u1[0]*d1*sc+n1[0]*7,A[1]+u1[1]*d1*sc+n1[1]*7],c2=[A[0]+u2[0]*d2*sc+n2[0]*11,A[1]+u2[1]*d2*sc+n2[1]*11];
  st.b1.set(c1[0],c1[1],-36.9);st.b2.set(c2[0],c2[1],36.9);
  S.setLine(st.s1,c1[0],c1[1],190-5.4,157.2);S.setLine(st.s2,c2[0],c2[1],190+5.4,157.2);
  const fl=P.layers.frc,al=P.layers.acc;
  const k1=3,k2=1.1,g1=10,g2=40,cs=.8,sn=.6,T=9.6,mu=.2;
  /* up-slope (toward apex): left m1 (.8,.6); right m2 (-.8,.6) */
  const up1=[.8,.6],up2=[-.8,.6];
  const f1s=dn?1:-1, f2s=dn?-1:1; /* sign along up-slope: +1 = up-slope */
  const f1=mu*g1*cs,f2=mu*g2*cs;
  st.mg1.set(c1[0],c1[1],c1[0],c1[1]-g1*k1).show(fl);
  st.N1.set(c1[0],c1[1],c1[0]+n1[0]*g1*cs*k1,c1[1]+n1[1]*g1*cs*k1).show(fl);
  st.T1.set(c1[0],c1[1],c1[0]+up1[0]*T*k1,c1[1]+up1[1]*T*k1).show(fl);
  st.f1.set(c1[0],c1[1],c1[0]+up1[0]*f1*k1*(dn?1:-1),c1[1]+up1[1]*f1*k1*(dn?1:-1)).show(fl);
  st.mg2.set(c2[0],c2[1],c2[0],c2[1]-g2*k2).show(fl);
  st.N2.set(c2[0],c2[1],c2[0]+n2[0]*g2*cs*k2,c2[1]+n2[1]*g2*cs*k2).show(fl);
  st.T2.set(c2[0],c2[1],c2[0]+up2[0]*T*k2,c2[1]+up2[1]*T*k2).show(fl);
  st.f2.set(c2[0],c2[1],c2[0]+up2[0]*f2*k2*(dn?-1:1),c2[1]+up2[1]*f2*k2*(dn?-1:1)).show(fl);
  /* accelerations: case1 a1 up-slope 2, a2 down-slope 2 ; case2 a1 up-slope 5.2, a2 down-slope 5.2 */
  const am=dn?5.2:2;
  st.a1.set(c1[0],c1[1],c1[0]+up1[0]*am*9,c1[1]+up1[1]*am*9).show(al);
  st.a2.set(c2[0],c2[1],c2[0]-up2[0]*am*9,c2[1]-up2[1]*am*9).show(al);
  st.al1.set(113.2,92.4,22,0,36.9,'α',8);st.al2.set(266.8,92.4,22,143.1,180,'α',8);
 }};

/* ---------- N3: 2026 Q2 Atwood machine ---------- */
SC.N3={box:[320,240],
 params:[{id:'m1',label:'m₁',min:1,max:6,step:.5,val:3,fmt:v=>v+' kg'},{id:'m2',label:'m₂',min:1,max:6,step:.5,val:2,fmt:v=>v+' kg'}],
 layers:[{id:'frc',label:'כוחות',on:true},{id:'acc',label:'תאוצות',on:true}],
 dur:P=>{const a=Math.abs((P.m1-P.m2)*G/(P.m1+P.m2));return a<.05?1.5:Math.min(1.5,Math.sqrt(2*2.4/a))},slow:1.6,
 build(S,st){
  S.line(60,226,260,226,'ground');S.rect(60,226,200,6,'hatchfill',{},S.gBack);
  S.line(160,226,160,214,'st');
  st.s1=S.line(0,0,0,0,'string');st.s2=S.line(0,0,0,0,'string');
  S.circle(160,200,16,'pulley');
  st.b1=rbox(S,'obj blockA',1,1);st.b2=rbox(S,'obj blockB',1,1);
  st.T1=S.arrow('T','T',{lx:-9});st.mg1=S.arrow('mg1','m_1g',{lx:-14});st.a1=S.arrow('a1','a_1',{lx:-10});
  st.T2=S.arrow('T','T',{lx:9});st.mg2=S.arrow('mg2','m_2g',{lx:14});st.a2=S.arrow('a2','a_2',{lx:12});
  st.ga=S.text(20,14,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const a=(P.m1-P.m2)*G/(P.m1+P.m2),T=2*P.m1*P.m2*G/(P.m1+P.m2),dd=.5*a*t*t*22;
  const w1=14+P.m1*3,w2=14+P.m2*3,y1=118-dd,y2=118+dd;
  st.b1.set(136,y1,0);st.b2.set(184,y2,0);
  st.b1.e.setAttribute('points',S.pts([[136-w1/2,y1-w1/2],[136+w1/2,y1-w1/2],[136+w1/2,y1+w1/2],[136-w1/2,y1+w1/2]]));
  st.b2.e.setAttribute('points',S.pts([[184-w2/2,y2-w2/2],[184+w2/2,y2-w2/2],[184+w2/2,y2+w2/2],[184-w2/2,y2+w2/2]]));
  S.setLine(st.s1,144,200,136,y1+w1/2);S.setLine(st.s2,176,200,184,y2+w2/2);
  /* strings attach at pulley sides: x=144? use vertical lines */
  S.setLine(st.s1,144,200,144,y1+w1/2);S.setLine(st.s2,176,200,176,y2+w2/2);
  const fl=P.layers.frc,al=P.layers.acc,k=1.1;
  st.T1.set(136,y1,136,y1+T*k).show(fl);st.mg1.set(136,y1,136,y1-P.m1*G*k).show(fl);
  st.T2.set(184,y2,184,y2+T*k).show(fl);st.mg2.set(184,y2,184,y2-P.m2*G*k).show(fl);
  st.a1.set(120,y1,120,y1-a*9).show(al&&Math.abs(a)>.05);st.a2.set(204,y2,204,y2+a*9).show(al&&Math.abs(a)>.05);
  S.setText(st.ga,20,14,'a = '+nf(a,2)+' m/s²');
 }};

/* ---------- C1: 2009 Q3 conical pendulum ---------- */
const CPD={f:[1,.7,.6,.5,.45,.42],al:[80,70,63,45,32,18]};
CPD.inv=CPD.f.map(f=>1/(f*f));CPD.cos=CPD.al.map(a=>Math.cos(rad(a)));
CPD.slope=CPD.inv.reduce((s,x,i)=>s+x*CPD.cos[i],0)/CPD.inv.reduce((s,x)=>s+x*x,0);
CPD.L=G/(4*Math.PI**2*CPD.slope);CPD.fmin=Math.sqrt(CPD.slope);
SC.C1={box:[380,170],dur:6,slow:1,tfmt:null,
 params:[{id:'f',label:'תדירות f',min:.42,max:1,step:.01,val:.6,fmt:v=>nf(v,2)+' Hz'}],
 layers:[{id:'frc',label:'כוחות',on:true}],
 build(S,st){
  st.Lp=110;const cx=118,py=150;st.cx=cx;st.py=py;
  S.line(cx-26,py,cx+26,py,'ground');S.rect(cx-26,py,52,5,'hatchfill',{},S.gBack);
  st.axis=S.line(cx,py,cx,14,'dash thin');
  st.orb=S.path([[0,0]],'trail');
  st.str=S.line(0,0,0,0,'st thick');st.ball=S.circle(0,0,7,'ball');
  st.T=S.arrow('T','T',{lx:-14,ly:6});st.mg=S.arrow('mg','mg',{lx:16});st.aR=S.arrow('aR','a_R',{ly:-14});
  /* inset */
  const ix=300,iy=150;st.ix=ix;st.iy=iy;
  S.rect(ix-64,iy-104,128,120,'inset',{},S.gBack);
  st.i_ax=S.line(ix,iy,ix,iy-88,'dash thin');
  st.i_str=S.line(0,0,0,0,'st thick');st.i_r=S.line(0,0,0,0,'dash thin');st.i_ball=S.circle(0,0,4.5,'ball');
  st.i_al=S.arc('al');st.i_L=S.text(0,0,'L','lbl strong');st.i_R=S.dim('R');st.i_h=S.dim('h');
  st.i_info=S.text(ix-100,iy-98,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const f=P.f,cosA=Math.min(1,CPD.slope/(f*f)),al=Math.acos(cosA),Lp=st.Lp,cx=st.cx,py=st.py;
  const R=Lp*Math.sin(al),yb=py-Lp*cosA,ph=2*Math.PI*f*0.5*t;
  const orb=[];for(let i=0;i<=60;i++){const a=2*Math.PI*i/60;orb.push([cx+R*Math.cos(a),yb+.3*R*Math.sin(a)])}
  st.orb.setAttribute('points',S.pts(orb));
  const bx=cx+R*Math.cos(ph),by=yb+.3*R*Math.sin(ph);
  S.setLine(st.str,cx,py,bx,by);S.setCircle(st.ball,bx,by);
  const fl=P.layers.frc,k0=24,Tm=k0/Math.max(cosA,.05),am=k0*Math.tan(al),kk=Math.min(1,112/Math.max(Tm,am,k0));
  let dx=cx-bx,dy=py-by,dl=Math.hypot(dx,dy)||1;
  st.T.set(bx,by,bx+dx/dl*Tm*kk,by+dy/dl*Tm*kk).show(fl&&al>.03);
  st.mg.set(bx,by,bx,by-k0*kk).show(fl);
  let rx=cx-bx,ry=yb-by,rl=Math.hypot(rx,ry)||1;
  st.aR.set(bx,by,bx+rx/rl*am*kk,by+ry/rl*am*kk).show(fl&&al>.03&&am*kk>6);
  /* inset side view */
  const ix=st.ix,iy=st.iy,Li=64,ibx=ix+Li*Math.sin(al),iby=iy-Li*cosA;
  S.setLine(st.i_str,ix,iy,ibx,iby);S.setLine(st.i_r,ix,iby,ibx,iby);S.setCircle(st.i_ball,ibx,iby);
  st.i_al.set(ix,iy,22,-90,-90+deg(al),'α',9).show(al>.05);
  S.setText(st.i_L,ix+Li*Math.sin(al)/2+(al>.1?8:10),iy-Li*cosA/2+2,'L');
  st.i_R.set(ix,iby-8,ibx,iby-8,'R',0,8);st.i_h.set(ix-14,iy,ix-14,iby,'h',-8,0);
  S.setText(st.i_info,ix-100,clamp(iy-98,14,150),'α = '+nf(deg(al),1)+'°   cosα = '+nf(cosA,2));
 }};

/* ---------- C2: 2006 Q4 banked road ---------- */
SC.C2={box:[380,236],dur:8,slow:1,tfmt:null,
 params:[{id:'th',label:'זווית הגבהה θ',min:0,max:35,step:.1,val:21.8,fmt:v=>nf(v,1)+'°'},{id:'v',label:'מהירות v',min:0,max:26,step:.1,val:17.9,fmt:v=>nf(v,1)+' m/s'}],
 layers:[{id:'frc',label:'כוחות',on:true}],
 build(S,st){
  S.ground(34,0,170,8);
  st.road=S.poly([[0,0],[1,0],[1,1]],'bld');
  st.car=rbox(S,'obj blockA',44,22);
  st.mg=S.arrow('mg','mg',{lx:16,ly:14});st.N=S.arrow('N','N',{lx:12,ly:0});st.f=S.arrow('f','f',{ly:-8});st.aR=S.arrow('aR','a_R',{ly:11});
  st.al=S.arc('al');
  st.info=S.text(8,220,'','lbl muted',{'text-anchor':'start'});st.info2=S.text(8,204,'','lbl strong',{'text-anchor':'start'});
  /* top view */
  S.rect(196,40,170,150,'inset',{},S.gBack);
  st.circ=S.circle(281,118,52,'orbit');S.circle(281,118,2.5,'obj');
  st.tcar=S.circle(0,0,7,'ball');st.tv=S.arrow('v','v');st.taR=S.arrow('aR','a_R');
  S.text(281,48,'מבט מלמעלה (R = 80 m)','lbl muted');
 },
 update(st,t,P,S){
  const th=rad(P.th),v=P.v,R=80,mu=.4,ar=v*v/R,N=G*Math.cos(th)+ar*Math.sin(th),f=ar*Math.cos(th)-G*Math.sin(th);
  const Lx=130,x0=18,y0=44,ex=x0+Lx*Math.cos(th),ey=y0+Lx*Math.sin(th);
  S.setPoly(st.road,[[x0,20],[x0,y0],[ex,ey],[ex,20]]);
  const u=[Math.cos(th),Math.sin(th)],n=[-Math.sin(th),Math.cos(th)],s=72,c=[x0+u[0]*s+n[0]*11,y0+u[1]*s+n[1]*11];
  st.car.set(c[0],c[1],P.th);
  const k=5,fl=P.layers.frc;
  st.mg.set(c[0],c[1],c[0],c[1]-G*k).show(fl);
  st.N.set(c[0],c[1],c[0]+n[0]*N*k,c[1]+n[1]*N*k).show(fl);
  /* f positive = down-slope (toward the center side) */
  st.f.set(c[0],c[1],c[0]-u[0]*f*k,c[1]-u[1]*f*k).show(fl&&Math.abs(f)*k>4);
  st.aR.set(190,58,190-ar*4,58).show(fl&&ar*4>4);
  st.al.set(x0,y0,38,0,P.th,'θ',9).show(P.th>1);
  const ratio=Math.abs(f)/N,ok=ratio<=mu+1e-6;
  S.setText(st.info,8,220,'N = '+nf(N,1)+'   f = '+nf(f,1)+' ('+(f>=0?'מורד':'מעלה')+')  [ליחידת מסה]');
  S.setText(st.info2,8,204,ok?'|f| / N = '+nf(ratio,2)+' ≤ μ = 0.4 — אין החלקה':'|f| / N = '+nf(ratio,2)+' > μ = 0.4 — מחליק!');
  st.info2.style.fill=ok?'var(--hl)':'var(--ink)';
  const ph=v/20*t,cx=281+52*Math.cos(ph),cy=118+52*Math.sin(ph);
  S.setCircle(st.tcar,cx,cy);
  const tx=-Math.sin(ph),ty=Math.cos(ph);
  st.tv.set(cx,cy,cx+tx*v*1.6,cy+ty*v*1.6).show(v>.5);
  st.taR.set(cx,cy,cx-Math.cos(ph)*ar*4,cy-Math.sin(ph)*ar*4).show(ar*4>5);
 }};

/* ---------- C3: 2025 Q3 two strings ---------- */
SC.C3={box:[380,160],dur:6,slow:1,tfmt:null,
 params:[{id:'f',label:'תדירות f',min:.5,max:2.2,step:.01,val:1.59,fmt:v=>nf(v,2)+' Hz'}],
 layers:[{id:'frc',label:'כוחות',on:true}],
 build(S,st){
  const px=120,top=140,bY=80,R=45;Object.assign(st,{px,top,bY,R});
  S.rect(px-3,14,6,top-10,'pole');S.rect(px-26,8,52,6,'hatchfill',{},S.gBack);S.line(px-26,14,px+26,14,'ground');
  st.orb=S.path([[0,0]],'trail');
  st.sA=S.line(0,0,0,0,'st thick');st.sB=S.line(0,0,0,0,'st thick');
  st.ref=S.line(px,top,px+R,bY,'dash thin');
  st.ball=S.circle(0,0,7,'ball');
  st.TA=S.arrow('TA','T_A',{lx:-8,ly:6});st.TB=S.arrow('TB','T_B',{ly:8,lx:-6});st.mg=S.arrow('mg','mg',{lx:14});
  st.dd=S.dim('d');st.dd.set(px-34,top,px-34,bY,'30 cm',-24,0);
  st.al=S.arc('al');st.al.set(px,top,46,-90,-90+36.87,'37°',12);
  st.dR=S.dim('R');st.dR.set(px,bY-12,px+R,bY-12,'R',0,-10);
  st.info=S.text(220,110,'','lbl strong',{'text-anchor':'start'});st.info2=S.text(220,92,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const f=P.f,w=2*Math.PI*f,m=.2,R=.225,TA=2.5,TB=m*w*w*R-TA*.6,{px,top,bY}=st,Rp=st.R;
  const orb=[];for(let i=0;i<=60;i++){const a=2*Math.PI*i/60;orb.push([px+Rp*Math.cos(a),bY+.3*Rp*Math.sin(a)])}
  st.orb.setAttribute('points',S.pts(orb));
  const ph=2*Math.PI*f*.3*t,bx=px+Rp*Math.cos(ph),by=bY+.3*Rp*Math.sin(ph);
  S.setCircle(st.ball,bx,by);S.setLine(st.sA,px,top,bx,by);S.setLine(st.sB,px,bY,bx,by);
  const slack=TB<-.02;st.sB.style.strokeDasharray=slack?'3 3':'';st.sB.style.opacity=slack?.5:1;
  const fl=P.layers.frc,k=12,ux=(x,y,tx,ty)=>{const d=Math.hypot(tx-x,ty-y)||1;return[(tx-x)/d,(ty-y)/d]};
  const a=ux(bx,by,px,top),b=ux(bx,by,px,bY);
  st.TA.set(bx,by,bx+a[0]*TA*k,by+a[1]*TA*k).show(fl);
  st.TB.set(bx,by,bx+b[0]*Math.max(TB,0)*k,by+b[1]*Math.max(TB,0)*k).show(fl&&!slack);
  st.mg.set(bx,by,bx,by-2*k).show(fl);
  S.setText(st.info,220,110,'T_B = '+nf(Math.max(TB,0),2)+' N');
  S.setText(st.info2,220,92,slack?'חוט B רפוי — הכדור לא יישאר ב־37°':'T_A = 2.5 N (קבוע)');
 }};
