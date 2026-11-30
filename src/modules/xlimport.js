// ── 엑셀에서 평가 점수 다시 불러오기 (웹앱이 내보낸 .xlsx의 RULA·REBA·NLE 시트) ──
let XI=null, XI_UNDO=null;
const XI_SPEC={
 RULA:{tool:"rula",cols:[["평가 장면","scene","t"],["상완 1~6","ua",[1,6]],["하완 1~3","la",[1,3]],["손목 1~4","wr",[1,4]],["손목 비틀림 1~2","wt",[1,2]],["근육 사용 A 0~1","mA",[0,1]],["힘·하중 A 0~3","fA",[0,3]],["목 1~6","neck",[1,6]],["몸통 1~6","trunk",[1,6]],["다리 1~2","legs",[1,2]],["근육 사용 B 0~1","mB",[0,1]],["힘·하중 B 0~3","fB",[0,3]],["평가자·평가일","who","w"]]},
 REBA:{tool:"reba",cols:[["평가 장면","scene","t"],["몸통 1~5","trunk",[1,5]],["목 1~3","neck",[1,3]],["다리 1~4","legs",[1,4]],["하중·힘 0~3","load",[0,3]],["상완 1~6","ua",[1,6]],["하완 1~2","la",[1,2]],["손목 1~3","wr",[1,3]],["손잡이 0~3","coup",[0,3]],["활동 0~3","act",[0,3]],["평가자·평가일","who","w"]]},
 NLE:{tool:"nle",cols:[["중량 (kg)","kg","n"],["H 수평 (cm)","H","n"],["V 수직 (cm)","V","n"],["D 이동 (cm)","D","n"],["A 비대칭 (°)","A","n"],["빈도 (회/분)","F","n"],["작업시간 구분","dur",DUR],["손잡이 상태","coup",["양호","보통","불량"]],["평가자·평가일","who","w"]]}};
const XI_LBL={rula:"RULA",reba:"REBA",nle:"NLE",risk:"위험성평가"};
function xiColL(n){ let s=""; n++; while(n){ const r=(n-1)%26; s=String.fromCharCode(65+r)+s; n=Math.floor((n-1)/26); } return s; }
function xiParse(book){ const changes=[], errors=[], unknown=[], kept=[]; let rowsRead=0, found=0;
 Object.entries(XI_SPEC).forEach(([sh,sp])=>{ const cells=book[sh]; if(!cells)return; found++;
  const head={}; for(let c=0;c<60;c++){ const v=cells[xiColL(c)+"1"]; if(v!=null)head[String(v).trim()]=xiColL(c); }
  if(head["작업 ID"]!=="A"){ errors.push(`${sh} 시트: 첫 줄 제목이 웹앱 양식과 다릅니다 (작업 ID 열을 찾지 못함)`); return; }
  const missing=sp.cols.filter(c=>!head[c[0]]).map(c=>c[0]); if(missing.length)errors.push(`${sh} 시트: 다음 열을 찾지 못했습니다 — ${missing.join(", ")}`);
  const maxR=Math.max(1,...Object.keys(cells).map(k=>+k.replace(/^[A-Z]+/,"")));
  for(let r=2;r<=maxR;r++){ const idv=cells["A"+r]; const vals={}; let any=false;
   sp.cols.forEach(([h,k,ty])=>{ const L=head[h]; if(!L)return; let v=cells[L+r]; if(v==null||v==="")return; any=true;
    if(ty==="t"||ty==="w"){ vals[k]=String(v).trim(); return; }
    if(Array.isArray(ty)&&typeof ty[0]==="number"){ const n=+v; if(!Number.isInteger(n)||n<ty[0]||n>ty[1]){ errors.push(`${sh} ${L}${r}: '${v}'는 ${h} 범위가 아닙니다 — 건너뜀`); return; } vals[k]=n; return; }
    if(Array.isArray(ty)){ v=String(v).trim(); if(!ty.includes(v)){ errors.push(`${sh} ${L}${r}: '${v}'는 ${h} 목록에 없습니다 — 건너뜀`); return; } vals[k]=v; return; }
    if(ty==="n"){ const n=+v; if(!Number.isFinite(Number(n))||n<0){ errors.push(`${sh} ${L}${r}: '${v}'는 숫자가 아닙니다 — 건너뜀`); return; } vals[k]=n; } });
   const id=idv==null?"":String(idv).trim(); const t=id?S.tasks.find(x=>x.id===id&&x.name):null;
   if(!any&&!t)continue; if(any)rowsRead++;
   if(!t){ unknown.push(`${sh} ${r}행${id?` (작업 ID ${id})`:" (작업 ID 비어 있음)"}`); continue; }
   const tool=sp.tool, cur=t[tool]||{}, diffs=[], blanks=[];
   if(vals.who){ const parts=vals.who.split(" · "); vals.who=parts[0]; const d=parts.find(p=>/^\d{4}-\d{2}-\d{2}$/.test(p)); if(d)vals.date=d; }
   sp.cols.forEach(([h,k])=>{ const ev=vals[k], cv=k==="kg"?t.kg:cur[k]; const has=cv!=null&&cv!=="";
    if(ev!=null&&ev!==""){ if(!(has&&(String(cv)===String(ev)||(isNum(cv)&&isNum(ev)&&+cv===+ev))))diffs.push({k,h,from:has?cv:"",to:ev}); }
    else if(has&&k!=="who"&&k!=="scene")blanks.push({k,h,from:cv}); });
   if(diffs.length||blanks.length){ const nxt=Object.assign({},cur); diffs.forEach(d=>{ if(d.k!=="kg")nxt[d.k]=d.to; });
    const pt=v=>v!=null?"점수 "+v:"", sc=o=>tool==="rula"?pt((rula(o)||{}).fin):tool==="reba"?pt((reba(o)||{}).fin):(()=>{ const kg=diffs.find(d=>d.k==="kg")?diffs.find(d=>d.k==="kg").to:t.kg; const x=o&&nle(o,kg); return x&&x.LI!=null?"LI "+fmt(x.LI):""; })();
    const before=tool==="nle"?(()=>{ const x=cur&&cur.H!=null&&nle(cur,t.kg); return x&&x.LI!=null?"LI "+fmt(x.LI):""; })():sc(cur);
    changes.push({id,ti:S.tasks.indexOf(t),name:t.name,tool,sheet:sh,row:r,diffs,blanks,date:vals.date,before,after:diffs.length?sc(nxt):"",on:true}); } } });
 if(!found)errors.unshift("RULA·REBA·NLE 시트가 없습니다. 이 웹앱에서 내보낸 엑셀 파일인지 확인하세요.");
 return {changes,errors,unknown,kept,rowsRead}; }

// 위험성평가 시트: 감소대책·담당·일정·개선 후 점수·남은 위험 수용 (번호 기준)
const XI_RISK=[["감소대책","K","t"],["대책 위계","L","t"],["구분","M","t"],["담당","N","t"],["목표일","O","d"],["완료일","P","d"],["개선 후 가능성","Q",[1,5]],["개선 후 중대성","R",[1,5]],
 ["재확인일","V","d"],["확인자","W","t"],["결과 공유","X","t"],["잔여 위험 내용","resid","t"],["잔여 위험 수용 여부","accept","t"],["수용 결정자","accBy","t"],["수용 결정일","accDate","d"],["근로자 고지","notice","t"],["고지일","noticeDate","d"],["잔여 위험 관리 방법","residMgmt","t"]];
const XI_RISK2=[["가능성","G",[1,5]],["중대성","H",[1,5]],["유해·위험요인","cause","t"]];   // 기타 위험(H 번호)만: 현재 점수·요인
function xiDate(v){ if(typeof v==="number"&&v>20000&&v<80000){ const d=new Date(Math.round((v-25569)*864e5)); return d.toISOString().slice(0,10); }
 const t=String(v).trim().replace(/[.\/]\s*/g,"-").replace(/-$/,""); const m=t.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/); return m?`${m[1]}-${m[2].padStart(2,"0")}-${m[3].padStart(2,"0")}`:null; }
function xiParseRisk(book,out){ const cells=book["위험성평가"]; if(!cells)return; const head={}; for(let c=0;c<80;c++){ const v=cells[xiColL(c)+"1"]; if(v!=null&&!head[String(v).trim()])head[String(v).trim()]=xiColL(c); }
 if(head["번호"]!=="A"){ out.errors.push("위험성평가 시트: 첫 줄 제목이 웹앱 양식과 다릅니다 (번호 열을 찾지 못함)"); return; }
 const rows=riskRows(), byId={}; rows.forEach(r=>byId[r.id]=r);
 const maxR=Math.max(1,...Object.keys(cells).map(k=>+k.replace(/^[A-Z]+/,"")));
 for(let r=2;r<=maxR;r++){ const id=cells["A"+r]==null?"":String(cells["A"+r]).trim(); if(!id)continue; const R=byId[id];
  if(!R){ out.unknown.push(`위험성평가 ${r}행 (번호 ${id})`); continue; } out.rowsRead++;
  const spec=XI_RISK.concat(R.zone===2?XI_RISK2:[]), diffs=[], blanks=[];
  spec.forEach(([h,k,ty])=>{ const L=head[h]; if(!L)return; let v=cells[L+r]; const cur=getP(R.base+"."+k); const has=cur!=null&&cur!=="";
   if(v==null||v===""){ if(has)blanks.push({k,h,from:cur}); return; }
   if(ty==="d"){ const d=xiDate(v); if(!d){ out.errors.push(`위험성평가 ${L}${r}: '${v}'는 날짜로 읽을 수 없습니다 — 건너뜀`); return; } v=d; }
   else if(Array.isArray(ty)){ const n=+v; if(!Number.isInteger(n)||n<ty[0]||n>ty[1]){ out.errors.push(`위험성평가 ${L}${r}: '${v}'는 ${h} 범위(${ty[0]}~${ty[1]})가 아닙니다 — 건너뜀`); return; } v=n; }
   else v=String(v).trim();
   if(has&&String(cur).trim()===String(v))return; diffs.push({k,h,from:has?cur:"",to:v}); });
  if(!diffs.length&&!blanks.length)continue;
  const g=(q,rr)=>q&&rr?(()=>{ const sc=q*rr; return `${sc} (${sc<=+S.risk.lo?"하":sc<=+S.risk.mid?"중":"상"})`; })():"";
  const nv=k=>{ const d=diffs.find(x=>x.k===k); return d?d.to:getP(R.base+"."+k); };
  out.changes.push({id,name:R.task||R.cause||"",tool:"risk",base:R.base,sheet:"위험성평가",row:r,diffs,blanks,before:g(R.m.Q,R.m.R)?"개선 후 "+g(R.m.Q,R.m.R):"",after:g(nv("Q"),nv("R"))?"개선 후 "+g(nv("Q"),nv("R")):"",on:true}); } }
function xiRender(){ let el=document.getElementById("xi"); if(!XI){ if(el)el.remove(); return; } if(!el){ el=document.createElement("div"); el.id="xi"; document.body.appendChild(el); }
 const AL=XI.changes, C=AL.filter(c=>c.diffs.length||XI.clear), n=C.filter(c=>c.on).length, nb=C.filter(c=>c.on&&c.blanks.length).length;
 el.innerHTML=`<div class="xi-box"><div class="xi-top"><b>엑셀에서 불러오기 — 바뀌는 내용 확인</b><button data-xix="1">✕</button></div><div class="xi-body">
  <div class="xi-sum"><span>파일: ${esc(XI.file)}</span><span>읽은 행 ${XI.rowsRead}</span><span class="b">바뀌는 작업 ${C.length}</span>${XI.errors.length?`<span class="r">확인 필요 ${XI.errors.length}</span>`:""}${XI.unknown.length?`<span class="y">웹앱에 없는 작업 ${XI.unknown.length}</span>`:""}</div>
  ${C.length?`<table class="xi-tb"><tr><th class="c"><input type="checkbox" data-xiall="1" ${n===C.length?"checked":""}></th><th>작업</th><th>도구</th><th>바뀌는 칸 (웹앱 → 엑셀)</th><th>결과</th></tr>${C.map((c,i)=>`<tr class="${c.on?"":"off"}"><td class="c"><input type="checkbox" data-xion="${AL.indexOf(c)}" ${c.on?"checked":""}></td><td><b>${esc(c.id)}</b> ${esc(c.name)}</td><td>${XI_LBL[c.tool]}</td><td>${c.diffs.map(d=>`<div><span class="xi-h">${esc(d.h)}</span> ${d.from===""?'<i>빈칸</i>':esc(d.from)} → <b>${esc(d.to)}</b></div>`).join("")}${c.blanks.length?`<div class="xi-bl">엑셀에서 빈 칸: ${c.blanks.map(b=>esc(b.h)).join(", ")} — ${XI.clear?"웹앱에서도 지움":"웹앱 값 유지"}</div>`:""}</td><td class="nw">${esc(c.before||"–")} → <b>${esc(c.diffs.length?(c.after||"–"):"값 지움")}</b></td></tr>`).join("")}</table>`:`<p>웹앱과 다른 값이 없습니다.${AL.length?" 엑셀에서 비워 둔 칸만 있습니다(웹앱 값 유지).":" 불러올 것이 없습니다."}</p>`}
  ${AL.some(c=>c.blanks.length)?`<label class="xi-opt"><input type="checkbox" data-xiclear="1" ${XI.clear?"checked":""}> 엑셀에서 비운 칸은 웹앱에서도 지우기 (기본: 웹앱 값 유지)</label>`:""}
  ${XI.errors.length?`<h4>확인 필요 (반영되지 않음)</h4><ul class="xi-err">${XI.errors.map(e=>`<li>${esc(e)}</li>`).join("")}</ul>`:""}
  ${XI.unknown.length?`<h4>웹앱에 없는 작업 (반영되지 않음)</h4><ul class="xi-err y">${XI.unknown.map(e=>`<li>${esc(e)}</li>`).join("")}</ul><p class="xi-note">새 작업은 먼저 웹앱 '부서·공정·작업'에 같은 작업 ID로 추가한 뒤 다시 불러오세요.</p>`:""}
  <p class="xi-note">반영하면 그림 평가로 고른 내용은 엑셀 점수로 바뀌고, 평가 방식은 '엑셀 입력'으로 기록됩니다. 반영 직후에는 '되돌리기'로 원래대로 돌릴 수 있습니다.</p></div>
  <div class="xi-foot"><button data-xix="1">취소</button><button class="p" data-xiapply="1" ${n?"":"disabled"}>선택한 ${n}건 반영${nb&&XI.clear?" (빈 칸 지움 포함)":""}</button></div></div>`; }
async function xiLoad(file){ try{ const files=await unzipXlsx(await file.arrayBuffer()); const book=readSheets(files); const out=xiParse(book); xiParseRisk(book,out); if(out.changes.length&&out.errors[0]&&out.errors[0].startsWith("RULA·REBA·NLE 시트가 없습니다"))out.errors.shift(); XI=Object.assign(out,{file:file.name,clear:false}); }
 catch(e){ alert("엑셀 파일을 읽지 못했습니다. 이 웹앱에서 내보낸 .xlsx 파일인지 확인하세요."); return; } xiRender(); }
function xiApply(){ XI_UNDO=JSON.stringify(S); let n=0;
 XI.changes.filter(c=>c.on&&(c.diffs.length||XI.clear)).forEach(c=>{ if(c.tool==="risk"){ c.diffs.forEach(d=>setP(c.base+"."+d.k,d.to)); if(XI.clear)c.blanks.forEach(b=>setP(c.base+"."+b.k,"")); n++; return; } const t=S.tasks[c.ti]; const o=Object.assign({},t[c.tool]||{});
  c.diffs.forEach(d=>{ if(d.k==="kg")t.kg=d.to; else o[d.k]=d.to; });
  if(XI.clear)c.blanks.forEach(b=>{ if(b.k==="kg")t.kg=""; else delete o[b.k]; });
  delete o.pick; o.via="엑셀 입력"; o.date=c.date||today(); t[c.tool]=o; n++; });
 S.ui.xiMsg=`엑셀에서 ${n}개 항목(평가 점수·위험성평가)을 반영했습니다 (${today()}).`; XI=null; xiRender(); save(); render(); }
document.addEventListener("change",e=>{ const d=e.target.dataset||{};
 if(d.xifile!=null){ const f=e.target.files&&e.target.files[0]; e.target.value=""; if(f)xiLoad(f).catch(e=>logErr("엑셀 불러오기",e)); return; }
 if(!XI)return;
 if(d.xion!=null){ XI.changes[+d.xion].on=e.target.checked; xiRender(); }
 if(d.xiall!=null){ XI.changes.filter(c=>c.diffs.length||XI.clear).forEach(c=>c.on=e.target.checked); xiRender(); }
 if(d.xiclear!=null){ XI.clear=e.target.checked; xiRender(); } },true);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s);
 if(q("[data-xiundo]")){ if(XI_UNDO&&confirm("방금 엑셀에서 반영한 내용을 되돌릴까요?")){ S=JSON.parse(XI_UNDO); XI_UNDO=null; S.ui.xiMsg="엑셀 반영을 되돌렸습니다."; save(); render(); } return; }
 if(!XI)return; if(q("[data-xix]")){ XI=null; xiRender(); return; } if(q("[data-xiapply]")){ xiApply(); return; } },true);
