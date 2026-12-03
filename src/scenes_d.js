'use strict';
/* ===== CS: data science scenes ===== */
Object.assign(COLOR,{va:'N',vb:'T',vs:'v2',proj:'f',th:'ang',i:'N',j:'T',k:'v2',ij:'mg',AT:'T',Am:'N',ak:'N',bk:'T',rowA:'N',colB:'T',Cij:'v2',
 zz:'T',sg:'v2',der:'f',err:'dim',lm:'N',lc:'T',yh:'T',yy:'N',hid:'v2',xin:'dim',yo:'f',Lo:'mg'});

/* grid cell helpers (y up) */
function hot(S,key,parent){return mk('g',{class:'hot','data-k':key,style:`color:var(--c-${COLOR[key]||'ink'})`},parent||S.gMain)}
function cell(S,g,x,y,w,h,txt,cls='cell'){const r=S.rect(x,y,w,h,cls,{},g);const t=S.text(x+w/2,y+h/2-4.5,txt,'cv',{},g);return{r,t,set(v){setLabel(t,v)}}}
function hrect(S,key,cls='hrect'){const g=hot(S,key,S.gTop);const r=mk('rect',{class:cls},g);return{g,r,set(x,y,w,h){r.setAttribute('x',x);r.setAttribute('y',S.Y(y+h));r.setAttribute('width',w);r.setAttribute('height',h)},show(b){g.style.display=b?'':'none'}}}
const ease=x=>x<0?0:x>1?1:x*x*(3-2*x);

/* ---------- D1: TRANSPOSE ---------- */
SC.D1={box:[380,236],dur:1,slow:3.2,
 params:[{id:'e',label:'איבר נבחר',min:0,max:5,step:1,val:5,fmt:v=>`A[${Math.floor(v/3)}][${v%3}]`}],
 tfmt:t=>t<.02?'A  (2×3)':t>.98?'Aᵀ  (3×2)':'מעבירים איברים',
 build(S,st){
  const s=34,x0=40,x1=262,yT=166;Object.assign(st,{s,x0,x1,yT});
  st.vals=[1,2,3,4,5,6];
  const gA=hot(S,'Am',S.gBack),gT=hot(S,'AT',S.gBack);
  mk('rect',{class:'frame',x:x0-4,y:S.Y(yT+4),width:3*s+8,height:2*s+8},gA);
  mk('rect',{class:'frame',x:x1-4,y:S.Y(yT+4),width:2*s+8,height:3*s+8},gT);
  for(let r=0;r<2;r++)for(let c=0;c<3;c++)S.rect(x0+s*c,yT-s*(r+1),s,s,'cell ghost',{},S.gBack);
  for(let r=0;r<3;r++)for(let c=0;c<2;c++)S.rect(x1+s*c,yT-s*(r+1),s,s,'cell ghost dashed',{},S.gBack);
  const gi=hot(S,'i'),gj=hot(S,'j');
  for(let r=0;r<2;r++){S.text(x0-16,yT-s*r-s/2-4,'i='+r,'lbl idx',{},gi)}
  for(let c=0;c<2;c++){S.text(x1+s*c+s/2,yT+14,'i='+c,'lbl idx',{},gi)}
  for(let c=0;c<3;c++){S.text(x0+s*c+s/2,yT+14,'j='+c,'lbl idx',{},gj)}
  for(let r=0;r<3;r++){S.text(x1-16,yT-s*r-s/2-4,'j='+r,'lbl idx',{},gj)}
  S.text(x0+1.5*s,yT+34,'A','lbl strong');S.text(x1+s,yT+34,'Aᵀ','lbl strong');
  st.trace=S.line(0,0,0,0,'dash thin');
  st.mv=st.vals.map((v,e)=>{const g=mk('g',{class:'mvc'},S.gTop);const r=mk('rect',{width:s-4,height:s-4,rx:4,class:'cell mv'},g);const t=mk('text',{class:'cv'},g);t.textContent=v;return{g,r,t}});
  st.cap=S.text(190,30,'','lbl strong');st.cap2=S.text(190,12,'','lbl muted');
 },
 update(st,t,P,S){
  const {s,x0,x1,yT}=st,e=P.e,ei=Math.floor(e/3),ej=e%3;
  st.mv.forEach((m,k)=>{
    const i=Math.floor(k/3),j=k%3,p=ease(t*6.2-k);
    const ax=x0+s*j,ay=yT-s*(i+1),bx=x1+s*i,by=yT-s*(j+1);
    const x=lerp(ax,bx,p),y=lerp(ay,by,p)+Math.sin(Math.PI*p)*(k%2?16:-16);
    m.g.setAttribute('transform',`translate(${(x+2).toFixed(1)},${S.Y(y+s-2).toFixed(1)})`);
    m.r.setAttribute('width',s-4);m.r.setAttribute('height',s-4);m.t.setAttribute('x',(s-4)/2);m.t.setAttribute('y',(s-4)/2+4.5);
    m.r.classList.toggle('sel',k===e);
  });
  const ax=x0+s*ej+s/2,ay=yT-s*(ei+1)+s/2,bx=x1+s*ei+s/2,by=yT-s*(ej+1)+s/2;
  S.setLine(st.trace,ax,ay,bx,by);
  S.setText(st.cap,190,30,`A[${ei}][${ej}] = ${st.vals[e]}   ⟶   Aᵀ[${ej}][${ei}] = ${st.vals[e]}`);
  S.setText(st.cap2,190,12,'שורה ↔ עמודה: מחליפים את סדר האינדקסים');
 }};

/* ---------- D2: matrix multiplication ---------- */
const MM={A:[[1,2,3],[4,5,6]],B:[[7,8],[9,10],[11,12]]};MM.C=[0,1].map(i=>[0,1].map(j=>MM.A[i].reduce((s,a,k)=>s+a*MM.B[k][j],0)));
SC.D2={box:[380,250],dur:4,slow:2.2,
 tfmt:t=>{const c=Math.min(3,Math.floor(t));return`C[${c>>1}][${c&1}]`},
 build(S,st){
  const s=32;Object.assign(st,{s});
  st.hr=hrect(S,'rowA');st.hc=hrect(S,'colB');st.hC=hrect(S,'Cij');
  const gA=hot(S,'Am'),gB=hot(S,'bm');COLOR.bm='T';gB.style.color='var(--c-T)';
  st.cA=[];st.cB=[];st.cC=[];
  for(let i=0;i<2;i++){st.cA[i]=[];for(let k=0;k<3;k++)st.cA[i][k]=cell(S,gA,30+32*k,96-32*i,32,32,MM.A[i][k])}
  for(let k=0;k<3;k++){st.cB[k]=[];for(let j=0;j<2;j++)st.cB[k][j]=cell(S,gB,150+32*j,204-32*k,32,32,MM.B[k][j])}
  const gC=hot(S,'Cm');COLOR.Cm='v2';gC.style.color='var(--c-v2)';
  for(let i=0;i<2;i++){st.cC[i]=[];for(let j=0;j<2;j++)st.cC[i][j]=cell(S,gC,150+32*j,96-32*i,32,32,'?','cell out')}
  st.pa=hrect(S,'ak','hrect strong');st.pb=hrect(S,'bk','hrect strong');
  S.text(78,48,'A  (2×3)','lbl strong');S.text(88,206,'B  (3×2)','lbl strong');S.text(182,48,'C = A·B  (2×2)','lbl strong');
  st.f1=S.text(12,32,'','lbl',{'text-anchor':'start'});st.f2=S.text(12,14,'','lbl strong',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const c=Math.min(3,Math.floor(t)),f=t-c,i=c>>1,j=c&1,kk=Math.min(3,Math.floor(f*4)+1),done=f>=.75||t>=4;
  st.hr.set(28,96-32*i-2,100,36);st.hc.set(148+32*j,138,36,100);st.hC.set(150+32*j,96-32*i,32,32);
  const kc=Math.min(2,kk-1);
  st.pa.set(30+32*kc+1,96-32*i+1,30,30);st.pb.set(150+32*j+1,204-32*kc+1,30,30);
  for(let a=0;a<2;a++)for(let b=0;b<2;b++){const n=a*2+b,shown=n<c||(n===c&&done);st.cC[a][b].set(shown?MM.C[a][b]:'?');st.cC[a][b].t.style.opacity=shown?1:.35}
  const terms=[0,1,2].slice(0,kk).map(k=>`${MM.A[i][k]}·${MM.B[k][j]}`).join(' + ');
  S.setText(st.f1,12,32,`C[${i}][${j}] = Σₖ A[${i}][k]·B[k][${j}]`);
  S.setText(st.f2,12,14,terms+(done?` = ${MM.C[i][j]}`:' …'));
 }};

/* ---------- D3: index representation (2D <-> flat memory) ---------- */
SC.D3={box:[380,250],dur:1,slow:4,
 modes:[{id:'row',label:'סדר שורות (NumPy, C)'},{id:'col',label:'סדר עמודות (MATLAB)'}],
 params:[{id:'i',label:'שורה i',min:0,max:2,step:1,val:1,fmt:v=>v},{id:'j',label:'עמודה j',min:0,max:3,step:1,val:2,fmt:v=>v}],
 tfmt:t=>t>0?'סריקה בסדר הזיכרון':'בחר i ו־j',
 build(S,st){
  const s=34,x0=40,yT=206,fs=28,fx=22,fy=54;Object.assign(st,{s,x0,yT,fs,fx,fy});
  st.hr=hrect(S,'i');st.hc=hrect(S,'j');st.hk=hrect(S,'k');
  const V=(i,j)=>(i+1)*10+j;st.V=V;
  st.m=[];for(let i=0;i<3;i++){st.m[i]=[];for(let j=0;j<4;j++)st.m[i][j]=cell(S,S.gMain,x0+s*j,yT-s*(i+1),s,s,V(i,j))}
  const gi=hot(S,'i'),gj=hot(S,'j');
  for(let i=0;i<3;i++)S.text(x0-16,yT-s*i-s/2-4,'i='+i,'lbl idx',{},gi);
  for(let j=0;j<4;j++)S.text(x0+s*j+s/2,yT+12,'j='+j,'lbl idx',{},gj);
  st.fl=[];for(let k=0;k<12;k++)st.fl[k]=cell(S,S.gMain,fx+fs*k,fy,fs,fs,0,'cell flat');
  const gk=hot(S,'k');for(let k=0;k<12;k++)S.text(fx+fs*k+fs/2,fy+fs+8,String(k),'lbl idx',{},gk);
  S.text(190,fy-14,'זיכרון: מערך חד־ממדי אחד','lbl muted');
  st.link=S.line(0,0,0,0,'dash thin');st.sel=S.rect(0,0,0,0,'sel',{},S.gTop);
  st.f=S.text(190,16,'','lbl strong');
 },
 update(st,t,P,S){
  const {s,x0,yT,fs,fx,fy}=st,rowm=P.mode==='row';let i=P.i,j=P.j,k;
  if(t>0){k=Math.min(11,Math.floor(t*12));if(rowm){i=Math.floor(k/4);j=k%4}else{j=Math.floor(k/3);i=k%3}}
  else k=rowm?i*4+j:j*3+i;
  for(let a=0;a<12;a++){const ii=rowm?Math.floor(a/4):a%3,jj=rowm?a%4:Math.floor(a/3);st.fl[a].set(st.V(ii,jj))}
  st.hr.set(x0-3,yT-s*(i+1)-1,4*s+6,s+2);st.hc.set(x0+s*j-1,yT-3*s-3,s+2,3*s+6);st.hk.set(fx+fs*k-1,fy-1,fs+2,fs+2);
  const cx=x0+s*j+s/2,cy=yT-s*(i+1)-1;
  S.setLine(st.link,cx,cy,fx+fs*k+fs/2,fy+fs+22);
  S.setText(st.f,190,16,rowm?`k = i·4 + j = ${i}·4 + ${j} = ${k}`:`k = j·3 + i = ${j}·3 + ${i} = ${k}`);
 }};

/* ---------- D4: vectors ---------- */
SC.D4={box:[380,300],dur:1,slow:1,tfmt:null,
 params:[{id:'ax',label:'aₓ',min:-4,max:4,step:.5,val:3,fmt:v=>v},{id:'ay',label:'a_y',min:-4,max:4,step:.5,val:1,fmt:v=>v},
         {id:'bx',label:'bₓ',min:-4,max:4,step:.5,val:1,fmt:v=>v},{id:'by',label:'b_y',min:-4,max:4,step:.5,val:2.5,fmt:v=>v}],
 layers:[{id:'sum',label:'סכום a+b',on:true},{id:'proj',label:'היטל b על a',on:true}],
 build(S,st){
  const ox=190,oy=172,u=28;Object.assign(st,{ox,oy,u});
  for(let k=-4;k<=4;k++){S.line(ox+k*u,oy-4*u-6,ox+k*u,oy+4*u+6,'grid',{},S.gBack);S.line(ox-4*u-6,oy+k*u,ox+4*u+6,oy+k*u,'grid',{},S.gBack)}
  S.line(ox-4*u-12,oy,ox+4*u+12,oy,'axis',{},S.gBack);S.line(ox,oy-4*u-10,ox,oy+4*u+10,'axis',{},S.gBack);
  S.text(ox+4*u+14,oy-14,'x','lbl muted');S.text(ox+8,oy+4*u+3,'y','lbl muted');
  st.par=S.path([[0,0]],'dash thin');
  st.proj=S.arrow('proj','proj',{ly:-12});st.sum=S.arrow('vs','a+b',{lx:8});
  st.a=S.arrow('va','a',{lx:-8,ly:6});st.b=S.arrow('vb','b',{lx:8,ly:6});
  st.th=S.arc('th');
  st.t1=S.text(12,40,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,22,'','lbl muted',{'text-anchor':'start'});st.t3=S.text(12,6,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {ox,oy,u}=st,a=[P.ax,P.ay],b=[P.bx,P.by],dot=a[0]*b[0]+a[1]*b[1],na=Math.hypot(...a),nb=Math.hypot(...b);
  const X=v=>ox+v*u,Y=v=>oy+v*u;
  st.a.set(ox,oy,X(a[0]),Y(a[1])).show(na>0);st.b.set(ox,oy,X(b[0]),Y(b[1])).show(nb>0);
  st.sum.set(ox,oy,X(a[0]+b[0]),Y(a[1]+b[1])).show(P.layers.sum);
  st.par.setAttribute('points',S.pts([[ox,oy],[X(a[0]),Y(a[1])],[X(a[0]+b[0]),Y(a[1]+b[1])],[X(b[0]),Y(b[1])]]));st.par.style.display=P.layers.sum?'':'none';
  const pk=na>0?dot/(na*na):0;st.proj.set(ox,oy-0,X(a[0]*pk),Y(a[1]*pk)).show(P.layers.proj&&na>0&&Math.abs(pk)>.02);
  const ta=Math.atan2(a[1],a[0]),tb=Math.atan2(b[1],b[0]);let d=tb-ta;while(d>Math.PI)d-=2*Math.PI;while(d<-Math.PI)d+=2*Math.PI;
  const cosT=na&&nb?dot/(na*nb):0;
  st.th.set(ox,oy,22,deg(Math.min(ta,ta+d)),deg(Math.max(ta,ta+d)),'θ',9).show(na>0&&nb>0&&Math.abs(d)>.05);
  S.setText(st.t1,12,40,`a·b = ${nf(a[0])}·${nf(b[0])} + ${nf(a[1])}·${nf(b[1])} = ${nf(dot,2)}`);
  S.setText(st.t2,12,22,`|a| = ${nf(na,2)}   |b| = ${nf(nb,2)}   cosθ = ${nf(cosT,2)}`);
  S.setText(st.t3,12,6,`a+b = (${nf(a[0]+b[0])}, ${nf(a[1]+b[1])})`);
 }};

/* ---------- D5: sigmoid ---------- */
SC.D5={box:[380,282],dur:1,slow:4,
 params:[{id:'z',label:'z',min:-6,max:6,step:.1,val:1.5,fmt:v=>nf(v,1)}],
 layers:[{id:'der',label:'נגזרת σ′',on:false}],
 tfmt:t=>t>0?'z עובר מ־6− עד 6':'z נבחר ידנית',
 build(S,st){
  const ox=195,yb=108,u=26,hy=150;Object.assign(st,{ox,yb,u,hy});
  S.line(ox-6*u-8,yb,ox+6*u+8,yb,'axis',{},S.gBack);S.line(ox,yb-4,ox,yb+hy+10,'axis',{},S.gBack);
  S.line(ox-6*u,yb+hy,ox+6*u,yb+hy,'dash thin',{},S.gBack);S.line(ox-6*u,yb+hy/2,ox+6*u,yb+hy/2,'dash thin',{},S.gBack);
  [-6,-3,3,6].forEach(k=>S.text(ox+k*u,yb-14,String(k),'lbl muted'));S.text(ox+8,yb-14,'0','lbl muted');
  S.text(ox-6*u-16,yb+hy-4,'1','lbl muted');S.text(ox-6*u-22,yb+hy/2-4,'0.5','lbl muted');S.text(ox-6*u-16,yb-4,'0','lbl muted');
  const c=[],d=[];for(let k=0;k<=120;k++){const z=-6+k/10,s=1/(1+Math.exp(-z));c.push([ox+z*u,yb+s*hy]);d.push([ox+z*u,yb+s*(1-s)*hy])}
  S.path(c,'curve',{},S.gBack);st.der=S.path(d,'curve alt',{},S.gBack);
  st.dot=S.circle(0,0,5,'ball');st.dz=S.dim('zz');st.ds=S.dim('sg');
  st.t1=S.text(12,44,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,28,'','lbl',{'text-anchor':'start'});st.t3=S.text(12,12,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const {ox,yb,u,hy}=st,z=t>0?-6+12*t:P.z,s=1/(1+Math.exp(-z)),d=s*(1-s);
  st.der.style.display=P.layers.der?'':'none';
  S.setCircle(st.dot,ox+z*u,yb+s*hy);
  st.dz.set(ox,yb-34,ox+z*u,yb-34,'z',0,-10).show(Math.abs(z)>.4);
  st.ds.set(ox+z*u+(z>=0?14:-14),yb,ox+z*u+(z>=0?14:-14),yb+s*hy,'σ',z>=0?12:-12,0).show(s>.06);
  S.setText(st.t1,12,44,`z = ${nf(z,1)}     σ(z) = ${nf(s,3)}`);
  S.setText(st.t2,12,28,`σ′(z) = σ·(1−σ) = ${nf(d,3)}`);
  S.setText(st.t3,12,12,Math.abs(z)>4?'רוויה: שיפוע כמעט 0':'אזור ליניארי: שיפוע גדול');
 }};

/* ---------- D6: loss functions ---------- */
SC.D6={box:[380,284],dur:1,slow:1,tfmt:null,
 modes:[{id:'1',label:'y = 1'},{id:'0',label:'y = 0'}],
 params:[{id:'p',label:'חיזוי ŷ',min:.02,max:.98,step:.01,val:.3,fmt:v=>nf(v,2)}],
 layers:[{id:'mse',label:'MSE',on:true},{id:'ce',label:'Cross-Entropy',on:true}],
 build(S,st){
  const x0=40,pw=310,yb=134,u=34;Object.assign(st,{x0,pw,yb,u});
  S.line(x0,yb,x0+pw+6,yb,'axis',{},S.gBack);S.line(x0,yb,x0,yb+4*u+8,'axis',{},S.gBack);
  [0,.5,1].forEach(v=>S.text(x0+v*pw,yb-14,String(v),'lbl muted'));[1,2,3,4].forEach(v=>S.text(x0-12,yb+v*u-4,String(v),'lbl muted'));
  S.text(x0+pw/2,yb-28,'ŷ — החיזוי','lbl muted');
  st.cm=S.path([[0,0]],'curve',{style:'stroke:var(--ink)'},S.gBack);st.cc=S.path([[0,0]],'curve',{style:'stroke:var(--c-v);stroke-dasharray:7 5'},S.gBack);
  st.dm=S.circle(0,0,5,'ball',{style:'fill:var(--ink)'});st.dc=S.circle(0,0,5,'ball',{style:'fill:var(--c-v)'});
  st.err=S.dim('err');st.lm=S.dim('lm');st.lc=S.dim('lc');
  st.t1=S.text(12,48,'','lbl strong',{'text-anchor':'start'});st.t2=S.text(12,30,'','lbl',{'text-anchor':'start',style:'fill:var(--ink)'});st.t3=S.text(12,12,'','lbl',{'text-anchor':'start',style:'fill:var(--c-v)'});
 },
 update(st,t,P,S){
  const {x0,pw,yb,u}=st,y=+P.mode,p=P.p,mse=q=>(q-y)**2,ce=q=>Math.min(4.2,-(y*Math.log(q)+(1-y)*Math.log(1-q)));
  const m=[],c=[];for(let k=1;k<=99;k++){const q=k/100;m.push([x0+q*pw,yb+mse(q)*u]);c.push([x0+q*pw,yb+ce(q)*u])}
  st.cm.setAttribute('points',S.pts(m));st.cc.setAttribute('points',S.pts(c));
  st.cm.style.display=P.layers.mse?'':'none';st.cc.style.display=P.layers.ce?'':'none';
  const X=x0+p*pw;S.setCircle(st.dm,X,yb+mse(p)*u);S.setCircle(st.dc,X,yb+ce(p)*u);
  st.dm.style.display=P.layers.mse?'':'none';st.dc.style.display=P.layers.ce?'':'none';
  st.err.set(x0+y*pw,yb-50,X,yb-50,'|ŷ−y|',0,-10).show(Math.abs(p-y)>.08);
  st.lm.set(X-9,yb,X-9,yb+mse(p)*u,'',0,0).show(P.layers.mse&&mse(p)*u>8);
  st.lc.set(X+9,yb,X+9,yb+ce(p)*u,'',0,0).show(P.layers.ce&&ce(p)*u>8);
  S.setText(st.t1,12,48,`ŷ = ${nf(p,2)}    y = ${y}    |ŷ−y| = ${nf(Math.abs(p-y),2)}`);
  S.setText(st.t2,12,30,`MSE = (ŷ−y)² = ${nf(mse(p),3)}`);
  S.setText(st.t3,12,12,`CE = −[y·ln ŷ + (1−y)·ln(1−ŷ)] = ${nf(ce(p),3)}`);
 }};

/* ---------- D7: neural network forward pass ---------- */
const sgm=z=>1/(1+Math.exp(-z));
const NN={W1:[[.4,-.6],[.9,.2],[-.5,.8]],b1:[.1,0,-.1],W2:[.7,-.4,.6],b2:.05};
function nnCalc(x1,x2,y){const z=NN.W1.map((w,i)=>w[0]*x1+w[1]*x2+NN.b1[i]),h=z.map(sgm),z2=NN.W2.reduce((s,w,i)=>s+w*h[i],NN.b2),yh=sgm(z2);return{z,h,z2,yh,L:(yh-y)**2}}
SC.D7={box:[380,300],dur:5,slow:1.6,
 modes:[{id:'1',label:'y = 1'},{id:'0',label:'y = 0'}],
 params:[{id:'x1',label:'x₁',min:-1,max:1,step:.1,val:1,fmt:v=>nf(v,1)},{id:'x2',label:'x₂',min:-1,max:1,step:.1,val:.5,fmt:v=>nf(v,1)}],
 tfmt:t=>['① קלט → חבויה','② z = W₁x + b₁','③ h = σ(z)','④ חבויה → פלט','⑤ ŷ ומחיר L'][Math.min(4,Math.floor(t))],
 build(S,st){
  const X=[52,190,328],xy=[[X[0],212],[X[0],128]],hy=[[X[1],250],[X[1],170],[X[1],90]],oy=[X[2],170];Object.assign(st,{xy,hy,oy});
  const g1=hot(S,'W1',S.gBack),g2=hot(S,'W2',S.gBack);
  st.w1=[];xy.forEach((a,j)=>hy.forEach((b,i)=>{const w=NN.W1[i][j];st.w1.push(S.line(a[0],a[1],b[0],b[1],'wire '+(w<0?'neg':'pos'),{style:`stroke-width:${(.8+Math.abs(w)*2.6).toFixed(1)}`},g1))}));
  st.w2=hy.map((a,i)=>{const w=NN.W2[i];return S.line(a[0],a[1],oy[0],oy[1],'wire '+(w<0?'neg':'pos'),{style:`stroke-width:${(.8+Math.abs(w)*2.6).toFixed(1)}`},g2)});
  st.pul=[];for(let k=0;k<9;k++)st.pul.push(S.circle(0,0,3.2,'pulse'));
  const gx=hot(S,'xin'),gh=hot(S,'hid'),go=hot(S,'yo');
  st.nx=xy.map(p=>cell0(S,gx,p,'node in'));st.nh=hy.map(p=>cell0(S,gh,p,'node'));st.no=cell0(S,go,oy,'node out');
  S.text(X[0],278,'קלט x','lbl strong');S.text(X[1],278,'שכבה חבויה h','lbl strong');S.text(X[2],278,'פלט ŷ','lbl strong');
  st.lo=S.text(X[2],128,'','lbl strong');st.yl=S.text(X[2],112,'','lbl muted');
  st.p1=S.text(12,58,'','lbl strong',{'text-anchor':'start'});st.p2=S.text(12,38,'','lbl',{'text-anchor':'start'});st.p3=S.text(12,18,'','lbl muted',{'text-anchor':'start'});
 },
 update(st,t,P,S){
  const y=+P.mode,c=nnCalc(P.x1,P.x2,y),x=[P.x1,P.x2],stage=Math.min(4,Math.floor(t)),f=t-Math.floor(t);
  st.nx.forEach((n,j)=>n.set(nf(x[j],1)));
  st.nh.forEach((n,i)=>n.set(stage<1?'':stage<2?nf(c.z[i],2):nf(c.h[i],2)));
  st.no.set(stage<3?'':stage<4?nf(c.z2,2):nf(c.yh,2));
  st.pul.forEach(p=>p.style.display='none');
  let n=0;const pulse=(a,b,pp)=>{const e=st.pul[n++];e.style.display='';S.setCircle(e,lerp(a[0],b[0],pp),lerp(a[1],b[1],pp))};
  if(stage===0)st.xy.forEach(a=>st.hy.forEach(b=>pulse(a,b,ease(f))));
  if(stage===3)st.hy.forEach(a=>pulse(a,st.oy,ease(f)));
  const w=NN.W1[0];
  if(stage<=1){S.setText(st.p1,12,58,'נוירון חבוי 1:');S.setText(st.p2,12,38,`z₁ = ${w[0]}·${nf(x[0],1)} + (${nf(w[1],1)})·${nf(x[1],1)} + ${NN.b1[0]} = ${nf(c.z[0],2)}`);S.setText(st.p3,12,18,'כל נוירון: סכום משוקלל + הטיה (b)')}
  else if(stage===2){S.setText(st.p1,12,58,'הפעלה (סיגמואיד):');S.setText(st.p2,12,38,`h₁ = σ(${nf(c.z[0],2)}) = ${nf(c.h[0],2)}`);S.setText(st.p3,12,18,'מכווץ כל ערך לטווח (0,1)')}
  else if(stage===3){S.setText(st.p1,12,58,'שכבת הפלט:');S.setText(st.p2,12,38,`z₂ = ${NN.W2.map((q,i)=>`${q}·${nf(c.h[i],2)}`).join(' + ')} + ${NN.b2}`);S.setText(st.p3,12,18,`= ${nf(c.z2,2)}`)}
  else{S.setText(st.p1,12,58,`ŷ = σ(${nf(c.z2,2)}) = ${nf(c.yh,3)}`);S.setText(st.p2,12,38,`L = (ŷ−y)² = (${nf(c.yh,3)}−${y})² = ${nf(c.L,3)}`);S.setText(st.p3,12,18,y?'המטרה: ŷ→1, ולכן L קטן':'המטרה: ŷ→0, ולכן L קטן')}
  S.setText(st.lo,328,128,stage>=4?'L = '+nf(c.L,3):'');S.setText(st.yl,328,112,stage>=4?'y = '+y:'');
 }};
function cell0(S,g,p,cls){const c=S.circle(p[0],p[1],19,cls,{},g);const t=S.text(p[0],p[1]-4,'','cv',{},g);return{c,t,set(v){setLabel(t,v)}}}
