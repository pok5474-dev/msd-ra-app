p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/tally.js').read().rstrip('\n'); css=open('/home/claude/exp/tally.css').read().rstrip('\n')
A='// ── ② 증상조사 설문지 인쇄·집계 도우미 (TY)'
if A in s: a=s.index(A); b=s.index('/*TY-END*/')+len('/*TY-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*CYC-END*/')+len('/*CYC-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*TY-CSS*/' in s: a=s.index('/*TY-CSS*/'); b=s.index('/*TY-CSS-END*/'); s=s[:a]+'/*TY-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*TY-CSS*/'+css+'/*TY-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('ty injected')
