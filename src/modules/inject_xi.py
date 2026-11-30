p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/xlimport.js').read().rstrip('\n'); css=open('/home/claude/exp/xlimport.css').read().rstrip('\n')
A='// ── 엑셀에서 평가 점수 다시 불러오기'
if A in s:
    a=s.index(A); b=s.index('/*XI-END*/'); s=s[:a]+js+s[b:]
else:
    a=s.index('// ── 현장 보기 (휴대폰'); s=s[:a]+js+'/*XI-END*/\n'+s[a:]
if '/*XI-CSS*/' in s:
    a=s.index('/*XI-CSS*/'); b=s.index('/*XI-CSS-END*/'); s=s[:a]+'/*XI-CSS*/'+css+s[b:]
else:
    s=s.replace('</style>','/*XI-CSS*/'+css+'/*XI-CSS-END*/\n</style>',1)
K='<div class="card"><h4>백업 파일</h4>'
card=('<div class="card" id="xicard"><h4>엑셀에서 다시 불러오기 (점수·위험성평가)</h4><p>이 웹앱에서 내보낸 엑셀의 <b>RULA·REBA·NLE 시트</b>(점수)와 <b>위험성평가 시트</b>(감소대책·담당·목표일·완료일·개선 후 점수·남은 위험 수용)에 적은 내용을 <b>작업 ID·번호</b> 기준으로 다시 가져옵니다. '
 '반영 전에 바뀌는 칸과 점수 변화를 보여 주며, 반영할 작업을 고를 수 있습니다. 엑셀에서 비워 둔 칸은 기본적으로 웹앱 값을 유지합니다.</p>'
 '<div class="row"><label class="btn p">엑셀(.xlsx) 선택<input type="file" accept=".xlsx" data-xifile="1" style="display:none"></label>'
 '${XI_UNDO?`<button class="btn" data-xiundo="1">방금 반영 되돌리기</button>`:""}</div>'
 '${S.ui&&S.ui.xiMsg?`<p class="memo" style="color:#1F4E79"><b>${esc(S.ui.xiMsg)}</b></p>`:""}</div>\n ')
if 'id="xicard"' not in s:
    assert s.count(K)==1; s=s.replace(K,card+K,1)
open(p,'w').write(s); print('xi injected')
