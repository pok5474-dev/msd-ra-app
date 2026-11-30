// ── ⑥ NLE 안내 입력 (NW) ── 줄자로 재는 위치를 그림으로 보여 주고 한 단계씩 입력, RWL·LI 실시간 계산
let NW=null;
// 복합 들기 지수(CLI) — NIOSH Pub. 94-110 (2021) §2.4: FIRWL(FM=1)·STRWL, FILI·STLI, STLI 큰 순으로 재번호
// CLI = STLI1 + Σ FILIk × (1/FM(F1+…+Fk) − 1/FM(F1+…+Fk−1)). 누적 빈도 FM의 작업시간은 작업 전체 구분(주 작업), 높이(V)는 더해지는 들기의 V를 씀
function cliCalc(main,kg,subs,dur){ const all=[Object.assign({name:"주 들기",kg},main)].concat((subs||[]).map(x=>Object.assign({},x)));
 const L=[]; for(const x of all){ const r=nle(Object.assign({},x,{dur}),x.kg); if(!r||r.RWL==null||!isNum(x.kg)||!isNum(x.F))return {ok:false,n:all.length};
  const FI=23*r.HM*r.VM*r.DM*r.AM*r.CM; L.push({x,r,F:Math.max(+x.F,0.2),FIRWL:FI,STRWL:r.RWL,FILI:FI>0?+x.kg/FI:Infinity,STLI:r.RWL>0?+x.kg/r.RWL:Infinity}); }
 L.sort((a,b)=>b.STLI-a.STLI); let CLI=L[0].STLI, cum=L[0].F;
 for(let k=1;k<L.length;k++){ const V=+L[k].x.V, f1=fm(cum+L[k].F,dur,V), f0=fm(cum,dur,V); L[k].inc=(f1>0&&f0>0)?L[k].FILI*(1/f1-1/f0):Infinity; CLI+=L[k].inc; cum+=L[k].F; }
 const lv=!Number.isFinite(Number(CLI))?"고위험 (빈도 한계 초과 — 작업 재설계)":CLI<=1?"안전 (CLI≤1)":CLI<=3?"위험 증가 (1<CLI≤3)":"고위험 (CLI>3)";
 return {ok:true,n:L.length,list:L,CLI,lv,Fsum:cum}; }
function nleJob(t){ if(!t||!t.nle)return null; const subs=t.nle.sub||[]; if(!subs.length){ const r=nle(t.nle,t.kg); return r?Object.assign({cli:false},r):null; }
 const c=cliCalc(t.nle,t.kg,subs,t.nle.dur); const r=nle(t.nle,t.kg)||{}; return c.ok?Object.assign({},r,{cli:true,LI:c.CLI,lv:c.lv,n:c.n,C:c}):Object.assign({},r,{cli:true,LI:null,lv:"복합 들기 입력 중 (빈 항목 있음)",n:c.n}); }
const NW_STEPS=["kg","H","V","D","A","F","coup","fin"];
const NW_T={kg:"물건 무게",H:"H 수평거리 — 발목 가운데에서 손까지",V:"V 수직높이 — 바닥에서 손까지 (들기 시작할 때)",D:"D 이동거리 — 들어서 내려놓기까지 높이 차이",A:"A 비대칭 각도 — 몸을 비트는 정도",F:"들기 빈도와 작업시간",coup:"손잡이 상태",fin:"결과 확인·저장"};
function nwFig(k){ const P=(x,y)=>`${x},${y}`; const st='stroke="#1F3864" stroke-width="5" stroke-linecap="round" stroke-linejoin="round" fill="none"';
 const arrow=(x1,y1,x2,y2,c="#C00000")=>`<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${c}" stroke-width="3.5" marker-start="url(#nwa)" marker-end="url(#nwa)"/>`;
 const defs=`<defs><marker id="nwa" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="#C00000"/></marker></defs>`;
 const floor=`<line x1="10" y1="200" x2="290" y2="200" stroke="#8a96a3" stroke-width="3"/>`;
 // 옆모습: 발목(90,195) 무릎 굽힘, 손(165,140)
 const man=(hx,hy,bend)=>`<circle cx="${92+bend*0.5}" cy="${48+bend*0.6}" r="13" fill="#1F3864"/><polyline points="${P(90+bend*0.4,62+bend*0.6)} ${P(88,118)}" ${st}/><polyline points="${P(88,118)} ${P(100,158)} ${P(90,195)}" ${st}/><polyline points="${P(90+bend*0.3,74+bend*0.6)} ${P(hx-8,hy-6)}" ${st}/><line x1="80" y1="197" x2="104" y2="197" stroke="#1F3864" stroke-width="6" stroke-linecap="round"/>`;
 const box=(x,y)=>`<rect x="${x-4}" y="${y-18}" width="44" height="34" rx="3" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5"/>`;
 if(k==="H")return `<svg viewBox="0 0 300 215">${defs}${floor}${man(170,140,12)}${box(170,140)}<line x1="92" y1="198" x2="92" y2="120" stroke="#C00000" stroke-dasharray="4 4" stroke-width="2"/><line x1="190" y1="160" x2="190" y2="120" stroke="#C00000" stroke-dasharray="4 4" stroke-width="2"/>${arrow(92,112,190,112)}<text x="141" y="104" text-anchor="middle" font-size="15" font-weight="700" fill="#C00000">H</text><text x="150" y="212" text-anchor="middle" font-size="11" fill="#556">두 발목 가운데 → 두 손 가운데 (바닥과 평행하게)</text></svg>`;
 if(k==="V")return `<svg viewBox="0 0 300 215">${defs}${floor}${man(165,150,18)}${box(165,150)}${arrow(225,198,225,150)}<line x1="185" y1="150" x2="232" y2="150" stroke="#C00000" stroke-dasharray="4 4" stroke-width="2"/><text x="240" y="180" font-size="15" font-weight="700" fill="#C00000">V</text><text x="150" y="212" text-anchor="middle" font-size="11" fill="#556">바닥 → 손 높이 (물건을 잡은 손 위치)</text></svg>`;
 if(k==="D")return `<svg viewBox="0 0 300 215">${defs}${floor}<rect x="40" y="168" width="44" height="30" rx="3" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5"/><rect x="196" y="78" width="70" height="8" fill="#8a96a3"/><rect x="210" y="46" width="44" height="30" rx="3" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5" opacity=".55"/><path d="M84,170 C130,90 170,70 206,62" stroke="#2F75B5" stroke-width="3" fill="none" stroke-dasharray="6 5"/>${arrow(150,183,150,60)}<line x1="84" y1="183" x2="158" y2="183" stroke="#C00000" stroke-dasharray="4 4" stroke-width="2"/><line x1="142" y1="60" x2="210" y2="60" stroke="#C00000" stroke-dasharray="4 4" stroke-width="2"/><text x="160" y="128" font-size="15" font-weight="700" fill="#C00000">D</text><text x="62" y="160" text-anchor="middle" font-size="11" fill="#556">드는 곳</text><text x="232" y="100" text-anchor="middle" font-size="11" fill="#556">놓는 곳</text></svg>`;
 if(k==="A")return `<svg viewBox="0 0 300 215">${defs}<text x="150" y="16" text-anchor="middle" font-size="11" fill="#556">위에서 본 모습</text><ellipse cx="150" cy="130" rx="46" ry="20" fill="#DDEBF7" stroke="#1F3864" stroke-width="3"/><circle cx="150" cy="130" r="13" fill="#1F3864"/><rect x="128" y="168" width="14" height="24" rx="5" fill="#1F3864"/><rect x="158" y="168" width="14" height="24" rx="5" fill="#1F3864"/><line x1="150" y1="130" x2="150" y2="34" stroke="#2F75B5" stroke-width="3" stroke-dasharray="6 5"/><line x1="150" y1="130" x2="232" y2="62" stroke="#C00000" stroke-width="3"/><rect x="226" y="40" width="40" height="30" rx="3" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5" transform="rotate(40 246 55)"/><path d="M150,78 A52,52 0 0 1 190,96" stroke="#C00000" stroke-width="3" fill="none"/><text x="186" y="80" font-size="15" font-weight="700" fill="#C00000">A</text><text x="112" y="44" font-size="11" fill="#2F75B5">발이 향한 방향</text><text x="150" y="210" text-anchor="middle" font-size="11" fill="#556">발 방향과 물건(손) 방향 사이의 각도</text></svg>`;
 if(k==="coup")return `<svg viewBox="0 0 300 120"><g><rect x="14" y="40" width="74" height="48" rx="4" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5"/><rect x="24" y="52" width="18" height="8" rx="4" fill="#fff" stroke="#9C5A2A"/><rect x="60" y="52" width="18" height="8" rx="4" fill="#fff" stroke="#9C5A2A"/><text x="51" y="108" text-anchor="middle" font-size="13" font-weight="700" fill="#375623">양호</text></g><g><rect x="113" y="40" width="74" height="48" rx="4" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5"/><path d="M113,74 h74" stroke="#9C5A2A" stroke-width="2"/><text x="150" y="108" text-anchor="middle" font-size="13" font-weight="700" fill="#7a5c00">보통</text></g><g><path d="M222,88 C214,60 236,36 256,40 C284,46 290,74 276,88 Z" fill="#F4B183" stroke="#9C5A2A" stroke-width="2.5"/><text x="252" y="108" text-anchor="middle" font-size="13" font-weight="700" fill="#9B1C1C">불량</text></g><text x="150" y="24" text-anchor="middle" font-size="11" fill="#556">손잡이·손 넣는 구멍이 있는지, 쥐기 쉬운 모양인지</text></svg>`;
 return ""; }
function nwCur(){ const t=S.tasks[NW.ti]; return t; }
const nwSubs=()=>((nwCur().nle||{}).sub||[]);
function nwBase(){ const t=nwCur(); return NW.sub==null?(t.nle||{}):(nwSubs()[NW.sub]||{}); }
function nwCalc(){ const t=nwCur(), x=Object.assign({},nwBase(),NW.v); if(NW.sub!=null)x.dur=(t.nle||{}).dur; return {x,kg:NW.kg,r:nle(x,NW.kg)}; }
function nwChips(k,list,unit=""){ return `<div class="nw-chips">${list.map(v=>`<button class="${String(NW.v[k])===String(v)?"on":""}" data-nwset="${k}|${v}">${v}${unit}</button>`).join("")}</div>`; }
function nwNum(k,ph,val){ const v=val!==undefined?val:NW.v[k]; return `<input class="nw-in" inputmode="decimal" data-nwk="${k}" value="${v==null?"":esc(v)}" placeholder="${esc(ph)}">`; }
function nwStep(){ const k=NW_STEPS[NW.i]; const t=nwCur(); let h="";
 if(k==="kg")h=`${NW.sub!=null?`<div class="nw-row"><label>이 들기 이름<input class="nw-in" data-nwk="name" value="${esc(NW.v.name||"")}" placeholder="예: 휠을 바닥에서 거치대로"></label></div>`:""}<p class="nw-p">들어 올리는 물건 하나의 무게입니다. 무게·높이가 다른 들기가 여럿이면 여기에는 <b>가장 힘든 들기</b>를 넣고, 마지막 단계에서 나머지를 <b>추가 들기</b>로 넣으세요.</p>${nwNum("kg","예: 12",NW.kg??"")}<div class="nw-u">kg</div>${nwChips("kg",[5,10,15,20,25],"")}`;
 if(k==="H")h=`${nwFig("H")}<p class="nw-p">줄자를 바닥과 평행하게 대고, <b>두 발목 가운데</b>에서 <b>두 손 가운데</b>까지 잽니다. 몸에 붙여 들수록 작아집니다.</p>${nwNum("H","예: 40")}<div class="nw-u">cm (25 미만이면 25로 계산, 63 넘으면 들 수 없는 거리로 봄)</div>${nwChips("H",[25,30,40,50,63])}`;
 if(k==="V")h=`${nwFig("V")}<p class="nw-p"><b>들기 시작할 때</b> 바닥에서 손(물건을 잡은 곳)까지의 높이입니다. 허리 높이(약 75cm)가 가장 좋습니다.</p>${nwNum("V","예: 30")}<div class="nw-u">cm</div>${nwChips("V",[0,25,50,75,100,150])}`;
 if(k==="D")h=`${nwFig("D")}<p class="nw-p">드는 곳 손 높이(V)와 <b>내려놓는 곳 손 높이</b>의 차이입니다. 내려놓는 높이를 넣으면 자동 계산합니다.</p><div class="nw-row"><label>드는 곳 (V)<input class="nw-in" value="${NW.v.V??""}" disabled></label><label>놓는 곳 높이${nwNum("dest","예: 110",NW.dest??"")}</label></div><div class="nw-u">또는 D를 직접 입력</div>${nwNum("D","예: 80")}<div class="nw-u">cm (25 미만이면 25로 계산)</div>`;
 if(k==="A")h=`${nwFig("A")}<p class="nw-p">들거나 놓을 때 <b>발은 그대로 두고 허리를 비트는 각도</b>입니다. 비틀지 않으면 0°.</p>${nwChips("A",[0,30,45,60,90,135],"°")}${nwNum("A","직접 입력 (°)")}`;
 if(k==="F")h=`<p class="nw-p">하루 몇 번 드는지와 그 작업을 하는 시간을 넣으면 <b>분당 횟수</b>를 계산합니다.</p><div class="nw-row"><label>하루 들기 횟수${nwNum("cnt","예: 120",NW.cnt??"")}</label><label>그 작업 시간(분)${nwNum("mins","예: 240",NW.mins??"")}</label></div><div class="nw-u">또는 분당 횟수 직접 입력</div>${nwNum("F","예: 0.5")}<div class="nw-u">회/분 (0.2 미만은 0.2로 계산)</div>
  ${NW.sub!=null?`<div class="nw-u">작업시간 구분은 주 들기와 같게 계산합니다: <b>${esc((nwCur().nle||{}).dur||"주 들기에서 먼저 고르세요")}</b></div>`:`<div class="nw-lab">한 번 이어서 하는 들기 작업 시간</div><div class="nw-chips col">${DUR.map((d,i)=>`<button class="${NW.v.dur===d?"on":""}" data-nwset="dur|${d}">${d}<small>${["쉬는 시간(작업시간의 1.2배 이상)을 두고 1시간 이하","쉬는 시간(작업시간의 0.3배 이상)을 두고 2시간 이하","쉬는 시간 없이 2시간 넘게 반복"][i]}</small></button>`).join("")}</div>`}`;
 if(k==="coup")h=`${nwFig("coup")}<div class="nw-chips col">${[["양호","손잡이·손 넣는 구멍이 알맞고 쥐기 쉬움"],["보통","손잡이는 없지만 손가락을 90° 굽혀 받쳐 들 수 있음"],["불량","손잡이가 없고 크거나 모양이 불규칙·미끄러움"]].map(([c,d])=>`<button class="${NW.v.coup===c?"on":""}" data-nwset="coup|${c}">${c}<small>${d}</small></button>`).join("")}</div>`;
 if(k==="fin"){ const {r}=nwCalc(); const miss=["H","V","D","A","F","dur","coup"].filter(q=>!(q==="dur"&&NW.sub!=null)&&(NW.v[q]==null||NW.v[q]==="")).map(q=>({H:"H",V:"V",D:"D",A:"A",F:"빈도",dur:"작업시간",coup:"손잡이"})[q]);
  h=`${miss.length?`<div class="st-bar warn">아직 빈 항목: ${miss.join(", ")} — 앞 단계에서 채워 주세요.</div>`:""}
  ${r&&r.RWL!=null?`<div class="nw-big ${r.LI==null?"":r.LI>3?"bad":r.LI>1?"mid":"ok"}"><div>${NW.sub==null&&nwSubs().length?"주 들기 — ":""}권장무게한계 RWL <b>${fmt(r.RWL)} kg</b></div><div>${NW.sub==null&&nwSubs().length?"단독 ":""}들기 지수 LI <b>${r.LI==null?"–":fmt(r.LI)}</b></div><div>${esc(r.lv||"무게를 넣으면 판정합니다")}</div></div>
  <table class="bt"><tr>${["HM","VM","DM","AM","FM","CM"].map(q=>`<th>${q}</th>`).join("")}</tr><tr>${["HM","VM","DM","AM","FM","CM"].map(q=>`<td>${fmt(r[q])}</td>`).join("")}</tr></table>
  ${r.LI>1?`<p class="nw-p"><b>가장 작은 계수</b>(${["HM","VM","DM","AM","FM","CM"].reduce((a,q)=>r[q]<r[a]?q:a,"HM")})를 키우는 것이 효과가 큽니다 — 예: 몸 가까이 들기(H), 허리 높이로 받침(V), 비틀지 않게 배치(A), 횟수 줄이기(F).</p>`:""}`:""}
  ${nwMulti()}<div class="nw-row"><label>평가 장면${`<input class="nw-in" data-nwk="scene" value="${esc(NW.v.scene||"")}" placeholder="예: 타이어를 바닥에서 들어 거치대에 올림">`}</label></div><div class="nw-row"><label>평가자<input class="nw-in" data-nwk="who" value="${esc(NW.v.who||"")}" placeholder="성명"></label></div>`; }
 return h; }
function nwMulti(){ if(NW.sub!=null)return `<p class="nw-p">저장하면 주 들기 결과 화면으로 돌아가 복합 들기 지수(CLI)를 계산합니다.</p>`; const t=nwCur(), subs=nwSubs();
 const main=Object.assign({},t.nle||{},NW.v); const c=subs.length?cliCalc(main,NW.kg,subs,main.dur):null;
 return `<div class="nw-multi"><div class="nw-lab">무게·위치가 다른 들기가 또 있나요? (복합 작업)</div><p class="nw-u">한 작업 안에서 여러 물건이나 여러 높이로 드는 경우 각각 넣으면 <b>복합 들기 지수(CLI)</b>로 판정합니다.</p>
 ${subs.map((x,i)=>{ const r=nle(Object.assign({},x,{dur:main.dur}),x.kg); return `<div class="nw-sub"><span><b>${i+2}. ${esc(x.name||"추가 들기")}</b><small>${esc(x.kg??"")}kg · ${esc(x.F??"")}회/분${r&&r.RWL!=null?` · 단독 LI ${fmt(+x.kg/r.RWL)}`:" · 빈 항목 있음"}</small></span><button data-nwsub="${i}">수정</button><button data-nwsubdel="${i}">삭제</button></div>`; }).join("")}
 <button class="nw-add" data-nwsub="new">+ 다른 들기 추가</button>
 ${c?(c.ok?`<div class="nw-big ${c.CLI>3?"bad":c.CLI>1?"mid":"ok"}"><div>복합 들기 지수 CLI <b>${Number.isFinite(Number(c.CLI))?fmt(c.CLI):"∞"}</b> (들기 ${c.n}개, 합계 ${fmt(c.Fsum)}회/분)</div><div>${esc(c.lv)}</div></div>`:`<div class="st-bar warn">추가 들기에 빈 항목이 있어 CLI를 계산하지 못했습니다.</div>`):""}</div>`; }
function nwRender(){ let el=document.getElementById("nw"); if(!NW){ if(el)el.remove(); if(!document.getElementById("fv")&&!document.getElementById("pw"))document.body.style.overflow=""; return; }
 if(!el){ el=document.createElement("div"); el.id="nw"; document.body.appendChild(el); } document.body.style.overflow="hidden";
 const t=nwCur(), k=NW_STEPS[NW.i], {r}=nwCalc(); const keep=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.nwk;
 el.innerHTML=`<div class="nw-top"><button data-nwx="1">✕</button><div><b>NLE 들기 평가${NW.sub!=null?` — 추가 들기 ${NW.sub+2}`:""}</b><span>${esc(t.id)} ${esc(t.name||"")}</span></div></div>
 <div class="nw-prog">${NW_STEPS.map((s,i)=>`<i class="${i<NW.i?"d":i===NW.i?"c":""}"></i>`).join("")}</div>
 <div class="nw-body"><h3>${NW.i+1}. ${esc(NW_T[k])}</h3>${nwStep()}</div>
 <div class="nw-live">${r&&r.RWL!=null?`RWL ${fmt(r.RWL)}kg · LI ${r.LI==null?"–":fmt(r.LI)}`:"모든 항목을 넣으면 RWL·LI가 계산됩니다"}</div>
 <div class="nw-foot"><button data-nwgo="-1" ${NW.i?"":"disabled"}>‹ 이전</button>${k==="fin"?`<button class="p" data-nwsave="1">저장</button>`:`<button class="p" data-nwgo="1">다음 ›</button>`}</div>`;
 if(keep){ const i=el.querySelector(`[data-nwk="${keep}"]`); if(i){ i.focus(); const n=i.value.length; try{ i.setSelectionRange(n,n); }catch(e){} } } }
function nwOpen(ti,sub=null,step=0){ const t=S.tasks[ti]; if(!t)return; const o=sub==null?(t.nle||{}):(((t.nle||{}).sub||[])[sub]||{}); NW={ti,sub,i:step,kg:sub==null?t.kg:o.kg,v:Object.assign({},o),dest:isNum(o.V)&&isNum(o.D)?(+o.V+ +o.D):null}; if(sub==null)delete NW.v.sub;
 if(sub==null&&!NW.v.who)NW.v.who=devName&&devName()||""; nwRender(); }
function nwSave(keep){ const t=nwCur(); if(NW.sub!=null)return nwSaveSub(); const o=Object.assign({},t.nle||{},NW.v); ["cnt","mins","dest","kg"].forEach(k=>delete o[k]);
 ["H","V","D","A","F"].forEach(k=>{ if(o[k]!==""&&o[k]!=null&&isNum(o[k]))o[k]=+o[k]; }); o.via="안내 입력"; o.date=today(); t.nle=o; if(NW.kg!==undefined&&NW.kg!=="")t.kg=isNum(NW.kg)?+NW.kg:NW.kg;
 if(keep){ save(); return; } NW=null; nwRender(); save(); render(); if(document.getElementById("fv")&&typeof fvRender==="function")fvRender(true); }
function nwSaveSub(){ const t=nwCur(); t.nle=t.nle||{}; const L=t.nle.sub=t.nle.sub||[]; const o=Object.assign({},L[NW.sub]||{},NW.v); ["cnt","mins","dest","dur","who","scene","via","date"].forEach(k=>delete o[k]);
 ["H","V","D","A","F"].forEach(k=>{ if(o[k]!==""&&o[k]!=null&&isNum(o[k]))o[k]=+o[k]; }); o.kg=isNum(NW.kg)?+NW.kg:NW.kg; if(!o.id)o.id="L"+Date.now().toString(36).slice(-6); if(!o.name)o.name=`추가 들기 ${NW.sub+2}`;
 L[NW.sub]=o; save(); nwOpen(NW.ti,null,NW_STEPS.length-1); }
document.addEventListener("input",e=>{ const k=e.target.dataset&&e.target.dataset.nwk; if(!k||!NW)return; const v=e.target.value.trim();
 if(k==="kg")NW.kg=v===""?"":v; else if(k==="dest"){ NW.dest=v; if(isNum(v)&&isNum(NW.v.V))NW.v.D=Math.abs(+v-+NW.v.V); }
 else if(k==="cnt"||k==="mins"){ NW[k]=v; if(isNum(NW.cnt)&&isNum(NW.mins)&&+NW.mins>0)NW.v.F=Math.round(+NW.cnt/+NW.mins*100)/100; }
 else NW.v[k]=v; if(k==="V"&&isNum(NW.dest)&&isNum(v))NW.v.D=Math.abs(+NW.dest-+v);
 const live=document.querySelector("#nw .nw-live"); const {r}=nwCalc(); if(live)live.textContent=r&&r.RWL!=null?`RWL ${fmt(r.RWL)}kg · LI ${r.LI==null?"–":fmt(r.LI)}`:"모든 항목을 넣으면 RWL·LI가 계산됩니다";
 if(["dest","cnt","mins","V"].includes(k)){ nwRender(); } },true);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); const o=q("[data-nwopen]"); if(o){ e.preventDefault(); nwOpen(+o.dataset.nwopen); return; } if(!NW)return;
 if(q("[data-nwx]")){ if(NW.sub!=null){ nwOpen(NW.ti,null,NW_STEPS.length-1); return; } NW=null; nwRender(); return; } const g=q("[data-nwgo]"); if(g){ NW.i=Math.max(0,Math.min(NW_STEPS.length-1,NW.i+ +g.dataset.nwgo)); nwRender(); document.querySelector("#nw .nw-body").scrollTop=0; return; }
 const s=q("[data-nwset]"); if(s){ const [k,v]=s.dataset.nwset.split("|"); if(k==="kg")NW.kg=+v; else NW.v[k]=isNum(v)?+v:v; nwRender(); return; }
 const sb=q("[data-nwsub]"); if(sb){ nwSave(true); const ti=NW.ti, n=nwSubs().length; nwOpen(ti,sb.dataset.nwsub==="new"?n:+sb.dataset.nwsub,0); return; }
 const sd=q("[data-nwsubdel]"); if(sd){ if(!confirm("이 추가 들기를 지울까요?"))return; nwSave(true); nwSubs().splice(+sd.dataset.nwsubdel,1); save(); nwRender(); return; }
 if(q("[data-nwsave]"))nwSave(); },true);
/*NW-END*/
