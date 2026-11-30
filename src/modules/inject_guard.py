p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/guard.js').read().rstrip('\n'); css=open('/home/claude/exp/guard.css').read().rstrip('\n')
A='// ── 내보내기 후 점검 (PCK)'
if A in s: a=s.index(A); b=s.index('/*GUARD-END*/')+len('/*GUARD-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*EXTRA-END*/')+len('/*EXTRA-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*GUARD-CSS*/' in s: a=s.index('/*GUARD-CSS*/'); b=s.index('/*GUARD-CSS-END*/'); s=s[:a]+'/*GUARD-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*GUARD-CSS*/'+css+'/*GUARD-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('guard injected')
