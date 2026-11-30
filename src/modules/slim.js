// ── 화면 정리 (SLIM) ── 기능은 그대로, 자리와 무게만 정리: 자주 쓰는 것은 앞에, 가끔·관리 기능은 접어 둠
// 휴대폰: 위쪽 알림은 가장 급한 1줄만 / 자주 하는 두 가지(TBM 기록, 변경분 보내기)는 엄지 닿는 아래 고정 바
(function(){ const drop=new Set(["새 버전 알림","저장 알림","변경분 알림","TBM 간편 기록"]);
 HOOK.fvTop=HOOK.fvTop.filter(h=>!drop.has(h[0]));
 HOOK.fvTop.unshift(["알림",()=>{ const a=typeof dpUpdateBar==="function"?dpUpdateBar():""; if(a)return a; return typeof storeStrip==="function"?storeStrip(true):""; }]);
 HOOK.fvBottom=HOOK.fvBottom||[];
 HOOK.fvBottom.push(["아래 바",()=>{ if(!hasData(S))return ""; const p=feat("sync")&&typeof syPending==="function"?syPending().length:0;
  const tb=feat("tbmq")&&S.procs.length?`<button class="fvb-tbm" data-tqopen="1">TBM 기록</button>`:"";
  const sy=feat("sync")?`<button class="fvb-sy ${p?"on":""}" data-sysend="1" ${p?"":"disabled"}>${p?`PC로 보내기 <b>${p}</b>`:"보낼 변경 없음"}</button>`:"";
  const fb=typeof fbOpen==="function"?`<button class="fvb-fb" data-fbopen="1">불편 알리기</button>`:"";
  return tb||sy||fb?`<div class="fv-bar">${tb}${fb}${sy}</div>`:""; }]);
})();
// PC 저장·내보내기: 자주 / 가끔 / 관리·문제 해결 세 칸
const SL_OFTEN=["변경분 주고받기"], SL_MANAGE=["이 기기 저장 상태","홈 화면에 추가"];
function slHooks(names,incl){ return (HOOK.data||[]).filter(h=>incl?names.includes(h[0]):!names.includes(h[0])); }
function slRun(list){ return list.map(([n,fn,fk])=>fk&&!feat(fk)?"":safe(n,fn)).join(""); }
function slFold(id,title,sub,body){ const open=!!(S.ui.slOpen||{})[id];
 return `<details class="sl-fold" data-slfold="${id}" ${open?"open":""}><summary><b>${title}</b><span class="memo">${sub}</span></summary><div class="home">${body}</div></details>`; }
function slData(parts){ const often=slRun(slHooks(SL_OFTEN,true)), rare=slRun(slHooks(SL_OFTEN.concat(SL_MANAGE),false)), manage=slRun(slHooks(SL_MANAGE,true));
 return head("저장·내보내기","")+
 `<div class="sl-move"><b>자료 옮기기</b><span>PC → 휴대폰: <b>백업 파일</b>을 보내고 휴대폰에서 한 번 불러오기</span><span>휴대폰 → PC: 휴대폰 아래 <b>PC로 보내기</b> → 여기서 <b>변경분 받기</b></span></div>
 <h3>자주 쓰는 것</h3><div class="home">${often}${parts.exp}${typeof pckInline==="function"?pckInline():""}${parts.backup}</div>
 ${slFold("rare","가끔 쓰는 것","엑셀에서 다시 불러오기 · 여러 부서 나눠 입력(제출·병합) · 사진 용량 · 예시 자료",parts.xi+rare+parts.sample+`<div class="card sl-wide">${parts.multi}</div>`)}
 ${slFold("manage","관리 · 문제 해결","이 기기 저장 상태 · 홈 화면 추가 · 복원 지점 · 기능 켜기·끄기 · 오류 기록",manage+baseCards())}`; }
// 사용자가 제목을 눌러 펼치거나 접을 때만 기억 (화면을 그릴 때 생기는 toggle 이벤트로 저장하지 않음)
document.addEventListener("click",e=>{ const sm=e.target.closest("details.sl-fold>summary"); if(!sm)return; const d=sm.parentElement; setTimeout(()=>{ S.ui.slOpen=Object.assign({},S.ui.slOpen,{[d.dataset.slfold]:d.open}); },0); },true);
// PC 처음 화면: 오늘 할 일·진행 현황이 먼저, 간편 모드·사용 안내 카드는 접기
(function(){ const h=HOOK.home||[]; const i=h.findIndex(x=>x[0]==="간편 모드"); if(i>=0)h.splice(i,1); })();
/*SLIM-END*/
