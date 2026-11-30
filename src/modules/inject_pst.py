p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/post.js').read().rstrip('\n'); css=open('/home/claude/exp/post.css').read().rstrip('\n')
js=js.replace('/*QRLIB*/',open('/home/claude/npmq/qr.min.js').read().replace('return~~(o.length/2)','return Math.trunc(o.length/2)').replace('</','<\\/')+';')
A='// ── ③ 게시용 한 장 (PST)'
if A in s: a=s.index(A); b=s.index('/*PST-END*/')+len('/*PST-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*TY-END*/')+len('/*TY-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*PST-CSS*/' in s: a=s.index('/*PST-CSS*/'); b=s.index('/*PST-CSS-END*/'); s=s[:a]+'/*PST-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*PST-CSS*/'+css+'/*PST-CSS-END*/\n</style>',1)
old='if(typeof bootCheck==="function")bootCheck(); });'
if 'qrRoute();' not in s: s=s.replace(old,'if(typeof bootCheck==="function")bootCheck(); if(typeof qrRoute==="function")setTimeout(qrRoute,50); });',1)
open(p,'w').write(s); print('pst injected')
