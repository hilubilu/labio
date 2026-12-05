'use strict';
/* ===== LaTeX -> MathML renderer (native fractions, root roofs, super/subscripts) + raw-text-to-LaTeX normaliser ===== */
const MML=(()=>{
  const SUPM={'⁰':'0','¹':'1','²':'2','³':'3','⁴':'4','⁵':'5','⁶':'6','⁷':'7','⁸':'8','⁹':'9','⁺':'+','⁻':'-','ⁿ':'n','ᵏ':'k'},SUBM={'₀':'0','₁':'1','₂':'2','₃':'3','₄':'4','₅':'5','₆':'6','₇':'7','₈':'8','₉':'9','ₙ':'n','ₖ':'k','₊':'+','₋':'-'};
  const SYM={'·':'\\cdot ','•':'\\cdot ','×':'\\times ','÷':'\\div ','⟹':'\\Rightarrow ','⟺':'\\Leftrightarrow ','→':'\\to ','≥':'\\ge ','≤':'\\le ','≠':'\\ne ','∞':'\\infty ','π':'\\pi ','Σ':'\\sum ','∑':'\\sum ','∫':'\\int ','′':"'",'°':'^{\\circ}','∧':'\\wedge ','∈':'\\in ','∪':'\\cup ','∩':'\\cap ','−':'-','α':'\\alpha ','β':'\\beta ','γ':'\\gamma ','δ':'\\delta ','θ':'\\theta ','λ':'\\lambda ','μ':'\\mu ','ω':'\\omega ','φ':'\\varphi ','≈':'\\approx ','±':'\\pm ','⟸':'\\Leftarrow '};
  const TOK='(?:\\\\sqrt(?:\\[[^\\]]*\\])?\\{(?:[^{}]|\\{[^{}]*\\})*\\}|[A-Za-z0-9.]+(?:\\^\\{[^{}]*\\})?(?:_\\{[^{}]*\\})?(?:\\([^()]*\\))?|\\([^()]*(?:\\([^()]*\\)[^()]*)*\\))';
  const FR=new RegExp('('+TOK+')\\s?/\\s?('+TOK+')');
  const strip=x=>{if(x[0]!=='('||x[x.length-1]!==')')return x;let d=0;for(let j=0;j<x.length;j++){if(x[j]==='(')d++;else if(x[j]===')'&&--d===0&&j<x.length-1)return x}return x.slice(1,-1)};
  function raw2tex(s){
    s=s.replace(/[⁰¹²³⁴-⁹⁺⁻ⁿᵏ]+/g,m=>'^{'+[...m].map(c=>SUPM[c]).join('')+'}').replace(/[₀-₉ₙₖ₊₋]+/g,m=>'_{'+[...m].map(c=>SUBM[c]).join('')+'}');
    for(let g=0;g<8;g++){const k=s.search(/[√∛]/);if(k<0)break;const cube=s[k]==='∛',r=s.slice(k+1);let inner,len;
      if(r[0]==='('){let d=0,j=0;for(;j<r.length;j++){if(r[j]==='(')d++;else if(r[j]===')'&&--d===0)break}inner=r.slice(1,j);len=j+1}
      else{const m=r.match(/^[A-Za-z0-9.]+(?:\^\{[^{}]*\})?/);inner=m?m[0]:'';len=inner.length}
      s=s.slice(0,k)+(cube?'\\sqrt[3]{':'\\sqrt{')+inner+'}'+r.slice(len)}
    for(let g=0;g<6&&FR.test(s);g++)s=s.replace(FR,(m,a,b)=>'\\frac{'+strip(a)+'}{'+strip(b)+'}');
    s=s.replace(/[·•×÷⟹⟺⟸→≥≤≠∞πΣ∑∫′°∧∈∪∩−αβγδθλμωφ≈±]/g,c=>SYM[c]||c);
    if(/\\int/.test(s))s=s.replace(/(\S)\s+(d[xtu])(?![A-Za-z])/g,'$1\\,$2');
    s=s.replace(/\b(sin|cos|tan|cot|ln|log|lim|max|min)\b/g,'\\$1 ').replace(/\\lim\s+([A-Za-z])\s*\\to\s*(-?\\?[A-Za-z0-9]+)\s*/g,'\\lim_{$1 \\to $2} ');
    return s}
  const GREEK={alpha:'α',beta:'β',gamma:'γ',delta:'δ',theta:'θ',lambda:'λ',mu:'μ',omega:'ω',varphi:'φ',pi:'π'},OPS={cdot:'·',times:'×',div:'÷',Rightarrow:'⟹',Leftrightarrow:'⟺',Leftarrow:'⟸',to:'→',ge:'≥',le:'≤',ne:'≠',pm:'±',approx:'≈',wedge:'∧',in:'∈',cup:'∪',cap:'∩',circ:'°',sum:'∑',int:'∫'},FUN=['sin','cos','tan','cot','ln','log','lim','max','min'];
  const esc=x=>x.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');
  function tex2mml(t){
    let i=0;const ws=()=>{while(i<t.length&&/\s/.test(t[i]))i++};
    const row=a=>a.length===1?a[0]:'<mrow>'+a.join('')+'</mrow>';
    const seq=stop=>{const o=[];while(i<t.length&&t[i]!==stop){const a=atom();if(a)o.push(a)}return o};
    const group=()=>{i++;const r=seq('}');i++;return row(r)};
    const arg=()=>{ws();return t[i]==='{'?group():(base()||'<mrow></mrow>')};
    function base(){ws();if(i>=t.length)return'';const c=t[i];
      if(/[0-9]/.test(c)||(c==='.'&&/[0-9]/.test(t[i+1]||''))){const m=t.slice(i).match(/^[0-9]*\.?[0-9]+|^[0-9]+/);i+=m[0].length;return'<mn>'+m[0]+'</mn>'}
      if(/[A-Za-z]/.test(c)){i++;return'<mi mathvariant="normal">'+c+'</mi>'}
      if(c==='{')return group();
      if(c==='\\'){i++;const m=t.slice(i).match(/^[A-Za-z]+|^./);const n=m[0];i+=n.length;
        if(n==='frac'){const a=arg(),b=arg();return'<mfrac>'+a+b+'</mfrac>'}
        if(n==='sqrt'){ws();if(t[i]==='['){const j=t.indexOf(']',i);const idx=t.slice(i+1,j);i=j+1;return'<mroot>'+arg()+'<mn>'+idx+'</mn></mroot>'}return'<msqrt>'+arg()+'</msqrt>'}
        if(n==='text'){const a=group();return a.replace(/<[^>]+>/g,'')?'<mtext>'+a.replace(/<[^>]+>/g,'')+'</mtext>':''}
        if(n==='left'||n==='right'){ws();const d=t[i++]||'';return d==='.'?'':'<mo>'+esc(d)+'</mo>'}
        if(n===',')return'<mspace width="0.22em"></mspace>';if(n===' '||n===';'||n==='!')return'';
        if(GREEK[n])return'<mi mathvariant="normal">'+GREEK[n]+'</mi>';
        if(n==='infty')return'<mi>∞</mi>';
        if(FUN.includes(n))return'<mi mathvariant="normal" class="fn">'+n+'</mi>';
        if(OPS[n])return(n==='int'||n==='sum')?'<mo largeop="true" movablelimits="false">'+OPS[n]+'</mo>':'<mo>'+OPS[n]+'</mo>';
        return'<mi>'+esc(n)+'</mi>'}
      i++;return'<mo>'+esc(c)+'</mo>'}
    function atom(){let b=base();if(!b)return'';ws();let sub='',sup='';
      while(t[i]==='^'||t[i]==='_'){const k=t[i++];const a=arg();if(k==='^')sup=a;else sub=a;ws()}
      const big=/^<mo[^>]*>[∑∫]<\/mo>$/.test(b)||/>lim</.test(b);
      if(sub&&sup)return(big&&/>∑</.test(b)?'<munderover>':'<msubsup>')+b+sub+sup+(big&&/>∑</.test(b)?'</munderover>':'</msubsup>');
      if(sub)return(/>lim</.test(b)?'<munder>':'<msub>')+b+sub+(/>lim</.test(b)?'</munder>':'</msub>');
      if(sup)return'<msup>'+b+sup+'</msup>';return b}
    const out=seq('');const big=/\\(int|sum|lim)/.test(t);return'<math dir="ltr"'+(big?' display="block"':'')+'><mrow>'+out.join('')+'</mrow></math>'}
  return{raw2tex,tex2mml,render:s=>tex2mml(raw2tex(s))};
})();
