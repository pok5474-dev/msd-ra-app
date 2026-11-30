// ── ⑧ 기준·제도 변경 기록 (LAW) · ⑩ 간편 모드 (SIMPLE) ──
// 웹앱 자체의 판정 기준 변경 이력(고정) — 웹앱을 고칠 때 여기에 한 줄씩 추가
const APP_RULES=[
 ["2026-11-25","NLE 빈도계수(FM)","표에 없는 빈도(예: 0.7회/분)를 바로 위 빈도 값으로 처리하던 방식을, NIOSH 매뉴얼대로 앞뒤 빈도 사이 선형 보간으로 변경. 0.2회/분 미만은 0.2로 계산.","NIOSH Applications Manual for the Revised NIOSH Lifting Equation (Pub. 94-110, 2021 개정)"],
 ["2026-11-25","RULA·REBA 점수표","웹앱 계산표와 엑셀 '참조표'를 원 논문 표와 칸별로 대조 — 불일치 없음. 그림으로 고르는 평가(그림 선택) 추가, 점수 규칙은 같음.","RULA: McAtamney & Corlett(1993) / REBA: Hignett & McAtamney(2000) — KOSHA 가이드가 지정한 출처"],
 ["2026-11-25","NLE 안내 입력","H·V·D·A 재는 위치를 그림으로 안내하고, 하루 횟수÷작업시간(분)으로 분당 빈도를 계산하는 입력 화면 추가. 계산식은 같음.","위 NIOSH 매뉴얼"],
 ["2026-11-25","NLE 복합 들기 지수(CLI)","한 작업 안에 무게·위치가 다른 들기가 여럿이면 각각 입력해 복합 들기 지수로 판정. 누적 빈도 FM은 작업 전체의 작업시간 구분과 더해지는 들기의 V를 사용(매뉴얼이 V 기준을 따로 정하지 않아 정한 운영 기준).","NIOSH Pub. 94-110 (2021 개정) §2.4 Multi-Task Procedure"],
 ["2026-11-25","엑셀 내보내기","RULA·REBA·NLE 시트의 계산 칸을 잠그고(암호 없음) 노란 입력 칸만 고칠 수 있게 함. '사용 안내'·'기준·제도 변경 기록' 시트 추가.","—"]];
function lawList(){ if(!Array.isArray(S.lawlog))S.lawlog=[]; return S.lawlog; }
function lawCard(){ const L=lawList(); const R=S.risk||{};
 return `<h3>기준·제도 변경 기록</h3><div class="note">법령·고시·KOSHA 가이드나 사업장 기준(등급 기준, 평가 주기 등)이 바뀌었을 때 <b>언제, 무엇을, 어떤 근거로</b> 반영했는지 남깁니다. 정기 평가 때 이전 결과와 기준이 달라진 이유를 설명하는 근거가 됩니다.</div>
 <p class="memo">현재 위험성 등급 기준: 하 1~${esc(R.lo)} · 중 ${+R.lo+1}~${esc(R.mid)} · 상 ${+R.mid+1}~25</p>
 <div class="wrap"><table><tr><th style="width:120px">반영일</th><th style="width:170px">항목</th><th>바뀐 내용</th><th style="width:220px">근거 (법령·고시·지침)</th><th style="width:110px">확인자</th><th class="noprint"></th></tr>
 ${L.map((x,i)=>`<tr><td>${I(`lawlog.${i}.date`,{date:1})}</td><td>${I(`lawlog.${i}.what`,{ph:"예: 위험성 등급 기준"})}</td><td>${I(`lawlog.${i}.change`,{area:1,ph:"예: 상 기준을 15점 이상 → 12점 이상으로 강화"})}</td><td>${I(`lawlog.${i}.basis`,{area:1,ph:"예: 사업장 위험성평가에 관한 지침 개정(고시 제○○호)"})}</td><td>${I(`lawlog.${i}.who`)}</td><td class="noprint"><button class="btn d" data-lawdel="${i}">삭제</button></td></tr>`).join("")||`<tr><td colspan="6" class="memo" style="text-align:center">아직 기록이 없습니다.</td></tr>`}</table></div>
 <div class="row noprint"><button class="btn p" data-lawadd="1">+ 변경 기록 추가</button></div>
 <details style="margin-top:8px"><summary><b>이 웹앱의 계산 기준 변경 이력</b> (자동 기록 ${APP_RULES.length}건)</summary><div class="wrap"><table><tr><th>날짜</th><th>항목</th><th>내용</th><th>근거</th></tr>${APP_RULES.map(r=>`<tr><td class="nw">${r[0]}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td><td>${esc(r[3])}</td></tr>`).join("")}</table></div></details>`; }
HOOK["tab:reg"]=HOOK["tab:reg"]||[]; HOOK["tab:reg"].push(["기준·제도 변경 기록",lawCard]);
document.addEventListener("click",e=>{ const a=e.target.closest("[data-lawadd],[data-lawdel]"); if(!a)return;
 if(a.dataset.lawadd){ lawList().push({id:"LW-"+Date.now().toString(36),date:today(),what:"",change:"",basis:"",who:""}); }
 else { if(!confirm("이 기록을 지울까요?"))return; lawList().splice(+a.dataset.lawdel,1); } save(); render(); },true);
// ⑩ 간편 모드: 소규모 사업장에서 쓰지 않는 화면을 숨김 (자료는 지우지 않음)
const SIMPLE_HIDE=new Set(["contract","targets","sheet"]);
const simpleOn=()=>!!(S.ui&&S.ui.simple);
function simpleCard(){ const on=simpleOn();
 return `<div class="simple-box ${on?"on":""}"><div><b>간편 모드 ${on?"켜짐":"꺼짐"}</b> <span class="memo">근로자 수가 적고 협력업체가 없는 사업장용 — 도급·협력업체, 평가 대상 목록, 공정별 조사표(인쇄), 부서·라인 구분, 여러 담당자 병합 화면을 숨깁니다. 숨겨도 자료는 지워지지 않습니다.</span></div>
 <button class="btn ${on?"":"p"}" data-simple="1">${on?"전체 화면으로":"간편 모드 켜기"}</button></div>
 ${on?`<div class="simple-steps">${[["common:site","① 사업장 정보"],["common:procs","② 공정·작업 목록"],["msd:check","③ 부담작업 체크"],["msd:cond","④ 작업조건조사"],["msd:symp","⑤ 증상조사 집계"],["ra:risk","⑥ 위험성평가·대책"],["ra:part","⑦ 근로자 참여·공유"],["out:data","⑧ 저장·내보내기"]].map(([g,l])=>`<button class="btn" data-go="${g}">${l}</button>`).join("")}</div>`:""}`; }
HOOK.home.push(["간편 모드",simpleCard]);
document.addEventListener("click",e=>{ if(!e.target.closest("[data-simple]"))return; S.ui.simple=!simpleOn(); if(S.ui.simple)S.ui.fDept=""; save(); render(); },true);
function simpleClass(){ document.body.classList.toggle("simple",simpleOn()); }
/*ADMIN-END*/
