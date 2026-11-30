import json,sys
s=open('msd_ra_app.html').read()
P=json.load(open('/home/claude/sim2/simpack2.json'))
def rep(a,b,cnt=1):
    global s
    assert a in s, a[:80]; s=s.replace(a,b,cnt)
rep('const KEY="hc-msd-ra-webapp-v1";','const KEY="hc-msd-ra-SIM-v1";')
rep('const DBN="hc-msd-ra-db"','const DBN="hc-msd-ra-SIM-db"')
rep('<title>근골격계 유해요인조사·위험성평가 통합 웹앱</title>','<title>[시뮬레이션판] 근골격계 유해요인조사·위험성평가 통합 웹앱</title>')
rep('<h1 data-go="home:guide">근골격계 유해요인조사 · 위험성평가 통합 웹앱</h1>','<h1 data-go="out:sim">[시뮬레이션판] 유해요인조사 · 위험성평가 통합 웹앱</h1>')
rep('<div class="tabs" id="tabs"></div>','<div style="background:#FFD966;color:#5a4500;font-size:12.5px;padding:5px 16px;font-weight:600">시뮬레이션판 — 업종별로 구성한 가상 사업장 9곳의 자료가 들어 있습니다(실존 사업장 아님). 실제 조사 기록용이 아니며, 원본 웹앱과 저장 공간이 분리되어 있습니다.</div>\n<div class="tabs" id="tabs"></div>')
rep('out:{label:"결과·데이터",tabs:[["summary","결과 요약"],["data","저장·내보내기"]]}','out:{label:"결과·데이터",tabs:[["sim","시뮬레이션 점검 결과"],["summary","결과 요약"],["data","저장·내보내기"]]}')
simjs='<script type="application/json" id="simdata">'+json.dumps(P,ensure_ascii=False).replace("</","<\\/")+'</script>\n'
rep('<script>\n/*CALC-START*/',simjs+'<script>\n/*CALC-START*/')
view=open('/home/claude/web/simview.js').read()
rep('// ── 렌더 ──',view+'// ── 렌더 ──')
rep(' if(act==="pgall")S.ui.pgAll=!S.ui.pgAll;',' if(act==="pgall")S.ui.pgAll=!S.ui.pgAll;\n if(act==="simload"){ if(S.ui.simKey&&S.ui.simKey!==arg&&!confirm("다른 가상 사업장을 불러오면 지금 화면의 입력이 바뀝니다. 계속할까요?"))return; S=simLoad(arg); migrate(); S.ui.mode=idx||"out"; S.ui.tab=idx?"site":"sim"; }')
rep('ui:{mode:"home",tab:"guide",sheetProc:""}','ui:{mode:"out",tab:"sim",sheetProc:""}')
rep('<footer>오프라인 단일 파일','<footer>[시뮬레이션판] 오프라인 단일 파일')
open('msd_ra_app_SIM.html','w').write(s)
