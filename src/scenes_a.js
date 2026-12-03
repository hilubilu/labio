'use strict';
const SC={};
const G=10;
/* small shared drawing helpers */
function shaft(S,cls='shaft'){
  const g=mk('g',{class:cls},S.gMain);
  mk('line',{x1:-18,y1:0,x2:-3,y2:0},g);mk('polygon',{points:'2,0 -6,3.4 -6,-3.4'},g);
  return {g,set(x,y,ang){g.setAttribute('transform',`translate(${x.toFixed(1)},${S.Y(y).toFixed(1)}) rotate(${(-ang).toFixed(1)})`)},show(b){g.style.display=b?'':'none'}}}
function rbox(S,cls,w,h){
  const e=S.poly([[0,0],[1,0],[1,1],[0,1]],cls);
  return {e,set(cx,cy,ang){const c=Math.cos(rad(ang)),s=Math.sin(rad(ang));
    const P=[[-w/2,-h/2],[w/2,-h/2],[w/2,h/2],[-w/2,h/2]].map(([x,y])=>[cx+x*c-y*s,cy+x*s+y*c]);S.setPoly(e,P)}}}
function star(S,cx,cy,r1,r2,n=8){const a=[];for(let i=0;i<n*2;i++){const r=i%2?r1:r2,t=Math.PI*i/n;a.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}return a}

/* ---------- B1: 1990 Q1 horizontal throw from a roof ---------- */
SC.B1={box:[380,240],dur:1,slow:2.4,
 modes:[{id:'free',label:'זריקה אופקית'},{id:'F',label:'עם כוח F'},{id:'rest',label:'ממנוחה + F'}],
 layers:[{id:'vel',label:'מהירויות',on:true},{id:'frc',label:'כוחות',on:false}],
 build(S,st){
  S.ground(40,0,380);
  S.rect(60,40,52,140,'bld');
  st.dh=S.dim('h');st.dh.set(46,40,46,180,'h = 5 m',-22,0);
  st.dx=S.dim('x');
  st.trail=S.path([[0,0]],'trail');st.prog=S.path([[0,0]],'prog');
  st.ball=S.circle(112,180,6,'ball');
  st.vx=S.arrow('vx','v_x',{ly:-2});st.vy=S.arrow('vy','v_y',{lx:10});st.v=S.arrow('v','v',{lx:10});
  st.mg=S.arrow('mg','mg',{lx:12});st.F=S.arrow('F','F',{ly:6});
  st.ge=S.text(300,14,'',"lbl muted");
 },
 update(st,t,P,S){
  const v0=P.mode==='rest'?0:5,a=P.mode==='free'?0:2;
  const X=tt=>112+28*(v0*tt+.5*a*tt*tt),Yp=tt=>40+28*(5-5*tt*tt);
  const pts=[];for(let i=0;i<=30;i++){const tt=i/30;pts.push([X(tt),Yp(tt)])}
  S.setPoly(st.trail,pts);st.trail.setAttribute('points',S.pts(pts));
  const pp=[];for(let i=0;i<=Math.round(t*30);i++){const tt=i/30;pp.push([X(tt),Yp(tt)])}pp.push([X(t),Yp(t)]);st.prog.setAttribute('points',S.pts(pp));
  const px=X(t),py=Yp(t);S.setCircle(st.ball,px,py);
  const vx=v0+a*t,vy=-10*t,vl=P.layers.vel,fl=P.layers.frc;
  st.vx.set(px,py,px+5*vx,py).show(vl&&vx>0.3);
  st.vy.set(px,py,px,py+5*vy).show(vl&&t>0.03);
  st.v.set(px,py,px+5*vx,py+5*vy).show(vl&&t>0.03);
  st.mg.set(px,py,px,py-36).show(fl);
  st.F.set(px,py,px+7.2,py).show(fl&&P.mode!=='free');
  const xl=v0+.5*a;
  st.dx.set(112,14,X(1),14,'x = '+nf(xl,2)+' m',0,9);
 }};

/* ---------- B2: 2004 Q1 arrow and apple ---------- */
SC.B2={box:[380,230],dur:.34,slow:8,
 modes:[{id:'A',label:'חץ אופקי'},{id:'B',label:'חץ בשיפוע (סעיף ד)'}],
 layers:[{id:'vel',label:'מהירויות',on:false},{id:'same',label:'קווי גובה שווה',on:true}],
 build(S,st){
  S.ground(40,0,380);
  st.bow=S.path([[44,100],[36,83],[44,66]],'st thick');
  st.apple=S.circle(194,83.2,7,'apple');
  st.sh=shaft(S);
  st.gh=[.1,.2,.3].map(()=>({a:S.circle(0,0,3.2,'ghost'),b:S.circle(0,0,3.2,'ghost'),l:S.line(0,0,0,0,'dash thin')}));
  st.d=S.dim('d');st.d.set(50,14,194,14,'d = 6 m',0,9);
  st.hh=S.dim('hh');st.hh.set(226,40,226,83.2,'1.8 m',-26,0);
  st.drop=S.dim('drop');
  st.star=S.poly([[0,0],[1,0],[1,1]],'burst');
  st.vx=S.arrow('vx','v_x');st.vy=S.arrow('vy','v_y',{lx:8});st.u=S.arrow('u','u',{lx:-10});
  st.tl=S.text(20,206,'','lbl muted');
 },
 update(st,t,P,S){
  const A=P.mode==='A',vxA=20,vyA0=A?0:20,u=A?0:20;
  const tt=Math.min(t,.3),y0=1.8;
  const ya=tt=>y0+vyA0*tt-5*tt*tt,yp=tt=>y0+(A?0:u*tt)-5*tt*tt;
  const XA=tt=>50+24*vxA*tt,Yc=m=>40+24*m;
  const ax=XA(tt),ay=Yc(ya(tt));
  st.sh.set(ax,ay,deg(Math.atan2(vyA0-10*tt,vxA)));
  S.setCircle(st.apple,194,Yc(yp(tt)));
  [.1,.2,.3].forEach((g,i)=>{const o=st.gh[i],on=P.layers.same&&t>=g-1e-6;
    for(const e of[o.a,o.b,o.l])e.style.display=on?'':'none';
    if(on){S.setCircle(o.a,XA(g),Yc(ya(g)));S.setCircle(o.b,194,Yc(yp(g)));S.setLine(o.l,XA(g),Yc(ya(g)),194,Yc(yp(g)))}});
  const hit=t>=.3-1e-6;
  st.star.style.display=hit?'':'none';
  if(hit)S.setPoly(st.star,star(S,194,Yc(ya(.3)),5,13));
  st.drop.show(A);if(A)st.drop.set(212,Yc(1.8),212,Yc(ya(.3)),'0.45 m',24,0);
  const vl=P.layers.vel;
  st.vx.set(ax,ay,ax+1.4*vxA,ay).show(vl);
  st.vy.set(ax,ay,ax,ay+1.4*(vyA0-10*tt)).show(vl&&Math.abs(vyA0-10*tt)>2.5);
  st.u.set(194,Yc(yp(tt)),194,Yc(yp(tt))+1.4*(u-10*tt)).show(vl&&!A);
  st.d.show(true);
  S.setText(st.tl,20,206,'');
 }};

/* ---------- B3: 2017 Q1 panenka penalty ---------- */
const PEN={d:11,a:55,h:2.44};
function penY(v,x){const al=rad(PEN.a);return x*Math.tan(al)-G*x*x/(2*v*v*Math.cos(al)**2)}
SC.B3={box:[390,230],
 dur:P=>P.mode==='v13'?1.77:1.884,slow:1.7,
 modes:[{id:'v115',label:'v₀ = 11.5 m/s'},{id:'v13',label:'בעיטה חזקה יותר (סעיף ד)'}],
 layers:[{id:'vel',label:'מהירות כעת',on:true},{id:'pq',label:'נקודות P ו-Q',on:false}],
 build(S,st){
  S.ground(34,0,390);
  S.line(321,34,321,100,'post');S.line(321,100,347,100,'post');
  for(let i=1;i<=3;i++)S.line(321+i*8,100,321+i*8,34,'net thin');S.line(321,67,347,67,'net thin');
  st.trail=S.path([[0,0]],'trail');st.prog=S.path([[0,0]],'prog');
  st.ball=S.circle(24,34,5.5,'ball');
  st.vx=S.arrow('vx','v_x');st.vy=S.arrow('vy','v_y',{lx:10});st.ga=S.arrow('a','g',{lx:10});
  st.bar=S.dim('bar');st.bar.set(366,34,366,100,'2.44 m',-4,0);st.bar.g.querySelector('text').setAttribute('text-anchor','end');
  st.cross=S.dim('cross');st.d=S.dim('d');st.d.set(24,14,321,14,'d = 11 m',0,9);
  st.PQ=['P','Q'].map(n=>({c:S.circle(0,0,3.5,'ghost'),t:S.text(0,0,n,'lbl strong'),vx:S.arrow('vx',null),a:S.arrow('a',null)}));
 },
 update(st,t,P,S){
  const v=P.mode==='v13'?13:11.5,al=rad(PEN.a),vx=v*Math.cos(al),vy0=v*Math.sin(al),s=27;
  const X=tt=>24+s*vx*tt,Yq=tt=>34+s*(vy0*tt-5*tt*tt);
  const tf=2*vy0/G,tmax=Math.min(tf,(380-24)/(s*vx)),pts=[];
  for(let i=0;i<=50;i++){const tt=tmax*i/50;pts.push([X(tt),Yq(tt)])}
  st.trail.setAttribute('points',S.pts(pts));
  const pp=[];for(let i=0;i<=Math.round(t/tmax*50);i++){const tt=tmax*i/50;if(tt<=t)pp.push([X(tt),Yq(tt)])}pp.push([X(t),Yq(t)]);st.prog.setAttribute('points',S.pts(pp));
  const px=X(t),py=Yq(t);S.setCircle(st.ball,px,py);
  const vl=P.layers.vel;
  st.vx.set(px,py,px+3.4*vx,py).show(vl);
  st.vy.set(px,py,px,py+3.4*(vy0-G*t)).show(vl&&Math.abs(vy0-G*t)>1);
  st.ga.set(px,py,px,py-30).show(vl);
  const yc=penY(v,PEN.d);st.cross.set(310,34,310,34+s*yc,nf(yc,2)+' m',-24,0);
  st.PQ.forEach((o,i)=>{const tp=i?.7:.35,on=P.layers.pq;
    o.c.style.display=on?'':'none';o.t.style.display=on?'':'none';
    const x=X(tp),y=Yq(tp);S.setCircle(o.c,x,y);S.setText(o.t,x-16,y+6);
    o.vx.set(x,y,x+3.4*vx,y).show(on);o.a.set(x,y,x,y-30).show(on)});
 }};

/* ---------- B4: 2025 Q1 javelin ---------- */
const JV=(()=>{const vx1=74/3.6,vy1=vx1*Math.tan(rad(42)),H=vy1*vy1/(2*G),t1=vy1/G,L=vx1*t1,H2=H-1,t2=Math.sqrt(2*H2/G),vx2=L/t2,vy2=G*t2;
 return{vx1,vy1,H,t1,L,H2,t2,vx2,vy2,v1:Math.hypot(vx1,vy1),th2:deg(Math.atan(vy2/vx2))}})();
SC.B4={box:[380,230],dur:JV.t1,slow:2,
 modes:[{id:'both',label:'שתי ההטלות'},{id:'1',label:'הטלה ראשונה'},{id:'2',label:'הטלה שנייה'}],
 layers:[{id:'vel',label:'מהירויות',on:true}],
 build(S,st){
  const s=7.6,X0=34,gy=30;st.s=s;st.X0=X0;st.gy=gy;
  S.ground(gy,0,380);
  st.axis=S.line(X0,gy,X0,gy+JV.H*s+10,'dash thin');
  st.p1=S.path([[0,0]],'trail');st.p2=S.path([[0,0]],'trail2');
  st.j1=shaft(S,'shaft');st.j2=shaft(S,'shaft b');
  st.Hd=S.dim('H');st.Hd.set(18,gy,18,gy+JV.H*s,'H',-12,0);
  st.Ld=S.dim('L');st.Ld.set(X0,14,X0+JV.L*s,14,'L',0,9);
  st.vx=S.arrow('vx','v_x');st.vy=S.arrow('vy','v_y',{lx:10});st.v=S.arrow('v','v',{lx:12});
  st.l1=S.line(0,0,0,0,'thick vline');st.l2=S.line(0,0,0,0,'thick vline b dash');
  st.a1=S.arc('al');st.a2=S.arc('th');
 },
 update(st,t,P,S){
  const s=st.s,X0=st.X0,gy=st.gy,m=P.mode,on1=m!=='2',on2=m!=='1';
  const p1=[],p2=[];for(let i=0;i<=40;i++){const a=JV.t1*i/40,b=JV.t2*i/40;p1.push([X0+s*JV.vx1*a,gy+s*(JV.H-5*a*a)]);p2.push([X0+s*JV.vx2*b,gy+s*(JV.H2-5*b*b)])}
  st.p1.setAttribute('points',S.pts(p1));st.p2.setAttribute('points',S.pts(p2));
  st.p1.style.display=on1?'':'none';st.p2.style.display=on2?'':'none';
  const tt1=Math.min(t,JV.t1),tt2=Math.min(t,JV.t2);
  const x1=X0+s*JV.vx1*tt1,y1=gy+s*(JV.H-5*tt1*tt1),x2=X0+s*JV.vx2*tt2,y2=gy+s*(JV.H2-5*tt2*tt2);
  st.j1.show(on1);st.j2.show(on2);
  st.j1.set(x1,y1,deg(Math.atan2(-G*tt1,JV.vx1)));st.j2.set(x2,y2,deg(Math.atan2(-G*tt2,JV.vx2)));
  const pick=on1?1:2,px=pick===1?x1:x2,py=pick===1?y1:y2,vx=pick===1?JV.vx1:JV.vx2,vy=-G*(pick===1?tt1:tt2),k=1.9,vl=P.layers.vel;
  st.vx.set(px,py,px+k*vx,py).show(vl);st.vy.set(px,py,px,py+k*vy).show(vl&&t>.05);st.v.set(px,py,px+k*vx,py+k*vy).show(vl&&t>.05);
  const lx=X0+s*JV.L,ly=gy;
  const ang1=180-42,ang2=180-JV.th2,len=78;
  st.l1.style.display=on1?'':'none';st.l2.style.display=on2?'':'none';
  S.setLine(st.l1,lx,ly,lx+len*Math.cos(rad(ang1)),ly+len*Math.sin(rad(ang1)));
  S.setLine(st.l2,lx,ly,lx+len*Math.cos(rad(ang2)),ly+len*Math.sin(rad(ang2)));
  st.a1.show(on1);st.a2.show(on2);
  st.a1.set(lx,ly,34,ang1,180,'42°',14);st.a2.set(lx,ly,56,ang2,180,'θ_2',14);
  st.Hd.set(18,gy,18,gy+JV.H*s,'H',-12,0);
 }};
