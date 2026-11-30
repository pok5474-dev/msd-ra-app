// ── 기반 (BASE) ── 자료 버전·자동 변환 / 복원 지점 / 변경 시각 기록 / 기능 켜기·끄기 / 안전 실행·오류 기록
// 새 기능은 이 기반 위에 '모듈'로 붙인다: ① 자료 구조를 바꿀 땐 SCHEMA를 올리고 MIGS[새 번호]만 추가
// ② 화면은 HOOK.<자리>.push(fn) 로 끼워 넣음(오류가 나도 그 칸만 안내로 바뀌고 본 화면은 유지) ③ FEATS로 기기별 끄기 가능
const SCHEMA=3;
const MIGS={
 2:s=>{ if(!s._mt||typeof s._mt!=="object")s._mt={}; }        // v2: 칸별 마지막 수정 시각(_mt) — 기기 간 변경분 주고받기의 기준
 ,3:s=>{ (s.tbm||[]).forEach((t,i)=>{ if(t&&!t.id)t.id=`TB-${t.date||"0000-00-00"}-${i+1}`; }); }   // v3: TBM 기록에 고유번호 — 휴대폰에서 만든 TBM이 PC의 다른 기록을 덮지 않게
};
const FEATS={fv:"현장 보기 (휴대폰·태블릿 카드 화면)",xi:"엑셀에서 평가 점수 다시 불러오기",sync:"휴대폰 ↔ PC 변경분 주고받기",todo:"오늘 할 일",tbmq:"TBM 간편 기록 (현장 보기)"};
const HOOK={home:[],data:[],fvTop:[]};
let BASE_MSG="", LAST=null, ERRS=[], BOOTING=true;
const FKEY=()=>"feat|"+KEY, EKEY=()=>"err|"+KEY;
function feat(k){ try{ const o=JSON.parse(localStorage.getItem(FKEY())||"{}"); return o[k]!==false; }catch(e){ return true; } }
function featSet(k,on){ try{ const o=JSON.parse(localStorage.getItem(FKEY())||"{}"); o[k]=!!on; localStorage.setItem(FKEY(),JSON.stringify(o)); }catch(e){} featClass(); }
function featClass(){ Object.keys(FEATS).forEach(k=>document.body&&document.body.classList.toggle("nofeat-"+k,!feat(k))); }
function logErr(where,e){ const m=(e&&(e.stack||e.message))||String(e); ERRS.unshift({at:new Date().toISOString().slice(0,19).replace("T"," "),where,m:String(m).slice(0,600)}); ERRS=ERRS.slice(0,20);
 try{ localStorage.setItem(EKEY(),JSON.stringify(ERRS)); }catch(_){} }
try{ ERRS=JSON.parse(localStorage.getItem("err|"+KEY)||"[]"); }catch(e){ ERRS=[]; }
window.addEventListener("error",e=>logErr("화면",e.error||e.message));
window.addEventListener("unhandledrejection",e=>logErr("처리",e.reason));
function safe(name,fn){ try{ return fn(); }catch(e){ logErr(name,e); console.error(e); return `<div class="warn">'${esc(name)}' 부분을 표시하지 못했습니다. 입력 자료는 그대로 있으며 다른 기능은 정상입니다. ('결과·데이터 → 저장·내보내기 → 오류 기록' 참고)</div>`; } }
function hook(slot){ return (HOOK[slot]||[]).map(([name,fn,fk])=>fk&&!feat(fk)?"":safe(name,fn)).join(""); }
// ─ 자료 버전 변환 (변환 전 복원 지점을 남기고, 실패하면 원래 자료로 되돌림) ─
const hasData=s=>!!(s&&((s.procs||[]).length||(s.tasks||[]).length||(s.site&&s.site.name)));
function baseMigrate(){ const from=+S.schema||1;
 if(from>SCHEMA){ BASE_MSG=`이 자료는 더 새로운 버전의 웹앱(자료 버전 ${from})에서 저장되었습니다. 이 웹앱에 없는 항목은 그대로 보존되지만 화면에 보이지 않을 수 있습니다. 최신 웹앱 파일을 쓰세요.`; return; }
 if(from===SCHEMA){ mtBase(); return; }
 const keep=JSON.stringify(S);
 try{ for(let v=from+1;v<=SCHEMA;v++){ if(MIGS[v])MIGS[v](S); S.schema=v; } }
 catch(e){ logErr("자료 변환",e); S=JSON.parse(keep); BASE_MSG="자료 형식을 새 버전으로 바꾸는 중 문제가 생겨 원래 자료를 그대로 두었습니다. 백업 파일을 받아 두세요."; mtBase(); return; }
 { const K0=JSON.parse(keep); if(BOOTING&&K0._saved&&hasData(K0)) snapAdd(`자료 버전 ${from} → ${SCHEMA} 변환 전`,keep).catch(e=>logErr("버전 변환 전 복원 지점",e)); }
 mtBase(); }
// ─ 칸별 수정 시각 (_mt) ─ 배열 중 id가 있는 항목은 '#id', 없는 항목은 '@번호'로 표시해 기기마다 순서가 달라도 같은 칸을 찾음
const MT_SKIP=new Set(["ui","_mt","_saved","schema","_sync","_del","archive"]);
function flat(o,pre,out){ if(Array.isArray(o)){ if(o.length&&o.every(x=>x&&typeof x==="object"&&!Array.isArray(x))){ o.forEach((x,i)=>flat(x,pre+(x.id?"#"+x.id:"@"+i)+".",out)); } else out[pre.slice(0,-1)]=JSON.stringify(o); return out; }
 if(o&&typeof o==="object"){ for(const k in o){ if(!pre&&MT_SKIP.has(k))continue; flat(o[k],pre+k+".",out); } return out; }
 if(pre)out[pre.slice(0,-1)]=o; return out; }
const flatS=()=>flat(S,"",{});
function mtBase(){ LAST=flatS(); LASTEL=null; if(!S._mt)S._mt={}; }
// id가 있는 항목(작업·공정·위험·TBM 등)이 통째로 지워지면 _del에 '지운 시각'을 남겨 다른 기기에 전달
function elKeys(flatObj){ const out=new Set(); for(const k in flatObj){ let i=k.indexOf("#"); while(i>=0){ const j=k.indexOf(".",i); if(j<0)break; out.add(k.slice(0,j)); i=k.indexOf("#",j); } } return out; }
let LASTEL=null;
function mtTrack(){ if(!LAST||!S._mt)return; const now=Date.now(), cur=flatS();
 for(const k in cur) if(cur[k]!==LAST[k]) S._mt[k]=now;
 for(const k in LAST) if(!(k in cur)) S._mt[k]=now;
 const el=elKeys(cur); if(!LASTEL)LASTEL=elKeys(LAST); if(!S._del)S._del={};
 LASTEL.forEach(e=>{ if(!el.has(e))S._del[e]=now; });
 el.forEach(e=>{ if(S._del[e])delete S._del[e]; });
 LAST=cur; LASTEL=el; }
function keySeg(k){ const out=[]; let buf=""; for(const ch of k){ if(ch==="."){ out.push(buf); buf=""; } else buf+=ch; } out.push(buf); return out; }
// 안정 키 → 현재 자료 위치. make=true면 빠진 객체를 만듦(배열 id 항목은 만들지 않음 — 새 항목은 별도로 추가)
function keyResolve(k,make){ const seg=keySeg(k); let o=S; const path=[];
 for(let i=0;i<seg.length;i++){ let s=seg[i]; const last=i===seg.length-1;
  if(Array.isArray(o)&&(s[0]==="#"||s[0]==="@")){ const idx=s[0]==="#"?o.findIndex(x=>x&&x.id===s.slice(1)):+s.slice(1); if(idx<0||idx>=o.length&&s[0]==="#")return null; if(!o[idx]){ if(!make)return null; o[idx]={}; } path.push(idx); if(last)return {o,k:idx,path}; o=o[idx]; continue; }
  if(o==null||typeof o!=="object")return null; path.push(s); if(last)return {o,k:s,path};
  if(o[s]==null){ if(!make)return null; o[s]=(seg[i+1]&&(seg[i+1][0]==="#"||seg[i+1][0]==="@"))?[]:{}; } o=o[s]; }
 return null; }
function keyGet(k){ const r=keyResolve(k,false); if(!r)return undefined; const v=r.o[r.k]; return Array.isArray(v)&&!(v.length&&v.every(x=>x&&typeof x==="object"&&!Array.isArray(x)))?JSON.stringify(v):v; }
function keySet(k,v,isArr){ const r=keyResolve(k,true); if(!r)return false; r.o[r.k]=isArr&&typeof v==="string"?JSON.parse(v):v; return true; }
// ─ 복원 지점 (IndexedDB에 따로 보관: 변환 전 / 가져오기·병합·초기화 전 / 하루 첫 실행) ─
const SNAPMAX={event:4,daily:3};
function idbK(op,key,val){ return new Promise((res,rej)=>{ if(!DB)return rej(new Error("no db")); try{ const tx=DB.transaction(ST,op==="get"?"readonly":"readwrite"), st=tx.objectStore(ST);
 const q=op==="get"?st.get(key):op==="del"?st.delete(key):st.put(val,key); if(op==="get"){ q.onsuccess=()=>res(q.result); q.onerror=()=>rej(q.error); } else { tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); tx.onabort=()=>rej(tx.error); } }catch(e){ rej(e); } }); }
async function snapList(){ try{ return JSON.parse((await idbK("get",KEY+"|snaps"))||"[]"); }catch(e){ return []; } }
let SNAPQ=Promise.resolve();
function snapAdd(label,str,kind="event"){ str=str||JSON.stringify(S); const p=SNAPQ.then(()=>snapAdd0(label,str,kind)); SNAPQ=p.catch(()=>{}); return p; }
async function snapAdd0(label,str,kind){ if(!DB)return false; try{ if(str.length>40e6)return false;
 const L=await snapList(), id=Date.now().toString(36); await idbK("put",KEY+"|snap|"+id,str); L.unshift({id,label,kind,at:Date.now(),kb:Math.round(str.length/1024)});
 const drop=[]; ["event","daily"].forEach(kd=>{ L.filter(x=>x.kind===kd).slice(SNAPMAX[kd]).forEach(x=>drop.push(x)); });
 for(const x of drop){ try{ await idbK("del",KEY+"|snap|"+x.id); }catch(e){} }
 await idbK("put",KEY+"|snaps",JSON.stringify(L.filter(x=>!drop.includes(x)))); return true; }catch(e){ logErr("복원 지점",e); return false; } }
async function snapDaily(){ if(!hasData(S))return; await SNAPQ; const L=await snapList(); const d=today(); if(L.some(x=>x.kind==="daily"&&new Date(x.at).toISOString().slice(0,10)===d))return; await snapAdd("하루 첫 실행 시 자동 보관",null,"daily"); }
async function snapRestore(id){ try{ const str=await idbK("get",KEY+"|snap|"+id); if(!str)throw new Error("없음"); await snapAdd("되돌리기 직전 자료"); const ui=S.ui; S=Object.assign(BLANK(),JSON.parse(str)); S.ui=Object.assign({},S.ui,{mode:ui.mode,tab:ui.tab}); migrate(); save(); render(); alert("선택한 시점의 자료로 되돌렸습니다. (되돌리기 직전 자료도 복원 지점에 남겨 두었습니다)"); }
 catch(e){ logErr("복원",e); alert("되돌리지 못했습니다: "+e.message); } }
async function snapDownload(id){ const str=await idbK("get",KEY+"|snap|"+id).catch(()=>null); if(!str){ alert("복원 지점을 읽지 못했습니다."); return; } download(new Blob([str],{type:"application/json"}),`복원지점_${id}.json`); }
// 큰 변경 직전에 부르는 공용 함수 (가져오기·병합·예시·초기화·엑셀 반영·변경분 반영)
function beforeBig(label){ if(hasData(S))snapAdd(label).catch(e=>logErr("복원 지점",e)); }
// ─ 복원 지점·기능·오류 카드 (저장·내보내기 화면) ─
let SNAPS=null;
function baseCards(){ if(SNAPS===null){ SNAPS=[]; snapList().then(L=>{ SNAPS=L; if(S.ui.tab==="data")render(); }).catch(e=>logErr("복원 지점 목록",e)); }
 const fm=t=>{ const d=new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
 return `<div class="card"><h4>복원 지점 (자동 보관)</h4><p>자료를 크게 바꾸기 직전(백업·제출 파일·엑셀·변경분 불러오기, 예시 자료, 모두 지우기, 버전 변환)과 하루 첫 실행 때 이 기기에 자동으로 보관합니다. 잘못 반영했을 때 이 시점으로 되돌릴 수 있습니다.</p>
 ${DB?(SNAPS.length?`<table class="bt"><tr><th>시각</th><th>내용</th><th>크기</th><th></th></tr>${SNAPS.map(x=>`<tr><td class="nw">${fm(x.at)}</td><td>${esc(x.label)}</td><td class="nw">${x.kb>1024?(x.kb/1024).toFixed(1)+" MB":x.kb+" KB"}</td><td class="nw"><button class="btn" data-snapgo="${x.id}">되돌리기</button> <button class="btn" data-snapdl="${x.id}">파일</button></td></tr>`).join("")}</table>`:`<p class="memo">아직 보관된 지점이 없습니다.</p>`):`<p class="memo">이 브라우저에서는 복원 지점을 보관할 수 없습니다. 백업 파일을 자주 받아 두세요.</p>`}</div>
 <div class="card"><h4>새 기능 켜기·끄기 (이 기기만)</h4><p>새로 추가된 기능이 이 기기에서 불편하거나 문제가 있으면 꺼 둘 수 있습니다. 꺼도 입력 자료는 지워지지 않습니다.</p>${Object.entries(FEATS).map(([k,l])=>`<label class="chk"><input type="checkbox" data-feat="${k}" ${feat(k)?"checked":""}> ${esc(l)}</label>`).join("")}</div>
 ${ERRS.length?`<div class="card"><h4>오류 기록 (${ERRS.length})</h4><p>웹앱 안에서 난 오류를 기록해 둡니다. 문제를 알릴 때 이 내용을 함께 보내 주세요. 입력 자료와는 관계없습니다.</p><textarea readonly rows="5" style="font-size:11px">${esc(ERRS.map(e=>`[${e.at}] ${e.where}: ${e.m}`).join("\n\n"))}</textarea><div class="row"><button class="btn" data-errclr="1">기록 지우기</button></div></div>`:""}`; }
document.addEventListener("click",e=>{ const b=e.target.closest("[data-snapgo],[data-snapdl],[data-errclr]"); if(!b)return;
 if(b.dataset.snapgo){ const x=(SNAPS||[]).find(s=>s.id===b.dataset.snapgo); if(x&&confirm(`'${x.label}' 시점의 자료로 되돌릴까요? 지금 자료는 복원 지점에 따로 보관됩니다.`)){ snapRestore(x.id).then(()=>{ SNAPS=null; render(); }).catch(e=>logErr("복원",e)); } }
 if(b.dataset.snapdl)snapDownload(b.dataset.snapdl).catch(e=>logErr("복원 지점 받기",e));
 if(b.dataset.errclr){ ERRS=[]; try{ localStorage.removeItem(EKEY()); }catch(_){} render(); } },true);
document.addEventListener("change",e=>{ const k=e.target.dataset&&e.target.dataset.feat; if(!k)return; featSet(k,e.target.checked); if(k==="fv"&&!e.target.checked&&typeof fvClose==="function"&&document.getElementById("fv"))fvClose(); render(); },true);
/*BASE-END*/
