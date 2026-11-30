p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/fieldplus.js').read().rstrip('\n'); css=open('/home/claude/exp/fieldplus.css').read().rstrip('\n')
A='// ── ⑦ TBM 간편 기록 (TQ)'
if A in s: a=s.index(A); b=s.index('/*FP-END*/')+len('/*FP-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*NW-END*/')+len('/*NW-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*FP-CSS*/' in s: a=s.index('/*FP-CSS*/'); b=s.index('/*FP-CSS-END*/'); s=s[:a]+'/*FP-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*FP-CSS*/'+css+'/*FP-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('fp injected')
