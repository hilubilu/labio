'use strict';
/* ===== lesson-only scenes ===== */
Object.assign(COLOR,{F1:'F',F2:'F',SF:'a',aN:'a'});
SC.SN1={box:[380,210],dur:1,slow:3,tfmt:null,
 params:[{id:'F1',label:'F₁ (ימינה)',min:0,max:30,step:1,val:10,fmt:v=>v+' N'},{id:'F2',label:'F₂ (שמאלה)',min:0,max:30,step:1,val:10,fmt:v=>v+' N'},{id:'m',label:'מסה m',min:1,max:8,step:1,val:4,fmt:v=>v+' kg'}],
 build(S,st){
  S.line(20,80,360,80,'ground',{},S.gBack);S.rect(20,68,340,12,'hatchfill',{},S.gBack);
  st.b=S.rect(0,0,60,40,'obj');
  st.a1=S.arrow('F1','F_1');st.a2=S.arrow('F2','F_2');st.as=S.arrow('SF','ΣF');st.aa=S.arrow('aN','a');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,26,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,8,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const net=P.F1-P.F2,a=net/P.m,tt=t*2.5,dx=clamp(.5*a*tt*tt*9,-120,120),cx=190+dx;
  st.b.setAttribute('x',cx-30);st.b.setAttribute('y',S.Y(80+40));st.b.setAttribute('width',60);st.b.setAttribute('height',40);
  st.a1.set(cx+30,100,cx+30+P.F1*3,100).show(P.F1>0);st.a2.set(cx-30,100,cx-30-P.F2*3,100).show(P.F2>0);
  st.as.set(cx,148,cx+net*3,148).show(net!==0);st.aa.set(cx,176,cx+a*10,176).show(net!==0);
  S.setText(st.t1,12,44,`ΣF = F₁ − F₂ = ${net} N`);
  S.setText(st.t2,12,26,`a = ΣF/m = ${nf(a,2)} m/s²`);
  S.setText(st.t3,12,8,net===0?'שיווי משקל: מהירות קבועה':'הגוף מאיץ בכיוון הכוח השקול');
 }};
