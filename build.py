import os,sys,glob
A='src/'
rd=lambda f:open(A+f,encoding='utf8').read()
scripts=['engine.js','scenes_a.js','scenes_b.js','scenes_c.js','scenes_d.js','scenes_e.js','scenes_s.js']+[f for f in ['scenes_c2.js','scenes_l.js','scenes_w.js','scenes_m.js','scenes_e2.js','scenes_x.js','scenes_g.js'] if os.path.exists(A+f)]
data=[f for f in ['data_a.js','data_b.js','data_c.js','data_d.js','data_cs.js','data_s.js','data_f.js','data_c2.js','data_l.js','data_w.js','data_m.js','data_e2.js','data_x.js','data_g.js'] if os.path.exists(A+f)]
js_scenes='\n'.join(rd(f) for f in scripts)
css=rd('style.css')
fonts='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&family=Heebo:wght@400;500;700&family=Noto+Serif:ital,wght@0,400;0,600;1,400&display=swap">'
head=f'<title>בגרות ויזואלית</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n{fonts}\n<style>\n{css}\n</style>\n'
body='''<div id="splash" role="status" aria-label="טוען"><svg viewBox="0 0 220 130" width="220" height="130" aria-hidden="true">
<g class="sw"><path d="M30,35 L110,25 M30,35 L110,65 M30,35 L110,105 M30,95 L110,25 M30,95 L110,65 M30,95 L110,105 M110,25 L190,65 M110,65 L190,65 M110,105 L190,65"/></g>
<circle class="sn n1" cx="30" cy="35" r="11"/><circle class="sn n1" cx="30" cy="95" r="11"/>
<circle class="sn n2" cx="110" cy="25" r="11"/><circle class="sn n2" cx="110" cy="65" r="11"/><circle class="sn n2" cx="110" cy="105" r="11"/>
<circle class="sn n3" cx="190" cy="65" r="14"/><circle class="sp" r="4" cx="30" cy="35"/></svg>
<div class="st">בגרות ויזואלית</div><div class="ss">לומדים דבר אחד בכל פעם</div></div><div class="wrap"><header class="top"><a class="logo" href="#home" aria-label="מסך הבית">∑</a><h1><a class="hl" href="#home">בגרות ויזואלית</a></h1><div class="sp"></div><button id="theme" type="button" class="icon-btn" aria-label="מצב כהה או בהיר">◐</button></header>
<main id="app"></main><p class="foot">g = 10 m/s² בכל החישובים. שאלות הבגרות לקוחות מחוברת שאלות בגרות במכניקה.</p></div>
<nav class="tabs" role="tablist"><button type="button" role="tab" data-t="phys" aria-selected="true"><span class="gl"><svg class="ico" viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="1.6" fill="currentColor"/><ellipse cx="12" cy="12" rx="10" ry="4"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="10" ry="4" transform="rotate(120 12 12)"/></svg></span>פיזיקה</button><button type="button" role="tab" data-t="math" aria-selected="false"><span class="gl">π</span>מתמטיקה</button><button type="button" role="tab" data-t="cs" aria-selected="false"><span class="gl">&lt;/&gt;</span>מדעי המחשב</button></nav>
'''
full_js='\n'.join([js_scenes]+[rd(f) for f in data]+[rd('deck.js'),rd('lessons.js'),rd('ui.js')])
frag=head+body+'<script>\n'+full_js+'\n</script>\n'
import os;os.makedirs('dist',exist_ok=True);open('dist/fragment.html','w',encoding='utf8').write(frag)
open('index.html','w',encoding='utf8').write('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+frag+'</html>')
# scene harness
h=head+'<div id="h" style="padding:8px"></div><script>\n'+js_scenes+'''
const H=document.getElementById('h');
const want=(new URLSearchParams(location.search).get('s')||'').split(',').filter(Boolean);
(want.length?want:Object.keys(SC)).forEach(k=>{const def=SC[k];
  const modes=def.modes?def.modes.map(m=>m.id):[null];
  modes.forEach(m=>{[0,.5,1].forEach(f=>{const d=document.createElement('div');d.style.cssText='display:inline-block;width:380px;margin:4px;vertical-align:top';d.className='stage free';d.dataset.k=k;d.dataset.m=m;d.dataset.f=f;
   const w=document.createElement('div');w.className='root';w.style.display='inline-block';w.appendChild(d);H.appendChild(w);
   const api=mountScene(d,def,w);wireLinks(w);const o=m?{mode:m}:{};const dur=typeof def.dur==='function'?def.dur(api.P):def.dur;api.set(o,f*dur*(f==1?.999:1));window['api_'+k+'_'+m+'_'+f]=api})})});
</script>'''
open('dist/scenes.html','w',encoding='utf8').write('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+h+'</html>')
print('built',len(frag)//1024,'KB')
