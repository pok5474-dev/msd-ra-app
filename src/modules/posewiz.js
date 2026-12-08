// ── 자세 분석 (시험) (POSE): 사진 한 장에서 관절 위치를 찾아 RULA·REBA 부위 점수 초안을 만듦
// 모델: MediaPipe Pose (Apache-2.0) — 앱과 같은 폴더의 msd_pose_pack.js 를 필요할 때만 읽음 (USB·오프라인 동작)
// 사진은 이 기기 안에서만 처리하고 저장·전송하지 않음. 자동값은 초안이며 평가자가 확인한 뒤 넣음
const PZ_L={nose:0,earL:7,earR:8,shL:11,shR:12,elL:13,elR:14,wrL:15,wrR:16,piL:17,piR:18,inL:19,inR:20,hipL:23,hipR:24,knL:25,knR:26,anL:27,anR:28};
const pzV={sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]],mul:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],len:a=>Math.hypot(a[0],a[1],a[2]),mid:(a,b)=>[(a[0]+b[0])/2,(a[1]+b[1])/2,(a[2]+b[2])/2]};
pzV.norm=a=>{ const l=pzV.len(a)||1; return pzV.mul(a,1/l); };
pzV.ang=(a,b)=>{ const c=pzV.dot(a,b)/((pzV.len(a)*pzV.len(b))||1); return Math.acos(Math.max(-1,Math.min(1,c)))*180/Math.PI; };
pzV.perp=(a,n)=>pzV.sub(a,pzV.mul(n,pzV.dot(a,n)));  // n 단위벡터에 수직인 성분
// W: 세계 좌표 관절 33개 [{x,y,z,visibility}] (미터, y 아래 방향), side: "L"|"R"
function pzAngles(W,side){
 const P=i=>[W[i].x,W[i].y,W[i].z], vis=(...ii)=>Math.min(...ii.map(i=>W[i].visibility==null?1:W[i].visibility));
 const s=side==="L"?"L":"R", o=s==="L"?"R":"L", L=PZ_L;
 const up=[0,-1,0];
 const shM=pzV.mid(P(L.shL),P(L.shR)), hipM=pzV.mid(P(L.hipL),P(L.hipR));
 const T=pzV.sub(shM,hipM), t=pzV.norm(T);
 // 앞쪽 방향: 어깨선과 위쪽에 수직, 코가 있는 쪽
 const lat=pzV.norm(pzV.perp(pzV.sub(P(L.shR),P(L.shL)),[0,1,0]));
 let f=pzV.norm([lat[2],0,-lat[0]]); const nose=pzV.sub(P(L.nose),shM); if(pzV.dot(pzV.perp(nose,[0,1,0]),f)<0)f=pzV.mul(f,-1);
 const sgn=(v,ref)=>pzV.dot(pzV.perp(v,ref),f)>=0?1:-1;
 const A={side:s};
 // 몸통: 수직 기준 굽힘(+)/폄(−), 옆굽힘, 비틀림
 A.trunk=pzV.ang(T,up)*(pzV.dot([T[0],0,T[2]],f)>=0?1:-1); A.trunkV=vis(L.shL,L.shR,L.hipL,L.hipR);
 A.trunkSide=Math.abs(Math.atan2(pzV.dot(T,lat),pzV.dot(T,up))*180/Math.PI);
 const hl=pzV.perp(pzV.sub(P(L.hipR),P(L.hipL)),[0,1,0]), sl=pzV.perp(pzV.sub(P(L.shR),P(L.shL)),[0,1,0]);
 A.twist=pzV.ang(hl,sl);
 // 목: 몸통 기준 굽힘(+)/폄(−)
 const earM=pzV.mid(P(L.earL),P(L.earR)), N=pzV.sub(earM,shM);
 A.neck=pzV.ang(N,T)*sgn(N,t); A.neckV=vis(L.earL,L.earR,L.shL,L.shR);
 A.neckSide=Math.abs(Math.atan2(pzV.dot(pzV.perp(N,t),lat),pzV.dot(N,t))*180/Math.PI);
 // 상완: 몸통 아래 방향 기준 굽힘(+)/폄(−), 벌림
 const sh=P(L["sh"+s]), el=P(L["el"+s]), wr=P(L["wr"+s]), hand=pzV.mid(P(L["in"+s]),P(L["pi"+s]));
 const U=pzV.sub(el,sh), D=pzV.mul(t,-1);
 A.ua=pzV.ang(U,D)*sgn(U,t); A.uaV=vis(L["sh"+s],L["el"+s]);
 A.uaAbd=Math.abs(Math.atan2(Math.abs(pzV.dot(U,lat)),Math.max(1e-6,pzV.dot(U,D)))*180/Math.PI);
 // 하완: 팔꿈치 굽힘 (0 = 곧게 폄)
 const F=pzV.sub(wr,el); A.la=pzV.ang(U,F); A.laV=vis(L["el"+s],L["wr"+s]);
 // 손목: 하완 연장선 기준 꺾임 (모델의 손 점이 거칠어 늘 '확인 필요')
 const H=pzV.sub(hand,wr); A.wr=pzV.ang(F,H); A.wrV=Math.min(vis(L["wr"+s],L["in"+s],L["pi"+s]),0.5);
 // 다리: 무릎 굽힘(양쪽 중 큰 값), 발목 높이 차, 앉음 추정
 const knee=k=>{ const h=P(L["hip"+k]),n=P(L["kn"+k]),a=P(L["an"+k]); return pzV.ang(pzV.sub(n,h),pzV.sub(a,n)); };
 A.knee=Math.max(knee("L"),knee("R")); A.legV=vis(L.hipL,L.hipR,L.knL,L.knR,L.anL,L.anR);
 A.ankleDiff=Math.abs(W[L.anL].y-W[L.anR].y);
 const thigh=k=>pzV.ang(pzV.sub(P(L["kn"+k]),P(L["hip"+k])),[0,1,0]);
 A.sit=thigh("L")>55&&thigh("R")>55&&Math.abs(A.trunk)<45&&A.knee>60;
 // 누운·엎드린 자세: 몸통과 허벅지가 모두 수평에 가까움 → RULA·REBA 몸통·다리 기준이 맞지 않음
 A.lying=Math.abs(A.trunk)>60&&Math.min(thigh("L"),thigh("R"))>55&&Math.min(thigh("L"),thigh("R"))<125;
 return A;
}
// 각도 → 부위 점수. keep: 사람이 정할 항목의 기존 값. 반환 {sc, note:{항목:"확인 필요"|"안 보임"|"기본값"}}
function pzScores(A,tool,keep){
 keep=keep||{}; const sc={}, note={}, ok=v=>v>=0.5;
 const uaBase=a=>a<-20?2:a<=20?1:a<=45?2:a<=90?3:4;
 const nk=A.neck, tr=A.trunk, upright=Math.abs(tr)<5;
 const LY="확인 필요 (누운·엎드린 자세로 보임 — 직접 평가)";
 if(tool==="rula"){
  sc.ua=Math.min(6,uaBase(A.ua)+(A.uaAbd>30?1:0)); if(!ok(A.uaV))note.ua="안 보임"; else if(A.uaAbd>30)note.ua="확인 필요 (벌림 +1)";
  sc.la=A.la>=60&&A.la<=100?1:2; if(!ok(A.laV))note.la="안 보임";
  sc.wr=A.wr<5?1:A.wr<=15?2:3; note.wr="확인 필요 (손목은 정확도 낮음)";
  sc.wt=keep.wt||1; note.wt=keep.wt?"기존 값":"기본값 — 직접 확인";
  sc.neck=Math.min(6,(nk<0?4:nk<=10?1:nk<=20?2:3)+(A.neckSide>15?1:0)); if(!ok(A.neckV))note.neck="안 보임"; else if(nk<0)note.neck="확인 필요 (목 폄)";
  // RULA 원표는 몸통 폄(뒤로 젖힘)을 따로 두지 않음 → 2로 두고 평가자 확인
  sc.trunk=Math.min(6,(upright?1:tr<0?2:tr<=20?2:tr<=60?3:4)+(A.trunkSide>10?1:0)+(A.twist>20?1:0)); if(!ok(A.trunkV))note.trunk="안 보임"; else if(tr<-5)note.trunk="확인 필요 (몸통 폄 — RULA 표에 없는 자세)"; else if(A.twist>20||A.trunkSide>10)note.trunk="확인 필요 (비틀림·옆굽힘)";
  sc.legs=!A.sit&&A.ankleDiff>0.12?2:1; if(!ok(A.legV))note.legs="안 보임";
  if(A.lying){ note.trunk=LY; note.legs=LY; }
  ["mA","fA","mB","fB"].forEach(k=>{ sc[k]=keep[k]!=null&&keep[k]!==""?keep[k]:0; note[k]=keep[k]!=null&&keep[k]!==""?"기존 값":"기본값 — 직접 확인"; });
 } else {
  sc.trunk=Math.min(5,(upright?1:Math.abs(tr)<=20?2:tr<=60?3:tr>60?4:3)+((A.trunkSide>10||A.twist>20)?1:0)); if(!ok(A.trunkV))note.trunk="안 보임"; else if(A.twist>20||A.trunkSide>10)note.trunk="확인 필요 (비틀림·옆굽힘)";
  sc.neck=Math.min(3,(nk<0||nk>20?2:1)+(A.neckSide>15?1:0)); if(!ok(A.neckV))note.neck="안 보임";
  sc.legs=Math.min(4,(!A.sit&&A.ankleDiff>0.12?2:1)+(A.sit?0:A.knee>60?2:A.knee>=30?1:0)); if(!ok(A.legV))note.legs="안 보임"; else if(A.sit)note.legs="확인 필요 (앉은 자세로 봄)";
  if(A.lying){ note.trunk=LY; note.legs=LY; }
  sc.ua=Math.min(6,uaBase(A.ua)+(A.uaAbd>30?1:0)); if(!ok(A.uaV))note.ua="안 보임"; else if(A.uaAbd>30)note.ua="확인 필요 (벌림 +1)";
  sc.la=A.la>=60&&A.la<=100?1:2; if(!ok(A.laV))note.la="안 보임";
  sc.wr=A.wr<=15?1:2; note.wr="확인 필요 (손목은 정확도 낮음)";
  ["load","coup","act"].forEach(k=>{ sc[k]=keep[k]!=null&&keep[k]!==""?keep[k]:0; note[k]=keep[k]!=null&&keep[k]!==""?"기존 값":"기본값 — 직접 확인"; });
 }
 return {sc,note};
}
/*POSECORE-END*/
// ── 화면: RULA·REBA 탭 아래 카드 → 사진 → 확인 창 → 넣기
const PZ_PACK="msd_pose_pack.js";
let PZ=null, PZM=null;  // PZ: 열린 확인 창 상태, PZM: 불러온 모델
if(typeof FEATS!=="undefined")FEATS.pose="자세 분석 (시험) — 사진으로 RULA·REBA 초안";
function pzB64Url(b64,type){ const s=atob(b64), u=new Uint8Array(s.length); for(let i=0;i<s.length;i++)u[i]=s.charCodeAt(i); return URL.createObjectURL(new Blob([u],{type})); }
function pzScript(src){ return new Promise((ok,no)=>{ const s=document.createElement("script"); s.src=src; s.onload=ok; s.onerror=()=>no(new Error("load "+src)); document.head.appendChild(s); }); }
async function pzModel(){
 if(PZM)return PZM;
 if(!window.MSD_POSE_PACK){ try{ await pzScript(PZ_PACK); }catch(e){ throw new Error("PACK"); } }
 const F=window.MSD_POSE_PACK.files, U={};
 Object.keys(F).forEach(f=>{ U[f]=pzB64Url(F[f],f.endsWith(".js")?"text/javascript":f.endsWith(".wasm")?"application/wasm":"application/octet-stream"); });
 if(!window.Pose)await pzScript(U["pose.js"]);
 const pose=new window.Pose({locateFile:f=>U[f]||f});
 pose.setOptions({modelComplexity:1,smoothLandmarks:false,enableSegmentation:false,minDetectionConfidence:0.5,minTrackingConfidence:0.5});
 let cb=null; pose.onResults(r=>{ if(cb){ const c=cb; cb=null; c(r); } });
 await pose.initialize();
 // 이 버전엔 정지 사진 옵션이 없어 동영상처럼 앞 사진의 위치를 이어 씀 → 사진마다 reset 해서 매번 새로 찾게 함
 PZM={send:cv=>new Promise((ok,no)=>{ try{ pose.reset(); }catch(e){} cb=ok; pose.send({image:cv}).catch(no); })}; return PZM;
}
async function pzImage(file){ // 방향 보정 후 긴 변 1280px 캔버스로
 let bmp; try{ bmp=await createImageBitmap(file,{imageOrientation:"from-image"}); }catch(e){ bmp=await new Promise((ok,no)=>{ const im=new Image(); im.onload=()=>ok(im); im.onerror=no; im.src=URL.createObjectURL(file); }); }
 const w0=bmp.width, h0=bmp.height, k=Math.min(1,1280/Math.max(w0,h0)); const cv=document.createElement("canvas"); cv.width=Math.round(w0*k); cv.height=Math.round(h0*k);
 cv.getContext("2d").drawImage(bmp,0,0,cv.width,cv.height); return cv; }
const PZ_LINES=[[11,12],[11,13],[13,15],[12,14],[14,16],[11,23],[12,24],[23,24],[23,25],[25,27],[24,26],[26,28],[15,19],[16,20]];
function pzDraw(cv,lm,A){ const c=document.createElement("canvas"); c.width=cv.width; c.height=cv.height; const g=c.getContext("2d"); g.drawImage(cv,0,0);
 const X=i=>lm[i].x*c.width, Y=i=>lm[i].y*c.height, s=A.side, me=s==="L"?[11,13,15,19,23,25,27]:[12,14,16,20,24,26,28];
 const lw=Math.max(2,c.width/260); g.lineCap="round";
 PZ_LINES.forEach(([a,b])=>{ const mine=me.includes(a)&&me.includes(b); g.strokeStyle=lm[a].visibility<0.5||lm[b].visibility<0.5?"rgba(255,255,255,.45)":mine?"#FFC000":"#00B0F0"; g.lineWidth=mine?lw*1.6:lw; g.beginPath(); g.moveTo(X(a),Y(a)); g.lineTo(X(b),Y(b)); g.stroke(); });
 const em={x:(lm[7].x+lm[8].x)/2,y:(lm[7].y+lm[8].y)/2}, sm={x:(lm[11].x+lm[12].x)/2,y:(lm[11].y+lm[12].y)/2};
 g.strokeStyle="#00B0F0"; g.lineWidth=lw; g.beginPath(); g.moveTo(em.x*c.width,em.y*c.height); g.lineTo(sm.x*c.width,sm.y*c.height); g.stroke();
 const fs=Math.max(13,c.width/48); g.font=`bold ${fs}px sans-serif`; g.textBaseline="middle";
 const tag=(x,y,t)=>{ const w=g.measureText(t).width+8; g.fillStyle="rgba(0,0,0,.65)"; g.fillRect(x+6,y-fs*0.65,w,fs*1.3); g.fillStyle="#fff"; g.fillText(t,x+10,y); };
 const r=Math.round, sh=s==="L"?11:12, el=s==="L"?13:14, wr=s==="L"?15:16;
 tag(sm.x*c.width,sm.y*c.height+fs*1.6,`몸통 ${r(A.trunk)}°`); tag(em.x*c.width,em.y*c.height,`목 ${r(A.neck)}°`);
 tag(X(sh),Y(sh),`상완 ${r(A.ua)}°`); tag(X(el),Y(el),`팔꿈치 ${r(A.la)}°`); tag(X(wr),Y(wr),`손목 ${r(A.wr)}°`);
 const kn=lm[25].visibility>lm[26].visibility?25:26; tag(X(kn),Y(kn),`무릎 ${r(A.knee)}°`);
 return c.toDataURL("image/jpeg",0.85); }
function pzKeep(t,tool){ return (t&&t[tool])||{}; }
function pzCompute(){ const t=S.tasks[PZ.ti]; PZ.A=pzAngles(PZ.W,PZ.side);
 PZ.res={rula:pzScores(PZ.A,"rula",pzKeep(t,"rula")),reba:pzScores(PZ.A,"reba",pzKeep(t,"reba"))};
 PZ.sc={rula:Object.assign({},PZ.res.rula.sc),reba:Object.assign({},PZ.res.reba.sc)};
 PZ.img=pzDraw(PZ.cv,PZ.lm,PZ.A); }
const PZ_ITEMS={rula:[["ua","상완",1,6],["la","하완",1,3],["wr","손목",1,4],["wt","손목 비틀림",1,2],["neck","목",1,6],["trunk","몸통",1,6],["legs","다리",1,2],["mA","근육 사용 A",0,1],["fA","힘·하중 A",0,3],["mB","근육 사용 B",0,1],["fB","힘·하중 B",0,3]],
 reba:[["trunk","몸통",1,5],["neck","목",1,3],["legs","다리",1,4],["ua","상완",1,6],["la","하완",1,2],["wr","손목",1,3],["load","하중·힘",0,3],["coup","손잡이",0,3],["act","활동",0,3]]};
function pzTable(tool){ const it=PZ_ITEMS[tool], sc=PZ.sc[tool], note=PZ.res[tool].note, r=tool==="rula"?rula(sc):reba(sc);
 const fin=r?(tool==="rula"?`최종 ${r.fin} · 조치수준 ${r.lv} (${r.txt})`:`REBA ${r.fin} · 위험 ${r.lv}`):"점수 계산 불가";
 return `<div class="pz-tb"><h4>${tool==="rula"?"RULA":"REBA"} <span class="pz-fin">${esc(fin)}</span></h4><table>${it.map(([k,n,a,z])=>{ const nt=note[k]||"자동"; const cls=/안 보임/.test(nt)?"pz-no":/기본값/.test(nt)?"pz-df":/확인/.test(nt)?"pz-ck":"pz-ok";
  return `<tr><td>${n}</td><td><select data-pzset="${tool}.${k}">${Array.from({length:z-a+1},(_,i)=>a+i).map(v=>`<option ${+sc[k]===v?"selected":""}>${v}</option>`).join("")}</select></td><td class="${cls}">${esc(nt)}</td></tr>`; }).join("")}</table>
  <button class="btn p" data-pzapply="${tool}">${tool==="rula"?"RULA":"REBA"}에 넣기</button></div>`; }
function pzRender(){ let el=document.getElementById("pz"); if(!PZ){ if(el)el.remove(); return; }
 if(!el){ el=document.createElement("div"); el.id="pz"; document.body.appendChild(el); }
 const t=S.tasks[PZ.ti], A=PZ.A, r=Math.round;
 const vbar=PZ.mode==="video"&&PZ.sel!=null&&PZ.F?(()=>{ const sg=PZ.segs[PZ.sel], k=sg.idx.indexOf(PZ.fi); return `<div class="row pz-vbar"><button class="btn" data-pzback="1">← 구간 목록</button><b>장면 ${pzMMSS(PZ.F[PZ.fi].t)}</b><span class="memo">(구간 ${pzMMSS(sg.s)}–${pzMMSS(sg.e)}, ${k+1}/${sg.idx.length})</span><button class="btn" data-pzstep="-1" ${k<=0?"disabled":""}>◀ 앞 장면</button><button class="btn" data-pzstep="1" ${k>=sg.idx.length-1?"disabled":""}>뒤 장면 ▶</button></div>`; })():"";
 const prog=`<div class="pz-msg">${esc(PZ.msg||"분석 중…")}${PZ.mode==="video"&&PZ.prog!=null&&!PZ.F?`<div class="pz-prog"><i style="width:${Math.round((PZ.prog||0)*100)}%"></i></div><button class="btn" data-pzstop="1">여기까지만 분석</button>`:""}</div>`;
 const body=PZ.err?`<div class="pz-msg pz-err">${PZ.err}</div>`:PZ.mode==="video"&&PZ.sel==null?(PZ.F&&!PZ.msg?pzVideoList():prog):!PZ.A?prog:vbar+
  `<div class="pz-grid"><div class="pz-pic"><img src="${PZ.img}" alt="분석 결과"><p class="memo">노란 선이 평가하는 쪽입니다. 흰 점선 쪽은 가려져 추정한 부분입니다.</p></div>
   <div class="pz-side"><div class="row"><b>평가하는 쪽</b> <button class="btn ${PZ.side==="L"?"p":""}" data-pzside="L">왼쪽</button><button class="btn ${PZ.side==="R"?"p":""}" data-pzside="R">오른쪽</button>${PZ.auto?`<span class="memo">(${PZ.auto==="L"?"왼쪽":"오른쪽"}이 더 잘 보여 자동 선택)</span>`:""}</div>
   <p class="pz-ang">몸통 ${r(A.trunk)}°${A.trunkSide>10?` · 옆굽힘 ${r(A.trunkSide)}°`:""}${A.twist>20?` · 비틀림 ${r(A.twist)}°`:""} / 목 ${r(A.neck)}° / 상완 ${r(A.ua)}°${A.uaAbd>30?` (벌림 ${r(A.uaAbd)}°)`:""} / 팔꿈치 ${r(A.la)}° / 손목 ${r(A.wr)}° / 무릎 ${r(A.knee)}°${A.sit?" · 앉은 자세로 봄":""}</p>
   ${A.lying?`<p class="pz-warn pz-ly"><b>누운·엎드린 자세로 보입니다.</b> RULA·REBA의 몸통·다리 기준은 선 자세 기준이라 자동값을 그대로 쓰면 안 됩니다. 몸통·다리는 직접 고르세요.</p>`:""}
   <p class="pz-warn">자동값은 <b>초안</b>입니다. 사진은 저장하지 않습니다. 색 칸은 사람이 정해야 하는 항목이니 넣기 전에 직접 고르세요.</p>
   ${pzTable("rula")}${pzTable("reba")}</div></div>`;
 el.innerHTML=`<div class="pz-box"><div class="pz-top"><div class="pz-tt">${PZ.mode==="video"?"동영상":"사진"}으로 자동 평가 (시험) — ${esc(t?t.id+" "+(t.name||""):"")}</div><button class="pz-x" data-pzx="1" aria-label="닫기">×</button></div><div class="pz-body">${body}</div></div>`; }
async function pzStart(ti,file){
 PZ={ti,msg:"자세 분석 묶음을 불러오는 중… (처음 한 번은 몇 초 걸립니다)"}; pzRender();
 try{ const cv=await pzImage(file); PZ.cv=cv; const m=await pzModel(); if(!PZ)return; PZ.msg="관절을 찾는 중…"; pzRender();
  const res=await m.send(cv); if(!PZ)return;
  if(!res||!res.poseLandmarks||!res.poseWorldLandmarks){ PZ.err="사진에서 사람을 찾지 못했습니다.<br>· 작업자 한 명의 몸 전체(머리~발)가 보이게<br>· 가능하면 옆에서, 휴대폰을 수평으로 들고<br>· 손만 크게 찍힌 사진은 분석할 수 없습니다"; pzRender(); return; }
  PZ.lm=res.poseLandmarks; PZ.W=res.poseWorldLandmarks;
  const sv=s=>[11,13,15,23,25,27].map(i=>i+(s==="R"?1:0)).reduce((a,i)=>a+(PZ.lm[i].visibility||0),0);
  PZ.side=PZ.auto=sv("L")>=sv("R")?"L":"R"; pzCompute(); pzRender();
 }catch(e){ if(!PZ)return; if(e&&e.message==="PACK"){ PZ.err=`자세 분석 묶음 파일(<b>${PZ_PACK}</b>)을 찾지 못했습니다.<br>USB나 PC에서 파일로 여는 경우, 이 파일을 앱 파일과 <b>같은 폴더</b>에 두세요. 웹 주소로 쓰는 경우는 인터넷 연결을 확인하세요.`; }
  else{ logErr("자세 분석",e); PZ.err="분석하지 못했습니다. 다른 사진으로 해 보세요. (오류 기록에 남겼습니다)"; } pzRender(); } }
function pzApply(tool){ const t=S.tasks[PZ.ti]; if(!t)return; const r=tool==="rula"?rula(PZ.sc[tool]):reba(PZ.sc[tool]);
 if(!r){ alert("점수를 계산할 수 없습니다. 칸을 확인해 주세요."); return; }
 if(t[tool]&&t[tool].via&&!confirm(`${t.id}에 이미 ${tool.toUpperCase()} 평가가 있습니다. 자동 평가 값으로 바꿀까요? (바꾸기 전 상태는 복원 지점에 남습니다)`))return;
 if(typeof beforeBig==="function")beforeBig(`사진 자동 평가 전 (${t.id} ${tool.toUpperCase()})`);
 const A=PZ.A, r1=x=>Math.round(x);
 const vsc=PZ.mode==="video"&&PZ.F?`영상 ${pzMMSS(PZ.F[PZ.fi].t)} 장면 (자동)`:null;
 t[tool]=Object.assign({},t[tool]||{},PZ.sc[tool],{scene:vsc||(t[tool]&&t[tool].scene)||"사진 자동 평가",side:PZ.side==="L"?"왼쪽":"오른쪽",date:today(),via:PZ.mode==="video"?"영상 자동(시험)":"사진 자동(시험)",pz:{trunk:r1(A.trunk),neck:r1(A.neck),ua:r1(A.ua),abd:r1(A.uaAbd),la:r1(A.la),wr:r1(A.wr),knee:r1(A.knee)}});
 save(); render(); PZ.done=(PZ.done||[]).concat(tool); if(PZ.mode==="video"&&PZ.sel!=null){ PZ.applied=PZ.applied||{}; PZ.applied[PZ.sel]=[PZ.applied[PZ.sel],tool.toUpperCase()].filter(Boolean).join("·"); } const b=document.querySelector(`[data-pzapply="${tool}"]`); if(b){ b.textContent=`${tool.toUpperCase()}에 넣음 ✓`; b.disabled=true; } }
function pzCard(){ if(!feat("pose"))return ""; const L=vTasks(); if(!L.length)return "";
 return `<div class="card pz-card noprint"><h4>사진으로 자동 평가 <span class="pz-beta">시험</span></h4><p class="memo">작업 사진이나 동영상으로 RULA·REBA 부위 점수 초안을 만듭니다. 사진·영상은 이 기기 안에서만 처리하고 저장하지 않습니다. 작업자 한 명의 몸 전체가 보이게, 가능하면 옆에서 찍은 사진이 정확합니다. 힘·하중·손잡이·근육 사용은 사진으로 알 수 없어 직접 고릅니다.</p>
 <div class="row"><select id="pzTask">${L.map(t=>`<option value="${S.tasks.indexOf(t)}">${esc(t.id)} ${esc(t.name||"")}</option>`).join("")}</select><label class="btn p">사진 고르기<input type="file" accept="image/*" data-pzfile="1" hidden></label><label class="btn p">동영상 고르기<input type="file" accept="video/*" data-pzvideo="1" hidden></label></div><p class="memo">동영상을 넣으면 부담이 의심되는 자세 구간만 추려 구간마다 RULA·REBA를 냅니다. 1~3분 안팎 영상을 권합니다 (긴 영상은 분석이 오래 걸리고 장면 간격이 넓어집니다).</p></div>`; }

// ── 동영상: 일정 간격으로 장면을 뽑아 분석 → 근골격계 부담이 의심되는 자세 구간을 추림 → 구간 대표 장면으로 평가
const PZ_VMAX=240;  // 한 영상에서 분석할 장면 수 상한 (긴 영상은 간격을 넓힘)
const pzMMSS=t=>{ t=Math.max(0,Math.round(t)); return Math.floor(t/60)+":"+String(t%60).padStart(2,"0"); };
// 부담 의심 자세 (고용노동부 고시 근골격계부담작업 자세 유형 기준: 허리·목 굽힘·젖힘·비틀림, 팔꿈치가 어깨 위·팔 벌림, 쪼그림·무릎 굽힘)
function pzFlags(A){ const f=[], r=Math.round;
 if(A.lying&&A.trunkV>=0.5)f.push("누운·엎드린 자세");
 else if(A.trunkV>=0.5){ if(A.trunk>=30)f.push(`허리 굽힘 ${r(A.trunk)}°`); else if(A.trunk<=-20)f.push(`허리 젖힘 ${r(-A.trunk)}°`); if(A.twist>30||A.trunkSide>20)f.push("허리 비틀림·옆굽힘"); }
 if(A.neckV>=0.5){ if(A.neck>=30)f.push(`목 굽힘 ${r(A.neck)}°`); else if(A.neck<=-15)f.push(`목 젖힘 ${r(-A.neck)}°`); }
 if(A.uaV>=0.5){ if(A.ua>=90)f.push(`팔 들림 ${r(A.ua)}°`); else if(A.uaAbd>=45)f.push(`팔 벌림 ${r(A.uaAbd)}°`); }
 if(A.legV>=0.5&&!A.sit&&!A.lying&&A.knee>=60)f.push(`쪼그림·무릎 굽힘 ${r(A.knee)}°`);
 return f; }
function pzEvalFrame(res,keepR,keepB){ const lm=res&&res.poseLandmarks, W=res&&res.poseWorldLandmarks; if(!lm||!W)return null;
 if(Math.min(...[11,12,23,24].map(i=>lm[i].visibility||0))<0.5)return null;  // 몸통이 안 보이면 장면 제외
 const C=["L","R"].map(s=>{ const A=pzAngles(W,s), r1=rula(pzScores(A,"rula",keepR).sc), r2=reba(pzScores(A,"reba",keepB).sc);
  return {side:s,A,rf:r1?r1.fin:null,bf:r2?r2.fin:null,k:(r1?r1.fin:0)/7+(r2?r2.fin:0)/15}; });
 const vis=C.filter(c=>c.A.uaV>=0.5), pool=vis.length?vis:C; const best=pool.reduce((a,b)=>b.k>a.k?b:a);  // 보이는 쪽 중 더 나쁜 쪽
 return Object.assign(best,{flags:pzFlags(best.A),lm,W}); }
const pzSus=f=>!!(f.ev&&(f.ev.flags.length||(f.ev.rf||0)>=5||(f.ev.bf||0)>=8));
// 자세 종류(각도 뺀 이름)가 이어지는 동안만 한 구간 — 앉았다가 숙이는 식으로 종류가 바뀌면 나눔
const pzKinds=f=>new Set(f.ev.flags.map(x=>x.replace(/ \d+°$/,"")));
function pzSameKind(a,b){ const A=pzKinds(a), B=pzKinds(b); if(!A.size&&!B.size)return true; for(const k of A)if(B.has(k))return true; return false; }
function pzSegments(F,step){ const segs=[]; let cur=null, gap=0, last=null;
 F.forEach((f,i)=>{ if(pzSus(f)){ if(cur&&gap<=1&&pzSameKind(last,f))cur.idx.push(i); else{ cur={idx:[i]}; segs.push(cur); } gap=0; last=f; } else if(cur){ gap++; if(gap>1)cur=null; } });
 const out=segs.map(sg=>{ const pk=sg.idx.reduce((a,i)=>F[i].ev.k>F[a].ev.k?i:a,sg.idx[0]), ev=F[pk].ev, kinds={};
  sg.idx.forEach(i=>F[i].ev.flags.forEach(x=>{ const k=x.replace(/ \d+°$/,""); kinds[k]=(kinds[k]||0)+1; }));
  return {s:Math.max(0,F[sg.idx[0]].t-step/2),e:F[sg.idx[sg.idx.length-1]].t+step/2,idx:sg.idx,peak:pk,rf:ev.rf,bf:ev.bf,k:ev.k,flags:ev.flags,kinds:Object.keys(kinds).sort((a,b)=>kinds[b]-kinds[a])}; })
  .filter(sg=>sg.idx.length>=2||(sg.rf||0)>=7||(sg.bf||0)>=11);  // 순간 한 장면은 아주 높을 때만
 return out.sort((a,b)=>b.k-a.k).slice(0,8); }
function pzSeek(v,t,max){ return new Promise(ok=>{ let fin=false; const done=()=>{ if(fin)return; fin=true; v.removeEventListener("seeked",done);
  const w0=v.videoWidth,h0=v.videoHeight,k=Math.min(1,max/Math.max(w0,h0)), cv=document.createElement("canvas"); cv.width=Math.round(w0*k); cv.height=Math.round(h0*k); cv.getContext("2d").drawImage(v,0,0,cv.width,cv.height); ok(cv); };
  v.addEventListener("seeked",done); v.currentTime=t; setTimeout(done,4000); }); }
async function pzVideo(ti,file){
 const url=URL.createObjectURL(file); PZ={ti,mode:"video",vurl:url,msg:"영상을 여는 중…",prog:0}; pzRender();
 const v=document.createElement("video"); v.muted=true; v.playsInline=true; v.preload="auto"; v.src=url; PZ.video=v;
 try{
  await new Promise((ok,no)=>{ v.onloadeddata=ok; v.onerror=()=>no(new Error("VIDEO")); setTimeout(()=>no(new Error("VIDEO")),20000); });
  const dur=v.duration; if(!Number.isFinite(dur)||dur<=0||!v.videoWidth)throw new Error("VIDEO");
  const step=Math.max(0.5,dur/PZ_VMAX), times=[]; for(let t=step/2;t<dur;t+=step)times.push(Math.round(t*100)/100);
  Object.assign(PZ,{dur,step,msg:"자세 분석 묶음을 불러오는 중…"}); pzRender();
  const m=await pzModel(); const t=S.tasks[ti], keepR=pzKeep(t,"rula"), keepB=pzKeep(t,"reba"), F=[];
  for(let i=0;i<times.length;i++){ if(!PZ||PZ.abort)break; PZ.prog=i/times.length; PZ.msg=`영상 분석 중… ${i+1} / ${times.length} 장면 (${pzMMSS(times[i])} / ${pzMMSS(dur)})`; if(i%2===0)pzRender();
   const cv=await pzSeek(v,times[i],960); const res=await m.send(cv); F.push({t:times[i],ev:pzEvalFrame(res,keepR,keepB)}); }
  if(!PZ)return;
  PZ.F=F; PZ.partial=!!PZ.abort; PZ.segs=pzSegments(F,step); PZ.msg="대표 장면 정리 중…"; pzRender();
  for(const sg of PZ.segs){ const f=F[sg.peak]; const cv=await pzSeek(v,f.t,640); sg.thumb=pzDraw(cv,f.ev.lm,f.ev.A); }
  PZ.msg=null; pzRender();
 }catch(e){ if(!PZ)return; if(e&&e.message==="PACK")PZ.err=`자세 분석 묶음 파일(<b>${PZ_PACK}</b>)을 찾지 못했습니다.<br>USB나 PC에서 파일로 여는 경우, 이 파일을 앱 파일과 <b>같은 폴더</b>에 두세요.`;
  else if(e&&e.message==="VIDEO")PZ.err="이 영상을 열 수 없습니다.<br>· 아이폰 기본 영상(HEVC)은 PC 크롬에서 안 열릴 수 있습니다 — 휴대폰에서 열거나, 카메라 설정에서 '높은 호환성'으로 찍으세요<br>· mp4 형식이 가장 잘 열립니다";
  else{ logErr("영상 분석",e); PZ.err="영상을 분석하지 못했습니다. (오류 기록에 남겼습니다)"; } pzRender(); } }
function pzVStats(){ const F=PZ.F||[], vis=F.filter(f=>f.ev), n=vis.length||1, pct=x=>Math.round(x*100/n);
 return {all:F.length,vis:vis.length,sus:pct(vis.filter(pzSus).length),r3:pct(vis.filter(f=>(f.ev.rf||0)>=5).length),b8:pct(vis.filter(f=>(f.ev.bf||0)>=8).length)}; }
function pzVideoList(){ const st=pzVStats(), segs=PZ.segs||[];
 return `<div class="pz-vsum"><b>영상 ${pzMMSS(PZ.dur)}</b> · 장면 ${st.all}개 분석 (${PZ.step<1?PZ.step+"초":Math.round(PZ.step*10)/10+"초"}마다) · 사람이 보인 장면 ${st.vis}개${PZ.partial?" · <b>중간에 멈춤 — 앞부분만 분석</b>":""}<br>
  사람이 보인 시간 중 의심 자세 <b>${st.sus}%</b> · RULA 조치수준 3 이상 <b>${st.r3}%</b> · REBA 높음(8점) 이상 <b>${st.b8}%</b></div>
  <p class="pz-warn">아래는 근골격계 부담이 의심되는 구간을 <b>위험이 높은 순</b>으로 추린 것입니다. 구간을 누르면 대표 장면으로 RULA·REBA 초안이 나오고, 확인 후 넣을 수 있습니다. 점수는 자세만 본 값이며 힘·하중·반복은 직접 정합니다.</p>
  ${segs.length?`<div class="pz-segs">${segs.map((sg,i)=>`<button class="pz-seg ${PZ.applied&&PZ.applied[i]?"pz-done":""}" data-pzseg="${i}"><img src="${sg.thumb||""}" alt=""><span class="pz-st"><b>${pzMMSS(sg.s)}–${pzMMSS(sg.e)}</b> (${Math.max(1,Math.round(sg.e-sg.s))}초)${PZ.applied&&PZ.applied[i]?` · ${PZ.applied[i]} 넣음 ✓`:""}</span><span class="pz-sf">${esc(sg.flags.length?sg.flags.join(", "):"점수가 높은 자세")}</span><span class="pz-ss"><i class="pz-r">RULA ${sg.rf==null?"-":sg.rf}</i><i class="pz-b">REBA ${sg.bf==null?"-":sg.bf}</i></span></button>`).join("")}</div>`
  :`<div class="pz-msg">의심 자세 구간을 찾지 못했습니다.<br><span class="memo">사람이 잘 보이지 않았거나(${st.vis}/${st.all} 장면) 부담 자세가 짧게 스쳐 지나갔을 수 있습니다. 몸 전체가 보이게 옆에서 찍은 영상이 정확합니다.</span></div>`}`; }
async function pzOpenSeg(i,fi){ const sg=PZ.segs[i]; const f=PZ.F[fi==null?sg.peak:fi]; PZ.sel=i; PZ.fi=fi==null?sg.peak:fi; PZ.A=null; PZ.msg="장면 불러오는 중…"; pzRender();
 const cv=await pzSeek(PZ.video,f.t,1280); if(!PZ)return; Object.assign(PZ,{cv,lm:f.ev.lm,W:f.ev.W,side:f.ev.side,auto:f.ev.side,msg:null}); pzCompute(); pzRender(); }
(HOOK["tab:rula"]=HOOK["tab:rula"]||[]).push(["사진 자동 평가",pzCard,"pose"]);
(HOOK["tab:reba"]=HOOK["tab:reba"]||[]).push(["사진 자동 평가",pzCard,"pose"]);
document.addEventListener("change",e=>{ const vf=e.target.closest("[data-pzvideo]"); if(vf&&vf.files&&vf.files[0]){ const sel=document.getElementById("pzTask"); pzVideo(+(sel?sel.value:0),vf.files[0]); vf.value=""; return; }
 const f=e.target.closest("[data-pzfile]"); if(f&&f.files&&f.files[0]){ const sel=document.getElementById("pzTask"); pzStart(+(sel?sel.value:0),f.files[0]); f.value=""; return; }
 const s=e.target.closest("[data-pzset]"); if(s&&PZ&&PZ.sc){ const [tool,k]=s.dataset.pzset.split("."); PZ.sc[tool][k]=+s.value; const sc=document.querySelector("#pz .pz-side")?.scrollTop; pzRender(); const n=document.querySelector("#pz .pz-side"); if(n&&sc!=null)n.scrollTop=sc; } });
document.addEventListener("click",e=>{ if(!PZ)return; const q=s=>e.target.closest(s); let x;
 if(q("[data-pzx]")){ if(PZ.mode==="video"&&!PZ.F&&!PZ.err&&!confirm("영상 분석을 멈추고 닫을까요?"))return; if(PZ.vurl)URL.revokeObjectURL(PZ.vurl); PZ=null; pzRender(); return; }
 if(q("[data-pzstop]")){ PZ.abort=true; PZ.msg="멈추는 중…"; pzRender(); return; }
 if((x=q("[data-pzseg]"))){ pzOpenSeg(+x.dataset.pzseg).catch(err=>logErr("영상 장면",err)); return; }
 if(q("[data-pzback]")){ PZ.sel=null; PZ.A=null; pzRender(); return; }
 if((x=q("[data-pzstep]"))){ const sg=PZ.segs[PZ.sel], k=sg.idx.indexOf(PZ.fi)+(+x.dataset.pzstep); if(k>=0&&k<sg.idx.length)pzOpenSeg(PZ.sel,sg.idx[k]).catch(err=>logErr("영상 장면",err)); return; }
 if((x=q("[data-pzside]"))){ PZ.side=x.dataset.pzside; pzCompute(); pzRender(); return; }
 if((x=q("[data-pzapply]"))){ pzApply(x.dataset.pzapply); return; } });
/*POSE-END*/
