import json
s=open('msd_ra_app.html').read()
P=json.load(open('/home/claude/hcweb/hc_state.json'))
def rep(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a[:80]); s=s.replace(a,b)
rep('const KEY="hc-msd-ra-webapp-v1";','const KEY="hc-msd-ra-HC2026-v1";')
rep('const DBN="hc-msd-ra-db"','const DBN="hc-msd-ra-HC2026-db"')
rep('<title>근골격계 유해요인조사·위험성평가 통합 웹앱</title>','<title>HC 자동차공업사 — 근골격계 유해요인조사·위험성평가 (HC-SH-2026-001)</title>')
rep('<h1 data-go="home:guide">근골격계 유해요인조사 · 위험성평가 통합 웹앱</h1>','<h1 data-go="out:summary">HC 자동차공업사 · 근골격계 유해요인조사 · 위험성평가</h1>')
rep('<div class="tabs" id="tabs"></div>','<div class="noprint" style="background:#DDEBF7;color:#1F3864;font-size:12.5px;padding:5px 16px">문서번호 HC-SH-2026-001 통합본 (Rev.0, 2026-10-27) 웹앱판 — 유해요인조사 2026-10-13~24 · 위험성평가 2026-10-10~27. 개인별 증상 응답은 담지 않고 공정별 집계만 담았습니다.</div>\n<div class="tabs" id="tabs"></div>')
js='<script type="application/json" id="hcdata">'+json.dumps(P,ensure_ascii=False).replace("</","<\\/")+'</script>\n'
rep('<script>\n/*CALC-START*/',js+'<script>\n/*CALC-START*/')
init='''function HCINIT(){ const d=JSON.parse(document.getElementById("hcdata").textContent); const s=Object.assign(BLANK(),d);
 const R=Object.assign(REG_DEFAULT(),d.reg||{}); (d.reg.roleNames||[]).forEach((n,i)=>{ if(R.roles[i])R.roles[i]=Object.assign({},R.roles[i],{name:n}); });
 R.roles[3].who="보건관리자 (외부 전문기관)"; R.roles[3].duty="유해요인조사·증상조사 기술 지원, 사진 판독 예비 평가, 개선대책 검토"; R.roles[4].duty="평가 총괄: 공정별 유해·위험요인 파악, 위험성 결정, 감소대책 실행, 결과 기록·보존, TBM 운영";
 delete R.roleNames; s.reg=R; s.ui={mode:"out",tab:"summary",sheetProc:"C02",open:{},fDept:"",rf:{}}; return s; }
'''
rep('async function load(){',init+'async function load(){')
rep('(a||b||BLANK())','(a||b||HCINIT())')
rep('''<div class="card"><h4>예시 자료 · 초기화</h4><p>업종별 예시 자료(가상의 검증용 표본)를 불러와 화면을 둘러볼 수 있습니다. 불러오면 현재 입력이 바뀌니 먼저 백업하세요.</p><select id="sampleKind" style="margin-bottom:6px">${Object.entries(SAMPLES).map(([k,v])=>`<option value="${k}">${v[0]}</option>`).join("")}</select><div class="row"><button class="btn" data-act="sample">예시 자료 불러오기</button> <button class="btn d" data-act="reset">모두 지우기</button></div></div>''',
 '''<div class="card"><h4>보고서 자료로 되돌리기 · 초기화</h4><p>HC-SH-2026-001 통합 보고서(Rev.0)의 내용으로 되돌리거나, 빈 양식으로 새로 시작합니다. 지금까지 고친 내용이 바뀌니 먼저 백업하세요.</p><div class="row"><button class="btn" data-act="hcinit">보고서 자료로 되돌리기</button> <button class="btn d" data-act="reset">모두 지우기</button></div></div>''')
rep(' if(act==="reset"){',' if(act==="hcinit"){ if(!confirm("보고서(Rev.0) 자료로 되돌리면 지금 입력이 바뀝니다. 계속할까요?"))return; beforeBig("보고서 자료로 되돌리기 전"); S=HCINIT(); migrate(); }\n if(act==="reset"){')
rep('<footer>오프라인 단일 파일','<footer>HC 자동차공업사 HC-SH-2026-001 웹앱판 · 오프라인 단일 파일')
open('msd_ra_app_HC.html','w').write(s); print(len(s)//1024,"KB")
