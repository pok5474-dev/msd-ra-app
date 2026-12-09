// ── 운영 보강 (OPS): 미전송 경과 경고 · 현장 기기 오류 기록 전달
// 1) 보내지 않은 변경이 어제 이전 것이면 빨간 경고, 오늘 것이라도 16시 이후면 '퇴근 전 보내기' 안내
//    → 휴대폰 분실·초기화 때 잃는 자료를 최대 하루치로 제한. 보낸 적 있는 기기·현장 화면에서만 (PC는 보내지 않으므로 제외)
// 2) 'PC로 보내기' 파일에 그 기기의 오류 기록(지난번 보낸 뒤 생긴 것)을 실어 보내고, PC에서 '현장 기기 오류'로 보여 줌
//    오류 기록은 자료(S)가 아니라 이 기기의 localStorage에만 둠 — 보고서·백업·동기화 자료에 섞이지 않음
function opsOldest(){ const since=(S._sync&&S._sync.sentAt)||0; let t0=0;
 Object.entries(S._mt||{}).forEach(([k,t])=>{ if(t>since&&!k.startsWith("history")&&(!t0||t<t0))t0=t; });
 Object.entries(S._del||{}).forEach(([k,t])=>{ if(t>since&&(!t0||t<t0))t0=t; }); return t0; }
function opsUnsent(inFv){ if(!feat("sync")||typeof syPending!=="function"||!hasData(S))return "";
 const sent=(S._sync&&S._sync.sentAt)||0; if(!inFv&&!sent)return "";
 const n=syPending().length; if(!n)return ""; const t0=opsOldest(); if(!t0)return "";
 const now=new Date(), day0=new Date(now.getFullYear(),now.getMonth(),now.getDate()).getTime();
 if(t0<day0){ const days=Math.max(1,Math.round((day0-new Date(new Date(t0).getFullYear(),new Date(t0).getMonth(),new Date(t0).getDate()).getTime())/864e5));
  return `<div class="st-bar warn ops-late"><span><b>${days===1?"어제":days+"일 전"}부터 PC로 보내지 않은 변경 ${n}칸</b> — 이 휴대폰에만 있습니다. 지금 보내세요.</span><button class="btn p" data-sysend="1">PC로 보내기</button></div>`; }
 if(inFv&&now.getHours()>=16)return `<div class="st-bar sy ops-eve"><span>퇴근 전에 오늘 고친 <b>${n}칸</b>을 PC로 보내 주세요.</span><button class="btn p" data-sysend="1">PC로 보내기</button></div>`;
 return ""; }
(function(){ const h=(HOOK.fvTop||[]).find(x=>x[0]==="알림");
 if(h){ const orig=h[1]; h[1]=()=>{ const a=typeof dpUpdateBar==="function"?dpUpdateBar():""; if(a)return a; return opsUnsent(true)||orig(); }; }
 else (HOOK.fvTop=HOOK.fvTop||[]).unshift(["미전송 경고",()=>opsUnsent(true),"sync"]);
 (HOOK.home=HOOK.home||[]).unshift(["미전송 경고",()=>opsUnsent(false),"sync"]);
})();
// 기기 오류 기록 주고받기
const DEVERR_KEY=()=>"deverr|"+KEY;
function devErrGet(){ try{ return JSON.parse(localStorage.getItem(DEVERR_KEY())||"[]"); }catch(e){ return []; } }
function devErrPut(L){ try{ localStorage.setItem(DEVERR_KEY(),JSON.stringify(L.slice(0,60))); }catch(e){} }
function devErrAdd(dev,errs){ const L=devErrGet(), seen=new Set(L.map(x=>x.dev+"|"+x.at+"|"+x.where)); let n=0;
 errs.forEach(e=>{ if(!e||!e.at)return; const k=dev+"|"+e.at+"|"+(e.where||""); if(seen.has(k))return; seen.add(k); L.unshift({dev,at:String(e.at).slice(0,19),where:String(e.where||"").slice(0,80),m:String(e.m||"").slice(0,300),got:Date.now()}); n++; });
 L.sort((a,b)=>String(b.at).localeCompare(String(a.at))); devErrPut(L); return n; }
function errLocal(at){ const d=new Date(String(at).replace(" ","T")+"Z"); return Number.isNaN(d.getTime())?String(at):`${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; }
if(typeof syBuild==="function"){ const _syBuild=syBuild; syBuild=function(all){ const P=_syBuild(all); try{ const since=all?0:((S._sync&&S._sync.sentAt)||0); const cut=since?new Date(since).toISOString().slice(0,19).replace("T"," "):"";
  const E=(ERRS||[]).filter(e=>e&&e.at&&String(e.at)>cut).slice(0,20).map(e=>({at:e.at,where:e.where,m:String(e.m||"").split("\n").slice(0,3).join("\n").slice(0,300)})); if(E.length)P.errs=E; }catch(e){ logErr("오류 기록 싣기",e); } return P; }; }
if(typeof syParse==="function"){ const _syParse=syParse; syParse=function(P,file){ const r=_syParse(P,file); try{ if(r&&!r.err&&P&&Array.isArray(P.errs)&&P.errs.length)devErrAdd(String(P.dev||(file&&file.name)||"휴대폰").slice(0,40),P.errs); }catch(e){ logErr("기기 오류 받기",e); } return r; }; }
function devErrCard(){ const L=devErrGet(); if(!L.length)return ""; const devs=[...new Set(L.map(x=>x.dev))];
 return `<div class="card ops-err"><h4>현장 기기 오류 ${L.length}건</h4><p class="memo">휴대폰이 보낸 변경분에 함께 실려 온 오류 기록입니다 (${devs.map(esc).join(", ")}). 입력 자료는 그대로이며, 같은 오류가 반복되면 그 화면을 알려 주세요.</p>
 <table class="ops-et"><tr><th>기기</th><th>시각</th><th>어디서</th><th>내용</th></tr>${L.slice(0,10).map(x=>`<tr><td>${esc(x.dev)}</td><td>${esc(errLocal(x.at))}</td><td>${esc(x.where)}</td><td class="ops-m">${esc(String(x.m).split("\n")[0])}</td></tr>`).join("")}</table>
 ${L.length>10?`<p class="memo">외 ${L.length-10}건</p>`:""}<div class="row"><button class="btn" data-deverrclr="1">확인함 (목록 비우기)</button></div></div>`; }
(HOOK.data=HOOK.data||[]).push(["현장 기기 오류",devErrCard,"sync"]);
if(typeof SL_OFTEN!=="undefined"&&!SL_OFTEN.includes("현장 기기 오류"))SL_OFTEN.push("현장 기기 오류");
document.addEventListener("click",e=>{ if(e.target.closest("[data-deverrclr]")){ if(confirm("현장 기기 오류 목록을 비울까요? (입력 자료와는 관계없습니다)")){ devErrPut([]); render(); } } });
// 처음 화면 알림 카드들 아래 한 줄: 이 앱의 성격과 한계
(HOOK.home=HOOK.home||[]).push(["앱 안내",()=>`<p class="memo app-note">개인 학습용으로 만든 시제품입니다. 실제 사업장에서 검증되지 않았으므로 법정 서류로 쓸 때는 평가 내용을 담당자가 직접 확인하세요. 사진·동영상 자세 분석은 참고용 초안입니다.</p>`]);
/*OPS-END*/
