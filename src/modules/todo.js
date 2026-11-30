// ── ④ 오늘 할 일 (TODO) ── 위험성평가·근골격계 조사에서 지금 챙겨야 할 항목을 모아 보여 줌
const TD_CAT=[
 ["over","목표일 지남","r",r=>overdue(r)],
 ["week","7일 안에 목표일","y",r=>{ if(!r.m.O||r.m.P||overdue(r))return false; const d=(new Date(r.m.O)-new Date(today()))/864e5; return d>=0&&d<=7; }],
 ["noplan","대책 미수립 (상·중)","r",r=>noPlan(r)],
 ["accept","남은 위험 수용 결정 필요","y",r=>needAccept(r)||badAccept(r)],
 ["photo","완료했지만 개선 후 사진 없음","b",r=>!!r.m.P&&!((S.risk.photos||{})[r.id]||{}).after],
 ["pose","상 등급인데 정밀평가(RULA·REBA·NLE) 전","b",r=>{ if(r.zone!==1||r.J!=="상")return false; const t=S.tasks.find(x=>x.id===r.id); if(!t)return false; const has=o=>o&&Object.keys(o).some(k=>!["scene","who","date","via","side","pick"].includes(k)&&o[k]!==""&&o[k]!=null); return !(has(t.rula)||has(t.reba)||has(t.nle)); }]];
function tdList(){ let rows=[]; try{ rows=riskRows(); }catch(e){ logErr("오늘 할 일",e); }
 return TD_CAT.map(([k,l,c,f])=>({k,l,c,rows:rows.filter(r=>{ try{ return f(r); }catch(e){ return false; } })})).filter(x=>x.rows.length); }
const tdName=r=>`${r.id} ${r.task||r.cause||""}`.trim();
function tdHome(){ const L=tdList(); if(!S.procs.length&&!S.tasks.length)return "";
 const n=new Set(L.flatMap(x=>x.rows.map(r=>r.id))).size;
 return `<div class="td-box"><div class="td-h"><b>오늘 할 일</b><span class="memo">${today()} 기준 · ${n?`챙길 항목 ${n}개`:"밀린 일이 없습니다"}</span></div>
 ${L.length?`<div class="td-grid">${L.map(x=>`<div class="td-cat td-${x.c}"><div class="td-ct">${esc(x.l)} <b>${x.rows.length}</b></div>${x.rows.slice(0,S.ui.tdMore===x.k?99:4).map(r=>`<button class="td-it" data-todo="${esc(r.id)}"><span>${esc(tdName(r))}</span>${r.m.O?`<i>${esc(r.m.O)}</i>`:""}${r.m.N?`<i>${esc(r.m.N)}</i>`:""}</button>`).join("")}${x.rows.length>4&&S.ui.tdMore!==x.k?`<button class="td-more" data-tdmore="${x.k}">${x.rows.length-4}개 더 보기</button>`:""}</div>`).join("")}</div>`:""}</div>`; }
function tdFv(){ const L=tdList(); if(!L.length)return "";
 return `<div class="td-chips">${FV.tdk?`<button class="td-chip on" data-tdfv="">${esc((TD_CAT.find(c=>c[0]===FV.tdk)||[])[1]||"")} ✕</button>`:L.map(x=>`<button class="td-chip td-${x.c}" data-tdfv="${x.k}">${esc(x.l)} ${x.rows.length}</button>`).join("")}</div>`; }
function tdFvIds(){ if(!FV||!FV.tdk)return null; const x=tdList().find(c=>c.k===FV.tdk); return x?x.rows.map(r=>r.id):[]; }
HOOK.home.unshift(["오늘 할 일",tdHome,"todo"]);
HOOK.fvTop.push(["오늘 할 일",tdFv,"todo"]);
document.addEventListener("click",e=>{ const t=e.target.closest("[data-todo],[data-tdmore],[data-tdfv]"); if(!t)return; e.preventDefault();
 if(t.dataset.tdmore!=null){ S.ui.tdMore=t.dataset.tdmore; render(); return; }
 if(t.dataset.tdfv!=null){ FV.tdk=t.dataset.tdfv||""; fvRender(); return; }
 const id=t.dataset.todo; S.ui.mode="ra"; S.ui.tab="risk"; S.ui.fDept=""; S.ui.pgAll=true; S.ui.open[id]=true; save(); render();
 setTimeout(()=>{ const b=document.querySelector(`[data-act="ropen:${CSS.escape(id)}"]`); if(b){ const tr=b.closest("tr"); tr.scrollIntoView({block:"center"}); tr.classList.add("td-flash"); setTimeout(()=>tr.classList.remove("td-flash"),2200); } },60); },true);
/*TODO-END*/
