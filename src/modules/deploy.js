// ── 배포 (DEPLOY) ── 주소(https)로 열 때: 홈 화면 앱 설치·오프라인·새 버전 알림 / 빈 기기 첫 시작 안내
const ONWEB=location.protocol==="https:"||location.hostname==="localhost";
const STANDALONE=(()=>{ try{ return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true; }catch(e){ return false; } })();
const IOS=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
let DP={prompt:null,waiting:null};
if(ONWEB&&"serviceWorker" in navigator&&document.querySelector('link[rel="manifest"]')){
 window.addEventListener("load",()=>{ navigator.serviceWorker.register("sw.js").then(reg=>{
  const watch=w=>{ if(!w)return; w.addEventListener("statechange",()=>{ if(w.state==="installed"&&navigator.serviceWorker.controller){ DP.waiting=w; dpRefresh(); } }); };
  if(reg.waiting&&navigator.serviceWorker.controller){ DP.waiting=reg.waiting; dpRefresh(); }
  reg.addEventListener("updatefound",()=>watch(reg.installing));
  setInterval(()=>reg.update().catch(()=>{}),6*3600e3); }).catch(e=>logErr("오프라인 준비",e)); });
 let reloading=false; navigator.serviceWorker.addEventListener("controllerchange",()=>{ if(reloading)return; reloading=true; location.reload(); });
}
window.addEventListener("beforeinstallprompt",e=>{ e.preventDefault(); DP.prompt=e; dpRefresh(); });
function dpRefresh(){ try{ render(); if(typeof fvRender==="function"&&document.getElementById("fv"))fvRender(true); }catch(e){} }
function dpUpdateBar(){ return DP.waiting?`<div class="st-bar sy"><span><b>새 버전</b>이 준비되었습니다. 입력 자료는 그대로 유지됩니다.</span><button class="btn p" data-dpupd="1">지금 적용</button></div>`:""; }
function dpInstallCard(){ if(!ONWEB)return "";
 return `<div class="card"><h4>홈 화면에 앱으로 추가 ${STANDALONE?'<span class="st-chip ok">앱으로 실행 중</span>':""}</h4>
 ${STANDALONE?`<p>홈 화면 아이콘으로 실행 중입니다. 인터넷이 없어도 열리고, 입력은 이 기기에 저장됩니다.</p>`:`<p>홈 화면에 추가하면 아이콘으로 바로 열리고 <b>인터넷이 없어도</b> 동작합니다. 입력은 이 기기 안에만 저장됩니다.</p>
 ${DP.prompt?`<div class="row"><button class="btn p" data-dpinst="1">앱으로 설치</button></div>`:""}
 <ol class="memo" style="line-height:1.7"><li><b>안드로이드 (Chrome)</b>: 오른쪽 위 ⋮ → <b>'홈 화면에 추가'</b> 또는 <b>'앱 설치'</b></li>
 <li><b>아이폰·아이패드 (Safari)</b>: 아래쪽 공유 버튼(□↑) → <b>'홈 화면에 추가'</b></li></ol>
 ${IOS?`<p class="memo"><b>아이폰 주의</b>: 홈 화면 아이콘으로 연 앱과 Safari에서 연 화면은 저장 공간이 따로입니다. <b>홈 화면에 추가한 뒤</b> 아이콘으로 열어서 자료를 불러오고, 그 뒤로는 항상 아이콘으로 여세요.</p>`:""}`}</div>`; }
function dpStart(fv){ if(hasData(S))return "";
 return `<div class="dp-start"><b>이 기기에는 아직 자료가 없습니다</b><p>보건관리 담당자에게 받은 <b>백업 파일(.json)</b>을 불러오면 바로 현장 입력을 시작할 수 있습니다. 불러온 자료는 이 기기 안에만 저장됩니다.</p>
 <label class="btn p dp-big">백업 파일 불러오기<input type="file" accept=".json,application/json" data-dpimport="1" style="display:none"></label>
 ${fv?`<button class="btn" data-fvclose="1">빈 양식으로 PC 화면에서 시작</button>`:""}</div>`; }
HOOK.home.unshift(["새 버전 알림",dpUpdateBar]);
HOOK.home.push(["첫 시작 안내",()=>dpStart(false)]);
HOOK.fvTop.unshift(["첫 시작 안내",()=>dpStart(true)]);
HOOK.fvTop.unshift(["새 버전 알림",dpUpdateBar]);
HOOK.data.splice(1,0,["홈 화면에 추가",dpInstallCard]);
document.addEventListener("click",e=>{
 if(e.target.closest("[data-dpupd]")&&DP.waiting){ save(); DP.waiting.postMessage("skip"); return; }
 if(e.target.closest("[data-dpinst]")&&DP.prompt){ DP.prompt.prompt(); DP.prompt.userChoice.finally(()=>{ DP.prompt=null; dpRefresh(); }); } },true);
document.addEventListener("change",e=>{ if(!e.target.dataset||e.target.dataset.dpimport==null)return; const f=e.target.files&&e.target.files[0]; e.target.value=""; if(!f)return;
 f.text().then(t=>{ let P; try{ P=JSON.parse(t); }catch(err){ alert("백업 파일을 읽을 수 없습니다."); return; }
  if(P&&P.kind==="msd-changes"){ alert("이 파일은 '변경분' 파일입니다. 처음에는 담당자에게 '백업 파일'을 받아 불러오세요."); return; }
  const ui=S.ui; S=Object.assign(BLANK(),P); S.ui=Object.assign({},S.ui,{mode:ui.mode,tab:ui.tab}); delete S._sync; migrate(); save(); render(); if(document.getElementById("fv"))fvRender(); }); },true);
/*DEPLOY-END*/
