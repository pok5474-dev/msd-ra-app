// ── ① 업종 틀로 시작 (TPL) · 정기평가 이어 하기 (CYC) ──
// 업종 틀: 예시 자료에서 '공정·작업·유해요인·대책 예시'만 남기고 점수·인원·이름·기록은 모두 비운 초안
const TPL_AUTO=/*TPL-AUTO*/null/*TPL-AUTO-END*/;
function tplList(){ const L=[]; if(TPL_AUTO)L.push(["auto",TPL_AUTO.label]); Object.entries(SAMPLES).forEach(([k,v])=>L.push([k,((t)=>{ for(let k=t.indexOf("명");k>=0;k=t.indexOf("명",k+1)){ let j=k; while(j>0&&(t[j-1]===","||(t[j-1]>="0"&&t[j-1]<="9")))j--; while(j<k&&t[j]===",")j++; if(j<k)return t.slice(0,j).trimEnd(); } return t; })(v[0]).replace(/^\[.+?\]\s*/,"")])); return L; }
function tplBuild(k){ const keep=(o,ks)=>{ const r={}; ks.forEach(x=>{ if(o&&o[x]!=null&&o[x]!=="")r[x]=JSON.parse(JSON.stringify(o[x])); }); return r; }, ex=v=>v?(String(v).startsWith("(예시)")?v:"(예시) "+v):"";
 const n=BLANK(); let src;
 if(k==="auto"){ src={site:{industry:TPL_AUTO.industry,group:TPL_AUTO.group},depts:TPL_AUTO.depts,procs:TPL_AUTO.procs,tasks:TPL_AUTO.tasks,risk:{msd:Object.fromEntries(Object.entries(TPL_AUTO.msdK).map(([i,K])=>[i,{K}])),other:TPL_AUTO.other},targets:TPL_AUTO.targets}; }
 else src=SAMPLES[k][1]();
 n.site.industry=src.site.industry||""; n.site.group=src.site.group||n.site.group; n.site.kind="최초";
 n.depts=(src.depts||[]).map(d=>keep(d,["id","name","kind"]));
 n.procs=(src.procs||[]).map(p=>keep(p,["id","dept","name","desc","equip"]));
 n.tasks=(src.tasks||[]).map(t=>keep(t,["id","proc","dept","name","content","cause","hz","job","mode"]));
 Object.entries((src.risk||{}).msd||{}).forEach(([i,m])=>{ if(m&&m.K&&n.tasks.some(t=>t.id===i)){ n.risk.msd[i]={K:ex(m.K)}; } });
 n.risk.other=((src.risk||{}).other||[]).map(o=>Object.assign(keep(o,["id","proc","task","cond","cat","acc","catNote","cause","vic"]),o.K?{K:ex(o.K)}:{}));
 n.targets=(src.targets||[]).map(t=>keep(t,["code","kind","name","spec","procText","hazard","riskNo"]));
 if(src.seq)n.seq=JSON.parse(JSON.stringify(src.seq));
 n.tpl={from:k,label:(tplList().find(x=>x[0]===k)||[])[1]||k,at:today()}; return n; }
function tplCard(){ if(hasData(S))return "";
 return `<div class="tpl-box"><b>업종 틀로 빨리 시작하기</b><p>비슷한 업종을 고르면 <b>공정·단위작업·유해요인·대책 예시</b>가 초안으로 채워집니다. 점수·인원·사람 이름·기록은 비어 있으니, 우리 사업장에 맞게 <b>지우고 고치고 평가</b>하면 됩니다. 대책 예시 앞에는 '(예시)'가 붙어 있습니다.</p>
 <div class="tpl-list">${tplList().map(([k,l])=>`<button class="btn" data-tpl="${k}">${esc(l)}</button>`).join("")}</div></div>`; }
HOOK.home.splice(1,0,["업종 틀",tplCard]);
document.addEventListener("click",e=>{ const b=e.target.closest("[data-tpl]"); if(!b)return; const k=b.dataset.tpl; const l=(tplList().find(x=>x[0]===k)||[])[1];
 if(!confirm(`'${l}' 틀로 시작할까요? 공정·작업·유해요인 초안이 채워집니다.`))return; beforeBig("업종 틀 적용 전"); const ui=S.ui; S=tplBuild(k); S.ui=Object.assign(BLANK().ui,{mode:"common",tab:"procs"}); migrate(); save(); render(); },true);
// 정기평가 이어 하기: 작년 자료를 그대로 두고 '바뀐 것만' 고치는 방식
// ① 결과를 연도 기록으로 남김 ② 완료된 대책은 '지난 대책'으로 옮기고 개선 후 점수를 현재 위험성으로 ③ 미완료 대책은 이월
// ④ 지난해 회의·의견(반영 완료)·공유·TBM 기록은 보관함으로 ⑤ 모든 작업은 '올해 다시 보기 전' 상태로 시작
function cycPlan(){ const rows=riskRows(); const done=rows.filter(r=>r.m.P), open=rows.filter(r=>!r.m.P&&r.m.K);
 const st=S.cycle&&S.cycle.start||"0000"; const old=(a,f="date")=>(a||[]).filter(x=>x&&x[f]&&x[f]<today()).length;
 return {done,open,rows,mt:old(S.meetings),op:(S.opinions||[]).filter(o=>o.date&&o.date<today()&&o.state==="반영").length,sh:old(S.shares),tb:old(S.tbm)}; }
function cycStart(year){ const P=cycPlan(); const prev=String(+year-1);
 beforeBig(`정기평가 ${year} 시작 전`);
 try{ S.history=(S.history||[]).filter(h=>h.year!==prev); S.history.push(snapshot(prev)); S.history.sort((a,b)=>a.year<b.year?-1:1); }catch(e){ logErr("연도 기록",e); }
 const RK=["K","L","Lnote","M","Mnote","N","O","P","Q","R","V","W","X","how","resid","accept","accBy","accDate","notice","noticeDate","residMgmt"];
 P.done.forEach(r=>{ const m=getP(r.base); if(!m)return; const rec={year:prev}; RK.forEach(k=>{ if(m[k]!=null&&m[k]!==""){ rec[k]=m[k]; delete m[k]; } });
  m.prevs=(m.prevs||[]).concat([rec]); if(r.zone===2){ const o=getP(r.base); if(rec.Q&&rec.R){ o.G=rec.Q; o.H=rec.R; } } });
 P.open.forEach(r=>{ const m=getP(r.base); if(m)m.carry=(m.carry||0)+1; });
 const A=S.archive=S.archive||{}; const box=A[prev]=A[prev]||{}; const mv=(key,f)=>{ const keepL=[],moveL=[]; (S[key]||[]).forEach(x=>(f(x)?moveL:keepL).push(x)); if(moveL.length)box[key]=(box[key]||[]).concat(moveL); S[key]=keepL; };
 mv("meetings",x=>x.date&&x.date<today()); mv("opinions",x=>x.date&&x.date<today()&&x.state==="반영"); mv("shares",x=>x.date&&x.date<today()); mv("tbm",x=>x.date&&x.date<today());
 S.site.kind="정기"; S.cycle={year:String(year),prev,start:Date.now(),startDay:today(),seen:{}};
 save(); render(); }
// 올해 다시 본 작업: 시작 뒤에 그 작업의 칸을 고쳤거나, '변화 없음 확인'을 누른 작업
function cycSeen(id){ if(!S.cycle)return true; if((S.cycle.seen||{})[id])return true; const st=S.cycle.start, pre=["tasks.#"+id+".","risk.msd."+id+"."];
 for(const k in (S._mt||{})) if(S._mt[k]>st&&pre.some(p=>k.startsWith(p)))return true; return false; }
function cycCard(){ if(!hasData(S))return ""; const c=S.cycle, y=new Date().getFullYear();
 if(c){ const n=S.tasks.filter(t=>t.name&&!cycSeen(t.id)).length; return `<div class="cyc-box"><b>${esc(c.year)}년 정기평가 진행 중</b> <span class="memo">${esc(c.startDay)} 시작 · 작년 자료를 이어 받음</span>${n?` <span class="st-chip new">아직 다시 보지 않은 작업 ${n}개</span>`:` <span class="st-chip ok">모든 작업 다시 봄</span>`}</div>`; }
 return ""; }
function cycSetup(){ if(!hasData(S))return ""; const y=new Date().getFullYear(), P=cycPlan(), c=S.cycle;
 return `<div class="card sl-wide"><h4>정기평가 이어 하기 ${c?`<span class="st-chip ok">${esc(c.year)}년 진행 중</span>`:""}</h4><p>해마다 처음부터 다시 쓰지 않고, <b>지난 평가를 이어 받아 바뀐 것만</b> 고칩니다. 시작하면:</p>
 <ul class="memo" style="line-height:1.7"><li>완료된 감소대책 <b>${P.done.length}건</b> → '지난 대책'으로 옮기고, 기타 위험은 개선 후 점수를 현재 위험성으로 씀</li><li>아직 안 끝난 대책 <b>${P.open.length}건</b> → 그대로 이월 ('이월' 표시)</li>
 <li>지난 회의 ${P.mt}건 · 반영 끝난 의견 ${P.op}건 · 공유 ${P.sh}건 · TBM ${P.tb}건 → 연도별 보관함으로 (보고서에서 빠짐)</li><li>지난 결과는 '연도 기록'에 남아 올해와 비교됩니다. 시작 직전 자료는 복원 지점에 보관됩니다.</li><li>모든 작업이 '올해 다시 보기 전'으로 표시되고, 고치거나 '변화 없음 확인'을 누르면 빠집니다.</li></ul>
 <div class="row"><label>평가 연도 <input type="number" id="cycYear" value="${c?+c.year+1:y}" style="width:90px"></label> <button class="btn p" data-cycgo="1">정기평가 시작</button></div></div>`; }
HOOK.home.splice(1,0,["정기평가 진행",cycCard]);
HOOK.data.push(["정기평가 이어 하기",cycSetup]);
TD_CAT.push(["cyc","정기평가: 아직 다시 보지 않은 작업","b",r=>!!S.cycle&&r.zone===1&&!cycSeen(r.id)]);
document.addEventListener("click",e=>{ const g=e.target.closest("[data-cycgo]"); if(g){ const y=(document.getElementById("cycYear")||{}).value; if(!y)return; const P=cycPlan();
  if(!confirm(`${y}년 정기평가를 시작할까요?\n완료 대책 ${P.done.length}건은 지난 대책으로, 미완료 ${P.open.length}건은 이월됩니다. 시작 직전 자료는 복원 지점에 보관됩니다.`))return; cycStart(y); return; }
 const s=e.target.closest("[data-cycseen]"); if(s){ S.cycle.seen=Object.assign({},S.cycle.seen,{[s.dataset.cycseen]:today()}); save(); render(); if(document.getElementById("fv"))fvRender(true); } },true);
// 현장 보기 작업 화면: 정기평가 '변화 없음 확인', 이월·지난 대책 표시
HOOK.fvItem=HOOK.fvItem||[]; HOOK.fvItem.push(["정기평가 표시",()=>{ const r=riskRows().find(x=>x.id===FV.id); if(!r)return ""; const out=[];
 if(S.cycle&&r.zone===1&&!cycSeen(r.id))out.push(`<div class="st-bar sy"><span>${esc(S.cycle.year)}년 정기평가: 작년과 같으면 확인만 누르세요</span><button class="btn p" data-cycseen="${esc(r.id)}">변화 없음 확인</button></div>`);
 if(r.m.carry)out.push(`<div class="cyc-note">작년에서 이월된 대책 (${r.m.carry}회)</div>`);
 if((r.m.prevs||[]).length&&FV.tab==="meas")out.push(`<div class="cyc-note">지난 대책: ${r.m.prevs.map(p=>`${esc(p.year)}년 ${esc(String(p.K||"").split("\n")[0].slice(0,40))} — ${esc(p.P||"")} 완료`).join(" / ")}</div>`);
 return out.join(""); }]);
/*CYC-END*/
