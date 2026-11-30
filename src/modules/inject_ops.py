p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/ops.js').read().rstrip('\n'); css=open('/home/claude/exp/ops.css').read().rstrip('\n')
A='// ── 운영 보강 (OPS)'
if A in s: a=s.index(A); b=s.index('/*OPS-END*/')+len('/*OPS-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*RPDF-END*/')+len('/*RPDF-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*OPS-CSS*/' in s: a=s.index('/*OPS-CSS*/'); b=s.index('/*OPS-CSS-END*/'); s=s[:a]+'/*OPS-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*OPS-CSS*/'+css+'/*OPS-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('ops injected')
