p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/rpdf.js').read().rstrip('\n'); css=open('/home/claude/exp/rpdf.css').read().rstrip('\n')
A='// ── 보고서 PDF (RPDF)'
if A in s: a=s.index(A); b=s.index('/*RPDF-END*/')+len('/*RPDF-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*GUARD-END*/')+len('/*GUARD-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*RPDF-CSS*/' in s: a=s.index('/*RPDF-CSS*/'); b=s.index('/*RPDF-CSS-END*/'); s=s[:a]+'/*RPDF-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*RPDF-CSS*/'+css+'/*RPDF-CSS-END*/\n</style>',1)
def rep(old,new):
    global s
    if new in s: return
    assert s.count(old)==1,(old[:60],s.count(old)); s=s.replace(old,new)
rep('<button class="btn p" data-act="hwpx">한글 (.hwpx)</button></div></div>`',
    '<button class="btn p" data-act="hwpx">한글 (.hwpx)</button> <button class="btn p" data-rpdf="1">보고서 PDF</button></div><p class="memo">보고서 PDF — 인쇄 창이 뜨면 대상(프린터)을 <b>\'PDF로 저장\'</b>으로 고르세요. 휴대폰에서도 됩니다 (아이폰: 공유 → 프린트 → 공유 → 파일에 저장).</p></div>`')
open(p,'w').write(s); print('rpdf injected')
