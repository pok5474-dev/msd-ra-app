// ── 내보내기 후 점검 (PCK) · 지정 폴더 자동 백업 (AB) ──
// 내보내기는 그대로 진행하고, 끝난 뒤 '제출 전에 확인할 것'을 알려 줌 (막지 않음)
function pckIssues(){ const out=[]; let rows=[]; try{ rows=riskRows(); }catch(e){ return out; }
 const ex=rows.filter(r=>/^\(예시\)/.test(String(r.m.K||""))); if(ex.length)out.push({k:"ex",l:"업종 틀의 '(예시)' 대책이 그대로 남음",ids:ex.map(r=>r.id),tip:"우리 사업장에 맞게 고치거나 지우세요"});
 const pre=rows.filter(r=>r.zone===1&&r.J==="상").filter(r=>{ const t=S.tasks.find(x=>x.id===r.id); if(!t)return false; const has=o=>o&&Object.keys(o).some(k=>!["scene","who","date","via","side","pick","sub"].includes(k)&&o[k]!==""&&o[k]!=null); return !(has(t.rula)||has(t.reba)||has(t.nle)); });
 if(pre.length)out.push({k:"pre",l:"'상' 등급인데 정밀평가(RULA·REBA·NLE) 없이 예비 판독만 있음",ids:pre.map(r=>r.id),tip:"그림으로 평가·안내 입력으로 정밀평가하세요"});
 const np=rows.filter(r=>{ try{ return noPlan(r); }catch(e){ return false; } }); if(np.length)out.push({k:"np",l:"'상'·'중' 위험인데 감소대책 없음",ids:np.map(r=>r.id),tip:"감소대책·담당·목표일을 넣으세요"});
 const ctl=rows.filter(r=>(r.J==="상"||r.J==="중")&&!String(r.m.ctrl||"").trim()); if(ctl.length)out.push({k:"ctrl",l:"'상'·'중' 위험의 '현재 안전조치' 빈칸",ids:ctl.map(r=>r.id),tip:"지금 하고 있는 조치를 적으세요 (없으면 '없음')"});
 return out; }
let PCK=null;
// 내보내기 카드 바로 아래에 펼쳐 보임 (다른 버튼을 가리지 않게 화면 위에 띄우지 않음)
function pckRender(){ const old=document.getElementById("pck"); if(old)old.remove(); if(!PCK)return; const host=document.querySelector('#view [data-act="docx"]'); const card=host&&host.closest(".card");
 const el=document.createElement("div"); el.id="pck"; el.className="card sl-wide"; if(card&&card.parentElement)card.parentElement.insertBefore(el,card.nextSibling); else document.getElementById("view").prepend(el); el.innerHTML=pckHtml(); el.scrollIntoView({block:"nearest"}); }
function pckInline(){ return PCK?`<div id="pck" class="card sl-wide">${pckHtml()}</div>`:""; }
function pckHtml(){ return `<div class="pck-h"><b>내보냈습니다 — 제출 전에 확인할 것 ${PCK.reduce((a,x)=>a+x.ids.length,0)}건</b><button data-pckx="1">닫기</button></div>${PCK.map(x=>`<div class="pck-i"><div><b>${esc(x.l)}</b> <span class="memo">${x.ids.length}건 · ${esc(x.tip)}</span></div><div class="pck-ids">${x.ids.slice(0,12).map(i=>`<button data-todo="${esc(i)}">${esc(i)}</button>`).join("")}${x.ids.length>12?`<span class="memo">외 ${x.ids.length-12}건</span>`:""}</div></div>`).join("")}<p class="memo">고친 뒤 다시 내보내면 됩니다. 이 안내는 보고서 내용에는 들어가지 않습니다.</p>`; }
document.addEventListener("click",e=>{ const b=e.target.closest('[data-act="xlsx"],[data-act="docx"],[data-act="hwpx"],[data-rpdf]'); if(b&&feat("precheck")){ setTimeout(()=>{ try{ const L=pckIssues(); PCK=L.length?L:null; pckRender(); }catch(err){ logErr("내보내기 점검",err); } },50); return; }
 if(e.target.closest("[data-pckx]")){ PCK=null; pckRender(); return; }
 if(PCK&&e.target.closest("#pck [data-todo]")){ setTimeout(()=>{ PCK=null; pckRender(); },10); } });
// 지정 폴더 자동 백업 — Chrome·Edge(PC)처럼 폴더 쓰기를 지원하는 브라우저에서만 보임
// 큰 반영 직후(가져오기·병합·변경분·엑셀·정기평가 등)와 마지막 자동 백업 7일 경과 시 저장, 최근 8개만 남김
const AB_OK=typeof window.showDirectoryPicker==="function";
let AB={dir:null,perm:null,last:null,name:"",due:false,busy:false,msg:""};
const ABK=()=>KEY+"|abdir", ABL=()=>"ablast|"+KEY;
// 안전장치: 저장해 둔 폴더 정보를 읽다가 브라우저가 멈춘 적이 있으면(다음 실행 때 표시가 남아 있음) 자동으로 읽지 않고 기능을 끔
const ABBOOT=()=>"abboot|"+KEY;
async function abInit(){ if(!AB_OK||!DB||!feat("autobk"))return; try{ AB.last=+localStorage.getItem(ABL())||null; }catch(e){}
 try{ if(localStorage.getItem(ABBOOT())){ localStorage.removeItem(ABBOOT()); featSet("autobk",false); AB.msg="이 브라우저에서 폴더 정보를 읽다 문제가 생겨 자동 백업을 껐습니다"; logErr("자동 백업","폴더 정보 읽기 중 중단 — 자동 백업을 끔"); return; } }catch(e){}
 try{ try{ localStorage.setItem(ABBOOT(),"1"); }catch(e){} const h=await idbK("get",ABK()); try{ localStorage.removeItem(ABBOOT()); }catch(e){} if(!h)return; AB.dir=h; AB.name=h.name||""; AB.perm=h.queryPermission?await h.queryPermission({mode:"readwrite"}):"granted";
  if(AB.perm==="granted"&&hasData(S)&&(!AB.last||Date.now()-AB.last>7*864e5))abWrite("7일 경과").catch(e=>logErr("자동 백업",e)); }catch(e){ logErr("자동 백업 준비",e); } }
async function abPick(){ try{ featSet("autobk",true); const h=await window.showDirectoryPicker({id:"msdra-backup",mode:"readwrite"}); await idbK("put",ABK(),h); AB.dir=h; AB.name=h.name; AB.perm="granted"; await abWrite("폴더 지정"); }
 catch(e){ if(e&&e.name==="AbortError")return; logErr("자동 백업 폴더",e); alert("폴더를 지정하지 못했습니다: "+(e.message||e)); } render(); }
async function abRegrant(){ try{ AB.perm=AB.dir&&AB.dir.requestPermission?await AB.dir.requestPermission({mode:"readwrite"}):"granted"; if(AB.perm==="granted")await abWrite("다시 허용"); }catch(e){ logErr("자동 백업 허용",e); } render(); }
async function abWrite(why){ if(!AB.dir||AB.busy||!hasData(S))return false; AB.busy=true;
 try{ if(AB.dir.queryPermission&&await AB.dir.queryPermission({mode:"readwrite"})!=="granted"){ AB.perm="prompt"; return false; }
  const d=new Date(), st=`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}_${String(d.getHours()).padStart(2,"0")}${String(d.getMinutes()).padStart(2,"0")}`;
  const nm=`자동백업_${(S.site.name||"사업장").replace(/[\\/:*?"<>|\s]/g,"").slice(0,20)}_${st}.json`;
  const fh=await AB.dir.getFileHandle(nm,{create:true}); const w=await fh.createWritable(); await w.write(JSON.stringify(S)); await w.close();
  const L=[]; for await(const [n,h] of AB.dir.entries()){ if(h.kind==="file"&&/^자동백업_.*\.json$/.test(n))L.push(n); } const abKey=n=>{ const m=/(\d{4}-\d{2}-\d{2}_\d{4})\.json$/.exec(n); return m?m[1]:""; }; L.sort((a,b)=>abKey(a).localeCompare(abKey(b))||a.localeCompare(b)); for(const n of L.slice(0,Math.max(0,L.length-8))){ try{ await AB.dir.removeEntry(n); }catch(e){} }
  AB.last=Date.now(); try{ localStorage.setItem(ABL(),String(AB.last)); }catch(e){} if(typeof bkMark==="function")bkMark(); AB.msg=`${st.replace("_"," ")} ${why}`; return true; }
 catch(e){ logErr("자동 백업",e); AB.msg="마지막 시도 실패 — 오류 기록 참고"; return false; } finally{ AB.busy=false; } }
// 큰 반영 직후 자동 백업: beforeBig가 불리면 표시 → 그 뒤 저장이 끝난 다음(2초 뒤) 한 번 씀
(function(){ const bb=window.beforeBig; if(typeof bb!=="function")return; window.beforeBig=function(l){ const r=bb.apply(this,arguments); if(AB.dir&&feat("autobk"))AB.due=true; return r; }; })();
setInterval(()=>{ if(AB.due&&!AB.busy&&feat("autobk")){ AB.due=false; abWrite("큰 반영 뒤").catch(e=>logErr("자동 백업",e)); } },2500);
function abCard(){ if(!AB_OK)return ""; if(!feat("autobk"))return AB.msg?`<div class="card"><h4>자동 백업 폴더 <span class="st-chip new">꺼짐</span></h4><p class="memo">${esc(AB.msg)}. 백업 파일을 직접 받아 두세요. 다시 쓰려면 아래에서 폴더를 지정하세요.</p><div class="row"><button class="btn" data-abpick="1">폴더 다시 지정</button></div></div>`:""; const fm=t=>{ const d=new Date(t); return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,"0")}:${String(d.getMinutes()).padStart(2,"0")}`; };
 return `<div class="card"><h4>자동 백업 폴더 ${AB.dir&&AB.perm==="granted"?'<span class="st-chip ok">켜짐</span>':AB.dir?'<span class="st-chip new">허용 필요</span>':""}</h4>
 ${!AB.dir?`<p>이 PC의 폴더(사내 공유 폴더 권장)를 지정하면 <b>큰 반영 직후와 7일마다</b> 백업 파일을 자동으로 저장합니다. 최근 8개만 남깁니다.</p><div class="row"><button class="btn p" data-abpick="1">폴더 지정</button></div>`
 :AB.perm!=="granted"?`<p>브라우저를 다시 열면 폴더 쓰기 허용을 한 번 더 눌러야 합니다.</p><div class="row"><button class="btn p" data-abre="1">'${esc(AB.name)}' 폴더 다시 허용</button></div>`
 :`<p>폴더: <b>${esc(AB.name)}</b> · 마지막 자동 백업 ${AB.last?fm(AB.last):"없음"}${AB.msg?` <span class="memo">(${esc(AB.msg)})</span>`:""}</p><div class="row"><button class="btn" data-abnow="1">지금 저장</button><button class="btn" data-abpick="1">폴더 바꾸기</button></div>`}</div>`; }
HOOK.data.push(["자동 백업 폴더",abCard]);
if(typeof SL_OFTEN!=="undefined"&&!SL_OFTEN.includes("자동 백업 폴더"))SL_OFTEN.push("자동 백업 폴더");
FEATS.precheck="내보내기 후 점검 안내"; FEATS.autobk="자동 백업 폴더 (Chrome·Edge PC)";
// 첫 화면 알림: 허용이 풀렸으면 한 줄
HOOK.home.unshift(["자동 백업 허용",()=>AB.dir&&AB.perm&&AB.perm!=="granted"&&feat("autobk")?`<div class="st-bar warn"><span>자동 백업 폴더 쓰기 허용이 필요합니다.</span><button class="btn" data-abre="1">다시 허용</button></div>`:""]);
document.addEventListener("click",e=>{ const q=s=>e.target.closest(s);
 if(q("[data-abpick]")){ abPick().catch(e=>logErr("백업 폴더 지정",e)); return; } if(q("[data-abre]")){ abRegrant().catch(e=>logErr("백업 폴더 권한",e)); return; } if(q("[data-abnow]")){ abWrite("직접 저장").then(()=>render()).catch(e=>logErr("자동 백업",e)); return; } },true);
{ const t=setInterval(()=>{ if(!window.__ready)return; clearInterval(t); abInit().then(()=>{ if(AB.dir)render(); }).catch(e=>logErr("자동 백업 준비",e)); },300); }
/*GUARD-END*/
