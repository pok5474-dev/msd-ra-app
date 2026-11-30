p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/picwiz.js').read(); css=open('/home/claude/exp/picwiz.css').read()
a=s.index('// ── 그림으로 평가 (RULA·REBA)'); b=s.index('\n// ── 번호 선택·검증 ──')
s=s[:a]+js.rstrip('\n')+s[b:]
if '/*PW-CSS*/' not in s:
    a=s.index('#pw{position:fixed'); b=s.index('.pwbtn.done{background:#548235}')+len('.pwbtn.done{background:#548235}')
    s=s[:a]+'/*PW-CSS*/'+css.rstrip('\n')+'/*PW-CSS-END*/'+s[b:]
else:
    a=s.index('/*PW-CSS*/'); b=s.index('/*PW-CSS-END*/')
    s=s[:a]+'/*PW-CSS*/'+css.rstrip('\n')+s[b:]
open(p,'w').write(s); print('injected')
