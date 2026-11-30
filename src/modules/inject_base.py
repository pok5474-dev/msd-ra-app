import re
p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/base.js').read().rstrip('\n'); css=open('/home/claude/exp/base.css').read().rstrip('\n')
A='// ── 기반 (BASE)'
if A in s: a=s.index(A); b=s.index('/*BASE-END*/')+len('/*BASE-END*/'); s=s[:a]+js+s[b:]
else:
    a=s.index('function migrate(){'); s=s[:a]+js+'\n'+s[a:]
if '/*BASE-CSS*/' in s: a=s.index('/*BASE-CSS*/'); b=s.index('/*BASE-CSS-END*/'); s=s[:a]+'/*BASE-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*BASE-CSS*/'+css+'/*BASE-CSS-END*/\n</style>',1)
def rep(old,new,cnt=1):
    global s
    if new in s or (old not in s and new[:40] in s): return
    assert s.count(old)==cnt,(old,s.count(old)); s=s.replace(old,new)
# 1 save → 수정 시각 기록
rep('function save(){ S._saved=Date.now();','function save(){ try{ mtTrack(); }catch(e){ logErr("수정 기록",e); } S._saved=Date.now();')
# 2 migrate → 버전 변환
rep('if(!S.ui.open)S.ui.open={}; }\nconst rStatus','if(!S.ui.open)S.ui.open={}; baseMigrate(); }\nconst rStatus')
# 3 render 안전
rep('v.innerHTML=(V[S.ui.tab]||V.guide)();','let html; try{ html=(V[S.ui.tab]||V.guide)(); }catch(e){ logErr("화면:"+S.ui.tab,e); console.error(e); html=`<h2>화면을 표시하지 못했습니다</h2><div class="crash"><p><b>입력 자료는 그대로 있습니다.</b> 위쪽 메뉴로 다른 화면을 열거나, 먼저 아래 버튼으로 백업 파일을 받아 두세요. 문제가 계속되면 \'저장·내보내기 → 복원 지점\'에서 이전 시점으로 되돌릴 수 있습니다.</p><div class="row"><button class="btn p" data-act="backup">백업 파일 받기</button> <button class="btn" data-go="out:data">저장·내보내기</button></div><pre>${esc(String(e&&e.message||e))}</pre></div>`; } v.innerHTML=html;')
# 4 부팅
rep('load().then(()=>{ migrate(); render(); window.__ready=true; });','load().then(()=>{ migrate(); BOOTING=false; featClass(); render(); window.__ready=true; snapDaily(); if(typeof bootCheck==="function")bootCheck(); });')
# 5 큰 변경 전 복원 지점
rep('))return; S=inferModes(SAMPLES[k][1]()); migrate(); }','))return; beforeBig("예시 자료 불러오기 전"); S=inferModes(SAMPLES[k][1]()); migrate(); }')
rep('백업을 받으셨나요?"))return; S=BLANK(); migrate(); }','백업을 받으셨나요?"))return; beforeBig("모두 지우기 전"); S=BLANK(); migrate(); }')
rep('f.text().then(t=>{ try{ S=Object.assign(BLANK(),JSON.parse(t)); migrate();','f.text().then(t=>{ try{ const P=JSON.parse(t); beforeBig("백업 파일 불러오기 전"); S=Object.assign(BLANK(),P); migrate();')
rep('migrate(); const c=mergeData(P,true);','migrate(); beforeBig("제출 파일 병합 전"); const c=mergeData(P,true);')
rep('function xiApply(){ XI_UNDO=JSON.stringify(S);','function xiApply(){ XI_UNDO=JSON.stringify(S); beforeBig("엑셀 점수 반영 전");')
# 6 저장·내보내기 화면: 안전 장치 영역
if 'baseCards()}</div>`;' not in s and 'slData(parts)' not in s:
  m=re.search(r'제출 파일 병합<input type="file" accept="\.json,application/json" data-merge="1" style="display:none"></label></div></div>`;',s)
  old=m.group(0)
  rep(old, old[:-2]+'\n <h3>안전 장치</h3><div class="home">${hook("data")}${baseCards()}</div>`;')
# 7 처음 화면 hook
if 'hook("home")' not in s: rep("+\n `<div class=\"home\">\n <div class=\"card\"><h4>① 공통 정보","+hook(\"home\")+\n `<div class=\"home\">\n <div class=\"card\"><h4>① 공통 정보")
# 8 현장 보기
rep('title="공정 QR 찍기">QR</button>`:""}</div>','title="공정 QR 찍기">QR</button>`:""}</div>${hook("fvTop")}')
rep('if(window.innerWidth<760&&!sessionStorage.getItem("fvOff"))fvOpen();','if(window.innerWidth<760&&!sessionStorage.getItem("fvOff")&&feat("fv"))fvOpen();')
open(p,'w').write(s); print('base injected')

s=open(p).read()
old='L.push({date:today(),start:"08:00"'
if 'L.push({id:`TB-' not in s:
    assert s.count(old)==1; s=s.replace(old,'L.push({id:`TB-${today()}-${Date.now().toString(36).slice(-5)}`,date:today(),start:"08:00"')
open(p,'w').write(s); print('tbm id patch')
