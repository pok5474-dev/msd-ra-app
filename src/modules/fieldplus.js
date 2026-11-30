// ── ⑦ TBM 간편 기록 (TQ) · ③ 사진 용량 관리 (PH) ──
let TQ=null;
function tqOpen(){ const L=tbmList(), last=L[L.length-1]||{}; const proc=(typeof FV!=="undefined"&&FV&&FV.proc)||last.proc||"";
 TQ={proc,leader:last.leader||(typeof devName==="function"?devName():"")||"",n:"",work:"",place:last.place||"",sel:{},photo:null,done:false}; tqPick(); tqRender(); }
function tqRisks(){ const pn=TQ.proc?procName(TQ.proc):""; return riskRows().filter(r=>(r.J==="상"||r.J==="중")&&(!pn||r.proc===pn)); }
function tqPick(){ TQ.sel={}; tqRisks().forEach(r=>{ if(r.J==="상")TQ.sel[r.id]=true; }); }
function tqRender(){ let el=document.getElementById("tq"); if(!TQ){ if(el)el.remove(); if(!document.getElementById("fv"))document.body.style.overflow=""; return; }
 if(!el){ el=document.createElement("div"); el.id="tq"; document.body.appendChild(el); } document.body.style.overflow="hidden";
 const rr=tqRisks(), today_n=tbmList().filter(t=>t.date===today()).length, n=Object.values(TQ.sel).filter(Boolean).length;
 const keep=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.tqk;
 el.innerHTML=`<div class="nw-top"><button data-tqx="1">✕</button><div><b>오늘 TBM 기록</b><span>${today()}${today_n?` · 오늘 이미 ${today_n}건 기록됨`:""}</span></div></div>
 <div class="nw-body">
 <div class="nw-row"><label>공정<select class="nw-in" data-tqk="proc"><option value="">전체 공정</option>${S.procs.filter(p=>p.name).map(p=>`<option value="${esc(p.id)}" ${TQ.proc===p.id?"selected":""}>${esc(p.name)}</option>`).join("")}</select></label></div>
 <div class="nw-row"><label>진행자<input class="nw-in" data-tqk="leader" value="${esc(TQ.leader)}" placeholder="관리감독자 성명"></label><label>참석 인원<input class="nw-in" data-tqk="n" inputmode="numeric" value="${esc(TQ.n)}" placeholder="명"></label></div>
 <div class="nw-row"><label>오늘 작업<input class="nw-in" data-tqk="work" value="${esc(TQ.work)}" placeholder="예: 리프트 하부 작업 3대"></label></div>
 <div class="nw-lab">공유한 위험요인 (${n}건 선택)</div>
 ${rr.length?`<div class="tq-list">${rr.map(r=>`<label class="tq-it ${TQ.sel[r.id]?"on":""}"><input type="checkbox" data-tqsel="${esc(r.id)}" ${TQ.sel[r.id]?"checked":""}><span><b>${esc(r.id)} ${esc(r.task||"")}</b> <span class="fv-g fv-g${r.J}">${r.J}</span><br><small>${esc((r.cause||"").slice(0,70))}</small>${r.m.K?`<br><small class="tq-k">대책: ${esc(String(r.m.K).split("\n")[0].slice(0,60))}</small>`:""}</span></label>`).join("")}</div>`:`<p class="nw-p">이 공정에 '상'·'중' 위험이 없습니다. PC 화면의 TBM 기록에서 직접 적을 수 있습니다.</p>`}
 <div class="nw-lab">사진 1장 (선택)</div>${TQ.photo?`<img src="${TQ.photo}" class="tq-img"><div class="nw-chips"><button data-tqphdel="1">사진 빼기</button></div>`:`<div class="nw-row"><label class="btn p tq-cam">촬영<input type="file" accept="image/*" capture="environment" data-tqph="1" style="display:none"></label><label class="btn tq-cam">앨범에서<input type="file" accept="image/*" data-tqph="1" style="display:none"></label></div>`}
 </div><div class="nw-foot"><button data-tqsavesign="1" ${n?"":"disabled"}>저장 + 참석 서명</button><button class="p" data-tqsave="1" ${n?"":"disabled"}>기록 저장</button></div>`;
 if(keep){ const i=el.querySelector(`[data-tqk="${keep}"]`); if(i&&i.tagName==="INPUT"){ i.focus(); const L=i.value.length; try{ i.setSelectionRange(L,L); }catch(e){} } } }
function tqSave(){ const L=tbmList(), now=new Date(), hh=d=>`${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`;
 const hz=tqRisks().filter(r=>TQ.sel[r.id]).map(r=>({link:r.id,hz:(r.task?r.task+": ":"")+(r.cause||""),act:r.m.K||"",ok:true}));
 L.push({id:`TB-${today()}-${Date.now().toString(36).slice(-5)}`,date:today(),start:hh(new Date(now-15*60e3)),end:hh(now),place:TQ.place,proc:TQ.proc,leader:TQ.leader,work:TQ.work,hz,ppe:[],health:{},edu:"",opinion:"",action:"",n:isNum(TQ.n)?+TQ.n:TQ.n,photos:TQ.photo?{p1:TQ.photo}:{},via:"현장 보기 간편 기록"});
 TQ=null; tqRender(); save(); render(); if(document.getElementById("fv")&&typeof fvRender==="function")fvRender(true); return L.length-1; }
function tqBtn(){ return S.procs.length?`<button class="tq-open" data-tqopen="1">오늘 TBM 기록</button>`:""; }
HOOK.fvTop.push(["TBM 간편 기록",tqBtn,"tbmq"]);
document.addEventListener("input",e=>{ const k=e.target.dataset&&e.target.dataset.tqk; if(!k||!TQ)return; TQ[k]=e.target.value; if(k==="proc"){ tqPick(); tqRender(); } },true);
document.addEventListener("change",e=>{ const d=e.target.dataset||{}; if(!TQ)return;
 if(d.tqsel!=null){ TQ.sel[d.tqsel]=e.target.checked; tqRender(); }
 if(d.tqk==="proc"){ TQ.proc=e.target.value; tqPick(); tqRender(); }
 if(d.tqph!=null){ const f=e.target.files&&e.target.files[0]; if(f)shrink(f,1000,0.8).then(u=>{ TQ.photo=u; tqRender(); }); } },true);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); if(q("[data-tqopen]")){ e.preventDefault(); tqOpen(); return; } if(!TQ)return;
 if(q("[data-tqx]")){ TQ=null; tqRender(); return; } if(q("[data-tqphdel]")){ TQ.photo=null; tqRender(); return; } if(q("[data-tqsavesign]")){ const L=tbmList(); const i=tqSave(); const ix=S.tbm.indexOf(tbmList()[i]); if(ix>=0&&typeof sgOpen==="function")sgOpen(`tbm.${ix}.signs`,`TBM ${today()}`); return; }
 if(q("[data-tqsave]"))tqSave(); },true);
// ③ 사진 용량: 큰 사진을 다시 줄여 저장 공간 확보 (줄이기 전 복원 지점 자동 보관)
function phWalk(o,fn,path=""){ if(o&&typeof o==="object"){ for(const k in o){ if(!path&&MT_SKIP.has(k))continue; const v=o[k]; if(typeof v==="string"&&v.startsWith("data:image"))fn(o,k,v); else if(v&&typeof v==="object")phWalk(v,fn,path+k+"."); } } }
function phStats(){ let n=0,b=0,big=0; phWalk(S,(o,k,v)=>{ n++; b+=v.length*0.75; if(v.length>240000)big++; }); return {n,mb:b/1048576,big}; }
function phShrinkUrl(u,max,q){ return new Promise(res=>{ const im=new Image(); im.onload=()=>{ const r=Math.min(1,max/Math.max(im.width,im.height)); const c=document.createElement("canvas"); c.width=Math.round(im.width*r); c.height=Math.round(im.height*r); c.getContext("2d").drawImage(im,0,0,c.width,c.height); const out=c.toDataURL("image/jpeg",q); res(out.length<u.length?out:u); }; im.onerror=()=>res(u); im.src=u; }); }
async function phShrinkAll(){ const st=phStats(); if(!st.n){ alert("저장된 사진이 없습니다."); return; }
 if(!confirm(`사진 ${st.n}장(${st.mb.toFixed(1)} MB)을 긴 변 800px·보통 화질로 다시 줄입니다. 보고서 인쇄에는 충분한 크기이며, 줄이기 전 자료는 복원 지점에 보관됩니다. 계속할까요?`))return;
 await snapAdd("사진 줄이기 전"); const jobs=[]; phWalk(S,(o,k,v)=>{ if(v.length>120000)jobs.push(phShrinkUrl(v,800,0.72).then(u=>{ o[k]=u; })); }); await Promise.all(jobs);
 const af=phStats(); save(); S.ui.phMsg=`사진 ${jobs.length}장을 줄였습니다: ${st.mb.toFixed(1)} MB → ${af.mb.toFixed(1)} MB`; render(); }
function phCard(){ const st=phStats(); if(!st.n)return "";
 return `<div class="card"><h4>사진 용량</h4><p>저장된 사진 <b>${st.n}장 · ${st.mb.toFixed(1)} MB</b>${st.big?` (큰 사진 ${st.big}장)`:""}. 휴대폰 저장 공간이나 백업 파일이 커지면 사진을 다시 줄이세요. 사진을 지우지는 않습니다.</p><div class="row"><button class="btn" data-phshrink="1">사진 다시 줄이기</button></div>${S.ui.phMsg?`<p class="memo"><b>${esc(S.ui.phMsg)}</b></p>`:""}</div>`; }
HOOK.data.splice(2,0,["사진 용량",phCard]);
document.addEventListener("click",e=>{ if(e.target.closest("[data-phshrink]"))phShrinkAll().catch(e=>logErr("사진 줄이기",e)); },true);
/*FP-END*/
