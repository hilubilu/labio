'use strict';
/* ===== CS: fundamentals scenes ===== */
Object.assign(COLOR,{pi:'N',acc:'v2',lo:'N',hi:'T',mid:'mg',cmp:'mg',srt:'T',tgt:'v',swp:'f'});

/* ---------- F1: array + for-loop (running sum) ---------- */
const F1A=[4,7,1,9,3,6];
SC.F1={box:[380,226],dur:6,slow:2.2,
 tfmt:t=>'איטרציה i = '+Math.min(5,Math.floor(t)),
 build(S,st){
  const s=48,x0=46,y0=110;Object.assign(st,{s,x0,y0});
  const g=hot(S,'arr');COLOR.arr='N';g.style.color='var(--c-N)';
  st.c=F1A.map((v,i)=>cell(S,g,x0+s*i,y0,s,s,v));
  const gi=hot(S,'idx');COLOR.idx='dim';gi.style.color='var(--c-dim)';
  F1A.forEach((v,i)=>S.text(x0+s*i+s/2,y0-14,'['+i+']','lbl idx',{},gi));
  st.hr=hrect(S,'pi');
  st.p=S.arrow('pi','i',{ly:6});
  st.ac=S.text(190,60,'','lbl strong');st.cd=S.text(190,36,'','lbl');
  S.text(12,214,'s = 0','lbl code',{'text-anchor':'start'});S.text(12,198,'for i in range(6):  s += a[i]','lbl code',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {s,x0,y0}=st,i=Math.min(5,Math.floor(t)),f=t-Math.floor(t),done=t>=5.999;
  const sum=F1A.slice(0,i).reduce((a,b)=>a+b,0)+(f>.5||done?F1A[i]:0);
  st.hr.set(x0+s*i,y0,s,s);
  st.p.set(x0+s*i+s/2,y0+s+34,x0+s*i+s/2,y0+s+4).show(true);
  st.c.forEach((c,k)=>c.r.classList.toggle('done',k<i||(k===i&&(f>.5||done))));
  S.setText(st.ac,190,60,`s = ${sum}`);
  S.setText(st.cd,190,36,`s += a[${i}]   →   s += ${F1A[i]}`);
 }};

/* ---------- F2: binary search ---------- */
const F2A=[3,8,12,17,21,26,31,38,44,52,60];
function bsteps(x){let lo=0,hi=F2A.length-1;const st=[];while(lo<=hi){const mid=(lo+hi)>>1;st.push({lo,hi,mid});if(F2A[mid]===x){st[st.length-1].found=true;break}if(F2A[mid]<x)lo=mid+1;else hi=mid-1}return st}
SC.F2={box:[380,240],dur:P=>Math.max(1,bsteps(F2A[P.ti]).length),slow:P=>2.2,
 params:[{id:'ti',label:'מחפשים את',min:0,max:10,step:1,val:8,fmt:v=>F2A[v]}],
 tfmt:(t,P)=>'צעד '+(Math.min(bsteps(F2A[P.ti]).length,Math.floor(t)+1)),
 build(S,st){
  const s=31,x0=19,y0=130;Object.assign(st,{s,x0,y0});
  st.c=F2A.map((v,i)=>cell(S,S.gMain,x0+s*i,y0,s,s,v));
  const gi=hot(S,'idx');COLOR.idx='dim';gi.style.color='var(--c-dim)';
  F2A.forEach((v,i)=>S.text(x0+s*i+s/2,y0+s+10,String(i),'lbl idx',{},gi));
  st.hr=hrect(S,'lo','hrect');st.mh=hrect(S,'mid','hrect strong');
  st.pm=S.arrow('mid','mid',{ly:0});st.pl=S.arrow('lo','lo',{ly:-2});st.ph=S.arrow('hi','hi',{ly:-2});
  st.t1=S.text(12,62,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,44,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,26,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {s,x0,y0}=st,x=F2A[P.ti],ss=bsteps(x),i=Math.min(ss.length-1,Math.floor(t)),c=ss[i],tc=x0+s/2;
  st.c.forEach((cl,k)=>{cl.r.classList.toggle('dead',k<c.lo||k>c.hi);cl.r.classList.toggle('sel',k===c.mid)});
  st.hr.set(x0+s*c.lo,y0,s*(c.hi-c.lo+1),s);st.mh.set(x0+s*c.mid,y0,s,s);
  st.pm.set(x0+s*c.mid+s/2,y0-4,x0+s*c.mid+s/2,y0-28).show(true);
  /* lo/hi arrows from above to keep labels apart from mid */
  st.pl.set(x0+s*c.lo+s/2,y0+s+70,x0+s*c.lo+s/2,y0+s+40).show(c.lo!==c.hi||true);
  st.ph.set(x0+s*c.hi+s/2,y0+s+70,x0+s*c.hi+s/2,y0+s+40).show(c.hi!==c.lo);
  S.setText(st.t1,12,62,`lo = ${c.lo}   hi = ${c.hi}   mid = (${c.lo}+${c.hi})//2 = ${c.mid}`);
  const v=F2A[c.mid];
  S.setText(st.t2,12,44,`a[${c.mid}] = ${v}  ${v===x?'= '+x+'  ✓ נמצא!':v<x?'< '+x+'  → lo = mid+1':'> '+x+'  → hi = mid−1'}`);
  S.setText(st.t3,12,26,'כל צעד מחצה את התחום: לכל היותר 4 צעדים');
 }};

/* ---------- F3: bubble sort ---------- */
const F3A=[5,2,8,1,9,3];
const F3S=(()=>{const a=F3A.slice(),fr=[{a:a.slice(),i:-1,j:-1,sw:false,done:0}];const n=a.length;
 for(let p=0;p<n-1;p++){for(let j=0;j<n-1-p;j++){const sw=a[j]>a[j+1];fr.push({a:a.slice(),i:p,j,sw,done:p,cmp:true});if(sw){[a[j],a[j+1]]=[a[j+1],a[j]];fr.push({a:a.slice(),i:p,j,sw:true,done:p,swapped:true})}}}
 fr.push({a:a.slice(),i:-1,j:-1,sw:false,done:n});return fr})();
SC.F3={box:[380,262],dur:F3S.length-1,slow:1.1,
 tfmt:t=>{const f=F3S[Math.min(F3S.length-1,Math.floor(t))];return f.cmp?'משווים a['+f.j+'] ול־a['+(f.j+1)+']':f.swapped?'מחליפים!':f.done>=F3A.length?'ממוין':'התחלה'},
 build(S,st){
  const s=48,x0=46,yb=70;Object.assign(st,{s,x0,yb});
  S.line(x0-10,yb,x0+6*s+4,yb,'axis',{},S.gBack);
  st.b=F3A.map((v,i)=>{const r=S.rect(x0+s*i+5,yb,s-10,10,'bar',{},S.gMain);const t=S.text(x0+s*i+s/2,yb-16,v,'lbl strong');return{r,t}});
  const gi=hot(S,'idx');COLOR.idx='dim';gi.style.color='var(--c-dim)';
  F3A.forEach((v,i)=>S.text(x0+s*i+s/2,yb-34,'['+i+']','lbl idx',{},gi));
  st.hr=hrect(S,'cmp','hrect strong');
  st.t1=S.text(12,246,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,228,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {s,x0,yb}=st,f=F3S[Math.min(F3S.length-1,Math.floor(t))],n=F3A.length;
  f.a.forEach((v,i)=>{const h=v*11,r=st.b[i].r;r.setAttribute('height',h);r.setAttribute('y',S.Y(yb+h));S.setText(st.b[i].t,x0+s*i+s/2,yb-16,v);
   r.classList.toggle('sorted',i>=n-f.done);r.classList.toggle('active',f.j>=0&&(i===f.j||i===f.j+1))});
  st.hr.show(f.j>=0);if(f.j>=0)st.hr.set(x0+s*f.j+2,yb-3,2*s-4,Math.max(f.a[f.j],f.a[f.j+1])*11+8);
  S.setText(st.t1,12,246,f.cmp?`a[${f.j}] = ${f.swapped?f.a[f.j+1]:f.a[f.j]}  מול  a[${f.j+1}] = ${f.swapped?f.a[f.j]:f.a[f.j+1]}  →  ${f.sw?'גדול מדי: להחליף':'בסדר'}`:f.swapped?'בוצעה החלפה':f.done>=n?'כל המערך ממוין':'מערך לא ממוין');
  S.setText(st.t2,12,228,f.done?`סיבוב ${Math.min(f.done+1,n-1)}: האיבר הגדול ביותר "צף" לסוף`:'סיבוב 1: האיבר הגדול ביותר "צף" לסוף');
 }};
