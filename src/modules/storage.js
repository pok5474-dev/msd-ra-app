// ── ① 저장 점검 (STORE) ── 이 기기·이 여는 방법에서 자동 저장이 실제로 되는지 스스로 확인하고 알림
let STORE={lv:"chk",ls:null,idb:null,kept:null,persist:null,use:null,quota:null,proto:location.protocol,prev:null,bk:null};
const PKEY=()=>"probe|"+KEY, BKEY=()=>"bk|"+KEY;
async function bootCheck(){ try{ const n=document.getElementById("nojs"); if(n)n.remove(); }catch(e){}
 let prev=null; try{ prev=JSON.parse(localStorage.getItem(PKEY())||"null"); }catch(e){}
 let idbPrev=null; try{ idbPrev=DB?await idbK("get",KEY+"|probe"):null; }catch(e){}
 STORE.prev=prev||(idbPrev?JSON.parse(idbPrev):null);
 const stamp=JSON.stringify({at:Date.now(),n:((STORE.prev&&STORE.prev.n)||0)+1});
 try{ localStorage.setItem(PKEY(),stamp); STORE.ls=localStorage.getItem(PKEY())===stamp; }catch(e){ STORE.ls=false; }
 try{ if(DB){ await idbK("put",KEY+"|probe",stamp); STORE.idb=(await idbK("get",KEY+"|probe"))===stamp; } else STORE.idb=false; }catch(e){ STORE.idb=false; }
 STORE.kept=STORE.prev?true:null;                     // 지난번에 남긴 시험값이 다시 열었을 때 남아 있으면 '유지 확인'
 try{ if(navigator.storage){ if(navigator.storage.persisted)STORE.persist=await navigator.storage.persisted();
  if(!STORE.persist&&navigator.storage.persist&&hasData(S))STORE.persist=await navigator.storage.persist();
  if(navigator.storage.estimate){ const e=await navigator.storage.estimate(); STORE.use=e.usage; STORE.quota=e.quota; } } }catch(e){}
 try{ STORE.bk=+localStorage.getItem(BKEY())||null; }catch(e){}
 STORE.lv=!(STORE.ls||STORE.idb)?"bad":STORE.kept?"ok":"new";
 if(!(STORE.ls||STORE.idb))storageOK=false;
 render(); if(typeof fvRender==="function"&&document.getElementById("fv"))fvRender(true); }
function bkDays(){ return STORE.bk?Math.floor((Date.now()-STORE.bk)/864e5):null; }
function bkMark(){ STORE.bk=Date.now(); try{ localStorage.setItem(BKEY(),String(STORE.bk)); }catch(e){} }
const mb=v=>v==null?"–":v>1048576*1024?(v/1073741824).toFixed(1)+" GB":(v/1048576).toFixed(1)+" MB";
function storeChip(){ const L={ok:["ok","이 기기 자동 저장 확인됨"],new:["new","자동 저장 시험 중 — 다음에 다시 열면 확인됩니다"],bad:["bad","이 기기에서는 자동 저장이 되지 않습니다"],chk:["new","저장 상태 확인 중"]}[STORE.lv];
 return `<span class="st-chip ${L[0]}">${L[1]}</span>`; }
function storeNeedsBk(){ if(!hasData(S))return false; const d=bkDays(); const last=S._saved||0; return d==null?true:(d>=7&&last>STORE.bk); }
// 처음 화면·현장 보기 위쪽: 문제 있을 때만 짧게
function storeStrip(fv){ const parts=[];
 if(STORE.lv==="bad")parts.push(`<div class="st-bar bad"><b>자동 저장 안 됨</b> — 이렇게 열면 입력이 남지 않습니다. ${fv?"PC 화면의 '저장·내보내기 → 이 기기 저장 상태'에서 여는 방법을 확인하세요.":"아래 '이 기기 저장 상태'의 여는 방법을 확인하세요."}</div>`);

 if(STORE.lv!=="bad"&&storeNeedsBk()&&!(fv&&feat("sync"))){ const d=bkDays(); parts.push(`<div class="st-bar warn"><span>${d==null?"아직 백업 파일을 받은 적이 없습니다.":`마지막 백업 ${d}일 전`}</span><button class="btn" data-act="backup">백업 받기</button></div>`); }
 return parts.join(""); }
function storeCard(){ const ok=v=>v===true?'<b class="ok">됨</b>':v===false?'<b class="bad">안 됨</b>':'<span class="memo">확인 전</span>';
 const d=bkDays(); const isPic=v=>typeof v==="string"&&v.startsWith("data:image"); const cnt=o=>Object.values(o||{}).reduce((n,x)=>n+(x&&typeof x==="object"?Object.values(x).filter(isPic).length:isPic(x)?1:0),0); const ph=cnt(S.risk&&S.risk.photos)+cnt(S.photos);
 return `<div class="card" id="storecard"><h4>이 기기 저장 상태 ${storeChip()}</h4>
 <table class="bt"><tr><td>주 저장소 (IndexedDB)</td><td>${ok(STORE.idb)}</td></tr><tr><td>보조 저장소 (localStorage)</td><td>${ok(STORE.ls)}</td></tr>
 <tr><td>다시 열었을 때 자료 유지</td><td>${STORE.kept?`<b class="ok">확인됨</b> (이 기기에서 ${STORE.prev.n+1}번째 실행)`:'<span class="memo">처음 실행 — 닫았다가 다시 열면 확인됩니다</span>'}</td></tr>
 <tr><td>브라우저가 자료를 임의로 지우지 않도록 요청</td><td>${STORE.persist===true?'<b class="ok">허용됨</b>':STORE.persist===false?'<span class="memo">허용 안 됨 (백업을 자주 받으세요)</span>':'<span class="memo">지원 안 함</span>'}</td></tr>
 <tr><td>사용 중 / 사용 가능 용량</td><td>${mb(STORE.use)} / ${mb(STORE.quota)} · 사진 ${ph}장</td></tr>
 <tr><td>마지막 백업 파일</td><td>${d==null?'<b class="bad">받은 적 없음</b>':d===0?"오늘":d+"일 전"} <button class="btn" data-act="backup">지금 받기</button></td></tr></table>
 <details><summary><b>휴대폰·태블릿에서 여는 방법</b></summary><div class="memo" style="line-height:1.7">
 <p>이 웹앱은 파일 하나로 동작하며, 입력 내용은 <b>그 파일을 연 브라우저</b>에 저장됩니다. 메신저·파일 앱의 <b>미리보기</b>로 열면 저장되지 않거나 화면이 나오지 않습니다.</p>
 <ol><li><b>안드로이드</b>: 파일을 받은 뒤 '내 파일 → 다운로드'에서 길게 눌러 <b>'다른 앱으로 열기 → Chrome'</b>을 고릅니다. 메신저 안의 뷰어로 열지 마세요.</li>
 <li><b>아이폰·아이패드</b>: '파일' 앱의 미리보기로는 저장이 되지 않을 수 있습니다. 이 경우 회사 내부망·웹서버 등 <b>주소(https://…)로 여는 방식</b>이 필요합니다. 주소로 열어도 자료는 그 기기 안에만 저장됩니다.</li>
 <li>연 다음 위 표의 <b>'다시 열었을 때 자료 유지'</b>가 '확인됨'으로 바뀌는지 봅니다. (한 번 닫았다가 같은 방법으로 다시 열기)</li>
 <li>'확인됨'이 되지 않으면 그 기기·여는 방법은 쓰지 말고, 휴대폰은 사진·점수 확인용으로만 쓰거나 PC에서 입력하세요.</li></ol>
 <p>같은 파일이라도 <b>여는 방법(앱·주소)이 바뀌면 다른 저장소</b>로 취급되어 이전 입력이 보이지 않습니다. 이때는 백업 파일이나 '변경분 주고받기'로 옮기세요.</p></div></details></div>`; }
HOOK.data.unshift(["이 기기 저장 상태",storeCard]);
HOOK.home.unshift(["저장 알림",()=>storeStrip(false)]);
HOOK.fvTop.unshift(["저장 알림",()=>storeStrip(true)]);
document.addEventListener("click",e=>{ if(e.target.closest('[data-act="backup"]'))bkMark(); },true);
/*STORE-END*/
