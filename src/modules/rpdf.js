// ── 보고서 PDF (RPDF): 워드·한글과 같은 docModel()을 인쇄용 화면으로 그려 브라우저의 'PDF로 저장'으로 받음
// 앱 안에서 인쇄하므로 팝업 차단·홈 화면 앱(아이폰)에서도 동작. 글꼴은 기기 글꼴을 써서 한글이 깨지지 않음
function rpImg(im){ if(!im||!im.bytes)return ""; let s=""; const u=im.bytes; for(let i=0;i<u.length;i+=0x8000)s+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return `data:image/${im.ext==="png"?"png":"jpeg"};base64,${btoa(s)}`; }
function rpCell(t){ return esc(t).replace(/\n/g,"<br>"); }
function rpHtml(B){ return B.map(b=>{
  if(b.t==="title")return `<h1 class="rp-t">${rpCell(b.text)}</h1>`;
  if(b.t==="h")return b.lv===1?`<h2>${rpCell(b.text)}</h2>`:`<h3>${rpCell(b.text)}</h3>`;
  if(b.t==="p")return `<p class="${[b.small?"rp-s":"",b.center?"rp-c":"",b.big?"rp-b":""].filter(Boolean).join(" ")}">${rpCell(b.text)}</p>`;
  if(b.t==="pb")return `<div class="rp-pb"></div>`;
  if(b.t==="table"){ const tw=b.w.reduce((a,c)=>a+c,0)||1; return `<table class="rp-tb"><colgroup>${b.w.map(x=>`<col style="width:${(x/tw*100).toFixed(2)}%">`).join("")}</colgroup><thead><tr>${b.head.map(h=>`<th>${rpCell(h)}</th>`).join("")}</tr></thead><tbody>${b.rows.map(r=>`<tr>${r.map(c=>`<td>${rpCell(c)}</td>`).join("")}</tr>`).join("")}</tbody></table>`; }
  if(b.t==="pics")return `<table class="rp-pics"><tr>${b.items.map(it=>{ const src=rpImg(it.img); return `<td>${src?`<img src="${src}" alt="">`:`<div class="rp-noimg">사진 없음</div>`}<div class="rp-cap">${rpCell(it.cap||"")}</div></td>`; }).join("")}</tr></table>`;
  return ""; }).join(""); }
let RP_DONE=null;
function rpClean(){ if(RP_DONE){ const f=RP_DONE; RP_DONE=null; f(); } }
function rpPrint(){ rpClean(); let B; try{ B=docModel(); }catch(e){ logErr("보고서 PDF",e); alert("보고서를 만들지 못했습니다. 저장·내보내기 화면의 오류 기록을 확인해 주세요."); return; }
 let el=document.getElementById("rpdf"); if(!el){ el=document.createElement("div"); el.id="rpdf"; document.body.appendChild(el); }
 el.innerHTML=rpHtml(B);
 const pg=document.createElement("style"); pg.id="rpPage"; pg.textContent="@page{size:A4 landscape;margin:10mm}"; document.head.appendChild(pg);
 const t0=document.title; document.title=`${(S.site.name||"사업장").replace(/[\\/:*?"<>|]/g," ").trim()}_근골격계유해요인조사_위험성평가_보고서_${today()}`;
 document.body.classList.add("rp-on");
 RP_DONE=()=>{ document.body.classList.remove("rp-on"); el.innerHTML=""; pg.remove(); document.title=t0; };
 const imgs=[...el.querySelectorAll("img")];
 Promise.all(imgs.map(i=>i.complete?1:new Promise(r=>{ i.onload=i.onerror=r; }))).then(()=>setTimeout(()=>{ try{ window.print(); }catch(e){ logErr("보고서 PDF 인쇄",e); rpClean(); } },60)).catch(e=>logErr("보고서 PDF",e));
}
// 정리는 인쇄 창이 닫힌 뒤 첫 조작 때 함 — 안드로이드처럼 인쇄가 비동기인 브라우저에서 미리보기가 비지 않게.
// 보고서는 인쇄용(@media print)에서만 보이므로 그동안 화면에는 영향 없음
document.addEventListener("pointerdown",()=>{ if(RP_DONE)rpClean(); },true);
document.addEventListener("keydown",()=>{ if(RP_DONE)rpClean(); },true);
document.addEventListener("click",e=>{ if(e.target.closest("[data-rpdf]"))rpPrint(); });
// 보고서 절 번호를 차례대로 다시 매김 — 사진이 없어 13절이 빠지는 등 해당 내용이 없는 절이 생겨도 번호가 건너뛰지 않게 (워드·한글·PDF 공통)
if(typeof docModel==="function"){ const _docModel=docModel; docModel=function(){ const B=_docModel.apply(this,arguments); let n=0;
 B.forEach(b=>{ if(b&&b.t==="h"&&b.lv===1){ const m=/^(\d+)\.\s/.exec(b.text||""); if(m){ n++; b.text=n+". "+b.text.slice(m[0].length); } } }); return B; }; }
/*RPDF-END*/
