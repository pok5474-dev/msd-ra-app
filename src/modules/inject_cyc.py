import json
p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/cycle.js').read().rstrip('\n'); css=open('/home/claude/exp/cycle.css').read().rstrip('\n')
js=js.replace('/*TPL-AUTO*/null/*TPL-AUTO-END*/','/*TPL-AUTO*/'+open('/home/claude/exp/tpl_auto.json').read().replace('</','<\\/')+'/*TPL-AUTO-END*/')
A='// ── ① 업종 틀로 시작 (TPL)'
if A in s: a=s.index(A); b=s.index('/*CYC-END*/')+len('/*CYC-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*SLIM-END*/')+len('/*SLIM-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*CYC-CSS*/' in s: a=s.index('/*CYC-CSS*/'); b=s.index('/*CYC-CSS-END*/'); s=s[:a]+'/*CYC-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*CYC-CSS*/'+css+'/*CYC-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('cyc injected')
