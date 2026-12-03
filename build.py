import os,sys,glob
A='src/'
rd=lambda f:open(A+f,encoding='utf8').read()
scripts=['engine.js','scenes_a.js','scenes_b.js','scenes_c.js','scenes_d.js','scenes_e.js']
data=[f for f in ['data_a.js','data_b.js','data_c.js','data_d.js','data_cs.js','data_f.js'] if os.path.exists(A+f)]
js_scenes='\n'.join(rd(f) for f in scripts)
css=rd('style.css')
fonts='<link rel="stylesheet" href="https://fonts.googleapis.com/css2?family=Rubik:wght@400;500;600;700;800&family=Heebo:wght@400;500;700&family=Noto+Serif:ital,wght@0,400;0,600;1,400&display=swap">'
head=f'<title>בגרות ויזואלית</title>\n<meta name="claude:viewport-fit-sides" content="cover">\n{fonts}\n<style>\n{css}\n</style>\n'
body='''<div class="wrap"><header class="top"><div class="logo">∑</div><h1>בגרות ויזואלית</h1><div class="sp"></div><button id="theme" type="button" class="icon-btn" aria-label="מצב כהה או בהיר">◐</button></header>
<main id="app"></main><p class="foot">g = 10 m/s² בכל החישובים. שאלות הבגרות לקוחות מחוברת שאלות בגרות במכניקה.</p></div>
<nav class="tabs" role="tablist"><button type="button" role="tab" data-t="phys" aria-selected="true"><span class="gl">⚛</span>פיזיקה</button><button type="button" role="tab" data-t="cs" aria-selected="false"><span class="gl">&lt;/&gt;</span>מדעי המחשב</button></nav>
'''
full_js='\n'.join([js_scenes]+[rd(f) for f in data]+[rd('ui.js')])
frag=head+body+'<script>\n'+full_js+'\n</script>\n'
open('index.html','w',encoding='utf8').write('<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">'+frag+'</html>')
print('built index.html')
