p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/posewiz.js').read().rstrip('\n'); css=open('/home/claude/exp/posewiz.css').read().rstrip('\n')
A='// ── 자세 분석 (시험) (POSE)'
if A in s: a=s.index(A); b=s.index('/*POSE-END*/')+len('/*POSE-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*OPS-END*/')+len('/*OPS-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*POSE-CSS*/' in s: a=s.index('/*POSE-CSS*/'); b=s.index('/*POSE-CSS-END*/'); s=s[:a]+'/*POSE-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*POSE-CSS*/'+css+'/*POSE-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('pose injected')
