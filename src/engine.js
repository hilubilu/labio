'use strict';
/* ============ helpers ============ */
const $=(s,r=document)=>r.querySelector(s), $$=(s,r=document)=>[...r.querySelectorAll(s)];
const NS='http://www.w3.org/2000/svg';
const mk=(tag,a={},p)=>{const e=document.createElementNS(NS,tag);for(const k in a)e.setAttribute(k,a[k]);if(p)p.appendChild(e);return e};
const nf=(x,d=2)=>{let s=(+x.toFixed(d)).toString();return s.replace('-','−')};
const rad=d=>d*Math.PI/180, deg=r=>r*180/Math.PI;
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x));
const lerp=(a,b,t)=>a+(b-a)*t;
const store={get(k,d){try{const v=localStorage.getItem(k);return v==null?d:JSON.parse(v)}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};

/* equation helpers: every linked term is a .k span with data-k */
const COLOR={mg:'mg',mg1:'mg',mg2:'mg',N:'N',T:'T',TA:'T',TB:'T2',T1:'T',f:'f',fs:'f',v:'v',vx:'v',vy:'v2',v0:'v',u:'v2',a:'a',aR:'a',a1:'a',a2:'a',F:'F',g:'mg',al:'ang',th:'ang',x:'dim',h:'dim',d:'dim',L:'dim',R:'dim',H:'dim',y:'dim',bar:'dim',cross:'dim',drop:'dim',dist:'dim',same:'dim',
 A:'N',B:'T',C:'f',W1:'N',W2:'T',b1:'f',b2:'f',sig:'v',loss:'mg',x_in:'dim',z:'v2',out:'T'};
const K=(k,t,c)=>`<span class="k" data-k="${k}" style="--kc:var(--c-${c||COLOR[k]||'ink'})">${t}</span>`;
const fr=(n,d)=>`<span class="fr"><span class="n">${n}</span><span class="d">${d}</span></span>`;
const sq=x=>`<span class="sq">√<span class="ov">${x}</span></span>`;
const M=t=>`<span class="m">${t}</span>`;
const EQ=(...rows)=>`<div class="eq">${rows.map(r=>`<div>${r}</div>`).join('')}</div>`;

/* ============ highlight linking (equation <-> diagram) ============ */
function wireLinks(root){
  let pinned=null, flashSet=new Set();
  const toks=e=>(e.dataset.k||'').split(/\s+/).filter(Boolean);
  const apply=(extra)=>{
    const keys=new Set([...flashSet]); if(pinned)pinned.forEach(k=>keys.add(k)); if(extra)extra.forEach(k=>keys.add(k));
    $$('[data-k]',root).forEach(e=>e.classList.toggle('hl',toks(e).some(k=>keys.has(k))));
    root.classList.toggle('linking',keys.size>0);
  };
  root.addEventListener('pointerover',e=>{if(e.pointerType!=='mouse')return;const k=e.target.closest&&e.target.closest('[data-k]');if(k)apply(toks(k))});
  root.addEventListener('pointerout',e=>{if(e.pointerType!=='mouse')return;apply()});
  root.addEventListener('click',e=>{const k=e.target.closest&&e.target.closest('[data-k]');if(!k)return;const t=toks(k);pinned=pinned&&pinned.join(' ')===t.join(' ')?null:t;apply()});
  root.flash=(keys,ms=2600)=>{flashSet=new Set(keys||[]);apply();clearTimeout(root._ft);root._ft=setTimeout(()=>{flashSet=new Set();apply()},ms)};
  root.unpin=()=>{pinned=null;flashSet=new Set();apply()};
  root.refreshLinks=apply;
}

/* ============ SVG scene toolkit (y axis points UP) ============ */
function setLabel(tx,text){
  tx.textContent='';
  let str=String(text);
  if(/[\u0590-\u05FF]/.test(str)){str=str.replace(/[^\u0590-\u05FF\s]*[A-Za-z0-9=<>+\u2212\u00D7\u00B7\u221A\u03A3][^\u0590-\u05FF\s]*(?:\s+[^\u0590-\u05FF\s]*[A-Za-z0-9=<>+\u2212\u00D7\u00B7\u221A\u03A3][^\u0590-\u05FF\s]*)*/g,r=>'\u2066'+r+'\u2069')}
  const re=/_\{([^}]+)\}|_([A-Za-z0-9]+)/g;let last=0,m;
  const LX=document.body.classList.contains('lx');
  const add=(t,sub)=>{if(!t)return;
    if(LX&&!sub){t.split(/([A-Za-z][A-Za-z0-9\u2032']*)/).forEach(p=>{if(!p)return;const isv=/^[A-Za-z]/.test(p);const e=mk('tspan',isv&&p.length<=2&&!/^(Hz|cm|km|ms|kg|mm|ln|dx|dy)$/.test(p)?{'font-style':'italic'}:{},tx);e.textContent=p});return}
    const e=mk('tspan',sub?{dy:3,'font-size':'72%'}:{},tx);e.textContent=t;if(sub){const r=mk('tspan',{dy:-3,'font-size':'100%'},tx);r.textContent='\u200b'}};
  while((m=re.exec(str))){add(str.slice(last,m.index));add(m[1]||m[2],true);last=m.index+m[0].length}
  add(str.slice(last));
}
class Scn{
  constructor(svg,W,H){
    this.svg=svg;this.W=W;this.H=H;
    const d=mk('defs',{},svg);
    const p=mk('pattern',{id:'hatch',width:6,height:6,patternUnits:'userSpaceOnUse',patternTransform:'rotate(45)'},d);
    mk('line',{x1:0,y1:0,x2:0,y2:6,style:'stroke:var(--muted);stroke-width:1.2;opacity:.55'},p);
    const p2=mk('pattern',{id:'gridp',width:6,height:6,patternUnits:'userSpaceOnUse'},d);
    mk('rect',{width:6,height:6,fill:'none'},p2);
    this.gBack=mk('g',{},svg);this.gMain=mk('g',{},svg);this.gTop=mk('g',{},svg);
  }
  Y(y){return this.H-y}
  line(x1,y1,x2,y2,cls='st',a={},p){return mk('line',{x1,y1:this.Y(y1),x2,y2:this.Y(y2),class:cls,...a},p||this.gMain)}
  setLine(e,x1,y1,x2,y2){e.setAttribute('x1',x1);e.setAttribute('y1',this.Y(y1));e.setAttribute('x2',x2);e.setAttribute('y2',this.Y(y2))}
  pts(a){return a.map(p=>p[0].toFixed(1)+','+this.Y(p[1]).toFixed(1)).join(' ')}
  poly(a,cls='st',at={},p){return mk('polygon',{points:this.pts(a),class:cls,...at},p||this.gMain)}
  setPoly(e,a){e.setAttribute('points',this.pts(a))}
  path(a,cls='st',at={},p){return mk('polyline',{points:this.pts(a),class:cls,fill:'none',...at},p||this.gMain)}
  circle(cx,cy,r,cls='obj',at={},p){return mk('circle',{cx,cy:this.Y(cy),r,class:cls,...at},p||this.gMain)}
  setCircle(e,cx,cy){e.setAttribute('cx',cx);e.setAttribute('cy',this.Y(cy))}
  rect(x,y,w,hh,cls='obj',at={},p){return mk('rect',{x,y:this.Y(y+hh),width:w,height:hh,class:cls,...at},p||this.gMain)}
  text(x,y,t,cls='lbl',at={},p){const e=mk('text',{x,y:this.Y(y),class:cls,...at},p||this.gTop);setLabel(e,t);return e}
  setText(e,x,y,t){e.setAttribute('x',x);e.setAttribute('y',this.Y(y));if(t!=null)setLabel(e,t)}
  setMv(e,x,y,t){const W=this.W,H=this.H;x=clamp(x,12,W-12);y=clamp(y,8,H-14);e._mv=1;e._bx=x;e._by=y;this.setText(e,x,y,t)}
  declutter(){
    const svg=this.svg,sr=svg.getBoundingClientRect(),sc=sr.width/this.W;if(!sc)return;
    const all=[...svg.querySelectorAll('text')].filter(t=>t.textContent.trim());
    const rc=new Map();
    for(const t of all){if(t._mv){const o=t._o||[0,0];t.setAttribute('x',t._bx+o[0]);t.setAttribute('y',this.Y(t._by)+o[1])}}
    for(const t of all){const r=t.getBoundingClientRect();if(r.width>0)rc.set(t,{l:r.left,r:r.right,t:r.top,b:r.bottom})}
    const hit=(a,b)=>Math.min(a.r,b.r)-Math.max(a.l,b.l)>1&&Math.min(a.b,b.b)-Math.max(a.t,b.t)>2;
    const sh=(r,dx,dy)=>({l:r.l+dx*sc,r:r.r+dx*sc,t:r.t+dy*sc,b:r.b+dy*sc});
    const bad=(m,r)=>{for(const [o,q] of rc){if(o!==m&&hit(r,q))return true}return false};
    const inb=(r)=>r.l>=sr.left-1&&r.r<=sr.right+1&&r.t>=sr.top-1&&r.b<=sr.bottom+1;
    const C=[[0,-12],[0,12],[14,0],[-14,0],[14,-12],[-14,-12],[14,12],[-14,12],[0,-24],[0,24],[26,0],[-26,0],[26,-14],[-26,-14],[26,14],[-26,14],[0,-36],[0,36]];
    for(const m of all){if(!m._mv||!rc.has(m))continue;const r=rc.get(m);if(!bad(m,r)&&inb(r))continue;
      const po=m._o||[0,0];let placed=false;
      for(const [dx,dy] of [[0,0],...C]){const ex=dx-po[0],ey=dy-po[1],q=sh(r,ex,ey);if(inb(q)&&!bad(m,q)){m.setAttribute('x',m._bx+dx);m.setAttribute('y',this.Y(m._by)+dy);m._o=[dx,dy];rc.set(m,q);placed=true;break}}
      if(!placed){m._o=po}}
  }
  ground(y,x1,x2,depth=14){this.rect(x1,y-depth,x2-x1,depth,'hatchfill',{},this.gBack);this.line(x1,y,x2,y,'ground',{},this.gBack)}
  arrow(key,label,o={}){
    const g=mk('g',{class:'arw','data-k':key,style:`color:var(--c-${COLOR[key]||'ink'})`},this.gTop);
    if(o.color)g.style.color=`var(--c-${o.color})`;
    const hit=mk('line',{class:'hit'},g),ln=mk('line',{class:'main'},g),hd=mk('polygon',{},g),tx=mk('text',{class:'lbl alab'},g);
    if(label!=null)setLabel(tx,label);
    const S=this;
    const A={g,tx,set(x1,y1,x2,y2,lx=o.lx||0,ly=o.ly||0){
      const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy);
      if(L<3){A._off=true;g.style.display='none';return A}
      A._off=false;g.style.display='';
      const ux=dx/L,uy=dy/L,hs=Math.min(8,L*.5),bx=x2-ux*hs,by=y2-uy*hs,px=-uy*hs*.42,py=ux*hs*.42;
      for(const e of[hit,ln])S.setLine(e,x1,y1,bx,by);
      hd.setAttribute('points',S.pts([[x2,y2],[bx+px,by+py],[bx-px,by-py]]));
      S.setMv(tx,x2+ux*11+lx,y2+uy*11+ly-3);
      return A},
      show(b){g.style.display=b&&!A._off?'':'none';return A}};
    return A}
  dim(key,o={}){
    const g=mk('g',{class:'dim','data-k':key,style:'color:var(--c-dim)'},this.gTop);
    const hit=mk('line',{class:'hit'},g),ln=mk('line',{class:'main'},g),t1=mk('line',{class:'main'},g),t2=mk('line',{class:'main'},g),tx=mk('text',{class:'lbl dlab'},g);
    const S=this;
    const D={g,set(x1,y1,x2,y2,text,lx=0,ly=0){
      const dx=x2-x1,dy=y2-y1,L=Math.hypot(dx,dy)||1,px=-dy/L*4,py=dx/L*4;
      for(const e of[hit,ln])S.setLine(e,x1,y1,x2,y2);
      S.setLine(t1,x1+px,y1+py,x1-px,y1-py);S.setLine(t2,x2+px,y2+py,x2-px,y2-py);
      S.setMv(tx,(x1+x2)/2+lx,(y1+y2)/2+ly,text);return D},
      show(b){g.style.display=b?'':'none';return D}};
    return D}
  arc(key,o={}){
    const g=mk('g',{class:'angle','data-k':key,style:'color:var(--c-ang)'},this.gTop);
    const hit=mk('polyline',{class:'hit',fill:'none'},g),pl=mk('polyline',{class:'main',fill:'none'},g),tx=mk('text',{class:'lbl'},g);
    const S=this;
    const A={g,set(cx,cy,r,a1,a2,label,lr=12){
      const n=14,a=[];for(let i=0;i<=n;i++){const t=rad(lerp(a1,a2,i/n));a.push([cx+r*Math.cos(t),cy+r*Math.sin(t)])}
      const pts=S.pts(a);hit.setAttribute('points',pts);pl.setAttribute('points',pts);
      const m=rad((a1+a2)/2);S.setMv(tx,cx+(r+lr)*Math.cos(m),cy+(r+lr)*Math.sin(m)-3,label);return A},
      show(b){g.style.display=b?'':'none';return A}};
    return A}
  spring(x1,x2,y,n=8,amp=7,cls='st'){
    const e=mk('polyline',{class:cls,fill:'none'},this.gMain);
    return {e,set:(a,b,yy=y)=>{const pts=[[a,yy]];for(let i=0;i<n;i++)pts.push([a+(b-a)*(i+.5)/n,yy+(i%2?amp:-amp)]);pts.push([b,yy]);e.setAttribute('points',this.pts(pts))}}}
}

/* ============ scene player ============ */
/* def: {box:[W,H], dur:number|fn(P), slow:number, modes:[{id,label}], params:[{id,label,min,max,step,val,fmt}], layers:[{id,label,on}],
         build(S,st), update(st,t,P), tfmt(t) } */
function mountScene(host,def,root){
  host.classList.add('scene');
  const [W,H]=def.box;
  host.innerHTML=`<div class="scn-wrap"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="שרטוט מונפש"></svg></div>
   <div class="ctrl"><button class="play" type="button" aria-label="נגן"><svg viewBox="0 0 24 24" width="18" height="18"><path class="ic" d="M7 4l13 8-13 8z"/></svg><span>נגן</span></button>
   <input class="seek" type="range" min="0" max="1000" value="0" aria-label="ציר זמן"><output class="tro"></output></div>
   <div class="opts"></div>`;
  const svg=$('svg',host),S=new Scn(svg,W,H),st={};
  const P={mode:def.modes?def.modes[0].id:null,layers:{}};
  (def.layers||[]).forEach(l=>P.layers[l.id]=l.on!==false);
  (def.params||[]).forEach(p=>P[p.id]=p.val);
  def.build(S,st,P);
  const opts=$('.opts',host);
  if(def.modes&&def.modes.length>1){
    const seg=document.createElement('div');seg.className='seg';
    def.modes.forEach(m=>{const b=document.createElement('button');b.type='button';b.textContent=m.label;b.dataset.m=m.id;b.onclick=()=>api.set({mode:m.id});seg.appendChild(b)});
    opts.appendChild(seg)}
  (def.params||[]).forEach(p=>{
    const l=document.createElement('label');l.className='par';
    l.innerHTML=`<span>${p.label}</span><input type="range" min="${p.min}" max="${p.max}" step="${p.step}" value="${p.val}" id="${'p_'+Math.random().toString(36).slice(2,7)}"><output></output>`;
    const inp=$('input',l),out=$('output',l);
    const upd=()=>{out.textContent=p.fmt?p.fmt(+inp.value):inp.value};
    inp.oninput=()=>{P[p.id]=+inp.value;upd();paint()};upd();
    p._inp=inp;p._upd=upd;opts.appendChild(l)});
  if(def.layers&&def.layers.length){
    const lw=document.createElement('div');lw.className='lyr';
    def.layers.forEach(l=>{const lb=document.createElement('label');lb.innerHTML=`<input type="checkbox" ${l.on!==false?'checked':''}><span>${l.label}</span>`;
      $('input',lb).onchange=e=>{P.layers[l.id]=e.target.checked;paint()};lw.appendChild(lb)});
    opts.appendChild(lw)}
  let t=0,playing=false,raf=0,last=0,vis=0;
  const durOf=()=>typeof def.dur==='function'?def.dur(P):def.dur;
  const slowOf=()=>typeof def.slow==='function'?def.slow(P):(def.slow||1);
  const seek=$('.seek',host),tro=$('.tro',host),pb=$('.play',host);
  let dcT=0;
  function paint(fast){
    const d=durOf();t=clamp(t,0,d);seek.value=Math.round(t/d*1000);
    tro.textContent=def.tfmt===null?'':(def.tfmt?def.tfmt(t,P):'t = '+nf(t,2)+' s');
    $$('.seg button',host).forEach(b=>b.classList.toggle('on',b.dataset.m===P.mode));
    def.update(st,t,P,S);
    const now=performance.now();if(!fast||now-dcT>90){S.declutter();dcT=now}
  }
  function stop(){playing=false;cancelAnimationFrame(raf);pb.classList.remove('is-playing');$('span',pb).textContent='נגן';$('.ic',pb).setAttribute('d','M7 4l13 8-13 8z')}
  function loop(ts){
    if(!playing)return;
    const dt=Math.min(.05,(ts-last)/1000);last=ts;
    t+=dt/slowOf();
    if(t>=durOf()){t=durOf();paint();stop();return}
    paint(true);raf=requestAnimationFrame(loop)}
  function play(){
    if(playing){stop();return}
    if(t>=durOf()-1e-6)t=0;
    playing=true;last=performance.now();pb.classList.add('is-playing');$('span',pb).textContent='השהה';$('.ic',pb).setAttribute('d','M6 4h4v16H6zM14 4h4v16h-4z');
    raf=requestAnimationFrame(loop)}
  pb.onclick=play;
  seek.oninput=()=>{stop();t=seek.value/1000*durOf();paint()};
  const api={P,S,st,
    set(o={},tt){
      stop();
      if(o.mode!=null)P.mode=o.mode;
      if(o.params)for(const k in o.params){P[k]=o.params[k];const p=(def.params||[]).find(q=>q.id===k);if(p){p._inp.value=o.params[k];p._upd()}}
      if(o.layers)for(const k in o.layers){P.layers[k]=o.layers[k];}
      if(o.layers)$$('.lyr input',host).forEach((c,i)=>{c.checked=P.layers[def.layers[i].id]});
      if(tt!=null)t=tt==='end'?durOf():tt==='start'?0:tt;
      paint()},
    play,stop};
  /* save battery/CPU: pause when scrolled away or tab hidden */
  if('IntersectionObserver' in window){new IntersectionObserver(es=>{vis=es[0].isIntersecting;if(!vis&&playing)stop()},{threshold:0}).observe(host)}
  document.addEventListener('visibilitychange',()=>{if(document.hidden&&playing)stop()});
  /* static scenes: no play bar when time changes nothing */
  (function(){const d=durOf();if(!(d>0))return;const keep=t;t=0;def.update(st,0,P,S);const a=svg.innerHTML;t=d*.5;def.update(st,d*.5,P,S);const b=svg.innerHTML;t=keep;
    if(a===b){$('.ctrl',host).hidden=true;host.classList.add('static')}})();
  /* direct manipulation: drag on the drawing sets the main parameter */
  if(def.drag){
    const dg=def.drag,pr=(def.params||[]).find(q=>q.id===dg.id),wrap=$('.scn-wrap',host);
    if(pr){
      const lab=pr._inp.closest('label');lab.hidden=true;
      const hint=document.createElement('div');hint.className='draghint';hint.textContent='גררו על השרטוט כדי לשנות';opts.insertBefore(hint,opts.firstChild);
      wrap.classList.add('draggable');wrap.style.touchAction=dg.axis==='y'||dg.angle?'none':'pan-y';
      let on=false;
      const setFromEvent=ev=>{const m=svg.getScreenCTM();if(!m)return;const pt=svg.createSVGPoint();pt.x=ev.clientX;pt.y=ev.clientY;const q=pt.matrixTransform(m.inverse());
        let v=dg.fromPt(q.x,S.Y(q.y),P,st);if(v==null||isNaN(v))return;v=clamp(Math.round(v/pr.step)*pr.step,pr.min,pr.max);v=+v.toFixed(6);
        if(v!==P[dg.id]){P[dg.id]=v;pr._inp.value=v;pr._upd();stop();paint(true)}};
      wrap.addEventListener('pointerdown',ev=>{on=true;try{wrap.setPointerCapture(ev.pointerId)}catch(_){ }setFromEvent(ev)});
      wrap.addEventListener('pointermove',ev=>{if(on)setFromEvent(ev)});
      ['pointerup','pointercancel'].forEach(n=>wrap.addEventListener(n,()=>{on=false}));
    }
  }
  paint();
  return api;
}
