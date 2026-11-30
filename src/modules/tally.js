// ── ② 증상조사 설문지 인쇄·집계 도우미 (TY) ── 걷은 설문지를 한 장씩 넘기며 버튼으로 세면 공정별 인원이 채워짐
// 개인 응답은 저장하지 않음: 세는 동안 숫자 합계만 화면 메모리에 있고, '집계 반영' 때 공정별 인원으로만 들어감
let TY=null;
const TY_SEV=["약함","중간","심함","매우 심함"];
function tyNew(pid){ return {pid,n:0,sym:0,mgmt:0,pain:0,parts:PARTS.map(()=>0),cur:{has:null,parts:[],sev:null,long:null,often:null},last:null}; }
function tyOpen(pid){ TY=tyNew(pid||(vProcs()[0]||{}).id); tyRender(); }
function tyClassify(c){ if(!c.has)return {sym:0,mgmt:0,pain:0}; const mid=c.sev!=null&&c.sev>=1, mgmt=mid&&(c.long===true||c.often===true); return {sym:1,mgmt:mgmt?1:0,pain:mgmt&&c.sev>=2?1:0}; }
function tyReady(c){ return c.has===false||(c.has===true&&c.parts.length&&c.sev!=null&&c.long!=null&&c.often!=null); }
function tyNext(){ const c=TY.cur; if(!tyReady(c))return; const k=tyClassify(c); const d={n:1,sym:k.sym,mgmt:k.mgmt,pain:k.pain,parts:PARTS.map((_,j)=>c.has&&c.parts.includes(j)?1:0)};
 TY.n++; TY.sym+=d.sym; TY.mgmt+=d.mgmt; TY.pain+=d.pain; d.parts.forEach((v,j)=>TY.parts[j]+=v); TY.last=d; TY.cur={has:null,parts:[],sev:null,long:null,often:null}; tyRender(); }
function tyUndo(){ const d=TY.last; if(!d)return; TY.n--; TY.sym-=d.sym; TY.mgmt-=d.mgmt; TY.pain-=d.pain; d.parts.forEach((v,j)=>TY.parts[j]-=v); TY.last=null; tyRender(); }
function tyApply(mode){ const o=S.symp[TY.pid]=S.symp[TY.pid]||{}; const add=mode==="add"; const v=(k,x)=>add?(+(o[k]||0))+x:x;
 o.resp=v("resp",TY.n); o.sym=v("sym",TY.sym); o.mgmt=v("mgmt",TY.mgmt); o.pain=v("pain",TY.pain); o.parts=PARTS.map((_,j)=>add?(+((o.parts||[])[j]||0))+TY.parts[j]:TY.parts[j]);
 S.sympSrc={file:"설문지 집계 도우미",date:today(),rows:TY.n}; const pn=procName(TY.pid); TY=null; tyRender(); save(); render(); alert(`'${pn}' 공정 집계를 ${add?"기존 값에 더해":"새로"} 반영했습니다.`); }
function tyRender(){ let el=document.getElementById("ty"); if(!TY){ if(el)el.remove(); if(!document.getElementById("fv"))document.body.style.overflow=""; return; }
 if(!el){ el=document.createElement("div"); el.id="ty"; document.body.appendChild(el); } document.body.style.overflow="hidden";
 const c=TY.cur, ch=(on,attr,l,sub="")=>`<button class="${on?"on":""}" ${attr}>${l}${sub?`<small>${sub}</small>`:""}</button>`, ex=S.symp[TY.pid]||{};
 el.innerHTML=`<div class="nw-top"><button data-tyx="1">✕</button><div><b>설문지 넘기며 세기</b><span>개인 응답은 저장되지 않고 공정별 인원만 반영됩니다</span></div></div>
 <div class="nw-body"><div class="nw-row"><label>공정<select class="nw-in" data-typroc="1" ${TY.n?"disabled":""}>${vProcs().map(p=>`<option value="${esc(p.id)}" ${p.id===TY.pid?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label></div>
 <div class="ty-sum"><span>센 설문지 <b>${TY.n}</b>장</span><span>증상자 <b>${TY.sym}</b></span><span>관리대상자 <b>${TY.mgmt}</b></span><span>통증 호소자 <b>${TY.pain}</b></span></div>
 <h3>${TY.n+1}번째 설문지</h3>
 <div class="nw-lab">아픈 곳이 있다고 답했나요?</div><div class="nw-chips">${ch(c.has===false,'data-tyhas="0"',"없음")}${ch(c.has===true,'data-tyhas="1"',"있음")}</div>
 ${c.has?`<div class="nw-lab">아픈 부위 (모두)</div><div class="nw-chips">${PARTS.map((p,j)=>ch(c.parts.includes(j),`data-typart="${j}"`,p)).join("")}</div>
 <div class="nw-lab">가장 아픈 부위의 아픈 정도</div><div class="nw-chips">${TY_SEV.map((s,j)=>ch(c.sev===j,`data-tysev="${j}"`,s)).join("")}</div>
 <div class="nw-lab">아픈 기간</div><div class="nw-chips">${ch(c.long===false,'data-tylong="0"',"1주 미만")}${ch(c.long===true,'data-tylong="1"',"1주 이상")}</div>
 <div class="nw-lab">아픈 빈도</div><div class="nw-chips">${ch(c.often===false,'data-tyoften="0"',"1달에 1번 미만")}${ch(c.often===true,'data-tyoften="1"',"1달에 1번 이상")}</div>
 ${tyReady(c)?`<div class="st-bar sy">${(k=>k.pain?"통증 호소자 (관리대상자 포함)":k.mgmt?"관리대상자":"증상자 (관리대상 기준 미만)")(tyClassify(c))}</div>`:""}`:""}
 ${TY.last?`<p class="nw-u">방금 센 설문지를 잘못 눌렀다면 <a href="#" data-tyundo="1">한 장 되돌리기</a></p>`:""}
 ${TY.n?`<div class="ty-apply"><div class="nw-lab">다 셌으면 반영</div>${isNum(ex.resp)?`<p class="nw-u">이 공정에 이미 응답자 ${ex.resp}명이 있습니다.</p><div class="nw-row"><button class="btn" data-tyapply="add">기존 값에 더하기</button><button class="btn p" data-tyapply="set">새 값으로 바꾸기</button></div>`:`<button class="btn p" data-tyapply="set" style="width:100%">'${esc(procName(TY.pid))}' 집계 반영</button>`}</div>`:""}
 </div><div class="nw-foot"><button data-tyx="1">닫기</button><button class="p" data-tynext="1" ${tyReady(c)?"":"disabled"}>다음 장 ›</button></div>`; }
// 설문지 인쇄 (이름 칸 없음): 공정명·날짜만, 공정 인원 수만큼
function tyPrint(){ const ps=vProcs().filter(p=>p.name); const w=window.open("","_blank"); if(!w){ alert("새 창이 막혔습니다. 팝업을 허용해 주세요."); return; }
 const q=(t,opts)=>`<div class="q"><b>${t}</b><div>${opts.map(o=>`<span>□ ${o}</span>`).join("")}</div></div>`;
 const one=p=>`<section><h1>근골격계 증상 설문</h1><p class="m">공정: <b>${esc(p.name)}</b> · 작성일: 20&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;.&nbsp;&nbsp;&nbsp;. · <b>이름은 쓰지 않습니다</b></p>
 <p>지난 1년 동안 일 때문에 아래 부위가 아프거나 불편한 적이 있으면 표시해 주세요.</p>
 ${q("1. 아픈 곳이 있었나요?",["없음 (여기서 끝)","있음"])}${q("2. 아픈 부위 (모두 표시)",PARTS)}${q("3. 가장 아픈 부위의 아픈 정도",["약함 (약간 불편)","중간 (작업 중 신경 쓰임)","심함 (작업에 지장)","매우 심함 (일상생활도 어려움)"])}
 ${q("4. 아픈 기간 (한 번 아프면)",["1일 미만","1일~1주 미만","1주~1달 미만","1달~6달 미만","6달 이상"])}${q("5. 아픈 빈도",["6달에 1번","2~3달에 1번","1달에 1번","1주에 1번","매일"])}
 ${q("6. 지난 1주 동안에도 아팠나요?",["아니오","예"])}<p class="f">작성한 설문지는 보건관리 담당자에게 직접 내 주세요. 개인 응답은 공정별 인원 집계에만 쓰이고 웹앱에는 저장되지 않습니다.</p></section>`;
 const html=`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>근골격계 증상 설문지</title><style>body{font:13.5px/1.55 sans-serif;color:#111;margin:0}section{page-break-after:always;padding:18mm 16mm}h1{font-size:20px;margin:0 0 6px}.m{border-bottom:2px solid #1F4E79;padding-bottom:6px}.q{border:1px solid #bbb;border-radius:6px;padding:8px 10px;margin:8px 0}.q div{display:flex;flex-wrap:wrap;gap:6px 18px;margin-top:4px}.f{font-size:12px;color:#444;margin-top:14px}@media screen{section{border-bottom:6px solid #ddd}}</style></head><body>
 ${ps.map(p=>Array.from({length:Math.max(1,+p.n||1)},()=>one(p)).join("")).join("")}<script>setTimeout(()=>print(),300)<\/script></body></html>`;
 w.document.write(html); w.document.close(); }
function tyBar(){ return `<div class="row noprint ty-bar"><b>종이 설문으로 걷었다면</b><button class="btn" data-typrint="1">설문지 인쇄 (공정 인원 수만큼, 이름 칸 없음)</button><button class="btn p" data-tyopen="1">설문지 넘기며 세기</button></div>`; }
HOOK["tab:symp"]=HOOK["tab:symp"]||[]; HOOK["tab:symp"].push(["설문 집계 도우미",tyBar]);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s);
 if(q("[data-tyopen]")){ tyOpen(); return; } if(q("[data-typrint]")){ tyPrint(); return; } if(!TY)return;
 if(q("[data-tyx]")){ if(TY.n&&!confirm(`센 ${TY.n}장을 반영하지 않고 닫을까요? (센 숫자는 저장되지 않습니다)`))return; TY=null; tyRender(); return; }
 const c=TY.cur; let b;
 if(b=q("[data-tyhas]")){ c.has=b.dataset.tyhas==="1"; if(!c.has){ c.parts=[]; c.sev=c.long=c.often=null; } tyRender(); return; }
 if(b=q("[data-typart]")){ const j=+b.dataset.typart; c.parts=c.parts.includes(j)?c.parts.filter(x=>x!==j):c.parts.concat(j); tyRender(); return; }
 if(b=q("[data-tysev]")){ c.sev=+b.dataset.tysev; tyRender(); return; } if(b=q("[data-tylong]")){ c.long=b.dataset.tylong==="1"; tyRender(); return; } if(b=q("[data-tyoften]")){ c.often=b.dataset.tyoften==="1"; tyRender(); return; }
 if(q("[data-tynext]")){ tyNext(); return; } if(q("[data-tyundo]")){ e.preventDefault(); tyUndo(); return; } if(b=q("[data-tyapply]")){ tyApply(b.dataset.tyapply); } },true);
document.addEventListener("change",e=>{ if(TY&&e.target.dataset&&e.target.dataset.typroc!=null){ TY=tyNew(e.target.value); tyRender(); } },true);
/*TY-END*/
