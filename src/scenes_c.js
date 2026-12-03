'use strict';
Object.assign(COLOR,{uB:'v2',uC:'v2',V:'v2',p:'dim',pA:'N',pB:'T',vB:'v',Tm:'T'});

/* ---------- P1: 2025 Q4  spring release + elastic collision ---------- */
SC.P1={box:[390,125],dur:3.3,slow:1.6,
 layers:[{id:'vel',label:'מהירויות',on:true}],
 tfmt:t=>t<1?'לפני השחרור':t<2.07?'אחרי ההתנתקות':'אחרי ההתנגשות',
 build(S,st){
  S.ground(36,0,390,8);
  st.spr=S.spring(0,0,0);
  st.A=rbox(S,'obj blockA',22,22);st.B=rbox(S,'obj blockB',30,30);st.C=rbox(S,'obj blockC',40,40);
  st.tA=S.text(0,0,'A','lbl strong');st.tB=S.text(0,0,'B','lbl strong');st.tC=S.text(0,0,'C','lbl strong');
  st.v=S.arrow('v','v',{ly:6});st.u=S.arrow('u','u',{ly:6});st.uB=S.arrow('uB','u_B',{ly:6});st.uC=S.arrow('uC','u_C',{ly:6});
  st.m=S.text(12,112,'','lbl muted',{'text-anchor':'start'});
  S.text(12,12,'m_A = 0.1 kg   m_B = 0.2 kg   m_C = ?','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const tc=2.07,y=36;let xa,xb,xc=250,vA,vB,vC=0;
  if(t<1){xa=30+60*t;xb=xa+34;vA=vB=.6}
  else if(t<tc){xa=90;xb=124+90*(t-1);vA=0;vB=.9}
  else{xa=90;xb=124+90*(tc-1)-45*(t-tc);xc=250+45*(t-tc);vA=0;vB=-.45;vC=.45}
  st.A.set(xa+11,y+11,0);st.B.set(xb+15,y+15,0);st.C.set(xc+20,y+20,0);
  S.setText(st.tA,xa+11,y+11,'A');S.setText(st.tB,xb+15,y+15,'B');S.setText(st.tC,xc+20,y+20,'C');
  st.spr.e.style.display=t<1?'':'none';if(t<1)st.spr.set(xa+22,xb,y+11,5,5);
  const vel=P.layers.vel;
  st.v.set(xa+11,y+46,xa+11+60,y+46).show(vel&&t<1);
  st.u.set(xb+15,y+46,xb+15+90,y+46).show(vel&&t>=1&&t<tc);
  st.uB.set(xb+15,y+46,xb+15-45,y+46).show(vel&&t>=tc);
  st.uC.set(xc+20,y+46,xc+20+45,y+46).show(vel&&t>=tc);
  S.setText(st.m,12,112,t<1?'p = (m_A+m_B)·0.6 = 0.18 kg·m/s':t<tc?'p = m_B·u = 0.18 kg·m/s (A נעצר)':'p = m_B·(−0.45)+m_C·u_C = 0.18');
 }};

/* ---------- P2: 2026 Q5  bullet into a block tied to a wall (top view) ---------- */
SC.P2={box:[380,250],dur:.78,slow:4.5,
 modes:[{id:'1',label:'מקרה 1: m, v'},{id:'2',label:'מקרה 2: 2m, 0.5v'},{id:'3',label:'מקרה 3: 0.5m, 2v'}],
 layers:[{id:'vel',label:'מהירויות',on:true},{id:'frc',label:'מתיחות',on:true}],
 tfmt:t=>t<.5?'לפני הפגיעה':'תנועה מעגלית',
 build(S,st){
  const px=40,py=90;Object.assign(st,{px,py});
  S.rect(px-10,20,10,210,'bld');S.text(px-2,238,'קיר','lbl muted');
  S.line(px,py,px+100,py,'dash thin');
  st.orb=S.path([[0,0]],'trail');
  st.str=S.line(0,0,0,0,'st thick');
  st.blk=S.circle(0,0,12,'obj blockA');
  st.bul=S.circle(0,0,3.5,'ball');
  st.vb=S.arrow('v','v',{lx:10});st.V=S.arrow('V','V',{lx:8,ly:6});st.T=S.arrow('Tm','T',{ly:-2});
  st.dL=S.dim('L');st.dL.set(px,py-14,px+100,py-14,'L',0,-8);
  st.info=S.text(160,226,'','lbl strong',{'text-anchor':'start'});
  st.info2=S.text(160,208,'','lbl muted',{'text-anchor':'start'});
  S.text(160,190,'דוגמה: M=1kg, L=1m, m·v=10 kg·m/s','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const c={'1':[.2,50],'2':[.4,25],'3':[.1,100]}[P.mode],m=c[0],v=c[1],M=1,L=1,Vv=m*v/(M+m),Tn=(M+m)*Vv*Vv/L;
  const {px,py}=st,R=100,vel=P.layers.vel,frc=P.layers.frc;
  const orb=[];for(let i=0;i<=24;i++){const a=Math.PI/2*i/24;orb.push([px+R*Math.cos(a),py+R*Math.sin(a)])}
  st.orb.setAttribute('points',S.pts(orb));
  let bx,by,hit=t>=.5;
  const ang=hit?Math.min(1.35,Vv*(t-.5)):0;
  if(!hit){bx=px+R;by=py-70+70*(t/.5)}
  else{bx=px+R*Math.cos(ang);by=py+R*Math.sin(ang)}
  S.setCircle(st.blk,hit?bx:px+R,hit?by:py);
  S.setCircle(st.bul,bx,by);st.bul.style.display=hit?'none':'';
  S.setLine(st.str,px,py,hit?bx:px+R,hit?by:py);
  st.vb.set(bx,by+8,bx,by+48).show(vel&&!hit);
  /* bullet arrow drawn ahead of bullet (pointing up = +y) */
  st.V.set(bx,by,bx-Math.sin(ang)*Vv*4,by+Math.cos(ang)*Vv*4).show(vel&&hit);
  const dx=px-bx,dy=py-by,dl=Math.hypot(dx,dy)||1;
  st.T.set(bx,by,bx+dx/dl*Tn*.55,by+dy/dl*Tn*.55).show(frc&&hit);
  S.setText(st.info,160,226,'V = m·v/(M+m) = '+nf(Vv,2)+' m/s');
  S.setText(st.info2,160,208,'T = (M+m)·V²/L = '+nf(Tn,1)+' N');
 }};

/* ---------- P3: 1993 Q3  ballistic pendulum ---------- */
SC.P3={box:[380,250],dur:1.0,slow:2.5,
 layers:[{id:'vel',label:'מהירויות',on:true},{id:'frc',label:'כוחות',on:false}],
 tfmt:t=>t<.3?'פגיעת הקליע':'עלייה לגובה מרבי',
 build(S,st){
  const px=190,py=232,Lp=150;Object.assign(st,{px,py,Lp});
  S.rect(px-40,py,80,6,'hatchfill',{},S.gBack);S.line(px-40,py,px+40,py,'ground');
  st.ref=S.line(px,py,px,py-Lp,'dash thin');
  st.orb=S.path([[0,0]],'trail');
  st.str=S.line(0,0,0,0,'st thick');
  st.blk=S.circle(0,0,13,'obj blockA');st.bul=S.circle(0,0,3.2,'ball');
  st.vb=S.arrow('v','v',{ly:6});st.V=S.arrow('V','V',{ly:6});st.T=S.arrow('Tm','T',{lx:10});st.mg=S.arrow('mg','(M+m)g',{lx:-26});
  st.al=S.arc('th');st.dh=S.dim('h');st.dL=S.dim('L');
  st.info=S.text(12,22,'v = 500 m/s, m = 0.02 kg, M = 9.98 kg, L = 2 m','lbl muted',{'text-anchor':'start'});
  st.info2=S.text(12,6,'','lbl strong',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {px,py,Lp}=st,V=1,w=Math.sqrt(G/2),th=Math.acos(1-.05/2),vel=P.layers.vel,frc=P.layers.frc;
  const arc=[];for(let i=0;i<=20;i++){const a=th*i/20;arc.push([px+Lp*Math.sin(a),py-Lp*Math.cos(a)])}st.orb.setAttribute('points',S.pts(arc));
  const hit=t>=.3,tau=Math.max(0,(t-.3)/.7)*Math.PI/2/w*1,a=hit?th*Math.sin(w*tau):0;
  const bx=px+Lp*Math.sin(a),by=py-Lp*Math.cos(a);
  S.setLine(st.str,px,py,bx,by);S.setCircle(st.blk,bx,by);
  const bbx=hit?bx:px-120+120*(t/.3)-14;S.setCircle(st.bul,bbx,by);st.bul.style.display=hit?'none':'';
  st.vb.set(bbx+5,by+22,bbx+5+55,by+22).show(vel&&!hit);
  const Vv=hit?V*Math.cos(w*tau):V;
  st.V.set(bx,by+22,bx+Math.cos(a)*Vv*45,by+22+Math.sin(a)*Vv*45).show(vel&&hit&&Vv>.08);
  st.mg.set(bx,by,bx,by-45).show(frc);
  st.T.set(bx,by,bx-Math.sin(a)*40,by+Math.cos(a)*40).show(frc);
  st.al.set(px,py,60,90-deg(a),90,'θ',10).show(hit&&deg(a)>1.5);
  const hh=Lp*(1-Math.cos(a));
  st.dh.set(px+Lp*Math.sin(th)+30,py-Lp,px+Lp*Math.sin(th)+30,py-Lp+Lp*(1-Math.cos(th)),'h',12,0).show(true);
  st.dL.set(px-18,py,px-18,py-Lp,'L',-10,0);
  S.setText(st.info2,12,6,hit?'h כרגע = '+nf(hh/Lp*2*100,1)+' ס"מ   (מרבי 5 ס"מ)':'');
 }};
