p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/storage.js').read().rstrip('\n'); css=open('/home/claude/exp/storage.css').read().rstrip('\n')
A='// ── ① 저장 점검 (STORE)'
if A in s: a=s.index(A); b=s.index('/*STORE-END*/')+len('/*STORE-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*BASE-END*/')+len('/*BASE-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*STORE-CSS*/' in s: a=s.index('/*STORE-CSS*/'); b=s.index('/*STORE-CSS-END*/'); s=s[:a]+'/*STORE-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*STORE-CSS*/'+css+'/*STORE-CSS-END*/\n</style>',1)
NJ='<div id="nojs"><b>웹앱을 여는 중입니다…</b><br>이 안내만 계속 보이고 화면이 나타나지 않으면 <b>미리보기</b>로 열린 것입니다. 휴대폰에서는 파일을 <b>Chrome·Safari 같은 브라우저 앱</b>으로 여세요. 미리보기에서는 입력이 저장되지 않습니다.</div>\n'
if 'id="nojs"' not in s: s=s.replace('<body>\n','<body>\n'+NJ,1)
old='${storageOK?"":`<div class="warn">이 브라우저에서는 자동 저장이 되지 않습니다.'
if 'BASE_MSG?' not in s:
    assert s.count(old)==1; s=s.replace(old,'${BASE_MSG?`<div class="warn">${esc(BASE_MSG)}</div>`:""}'+old)
open(p,'w').write(s); print('store injected')
