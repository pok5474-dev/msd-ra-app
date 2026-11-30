p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/fieldview.js').read(); css=open('/home/claude/exp/fieldview.css').read()
if '// ── 현장 보기 (휴대폰' in s:
    a=s.index('// ── 현장 보기 (휴대폰'); b=s.index('/*FV-END*/'); s=s[:a]+js.rstrip('\n')+s[b:]
else:
    a=s.index('\n// ── 번호 선택·검증 ──'); s=s[:a]+'\n'+js.rstrip('\n')+'/*FV-END*/'+s[a:]
if '/*FV-CSS*/' in s:
    a=s.index('/*FV-CSS*/'); b=s.index('/*FV-CSS-END*/'); s=s[:a]+'/*FV-CSS*/'+css.rstrip('\n')+s[b:]
else:
    s=s.replace('</style>','/*FV-CSS*/'+css.rstrip('\n')+'/*FV-CSS-END*/\n</style>',1)
if 'data-fvopen' not in s.split('<script')[0]:
    s=s.replace('<main id="view"></main>','<main id="view"></main>\n<button class="fvbtn noprint" data-fvopen="1">현장 보기</button>',1)
open(p,'w').write(s); print('fv injected')
