'use strict';
/* ===== data-science scenes: normal/Z-score, scalers, K-Means, gradient descent, computation graph ===== */
Object.assign(COLOR,{Zc:'ang',sig:'dim',mu:'F',xi:'v',dst:'dim',wc:'a',ptG:'v',slope:'a',wk:'v',fw:'v',bw:'a',nd:'ink',op:'ink',s68:'dim',zz2:'ang'});
const LCG=s=>()=>((s=(s*1664525+1013904223)>>>0)/4294967296);

/* ---------- G1: normal distribution + Z-score ---------- */
SC.G1={box:[380,288],dur:1,slow:4,tfmt:null,
 params:[{id:'x',label:'ערך x',min:40,max:100,step:1,val:88,fmt:v=>String(v)},{id:'sg',label:'σ',min:5,max:15,step:1,val:10,fmt:v=>String(v)}],
 layers:[{id:'b68',label:'שטח 68%, 95%, 99.7%',on:true}],
 build(S,st){
  const ox=190,yb=130,u=46,hh=118;Object.assign(st,{ox,yb,u,hh});
  S.line(ox-3.4*u,yb,ox+3.4*u,yb,'axis',{},S.gBack);
  st.fill=[];[[3,.12],[2,.2],[1,.34]].forEach(([k,o])=>{const a=[];for(let i=0;i<=40;i++){const z=-k+2*k*i/40;a.push([ox+z*u,yb+hh*Math.exp(-z*z/2)])}a.push([ox+k*u,yb],[ox-k*u,yb]);const p=S.poly(a,'hrect',{style:`opacity:${o*2.2}`},S.gBack);st.fill.push(p)});
  const c=[];for(let i=0;i<=100;i++){const z=-3.4+6.8*i/100;c.push([ox+z*u,yb+hh*Math.exp(-z*z/2)])}
  S.path(c,'curve',{},S.gBack);
  st.tk=[];for(let k=-3;k<=3;k++)st.tk.push(S.text(ox+k*u,yb-13,'','lbl idx'));
  st.b1=S.dim('s68');st.b2=S.dim('s68');st.b3=S.dim('s68');
  st.dot=S.circle(0,0,6,'ball');st.vl=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.dz=S.dim('Zc');st.ds=S.dim('sig');
  st.t1=S.text(12,38,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,22,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,6,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {ox,yb,u,hh}=st,mu=70,sg=P.sg,z=(P.x-mu)/sg,zc=clamp(z,-3.3,3.3);
  for(let k=-3;k<=3;k++)S.setText(st.tk[k+3],ox+k*u,yb-13,String(mu+k*sg));
  st.fill.forEach(f=>f.style.display=P.layers.b68?'':'none');
  const on=P.layers.b68;
  st.b1.set(ox-u,yb-26,ox+u,yb-26,'68%',0,-9).show(on);st.b2.set(ox-2*u,yb-42,ox+2*u,yb-42,'95%',0,-9).show(on);st.b3.set(ox-3*u,yb-58,ox+3*u,yb-58,'99.7%',0,-9).show(on);
  const y=yb+hh*Math.exp(-zc*zc/2);
  S.setCircle(st.dot,ox+zc*u,y);S.setLine(st.vl,ox+zc*u,yb,ox+zc*u,y);
  st.dz.set(ox,yb+hh+12,ox+zc*u,yb+hh+12,'Z',0,-1).show(Math.abs(z)>.3);
  st.ds.set(ox,yb+hh+28,ox+u,yb+hh+28,'σ',0,-1);
  S.setText(st.t1,12,38,`Z = (x − μ)/σ = (${P.x} − ${mu})/${sg} = ${nf(z,2)}`);
  S.setText(st.t2,12,22,`μ = ${mu}    σ = ${sg}`);
  S.setText(st.t3,12,6,Math.abs(z)>=3?'חריג מאוד (|Z| ≥ 3)':Math.abs(z)>=2?'חריג (|Z| ≥ 2)':'בטווח הרגיל');
 }};

/* ---------- G2: scalers ---------- */
(function(){
 const D1=[[4000,2],[5200,5],[6100,3],[7500,9],[9000,6],[12000,10]];
 const D2=[[3,4],[6,2],[1,5],[4,4],[2,1],[5,5]];
 const mean=a=>a.reduce((s,v)=>s+v,0)/a.length,sd=a=>{const m=mean(a);return Math.sqrt(mean(a.map(v=>(v-m)**2)))};
 const pct=(a,p)=>{const s=[...a].sort((x,y)=>x-y),i=(s.length-1)*p,l=Math.floor(i);return s[l]+(s[Math.min(l+1,s.length-1)]-s[l])*(i-l)};
 function xf(mode){
  const raw=mode==='norm'?D2:D1,col=j=>raw.map(r=>r[j]);let out,info;
  if(mode==='std'){const m=[0,1].map(j=>mean(col(j))),s=[0,1].map(j=>sd(col(j)));out=raw.map(r=>r.map((v,j)=>(v-m[j])/s[j]));info=[`x′ = (x − μ)/σ`,`μ = ${nf(m[0],0)} , ${nf(m[1],1)}    σ = ${nf(s[0],0)} , ${nf(s[1],1)}`]}
  else if(mode==='mm'){const mn=[0,1].map(j=>Math.min(...col(j))),mx=[0,1].map(j=>Math.max(...col(j)));out=raw.map(r=>r.map((v,j)=>(v-mn[j])/(mx[j]-mn[j])));info=[`x′ = (x − min)/(max − min)`,`min = ${mn[0]} , ${mn[1]}    max = ${mx[0]} , ${mx[1]}`]}
  else if(mode==='rb'){const md=[0,1].map(j=>pct(col(j),.5)),iq=[0,1].map(j=>pct(col(j),.75)-pct(col(j),.25));out=raw.map(r=>r.map((v,j)=>(v-md[j])/iq[j]));info=[`x′ = (x − Median)/IQR`,`Median = ${nf(md[0],0)} , ${nf(md[1],1)}    IQR = ${nf(iq[0],0)} , ${nf(iq[1],1)}`]}
  else{out=raw.map(r=>{const n=Math.hypot(r[0],r[1]);return[r[0]/n,r[1]/n]});info=[`x′ = x/‖x‖₂   (כל שורה)`,`‖x′‖ = 1 לכל דוגמה`]}
  return{raw,out,info}}
 const fit=(pts,W,H)=>{const xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);const x0=Math.min(...xs),x1=Math.max(...xs),y0=Math.min(...ys),y1=Math.max(...ys);const s=Math.min(W/Math.max(x1-x0,1e-9),H/Math.max(y1-y0,1e-9));const cx=(x0+x1)/2,cy=(y0+y1)/2;return p=>[(p[0]-cx)*s,(p[1]-cy)*s]};
 SC.G2={box:[380,266],dur:1,slow:3,tfmt:t=>t<.02?'לפני':t>.98?'אחרי':'בדרך',
  modes:[{id:'std',label:'StandardScaler'},{id:'mm',label:'MinMax'},{id:'rb',label:'Robust'},{id:'norm',label:'Normalizer'}],
  build(S,st){
   S.rect(24,70,332,176,'inset',{},S.gBack);
   st.circ=S.path([[0,0]],'orbit',{},S.gBack);
   st.pts=D1.map(()=>S.circle(0,0,6.5,'ball'));
   st.t1=S.text(12,48,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,30,'','lbl muted',{'text-anchor':'start'});st.t3=S.text(12,12,'','lbl muted',{'text-anchor':'start'});
  },
  update(st,t,P,S){
   const m=P.mode,r=xf(m),W=290,H=140,cx=190,cy=158;
   const fa=fit(r.raw,W,H),fb=m==='norm'?(p=>[(p[0]-.6)*125,(p[1]-.6)*125]):fit(r.out,W,H);
   const e=ease(t);
   r.raw.forEach((p,i)=>{const a=fa(p),b=fb(r.out[i]);S.setCircle(st.pts[i],cx+a[0]+(b[0]-a[0])*e,cy+a[1]+(b[1]-a[1])*e)});
   const ar=[];for(let q=0;q<=30;q++){const a=q/30*Math.PI/2;ar.push([cx+(Math.cos(a)-.6)*125,cy+(Math.sin(a)-.6)*125])}
   st.circ.setAttribute('points',S.pts(ar));st.circ.style.display=m==='norm'?'':'none';
   S.setText(st.t1,12,48,r.info[0]);S.setText(st.t2,12,30,r.info[1]);
   S.setText(st.t3,12,12,m==='norm'?'פועל על שורות (דוגמאות)':'פועל על עמודות (מאפיינים)');
  }};
})();

/* ---------- G3: K-Means ---------- */
(function(){
 const rnd=LCG(7),C0=[[-2.2,1.6],[2.4,1.2],[0,-2.2]],P=[];
 C0.forEach(c=>{for(let i=0;i<8;i++)P.push([c[0]+(rnd()-.5)*2.2,c[1]+(rnd()-.5)*2.2])});
 const init={good:[P[0],P[9],P[18]],bad:[P[1],P[3],P[17]]};
 const d2=(a,b)=>(a[0]-b[0])**2+(a[1]-b[1])**2;
 function run(m){
  let cen=init[m].map(c=>[...c]),S=[],lab=null,prev=null;
  S.push({cen:cen.map(c=>[...c]),lab:null,msg:'מניחים K = 3 מרכזים'});
  for(let it=0;it<9;it++){
   lab=P.map(p=>{let b=0;cen.forEach((c,k)=>{if(d2(p,c)<d2(p,cen[b]))b=k});return b});
   const w=P.reduce((s,p,i)=>s+d2(p,cen[lab[i]]),0);
   S.push({cen:cen.map(c=>[...c]),lab:[...lab],w,msg:'שלב שיוך: כל נקודה למרכז הקרוב'});
   const nc=cen.map((c,k)=>{const q=P.filter((p,i)=>lab[i]===k);return q.length?[q.reduce((s,p)=>s+p[0],0)/q.length,q.reduce((s,p)=>s+p[1],0)/q.length]:c});
   const moved=nc.some((c,k)=>d2(c,cen[k])>1e-9);cen=nc;
   const w2=P.reduce((s,p,i)=>s+d2(p,cen[lab[i]]),0);
   S.push({cen:cen.map(c=>[...c]),lab:[...lab],w:w2,msg:moved?'שלב עדכון: המרכז עובר לממוצע':'התכנסות: שום דבר לא זז',upd:1});
   if(!moved)break}
  return S}
 const ST={good:run('good'),bad:run('bad')};
 SC.G3={box:[380,270],dur:P=>1,slow:P=>ST[P.mode].length*.9,tfmt:null,
  modes:[{id:'good',label:'אתחול טוב'},{id:'bad',label:'אתחול גרוע'}],
  build(S,st){
   S.rect(24,72,332,190,'inset',{},S.gBack);
   st.lg=hot(S,'dst',S.gBack);st.lines=P.map(()=>S.line(0,0,0,0,'st thin',{},st.lg));
   st.gp=hot(S,'xi',S.gMain);st.pts=P.map(()=>S.circle(0,0,5.5,'ball',{},st.gp));
   st.gm=hot(S,'mu',S.gTop);st.cs=[0,1,2].map(()=>S.poly([[0,0],[1,0],[1,1]],'obj',{style:'fill:var(--accent);stroke:var(--accent-d)'},st.gm));
   st.t1=S.text(12,48,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,30,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,12,'','lbl muted',{'text-anchor':'start'});
  },
  update(st,t,Pm,S){
   const L=ST[Pm.mode],i=Math.min(L.length-1,Math.floor(t*L.length)),s=L[i];
   const X=p=>190+p[0]*54,Y=p=>166+p[1]*30+0;
   const mapx=p=>[190+p[0]*46,168+p[1]*26];
   P.forEach((p,j)=>{const q=mapx(p);S.setCircle(st.pts[j],q[0],q[1]);
     const k=s.lab?s.lab[j]:-1;st.pts[j].setAttribute('class',k<0?'ball':['ball','node','obj'][k]);
     const ln=st.lines[j];if(s.lab&&!s.upd){const c=mapx(s.cen[k]);S.setLine(ln,q[0],q[1],c[0],c[1]);ln.style.display=''}else ln.style.display='none'});
   s.cen.forEach((c,k)=>{const q=mapx(c);S.setPoly(st.cs[k],[[q[0],q[1]+9],[q[0]+8,q[1]],[q[0],q[1]-9],[q[0]-8,q[1]]])});
   S.setText(st.t1,12,48,s.msg);
   S.setText(st.t2,12,30,s.w!=null?`WCSS = ${nf(s.w,2)}`:'WCSS = ?');
   S.setText(st.t3,12,12,`צעד ${i+1} מתוך ${L.length}`);
  }};
})();

/* ---------- G4: gradient descent ---------- */
SC.G4={box:[380,270],dur:1,slow:6,tfmt:null,
 params:[{id:'lr',label:'קצב למידה α',min:.05,max:1.05,step:.05,val:.3,fmt:v=>nf(v,2)},{id:'w0',label:'התחלה w₀',min:-2,max:8,step:1,val:-1,fmt:v=>String(v)}],
 build(S,st){
  const ox=40,u=30,yb=88,k=4.4;Object.assign(st,{ox,u,yb,k});
  S.line(ox-8,yb,ox+11*u,yb,'axis',{},S.gBack);
  const c=[];for(let i=0;i<=110;i++){const w=-2+i/10,J=(w-3)**2+1;c.push([ox+(w+2)*u,yb+Math.min(J,34)*k])}
  S.path(c,'curve',{},S.gBack);
  st.tr=S.path([[0,0]],'trail');
  st.tg=S.line(0,0,0,0,'st thin dash',{},S.gMain);
  st.dot=S.circle(0,0,6.5,'ball');st.sl=S.arrow('slope','−J′');
  st.t1=S.text(12,48,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,30,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,12,'','lbl muted',{'text-anchor':'start'});
  [0,3,6,9].forEach(w=>S.text(ox+(w+2)*u,yb-13,String(w),'lbl idx'));S.text(ox+11*u-10,yb-26,'w','lbl idx');
 },
 update(st,t,P,S){
  const {ox,u,yb,k}=st,N=8,i=Math.min(N,Math.floor(t*(N+1)));
  let w=P.w0;const hist=[w];for(let j=0;j<i;j++){w=w-P.lr*2*(w-3);hist.push(w)}
  const J=(w-3)**2+1,d=2*(w-3),ok=Math.abs(w-3)<5.8;
  const px=ox+(clamp(w,-2,9)+2)*u,py=yb+Math.min(J,34)*k;
  st.tr.setAttribute('points',S.pts(hist.map(h=>[ox+(clamp(h,-2,9)+2)*u,yb+Math.min((h-3)**2+1,34)*k])));
  S.setCircle(st.dot,px,py);
  const sl=d*k/1;const a=Math.atan(d*k/u);
  S.setLine(st.tg,px-34*Math.cos(a),py-34*Math.sin(a),px+34*Math.cos(a),py+34*Math.sin(a));
  const dir=-Math.sign(d)*34;st.sl.set(px,py+18,px+dir,py+18).show(Math.abs(d)>.05);
  S.setText(st.t1,12,48,`w = ${nf(w,2)}    J(w) = ${nf(J,2)}`);
  S.setText(st.t2,12,30,`J′(w) = 2(w − 3) = ${nf(d,2)}`);
  S.setText(st.t3,12,12,ok?`צעד ${i} מתוך ${N}`:'הלמידה מתבדרת: α גדול מדי');
 }};

/* ---------- G5: computation graph, forward and backward ---------- */
SC.G5={box:[380,250],dur:1,slow:7,
 params:[{id:'a',label:'a',min:1,max:4,step:1,val:2,fmt:v=>String(v)},{id:'b',label:'b',min:1,max:4,step:1,val:3,fmt:v=>String(v)}],
 tfmt:t=>t<.45?'חלחול קדימה':'חלחול אחורה',
 build(S,st){
  const N={a:[40,196],b:[40,96],u:[140,206],v:[240,156],f:[330,156]};st.N=N;
  const ed=(p,q,key)=>{const g=hot(S,key,S.gBack);const a=Math.atan2(q[1]-p[1],q[0]-p[0]),ux=Math.cos(a),uy=Math.sin(a);S.line(p[0]+ux*20,p[1]+uy*20,q[0]-ux*20,q[1]-uy*20,'wire',{style:'stroke-width:2.4'},g);return g};
  ed(N.a,N.u,'eau');ed(N.b,N.u,'ebu');ed(N.u,N.v,'euv');ed(N.b,N.v,'ebv');ed(N.v,N.f,'evf');
  st.nd={};for(const k in N){const g=hot(S,'n_'+k,S.gMain);S.circle(N[k][0],N[k][1],20,'node',{},g);S.text(N[k][0],N[k][1]-4.5,k,'cv',{},g);st.nd[k]=g}
  S.text(140,174,'u = a·b','lbl muted');S.text(240,124,'v = u + b','lbl muted');S.text(330,124,'f = v²','lbl muted');
  st.fv={};st.bv={};
  for(const k in N){st.fv[k]=S.text(N[k][0],N[k][1]+28,'','lbl strong');st.bv[k]=S.text(N[k][0],N[k][1]-('uvf'.includes(k)?48:32),'','lbl',{style:'fill:var(--c-a)'})}
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const a=P.a,b=P.b,u=a*b,v=u+b,f=v*v,dv=2*v,du=dv,da=b*du,db1=a*du,db2=dv,db=db1+db2;
  const F={a,b,u,v,f},Bk={f:1,v:dv,u:du,a:da,b:db};
  const fo=['a','b','u','v','f'],bo=['f','v','u','a','b'];
  const fs=t<.45?Math.floor(t/.45*5)+1:5, bs=t<.45?0:Math.min(5,Math.floor((t-.45)/.55*5)+1);
  fo.forEach((k,i)=>S.setText(st.fv[k],st.N[k][0],st.N[k][1]+28,i<fs?`${F[k]}`:''));
  bo.forEach((k,i)=>S.setText(st.bv[k],st.N[k][0],st.N[k][1]-('uvf'.includes(k)?48:32),i<bs?`∂f/∂${k} = ${Bk[k]}`:''));
  const stg=t<.45?fo[fs-1]:null;
  S.setText(st.t1,12,44,t<.45?`u = ${u}    v = ${v}    f = ${f}`:`∂f/∂v = 2v = ${dv}    ∂f/∂u = ${du}`);
  S.setText(st.t2,12,26,t<.45?'ערכי הביניים נחשבים משמאל לימין':`∂f/∂a = b·∂f/∂u = ${da}`);
  S.setText(st.t3,12,8,bs>=5?`b משפיע בשני מסלולים:  ${db1} + ${db2} = ${db}`:'כלל השרשרת: נגזרת מקומית × נגזרת שמגיעה מימין');
 }};
