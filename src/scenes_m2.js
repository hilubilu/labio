'use strict';
/* ===== Bagrut 571 scenes: graph factory + sequences, probability, circle/triangle, induction ===== */
const C5={f:'#2563EB',fp:'#D97706',fpp:'#7C3AED',ok:'#059669',bad:'#DC2626'};
function graphScene(d){
  const W=380,H=d.box[1],L=26,R=W-14,B=64,T=H-14;
  return {box:d.box,dur:1,slow:1,tfmt:null,modes:d.modes,params:d.params,layers:d.layers,
  drag:d.dragId?{id:d.dragId,axis:d.dragAxis||'x',fromPt:(sx,sy)=>d.dragAxis==='y'?d.yr[0]+(sy-B)/(T-B)*(d.yr[1]-d.yr[0]):d.xr[0]+(sx-L)/(R-L)*(d.xr[1]-d.xr[0])}:null,
  build(S,st){
   const x0=d.xr[0],x1=d.xr[1],y0=d.yr[0],y1=d.yr[1];
   st.mx=x=>L+(x-x0)/(x1-x0)*(R-L);st.my=y=>B+(y-y0)/(y1-y0)*(T-B);
   S.line(L,clamp(st.my(0),B,T),R,clamp(st.my(0),B,T),'axis',{},S.gBack);S.line(clamp(st.mx(0),L,R),B,clamp(st.mx(0),L,R),T,'axis',{},S.gBack);
   st.area=S.poly([[0,0]],'st',{style:'fill:rgba(5,150,105,.28);stroke:none'},S.gBack);
   st.cv=[];for(let i=0;i<12;i++)st.cv.push(S.path([[0,0]],'st',{style:'stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round'}));
   st.vl=[0,1,2,3].map(()=>S.line(0,0,0,0,'st thin dash',{},S.gBack));st.hl=[0,1,2,3].map(()=>S.line(0,0,0,0,'st thin dash',{},S.gBack));
   st.pt=[];for(let i=0;i<8;i++)st.pt.push(S.circle(0,0,4.6,'obj'));
   st.pl=[0,1,2,3].map(()=>S.text(0,0,'','lbl idx'));
   st.t1=S.text(190,44,'','lbl strong');st.t2=S.text(190,26,'','lbl muted');st.t3=S.text(190,8,'','lbl muted');
  },
  update(st,t,P,S){
   const y0=d.yr[0],y1=d.yr[1],cs=d.curves(P),mk=d.marks(P)||{};let ci=0;
   cs.forEach(c=>{const on=c.layer?P.layers[c.layer]!==false:true;
    (c.ranges||[d.xr]).forEach(r=>{const e=st.cv[ci++];if(!e)return;if(!on){e.style.display='none';return}e.style.display='';
     const pts=[],N=160;for(let i=0;i<=N;i++){const x=r[0]+(r[1]-r[0])*i/N;const y=c.f(x);if(y>=y0-.05&&y<=y1+.05)pts.push([st.mx(x),st.my(y)])}if(pts.length<2){e.style.display='none';return}
     e.setAttribute('points',S.pts(pts));e.style.stroke=c.color;e.style.strokeDasharray=c.dash||'';})});
   for(;ci<st.cv.length;ci++)st.cv[ci].style.display='none';
   const bt=mk.between;if(bt){const pts=[],N=60;for(let i=0;i<=N;i++){const x=bt.a+(bt.b-bt.a)*i/N;pts.push([st.mx(x),st.my(clamp(bt.f(x),y0-.6,y1+.6))])}for(let i=N;i>=0;i--){const x=bt.a+(bt.b-bt.a)*i/N;pts.push([st.mx(x),st.my(clamp(bt.g(x),y0-.6,y1+.6))])}S.setPoly(st.area,pts);st.area.style.display=''}
   const a=mk.area;if(bt){}else if(a){const pts=[[st.mx(a.a),st.my(0)]],N=60;for(let i=0;i<=N;i++){const x=a.a+(a.b-a.a)*i/N;pts.push([st.mx(x),st.my(clamp(a.f(x),y0-.6,y1+.6))])}pts.push([st.mx(a.b),st.my(0)]);S.setPoly(st.area,pts);st.area.style.display=''}else st.area.style.display='none';
   st.vl.forEach((e,i)=>{const v=(mk.v||[])[i];e.style.display=v?'':'none';if(v){S.setLine(e,st.mx(v.x),B,st.mx(v.x),T);e.style.stroke=v.col||C5.bad}});
   st.hl.forEach((e,i)=>{const v=(mk.h||[])[i];e.style.display=v?'':'none';if(v){S.setLine(e,L,st.my(v.y),R,st.my(v.y));e.style.stroke=v.col||C5.bad}});
   st.pt.forEach((e,i)=>{const v=(mk.p||[])[i];e.style.display=v?'':'none';if(v){S.setCircle(e,st.mx(v.x),st.my(v.y));e.style.fill=v.hole?'var(--surface)':(v.col||C5.f);e.style.stroke=v.col||C5.f;e.style.strokeWidth=2}});
   st.pl.forEach((e,i)=>{const v=(mk.l||[])[i];e.style.display=v?'':'none';if(v)S.setMv(e,st.mx(v.x),st.my(v.y),v.t)});
   const ln=mk.lines||[];S.setText(st.t1,190,44,ln[0]||'');S.setText(st.t2,190,26,ln[1]||'');S.setText(st.t3,190,8,ln[2]||'');
  }};
}
const fx=v=>nf(v,2);
/* 1.2 calculus chain: f, f', f'', accumulator h */
SC.GC=graphScene({dragId:'x0',dragAxis:'x',box:[380,300],xr:[-2.4,2.4],yr:[-5,8],
 params:[{id:'x0',label:'נקודה x',min:-2,max:2,step:.1,val:1,fmt:v=>nf(v,1)}],
 layers:[{id:'f',label:'f',on:true},{id:'fp',label:'f′',on:true},{id:'fpp',label:'f″',on:true},{id:'h',label:'צובר שטח h',on:false}],
 curves:P=>[{id:'f',f:x=>x**3-3*x,color:C5.f,layer:'f'},{id:'fp',f:x=>3*x*x-3,color:C5.fp,layer:'fp'},{id:'fpp',f:x=>6*x,color:C5.fpp,layer:'fpp'},{id:'h',f:x=>x**4/4-1.5*x*x+2,color:C5.ok,layer:'h'}],
 marks:P=>{const x=Math.round(P.x0*10)/10,f=x**3-3*x,fp=3*x*x-3,fpp=6*x,h=x**4/4-1.5*x*x+2,p=[];
  if(P.layers.f)p.push({x,y:f,col:C5.f});if(P.layers.fp)p.push({x,y:fp,col:C5.fp});if(P.layers.fpp)p.push({x,y:fpp,col:C5.fpp});if(P.layers.h)p.push({x,y:h,col:C5.ok});
  const hint=Math.abs(fp)<1e-9?'f′ = 0: נקודת קיצון של f':Math.abs(fpp)<1e-9?'f″ = 0: נקודת פיתול של f':fp>0?'f′ חיובית: f עולה':'f′ שלילית: f יורדת';
  return{v:[{x,col:'#94a3b8'}],p,lines:[`f = ${fx(f)}    f′ = ${fx(fp)}    f″ = ${fx(fpp)}`,hint,P.layers.h?`h(x) = ${fx(h)}  (צובר שטח מ־2−)`:'']}}});
/* 6.1 asymptotes */
SC.GA=graphScene({dragId:'x0',dragAxis:'x',box:[380,300],xr:[-6,6],yr:[-5,5],
 modes:[{id:'rad',label:'שורש: √(4x²+1)/x'},{id:'hole',label:'חור ואסימפטוטה'}],
 params:[{id:'x0',label:'נקודה x',min:-6,max:6,step:.5,val:3,fmt:v=>nf(v,1)}],
 curves:P=>P.mode==='hole'?[{id:'g',f:x=>(x-1)/(x+2),ranges:[[-6,-2.06],[-1.94,6]],color:C5.f}]:[{id:'f',f:x=>Math.sqrt(4*x*x+1)/x,ranges:[[-6,-.06],[.06,6]],color:C5.f}],
 marks:P=>{const x=P.x0;
  if(P.mode==='hole'){const g=x===-2?null:(x-1)/(x+2);return{v:[{x:-2}],h:[{y:1}],p:[{x:-1,y:-2,hole:1,col:C5.bad}].concat(g==null?[]:[{x,y:g,col:C5.f}]),l:[{x:-1,y:-2.9,t:'חור'}],
   lines:[g==null?'x = −2: לא מוגדרת (אסימפטוטה אנכית)':`g(${nf(x,1)}) = ${fx(g)}`,'x = −1: מונה ומכנה מתאפסים, ולכן חור ולא אסימפטוטה','x → ∞: גבול 1']}}
  const f=x===0?null:Math.sqrt(4*x*x+1)/x;
  return{h:[{y:2},{y:-2}],p:f==null?[]:[{x,y:f,col:C5.f}],lines:[f==null?'x = 0: לא מוגדרת':`f(${nf(x,1)}) = ${fx(f)}`,x>0?'x חיובי גדול: f מתקרבת ל־2':'x שלילי גדול: f מתקרבת ל־2−','הסיבה: √x² = |x|, ולכן הסימן של x מכריע']}}});
/* 7.1 trig k-scanner */
SC.GT=graphScene({dragId:'k',dragAxis:'y',box:[380,300],xr:[0,6.4],yr:[-2,2],
 modes:[{id:'free',label:'k חופשי'},{id:'top',label:'k = √2'},{id:'bot',label:'k = −√2'}],
 params:[{id:'k',label:'גובה הישר k',min:-1.6,max:1.6,step:.05,val:.5,fmt:v=>nf(v,2)},{id:'m',label:'כיווץ m ב־f(mx)',min:1,max:3,step:1,val:1,fmt:v=>nf(v,0)}],
 curves:P=>[{id:'f',f:x=>Math.cos(P.m*x)+Math.sin(P.m*x),ranges:[[0,2*Math.PI]],color:C5.f}],
 marks:P=>{const m=P.m,r2=Math.SQRT2,k=P.mode==='top'?r2:P.mode==='bot'?-r2:Math.round(P.k*100)/100,f=x=>Math.cos(m*x)+Math.sin(m*x),p=[];let c=0;
  if(P.mode==='free'){const N=1600,e=2*Math.PI;let prev=f(0)-k;if(prev===0){c++;p.push({x:0,y:k,col:C5.ok})}
   for(let i=1;i<=N;i++){const x=e*i/N,v=f(x)-k;if(v===0){c++;p.push({x,y:k,col:C5.ok})}else if(prev*v<0){const xx=e*(i-1)/N+(e/N)*prev/(prev-v);c++;p.push({x:xx,y:k,col:C5.ok})}prev=v}}
  else{for(let j=0;j<m;j++){const x=P.mode==='top'?(Math.PI/4+2*Math.PI*j)/m:(5*Math.PI/4+2*Math.PI*j)/m;if(x<=2*Math.PI+1e-9){c++;p.push({x,y:k,col:C5.ok})}}}
  return{h:[{y:k,col:C5.ok},{y:r2,col:'#94a3b8'},{y:-r2,col:'#94a3b8'}],p:p.slice(0,8),lines:[`k = ${fx(k)}    מספר הפתרונות בקטע: ${c}`,`f(mx) = cos(mx) + sin(mx),  m = ${m}`,'הקווים האפורים הם ערכי הקיצון ±√2']}}});
/* 8.1 optimization */
SC.GO=graphScene({dragId:'t',dragAxis:'x',box:[380,300],xr:[0,1],yr:[0,.28],
 params:[{id:'t',label:'משתנה ההחלטה t',min:.05,max:.95,step:.05,val:.5,fmt:v=>nf(v,2)}],
 curves:P=>[{id:'AB',f:t=>t-t*t,color:C5.f},{id:'S',f:t=>.5*(t*t-t**3),color:C5.ok}],
 marks:P=>{const t=P.t;return{v:[{x:t,col:'#94a3b8'},{x:.5,col:C5.f},{x:2/3,col:C5.ok}],p:[{x:t,y:t-t*t,col:C5.f},{x:t,y:.5*(t*t-t**3),col:C5.ok}],lines:[`t = ${fx(t)}    AB = ${fx(t-t*t)}    S = ${nf(.5*(t*t-t**3),3)}`,'האורך AB מקסימלי ב־t = 0.5','השטח S מקסימלי ב־t = 2/3, במקום אחר']}}});
/* wire archetype is its own scene to keep axes right */
SC.GW=graphScene({dragId:'x',dragAxis:'x',box:[380,300],xr:[0,4],yr:[0,13],
 params:[{id:'x',label:'צלע המשולש x',min:.05,max:3.95,step:.05,val:2,fmt:v=>nf(v,2)}],
 curves:P=>[{id:'S',f:x=>Math.sqrt(3)/4*x*x+(12-3*x)**2/(4*Math.PI),ranges:[[0,4]],color:C5.ok}],
 marks:P=>{const S=x=>Math.sqrt(3)/4*x*x+(12-3*x)**2/(4*Math.PI),x=P.x,xs=36/(Math.sqrt(3)*Math.PI+9);
  return{v:[{x:0},{x:4},{x,col:'#94a3b8'}],p:[{x:0,y:S(0),hole:1,col:C5.bad},{x,y:S(x),col:C5.ok},{x:xs,y:S(xs),col:C5.fpp}],l:[{x:.45,y:S(0)-1,t:'קצה'},{x:xs,y:S(xs)-1.3,t:'מינימום'}],
   lines:[`x = ${fx(x)}    סכום השטחים S = ${fx(S(x))}`,`הנקודה הקריטית x ≈ ${fx(xs)} היא מינימום (S = ${fx(S(xs))})`,'המקסימום בקצה התחום x → 0: כל החוט הופך למעגל']}}});
/* 6.2 integral by recognising the inner derivative: f = x/(x^2-2)^2 on [0,b] */
SC.GI=graphScene({dragId:'b',dragAxis:'x',box:[380,300],xr:[-1.3,1.3],yr:[-1,2],
 params:[{id:'b',label:'גבול עליון b',min:.1,max:1.2,step:.1,val:1,fmt:v=>nf(v,1)}],
 curves:P=>[{id:'f',f:x=>x/((x*x-2)**2),color:C5.f},{id:'F',f:x=>-1/(2*(x*x-2))-.25,color:C5.ok}],
 marks:P=>{const b=P.b,F=x=>-1/(2*(x*x-2))-.25;return{area:{f:x=>x/((x*x-2)**2),a:0,b,col:C5.ok},v:[{x:b,col:'#94a3b8'}],p:[{x:b,y:F(b),col:C5.ok}],
   lines:[`∫ מ־0 עד ${nf(b,1)} = ${nf(F(b),3)}`,'F(x) = −1 / (2(x²−2)) − 0.25, כלומר F(0) = 0','b = 1 נותן בדיוק 1/4']}}});

/* SQ1: arithmetic sequence, 2n+1 terms */
SC.SQ1={box:[380,260],dur:1,slow:1,
 modes:[{id:'all',label:'כל האיברים'},{id:'odd',label:'מקומות אי־זוגיים'},{id:'even',label:'מקומות זוגיים'},{id:'mid',label:'האיבר האמצעי'}],
 params:[{id:'n',label:'n (יש 2n+1 איברים)',min:1,max:5,step:1,val:3,fmt:v=>nf(v,0)},{id:'a1',label:'האיבר הראשון a₁',min:-5,max:5,step:1,val:1,fmt:v=>nf(v,0)},{id:'d',label:'ההפרש d',min:-2,max:3,step:1,val:2,fmt:v=>nf(v,0)}],
 build(S,st){S.line(14,140,366,140,'axis',{},S.gBack);st.bar=[];st.tx=[];for(let k=0;k<11;k++){st.bar.push(S.rect(0,0,1,1,'cell'));st.tx.push(S.text(0,0,'','lbl idx'))}
  st.t1=S.text(190,44,'','lbl strong');st.t2=S.text(190,26,'','lbl muted');st.t3=S.text(190,8,'','lbl muted')},
 update(st,t,P,S){
  const N=2*P.n+1,sc=2.6,w=Math.min(26,300/N-4),x0=190-(N*(w+4)-4)/2,a=k=>P.a1+(k-1)*P.d;let so=0,se=0,sa=0;
  for(let k=1;k<=N;k++){sa+=a(k);k%2?so+=a(k):se+=a(k)}
  for(let i=0;i<11;i++){const k=i+1,on=k<=N;st.bar[i].style.display=on?'':'none';st.tx[i].style.display=on?'':'none';if(!on)continue;
   const v=a(k),h=Math.max(Math.abs(v)*sc,1.5),x=x0+i*(w+4);setR(st.bar[i],x,v>=0?140:140-h,w,h,S);
   const act=P.mode==='all'||(P.mode==='odd'&&k%2===1)||(P.mode==='even'&&k%2===0)||(P.mode==='mid'&&k===P.n+1);
   st.bar[i].style.opacity=act?1:.18;st.bar[i].style.fill=k===P.n+1?C5.ok:(k%2?C5.f:C5.fp);st.tx[i].style.opacity=act?1:.25;
   S.setText(st.tx[i],x+w/2,v>=0?140+h+7:140-h-8,String(v))}
  S.setText(st.t1,190,44,P.mode==='odd'?`סכום המקומות האי־זוגיים = ${so}`:P.mode==='even'?`סכום המקומות הזוגיים = ${se}`:P.mode==='mid'?`האיבר האמצעי a${P.n+1} = ${a(P.n+1)}`:`סכום כל ${N} האיברים = ${sa}`);
  S.setText(st.t2,190,26,`אי־זוגיים פחות זוגיים = ${so-se}`);S.setText(st.t3,190,8,so-se===a(P.n+1)?`זה שווה לאיבר האמצעי ${a(P.n+1)}`:'');
 }};
/* SQ2: geometric sequence and partial sums */
SC.SQ2={box:[380,260],dur:1,slow:1,
 params:[{id:'a1',label:'האיבר הראשון a₁',min:1,max:4,step:1,val:4,fmt:v=>nf(v,0)},{id:'q',label:'המנה q',min:-1.2,max:1.2,step:.1,val:.5,fmt:v=>nf(v,1)}],
 layers:[{id:'S',label:'סכומים חלקיים',on:true}],
 build(S,st){S.line(14,140,366,140,'axis',{},S.gBack);st.bar=[];st.dot=[];for(let k=0;k<10;k++){st.bar.push(S.rect(0,0,1,1,'cell'));st.dot.push(S.circle(0,0,3.6,'obj'))}
  st.lim=S.line(0,0,0,0,'st thin dash',{},S.gBack);st.t1=S.text(190,44,'','lbl strong');st.t2=S.text(190,26,'','lbl muted');st.t3=S.text(190,8,'','lbl muted')},
 update(st,t,P,S){
  const q=Math.round(P.q*10)/10,a=k=>P.a1*q**(k-1),w=24,x0=190-(10*(w+4)-4)/2,conv=Math.abs(q)<1&&q!==0||q===0&&false,lim=Math.abs(q)<1?P.a1/(1-q):null;
  let sum=0,mx=1;const Ss=[];for(let k=1;k<=10;k++){sum+=a(k);Ss.push(sum);mx=Math.max(mx,Math.abs(a(k)),Math.abs(sum))}if(lim!=null)mx=Math.max(mx,Math.abs(lim));
  const sc=Math.min(4,95/mx);
  for(let i=0;i<10;i++){const v=a(i+1),h=Math.max(Math.abs(v)*sc,1.5),x=x0+i*(w+4);setR(st.bar[i],x,v>=0?140:140-h,w,h,S);st.bar[i].style.fill=v>=0?C5.f:C5.fp;
   st.dot[i].style.display=P.layers.S?'':'none';S.setCircle(st.dot[i],x+w/2,140+Ss[i]*sc);st.dot[i].style.fill=C5.ok;st.dot[i].style.stroke=C5.ok}
  if(lim!=null){S.setLine(st.lim,14,140+lim*sc,366,140+lim*sc);st.lim.style.display='';st.lim.style.stroke=C5.ok}else st.lim.style.display='none';
  S.setText(st.t1,190,44,lim!=null?`הסכום האינסופי = a₁/(1−q) = ${nf(lim,2)}`:'|q| ≥ 1: הסכום האינסופי לא קיים');
  S.setText(st.t2,190,26,q<0?'q שלילי: הסימנים מתחלפים, והסדרה לא עולה ולא יורדת':q>1?'q > 1: הסדרה עולה ומתבדרת':q===1?'q = 1: סדרה קבועה':q>0?'0 < q < 1: הסדרה יורדת לאפס':'q = 0');
  S.setText(st.t3,190,8,`S₁₀ = ${nf(Ss[9],2)}`);
 }};
/* PR1: unit-square mosaic, conditional probability */
SC.PR1={box:[380,270],dur:1,slow:1,
 modes:[{id:'joint',label:'כל המרחב'},{id:'condB',label:'ידוע ש־B'}],
 params:[{id:'pA',label:'P(A)',min:.1,max:.9,step:.05,val:.5,fmt:v=>nf(v,2)},{id:'pB',label:'P(B)',min:.1,max:.9,step:.05,val:.4,fmt:v=>nf(v,2)},{id:'x',label:'P(A∩B)',min:0,max:.9,step:.01,val:.3,fmt:v=>nf(v,2)}],
 build(S,st){st.c=[0,1,2,3].map(()=>S.rect(0,0,1,1,'cell'));st.l=[0,1,2,3].map(()=>S.text(0,0,'','lbl strong'));
  st.h1=S.text(190,254,'','lbl idx');st.t1=S.text(190,42,'','lbl strong');st.t2=S.text(190,24,'','lbl muted');st.t3=S.text(190,6,'','lbl muted')},
 update(st,t,P,S){
  const pA=P.pA,pB=P.pB,x=Math.round(P.x*100)/100,c=[x,pA-x,pB-x,1-pA-pB+x],bad=c.some(v=>v<-1e-9),X0=60,Wd=260,Y0=64,Ht=170;
  const cond=P.mode==='condB',wB=cond?Wd:pB*Wd,wN=cond?0:(1-pB)*Wd;
  const cols=cond?[[x/pB,(pB-x)/pB]]:[[x/pB,(pB-x)/pB],[(pA-x)/(1-pB),(1-pA-pB+x)/(1-pB)]];
  const cells=[[X0,wB,cols[0][0],0,C5.ok,'A∩B',c[0]],[X0,wB,cols[0][1],1,C5.fpp,'¬A∩B',c[2]]];
  if(!cond){cells.push([X0+wB,wN,cols[1][0],0,C5.f,'A∩¬B',c[1]],[X0+wB,wN,cols[1][1],1,'#94a3b8','¬A∩¬B',c[3]])}
  st.c.forEach((r,i)=>{const e=cells[i];r.style.display=e?'':'none';st.l[i].style.display=e?'':'none';if(!e)return;
   const hh=Math.max(0,e[2])*Ht,y=e[3]===0?Y0+(Math.max(0,cols[i%2===0||cond?0:1][1])*Ht):Y0;
   const colIdx=(i<2)?0:1,top=Math.max(0,cols[colIdx][0])*Ht,bot=Math.max(0,cols[colIdx][1])*Ht,h2=e[3]===0?top:bot,y2=e[3]===0?Y0+bot:Y0;
   setR(r,e[0],y2,Math.max(e[1],0),h2,S);r.style.fill=e[4];r.style.opacity=bad?.4:.85;r.style.stroke='var(--surface)';
   const big=h2>16&&e[1]>44;st.l[i].style.display=big?'':'none';if(big)S.setText(st.l[i],e[0]+e[1]/2,y2+h2/2-4,cond?nf(Math.max(0,e[2]),2):nf(Math.max(0,e[6]),2))});
  S.setText(st.h1,190,250,cond?'בתוך B בלבד: המרחב הוגדל ל־100 אחוז':'B משמאל, לא B מימין. A בצבע ירוק וכחול');
  S.setText(st.t1,190,42,bad?'ערך שלילי: הנתונים לא חוקיים':`P(A|B) = P(A∩B)/P(B) = ${nf(x/pB,2)}`);
  S.setText(st.t2,190,24,`P(A)·P(B) = ${nf(pA*pB,2)}   P(A∩B) = ${nf(x,2)}`);
  S.setText(st.t3,190,6,Math.abs(x-pA*pB)<.0051?'A ו־B בלתי תלויים':'A ו־B תלויים');
 }};
/* PR2: binomial distribution and conditional Bernoulli */
SC.PR2={box:[380,260],dur:1,slow:1,
 params:[{id:'n',label:'מספר ניסויים n',min:2,max:8,step:1,val:5,fmt:v=>nf(v,0)},{id:'p',label:'הסתברות להצלחה p',min:.1,max:.9,step:.1,val:.8,fmt:v=>nf(v,1)},{id:'k',label:'לפחות k הצלחות',min:1,max:8,step:1,val:4,fmt:v=>nf(v,0)}],
 build(S,st){S.line(14,100,366,100,'axis',{},S.gBack);st.bar=[];st.tx=[];st.kx=[];for(let i=0;i<9;i++){st.bar.push(S.rect(0,0,1,1,'cell'));st.tx.push(S.text(0,0,'','lbl idx'));st.kx.push(S.text(0,0,'','lbl strong'))}
  st.t1=S.text(190,70,'','lbl strong');st.t2=S.text(190,50,'','lbl muted');st.t3=S.text(190,30,'','lbl muted');st.t4=S.text(190,10,'','lbl muted')},
 update(st,t,P,S){
  const n=P.n,p=P.p,k=Math.min(P.k,n),C=(a,b)=>{let r=1;for(let i=1;i<=b;i++)r=r*(a-b+i)/i;return r},pr=j=>C(n,j)*p**j*(1-p)**(n-j);
  const ps=[...Array(n+1).keys()].map(pr),mx=Math.max(...ps),sc=110/mx,w=Math.min(30,330/(n+1)-4),x0=190-((n+1)*(w+4)-4)/2;
  let pk=0;for(let j=k;j<=n;j++)pk+=ps[j];const p1=1-(1-p)**n;
  for(let i=0;i<9;i++){const on=i<=n;st.bar[i].style.display=on?'':'none';st.tx[i].style.display=on?'':'none';st.kx[i].style.display=on?'':'none';if(!on)continue;
   const h=Math.max(ps[i]*sc,1.5),x=x0+i*(w+4);setR(st.bar[i],x,100,w,h,S);st.bar[i].style.fill=i>=k?C5.ok:(i===0?'#94a3b8':C5.f);
   S.setText(st.tx[i],x+w/2,100+h+7,nf(ps[i],2));S.setText(st.kx[i],x+w/2,90,String(i))}
  S.setText(st.t1,190,70,`P(X ≥ ${k}) = ${nf(pk,3)}`);S.setText(st.t2,190,50,`P(X ≥ 1) = 1 − (1−p)^n = ${nf(p1,3)}`);S.setText(st.t3,190,30,`P(X ≥ ${k} | X ≥ 1) = ${nf(pk/p1,3)}`);S.setText(st.t4,190,10,'ירוק: k ומעלה. אפור: אפס הצלחות');
 }};
/* TR1: triangle inscribed in a circle (sine law, tangent-chord angle) */
SC.TR1={box:[380,300],dur:1,slow:1,
 drag:{id:'pos',angle:1,fromPt:(sx,sy,P)=>{const al=P.al*Math.PI/180,a=((Math.atan2(sy-178,sx-190)%(2*Math.PI))+2*Math.PI)%(2*Math.PI),phC=-Math.PI/2+al;let r=((a-phC)%(2*Math.PI)+2*Math.PI)%(2*Math.PI);return r/(2*Math.PI-2*al)}},
 modes:[{id:'tri',label:'משולש חסום'},{id:'tan',label:'משיק ומיתר'}],
 params:[{id:'al',label:'הזווית α (מעלות)',min:20,max:85,step:5,val:50,fmt:v=>nf(v,0)},{id:'pos',label:'מיקום הקדקוד A',min:.1,max:.9,step:.1,val:.5,fmt:v=>nf(v,1)},{id:'R',label:'רדיוס R',min:1,max:5,step:.5,val:3,fmt:v=>nf(v,1)}],
 build(S,st){st.cir=S.circle(190,178,92,'st',{style:'fill:none'},S.gBack);st.O=S.circle(190,178,3,'obj');
  st.tri=S.poly([[0,0]],'st',{style:'fill:rgba(37,99,235,.14);stroke:#2563EB;stroke-width:2.4'});st.bc=S.line(0,0,0,0,'st',{style:'stroke:#059669;stroke-width:3.4'});
  st.tg=S.line(0,0,0,0,'st thin dash',{style:'stroke:#D97706;stroke-width:2.2'});st.lA=S.text(0,0,'A','lbl strong');st.lB=S.text(0,0,'B','lbl strong');st.lC=S.text(0,0,'C','lbl strong');st.la=S.text(0,0,'','lbl idx');
  st.t1=S.text(190,56,'','lbl strong');st.t2=S.text(190,36,'','lbl muted');st.t3=S.text(190,16,'','lbl muted')},
 update(st,t,P,S){
  const cx=190,cy=178,r=92,al=P.al*Math.PI/180,pt=a=>[cx+r*Math.cos(a),cy+r*Math.sin(a)],phC=-Math.PI/2+al,phB=-Math.PI/2-al+2*Math.PI,phA=phC+P.pos*(2*Math.PI-2*al);
  const A=pt(phA),Bp=pt(phB),Cp=pt(phC);S.setPoly(st.tri,[A,Bp,Cp]);S.setLine(st.bc,Bp[0],Bp[1],Cp[0],Cp[1]);
  S.setText(st.lA,A[0],A[1]+10,'A');S.setText(st.lB,Bp[0]-10,Bp[1]-8,'B');S.setText(st.lC,Cp[0]+10,Cp[1]-8,'C');
  const tan=P.mode==='tan';st.tg.style.display=tan?'':'none';if(tan){const dx=-Math.sin(phB),dy=Math.cos(phB);S.setLine(st.tg,Bp[0]-dx*70,Bp[1]-dy*70,Bp[0]+dx*70,Bp[1]+dy*70)}
  const R=P.R,a=2*R*Math.sin(al),b=Math.hypot(A[0]-Cp[0],A[1]-Cp[1])/r*R,c=Math.hypot(A[0]-Bp[0],A[1]-Bp[1])/r*R;
  S.setText(st.la,190,Cp[1]-14,'a');
  S.setText(st.t1,190,56,tan?`זווית משיק־מיתר = α = ${nf(P.al,0)} מעלות`:`a / sin α = ${nf(a/Math.sin(al),2)} = 2R`);
  S.setText(st.t2,190,36,`a = 2R sin α = ${nf(a,2)}    b = ${nf(b,2)}    c = ${nf(c,2)}`);
  S.setText(st.t3,190,16,tan?'שווה לזווית ההיקפית הנשענת על אותו מיתר':'הזווית ב־A נשארת α לכל מיקום של A על הקשת הגדולה');
 }};
/* DM1: induction dominoes */
SC.DM1={box:[380,230],dur:3,slow:2,
 modes:[{id:'good',label:'הוכחה תקינה'},{id:'base',label:'בסיס כושל'},{id:'step',label:'צעד כושל'}],
 tfmt:t=>t<.1?'הדומינו הראשון':'שרשרת',
 build(S,st){S.ground(100,10,370);st.d=[];st.n=[];st.ar=[];st.x=[];
  for(let i=0;i<11;i++)st.ar.push(S.path([[0,0]],'st',{style:'fill:none;stroke-width:3;stroke-linecap:round'}));
  for(let i=0;i<12;i++){st.d.push(S.poly([[0,0]],'st',{style:'stroke-width:2.4;stroke-linejoin:round'}));st.n.push(S.text(0,0,'','lbl strong'))}
  st.mk=S.text(190,176,'','lbl strong');st.t1=S.text(190,62,'','lbl strong');st.t2=S.text(190,38,'','lbl muted')},
 update(st,t,P,S){
  const w=13,h=50,tt=t/3*13,lim=P.mode==='good'?12:P.mode==='base'?0:5,g=100,mode=P.mode;
  for(let i=0;i<12;i++){const px=34+i*29+w,f=clamp(Math.min(tt-i,lim-i),0,1),th=f*80*Math.PI/180;
   const pts=[[0,0],[-w,0],[-w,h],[0,h]].map(([x,y])=>[px+x*Math.cos(th)+y*Math.sin(th),g-x*Math.sin(th)+y*Math.cos(th)]);S.setPoly(st.d[i],pts);
   const broken=(mode==='base'&&i===0)||(mode==='step'&&i>=5);
   st.d[i].style.fill=broken?(i===0||i===5?'#DC2626':'#CBD5E1'):f>.85?C5.ok:C5.f;st.d[i].style.stroke=broken?'#7f1d1d':'#1e3a8a';
   S.setText(st.n[i],px-w/2,86,String(i+1));st.n[i].style.opacity=f>.5?0:1}
  for(let i=0;i<11;i++){const x0=34+i*29+w-w/2,x1=x0+29,top=g+h+6,pk=top+16,pts=[];for(let k=0;k<=8;k++){const u=k/8;pts.push([x0+(x1-x0)*u,top+(pk-top)*4*u*(1-u)])}
   S.setPoly(st.ar[i],pts);const ok=mode==='good'||(mode==='step'&&i<4)&&false;const live=mode==='good'?tt>i+.2:mode==='step'?(i<4&&tt>i+.2):false;
   const fail=(mode==='step'&&i===4);st.ar[i].style.stroke=fail?'#DC2626':live?C5.ok:'#CBD5E1';st.ar[i].style.strokeDasharray=fail?'4 5':''}
  S.setText(st.mk,34+5*29+w+14,176,mode==='step'&&tt>4.5?'k ⟹ k+1 נכשל':'','lbl strong');st.mk.style.fill='#DC2626';
  S.setText(st.t1,190,62,mode==='good'?'בסיס וצעד נכונים: כולם נופלים':mode==='base'?'הצעד נכון אך הבסיס שקרי: אף דומינו לא נופל':'הבסיס נכון אך הצעד נכשל: השרשרת נעצרת');
  S.setText(st.t2,190,38,'החצים הם הצעד: אם k נופל, גם k+1 נופל');
 }};
/* TE1: telescoping blocks 1/k - 1/(k+1) */
SC.TE1={box:[380,250],dur:2,slow:2,
 params:[{id:'n',label:'מספר האיברים n',min:2,max:8,step:1,val:5,fmt:v=>nf(v,0)}],
 tfmt:t=>t<1?'כל האיברים':'ביטול זוגות',
 build(S,st){S.line(14,130,366,130,'axis',{},S.gBack);st.p=[];st.m=[];st.l=[];for(let k=0;k<8;k++){st.p.push(S.rect(0,0,1,1,'cell'));st.m.push(S.rect(0,0,1,1,'cell'));st.l.push(S.line(0,0,0,0,'st thin dash',{},S.gBack))}
  st.t1=S.text(190,40,'','lbl strong');st.t2=S.text(190,20,'','lbl muted')},
 update(st,t,P,S){
  const n=P.n,w=Math.min(34,320/n-8),x0=190-(n*(w+8)-8)/2,cancel=clamp(t-1,0,1);
  for(let k=1;k<=8;k++){const on=k<=n;[st.p[k-1],st.m[k-1],st.l[k-1]].forEach(e=>e.style.display=on?'':'none');if(!on)continue;
   const x=x0+(k-1)*(w+8),hp=100/k,hm=100/(k+1);setR(st.p[k-1],x,130,w,hp,S);setR(st.m[k-1],x,130-hm,w,hm,S);
   st.p[k-1].style.fill=C5.f;st.m[k-1].style.fill=C5.bad;st.p[k-1].style.opacity=k>1?1-.85*cancel:1;st.m[k-1].style.opacity=k<n?1-.85*cancel:1;
   if(k<n){const x2=x0+k*(w+8);S.setLine(st.l[k-1],x+w/2,130-hm,x2+w/2,130+100/(k+1));st.l[k-1].style.display=cancel>.3?'':'none'}else st.l[k-1].style.display='none'}
  S.setText(st.t1,190,40,cancel>.5?`נשארים רק הראשון והאחרון: 1 − 1/${n+1} = ${n}/${n+1}`:`הסכום Σ (1/k − 1/(k+1)) עבור k = 1 עד ${n}`);
  S.setText(st.t2,190,20,'כחול: 1/k למעלה. אדום: מינוס 1/(k+1) למטה');
 }};
