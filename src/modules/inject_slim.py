p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/slim.js').read().rstrip('\n'); css=open('/home/claude/exp/slim.css').read().rstrip('\n')
A='// ── 화면 정리 (SLIM)'
if A in s: a=s.index(A); b=s.index('/*SLIM-END*/')+len('/*SLIM-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*ADMIN-END*/')+len('/*ADMIN-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*SLIM-CSS*/' in s: a=s.index('/*SLIM-CSS*/'); b=s.index('/*SLIM-CSS-END*/'); s=s[:a]+'/*SLIM-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*SLIM-CSS*/'+css+'/*SLIM-CSS-END*/\n</style>',1)
# 저장·내보내기 화면을 조각으로 나눠 slData()로
if 'V.data=()=>{ const parts=' not in s:
    i=s.index('V.data=()=>head("저장·내보내기"'); j=s.index('`;\n',s.index('<h3>안전 장치</h3>',i))+3; old=s[i:j]
    def cut(a,b):
        x=old.index(a); y=old.index(b,x) if b else len(old); return old[x:y]
    exp=cut('<div class="card"><h4>파일로 내보내기</h4>','\n <div class="card" id="xicard">')
    xi=cut('<div class="card" id="xicard">','\n <div class="card"><h4>백업 파일</h4>')
    bk=cut('<div class="card"><h4>백업 파일</h4>','\n <div class="card"><h4>예시 자료')
    smp=cut('<div class="card"><h4>예시 자료','\n <div class="multi-sec">'); assert smp.endswith('</div></div>'); smp=smp[:-len('</div>')]
    mul=cut('<div class="multi-sec">','\n <h3>안전 장치</h3>')
    bk=bk.replace('<h4>백업 파일</h4><p>사진까지 포함한 전체 입력을 .json 파일로 저장하고, 다른 기기에서 불러옵니다.</p>','<h4>백업 파일</h4><p>사진까지 포함한 전체 입력을 .json 파일 하나로 저장합니다. 보관용이자 <b>휴대폰에 처음 자료를 넣을 때</b> 보내는 파일입니다.</p>')
    exp=exp.replace('<h4>파일로 내보내기</h4>','<h4>보고서·엑셀 내보내기</h4>')
    new='V.data=()=>{ const parts={exp:`'+exp+'`,xi:`'+xi+'`,backup:`'+bk+'`,sample:`'+smp+'`,multi:`'+mul+'`}; return slData(parts); };\n'
    s=s[:i]+new+s[j:]
# 처음 화면: 양식 바로가기 카드·작업 순서 안내 접기 (자료가 없을 때만 펼침)
if 'data-slfold="nav"' not in s:
    i=s.index('V.guide=()=>'); j=s.index('V.site=',i); g=s[i:j]
    a=g.index('`<div class="home">\n <div class="card"><h4>① 공통 정보'); b=g.index('${S.procs.length||S.site.name?progress()')
    nav=g[a+1:b]; 
    g2=g[:a+1]+'<details class="sl-fold" data-slfold="nav" ${hasData(S)&&!(S.ui.slOpen||{}).nav?"":"open"}><summary><b>양식 바로가기</b><span class="memo">공통 정보 · 근골격계 유해요인조사 · 위험성평가 · 결과·데이터</span></summary><div class="sl-body">'+nav+'</div></details>\n'+g[b:]
    c=g2.index(' <h3>작업 순서'); d=g2.index('</ol>',c)+len('</ol>')
    g2=g2[:c]+' <details class="sl-fold" data-slfold="order" ${hasData(S)&&!(S.ui.slOpen||{}).order?"":"open"}><summary><b>작업 순서 안내</b><span class="memo">준비 → 부서별 평가 → 병합·정밀평가 → 심의·공유 → 사후관리</span></summary><div class="sl-body">'+g2[c:d].replace('<h3>','<h4>').replace('</h3>','</h4>')+'</div></details>'+g2[d:]
    s=s[:i]+g2+s[j:]
# 간편 모드 카드는 '가끔 쓰는 것'으로
if 'HOOK.data.push(["간편 모드"' not in s:
    s=s.replace('/*SLIM-END*/','HOOK.data.push(["간편 모드",simpleCard]);\n/*SLIM-END*/',1)
# 현장 보기: '할 일만' 체크는 할 일 버튼과 중복 → 오늘 할 일 기능을 끈 기기에서만 보임
old='<label class="fv-only ${FV.only?"on":""}">'
if old in s: s=s.replace(old,'${feat("todo")?"":`<label class="fv-only ${FV.only?"on":""}">',1); s=s.replace('할 일만 (${todo})</label>','할 일만 (${todo})</label>`}',1)
# 현장 보기 목록 아래 고정 바
old='<div class="fv-empty">해당하는 항목이 없습니다.</div>`}</div>`; }'
if 'hook("fvBottom")' not in s:
    assert s.count(old)==1; s=s.replace(old,'<div class="fv-empty">해당하는 항목이 없습니다.</div>`}</div>${hook("fvBottom")}`; }')
open(p,'w').write(s); print('slim injected')
s=open(p).read()
def rep(old,new):
    global s
    if new in s or old not in s: return
    assert s.count(old)==1,(old[:60],s.count(old)); s=s.replace(old,new)
# 처음 화면: 자료가 있으면 긴 설명 대신 짧은 제목
rep('V.guide=()=>head("사용 안내","제조·식품','V.guide=()=>head(hasData(S)?"처음 화면":"사용 안내",hasData(S)?"":"제조·식품')
# 진행 현황·법정 이행 점검: 처음 화면에서는 남은 일만, '완료 포함 전체 보기'로 펼침
rep('${items.map(([a,st,d,go])=>`<tr>','${items.filter(([a,st])=>!(S.ui.tab==="guide"&&!S.ui.allRows&&st==="완료")).map(([a,st,d,go])=>`<tr>')
rep('<th class="noprint"></th></tr>${items.filter','<th class="noprint">${S.ui.tab==="guide"?`<button class="btn" data-allrows="1">${S.ui.allRows?"남은 일만":"완료 포함 전체"}</button>`:""}</th></tr>${items.filter')
rep('${C.map(c=>`<tr><td class="auto l b">${c.item}</td>','${C.filter(c=>!(S.ui.tab==="guide"&&!S.ui.allRows&&c.state==="충족")).map(c=>`<tr><td class="auto l b">${c.item}</td>')
if 'data-allrows' in s and 'dataset.allrows' not in s:
    s=s.replace('/*SLIM-END*/','document.addEventListener("click",e=>{ if(!e.target.closest("[data-allrows]"))return; S.ui.allRows=!S.ui.allRows; save(); render(); },true);\n/*SLIM-END*/',1)
open(p,'w').write(s); print('home slim')
s=open(p).read()
def rep2(old,new):
    global s
    if new in s or old not in s: return
    assert s.count(old)==1,(old[:70],s.count(old)); s=s.replace(old,new)
# 세부 점수가 비어 있는 행에 사진 판독 예비 결과와 다음 할 일을 표시 (빈 표처럼 보이지 않게)
rep2('<td class="auto l">${r?r.txt:""}</td><td>${I(b+".who")}</td></tr>`}).join("")}</table></div>`;\nV.reba',
     '<td class="auto l">${r?r.txt:(t.pre&&t.pre.tool==="RULA"?`<span class="pre-note">사진 판독 예비 ${esc(t.pre.score)}점 · 조치수준 ${esc(t.pre.lv)}<br>세부 점수는 [그림으로 평가]로 입력</span>`:"")}</td><td>${I(b+".who")}</td></tr>`}).join("")}</table></div>`;\nV.reba')
rep2('<td class="auto ${r?"g-"+r.lv.replace(/ /g,""):""}">${r?r.lv:""}</td><td>${I(b+".who")}</td></tr>`}).join("")}</table></div>`;',
     '<td class="auto ${r?"g-"+r.lv.replace(/ /g,""):""}">${r?r.lv:(t.pre&&t.pre.tool==="REBA"?`<span class="pre-note">사진 판독 예비 ${esc(t.pre.score)}점 · 조치수준 ${esc(t.pre.lv)}<br>세부 점수는 [그림으로 평가]로 입력</span>`:"")}</td><td>${I(b+".who")}</td></tr>`}).join("")}</table></div>`;')
rep2('<td class="auto ${lvc}" style="min-width:120px">${r.lv||""}','<td class="auto ${lvc}" style="min-width:120px">${r.lv||(t.pre&&t.pre.tool==="NLE"?`<span class="pre-note">정밀평가 필요 — [안내 따라 입력]으로 측정</span>`:"")}')
if '.pre-note{' not in s: s=s.replace('/*SLIM-CSS-END*/','.pre-note{color:#7a5c00;font-size:12px;line-height:1.4;display:block;text-align:left}\n/*SLIM-CSS-END*/',1)
open(p,'w').write(s); print('pre notes')
