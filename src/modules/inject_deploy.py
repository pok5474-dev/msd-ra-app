p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/deploy.js').read().rstrip('\n'); css=open('/home/claude/exp/deploy.css').read().rstrip('\n')
A='// ── 배포 (DEPLOY)'
if A in s: a=s.index(A); b=s.index('/*DEPLOY-END*/')+len('/*DEPLOY-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*TODO-END*/')+len('/*TODO-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*DEPLOY-CSS*/' in s: a=s.index('/*DEPLOY-CSS*/'); b=s.index('/*DEPLOY-CSS-END*/'); s=s[:a]+'/*DEPLOY-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*DEPLOY-CSS*/'+css+'/*DEPLOY-CSS-END*/\n</style>',1)
open(p,'w').write(s); print('deploy injected')
