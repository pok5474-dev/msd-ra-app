// ── ② 변경분 주고받기 (SYNC) ── 휴대폰에서 고친 칸만 파일로 보내고, PC에서 미리보기·선택 후 반영
// 기준: 기반의 칸별 수정 시각(_mt). 같은 칸을 양쪽에서 고쳤으면 더 나중에 고친 쪽을 기본으로 고름.
let SY=null, SY_UNDO=null;
const SY_F={K:"감소대책",L:"대책 위계",Lnote:"대책 위계 상세",M:"대책 구분",Mnote:"구분 상세",N:"담당",O:"목표일",P:"완료일",Q:"개선 후 가능성(빈도)",R:"개선 후 중대성(부하)",V:"재확인일",W:"확인자",X:"결과 공유",
 resid:"남은 위험",accept:"남은 위험 수용",accBy:"수용 결정자",accDate:"결정일",notice:"근로자 고지",noticeDate:"고지일",residMgmt:"관리 방법",how:"대책 방법",basis:"점수 근거",cond:"작업 조건",cause:"유해·위험요인",G:"가능성",H:"중대성",
 A:"작업부하",B:"작업빈도",hours:"노출 시간",nW:"작업자 수",kg:"중량",name:"이름",before:"개선 전 사진",after:"개선 후 사진",beforeCap:"개선 전 사진 설명",afterCap:"개선 후 사진 설명",scene:"평가 장면",who:"평가자",date:"평가일",via:"평가 방식",side:"평가 쪽",pick:"그림 선택 내용",
 ua:"상완",la:"하완",wr:"손목",wt:"손목 비틀림",mA:"근육 사용 A",fA:"힘·하중 A",neck:"목",trunk:"몸통",legs:"다리",mB:"근육 사용 B",fB:"힘·하중 B",load:"하중·힘",coup:"손잡이",act:"활동",D:"이동 거리",F:"빈도",dur:"작업시간"};
const SY_T={rula:"RULA",reba:"REBA",nle:"NLE",pre:"예비 평가"};
const devName=()=>{ try{ return localStorage.getItem("dev|"+KEY)||""; }catch(e){ return ""; } };
function syPending(){ const since=(S._sync&&S._sync.sentAt)||0; return Object.entries(S._mt||{}).filter(([k,t])=>t>since&&!k.startsWith("history")).map(([k])=>k).concat(Object.entries(S._del||{}).filter(([k,t])=>t>since).map(([k])=>"삭제:"+k)); }
function syLabel(k){ const seg=keySeg(k); const id=x=>x&&(x[0]==="#"||x[0]==="@")?x.slice(1):x; let who="",what="";
 const tName=i=>{ const t=S.tasks.find(x=>x.id===i); return t?`${i} ${t.name||""}`:i; };
 if(seg[0]==="tasks"){ who=tName(id(seg[1])); what=(SY_T[seg[2]]?SY_T[seg[2]]+" ":"")+(SY_F[seg[seg.length-1]]||seg.slice(2).join(".")); }
 else if(seg[0]==="risk"&&seg[1]==="msd"){ who=tName(seg[2])+" · 위험성평가"; what=SY_F[seg[3]]||seg.slice(3).join("."); }
 else if(seg[0]==="risk"&&seg[1]==="other"){ const o=S.risk.other.find(x=>x.id===id(seg[2])); who=`${id(seg[2])} ${o?(o.task||o.cause||""):""} · 위험성평가`; what=SY_F[seg[3]]||seg.slice(3).join("."); }
 else if(seg[0]==="risk"&&seg[1]==="photos"){ who=tName(seg[2]); what=SY_F[seg[3]]||seg[3]; }
 else if(seg[0]==="procs"){ const p=S.procs.find(x=>x.id===id(seg[1])); who=`공정 ${id(seg[1])} ${p?p.name||"":""}`; what=SY_F[seg[2]]||seg.slice(2).join("."); }
 else { who=seg[0]; what=seg.slice(1).map(id).join(" "); }
 return {who:who.trim(),what}; }
const syShow=v=>{ if(v==null||v==="")return '<i>빈칸</i>'; if(typeof v==="string"&&v.startsWith("data:image"))return `<img src="${v}" class="sy-img">`; if(typeof v==="string"&&v[0]==="[")return esc(v.replace(/[\[\]"]/g,"").replace(/,/g,", ")||"없음"); const s=String(v); return esc(s.length>80?s.slice(0,80)+"…":s); };
// 보내기 (휴대폰)
function syBuild(all){ const since=all?0:((S._sync&&S._sync.sentAt)||0); const items=[], els={};
 Object.entries(S._mt||{}).forEach(([k,t])=>{ if(t<=since)return; const v=keyGet(k); const r=keyResolve(k,false); const isArr=!!(r&&Array.isArray(r.o[r.k]));
  items.push([k,v===undefined?null:v,t,isArr?1:0]);
  const seg=keySeg(k); let pre=[]; for(const s of seg){ pre.push(s); if(s[0]==="#"){ const ek=pre.join("."); if(!els[ek]){ const er=keyResolve(ek,false); if(er)els[ek]=JSON.stringify(er.o[er.k]); } } } });
 const dels=Object.entries(S._del||{}).filter(([k,t])=>t>since);
 return {dels,kind:"msd-changes",v:1,app:KEY,schema:SCHEMA,site:S.site&&S.site.name||"",dev:devName(),at:Date.now(),since,items,els}; }
async function sySend(all){ let nm=devName(); if(!nm){ nm=(prompt("보내는 사람 이름 (예: 정비반장 이○○) — 이 기기에 기억됩니다","")||"").trim(); if(!nm)return; try{ localStorage.setItem("dev|"+KEY,nm); }catch(e){} }
 const P=syBuild(all); if(!P.items.length&&!(P.dels||[]).length){ alert("보낼 변경 내용이 없습니다."); return; }
 const d=new Date(), st=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}-${String(d.getHours()).padStart(2,"0")}${String(d.getMinutes()).padStart(2,"0")}`;
 const fname=`변경분_${nm.replace(/[\\/:*?"<>|\s]/g,"")}_${st}.json`, blob=new Blob([JSON.stringify(P)],{type:"application/json"});
 let shared=false; try{ const f=new File([blob],fname,{type:"application/json"}); if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:fname}); shared=true; } }catch(e){ if(e&&e.name==="AbortError")return; }
 if(!shared)download(blob,fname);
 S._sync=Object.assign({},S._sync,{sentAt:P.at,sentN:P.items.length}); save(); render(); if(typeof fvRender==="function"&&document.getElementById("fv"))fvRender(true); }
// 받기 (PC)
function syParse(P,file){ const rows=[], news={}, warn=[];
 if(!P||P.kind!=="msd-changes"){ return {err:"변경분 파일이 아닙니다. 휴대폰의 '변경분 보내기'로 만든 파일을 고르세요."}; }
 if(P.app!==KEY)warn.push("다른 웹앱 파일(사업장)에서 만든 변경분입니다. 같은 번호의 칸에만 반영되니 내용을 꼭 확인하세요.");
 if((P.schema||1)>SCHEMA)warn.push("더 새로운 버전 웹앱에서 만든 파일입니다. 이 웹앱에 없는 칸은 건너뜁니다.");
 const dels=[]; (P.dels||[]).forEach(([e,t])=>{ const r=keyResolve(e,false); if(!r)return; let mine=0; for(const k in (S._mt||{})) if(k.startsWith(e+".")&&S._mt[k]>mine)mine=S._mt[k];
  const el=r.o[r.k]||{}; const L=syLabel(e+".name"); dels.push({k:e,t,mine,newer:t>=mine,on:t>=mine,who:L.who||e,name:el.name||el.task||el.cause||el.date||""}); });
 const delSet=new Set(dels.map(d=>d.k));
 (P.items||[]).forEach(([k,v,t,isArr])=>{ if([...delSet].some(d=>k.startsWith(d+".")))return; const seg=keySeg(k); let pre=[], missing=null;
  for(const s of seg){ pre.push(s); if(s[0]==="#"&&!keyResolve(pre.join("."),false)){ missing=pre.join("."); break; } }
  if(missing){ if(P.els&&P.els[missing]){ news[missing]=news[missing]||{k:missing,el:JSON.parse(P.els[missing]),n:0}; news[missing].n++; } return; }
  const cur=keyGet(k); if(String(cur??"")===String(v??""))return;
  const mine=(S._mt||{})[k]||0, newer=t>=mine; const L=syLabel(k);
  const ord=/(^|\.)@\d+/.test(k); rows.push({k,v,t,isArr,cur,mine,newer,ord,on:newer&&!ord,...L}); });
 Object.values(news).forEach(x=>{ x.on=true; const a=keySeg(x.k); x.arr=a.slice(0,-1).join("."); x.id=a[a.length-1].slice(1); x.name=x.el.name||x.el.task||x.el.cause||""; });
 rows.sort((a,b)=>a.who<b.who?-1:a.who>b.who?1:0);
 return {dels,rows,news:Object.values(news),warn,file:file.name,from:P.dev||"이름 없음",at:P.at,n:(P.items||[]).length}; }
function syRender(){ let el=document.getElementById("sy"); if(!SY){ if(el)el.remove(); return; } if(!el){ el=document.createElement("div"); el.id="sy"; el.className="xi-like"; document.body.appendChild(el); }
 const R=SY.rows, n=R.filter(r=>r.on).length+SY.news.filter(x=>x.on).length+(SY.dels||[]).filter(d=>d.on).length, cf=R.filter(r=>!r.newer).length; let last="";
 const fm=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
 el.innerHTML=`<div class="xi-box"><div class="xi-top"><b>변경분 받기 — ${esc(SY.from)} (${fm(SY.at)} 보냄)</b><button data-syx="1">✕</button></div><div class="xi-body">
 <div class="xi-sum"><span>파일: ${esc(SY.file)}</span><span class="b">바뀌는 칸 ${R.length}</span>${(SY.dels||[]).length?`<span class="r">지운 항목 ${SY.dels.length}</span>`:""}${SY.news.length?`<span class="b">새 항목 ${SY.news.length}</span>`:""}${cf?`<span class="y">이 PC가 더 나중에 고친 칸 ${cf}</span>`:""}</div>
 ${SY.warn.map(w=>`<div class="st-bar warn">${esc(w)}</div>`).join("")}
 ${(SY.dels||[]).length?`<h4>휴대폰에서 지운 항목</h4>${SY.dels.map((d,i)=>`<label class="chk sy-del"><input type="checkbox" data-sydel="${i}" ${d.on?"checked":""}> <b>${esc(d.who)}</b> ${esc(d.name&&!String(d.who).includes(d.name)?d.name:"")} <span class="memo">— 지움 ${new Date(d.t).toLocaleString("ko-KR")}${d.newer?"":" · 이 PC에서 그 뒤에 고쳐서 기본 제외"}</span></label>`).join("")}`:""}${SY.news.length?`<h4>새로 추가되는 항목</h4>${SY.news.map((x,i)=>`<label class="chk"><input type="checkbox" data-synew="${i}" ${x.on?"checked":""}> <b>${esc(x.id)}</b> ${esc(x.name)} <span class="memo">(${esc(x.arr)})</span></label>`).join("")}`:""}
 ${R.length?`<table class="xi-tb"><tr><th class="c"><input type="checkbox" data-syall="1" ${R.every(r=>r.on)?"checked":""}></th><th>항목</th><th>칸</th><th>이 PC 값</th><th>받은 값</th></tr>${R.map((r,i)=>{ const h=r.who!==last; last=r.who; return `<tr class="${r.on?"":"off"} ${h?"sy-g":""}"><td class="c"><input type="checkbox" data-syon="${i}" ${r.on?"checked":""}></td><td>${h?`<b>${esc(r.who)}</b>`:""}</td><td>${esc(r.what)}${r.newer?"":`<div class="sy-cf">이 PC에서 ${fm(r.mine)}에 더 나중에 고침 — 기본 제외</div>`}${r.ord?`<div class="sy-cf">순서로만 구분되는 항목이라 다른 줄일 수 있음 — 확인 후 선택</div>`:""}</td><td>${syShow(r.cur)}</td><td><b>${syShow(r.v)}</b><div class="memo">${fm(r.t)} 수정</div></td></tr>`; }).join("")}</table>`:((SY.news.length||(SY.dels||[]).length)?"":`<p>이 PC와 다른 값이 없습니다. 이미 반영된 변경분입니다.</p>`)}
 <p class="xi-note">반영 직전 자료는 '복원 지점'에 자동 보관되며, 반영 직후에는 '방금 반영 되돌리기'도 쓸 수 있습니다. 휴대폰에서 지운 항목은 위 '지운 항목'에서 확인한 뒤 반영됩니다.</p></div>
 <div class="xi-foot"><button data-syx="1">취소</button><button class="p" data-syapply="1" ${n?"":"disabled"}>선택한 ${n}건 반영</button></div></div>`; }
async function syLoad(files){ const list=[]; for(const f of files){ try{ list.push(syParse(JSON.parse(await f.text()),f)); }catch(e){ list.push({err:`${f.name}: 파일을 읽지 못했습니다.`}); } }
 const bad=list.filter(x=>x.err); if(bad.length)alert(bad.map(x=>x.err).join("\n"));
 const ok=list.filter(x=>!x.err); if(!ok.length)return;
 // 여러 파일을 한 번에: 같은 칸은 더 나중 수정만 남김
 const by={}; ok.forEach(x=>x.rows.forEach(r=>{ if(!by[r.k]||by[r.k].t<r.t)by[r.k]=Object.assign(r,{from:x.from}); }));
 const nw={}; ok.forEach(x=>x.news.forEach(z=>{ if(!nw[z.k])nw[z.k]=z; }));
 const dl={}; ok.forEach(x=>(x.dels||[]).forEach(d=>{ if(!dl[d.k]||dl[d.k].t<d.t)dl[d.k]=Object.assign(d,{from:x.from}); })); Object.keys(dl).forEach(k=>{ delete by[k]; Object.keys(by).forEach(r=>{ if(r.startsWith(k+"."))delete by[r]; }); });
 SY={dels:Object.values(dl),rows:Object.values(by).sort((a,b)=>a.who<b.who?-1:a.who>b.who?1:0),news:Object.values(nw),warn:[...new Set(ok.flatMap(x=>x.warn))],file:ok.map(x=>x.file).join(", "),from:[...new Set(ok.map(x=>x.from))].join(", "),at:Math.max(...ok.map(x=>x.at||0))};
 syRender(); }
function syApply(){ SY_UNDO=JSON.stringify(S); beforeBig(`변경분 반영 전 (${SY.from})`); let n=0; const keep={};
 SY.news.filter(x=>x.on).forEach(x=>{ const r=keyResolve(x.arr,true); if(r){ if(r.o[r.k]==null)r.o[r.k]=[]; const arr=r.o[r.k]; if(Array.isArray(arr)&&!arr.some(e=>e&&e.id===x.id)){ arr.push(x.el); n++; } } });
 SY.rows.filter(r=>r.on).forEach(r=>{ if(keySet(r.k,r.v,r.isArr)){ keep[r.k]=r.t; n++; } });
 (SY.dels||[]).filter(d=>d.on).forEach(d=>{ const r=keyResolve(d.k,false); if(!r||!Array.isArray(r.o))return; r.o.splice(r.k,1); n++; const m=d.k.match(/^(tasks|risk\.other)\.#(.+)$/); if(m){ if(m[1]==="tasks"&&S.risk&&S.risk.msd)delete S.risk.msd[m[2]]; if(S.risk&&S.risk.photos)delete S.risk.photos[m[2]]; } });
 try{ mtTrack(); Object.assign(S._mt,keep); }catch(e){ logErr("변경분 반영",e); }
 S._sync=Object.assign({},S._sync); S._sync.recv=[{from:SY.from,at:Date.now(),n}].concat(S._sync.recv||[]).slice(0,30);
 S.ui.syMsg=`${SY.from}의 변경분 ${n}건을 반영했습니다 (${today()}).`; SY=null; syRender(); save(); render(); }
function syCard(){ const p=syPending().length, s=S._sync||{}; const fm=t=>{ const d=new Date(t); return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
 return `<div class="card" id="sycard"><h4>휴대폰 ↔ PC 변경분 주고받기</h4><p>휴대폰(현장 보기)에서 고친 칸만 작은 파일로 보내고, PC에서 받아 <b>바뀌는 칸을 확인한 뒤</b> 반영합니다. 같은 칸을 양쪽에서 고쳤으면 더 나중에 고친 값이 기본으로 선택됩니다.</p>
 <div class="row"><label class="btn p">변경분 받기 (.json)<input type="file" accept=".json,application/json" multiple data-syfile="1" style="display:none"></label> <button class="btn" data-sysend="1">이 기기 변경분 보내기${p?` (${p}칸)`:""}</button>${SY_UNDO?` <button class="btn" data-syundo="1">방금 반영 되돌리기</button>`:""}</div>
 ${S.ui&&S.ui.syMsg?`<p class="memo" style="color:#1F4E79"><b>${esc(S.ui.syMsg)}</b></p>`:""}
 <p class="memo">보낸 사람 이름: ${esc(devName()||"(처음 보낼 때 입력)")}${s.sentAt?` · 마지막으로 보낸 때 ${fm(s.sentAt)}`:""} ${s.sentAt?`<a href="#" data-syall2="1">처음부터 전체 다시 보내기</a>`:""}</p>
 ${(s.recv||[]).length?`<details><summary>받은 기록 ${(s.recv||[]).length}건</summary><ul class="memo">${s.recv.map(r=>`<li>${fm(r.at)} — ${esc(r.from)} ${r.n}건</li>`).join("")}</ul></details>`:""}</div>`; }
function syStrip(){ const p=syPending().length; if(!p)return ""; return `<div class="st-bar sy"><span>PC로 보내지 않은 변경 <b>${p}칸</b></span><button class="btn p" data-sysend="1">변경분 보내기</button></div>`; }
HOOK.data.push(["변경분 주고받기",syCard,"sync"]);
HOOK.fvTop.push(["변경분 알림",syStrip,"sync"]);
document.addEventListener("change",e=>{ const d=e.target.dataset||{};
 if(d.syfile!=null){ const fs=[...(e.target.files||[])]; e.target.value=""; if(fs.length)syLoad(fs).catch(e=>logErr("변경분 불러오기",e)); return; }
 if(!SY)return; if(d.syon!=null){ SY.rows[+d.syon].on=e.target.checked; syRender(); } if(d.synew!=null){ SY.news[+d.synew].on=e.target.checked; syRender(); } if(d.sydel!=null){ SY.dels[+d.sydel].on=e.target.checked; syRender(); } if(d.syall!=null){ SY.rows.forEach(r=>r.on=e.target.checked); syRender(); } },true);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s);
 if(q("[data-sysend]")){ e.preventDefault(); sySend(false).catch(e=>logErr("변경분 보내기",e)); return; }
 if(q("[data-syall2]")){ e.preventDefault(); if(confirm("지금까지 이 기기에서 고친 모든 칸을 다시 보낼까요?"))sySend(true).catch(e=>logErr("변경분 다시 보내기",e)); return; }
 if(q("[data-syundo]")){ if(SY_UNDO&&confirm("방금 반영한 변경분을 되돌릴까요?")){ S=JSON.parse(SY_UNDO); SY_UNDO=null; mtBase(); S.ui.syMsg="변경분 반영을 되돌렸습니다."; save(); render(); } return; }
 if(!SY)return; if(q("[data-syx]")){ SY=null; syRender(); return; } if(q("[data-syapply]")){ syApply(); return; } },true);
/*SYNC-END*/
