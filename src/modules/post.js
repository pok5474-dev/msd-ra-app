// ── ③ 게시용 한 장 (PST) · 휴대폰 서명 (SG) · ⑤ 공정 QR (QR) ──
const QRGEN=(function(){ /*QRLIB*/ return typeof qrcode!=="undefined"?qrcode:null; })(); // NOSONAR 외부 라이브러리(qrcode-generator, MIT) 압축본
function qrSvg(text,cell=4){ try{ const q=QRGEN(0,"M"); q.addData(text); q.make(); return q.createSvgTag({cellSize:cell,margin:2,scalable:true}); }catch(e){ logErr("QR",e); return ""; } }
const DEFAULT_APP_URL="https://pok5474-dev.github.io/msd-ra-app/";
function appUrl(){ const u=(S.site&&S.site.appUrl)||""; if(u)return u.replace(/#.*$/,""); return ONWEB?location.origin+location.pathname:DEFAULT_APP_URL; }
const procUrl=pid=>appUrl()+"#proc-"+encodeURIComponent(pid);
// 게시용: 근로자 게시판에 붙이는 크기 — '상'·'중' 위험과 감소대책·담당·기한·진행
function pstRows(pid){ const pn=pid?procName(pid):null; return riskRows().filter(r=>(r.J==="상"||r.J==="중")&&(!pn||r.proc===pn)).sort((a,b)=>(a.J==="상"?0:1)-(b.J==="상"?0:1)||String(a.id).localeCompare(String(b.id))); }
function pstPage(pid,withQr){ const L=pstRows(pid), st=r=>{ const s=rStatus(r); return s==="완료"?"완료":overdue(r)?"기한 지남":r.m.K?"진행 중":"대책 수립 중"; };
 const pn=pid?procName(pid):"전 공정", site=S.site.name||"", d=S.site.raDate||today();
 return `<section><div class="ph"><div><div class="k">근로자 게시용 · ${esc(site)}</div><h1>${esc(pn)} 위험성평가 결과와 개선 계획</h1><div class="m">평가일 ${esc(d)} · 게시일 ${today()} · 상 ${L.filter(r=>r.J==="상").length}건 · 중 ${L.filter(r=>r.J==="중").length}건</div></div>
 ${withQr&&pid?`<div class="qr">${qrSvg(procUrl(pid),3)}<span>휴대폰으로 찍으면<br>이 공정 화면이 열립니다</span></div>`:""}</div>
 <table><tr><th style="width:42px">등급</th><th style="width:20%">작업</th><th>위험 요인</th><th style="width:30%">이렇게 고칩니다</th><th style="width:11%">담당</th><th style="width:10%">기한</th><th style="width:9%">진행</th></tr>
 ${L.map(r=>`<tr><td class="g ${r.J==="상"?"h":"mid"}">${r.J}</td><td>${esc((pid?"":r.proc+" · ")+(r.task||""))}</td><td>${esc(String(r.cause||"").slice(0,90))}</td><td>${esc(String(r.m.K||"").replace(/^\(예시\)\s*/,"").split("\n")[0].slice(0,90))}</td><td>${esc(r.m.N||"")}</td><td>${esc(r.m.O||"")}</td><td>${st(r)}</td></tr>`).join("")||`<tr><td colspan="7" style="text-align:center">'상'·'중' 위험이 없습니다.</td></tr>`}</table>
 <div class="f"><b>작업하다 위험하거나 불편한 점이 있으면</b> 언제든 ${esc((regGet().contact||S.site.contact||"관리감독자·보건관리 담당자"))}에게 알려 주세요. 알려 준 내용은 다음 평가와 개선에 반영합니다.</div></section>`; }
function pstPrint(mode){ const w=window.open("","_blank"); if(!w){ alert("새 창이 막혔습니다. 팝업을 허용해 주세요."); return; }
 const ps=vProcs().filter(p=>p.name&&pstRows(p.id).length);
 const body=mode==="proc"?ps.map(p=>pstPage(p.id,true)).join(""):pstPage(null,false);
 w.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>게시용 위험성평가 결과</title><style>@page{size:A4 landscape;margin:10mm}body{font:14px/1.45 sans-serif;color:#111;margin:0}section{page-break-after:always;padding:6mm}
 .ph{display:flex;justify-content:space-between;gap:16px;border-bottom:3px solid #1F4E79;padding-bottom:6px;margin-bottom:8px}.k{color:#1F4E79;font-weight:700}h1{font-size:24px;margin:2px 0}.m{color:#444}.qr{text-align:center;font-size:11px;color:#333;width:120px}.qr svg{width:110px;height:110px}
 table{width:100%;border-collapse:collapse}th,td{border:1px solid #888;padding:6px 7px;vertical-align:top;font-size:13.5px}th{background:#1F4E79;color:#fff}td.g{text-align:center;font-weight:700;font-size:16px}td.h{background:#C00000;color:#fff}td.mid{background:#FFC000}
 .f{margin-top:10px;border:2px solid #70AD47;border-radius:8px;padding:8px 12px;background:#F1F8EC;font-size:14px}</style></head><body>${body}<script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); }
// 공정 QR 스티커: 작업장에 붙여 두고 휴대폰으로 찍으면 그 공정 목록이 바로 열림
function qrPrint(){ const ps=vProcs().filter(p=>p.name); const w=window.open("","_blank"); if(!w){ alert("새 창이 막혔습니다. 팝업을 허용해 주세요."); return; }
 w.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>공정 QR 스티커</title><style>@page{size:A4;margin:10mm}body{font:13px sans-serif;margin:0}.g{display:grid;grid-template-columns:repeat(3,1fr);gap:6mm}.s{border:1px dashed #999;border-radius:6px;padding:4mm;text-align:center;page-break-inside:avoid}.s svg{width:44mm;height:44mm}.n{font-size:16px;font-weight:700;margin-top:2mm}.c{font-size:22px;font-weight:800;color:#1F4E79}.t{font-size:10.5px;color:#444}</style></head><body>
 <div class="g">${ps.map(p=>`<div class="s">${qrSvg(procUrl(p.id),4)}<div class="c">${esc(p.id)}</div><div class="n">${esc(p.name)}</div><div class="t">${esc(S.site.name||"")} · 위험성평가 앱</div></div>`).join("")}</div><script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); }
function qrRoute(){ const m=location.hash.match(/^#proc-(.+)$/); if(!m||!hasData(S))return; const pid=decodeURIComponent(m[1]); if(!S.procs.some(p=>p.id===pid))return;
 if(typeof fvOpen==="function"&&feat("fv")){ if(!document.getElementById("fv"))fvOpen(); FV.view="list"; FV.proc=pid; FV.q=""; FV.tdk=""; fvRender(); } history.replaceState(null,"",location.pathname); }
window.addEventListener("hashchange",qrRoute);
// 앱 안에서 QR 찍기 (안드로이드 Chrome 등 지원 기기): 공정 코드를 읽어 그 공정 목록으로
let QS=null;
async function qrScan(){ if(!("BarcodeDetector" in window)||!navigator.mediaDevices){ alert("이 기기 브라우저는 앱 안 QR 찍기를 지원하지 않습니다. 휴대폰 기본 카메라로 QR을 찍거나, 목록 위 공정 선택을 쓰세요."); return; }
 try{ const det=new BarcodeDetector({formats:["qr_code"]}); const stream=await navigator.mediaDevices.getUserMedia({video:{facingMode:"environment"}});
  const el=document.createElement("div"); el.id="qs"; el.innerHTML=`<video playsinline muted></video><div class="qs-t">공정 QR을 화면 가운데에 맞추세요</div><button data-qsx="1">닫기</button>`; document.body.appendChild(el);
  const v=el.querySelector("video"); v.srcObject=stream; await v.play(); QS={stream,el,alive:true};
  const tick=async()=>{ if(!QS||!QS.alive)return; try{ const r=await det.detect(v); const raw=r&&r[0]&&r[0].rawValue||""; const m=raw.match(/#proc-([^&#]+)/); if(m){ const pid=decodeURIComponent(m[1]); qrStop(); if(S.procs.some(p=>p.id===pid)){ FV.view="list"; FV.proc=pid; FV.q=""; FV.tdk=""; fvRender(); } else alert("이 사업장의 공정 QR이 아닙니다."); return; } }catch(e){} requestAnimationFrame(tick); }; tick().catch(e=>logErr("QR 읽기",e)); }
 catch(e){ qrStop(); alert("카메라를 열지 못했습니다: "+(e.message||e)); } }
function qrStop(){ if(!QS)return; QS.alive=false; try{ QS.stream.getTracks().forEach(t=>t.stop()); }catch(e){} QS.el.remove(); QS=null; }
// 서명: 손가락으로 서명 → 작은 그림으로 저장 (결과 공유·TBM 참석 확인)
let SG=null;
function sgOpen(path,title){ SG={path,title,name:""}; sgRender(); }
function sgList(){ const a=getP(SG.path); return Array.isArray(a)?a:[]; }
function sgRender(){ let el=document.getElementById("sg"); if(!SG){ if(el)el.remove(); if(!document.getElementById("fv")&&!document.getElementById("tq"))document.body.style.overflow=""; return; }
 if(!el){ el=document.createElement("div"); el.id="sg"; document.body.appendChild(el); } document.body.style.overflow="hidden";
 const L=sgList(); el.innerHTML=`<div class="nw-top"><button data-sgx="1">✕</button><div><b>서명 받기</b><span>${esc(SG.title)} · ${L.length}명 서명함</span></div></div>
 <div class="nw-body"><div class="nw-row"><label>이름<input class="nw-in" data-sgname="1" value="${esc(SG.name)}" placeholder="서명하는 사람 이름"></label></div>
 <div class="nw-lab">아래 칸에 손가락으로 서명</div><canvas class="sg-pad" width="600" height="240"></canvas><div class="nw-chips"><button data-sgclr="1">다시 쓰기</button></div>
 ${L.length?`<div class="nw-lab">서명한 사람</div><div class="sg-list">${L.map((x,i)=>`<span><img src="${x.img}" alt=""><b>${esc(x.name)}</b><button data-sgdel="${i}">지움</button></span>`).join("")}</div>`:""}</div>
 <div class="nw-foot"><button data-sgx="1">끝</button><button class="p" data-sgsave="1">서명 저장 · 다음 사람</button></div>`;
 const c=el.querySelector("canvas"), g=c.getContext("2d"); g.lineWidth=4; g.lineCap="round"; g.strokeStyle="#111"; let draw=false, inked=false;
 const pt=e=>{ const r=c.getBoundingClientRect(), t=e.touches?e.touches[0]:e; return [(t.clientX-r.left)*c.width/r.width,(t.clientY-r.top)*c.height/r.height]; };
 const down=e=>{ e.preventDefault(); draw=true; const [x,y]=pt(e); g.beginPath(); g.moveTo(x,y); }, move=e=>{ if(!draw)return; e.preventDefault(); const [x,y]=pt(e); g.lineTo(x,y); g.stroke(); inked=true; c.dataset.ink="1"; }, up=()=>{ draw=false; };
 c.addEventListener("pointerdown",down); c.addEventListener("pointermove",move); window.addEventListener("pointerup",up,{once:false}); c.style.touchAction="none"; }
function sgSave(){ const el=document.getElementById("sg"), c=el.querySelector("canvas"); if(!SG.name.trim()){ alert("이름을 적어 주세요."); return; } if(c.dataset.ink!=="1"){ alert("서명 칸에 서명해 주세요."); return; }
 const o=document.createElement("canvas"); o.width=300; o.height=120; const g=o.getContext("2d"); g.fillStyle="#fff"; g.fillRect(0,0,300,120); g.drawImage(c,0,0,300,120);
 const arr=sgList(); arr.push({name:SG.name.trim(),img:o.toDataURL("image/png"),at:new Date().toISOString().slice(0,16).replace("T"," ")}); setP(SG.path,arr); SG.name=""; save(); sgRender(); }
function sgSheet(path,title){ const L=getP(path)||[]; const w=window.open("","_blank"); if(!w)return;
 w.document.write(`<!doctype html><html lang="ko"><head><meta charset="utf-8"><title>서명부</title><style>body{font:13px sans-serif;margin:12mm}table{width:100%;border-collapse:collapse}td,th{border:1px solid #888;padding:4px 8px}img{height:40px}</style></head><body><h2>${esc(title)} — 확인 서명부</h2><p>${esc(S.site.name||"")} · 출력일 ${today()}</p><table><tr><th>No</th><th>이름</th><th>서명</th><th>서명 시각</th></tr>${L.map((x,i)=>`<tr><td>${i+1}</td><td>${esc(x.name)}</td><td><img src="${x.img}"></td><td>${esc(x.at)}</td></tr>`).join("")}</table><script>setTimeout(()=>print(),300)<\/script></body></html>`); w.document.close(); }
// 근로자 참여·공유 화면: 게시용 인쇄 · 공유 확인 서명 · 공정 QR
function pstCard(){ if(!hasData(S))return ""; const sh=S.shares||[], tb=tbmList();
 return `<div class="card pst-card noprint"><h4>게시·공유·서명</h4>
 <div class="row"><button class="btn p" data-pst="all">게시용 한 장 인쇄 (전 공정)</button><button class="btn" data-pst="proc">공정별 게시용 인쇄 (QR 포함)</button><button class="btn" data-qrprint="1">공정 QR 스티커 인쇄</button></div>
 <div class="pst-sg"><b>공유 확인 서명</b> ${sh.length?`<select id="sgShare">${sh.map((x,i)=>`<option value="${i}">${esc(x.date||"")} ${esc(x.how||"")} — ${esc(String(x.what||"").slice(0,30))} (${(x.signs||[]).length}명)</option>`).join("")}</select> <button class="btn" data-sgshare="1">서명 받기</button> <button class="btn" data-sgsheet="share">서명부 인쇄</button>`:`<span class="memo">아래 '결과 공유' 기록을 먼저 추가하세요.</span>`}</div>
 ${tb.length?`<div class="pst-sg"><b>TBM 참석 서명</b> <select id="sgTbm">${tb.map((x,i)=>`<option value="${i}">${esc(x.date||"")} ${esc(procName(x.proc)||"")} (${(x.signs||[]).length}명)</option>`).join("")}</select> <button class="btn" data-sgtbm="1">서명 받기</button> <button class="btn" data-sgsheet="tbm">서명부 인쇄</button></div>`:""}
 <p class="memo">QR 주소: ${esc(appUrl())} — 휴대폰 기본 카메라로 찍으면 그 공정 목록이 열립니다. 아이폰은 홈 화면 앱이 아니라 Safari로 열리므로, 아이폰에서는 앱 안 공정 선택을 쓰세요.</p></div>`; }
HOOK["tab:part"]=HOOK["tab:part"]||[]; HOOK["tab:part"].unshift(["게시·공유·서명",pstCard]);
// 현장 보기: TBM 기록 화면과 목록 아래 바에 서명·QR 찍기
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s); let b;
 if(b=q("[data-pst]")){ pstPrint(b.dataset.pst); return; } if(q("[data-qrprint]")){ qrPrint(); return; } if(q("[data-qrscan]")){ qrScan().catch(e=>logErr("QR 읽기",e)); return; } if(q("[data-qsx]")){ qrStop(); return; }
 if(q("[data-sgshare]")){ const i=+(document.getElementById("sgShare")||{}).value; sgOpen(`shares.${i}.signs`,`결과 공유 ${(S.shares[i]||{}).date||""}`); return; }
 if(q("[data-sgtbm]")){ const i=+(document.getElementById("sgTbm")||{}).value; const L=tbmList(); const ix=S.tbm.indexOf(L[i]); sgOpen(`tbm.${ix}.signs`,`TBM ${(L[i]||{}).date||""}`); return; }
 if(b=q("[data-sgsheet]")){ if(b.dataset.sgsheet==="share"){ const i=+(document.getElementById("sgShare")||{}).value; sgSheet(`shares.${i}.signs`,`결과 공유 ${(S.shares[i]||{}).date||""} ${(S.shares[i]||{}).what||""}`); } else { const i=+(document.getElementById("sgTbm")||{}).value; const L=tbmList(); sgSheet(`tbm.${S.tbm.indexOf(L[i])}.signs`,`TBM ${(L[i]||{}).date||""}`); } return; }
 if(!SG)return; if(q("[data-sgx]")){ SG=null; sgRender(); render(); if(document.getElementById("fv"))fvRender(true); return; }
 if(q("[data-sgclr]")){ const c=document.querySelector("#sg canvas"); c.getContext("2d").clearRect(0,0,c.width,c.height); c.dataset.ink=""; return; }
 if(b=q("[data-sgdel]")){ if(!confirm("이 서명을 지울까요?"))return; const a=sgList(); a.splice(+b.dataset.sgdel,1); setP(SG.path,a); save(); sgRender(); return; }
 if(q("[data-sgsave]"))sgSave(); },true);
document.addEventListener("input",e=>{ if(SG&&e.target.dataset&&e.target.dataset.sgname!=null)SG.name=e.target.value; },true);
// 현장 보기 목록 위: 앱 안 QR 찍기 (지원 기기만)
// (QR 찍기 버튼은 현장 보기 검색 줄 오른쪽 작은 버튼)
/*PST-END*/
