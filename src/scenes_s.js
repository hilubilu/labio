'use strict';
/* ===== summary scenes (one per topic) ===== */
Object.assign(COLOR,{mgs:'mg',mgc:'mg',v1:'v',v2:'v',u1:'v',u2:'v',V:'v'});

/* S1: projectile */
SC.S1={box:[380,232],dur:1,slow:3.2,tfmt:null,
 params:[{id:'v0',label:'v₀',min:6,max:24,step:1,val:18,fmt:v=>v+' m/s'},{id:'al',label:'זווית α',min:10,max:80,step:1,val:45,fmt:v=>v+'°'}],
 layers:[{id:'vel',label:'רכיבי מהירות',on:true}],
 build(S,st){
  S.ground(30,0,380);
  st.trail=S.path([[0,0]],'trail');st.ball=S.circle(0,0,6,'ball');
  st.vx=S.arrow('vx','v_x');st.vy=S.arrow('vy','v_y',{lx:10});st.v=S.arrow('v','v',{lx:12});
  st.H=S.dim('H');st.R=S.dim('L');st.al=S.arc('al');
  st.t1=S.text(12,218,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,202,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const a=rad(P.al),vx=P.v0*Math.cos(a),vy0=P.v0*Math.sin(a),T=2*vy0/G,R=vx*T,H=vy0*vy0/(2*G);
  const s=Math.min(300/R,120/H),X0=30,Y0=30,tt=t*T;
  const pts=[];for(let i=0;i<=40;i++){const q=T*i/40;pts.push([X0+s*vx*q,Y0+s*(vy0*q-5*q*q)])}
  st.trail.setAttribute('points',S.pts(pts));
  const bx=X0+s*vx*tt,by=Y0+s*(vy0*tt-5*tt*tt),vy=vy0-G*tt,k=Math.min(3.4,70/P.v0);
  S.setCircle(st.ball,bx,by);
  const vl=P.layers.vel;
  st.vx.set(bx,by,bx+k*vx,by).show(vl);st.vy.set(bx,by,bx,by+k*vy).show(vl&&Math.abs(vy)>.8);st.v.set(bx,by,bx+k*vx,by+k*vy).show(true);
  st.H.set(14,Y0,14,Y0+s*H,'H',-4,0);st.R.set(X0,16,X0+s*R,16,'R',0,-2);
  st.al.set(X0,Y0,26,0,P.al,'α',12);
  S.setText(st.t1,12,218,`H = v₀y²/2g = ${nf(H,1)} m    R = v₀²·sin2α/g = ${nf(R,1)} m`);
  S.setText(st.t2,12,202,`v₀ₓ = ${nf(vx,1)}   v₀y = ${nf(vy0,1)} m/s    T = ${nf(T,2)} s`);
 }};
COLOR.R='dim';

/* S2: incline with friction */
SC.S2={box:[380,240],dur:1.6,slow:2,tfmt:null,
 params:[{id:'al',label:'זווית α',min:5,max:60,step:1,val:30,fmt:v=>v+'°'},{id:'mu',label:'מקדם חיכוך μ',min:0,max:.8,step:.05,val:.2,fmt:v=>nf(v,2)}],
 layers:[{id:'comp',label:'רכיבי כוח המשקל',on:true}],
 build(S,st){
  S.ground(30,0,380);
  st.inc=S.poly([[0,0],[1,0],[1,1]],'bld');
  st.blk=rbox(S,'obj blockA',30,20);
  st.mg=S.arrow('mg','mg',{lx:12});st.N=S.arrow('N','N',{lx:-10});st.f=S.arrow('f','f',{ly:-4});st.mgs=S.arrow('mgs','mg·sinα',{lx:8,ly:-6});st.mgc=S.arrow('mgc','mg·cosα',{lx:12,ly:-6});st.a=S.arrow('a','a',{ly:8});
  st.al=S.arc('al');
  st.t1=S.text(150,214,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(150,198,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const a=rad(P.al),sn=Math.sin(a),cs=Math.cos(a),Ls=200,X0=24,Y0=30,mu=P.mu,slides=Math.tan(a)>mu+1e-9;
  const acc=slides?G*(sn-mu*cs):0,fr=slides?mu*G*cs:G*sn;
  S.setPoly(st.inc,[[X0,Y0],[X0+Ls*cs,Y0],[X0+Ls*cs,Y0+Ls*sn]]);
  const s=Math.max(30,150-.5*acc*t*t*30);
  const u=[cs,sn],n=[-sn,cs],cx=X0+u[0]*s+n[0]*11,cy=Y0+u[1]*s+n[1]*11;
  st.blk.set(cx,cy,P.al);
  const k=3.4,comp=P.layers.comp;
  st.mg.set(cx,cy,cx,cy-G*k).show(true);
  st.N.set(cx,cy,cx+n[0]*G*cs*k,cy+n[1]*G*cs*k).show(true);
  st.f.set(cx,cy,cx+u[0]*fr*k,cy+u[1]*fr*k).show(fr>.3);
  st.mgs.set(cx,cy,cx-u[0]*G*sn*k,cy-u[1]*G*sn*k).show(comp);
  st.mgc.set(cx,cy,cx-n[0]*G*cs*k,cy-n[1]*G*cs*k).show(comp);
  st.a.set(cx+u[0]*20,cy+u[1]*20+14,cx+u[0]*20-u[0]*acc*5,cy+u[1]*20+14-u[1]*acc*5).show(acc>.3);
  st.al.set(X0,Y0,40,0,P.al,'α',14);
  S.setText(st.t1,150,214,slides?`a = ${nf(acc,2)} m/s²`:'tanα ≤ μ: הגוף במנוחה');
  S.setText(st.t2,150,198,`${slides?'f = μN':'f = mg·sinα'} = ${nf(fr,2)}·m`);
 }};

/* S3: uniform circular motion (top view) */
SC.S3={box:[380,232],dur:4,slow:1,tfmt:null,
 params:[{id:'R',label:'רדיוס R',min:1,max:3.5,step:.5,val:2,fmt:v=>nf(v,1)+' m'},{id:'v',label:'מהירות v',min:1,max:10,step:.5,val:5,fmt:v=>nf(v,1)+' m/s'}],
 layers:[{id:'rad',label:'רדיוס',on:true}],
 build(S,st){
  st.orb=S.circle(0,0,10,'orbit');S.circle(130,116,3,'ball');
  st.ball=S.circle(0,0,8,'ball');
  st.v=S.arrow('v','v',{lx:10});st.aR=S.arrow('aR F','a_R , F',{lx:0,ly:12});st.Rd=S.dim('R');
  st.t1=S.text(262,200,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(262,182,'','lbl',{'text-anchor':'start'});st.t3=S.text(262,164,'','lbl',{'text-anchor':'start'});st.t4=S.text(262,146,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const cx=128,cy=116,r=28*P.R,ph=2*Math.PI*t/4,bx=cx+r*Math.cos(ph),by=cy+r*Math.sin(ph);
  S.setCircle(st.orb,cx,cy);st.orb.setAttribute('r',r);S.setCircle(st.ball,bx,by);
  const aR=P.v*P.v/P.R,kv=Math.min(9,60/P.v)*0+7,ka=Math.min(70,aR*2.4);
  st.v.set(bx,by,bx-Math.sin(ph)*P.v*kv,by+Math.cos(ph)*P.v*kv);
  st.aR.set(bx,by,bx-Math.cos(ph)*ka,by-Math.sin(ph)*ka).show(ka>6);
  st.Rd.set(cx,cy,bx,by,'R',-Math.sin(ph)*0+0,0).show(P.layers.rad);
  const T=2*Math.PI*P.R/P.v;
  S.setText(st.t1,246,200,`a_R = ${nf(aR,1)} m/s²`);S.setText(st.t2,246,182,`T = 2πR/v = ${nf(T,2)} s`);S.setText(st.t3,246,164,`ω = v/R = ${nf(P.v/P.R,2)} rad/s`);S.setText(st.t4,246,146,`f = 1/T = ${nf(1/T,2)} Hz`);
 }};

/* S4: collisions */
SC.S4={box:[380,214],dur:1,slow:3.4,tfmt:t=>t<.02?'לפני':'התנגשות חד־ממדית',
 modes:[{id:'pl',label:'פלסטית (נדבקים)'},{id:'el',label:'אלסטית'}],
 params:[{id:'m1',label:'m₁',min:1,max:4,step:1,val:2,fmt:v=>v+' kg'},{id:'m2',label:'m₂',min:1,max:4,step:1,val:1,fmt:v=>v+' kg'},{id:'v1',label:'v₁',min:1,max:5,step:1,val:4,fmt:v=>v+' m/s'},{id:'v2',label:'v₂',min:-3,max:3,step:1,val:0,fmt:v=>v+' m/s'}],
 build(S,st){
  S.ground(90,0,380);
  st.c1=rbox(S,'obj blockA',1,1);st.c2=rbox(S,'obj blockB',1,1);
  st.a1=S.arrow('v1','v_1',{ly:6});st.a2=S.arrow('v2','v_2',{ly:6});st.a3=S.arrow('u1','u_1',{ly:6});st.a4=S.arrow('u2','u_2',{ly:6});st.a5=S.arrow('V','V',{ly:6});
  st.t1=S.text(12,64,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,46,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,28,'','lbl',{'text-anchor':'start'});st.t4=S.text(12,10,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {m1,m2,v1,v2}=P,w1=14+8*m1,w2=14+8*m2,x1=70,x2=300,sc=26,pl=P.mode==='pl',h=14;
  const gap=(x2-w2/2)-(x1+w1/2),vr=v1-v2,col=vr>0;
  let u1,u2;if(pl){u1=u2=(m1*v1+m2*v2)/(m1+m2)}else{u1=((m1-m2)*v1+2*m2*v2)/(m1+m2);u2=((m2-m1)*v2+2*m1*v1)/(m1+m2)}
  const tc=col?gap/(sc*vr):0;
  let after=1.4*(tc||1.5);const sp=(v,wi,xc,dir)=>{};
  const edge=(xc,w,u)=>u>0?(370-(xc+w/2))/(sc*u):u<0?((xc-w/2)-10)/(sc*-u):1e9;
  let xc1=x1+sc*v1*tc,xc2=x2+sc*v2*tc,xe=0;
  if(col){const a1=edge(xc1,w1,u1),a2=edge(xc2,w2,u2);after=Math.min(after,a1,a2)}
  const tot=col?tc+after:Math.min(3,edge(x1,w1,v1),edge(x2,w2,v2)),tau=t*tot;
  let c1,c2;
  if(!col||tau<tc){c1=x1+sc*v1*tau;c2=x2+sc*v2*tau}
  else if(pl){const xc=((xc1+w1/2)+(xc2-w2/2))/2;const L1=xc1+sc*u1*(tau-tc),_=0;c1=xc1+sc*u1*(tau-tc);c2=xc2+sc*u2*(tau-tc)}
  else{c1=xc1+sc*u1*(tau-tc);c2=xc2+sc*u2*(tau-tc)}
  const y=90+h;
  const poly=(c,cx,w)=>c.e.setAttribute('points',S.pts([[cx-w/2,y-h],[cx+w/2,y-h],[cx+w/2,y+h],[cx-w/2,y+h]]));
  poly(st.c1,c1,w1);poly(st.c2,c2,w2);
  const after_=col&&tau>=tc,ar=(a,x,v)=>a.set(x,y+h+26,x+Math.sign(v)*Math.max(10,Math.abs(v)*9),y+h+26).show(Math.abs(v)>.05);
  const showB=!after_;
  ar(st.a1,c1,v1);st.a1.show(showB);ar(st.a2,c2,v2);st.a2.show(showB&&Math.abs(v2)>.05);
  ar(st.a3,c1,u1);st.a3.show(after_&&!pl);ar(st.a4,c2,u2);st.a4.show(after_&&!pl&&Math.abs(u2)>.05);
  st.a5.set((c1+c2)/2,y+h+26,(c1+c2)/2+Math.sign(u1)*Math.max(10,Math.abs(u1)*9),y+h+26).show(after_&&pl&&Math.abs(u1)>.05);
  const p0=m1*v1+m2*v2,e0=.5*m1*v1*v1+.5*m2*v2*v2,e1=.5*m1*u1*u1+.5*m2*u2*u2;
  S.setText(st.t1,12,64,col?(pl?`V = (m₁v₁+m₂v₂)/(m₁+m₂) = ${nf(u1,2)} m/s`:`u₁ = ${nf(u1,2)}   u₂ = ${nf(u2,2)} m/s`):'אין התנגשות: v₁ ≤ v₂');
  S.setText(st.t2,12,46,`p: ${nf(p0,1)} → ${nf(col?m1*u1+m2*u2:p0,1)} kg·m/s`);
  S.setText(st.t3,12,28,`E_k: ${nf(e0,1)} → ${nf(col?e1:e0,1)} J`);
  S.setText(st.t4,12,10,col?(pl?`ΔE_k = −${nf(e0-e1,1)} J`:'האנרגיה הקינטית נשמרת'):'');
 }};
