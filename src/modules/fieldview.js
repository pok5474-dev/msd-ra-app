// ── 현장 보기 (휴대폰·태블릿) — 가로 스크롤 없이 한 화면에 꼭 필요한 것만 ──
let FV=null;
const FV_A=["매우 쉬움","쉬움","약간 힘듦","힘듦","매우 힘듦"], FV_B=["아주 가끔","가끔","자주","계속","초과근무"];
const FV_Bd=["2개월마다 1~2회","하루 또는 주 2~3일","1일 4시간","1일 4시간 이상","1일 8시간 이상"];
const fvShort=s=>String(s||"").split(" (")[0];
const fvDetail=s=>{ const t=String(s||""), a=t.indexOf("("), b=a<0?-1:t.indexOf(")",a+1); return b<0?"":t.slice(a+1,b); };
function fvRows(){ let rows=riskRows(); if(FV.proc)rows=rows.filter(r=>r.pid===FV.proc);
 if(FV.only)rows=rows.filter(r=>{ const s=rStatus(r); return s&&s!=="완료"&&s!=="진행 중"; });
 const tids=typeof tdFvIds==="function"&&feat("todo")?tdFvIds():null; if(tids)rows=rows.filter(r=>tids.includes(r.id));
 const q=(FV.q||"").trim(); if(q)rows=rows.filter(r=>(r.id+" "+(r.task||"")+" "+(r.cause||"")).includes(q)); return rows; }
function fvGrade(g,n,pre){ return g?`<span class="fv-g fv-g${g}">${pre||""}${g}${n!==""&&n!=null?" "+n:""}</span>`:`<span class="fv-g">${pre||""}미평가</span>`; }
function fvSt(s){ const c={"대책 미수립":"r","목표일 경과":"r","상 등급 수용 불가":"r","잔여 위험 수용 미결정":"y","진행 중":"b","완료":"g"}[s]||""; return s?`<span class="fv-st fv-st-${c}">${esc(s)}</span>`:""; }
function fvOpen(){ FV=FV||{view:"list",tab:"eval",proc:"",q:"",only:false,id:null}; fvRender(); }
function fvClose(){ try{sessionStorage.setItem("fvOff","1");}catch(e){} FV=null; const el=document.getElementById("fv"); if(el)el.remove(); document.body.style.overflow=""; render(); }
function fvSeg(path,val,labels,detail){ return `<div class="fv-seg">${[1,2,3,4,5].map(n=>`<button class="${+val===n?"on":""}" data-fvset="${path}|${n}"><b>${n}</b><span>${esc(labels[n-1])}</span></button>`).join("")}</div>${isNum(val)&&detail?`<div class="fv-det">${+val}점: ${esc(detail[+val-1])}</div>`:""}`; }
function fvIn(path,o={}){ const v=getP(path); const val=v==null?"":v;
 if(o.area)return `<textarea data-fvk="${path}" rows="${o.rows||3}" placeholder="${esc(o.ph||"")}">${esc(val)}</textarea>`;
 return `<input data-fvk="${path}" ${o.num?'data-fvn="1" inputmode="decimal"':""} type="${o.date?"date":"text"}" value="${esc(val)}" placeholder="${esc(o.ph||"")}">`; }
function fvList(){ const rows=fvRows(), all=riskRows(); const todo=all.filter(r=>{ const s=rStatus(r); return s&&s!=="완료"&&s!=="진행 중"; }).length;
 return `<div class="fv-top"><div class="fv-tt"><b>현장 보기</b><span>${esc(S.site.name||"")}</span></div><button class="fv-pc" data-fvclose="1">PC 화면</button></div>
 <div class="fv-tools"><select data-fvproc="1"><option value="">전체 공정 (${all.length})</option>${S.procs.filter(p=>p.name).map(p=>`<option value="${p.id}" ${FV.proc===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select>
 <label class="fv-only ${FV.only?"on":""}"><input type="checkbox" data-fvonly="1" ${FV.only?"checked":""}> 할 일만 (${todo})</label>
 <input class="fv-q" data-fvq="1" value="${esc(FV.q||"")}" placeholder="번호·작업 이름 찾기">${("BarcodeDetector" in window)&&hasData(S)?`<button class="fv-qrs" data-qrscan="1" title="공정 QR 찍기">QR</button>`:""}</div>
 <div class="fv-body">${rows.length?rows.map(r=>{ const t=r.zone===1?S.tasks.find(x=>x.id===r.id):null; const ru=t&&rula(t.rula), rb=t&&reba(t.reba);
  const pose=r.zone===1?`<span class="fv-pose">${ru?`RULA ${ru.fin}`:rb?`REBA ${rb.fin}`:(t&&t.pre&&t.pre.tool?`예비 ${esc(t.pre.tool)} ${esc(t.pre.score??"")}`:"자세 평가 전")}</span>`:"";
  return `<button class="fv-card" data-fvitem="${esc(r.id)}"><div class="fv-c1"><span class="fv-id">${esc(r.id)}</span><span class="fv-proc">${esc(r.proc||"")}</span>${fvSt(rStatus(r))}</div><div class="fv-name">${esc(r.task||r.cause||"")}</div><div class="fv-c3">${fvGrade(r.J,r.I,"현재 ")}<span class="fv-ar">→</span>${r.S?fvGrade(r.T,r.S,"개선 후 "):`<span class="fv-g">개선 후 미정</span>`}${pose}</div></button>`; }).join(""):`<div class="fv-empty">해당하는 항목이 없습니다.</div>`}</div>`; }
function fvItem(){ const rows=fvRows(); let k=rows.findIndex(r=>r.id===FV.id); if(k<0){ const all=riskRows(); const r0=all.find(r=>r.id===FV.id); if(!r0){ FV.view="list"; return fvList(); } rows.splice(0,rows.length,...all); k=all.indexOf(r0); }
 const r=rows[k], t=r.zone===1?S.tasks.find(x=>x.id===r.id):null, ti=t?S.tasks.indexOf(t):-1, b=r.base, R=regGet();
 const tabs=[["eval","평가",!r.J],["meas","대책",(r.J==="상"||r.J==="중")&&!r.m.K],["photo","사진",false]];
 let body="";
 if(FV.tab==="eval"){
  if(r.zone===1){ body+=`<div class="fv-lab">작업부하 A <small>(중대성으로 사용)</small></div>${fvSeg(`tasks.${ti}.A`,t.A,FV_A)}<div class="fv-lab">작업빈도 B <small>(가능성으로 사용)</small></div>${fvSeg(`tasks.${ti}.B`,t.B,FV_B,FV_Bd)}`;
   if(r.adjG||r.adjH)body+=`<div class="fv-note">위험성평가표에서 가능성·중대성을 따로 조정한 값이 있어, 아래 위험성은 조정값으로 계산됩니다.</div>`; }
  else body+=`<div class="fv-lab">가능성</div>${fvSeg(`${b}.G`,r.m.G,R.lik.map(fvShort),R.lik.map(fvDetail))}<div class="fv-lab">중대성</div>${fvSeg(`${b}.H`,r.m.H,R.sev.map(fvShort),R.sev.map(fvDetail))}`;
  body+=`<div class="fv-res">현재 위험성 ${fvGrade(r.J,r.I)}</div>`;
  if(t){ const ru=rula(t.rula), rb=reba(t.reba), nl=typeof nleJob==="function"?nleJob(t):(t.nle&&nle(t.nle,t.kg));
   body+=`<div class="fv-lab">자세·들기 평가</div><div class="fv-two fv-3b"><button class="fv-big" data-pwopen="rula:${ti}"><b>RULA</b><span>${ru?`${ru.fin}점 · 조치수준 ${ru.lv}`:"그림으로 평가"}</span></button><button class="fv-big" data-pwopen="reba:${ti}"><b>REBA</b><span>${rb?`${rb.fin}점 · ${rb.lv}`:"그림으로 평가"}</span></button><button class="fv-big" data-nwopen="${ti}"><b>NLE</b><span>${nl&&nl.LI!=null?`${nl.cli?"CLI":"LI"} ${fmt(nl.LI)}`:"들기 안내 입력"}</span></button></div>${nl&&nl.LI!=null?`<div class="fv-det">${nl.cli?`NLE 복합 들기 지수 CLI (들기 ${nl.n}개)`:"NLE 들기 지수"} ${fmt(nl.LI)} — ${esc(nl.lv)}</div>`:""}${t.pre&&t.pre.tool?`<div class="fv-det">사진 판독 예비: ${esc(t.pre.tool)} ${esc(t.pre.score??"")}${t.pre.lv!==""&&t.pre.lv!=null?` / 조치수준 ${esc(t.pre.lv)}`:""}</div>`:""}
   <div class="fv-lab">작업 조건</div><div class="fv-three"><label>노출(시간/일)${fvIn(`tasks.${ti}.hours`,{num:1})}</label><label>횟수(회/일)${fvIn(`tasks.${ti}.reps`,{num:1})}</label><label>중량(kg)${fvIn(`tasks.${ti}.kg`,{num:1})}</label></div>`; }
  else body+=`<div class="fv-lab">현재 안전조치</div>${fvIn(b+".ctrl",{area:1,rows:2,ph:"지금 하고 있는 조치 (예: 안전블록 사용)"})}`; }
 if(FV.tab==="meas"){ const Ql=r.zone===1?FV_B:R.lik.map(fvShort), Rl=r.zone===1?FV_A:R.sev.map(fvShort);
  body+=`<div class="fv-lab">감소대책</div>${fvIn(b+".K",{area:1,rows:3,ph:"무엇을 바꿀지 (예: 부품 받침대 설치)"})}
  <div class="fv-two"><label>담당${fvIn(b+".N",{ph:"이름"})}</label><label>목표일${fvIn(b+".O",{date:1})}</label></div>
  <div class="fv-lab">개선 후 ${r.zone===1?"빈도 (가능성)":"가능성"}</div>${fvSeg(b+".Q",r.m.Q,Ql)}<div class="fv-lab">개선 후 ${r.zone===1?"부하 (중대성)":"중대성"}</div>${fvSeg(b+".R",r.m.R,Rl)}
  <div class="fv-res">개선 후 위험성 ${r.S?fvGrade(r.T,r.S):'<span class="fv-g">미정</span>'} ${fvSt(rStatus(r))}</div>
  ${(r.T==="중"||r.T==="상")?`<div class="fv-two"><label>남은 위험 수용<select data-fvk="${b}.accept"><option value="">결정 전</option>${["수용","수용 안 함 (추가 대책)"].map(x=>`<option ${r.m.accept===x?"selected":""}>${x}</option>`).join("")}</select></label><label>결정자${fvIn(b+".accBy",{ph:"사업주·책임자"})}</label></div>`:""}
  <div class="fv-two"><label>완료일${fvIn(b+".P",{date:1})}</label><button class="fv-done" data-fvdone="${b}">오늘 완료</button></div>`; }
 if(FV.tab==="photo"){ const ph=S.risk.photos[r.id]||{};
  body+=["before","after"].map(kk=>`<div class="fv-lab">${kk==="before"?"개선 전":"개선 후"}</div><div class="fv-ph">${ph[kk]?`<img src="${ph[kk]}" alt="">`:`<span>사진 없음</span>`}</div>
   <div class="fv-three"><label class="fv-btn p">촬영<input type="file" accept="image/*" capture="environment" data-fvphoto="${esc(r.id)}|${kk}"></label><label class="fv-btn">앨범에서<input type="file" accept="image/*" data-fvphoto="${esc(r.id)}|${kk}"></label>${ph[kk]?`<button class="fv-btn d" data-fvphdel="${esc(r.id)}|${kk}">삭제</button>`:"<span></span>"}</div>
   ${ph[kk]?fvIn(`risk.photos.${r.id}.${kk}Cap`,{ph:"사진 설명 (촬영일·장면)"}):""}`).join(""); }
 return `<div class="fv-top"><button class="fv-back" data-fvlist="1">‹ 목록</button><div class="fv-tt"><b>${esc(r.id)} ${esc(r.task||"")}</b><span>${esc(r.proc||"")} · ${esc(r.zone===1?"근골격계":(r.cat||"")+" / "+(r.acc||""))}</span></div></div>
 <div class="fv-tabs">${tabs.map(([k,l,dot])=>`<button class="${FV.tab===k?"on":""}" data-fvtab="${k}">${l}${dot?'<i class="fv-dot"></i>':""}</button>`).join("")}</div>${typeof hook==="function"?hook("fvItem"):""}
 <div class="fv-body">${r.zone===2&&r.cause?`<div class="fv-cause">${esc(r.cause)}</div>`:""}${body}<div class="fv-saved">입력하면 바로 저장됩니다</div></div>
 <div class="fv-foot"><button data-fvmove="-1" ${k<=0?"disabled":""}>‹ 이전</button><span>${k+1} / ${rows.length}</span><button data-fvmove="1" ${k>=rows.length-1?"disabled":""}>다음 ›</button></div>`; }
function fvRender(keep){ if(!FV)return; let el=document.getElementById("fv"); if(!el){ el=document.createElement("div"); el.id="fv"; document.body.appendChild(el); }
 document.body.style.overflow="hidden"; const b0=el.querySelector(".fv-body"), sy=keep&&b0?b0.scrollTop:0;
 const ae=document.activeElement, focusKey=ae&&el.contains(ae)?(ae.dataset.fvk||(ae.dataset.fvq?"__q":"")):"", cpos=ae&&ae.selectionStart;
 el.innerHTML=`<div class="fv-box">${FV.view==="item"?fvItem():fvList()}</div>`;
 const b1=el.querySelector(".fv-body"); if(b1)b1.scrollTop=sy;
 if(focusKey){ const f=focusKey==="__q"?el.querySelector("[data-fvq]"):el.querySelector(`[data-fvk="${focusKey}"]`); if(f){ f.focus(); try{ if(cpos!=null)f.setSelectionRange(cpos,cpos); }catch(e){} } } }
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); let x;
 if((x=q("[data-fvopen]"))){ e.preventDefault(); fvOpen(); return; }
 if(!FV||PW||!q("#fv"))return;
 if((x=q("[data-fvclose]"))){ fvClose(); return; }
 if((x=q("[data-fvitem]"))){ FV.view="item"; FV.id=x.dataset.fvitem; FV.tab="eval"; fvRender(); return; }
 if((x=q("[data-fvlist]"))){ FV.view="list"; fvRender(); return; }
 if((x=q("[data-fvtab]"))){ FV.tab=x.dataset.fvtab; fvRender(); return; }
 if((x=q("[data-fvmove]"))){ const rows=fvRows(); const k=rows.findIndex(r=>r.id===FV.id)+(+x.dataset.fvmove); if(rows[k]){ FV.id=rows[k].id; fvRender(); } return; }
 if((x=q("[data-fvset]"))){ const [p,v]=x.dataset.fvset.split("|"); setP(p,getP(p)===+v?"":+v); save(); fvRender(true); return; }
 if((x=q("[data-fvdone]"))){ setP(x.dataset.fvdone+".P",today()); save(); fvRender(true); return; }
 if((x=q("[data-fvphdel]"))){ const [id,k]=x.dataset.fvphdel.split("|"); if(!confirm("사진을 지울까요?"))return; const ph=S.risk.photos[id]||{}; delete ph[k]; delete ph[k+"Cap"]; save(); fvRender(true); return; } },true);
document.addEventListener("input",e=>{ if(!FV)return; const d=e.target.dataset||{};
 if(d.fvk){ let v=e.target.value; if(d.fvn&&v!==""&&!Number.isNaN(+v))v=+v; setP(d.fvk,v); save(); if(e.target.tagName==="SELECT"||e.target.type==="date")fvRender(true); return; }
 if(d.fvq!=null){ FV.q=e.target.value; fvRender(true); } },true);
document.addEventListener("change",e=>{ if(!FV)return; const d=e.target.dataset||{};
 if(d.fvproc!=null){ FV.proc=e.target.value; fvRender(); return; }
 if(d.fvonly!=null){ FV.only=e.target.checked; fvRender(); return; }
 if(d.fvk&&(e.target.tagName==="SELECT"||e.target.type==="date")){ setP(d.fvk,e.target.value); save(); fvRender(true); return; }
 if(d.fvphoto){ const f=e.target.files&&e.target.files[0]; if(!f)return; const [id,k]=d.fvphoto.split("|"); shrink(f,1000,0.8).then(u=>{ S.risk.photos[id]=S.risk.photos[id]||{}; S.risk.photos[id][k]=u; if(!S.risk.photos[id][k+"Cap"])S.risk.photos[id][k+"Cap"]=(k==="before"?"개선 전":"개선 후")+" — "+today(); save(); fvRender(true); }); } },true);
(function fvAuto(){ const go=()=>{ if(window.__ready){ if(window.innerWidth<760&&!sessionStorage.getItem("fvOff"))fvOpen(); } else setTimeout(go,80); }; go(); })();
