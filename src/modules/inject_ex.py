p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/extras.js').read().rstrip('\n'); css=open('/home/claude/exp/extras.css').read().rstrip('\n')
A='// ── ④ 달력 내보내기 (ICS)'
if A in s: a=s.index(A); b=s.index('/*EXTRA-END*/')+len('/*EXTRA-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*PST-END*/')+len('/*PST-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*EX-CSS*/' in s: a=s.index('/*EX-CSS*/'); b=s.index('/*EX-CSS-END*/'); s=s[:a]+'/*EX-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*EX-CSS*/'+css+'/*EX-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('ex injected')
