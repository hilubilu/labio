'use strict';
/* ===== golden lesson scenes: sigmoid hook, clickable network, smart matrix lab ===== */
const hk=(S,key,parent)=>mk('g',{class:'hot','data-k':key},parent||S.gMain);
const setR=(r,x,y,w,h,S)=>{r.setAttribute('x',x);r.setAttribute('y',S.Y(y+h));r.setAttribute('width',w);r.setAttribute('height',h)};

/* GL1: pixels -> weighted sum -> sigmoid */
const DIG=['11111','00010','00100','01000','01000'];
SC.GL1={box:[380,300],dur:3,slow:1.3,
 params:[{id:'s',label:'עוצמת המשקלים',min:.1,max:1,step:.05,val:.6,fmt:v=>nf(v,2)}],
 tfmt:t=>['פיקסלים נדלקים','סכום משוקלל z','סיגמואיד σ(z)'][Math.min(2,Math.floor(t))],
 build(S,st){
  st.cells=[];for(let i=0;i<5;i++)for(let j=0;j<5;j++)st.cells.push(S.rect(18+j*15,246-i*15,15,15,'cell'));
  S.text(55,262,'קלט: פיקסלים','lbl strong');
  st.wire=S.line(96,208,132,208,'wire pos',{style:'stroke-width:4'},S.gBack);
  st.pul=[0,1,2].map(()=>S.circle(0,0,3.6,'pulse'));
  st.nr=S.circle(152,208,20,'node');st.nz=S.text(152,204,'','cv');
  S.text(152,172,'נוירון','lbl strong');
  S.line(200,150,366,150,'axis',{},S.gBack);S.line(283,146,283,232,'axis',{},S.gBack);S.line(200,220,366,220,'st thin dash',{},S.gBack);
  const c=[];for(let i=0;i<=60;i++){const z=-6+i/5;c.push([283+z*13.5,150+70*sgm(z)])}
  S.path(c,'curve',{},S.gBack);
  S.text(366,138,'z','lbl idx',{'text-anchor':'end'});S.text(300,236,'σ(z)','lbl idx');S.text(196,226,'1','lbl idx');S.text(196,142,'0','lbl idx');
  S.text(283,258,'פלט בטווח (0,1)','lbl strong');
  st.dot=S.circle(0,0,6.5,'ball');st.dl=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  let sum=0;DIG.forEach(r=>[...r].forEach(ch=>{sum+=(ch==='1'?.8:-.4)*(ch==='1'?.95:.12)}));
  const z=P.s*sum,a=sgm(z),stage=Math.min(2,Math.floor(t)),f=t-Math.floor(t);
  const lit=stage===0?Math.floor(f*25):25;
  st.cells.forEach((r,k)=>{const i=Math.floor(k/5),j=k%5,on=DIG[4-i][j]==='1',v=on?.95:.12,show=k<lit;r.setAttribute('style',`fill:rgba(40,40,40,${show?v:0});`)});
  st.pul.forEach((p,i)=>{const on=stage===1;p.style.display=on?'':'none';if(on)S.setCircle(p,lerp(96,132,(f+i/3)%1),208)});
  st.nz.setAttribute('style','');S.setText(st.nz,152,204,stage>=1?nf(z*Math.min(1,stage===1?f*1.4:1),1):'');
  const zc=clamp(z,-6,6),show=stage===2;
  const x=283+zc*13.5,yb=150,yt=150+70*a,yy=lerp(yb,yt,ease(show?Math.min(1,f*1.3):0));
  st.dot.style.display=stage>=1?'':'none';S.setCircle(st.dot,x,stage===1?yb:yy);S.setLine(st.dl,x,yb,x,stage===1?yb:yy);
  S.setText(st.t1,12,44,stage>=1?`z = Σ w·a = ${nf(z,2)}   (טווח ללא גבול)`:'כל פיקסל הוא מספר בין 0 ל־1');
  S.setText(st.t2,12,26,stage>=2?`a = σ(z) = ${nf(a,3)}   (תמיד בין 0 ל־1)`:'');
  S.setText(st.t3,12,8,stage>=2?'כל שכבה מדברת באותה שפה: ערכי הפעלה ב־[0,1]':'');
 }};

/* GL4: clickable 2-3-1 network with index notation */
SC.GL4={box:[380,300],dur:5,slow:1.6,
 params:[{id:'x1',label:'x₁',min:-1,max:1,step:.1,val:1,fmt:v=>nf(v,1)},{id:'x2',label:'x₂',min:-1,max:1,step:.1,val:.5,fmt:v=>nf(v,1)}],
 tfmt:t=>['קלט → חבויה','z = W·a + b','a = σ(z)','חבויה → פלט','ŷ'][Math.min(4,Math.floor(t))],
 build(S,st){
  const X=[52,190,328],xy=[[X[0],212],[X[0],128]],hy=[[X[1],250],[X[1],170],[X[1],90]],oy=[X[2],170];Object.assign(st,{xy,hy,oy});
  st.w1=[];hy.forEach((b,i)=>xy.forEach((a,j)=>{const w=NN.W1[i][j],g=hk(S,`w1_${i+1}_${j+1}`,S.gBack);
    S.line(a[0],a[1],b[0],b[1],'wire',{style:'stroke-opacity:0;stroke-width:16'},g);
    S.line(a[0],a[1],b[0],b[1],'wire '+(w<0?'neg':'pos'),{style:`stroke-width:${(.8+Math.abs(w)*2.6).toFixed(1)}`},g)}));
  hy.forEach((a,i)=>{const w=NN.W2[i],g=hk(S,`w2_1_${i+1}`,S.gBack);
    S.line(a[0],a[1],oy[0],oy[1],'wire',{style:'stroke-opacity:0;stroke-width:16'},g);
    S.line(a[0],a[1],oy[0],oy[1],'wire '+(w<0?'neg':'pos'),{style:`stroke-width:${(.8+Math.abs(w)*2.6).toFixed(1)}`},g)});
  st.pul=[];for(let k=0;k<9;k++)st.pul.push(S.circle(0,0,3.2,'pulse'));
  const nodeAt=(key,p,cls)=>{const g=hk(S,key);const c=S.circle(p[0],p[1],19,cls,{},g);const t=S.text(p[0],p[1]-4.5,'','cv',{},g);return{t,set(v){setLabel(t,v)}}};
  st.n0=xy.map((p,j)=>nodeAt(`a0_${j+1}`,p,'node in'));st.n1=hy.map((p,i)=>nodeAt(`a1_${i+1}`,p,'node'));st.n2=nodeAt('a2_1',oy,'node out');
  const bias=(key,p)=>{const g=hk(S,key);S.rect(p[0]-8,p[1]-40,16,16,'cell',{},g);S.text(p[0],p[1]-36,'b','cv',{},g)};
  hy.forEach((p,i)=>bias(`b1_${i+1}`,p));bias('b2_1',oy);
  S.text(X[0],285,'שכבה [0]','lbl strong');S.text(X[1],285,'שכבה [1]','lbl strong');S.text(X[2],285,'שכבה [2]','lbl strong');
  st.p1=S.text(12,26,'','lbl strong',{'text-anchor':'start'});st.p2=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const c=nnCalc(P.x1,P.x2,1),x=[P.x1,P.x2],stage=Math.min(4,Math.floor(t)),f=t-Math.floor(t);
  st.n0.forEach((n,j)=>n.set(nf(x[j],1)));
  st.n1.forEach((n,i)=>n.set(stage<1?'':stage<2?nf(c.z[i],2):nf(c.h[i],2)));
  st.n2.set(stage<3?'':stage<4?nf(c.z2,2):nf(c.yh,2));
  st.pul.forEach(p=>p.style.display='none');let n=0;
  const pulse=(a,b,pp)=>{const e=st.pul[n++];e.style.display='';S.setCircle(e,lerp(a[0],b[0],pp),lerp(a[1],b[1],pp))};
  if(stage===0)st.xy.forEach(a=>st.hy.forEach(b=>pulse(a,b,ease(f))));
  if(stage===3)st.hy.forEach(a=>pulse(a,st.oy,ease(f)));
  S.setText(st.p1,12,26,'לחצו על נוירון, קו או ריבוע b');
  S.setText(st.p2,12,8,['קלט → חבויה','z = W·a + b','a = σ(z)','חבויה → פלט','ŷ = σ(z²)'][stage]);
 }};

/* GL6: smart matrix multiplication lab (dual view) */
SC.GL6={box:[380,330],dur:1,slow:6,tfmt:null,
 params:[{id:'R1',label:'R₁ (שורות של W)',min:1,max:5,step:1,val:3,fmt:v=>String(v)},{id:'C1',label:'C₁ (עמודות של W)',min:1,max:5,step:1,val:2,fmt:v=>String(v)},{id:'R2',label:'R₂ (שורות של a)',min:1,max:5,step:1,val:2,fmt:v=>String(v)},{id:'C2',label:'C₂ (עמודות של a)',min:1,max:5,step:1,val:1,fmt:v=>String(v)}],
 build(S,st){
  st.A=[];st.B=[];st.C=[];
  for(let k=0;k<25;k++){st.A.push(S.rect(0,0,18,18,'cell'));st.B.push(S.rect(0,0,18,18,'cell'));st.C.push(S.rect(0,0,18,18,'cell'))}
  st.ops=['·','='].map(c=>S.text(0,0,c,'lbl strong'));
  st.bd=[0,1,2].map(()=>S.text(0,0,'','lbl idx'));
  st.nl=[];for(let i=0;i<10;i++)st.nl.push(S.circle(0,0,5,'node'));
  st.ln=[];for(let i=0;i<25;i++)st.ln.push(S.line(0,0,0,0,'st thin',{},S.gBack));
  S.text(190,314,'שכבה: n[l−1] ← n[l]','lbl muted');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {R1,C1,R2,C2}=P,ok=C1===R2,cs=18,top=196;
  /* mini layer view: n[l-1]=C1 inputs, n[l]=R1 outputs */
  const col=(x,n,arr,off)=>{for(let i=0;i<5;i++){const e=arr[off+i];e.style.display=i<n?'':'none';if(i<n)S.setCircle(e,x,300-(i-(n-1)/2)*0-i*13+ (n-1)*6.5-12+0)}};
  const pts0=[],pts1=[];
  for(let i=0;i<5;i++){const e=st.nl[i];e.style.display=i<C1?'':'none';const p=[40,276-(i-(C1-1)/2)*13-0+0-(0)];if(i<C1){const y=292-i*13-(5-C1)*6.5;S.setCircle(e,40,y);pts0.push([40,y])}}
  for(let i=0;i<5;i++){const e=st.nl[5+i];e.style.display=i<R1?'':'none';if(i<R1){const y=292-i*13-(5-R1)*6.5;S.setCircle(e,140,y);pts1.push([140,y])}}
  let li=0;pts0.forEach(a=>pts1.forEach(b=>{const l=st.ln[li++];l.style.display='';S.setLine(l,a[0]+5,a[1],b[0]-5,b[1])}));for(;li<25;li++)st.ln[li].style.display='none';
  S.setText(st.t1,12,44,`W: (${R1}, ${C1})   a: (${R2}, ${C2})`);
  /* matrices */
  const xA=22,xB=xA+C1*cs+34,xC=xB+C2*cs+34,N=R1*C2,k=Math.min(N-1,Math.floor(t*N)),ci=Math.floor(k/C2),cj=k%C2;
  const place=(arr,x0,rows,cols,fn)=>arr.forEach((r,q)=>{const i=Math.floor(q/5),j=q%5,on=i<rows&&j<cols;r.style.display=on?'':'none';if(on){setR(r,x0+j*cs,top-i*cs-cs,cs,cs,S);r.setAttribute('class',fn(i,j))}});
  place(st.A,xA,R1,C1,(i,j)=>'cell'+(ok&&i===ci?' sel':''));
  place(st.B,xB,R2,C2,(i,j)=>'cell'+(ok&&j===cj?' sel':''));
  place(st.C,xC,ok?R1:0,C2,(i,j)=>'cell'+(i*C2+j<k?' done':i===ci&&j===cj?' sel':''));
  S.setText(st.ops[0],xB-17,top-R1*cs/2-8,'·');S.setText(st.ops[1],xC-17,top-R1*cs/2-8,ok?'=':'');
  S.setText(st.bd[0],xA+C1*cs/2,top-R1*cs-12+0-(0),`(${R1}, ${C1})`);S.setText(st.bd[1],xB+C2*cs/2,top-R2*cs-12,`(${R2}, ${C2})`);S.setText(st.bd[2],xC+C2*cs/2,top-R1*cs-12,ok?`(${R1}, ${C2})`:'');
  S.setText(st.t2,12,26,ok?`C₁ = R₂ = ${C1}: המכפלה מוגדרת, תוצאה (${R1}, ${C2})`:`C₁ = ${C1} ≠ R₂ = ${R2}: אי אפשר לכפול`);
  S.setText(st.t3,12,8,ok?'z = W·a + b  ו־b (n, 1) מתווסף לכל עמודה (broadcasting)':'המימד הפנימי חייב להתאים');
 }};

/* GL2: Iris example, two measurements -> z -> sigma -> probability */
const IRIS={w1:1.2,w2:2,b:-5.65};
SC.GL2={box:[380,270],dur:3,slow:1.3,
 params:[{id:'x1',label:'אורך עלה כותרת (ס״מ)',min:1,max:7,step:.1,val:4.5,fmt:v=>nf(v,1)},{id:'x2',label:'רוחב עלה כותרת (ס״מ)',min:.1,max:2.5,step:.1,val:1.5,fmt:v=>nf(v,1)}],
 tfmt:t=>['שתי מדידות','סכום משוקלל z','סיגמואיד: הסתברות'][Math.min(2,Math.floor(t))],
 build(S,st){
  S.text(60,250,'מדידות הפרח','lbl strong');
  st.i1=S.circle(46,216,19,'node in');st.i1t=S.text(46,212,'','cv');S.text(46,190,'אורך','lbl idx');
  st.i2=S.circle(46,150,19,'node in');st.i2t=S.text(46,146,'','cv');S.text(46,124,'רוחב','lbl idx');
  st.w1=S.line(65,216,130,186,'wire pos',{},S.gBack);st.w2=S.line(65,150,130,180,'wire pos',{},S.gBack);
  S.text(98,214,'משקל 1.2','lbl idx');S.text(98,152,'משקל 2.0','lbl idx');
  st.pul=[0,1,2,3].map(()=>S.circle(0,0,3.4,'pulse'));
  S.circle(150,183,20,'node');st.nz=S.text(150,179,'','cv');S.text(150,152,'נוירון','lbl strong');
  S.line(205,150,366,150,'axis',{},S.gBack);S.line(285,146,285,236,'axis',{},S.gBack);S.line(205,226,366,226,'st thin dash',{},S.gBack);
  const c=[];for(let i=0;i<=60;i++){const z=-6+i/5;c.push([285+z*13,150+76*sgm(z)])}S.path(c,'curve',{},S.gBack);
  S.text(366,138,'z','lbl idx',{'text-anchor':'end'});S.text(300,242,'σ(z)','lbl idx');S.text(200,232,'1','lbl idx');S.text(200,142,'0','lbl idx');
  st.dot=S.circle(0,0,6.5,'ball');st.dl=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  S.rect(20,56,340,22,'cell');st.bar=S.rect(20,56,1,22,'bar-fill');
  S.text(190,92,'הסתברות לאירוס ורסיקולור','lbl strong');
  st.t1=S.text(190,38,'','lbl strong');st.t2=S.text(190,18,'','lbl muted');
 },
 update(st,t,P,S){
  const z=IRIS.w1*P.x1+IRIS.w2*P.x2+IRIS.b,a=sgm(z),stage=Math.min(2,Math.floor(t)),f=t-Math.floor(t);
  S.setText(st.i1t,46,212,nf(P.x1,1));S.setText(st.i2t,46,146,nf(P.x2,1));
  st.pul.forEach((p,i)=>{const on=stage===1,k=i<2?0:1;p.style.display=on?'':'none';if(on){const q=(f+i/2)%1;k===0?S.setCircle(p,lerp(65,130,q),lerp(216,186,q)):S.setCircle(p,lerp(65,130,q),lerp(150,180,q))}});
  S.setText(st.nz,150,179,stage>=1?nf(z,1):'');
  const zc=clamp(z,-6,6),x=285+zc*13,yb=150,yt=150+76*a,yy=lerp(yb,yt,ease(stage===2?Math.min(1,f*1.3):0));
  st.dot.style.display=stage>=1?'':'none';S.setCircle(st.dot,x,stage===1?yb:yy);S.setLine(st.dl,x,yb,x,stage===1?yb:yy);
  setR(st.bar,20,56,Math.max(1,340*(stage===2?a*Math.min(1,f*1.3):0)),22,S);
  S.setText(st.t1,190,38,stage>=1?`z = ${nf(z,2)}   (יכול להיות כל מספר)`:'שתי מדידות של פרח חדש מהשדה');
  S.setText(st.t2,190,18,stage>=2?`a = σ(z) = ${nf(a,2)}   כלומר ${Math.round(a*100)} אחוז`:'');
 }};

/* PB1: firefighter plane, independence of axes */

const flamePts=(cx,b,w,h)=>[[cx-w,b],[cx-w*.92,b+h*.3],[cx-w*.55,b+h*.52],[cx-w*.35,b+h*.8],[cx,b+h],[cx+w*.22,b+h*.66],[cx+w*.6,b+h*.5],[cx+w*.95,b+h*.28],[cx+w,b]];
const PLANE={body:[[-26,4],[-20,7],[12,7],[25,2],[14,-4],[-26,-2]],tail:[[-26,4],[-32,15],[-22,15],[-16,7]],wing:[[-6,1],[-15,-9],[-3,-9],[8,1]],tank:[[-9,-3],[7,-3],[5,-7],[-7,-7]],win:[[8,6],[15,5],[18,2],[8,2]]};
const placeP=(S,e,pts,ox,oy)=>S.setPoly(e,pts.map(([x,y])=>[ox+x,oy+y]));
const HELI={cab:[[-12,-4],[-15,2],[-9,8],[7,8],[13,3],[12,-3],[7,-5]],boom:[[-12,2],[-33,6],[-33,3],[-12,-1]],win:[[2,7],[9,6],[11,2],[2,2]],skid:[[-12,-8],[10,-8],[10,-9.5],[-12,-9.5]]};
const PB={Xf:1100,g:9.8};
SC.PB1={box:[380,250],dur:1,slow:7,
 params:[{id:'v',label:'מהירות המטוס (מ״ש)',min:50,max:120,step:5,val:80,fmt:v=>nf(v,0)},{id:'H',label:'גובה (מ׳)',min:100,max:500,step:20,val:300,fmt:v=>nf(v,0)},{id:'d',label:'מרחק שחרור לפני האש (מ׳)',min:100,max:1000,step:10,val:400,fmt:v=>nf(v,0)}],
 tfmt:t=>t<.35?'המטוס מתקרב':'המים נופלים',
 layers:[{id:'vel',label:'מהירויות',on:true}],
 build(S,st){
  S.ground(30,10,370);
  const fx=20+PB.Xf*.24;
  st.fire=mk('g',{class:'flame'},S.gBack);
  S.poly(flamePts(fx,30,15,44),'st',{style:'fill:#DC2626;stroke:#b91c1c;stroke-linejoin:round'},st.fire);
  S.poly(flamePts(fx+1,30,10,32),'st',{style:'fill:#f59e0b;stroke:none'},st.fire);
  S.poly(flamePts(fx+1,30,5,18),'st',{style:'fill:#fde047;stroke:none'},st.fire);
  S.poly(flamePts(fx-17,30,6,18),'st',{style:'fill:#f97316;stroke:none'},st.fire);S.poly(flamePts(fx+18,30,6,15),'st',{style:'fill:#f97316;stroke:none'},st.fire);
  S.text(fx,14,'האש','lbl strong');
  st.trail=S.path([[0,0]],'trail');
  st.pw=S.poly([[0,0]],'st',{style:'fill:#94a3b8;stroke:#64748b'});st.pt=S.poly([[0,0]],'st',{style:'fill:#DC2626;stroke:#b91c1c'});
  st.pb=S.poly([[0,0]],'st',{style:'fill:#f8fafc;stroke:#64748b;stroke-width:1.4;stroke-linejoin:round'});st.pk=S.poly([[0,0]],'st',{style:'fill:#2563EB;stroke:none'});st.pn=S.poly([[0,0]],'st',{style:'fill:#bfdbfe;stroke:#64748b'});
  st.sp=[0,1,2,3,4].map(i=>S.circle(0,0,3,'st',{style:'fill:#38bdf8;stroke:none'}));
  st.w=S.circle(0,0,5.5,'st',{style:'fill:#0ea5e9;stroke:#0369a1;stroke-width:1.2'});st.lk=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.vx=S.arrow('vx','v_x',{});st.vy=S.arrow('vy','v_y',{lx:10});
  st.t1=S.text(190,236,'','lbl strong');st.t2=S.text(190,218,'','lbl muted');
 },
 update(st,t,P,S){
  const T=Math.sqrt(2*P.H/PB.g),R=P.v*T,xr=PB.Xf-P.d,sc=.24,y0=30,ys=.36,px=x=>20+x*sc,py=h=>y0+h*ys;
  const f=t<.35?t/.35:(t-.35)/.65,fall=t>=.35;
  const tau=fall?f*T:0,xs=fall?xr+P.v*tau:xr*f,h=fall?P.H-.5*PB.g*tau*tau:P.H,hh=Math.max(0,h);
  const planeX=fall?xr+P.v*tau:xs;
  const ox=px(planeX),oy=py(P.H);placeP(S,st.pw,PLANE.wing,ox,oy);placeP(S,st.pt,PLANE.tail,ox,oy);placeP(S,st.pb,PLANE.body,ox,oy);placeP(S,st.pn,PLANE.win,ox,oy);placeP(S,st.pk,PLANE.tank,ox,oy);
  st.w.style.display=fall?'':'none';if(fall)S.setCircle(st.w,px(xs),py(hh));
  st.sp.forEach((c,i)=>{const q=Math.max(0,tau-(i+1)*T*.045),on=fall&&q>0&&f<.999;c.style.display=on?'':'none';if(on){S.setCircle(c,px(xr+P.v*q),py(Math.max(0,P.H-.5*PB.g*q*q)));c.setAttribute('r',String(4.2-i*.7));c.style.opacity=String(.75-i*.13)}});
  S.setLine(st.lk,px(planeX),py(P.H)-8,px(xs),py(hh));st.lk.style.display=fall?'':'none';
  const pts=[];for(let i=0;i<=30;i++){const q=i/30*T;pts.push([px(xr+P.v*q),py(P.H-.5*PB.g*q*q)])}st.trail.setAttribute('points',S.pts(pts));
  const showV=P.layers.vel&&fall&&f<1;
  st.vx.set(px(xs),py(hh),px(xs)+P.v*.35,py(hh)).show(showV);st.vy.set(px(xs),py(hh),px(xs),py(hh)-PB.g*tau*.35).show(showV&&tau>.3);
  const hit=Math.abs(P.d-R)<=30,done=fall&&f>=.99;st.fire.style.opacity=done&&hit?.18:1;
  S.setText(st.t1,190,236,`זמן הנפילה ${nf(T,1)} שניות, טווח אופקי ${nf(R,0)} מטר`);
  S.setText(st.t2,190,218,done?(hit?'פגיעה: המים נחתו על האש':(P.d>R?'פספוס: שחרור מוקדם מדי, המים נחתו לפני האש':'פספוס: שחרור מאוחר מדי, המים נחתו אחרי האש')):'');
 }};

/* BH1: package dropped from a helicopter (vx, vy, H), g = 10 */
SC.BH1={box:[380,250],dur:1,slow:7,
 params:[{id:'vx',label:'מהירות אופקית (מ״ש)',min:0,max:40,step:5,val:20,fmt:v=>nf(v,0)},{id:'vy',label:'מהירות אנכית, מעלה חיובי (מ״ש)',min:-10,max:10,step:5,val:0,fmt:v=>nf(v,0)},{id:'H',label:'גובה השחרור (מ׳)',min:50,max:300,step:5,val:100,fmt:v=>nf(v,0)}],
 layers:[{id:'vel',label:'מהירויות',on:true}],
 build(S,st){
  S.ground(30,10,370);
  st.trail=S.path([[0,0]],'trail');
  st.hb=S.poly([[0,0]],'st',{style:'fill:#f8fafc;stroke:#64748b;stroke-width:1.4;stroke-linejoin:round'});st.hm=S.poly([[0,0]],'st',{style:'fill:#94a3b8;stroke:#64748b'});st.hw=S.poly([[0,0]],'st',{style:'fill:#bfdbfe;stroke:#64748b'});st.hs=S.poly([[0,0]],'st',{style:'fill:#64748b;stroke:none'});st.rotor=S.line(0,0,0,0,'st',{style:'stroke:#475569;stroke-width:2.2'});st.mast=S.line(0,0,0,0,'st',{style:'stroke:#475569;stroke-width:2'});st.p=S.circle(0,0,5,'ball');st.lk=S.line(0,0,0,0,'st thin dash',{},S.gBack);
  st.vx=S.arrow('vx','v_x',{});st.vy=S.arrow('vy','v_y',{lx:10});
  st.t1=S.text(190,236,'','lbl strong');st.t2=S.text(190,218,'','lbl muted');
 },
 update(st,t,P,S){
  const g=10,sx=.8,sy=.6,x0=20,px=x=>x0+x*sx,py=h=>30+h*sy;
  const T=(P.vy+Math.sqrt(P.vy*P.vy+2*g*P.H))/g,R=P.vx*T,tau=t*T;
  const X=P.vx*tau,Y=Math.max(0,P.H+P.vy*tau-.5*g*tau*tau),HX=P.vx*tau,HY=P.H+P.vy*tau;
  const hx=px(HX),hy=py(HY);
  placeP(S,st.hm,HELI.boom,hx,hy);placeP(S,st.hb,HELI.cab,hx,hy);placeP(S,st.hw,HELI.win,hx,hy);placeP(S,st.hs,HELI.skid,hx,hy);S.setLine(st.mast,hx,hy+8,hx,hy+12);S.setLine(st.rotor,hx-26,hy+12.5,hx+26,hy+12.5);
  S.setCircle(st.p,px(X),py(Y));S.setLine(st.lk,hx,hy-9,px(X),py(Y));
  const pts=[];for(let i=0;i<=30;i++){const q=i/30*T;pts.push([px(P.vx*q),py(Math.max(0,P.H+P.vy*q-.5*g*q*q))])}st.trail.setAttribute('points',S.pts(pts));
  const vyN=P.vy-g*tau,show=P.layers.vel&&t<.98;
  st.vx.set(px(X),py(Y),px(X)+P.vx*.9,py(Y)).show(show&&P.vx>0);st.vy.set(px(X),py(Y),px(X),py(Y)+vyN*.6).show(show&&Math.abs(vyN)>2);
  S.setText(st.t1,190,236,`זמן הנפילה ${nf(T,2)} שניות, טווח אופקי ${nf(R,0)} מטר`);
  S.setText(st.t2,190,218,`מהירות הפגיעה ${nf(Math.hypot(P.vx,P.vy-g*T),1)} מ״ש`);
 }};
