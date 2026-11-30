p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/todo.js').read().rstrip('\n'); css=open('/home/claude/exp/todo.css').read().rstrip('\n')
A='// ── ④ 오늘 할 일 (TODO)'
if A in s: a=s.index(A); b=s.index('/*TODO-END*/')+len('/*TODO-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*SYNC-END*/')+len('/*SYNC-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*TODO-CSS*/' in s: a=s.index('/*TODO-CSS*/'); b=s.index('/*TODO-CSS-END*/'); s=s[:a]+'/*TODO-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*TODO-CSS*/'+css+'/*TODO-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('todo injected')
