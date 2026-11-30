// ── ④ 달력 내보내기 (ICS) · ⑥ 현장 불편 신고 (FB) ──
// 감소대책 목표일·재확인일을 휴대폰 달력 파일(.ics)로: 담당자별로 골라 보내면 앱을 열지 않아도 하루 전·당일 알림
function icsEsc(s){ return String(s||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/[,;]/g,m=>"\\"+m); }
function icsFold(line){ const enc=new TextEncoder(); if(enc.encode(line).length<=74)return line; const out=[]; let cur="";
 for(const ch of line){ if(enc.encode(cur+ch).length>(out.length?73:74)){ out.push(cur); cur=ch; } else cur+=ch; } out.push(cur); return out.join("\r\n "); }
function icsEvents(who){ const ev=[]; riskRows().forEach(r=>{ const m=r.m; if(who&&String(m.N||"")!==who)return; const name=`${r.id} ${r.task||r.cause||""}`.trim();
  if(m.O&&!m.P&&/^\d{4}-\d{2}-\d{2}$/.test(m.O))ev.push({uid:`${KEY}-${r.id}-O`,d:m.O,t:`[위험성평가] 대책 기한 — ${name}`,desc:`감소대책: ${String(m.K||"").replace(/^\(예시\)\s*/,"")}\n담당: ${m.N||""}\n현재 등급: ${r.J||""}`});
  if(m.V&&/^\d{4}-\d{2}-\d{2}$/.test(m.V))ev.push({uid:`${KEY}-${r.id}-V`,d:m.V,t:`[위험성평가] 개선 효과 재확인 — ${name}`,desc:`확인자: ${m.W||""}`}); }); return ev; }
function icsBuild(who){ const st=new Date().toISOString().replace(/[-:]/g,"").replace(/\.\d+/,""), ymd=d=>d.replace(/-/g,""), nx=d=>{ const x=new Date(d+"T00:00:00Z"); x.setUTCDate(x.getUTCDate()+1); return x.toISOString().slice(0,10).replace(/-/g,""); };
 const L=["BEGIN:VCALENDAR","VERSION:2.0","PRODID:-//msd-ra-app//KO","CALSCALE:GREGORIAN","METHOD:PUBLISH",`X-WR-CALNAME:위험성평가 ${S.site.name||""}${who?" · "+who:""}`];
 icsEvents(who).forEach(e=>{ L.push("BEGIN:VEVENT",`UID:${e.uid}`,`DTSTAMP:${st}`,`DTSTART;VALUE=DATE:${ymd(e.d)}`,`DTEND;VALUE=DATE:${nx(e.d)}`,`SUMMARY:${icsEsc(e.t)}`,`DESCRIPTION:${icsEsc(e.desc)}`,
  "BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsEsc(e.t)}`,"TRIGGER:-P1D","END:VALARM","BEGIN:VALARM","ACTION:DISPLAY",`DESCRIPTION:${icsEsc(e.t)}`,"TRIGGER:PT9H","END:VALARM","END:VEVENT"); });
 L.push("END:VCALENDAR"); return L.map(icsFold).join("\r\n")+"\r\n"; }
function icsOwners(){ return [...new Set(riskRows().filter(r=>r.m.O&&!r.m.P||r.m.V).map(r=>String(r.m.N||"")).filter(Boolean))]; }
async function icsSend(who){ const n=icsEvents(who).length; if(!n){ alert("달력에 넣을 목표일·재확인일이 없습니다."); return; }
 const name=`위험성평가_일정${who?"_"+who.replace(/[\\/:*?"<>|\s·]/g,""):""}.ics`, blob=new Blob([icsBuild(who)],{type:"text/calendar"});
 try{ const f=new File([blob],name,{type:"text/calendar"}); if(navigator.canShare&&navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:name}); return; } }catch(e){ if(e&&e.name==="AbortError")return; }
 download(blob,name); }
function icsBar(){ if(!hasData(S))return ""; const own=icsOwners(), n=icsEvents("").length; if(!n)return "";
 return `<div class="row noprint ics-bar"><b>달력 알림</b><span class="memo">목표일·재확인일 ${n}건을 휴대폰 달력에 넣으면 하루 전·당일 알림이 옵니다.</span><select id="icsWho"><option value="">전체 (${n}건)</option>${own.map(o=>`<option value="${esc(o)}">${esc(o)} (${icsEvents(o).length}건)</option>`).join("")}</select><button class="btn" data-ics="1">달력 파일 받기·보내기</button></div>`; }
HOOK["tab:risk"]=HOOK["tab:risk"]||[]; HOOK["tab:risk"].unshift(["달력 알림",icsBar]);
// 현장 불편 신고: 반장·작업자가 한 줄로 → 변경분으로 PC에 모임 → 처리하거나 '근로자 의견'으로 옮김
let FB=null;
function fbOpen(){ FB={text:"",where:(typeof FV!=="undefined"&&FV&&FV.view==="item"&&FV.id)||"",photo:null}; fbRender(); }
function fbRender(){ let el=document.getElementById("fb"); if(!FB){ if(el)el.remove(); if(!document.getElementById("fv"))document.body.style.overflow=""; return; }
 if(!el){ el=document.createElement("div"); el.id="fb"; document.body.appendChild(el); } document.body.style.overflow="hidden"; const keep=document.activeElement&&document.activeElement.dataset&&document.activeElement.dataset.fbk;
 el.innerHTML=`<div class="nw-top"><button data-fbx="1">✕</button><div><b>불편·위험 알리기</b><span>담당자에게 전달됩니다 · 짧게 적어도 됩니다</span></div></div>
 <div class="nw-body"><div class="nw-lab">무엇이 불편하거나 위험한가요?</div><textarea class="nw-in" rows="4" data-fbk="text" placeholder="예: 리프트 2번 잠금장치가 가끔 안 걸림 / 앱에서 사진 넣기가 어려움">${esc(FB.text)}</textarea>
 <div class="nw-row"><label>관련 작업 (선택)<select class="nw-in" data-fbk="where"><option value="">작업과 무관 / 앱 사용 불편</option>${riskRows().map(r=>`<option value="${esc(r.id)}" ${FB.where===r.id?"selected":""}>${esc(r.id)} ${esc(r.task||r.cause||"")}</option>`).join("")}</select></label></div>
 <div class="nw-lab">사진 (선택)</div>${FB.photo?`<img src="${FB.photo}" class="tq-img"><div class="nw-chips"><button data-fbphdel="1">사진 빼기</button></div>`:`<div class="nw-row"><label class="btn p tq-cam">촬영<input type="file" accept="image/*" capture="environment" data-fbph="1" style="display:none"></label><label class="btn tq-cam">앨범에서<input type="file" accept="image/*" data-fbph="1" style="display:none"></label></div>`}</div>
 <div class="nw-foot"><button data-fbx="1">취소</button><button class="p" data-fbsave="1" ${FB.text.trim()?"":"disabled"}>보내기 목록에 넣기</button></div>`;
 if(keep){ const i=el.querySelector(`[data-fbk="${keep}"]`); if(i&&i.tagName==="TEXTAREA"){ i.focus(); const n=i.value.length; try{ i.setSelectionRange(n,n); }catch(e){} } } }
function fbSave(){ if(typeof devName==="function"&&!devName()){ const nm=(prompt("보내는 사람 이름 (예: 정비반장 이○○) — 이 기기에 기억됩니다","")||"").trim(); if(nm)try{ localStorage.setItem("dev|"+KEY,nm); }catch(e){} } S.feedback=S.feedback||[]; S.feedback.push({id:"FB-"+Date.now().toString(36),at:new Date().toISOString().slice(0,16).replace("T"," "),who:(typeof devName==="function"&&devName())||"",where:FB.where,text:FB.text.trim(),photo:FB.photo||"",state:"접수"});
 FB=null; fbRender(); save(); render(); if(document.getElementById("fv"))fvRender(true); }
function fbCard(){ const L=(S.feedback||[]).filter(x=>x.state!=="처리"); if(!L.length)return "";
 return `<div class="fb-box"><b>현장 불편·위험 신고 ${L.length}건</b><div class="fb-list">${L.map(x=>`<div class="fb-it"><div><b>${esc(x.where||"일반")}</b> ${esc(x.text)}<span class="memo"> — ${esc(x.who||"이름 없음")} · ${esc(x.at)}</span>${x.photo?`<br><img src="${x.photo}" class="fb-img">`:""}</div><div class="fb-act"><button class="btn" data-fbop="${esc(x.id)}">근로자 의견으로</button><button class="btn" data-fbdone="${esc(x.id)}">처리 완료</button></div></div>`).join("")}</div></div>`; }
HOOK.home.splice(1,0,["현장 신고",fbCard]);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); let b;
 if(q("[data-ics]")){ icsSend((document.getElementById("icsWho")||{}).value||"").catch(e=>logErr("일정 파일",e)); return; }
 if(q("[data-fbopen]")){ fbOpen(); return; }
 if(b=q("[data-fbop]")){ const x=(S.feedback||[]).find(f=>f.id===b.dataset.fbop); if(!x)return; const t=riskRows().find(r=>r.id===x.where);
  S.opinions=S.opinions||[]; S.opinions.push({who:x.who||"현장 작업자",proc:t?(S.procs.find(p=>p.name===t.proc)||{}).id||"":"",date:x.at.slice(0,10),state:"검토 중",text:x.text,result:"",where:x.where||""}); x.state="처리"; x.how="근로자 의견으로 옮김"; save(); render(); alert("'근로자 참여·산안위'의 근로자 의견에 추가했습니다."); return; }
 if(b=q("[data-fbdone]")){ const x=(S.feedback||[]).find(f=>f.id===b.dataset.fbdone); if(x){ x.state="처리"; x.doneAt=today(); save(); render(); } return; }
 if(!FB)return; if(q("[data-fbx]")){ FB=null; fbRender(); return; } if(q("[data-fbphdel]")){ FB.photo=null; fbRender(); return; } if(q("[data-fbsave]"))fbSave(); },true);
document.addEventListener("input",e=>{ const k=e.target.dataset&&e.target.dataset.fbk; if(!k||!FB)return; FB[k]=e.target.value; if(k==="text"){ const s=document.querySelector("#fb [data-fbsave]"); if(s)s.disabled=!FB.text.trim(); } },true);
document.addEventListener("change",e=>{ if(!FB)return; const d=e.target.dataset||{}; if(d.fbk==="where")FB.where=e.target.value; if(d.fbph!=null){ const f=e.target.files&&e.target.files[0]; if(f)shrink(f,1000,0.8).then(u=>{ FB.photo=u; fbRender(); }); } },true);
/*EXTRA-END*/
