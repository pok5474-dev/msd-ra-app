p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/sync.js').read().rstrip('\n'); css=open('/home/claude/exp/sync.css').read().rstrip('\n')
A='// ── ② 변경분 주고받기 (SYNC)'
if A in s: a=s.index(A); b=s.index('/*SYNC-END*/')+len('/*SYNC-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*STORE-END*/')+len('/*STORE-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*SYNC-CSS*/' in s: a=s.index('/*SYNC-CSS*/'); b=s.index('/*SYNC-CSS-END*/'); s=s[:a]+'/*SYNC-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*SYNC-CSS*/'+css+'/*SYNC-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('sync injected')
