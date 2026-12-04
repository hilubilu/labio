'use strict';
/* ===== math: calculus, geometry, trigonometry ===== */
Object.assign(COLOR,{tn:'a',ex:'F',ar:'v',cen:'ang',ins:'v',chd:'dim',tg:'a',sn:'v',cs:'F',al2:'ang',hgt:'dim',sa:'dim',sb:'dim',sc:'dim',tA:'ang',tB:'ang',tC:'ang'});
const mAx=(S,ox,oy,x1,x2,y1,y2)=>{S.line(ox+x1,oy,ox+x2,oy,'axis',{},S.gBack);S.line(ox,oy+y1,ox,oy+y2,'axis',{},S.gBack)};

/* MS_calc: f(x)=x^3/3 - x with tangent */
SC.MSc={box:[380,262],dur:1,slow:5,tfmt:null,
 params:[{id:'a',label:'נקודה x₀',min:-2.4,max:2.4,step:.1,val:1.5,fmt:v=>nf(v,1)}],
 layers:[{id:'tan',label:'משיק',on:true}],
 build(S,st){
  const ox=190,oy=150,ux=62,uy=34;Object.assign(st,{ox,oy,ux,uy});
  mAx(S,ox,oy,-2.9*ux,2.9*ux,-2.9*uy,3.2*uy);
  [-2,-1,1,2].forEach(k=>S.text(ox+k*ux,oy-14,String(k),'lbl idx'));
  const c=[];for(let i=0;i<=100;i++){const x=-2.5+i/20;c.push([ox+x*ux,oy+(x**3/3-x)*uy])}
  S.path(c,'curve',{},S.gBack);
  st.g=hot(S,'tn',S.gMain);st.tl=S.line(0,0,0,0,'st',{style:'stroke:var(--c-a);stroke-width:2.6'},st.g);
  st.dot=S.circle(0,0,6,'ball');
  [[-1,2/3,'max'],[1,-2/3,'min']].forEach(([x,y,n])=>{S.circle(ox+x*ux,oy+y*uy,4,'node',{},S.gBack)});
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {ox,oy,ux,uy}=st,a=t>0?-2.4+4.8*t:P.a,f=a**3/3-a,d=a*a-1,px=ox+a*ux,py=oy+f*uy;
  S.setCircle(st.dot,px,py);
  const vx=ux,vy=d*uy,L=Math.hypot(vx,vy),dx=vx/L*72,dy=vy/L*72;
  S.setLine(st.tl,px-dx,py-dy,px+dx,py+dy);st.g.style.display=P.layers.tan?'':'none';
  S.setText(st.t1,12,44,`f(x) = x³/3 − x    f′(x) = x² − 1`);
  S.setText(st.t2,12,26,`x₀ = ${nf(a,1)}    f′(x₀) = ${nf(d,2)}`);
  S.setText(st.t3,12,8,Math.abs(d)<.12?'f′ = 0: נקודת קיצון':d>0?'f′ > 0: הפונקציה עולה':'f′ < 0: הפונקציה יורדת');
 }};

/* MS_geo: inscribed angle */
SC.MSg={box:[380,262],dur:1,slow:6,tfmt:null,
 params:[{id:'c',label:'זווית מרכזית',min:40,max:160,step:10,val:100,fmt:v=>v+'°'},{id:'p',label:'מקום P',min:-60,max:60,step:5,val:0,fmt:v=>v+'°'}],
 build(S,st){
  const O=[190,170],R=82;Object.assign(st,{O,R});
  S.path((()=>{const a=[];for(let i=0;i<=72;i++){const q=i*5*Math.PI/180;a.push([O[0]+R*Math.cos(q),O[1]+R*Math.sin(q)])}return a})(),'curve',{},S.gBack);
  st.oa=S.line(0,0,0,0,'st thin dash',{},S.gBack);st.ob=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.ab=S.line(0,0,0,0,'st thin',{},S.gBack);st.pa=S.line(0,0,0,0,'st',{},S.gBack);st.pb=S.line(0,0,0,0,'st',{},S.gBack);
  st.pts=['A','B','P','O'].map(n=>({c:S.circle(0,0,4.5,'ball'),t:S.text(0,0,n,'lbl strong')}));
  st.cen=S.arc('cen');st.ins=S.arc('ins');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {O,R}=st,th=P.c,pp=t>0?-60+120*t:P.p;
  const pt=a=>[O[0]+R*Math.cos(rad(a)),O[1]+R*Math.sin(rad(a))];
  const A=pt(90+th/2),B=pt(90-th/2),Pp=pt(270+pp);
  S.setLine(st.oa,O[0],O[1],A[0],A[1]);S.setLine(st.ob,O[0],O[1],B[0],B[1]);S.setLine(st.ab,A[0],A[1],B[0],B[1]);S.setLine(st.pa,Pp[0],Pp[1],A[0],A[1]);S.setLine(st.pb,Pp[0],Pp[1],B[0],B[1]);
  [[A,0,10,10],[B,1,10,10],[Pp,2,0,-14],[O,3,-10,-12]].forEach(([q,i,dx,dy])=>{S.setCircle(st.pts[i].c,q[0],q[1]);S.setText(st.pts[i].t,q[0]+(i===0?-12:dx),q[1]+(i===0?8:dy)+(i===1?0:0),null)});
  const aA=Math.atan2(A[1]-Pp[1],A[0]-Pp[0])*180/Math.PI,aB=Math.atan2(B[1]-Pp[1],B[0]-Pp[0])*180/Math.PI;
  st.cen.set(O[0],O[1],24,90-th/2,90+th/2,'2θ',16);
  st.ins.set(Pp[0],Pp[1],30,Math.min(aA,aB),Math.max(aA,aB),'θ',14);
  S.setText(st.t1,12,44,`∠AOB = ${th}°    ∠APB = ${th/2}°`);
  S.setText(st.t2,12,26,'∠APB = ½·∠AOB');
  S.setText(st.t3,12,8,'הזווית ההיקפית אינה תלויה במקום P על הקשת');
 }};

/* MS_trig: unit circle + sine graph */
SC.MSt={box:[380,262],dur:1,slow:7,tfmt:null,
 params:[{id:'al',label:'זווית α',min:0,max:360,step:5,val:50,fmt:v=>v+'°'}],
 layers:[{id:'g',label:'גרף sin',on:true}],
 build(S,st){
  const c=[100,170],r=70;Object.assign(st,{c,r});
  mAx(S,c[0],c[1],-r-12,r+14,-r-12,r+14);
  S.path((()=>{const a=[];for(let i=0;i<=72;i++){const q=i*5*Math.PI/180;a.push([c[0]+r*Math.cos(q),c[1]+r*Math.sin(q)])}return a})(),'curve thin',{style:'stroke-width:2'},S.gBack);
  st.gr=[];st.gr.push(S.line(205,170,366,170,'axis',{},S.gBack));
  const w=[];for(let i=0;i<=72;i++){w.push([205+160*i/72,170+55*Math.sin(i*5*Math.PI/180)])}
  st.gr.push(S.path(w,'curve',{style:'stroke-width:2.4'},S.gBack));
  st.gd=S.circle(0,0,5,'ball');st.hl=S.line(0,0,0,0,'st thin dash',{},S.gBack);st.gr.push(st.gd,st.hl);
  st.dot=S.circle(0,0,6,'ball');st.rad=S.line(0,0,0,0,'st',{},S.gBack);
  st.sn=S.dim('sn');st.cs=S.dim('cs');st.al=S.arc('al2');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {c,r}=st,al=t>0?360*t:P.al,q=rad(al),x=c[0]+r*Math.cos(q),y=c[1]+r*Math.sin(q),gx=205+160*al/360,gy=170+55*Math.sin(q);
  S.setCircle(st.dot,x,y);S.setLine(st.rad,c[0],c[1],x,y);
  st.sn.set(x,c[1],x,y,'sin',Math.cos(q)>=0?14:-14,0).show(Math.abs(Math.sin(q))>.12);
  st.cs.set(c[0],c[1]-0,x,c[1],'cos',0,-12).show(Math.abs(Math.cos(q))>.15);
  st.al.set(c[0],c[1],22,0,al,'α',12).show(al>8);
  st.gr.forEach(e=>e.style.display=P.layers.g?'':'none');
  S.setCircle(st.gd,gx,gy);S.setLine(st.hl,x,y,gx,gy);
  S.setText(st.t1,12,44,`sin α = ${nf(Math.sin(q),3)}    cos α = ${nf(Math.cos(q),3)}`);
  S.setText(st.t2,12,26,Math.abs(Math.cos(q))>.02?`tan α = ${nf(Math.tan(q),2)}`:'tan α לא מוגדר');
  S.setText(st.t3,12,8,'sin² α + cos² α = 1');
 }};

/* MC1: f(x)=x^3-3x : extrema, tangent at x=2, area 0..sqrt3 */
SC.MC1={box:[380,262],dur:1,slow:5,tfmt:null,
 modes:[{id:'ext',label:'קיצון'},{id:'tan',label:'משיק ב־x=2'},{id:'area',label:'שטח'},{id:'k',label:'f(x) = 1'}],
 build(S,st){
  const ox=190,oy=140,ux=58,uy=15;Object.assign(st,{ox,oy,ux,uy});
  mAx(S,ox,oy,-2.9*ux,2.9*ux,-6*uy,7*uy);
  [-2,-1,1,2].forEach(k=>S.text(ox+k*ux,oy-14,String(k),'lbl idx'));
  const c=[];for(let i=0;i<=100;i++){const x=-2.4+i*4.8/100;c.push([ox+x*ux,oy+(x**3-3*x)*uy])}
  S.path(c,'curve',{},S.gBack);
  st.ar=S.poly([[0,0],[1,0],[1,1]],'hrect',{},S.gBack);
  st.mx=S.circle(ox-ux,oy+2*uy,5,'ball');st.mn=S.circle(ox+ux,oy-2*uy,5,'ball');
  st.mxl=S.text(ox-ux-16,oy+2*uy+6,'max','lbl idx');st.mnl=S.text(ox+ux+16,oy-2*uy-12,'min','lbl idx');
  st.g=hot(S,'tn',S.gMain);st.tl=S.line(0,0,0,0,'st',{style:'stroke:var(--c-a);stroke-width:2.6'},st.g);st.dot=S.circle(0,0,6,'ball');
  st.kl=S.line(ox-2.8*ux,oy+uy,ox+2.8*ux,oy+uy,'st thin dash',{},S.gBack);st.kp=[0,1,2].map(()=>S.circle(0,0,5,'ball'));
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {ox,oy,ux,uy}=st,m=P.mode,f=x=>x**3-3*x;
  const ext=m==='ext';[st.mx,st.mn,st.mxl,st.mnl].forEach(e=>e.style.display=ext?'':'none');
  st.g.style.display=m==='tan'?'':'none';st.dot.style.display=m==='tan'?'':'none';st.ar.style.display=m==='area'?'':'none';
  st.kl.style.display=m==='k'?'':'none';st.kp.forEach(e=>e.style.display=m==='k'?'':'none');
  if(m==='tan'){const a=-2+4*t,px=ox+a*ux,py=oy+f(a)*uy,d=3*a*a-3,L=Math.hypot(ux,d*uy);S.setCircle(st.dot,px,py);S.setLine(st.tl,px-ux/L*66,py-d*uy/L*66,px+ux/L*66,py+d*uy/L*66);
    S.setText(st.t1,12,44,`x₀ = ${nf(a,2)}    f′(x₀) = 3x² − 3 = ${nf(d,2)}`);S.setText(st.t2,12,26,'המשיק ב־x = 2: שיפוע 9');S.setText(st.t3,12,8,'y = 9x − 16')}
  else if(m==='area'){const b=Math.sqrt(3)*Math.max(t,.001),a=[];for(let i=0;i<=30;i++){const x=b*i/30;a.push([ox+x*ux,oy+f(x)*uy])}a.push([ox+b*ux,oy],[ox,oy]);S.setPoly(st.ar,a);
    const I=1.5*b*b-b**4/4;S.setText(st.t1,12,44,`∫(3x − x³)dx  מ־0 עד ${nf(b,2)}`);S.setText(st.t2,12,26,`שטח = ${nf(I,2)}`);S.setText(st.t3,12,8,'השטח המלא עד √3 הוא 2.25')}
  else if(m==='k'){const xs=[-1.532,-.347,1.879];xs.forEach((x,i)=>S.setCircle(st.kp[i],ox+x*ux,oy+uy));S.setText(st.t1,12,44,'x³ − 3x = 1');S.setText(st.t2,12,26,'3 פתרונות: −1.53 , −0.35 , 1.88');S.setText(st.t3,12,8,'כי −2 < 1 < 2 (בין המינימום למקסימום)')}
  else{S.setText(st.t1,12,44,'f′(x) = 3x² − 3 = 0  ⟹  x = ±1');S.setText(st.t2,12,26,'f(−1) = 2 (מקסימום)    f(1) = −2 (מינימום)');S.setText(st.t3,12,8,'f′ > 0 עבור |x| > 1')}
 }};

/* MG1: circle, chord AB, inscribed angle 50, tangent at A */
SC.MG1={box:[380,262],dur:1,slow:6,tfmt:null,
 modes:[{id:'ang',label:'זוויות'},{id:'chd',label:'מיתר ומרחק'},{id:'tan',label:'משיק ב־A'}],
 build(S,st){
  const O=[190,170],R=82;Object.assign(st,{O,R});
  S.path((()=>{const a=[];for(let i=0;i<=72;i++){const q=i*5*Math.PI/180;a.push([O[0]+R*Math.cos(q),O[1]+R*Math.sin(q)])}return a})(),'curve',{},S.gBack);
  const pt=a=>[O[0]+R*Math.cos(rad(a)),O[1]+R*Math.sin(rad(a))],A=pt(90+50),B=pt(90-50);st.A=A;st.B=B;
  S.line(O[0],O[1],A[0],A[1],'st thin dash',{},S.gBack);S.line(O[0],O[1],B[0],B[1],'st thin dash',{},S.gBack);
  S.line(A[0],A[1],B[0],B[1],'st',{},S.gBack);
  st.ca=S.line(0,0,0,0,'st',{},S.gBack);st.cb=S.line(0,0,0,0,'st',{},S.gBack);
  [[A,'A',-12,6],[B,'B',12,6],[O,'O',-10,-12]].forEach(([q,n,dx,dy])=>{S.circle(q[0],q[1],4.5,'ball');S.text(q[0]+dx,q[1]+dy,n,'lbl strong')});
  st.cp=S.circle(0,0,4.5,'ball');st.cl=S.text(0,0,'C','lbl strong');
  st.cen=S.arc('cen');st.ins=S.arc('ins');
  st.dd=S.dim('chd');st.ab=S.dim('chd');
  st.tg=hot(S,'tg',S.gMain);st.tl=S.line(A[0]-60*Math.cos(rad(40)),A[1]-60*Math.sin(rad(40)),A[0]+60*Math.cos(rad(40)),A[1]+60*Math.sin(rad(40)),'st',{style:'stroke:var(--c-a);stroke-width:2.6'},st.tg);
  st.ta=S.arc('tA');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {O,R,A,B}=st,m=P.mode,pa=270+(-50+100*t)*.8;
  const C=[O[0]+R*Math.cos(rad(pa)),O[1]+R*Math.sin(rad(pa))];
  S.setCircle(st.cp,C[0],C[1]);S.setText(st.cl,C[0],C[1]-14,null);S.setLine(st.ca,C[0],C[1],A[0],A[1]);S.setLine(st.cb,C[0],C[1],B[0],B[1]);
  const aA=Math.atan2(A[1]-C[1],A[0]-C[0])*180/Math.PI,aB=Math.atan2(B[1]-C[1],B[0]-C[0])*180/Math.PI;
  st.cen.set(O[0],O[1],22,40,140,'100°',14).show(m==='ang');
  st.ins.set(C[0],C[1],30,Math.min(aA,aB),Math.max(aA,aB),'50°',14).show(m!=='chd');
  st.dd.set(O[0]+8,O[1],O[0]+8,A[1],'d',12,0).show(m==='chd');st.ab.set(B[0],B[1]+12,A[0],A[1]+12,'AB',0,-12).show(m==='chd');
  st.tg.style.display=m==='tan'?'':'none';st.ta.set(A[0],A[1],26,-40,-40+(180-100)/2*0+0,'',0).show(false);
  S.setText(st.t1,12,44,m==='ang'?'∠ACB = 50°  ⟹  ∠AOB = 100°':m==='chd'?'AB = 2R·sin 50° ≈ 7.66  (R = 5)':'הזווית בין המשיק למיתר AB = ∠ACB = 50°');
  S.setText(st.t2,12,26,m==='ang'?'∠OAB = ∠OBA = 40°':m==='chd'?'d = R·cos 50° ≈ 3.21':'משפט הזווית בקטע המשיק');
  S.setText(st.t3,12,8,'הנקודה C נעה והזווית נשארת 50°');
 }};

/* MT1: triangle with AB=8, AC=5, angle A=60 */
SC.MT1={box:[380,262],dur:1,slow:5,tfmt:null,
 modes:[{id:'cos',label:'משפט הקוסינוסים'},{id:'sin',label:'משפט הסינוסים'},{id:'area',label:'שטח וגובה'}],
 build(S,st){
  const s=34,Ax=40,Ay=70;const A=[Ax,Ay],B=[Ax+8*s,Ay],C=[Ax+2.5*s,Ay+4.33*s];Object.assign(st,{A,B,C,s});
  S.poly([A,B,C],'st',{style:'fill:var(--surface2)'},S.gBack);
  [[A,'A',-12,-6],[B,'B',12,-6],[C,'C',0,12]].forEach(([q,n,dx,dy])=>{S.circle(q[0],q[1],4.5,'ball');S.text(q[0]+dx,q[1]+dy,n,'lbl strong')});
  st.c=S.dim('sc');st.b=S.dim('sb');st.a=S.dim('sa');
  st.aA=S.arc('tA');st.aB=S.arc('tB');st.aC=S.arc('tC');
  st.h=S.dim('hgt');st.hf=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {A,B,C,s}=st,m=P.mode,e=ease(t);
  st.c.set(A[0],A[1]-14,B[0],B[1]-14,'c = 8',-70,-1);st.b.set(A[0]-12,A[1]+8,C[0]-12,C[1]+8,'b = 5',-14,0);
  st.a.set(B[0]+12,B[1]+8,C[0]+12,C[1]+8,m==='cos'?'a = ?':'a = 7',14,0);
  st.aA.set(A[0],A[1],26,0,60,'60°',12);
  st.aB.set(B[0],B[1],26,180-38.2,180,m==='sin'?'B':'',12).show(m==='sin');st.aC.set(C[0],C[1],26,180+60-81.8+0,180+60+0,'',12).show(false);
  const hx=C[0],hy=A[1]+(C[1]-A[1])*e;
  st.h.set(C[0],A[1],C[0],A[1]+(C[1]-A[1])*e,'h',-12,0).show(m==='area'&&t>.03);
  S.setLine(st.hf,C[0],A[1],C[0],C[1]);st.hf.style.display=m==='area'?'':'none';
  if(m==='cos'){S.setText(st.t1,12,44,'a² = b² + c² − 2bc·cos A');S.setText(st.t2,12,26,'a² = 25 + 64 − 80·0.5 = 49');S.setText(st.t3,12,8,'a = 7')}
  else if(m==='sin'){S.setText(st.t1,12,44,'sin B / b = sin A / a');S.setText(st.t2,12,26,'sin B = 5·sin 60° / 7 ≈ 0.619');S.setText(st.t3,12,8,'B ≈ 38.2°')}
  else{S.setText(st.t1,12,44,'h = b·sin A = 5·sin 60° ≈ 4.33');S.setText(st.t2,12,26,'S = ½·c·h = ½·b·c·sin A');S.setText(st.t3,12,8,'S ≈ 17.32')}
 }};
