'use strict';
/* ===== Math 571 extension scenes: parametric investigation, roots vs k, distance minimisation, area, tangent circles ===== */
const f2=v=>nf(v,2);
/* GPa: f(x) = (x^2 + a)/x, oblique asymptote y = x, minimum value 2*sqrt(a) */
SC.GPa=graphScene({box:[380,300],xr:[-6,6],yr:[-10,10],
 params:[{id:'a',label:'הפרמטר a',min:1,max:9,step:1,val:4,fmt:v=>nf(v,0)}],
 curves:P=>{const a=P.a,f=x=>(x*x+a)/x;return[{id:'fr',f,ranges:[[.28,6]],color:C5.f},{id:'fl',f,ranges:[[-6,-.28]],color:C5.f},{id:'ob',f:x=>x,ranges:[[-6,6]],color:C5.bad,dash:'6 6'}]},
 marks:P=>{const a=P.a,s=Math.sqrt(a);return{v:[{x:0,col:C5.bad}],p:[{x:s,y:2*s,col:C5.ok},{x:-s,y:-2*s,col:C5.fp}],l:[{x:s,y:2*s+1.6,t:'מינימום'},{x:-s,y:-2*s-1.6,t:'מקסימום'}],
  lines:[`a = ${nf(a,0)}    x = ${f2(s)}    f = ${f2(2*s)}`,'אסימפטוטה אנכית x = 0 ומשופעת y = x','ערך המינימום ב־x > 0 הוא 2√a']}}});
/* GK: roots of f(x) = x^3 - 3x^2 + k */
SC.GK=graphScene({box:[380,300],xr:[-2,4],yr:[-10,10],
 params:[{id:'k',label:'הפרמטר k',min:-2,max:6,step:.5,val:2,fmt:v=>nf(v,1)}],
 curves:P=>[{id:'f',f:x=>x**3-3*x*x+P.k,color:C5.f},{id:'ax',f:x=>0,ranges:[[-2,4]],color:'#94a3b8',dash:'3 5'}],
 marks:P=>{const k=P.k,f=x=>x**3-3*x*x+k,roots=[];let px=-2,pv=f(px);for(let i=1;i<=600;i++){const x=-2+6*i/600,v=f(x);if(pv===0)roots.push(px);else if(pv*v<0){let a=px,b=x;for(let j=0;j<30;j++){const c=(a+b)/2;(f(a)*f(c)<=0)?b=c:a=c}roots.push((a+b)/2)}px=x;pv=v}
  const cnt=k<0?1:k===0?2:k<4?3:k===4?2:1;
  return{p:[...roots.slice(0,3).map(x=>({x,y:0,col:C5.ok})),{x:0,y:k,col:C5.fp},{x:2,y:k-4,col:C5.fpp}],l:[{x:0.05,y:k+1.7,t:'מקס'},{x:2,y:k-4-1.7,t:'מינ'}],
  lines:[`k = ${nf(k,1)}    שורשים ממשיים: ${cnt}`,'מקסימום (0, k) ומינימום (2, k − 4)','שלושה שורשים בדיוק כש־ 0 < k < 4']}}});
/* GD: distance from (4,0) to a point on y = sqrt(x) */
SC.GD=graphScene({dragId:'x',dragAxis:'x',box:[380,300],xr:[0,6],yr:[0,4.2],
 params:[{id:'x',label:'נקודה x על y = √x',min:.25,max:6,step:.25,val:2,fmt:v=>nf(v,2)}],
 curves:P=>[{id:'g',f:x=>Math.sqrt(x),color:C5.f},{id:'d',f:x=>Math.sqrt((x-4)**2+x),color:C5.fp}],
 marks:P=>{const x=P.x,d=Math.sqrt((x-4)**2+x);return{v:[{x,col:'#94a3b8'},{x:3.5,col:C5.ok}],p:[{x,y:Math.sqrt(x),col:C5.f},{x,y:d,col:C5.fp}],
  lines:[`x = ${f2(x)}    d = ${f2(d)}`,'d² = (x − 4)² + x = x² − 7x + 16','מינימום ב־x = 3.5: d² = 3.75']}}});
/* GS: area under y = x^2 */
SC.GS=graphScene({dragId:'b',dragAxis:'x',box:[380,300],xr:[0,3],yr:[0,9],
 params:[{id:'b',label:'הגבול העליון b',min:.25,max:3,step:.25,val:2,fmt:v=>nf(v,2)}],
 curves:P=>[{id:'f',f:x=>x*x,color:C5.f}],
 marks:P=>{const b=P.b;return{area:{f:x=>x*x,a:0,b},v:[{x:b,col:'#94a3b8'}],p:[{x:b,y:b*b,col:C5.f}],lines:[`b = ${f2(b)}    S = b³/3 = ${f2(b**3/3)}`,'השטח הירוק הוא האינטגרל המסוים של x² מ־0 עד b','האינטגרל הוא הצבר: ככל ש־b גדל, S גדל']}}});
/* GB: area between y = x^2 and y = a x */
SC.GB=graphScene({box:[380,300],xr:[0,5],yr:[0,10],
 params:[{id:'a',label:'השיפוע a',min:1,max:4,step:.5,val:3,fmt:v=>nf(v,1)}],
 curves:P=>[{id:'p',f:x=>x*x,ranges:[[0,3.16]],color:C5.f},{id:'l',f:x=>P.a*x,ranges:[[0,5]],color:C5.fp}],
 marks:P=>{const a=P.a;return{between:{f:x=>a*x,g:x=>x*x,a:0,b:a},v:[{x:a,col:'#94a3b8'}],p:[{x:a,y:a*a,col:C5.ok},{x:0,y:0,col:C5.ok}],
  lines:[`a = ${nf(a,1)}    נקודות חיתוך: x = 0 ו־x = ${nf(a,1)}`,`S = ∫(ax − x²)dx = a³/6 = ${f2(a**3/6)}`,'השטח בין הגרפים בירוק']}}});
/* GM: two circles tangent at A with a common external tangent BC (Bagrut-style) */
SC.GM={box:[380,300],dur:1,slow:1,
 params:[{id:'r1',label:'רדיוס המעגל השמאלי',min:2,max:5,step:.05,val:3.75,fmt:v=>nf(v,2)},{id:'r2',label:'רדיוס המעגל הימני',min:2,max:8,step:.05,val:6.65,fmt:v=>nf(v,2)}],
 build(S,st){st.c1=S.poly([[0,0]],'st',{style:`fill:rgba(37,99,235,.06);stroke:${C5.f};stroke-width:3;stroke-linejoin:round`},S.gBack);st.c2=S.poly([[0,0]],'st',{style:`fill:rgba(124,58,237,.06);stroke:${C5.fpp};stroke-width:3;stroke-linejoin:round`},S.gBack);
  st.tA=S.line(0,0,0,0,'st',{style:`stroke:${C5.fp};stroke-width:3;stroke-linecap:round`});st.bc=S.line(0,0,0,0,'st',{style:`stroke:${C5.fp};stroke-width:3;stroke-linecap:round`});
  st.m=[0,1,2].map(()=>S.line(0,0,0,0,'st thin dash',{style:'stroke:#94a3b8'}));st.ab=S.line(0,0,0,0,'st',{style:`stroke:${C5.ok};stroke-width:3.4;stroke-linecap:round`});st.ac=S.line(0,0,0,0,'st',{style:`stroke:${C5.ok};stroke-width:3.4;stroke-linecap:round`});
  st.rt=S.poly([[0,0]],'st',{style:`fill:none;stroke:${C5.ok};stroke-width:2.4`});
  st.pt=['A','B','C','M','O'].map(n=>({c:S.circle(0,0,5,'obj'),t:S.text(0,0,n,'lbl strong')}));
  st.t1=S.text(190,44,'','lbl strong');st.t2=S.text(190,26,'','lbl muted');st.t3=S.text(190,8,'','lbl muted')},
 update(st,t,P,S){
  const r1=P.r1,r2=P.r2,mm=Math.sqrt(r1*r2),s=Math.min(14,340/(2*(r1+r2))),ox=190-(r2-r1)*s,oy=150,X=(x,y)=>[ox+x*s,oy+y*s];
  const refl=(Ox)=>{let ux=0-Ox,uy=mm,L=Math.hypot(ux,uy);ux/=L;uy/=L;const px=-Ox,py=0,d=px*ux+py*uy;return[2*(Ox+d*ux),2*(d*uy)]};
  const B=refl(-r1),C=refl(r2),ring=(cx,r)=>{const p=[];for(let i=0;i<=72;i++){const a=i/72*2*Math.PI;p.push(X(cx+r*Math.cos(a),r*Math.sin(a)))}return p};
  S.setPoly(st.c1,ring(-r1,r1));S.setPoly(st.c2,ring(r2,r2));
  const A=X(0,0),M=X(0,mm),b=X(...B),c=X(...C),O=X(-r1,0);
  S.setLine(st.tA,A[0],A[1]-34,M[0],M[1]+26);S.setLine(st.bc,b[0],b[1],c[0],c[1]);
  S.setLine(st.m[0],M[0],M[1],A[0],A[1]);S.setLine(st.m[1],M[0],M[1],b[0],b[1]);S.setLine(st.m[2],M[0],M[1],c[0],c[1]);
  S.setLine(st.ab,A[0],A[1],b[0],b[1]);S.setLine(st.ac,A[0],A[1],c[0],c[1]);
  const ab=Math.hypot(...B),ac=Math.hypot(...C),ux=B[0]/ab,uy=B[1]/ab,vx=C[0]/ac,vy=C[1]/ac,k=.9;S.setPoly(st.rt,[X(ux*k,uy*k),X((ux+vx)*k,(uy+vy)*k),X(vx*k,vy*k)]);
  const pts=[A,b,c,M,O],off=[[0,-16],[-14,-6],[14,-6],[14,10],[-14,0]];
  st.pt.forEach((q,i)=>{S.setCircle(q.c,pts[i][0],pts[i][1]);S.setMv(q.t,pts[i][0]+off[i][0],pts[i][1]+off[i][1],['A','B','C','M','O'][i])});
  S.setText(st.t1,190,44,`AB = ${f2(ab)}    AC = ${f2(ac)}    AM = ${f2(mm)}`);
  S.setText(st.t2,190,26,`AB² + AC² = ${nf(ab*ab+ac*ac,1)}    4·AM² = ${nf(4*mm*mm,1)}`);
  S.setText(st.t3,190,8,'M היא אמצע BC, ולכן הזווית BAC ישרה');
 }};
