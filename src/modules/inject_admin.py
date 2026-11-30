p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/admin.js').read().rstrip('\n'); css=open('/home/claude/exp/admin.css').read().rstrip('\n')
A='// ── ⑧ 기준·제도 변경 기록 (LAW)'
if A in s: a=s.index(A); b=s.index('/*ADMIN-END*/')+len('/*ADMIN-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*FP-END*/')+len('/*FP-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*ADMIN-CSS*/' in s: a=s.index('/*ADMIN-CSS*/'); b=s.index('/*ADMIN-CSS-END*/'); s=s[:a]+'/*ADMIN-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*ADMIN-CSS*/'+css+'/*ADMIN-CSS-END*/\n</style>',1)
def rep(old,new):
    global s
    if new in s or (s.count(old)==0 and new.strip()[:30] in s): return
    assert s.count(old)==1,(old[:60],s.count(old)); s=s.replace(old,new)
rep(' v.innerHTML=html;',' html+=hook("tab:"+S.ui.tab); v.innerHTML=html; if(typeof simpleClass==="function")simpleClass();')
rep('MODES[S.ui.mode].tabs.map(([k,l])=>','MODES[S.ui.mode].tabs.filter(([k])=>!(simpleOn()&&SIMPLE_HIDE.has(k))).map(([k,l])=>')
rep('${deptList().length&&S.ui.mode!=="home"?','${deptList().length&&S.ui.mode!=="home"&&!simpleOn()?')
rep(' <h3>여러 담당자가 나눠 입력하기 (부서별 제출 → 병합)</h3>',' <div class="multi-sec"><h3>여러 담당자가 나눠 입력하기 (부서별 제출 → 병합)</h3>')
rep('data-merge="1" style="display:none"></label></div></div>\n <h3>안전 장치</h3>','data-merge="1" style="display:none"></label></div></div></div>\n <h3>안전 장치</h3>')
# ⑨ 엑셀: 입력 칸 잠금 해제 스타일, 시트 보호, 사용 안내·변경 기록 시트
rep('<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>',
    '<xf numFmtId="0" fontId="0" fillId="3" borderId="1" xfId="0" applyFill="1" applyBorder="1" applyAlignment="1" applyProtection="1"><alignment horizontal="center" vertical="center" wrapText="1"/><protection locked="0"/></xf>')
rep('<sheetData>${body}</sheetData>${o.dv&&','<sheetData>${body}</sheetData>${o.protect?\'<sheetProtection sheet="1" objects="1" scenarios="1" formatColumns="0" formatRows="0" sort="0" autoFilter="0"/>\':""}${o.dv&&')
for nm in ['RULA','REBA','NLE']:
    old=f'out.push(["{nm}",rows,{{dv:['
    if old in s: s=s.replace(old,f'out.push(["{nm}",rows,{{protect:1,dv:[')
GUIDE='''function xlGuide(){ return [["사용 안내",""],
 ["이 파일",`「${S.site.name||""}」 근골격계 유해요인조사·위험성평가 웹앱에서 ${today()}에 내보낸 파일입니다.`],
 ["입력 칸","노란 칸만 입력하세요. 회색(흰) 칸은 표·계산식으로 자동 계산됩니다."],
 ["시트 보호","RULA·REBA·NLE 시트는 계산식이 지워지지 않도록 잠겨 있습니다(암호 없음). 꼭 고쳐야 하면 [검토 → 시트 보호 해제]."],
 ["새 작업","RULA·REBA·NLE 시트 아래 빈 줄에 작업 ID와 이름을 적어 점수를 계산할 수 있습니다. 웹앱으로 다시 불러오려면 웹앱에 같은 작업 ID가 있어야 합니다."],
 ["다시 불러오기","웹앱 '결과·데이터 → 저장·내보내기 → 엑셀에서 다시 불러오기'로 이 파일을 고르면 RULA·REBA·NLE 점수와 위험성평가 시트의 감소대책·담당·목표일·완료일·개선 후 점수·남은 위험 수용을 작업 ID·번호 기준으로 가져옵니다. 반영 전에 바뀌는 칸을 보여 줍니다."],
 ["시트 이름·첫 줄","다시 불러오기는 시트 이름과 첫 줄 제목으로 칸을 찾습니다. 시트 이름과 첫 줄은 바꾸지 마세요."],
 ["개인 건강정보","개인별 증상 응답은 이 파일에 적지 마세요. 공정별 집계 인원만 적습니다."],
 ["판정 기준","RULA·REBA·NLE 표는 '참조표' 시트, 기준 변경 이력은 '기준·제도 변경 기록' 시트에 있습니다."],
 ["NLE 복합","한 작업에 무게·높이가 다른 들기가 여럿이면 'NLE 복합' 시트에 들기별 값과 복합 들기 지수(CLI)가 웹앱 계산값으로 들어갑니다. 이 시트는 다시 불러오지 않으니 추가 들기는 웹앱에서 고치세요."],
 ["휴대폰 입력","휴대폰(현장 보기)에서 입력한 내용은 '변경분 보내기' 파일로 PC에 모읍니다. 엑셀은 PC에서 모은 뒤 내보내세요."]]; }
function xlLaw(){ return [["구분","반영일","항목","바뀐 내용","근거","확인자"],...(S.lawlog||[]).map(x=>["사업장 기록",x.date||"",x.what||"",x.change||"",x.basis||"",x.who||""]),...(typeof APP_RULES!=="undefined"?APP_RULES:[]).map(r=>["웹앱 계산 기준",r[0],r[1],r[2],r[3],""])]; }
'''
rep('function exportXlsx(){',GUIDE+'function exportXlsx(){')
rep(' sh.push(refSheet()); writeXlsx(sh); }',' sh.unshift(["사용 안내",xlGuide(),{}]); sh.push(["기준·제도 변경 기록",xlLaw(),{}]); sh.push(refSheet()); writeXlsx(sh); }')
open(p,'w').write(s); print('admin injected')
s=open(p).read()
old=' if(S.contractors.length){ H("도급·협력업체");'
new=''' const tbp=tb.filter(t=>t.photos&&t.photos.p1).slice(-6).map(t=>({img:imgOf(t.photos.p1),cap:`TBM ${v(t.date)} · ${procName(t.proc)||""}`})); for(let i=0;i<tbp.length;i+=2)B.push({t:"pics",items:tbp.slice(i,i+2)});
 { const lw=(S.lawlog||[]).filter(x=>x.what||x.change); H("기준·제도 변경 기록"); T([1.2,2,5,3.4,1.2],["반영일","항목","바뀐 내용","근거","확인자"],[...lw.map(x=>[v(x.date),v(x.what),v(x.change),v(x.basis),v(x.who)]),...(typeof APP_RULES!=="undefined"?APP_RULES:[]).map(r=>[r[0],"(웹앱) "+r[1],r[2],r[3],""])]); }
'''+old
if 'const tbp=tb.filter' not in s:
    assert s.count(old)==1; s=s.replace(old,new)
open(p,'w').write(s); print('doc patch')
