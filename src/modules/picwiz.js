// ── 그림으로 평가 (RULA·REBA) — 현장용 단계별 화면 ──
// 기준: RULA McAtamney & Corlett(1993), REBA Hignett & McAtamney(2000) / 용어: KOSHA GUIDE
const PWC={body:"#2B2B2B",hl:"#E8590C",ref:"#9AA5B1"};
function pwPt(c,r,a,up){ const t=a*Math.PI/180; return up?[c[0]+r*Math.sin(t),c[1]-r*Math.cos(t)]:[c[0]+r*Math.sin(t),c[1]+r*Math.cos(t)]; }
function pwWedge(c,r,a,b,up){ if(a===b)return ""; const p1=pwPt(c,r,a,up),p2=pwPt(c,r,b,up); const cr=(p1[0]-c[0])*(p2[1]-c[1])-(p1[1]-c[1])*(p2[0]-c[0]); const lg=Math.abs(b-a)>180?1:0;
 return `<path d="M${c[0].toFixed(1)},${c[1].toFixed(1)} L${p1[0].toFixed(1)},${p1[1].toFixed(1)} A${r},${r} 0 ${lg} ${cr>0?1:0} ${p2[0].toFixed(1)},${p2[1].toFixed(1)} Z" fill="${PWC.hl}" fill-opacity=".16" stroke="${PWC.hl}" stroke-opacity=".5" stroke-width="1"/>`; }
function pwLine(a,b,hl,w){ return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${hl?PWC.hl:PWC.body}" stroke-width="${hl?6:w||4}" stroke-linecap="round"/>`; }
function pwDash(a,b){ return `<line x1="${a[0].toFixed(1)}" y1="${a[1].toFixed(1)}" x2="${b[0].toFixed(1)}" y2="${b[1].toFixed(1)}" stroke="${PWC.ref}" stroke-width="1.4" stroke-dasharray="3 3"/>`; }
// 옆에서 본 인체 그림 (o: trunk·neck·ua·el·wr·knee 각도(°), sit, oneLeg, hl 강조 부위, rng 범위 [a,b])
function pwFig(o){ o=Object.assign({trunk:0,neck:0,ua:10,el:80,wr:0,knee:0},o); const P=[];
 const hip=[52,66]; let L=[];
 if(o.sit){ const kn=[hip[0]+22,hip[1]], an=[kn[0],kn[1]+24]; L.push(pwLine(hip,kn,o.hl==="legs"),pwLine(kn,an,o.hl==="legs"),pwLine([an[0]-2,an[1]],[an[0]+8,an[1]]));
  P.push(`<rect x="${hip[0]-14}" y="${hip[1]+3}" width="30" height="4" rx="1.5" fill="#C9D3DD"/><line x1="${hip[0]-12}" y1="${hip[1]+7}" x2="${hip[0]-12}" y2="${an[1]}" stroke="#C9D3DD" stroke-width="3"/><line x1="${hip[0]-16}" y1="${hip[1]-26}" x2="${hip[0]-16}" y2="${hip[1]+4}" stroke="#C9D3DD" stroke-width="3"/>`); }
 else { const k=o.knee, f1=k*0.55, f2=-k*0.5; const kn=pwPt(hip,23,f1), an=pwPt(kn,23,f2);
  L.push(pwLine(hip,kn,o.hl==="legs"),pwLine(kn,an,o.hl==="legs"),pwLine(an,[an[0]+8,an[1]],o.hl==="legs"));
  if(o.oneLeg){ const k2=pwPt(hip,23,55), a2=pwPt(k2,20,-25); L.push(pwLine(hip,k2,o.hl==="legs",2.6),pwLine(k2,a2,o.hl==="legs",2.6)); }
  else { const k2=pwPt(hip,23,f1-6), a2=pwPt(k2,23,f2+4); L.push(pwLine(hip,k2,false,2.2),pwLine(k2,a2,false,2.2)); }
  P.push(`<line x1="8" y1="${(an[1]+2).toFixed(1)}" x2="112" y2="${(an[1]+2).toFixed(1)}" stroke="#C9D3DD" stroke-width="2"/>`); }
 const sh=pwPt(hip,30,o.trunk,true), hd=pwPt(sh,15,o.trunk+o.neck,true), nk=pwPt(sh,8.5,o.trunk+o.neck,true);
 const fu=-o.trunk+o.ua, el=pwPt(sh,17,fu), fl=fu+o.el, wp=pwPt(el,15,fl), hp=pwPt(wp,6,fl+o.wr);
 // 기준선·범위
 if(o.hl==="trunk"){ P.push(pwDash(hip,[hip[0],hip[1]-36])); if(o.rng)P.push(pwWedge(hip,26,o.rng[0],o.rng[1],true)); }
 if(o.hl==="neck"){ P.push(pwDash(sh,pwPt(sh,22,o.trunk,true))); if(o.rng)P.push(pwWedge(sh,19,o.trunk+o.rng[0],o.trunk+o.rng[1],true)); }
 if(o.hl==="ua"){ P.push(pwDash(sh,pwPt(sh,24,-o.trunk))); if(o.rng)P.push(pwWedge(sh,21,-o.trunk+o.rng[0],-o.trunk+o.rng[1])); }
 if(o.hl==="la"){ P.push(pwDash(el,pwPt(el,18,fu))); if(o.rng)P.push(pwWedge(el,14,fu+o.rng[0],fu+o.rng[1])); }
 P.push(...L, pwLine(hip,sh,o.hl==="trunk"), pwLine(sh,nk,o.hl==="neck"), `<circle cx="${hd[0].toFixed(1)}" cy="${hd[1].toFixed(1)}" r="7" fill="#fff" stroke="${o.hl==="neck"?PWC.hl:PWC.body}" stroke-width="${o.hl==="neck"?4.5:3.4}"/>`,
  pwLine(sh,el,o.hl==="ua"), pwLine(el,wp,o.hl==="la"), pwLine(wp,hp,o.hl==="wr",2.6));
 if(o.box) P.push(`<rect x="${(hp[0]-2).toFixed(1)}" y="${(hp[1]-4).toFixed(1)}" width="13" height="11" rx="1.5" fill="#F4D6A0" stroke="#8a6d3b" stroke-width="1.2"/>`);
 const xs=[hip,sh,hd,el,wp,hp].map(q=>q[0]).concat(L.join("").match(/x[12]="([\d.]+)"/g).map(m=>+m.split('"')[1])); const cx=(Math.min(...xs)+Math.max(...xs))/2, W=Math.max(92,Math.max(...xs)-Math.min(...xs)+30);
 return `<svg viewBox="${(cx-W/2).toFixed(1)} 0 ${W.toFixed(1)} 116" class="pw-svg" aria-hidden="true">${P.join("")}</svg>`; }
// 손목 확대 그림 (옆에서)
function pwWrist(deg,rng){ const e=[20,62], w=[70,62], h=pwPt(w,34,90+deg); const P=[];
 P.push(pwDash(w,[w[0]+38,w[1]])); if(rng)P.push(pwWedge(w,26,90+rng[0],90+rng[1]));
 P.push(pwLine(e,w,false,9), pwLine(w,h,true,7), `<circle cx="${w[0]}" cy="${w[1]}" r="3" fill="#fff" stroke="${PWC.body}" stroke-width="2"/>`);
 return `<svg viewBox="0 0 120 116" class="pw-svg" aria-hidden="true">${P.join("")}<text x="60" y="106" text-anchor="middle" font-size="9" fill="#667">손등이 위 · 옆에서 본 모습</text></svg>`; }
function pwTwist(lv){ return `<svg viewBox="0 0 120 116" class="pw-svg" aria-hidden="true"><rect x="22" y="50" width="62" height="16" rx="7" fill="#eee" stroke="${PWC.body}" stroke-width="2.4"/><ellipse cx="92" cy="58" rx="9" ry="13" fill="#fff" stroke="${PWC.hl}" stroke-width="3"/>
 <path d="M60 32 A26 14 0 ${lv===2?1:0} 1 ${lv===2?"58 84":"84 44"}" fill="none" stroke="${PWC.hl}" stroke-width="3"/><path d="${lv===2?"M54 80 L58 86 L64 80":"M80 38 L86 44 L80 49"}" fill="none" stroke="${PWC.hl}" stroke-width="3"/>
 <text x="60" y="106" text-anchor="middle" font-size="9" fill="#667">${lv===2?"끝까지 가까이 돌림":"가운데 범위에서 돌림"}</text></svg>`; }
function pwIcon(kind,txt){ const T=(s,y,fs)=>`<text x="60" y="${y}" text-anchor="middle" font-size="${fs||13}" font-weight="700" fill="${PWC.body}">${s}</text>`;
 const box=(w,h)=>`<rect x="${60-w/2}" y="${78-h}" width="${w}" height="${h}" rx="3" fill="#F4D6A0" stroke="#8a6d3b" stroke-width="1.6"/>`;
 let s="";
 if(kind==="load")s=box(22+txt.n*14,18+txt.n*14)+`<line x1="14" y1="80" x2="106" y2="80" stroke="#C9D3DD" stroke-width="2"/>`+T(txt.t,104,15)+(txt.shock?`<path d="M88 22 L80 40 L90 40 L82 58" fill="none" stroke="${PWC.hl}" stroke-width="3"/>`:"");
 if(kind==="clock")s=`<circle cx="60" cy="46" r="24" fill="#fff" stroke="${PWC.body}" stroke-width="3"/><path d="M60 46 L60 30 M60 46 L72 52" stroke="${PWC.hl}" stroke-width="3" stroke-linecap="round"/>`+T(txt,96,11);
 if(kind==="repeat")s=`<path d="M38 46 A22 22 0 1 1 60 68" fill="none" stroke="${PWC.hl}" stroke-width="3.4"/><path d="M52 62 L60 68 L54 76" fill="none" stroke="${PWC.hl}" stroke-width="3"/>`+T(txt,98,11);
 if(kind==="grip"){ const c=[PWC.body,"#2F75B5","#C77C00","#C00000"][txt.n]; s=`<rect x="30" y="54" width="60" height="26" rx="3" fill="#F4D6A0" stroke="#8a6d3b" stroke-width="1.6"/>`+(txt.n<2?`<path d="M44 54 Q60 ${txt.n?38:30} 76 54" fill="none" stroke="${c}" stroke-width="5" stroke-linecap="round"/>`:txt.n===2?`<path d="M40 54 L40 48 M80 54 L80 48" stroke="${c}" stroke-width="4"/>`:`<path d="M44 34 L76 62 M76 34 L44 62" stroke="${c}" stroke-width="4"/>`)+T(txt.t,100,11); }
 if(kind==="move")s=`<path d="M30 70 Q60 10 90 70" fill="none" stroke="${PWC.hl}" stroke-width="3.4" stroke-dasharray="5 4"/><path d="M84 62 L90 72 L96 62" fill="none" stroke="${PWC.hl}" stroke-width="3"/>`+T(txt,98,11);
 if(kind==="ok")s=`<circle cx="60" cy="48" r="24" fill="#E2EFDA" stroke="#548235" stroke-width="3"/><path d="M48 48 L57 57 L73 39" fill="none" stroke="#548235" stroke-width="4" stroke-linecap="round"/>`+T(txt,98,11);
 if(kind==="no")s=`<circle cx="60" cy="48" r="24" fill="#F2F2F2" stroke="#7F7F7F" stroke-width="3"/><path d="M50 48 L70 48" stroke="#7F7F7F" stroke-width="4" stroke-linecap="round"/>`+T(txt,98,11);
 return `<svg viewBox="0 0 120 116" class="pw-svg" aria-hidden="true">${s}</svg>`; }
const PW_FORCE_R=[{v:0,label:"2kg 이하 · 가끔",fig:()=>pwIcon("load",{n:0,t:"≤ 2kg"})},{v:1,label:"2~10kg · 가끔",fig:()=>pwIcon("load",{n:1,t:"2~10kg"})},{v:2,label:"2~10kg · 계속 들고 있거나 반복",fig:()=>pwIcon("load",{n:1,t:"2~10kg ↻"})},{v:3,label:"10kg 넘게 계속·반복, 또는 충격·갑작스러운 힘",fig:()=>pwIcon("load",{n:2,t:"> 10kg",shock:1})}];
const PW_YN=(q)=>[{v:0,label:"아니요",fig:()=>pwIcon("no","해당 없음")},{v:1,label:"예 (+1)",fig:()=>pwIcon("clock","1분 넘게 유지 / 분당 4회 넘게 반복")}];
// 단계 정의
const PW_STEPS={
 rula:[
  {k:"ua",grp:"A",title:"상완 (어깨~팔꿈치)",q:"팔이 몸통 기준으로 얼마나 들려 있나요? 가장 부담이 큰 순간을 고르세요.",min:1,max:6,
   opts:[{v:1,label:"신전 20° ~ 굴곡 20°",sub:"팔이 몸 옆에 거의 붙음",fig:()=>pwFig({hl:"ua",ua:5,rng:[-20,20]})},{v:2,label:"굴곡 20~45°",sub:"또는 뒤로 20° 넘게 신전",fig:()=>pwFig({hl:"ua",ua:33,rng:[20,45]})},{v:3,label:"굴곡 45~90°",sub:"팔을 앞으로 내밂",fig:()=>pwFig({hl:"ua",ua:68,el:40,rng:[45,90]})},{v:4,label:"굴곡 90° 넘음",sub:"어깨 높이보다 위",fig:()=>pwFig({hl:"ua",ua:125,el:20,rng:[90,180]})}],
   adj:[{k:"sh",d:1,label:"어깨가 올라가 있음 (으쓱)"},{k:"ab",d:1,label:"팔이 옆으로 벌어져 있음 (외전)"},{k:"sup",d:-1,label:"팔이 받쳐져 있거나 몸을 기대고 있음"}]},
  {k:"la",grp:"A",title:"하완 (팔꿈치~손목)",q:"팔꿈치가 얼마나 굽어 있나요?",min:1,max:3,
   opts:[{v:1,label:"굴곡 60~100°",sub:"팔꿈치가 직각 가까이",fig:()=>pwFig({hl:"la",ua:12,el:80,rng:[60,100]})},{v:2,label:"60° 미만 또는 100° 넘음",sub:"팔을 거의 펴거나 많이 접음",fig:()=>pwFig({hl:"la",ua:30,el:25,rng:[0,60]})}],
   adj:[{k:"mid",d:1,label:"몸 중앙선을 넘어가거나, 몸 바깥쪽 옆에서 작업"}]},
  {k:"wr",grp:"A",title:"손목",q:"손목이 위아래로 얼마나 꺾여 있나요?",min:1,max:4,
   opts:[{v:1,label:"중립 (꺾임 없음)",fig:()=>pwWrist(0)},{v:2,label:"굴곡·신전 0~15°",fig:()=>pwWrist(10,[0,15])},{v:3,label:"굴곡·신전 15° 넘음",fig:()=>pwWrist(40,[15,70])}],
   adj:[{k:"dev",d:1,label:"손목이 좌우(엄지 쪽·새끼 쪽)로 꺾여 있음"}]},
  {k:"wt",grp:"A",title:"손목 비틀림 (아래팔 돌림)",q:"아래팔을 얼마나 돌리고 있나요?",min:1,max:2,opts:[{v:1,label:"가운데 범위",fig:()=>pwTwist(1)},{v:2,label:"끝까지 가까이",fig:()=>pwTwist(2)}]},
  {k:"mA",grp:"A",title:"근육 사용 (팔·손목)",q:"팔·손목 자세를 1분 넘게 계속 유지하거나, 분당 4회 넘게 반복하나요?",min:0,max:1,opts:PW_YN()},
  {k:"fA",grp:"A",title:"힘·하중 (팔·손목)",q:"손에 드는 무게나 쓰는 힘은 어느 정도인가요?",min:0,max:3,opts:PW_FORCE_R},
  {k:"neck",grp:"B",title:"목",q:"목이 얼마나 숙여져 있나요?",min:1,max:6,
   opts:[{v:1,label:"굴곡 0~10°",fig:()=>pwFig({hl:"neck",neck:5,rng:[0,10]})},{v:2,label:"굴곡 10~20°",fig:()=>pwFig({hl:"neck",neck:15,rng:[10,20]})},{v:3,label:"굴곡 20° 넘음",fig:()=>pwFig({hl:"neck",neck:40,rng:[20,60]})},{v:4,label:"신전 (뒤로 젖힘)",fig:()=>pwFig({hl:"neck",neck:-30,rng:[-45,0],ua:120,el:10})}],
   adj:[{k:"tw",d:1,label:"목이 비틀려 있음"},{k:"sb",d:1,label:"목이 옆으로 기울어 있음"}]},
  {k:"trunk",grp:"B",title:"몸통 (허리)",q:"몸통이 얼마나 앞으로 굽어 있나요?",min:1,max:6,
   opts:[{v:1,label:"바로 섬, 또는 앉아서 잘 받쳐짐",sub:"앉은 경우 엉덩이-몸통 각 90° 이상",fig:()=>pwFig({hl:"trunk",trunk:0,sit:1})},{v:2,label:"굴곡 0~20°",fig:()=>pwFig({hl:"trunk",trunk:12,rng:[0,20]})},{v:3,label:"굴곡 20~60°",fig:()=>pwFig({hl:"trunk",trunk:40,ua:40,rng:[20,60]})},{v:4,label:"굴곡 60° 넘음",fig:()=>pwFig({hl:"trunk",trunk:80,ua:80,knee:10,rng:[60,100]})}],
   adj:[{k:"tw",d:1,label:"몸통이 비틀려 있음"},{k:"sb",d:1,label:"몸통이 옆으로 기울어 있음"}]},
  {k:"legs",grp:"B",title:"다리·발",q:"다리와 발이 잘 받쳐지고 체중이 고르게 실려 있나요?",min:1,max:2,
   opts:[{v:1,label:"예 — 양발에 고르게 섬, 또는 앉아서 잘 받쳐짐",fig:()=>pwFig({hl:"legs"})},{v:2,label:"아니요 — 받쳐지지 않거나 한쪽에 쏠림",fig:()=>pwFig({hl:"legs",oneLeg:1})}]},
  {k:"mB",grp:"B",title:"근육 사용 (목·몸통·다리)",q:"목·몸통·다리 자세를 1분 넘게 계속 유지하거나, 분당 4회 넘게 반복하나요?",min:0,max:1,opts:PW_YN(),same:"mA"},
  {k:"fB",grp:"B",title:"힘·하중 (목·몸통·다리)",q:"몸통에 걸리는 무게나 힘은 어느 정도인가요?",min:0,max:3,opts:PW_FORCE_R,same:"fA"}],
 reba:[
  {k:"trunk",grp:"A",title:"몸통 (허리)",q:"몸통이 얼마나 굽거나 젖혀져 있나요?",min:1,max:5,
   opts:[{v:1,label:"바로 섬 (0°)",fig:()=>pwFig({hl:"trunk",trunk:0})},{v:2,label:"굴곡 0~20° 또는 신전 0~20°",fig:()=>pwFig({hl:"trunk",trunk:14,rng:[-20,20]})},{v:3,label:"굴곡 20~60° 또는 신전 20° 넘음",fig:()=>pwFig({hl:"trunk",trunk:40,ua:40,rng:[20,60]})},{v:4,label:"굴곡 60° 넘음",fig:()=>pwFig({hl:"trunk",trunk:80,ua:80,knee:10,rng:[60,100]})}],
   adj:[{k:"tw",d:1,label:"비틀거나 옆으로 기울어 있음"}]},
  {k:"neck",grp:"A",title:"목",q:"목이 얼마나 숙여지거나 젖혀져 있나요?",min:1,max:3,
   opts:[{v:1,label:"굴곡 0~20°",fig:()=>pwFig({hl:"neck",neck:12,rng:[0,20]})},{v:2,label:"굴곡 20° 넘음 또는 신전",fig:()=>pwFig({hl:"neck",neck:40,rng:[20,60]})}],
   adj:[{k:"tw",d:1,label:"비틀거나 옆으로 기울어 있음"}]},
  {k:"legs",grp:"A",title:"다리",q:"체중이 두 다리에 고르게 실려 있나요?",min:1,max:4,
   opts:[{v:1,label:"양다리 지지, 걷기 또는 앉기",fig:()=>pwFig({hl:"legs"})},{v:2,label:"한 다리 지지 또는 불안정한 자세",fig:()=>pwFig({hl:"legs",oneLeg:1})}],
   adj:[{k:"k1",d:1,label:"무릎이 30~60° 굽어 있음",x:"k2",fig:()=>pwFig({hl:"legs",knee:45})},{k:"k2",d:2,label:"무릎이 60° 넘게 굽어 있음",x:"k1",fig:()=>pwFig({hl:"legs",knee:85})}],kneeFig:1},
  {k:"load",grp:"A",title:"하중·힘",q:"들거나 미는 무게·힘은 어느 정도인가요?",min:0,max:3,
   opts:[{v:0,label:"5kg 미만",fig:()=>pwIcon("load",{n:0,t:"< 5kg"})},{v:1,label:"5~10kg",fig:()=>pwIcon("load",{n:1,t:"5~10kg"})},{v:2,label:"10kg 넘음",fig:()=>pwIcon("load",{n:2,t:"> 10kg"})}],
   adj:[{k:"shock",d:1,label:"충격이 있거나 힘이 갑자기 걸림"}]},
  {k:"ua",grp:"B",title:"상완 (어깨~팔꿈치)",q:"팔이 몸통 기준으로 얼마나 들려 있나요?",min:1,max:6,
   opts:[{v:1,label:"신전 20° ~ 굴곡 20°",fig:()=>pwFig({hl:"ua",ua:5,rng:[-20,20]})},{v:2,label:"굴곡 20~45° 또는 신전 20° 넘음",fig:()=>pwFig({hl:"ua",ua:33,rng:[20,45]})},{v:3,label:"굴곡 45~90°",fig:()=>pwFig({hl:"ua",ua:68,el:40,rng:[45,90]})},{v:4,label:"굴곡 90° 넘음",fig:()=>pwFig({hl:"ua",ua:125,el:20,rng:[90,180]})}],
   adj:[{k:"ab",d:1,label:"팔이 옆으로 벌어지거나 돌아가 있음"},{k:"sh",d:1,label:"어깨가 올라가 있음"},{k:"sup",d:-1,label:"몸을 기대거나 팔이 받쳐짐, 또는 중력 방향 자세"}]},
  {k:"la",grp:"B",title:"하완 (팔꿈치~손목)",q:"팔꿈치가 얼마나 굽어 있나요?",min:1,max:2,
   opts:[{v:1,label:"굴곡 60~100°",fig:()=>pwFig({hl:"la",ua:12,el:80,rng:[60,100]})},{v:2,label:"60° 미만 또는 100° 넘음",fig:()=>pwFig({hl:"la",ua:30,el:25,rng:[0,60]})}]},
  {k:"wr",grp:"B",title:"손목",q:"손목이 위아래로 얼마나 꺾여 있나요?",min:1,max:3,
   opts:[{v:1,label:"굴곡·신전 0~15°",fig:()=>pwWrist(8,[0,15])},{v:2,label:"굴곡·신전 15° 넘음",fig:()=>pwWrist(40,[15,70])}],
   adj:[{k:"dev",d:1,label:"좌우로 꺾이거나 비틀려 있음"}]},
  {k:"coup",grp:"B",title:"손잡이 (커플링)",q:"물체를 잡는 상태는 어떤가요?",min:0,max:3,
   opts:[{v:0,label:"양호 — 잘 맞는 손잡이, 힘 있게 쥠",fig:()=>pwIcon("grip",{n:0,t:"양호"})},{v:1,label:"보통 — 손잡이가 아쉽거나 다른 신체 부위로 받침",fig:()=>pwIcon("grip",{n:1,t:"보통"})},{v:2,label:"불량 — 잡을 수는 있지만 부적절",fig:()=>pwIcon("grip",{n:2,t:"불량"})},{v:3,label:"부적절 — 손잡이 없음, 불안전한 쥠",fig:()=>pwIcon("grip",{n:3,t:"부적절"})}]},
  {k:"act",grp:"C",title:"활동",q:"해당하는 것을 모두 고르세요. 없으면 '해당 없음'으로 넘어갑니다.",min:0,max:3,multi:1,
   opts:[{v:"st",label:"한 부위 이상을 1분 넘게 계속 유지",fig:()=>pwIcon("clock","1분 넘게 유지")},{v:"rp",label:"작은 범위 동작을 분당 4회 넘게 반복 (걷기 제외)",fig:()=>pwIcon("repeat","분당 4회 넘게 반복")},{v:"mv",label:"자세가 크게·빠르게 바뀌거나 발판이 불안정",fig:()=>pwIcon("move","큰 자세 변화·불안정")}]}]};
const PW_HINT={rula:{ua:"작업점을 어깨 아래·몸 가까이로 (작업대·리프트 높이 조절, 공구 거치대)",la:"팔꿈치가 60~100°가 되도록 작업 높이 조정",wr:"손목 꺾임 줄이기 — 공구 손잡이 각도·작업물 방향 조정",wt:"아래팔 비틀림 줄이기 — 작업물 방향 바꾸기, 전동공구",neck:"작업물을 눈높이 가까이 (받침대·조명·거울)",trunk:"허리 굽힘 줄이기 — 작업물 높이 올리기, 접근성 개선",legs:"발판·작업 위치 조정으로 양발 균형",force:"보조기구·운반구로 힘·무게 줄이기",muscle:"작업 교대·짧은 휴식, 지지대로 정적 자세 줄이기"},
 reba:{trunk:"허리 굽힘 줄이기 — 작업물 높이 올리기, 높이 조절 작업대",neck:"작업물을 눈높이 가까이 (받침대·조명)",legs:"쪼그림·한 발 자세 줄이기 — 낮은 의자·무릎 받침, 발판",load:"보조기구·2인 작업으로 하중 줄이기",ua:"작업점을 어깨 아래·몸 가까이로",la:"팔꿈치가 60~100°가 되도록 작업 높이 조정",wr:"손목 꺾임 줄이기 — 공구 손잡이 각도 조정",coup:"손잡이 달린 용기·그립 공구로 바꾸기",act:"작업 교대·휴식, 발판 안정화"}};
let PW=null;
function pwScores(tool,pk){ const S_=PW_STEPS[tool], o={}; S_.forEach(st=>{ const p=pk[st.k]||{}; if(st.multi){ o[st.k]=["st","rp","mv"].filter(x=>(p.m||[]).includes(x)).length; return; }
  if(p.v==null){ o[st.k]=null; return; } let v=+p.v; (st.adj||[]).forEach(a=>{ if((p.a||{})[a.k])v+=a.d; }); o[st.k]=Math.max(st.min,Math.min(st.max,v)); }); return o; }
function pwOpen(tool,ti,mode){ const t=S.tasks[ti]; if(!t)return; const cur=t[tool]||{};
 PW={tool,ti,step:0,mode:mode||S.ui.pwMode||"step",pick:JSON.parse(JSON.stringify(cur.pick||{})),scene:cur.scene||"",who:cur.who||S.ui.lastWho||"",side:cur.side||"",photo:false};
 const had=PW_STEPS[tool].some(st=>isNum(cur[st.k]));
 if(cur.pick){ const sc=pwScores(tool,PW.pick); if(PW_STEPS[tool].some(st=>isNum(cur[st.k])&&sc[st.k]!=null&&+cur[st.k]!==sc[st.k])){ PW.pick={}; PW.note="표에서 숫자를 직접 고친 기록이 있어 그림 선택을 처음부터 다시 합니다. 저장하면 새 점수로 바뀝니다."; } }
 else if(had) PW.note="이 작업에는 숫자로 입력한 점수가 있습니다. 그림으로 다시 고르고 저장하면 새 점수로 바뀝니다.";
 pwRender(); }
function pwClose(){ PW=null; const el=document.getElementById("pw"); if(el)el.remove(); document.body.style.overflow=(typeof FV!=="undefined"&&FV)?"hidden":""; }
function pwRes(){ const sc=pwScores(PW.tool,PW.pick); const r=PW.tool==="rula"?rula(sc):reba(sc); return {sc,r}; }
function pwLvColor(tool,r){ if(!r)return "#7F7F7F"; const n=tool==="rula"?r.lv:(r.fin<=1?1:r.fin<=3?2:r.fin<=7?3:r.fin<=10?4:5); return tool==="rula"?["#548235","#BF8F00","#C55A11","#C00000"][n-1]:["#548235","#70AD47","#BF8F00","#C55A11","#C00000"][n-1]; }
function pwBadge(){ const {r}=pwRes(); const t=PW.tool; return r?`<span class="pw-badge" style="background:${pwLvColor(t,r)}">${t==="rula"?`RULA ${r.fin} · 조치수준 ${r.lv}`:`REBA ${r.fin} · ${r.lv}`}</span>`:`<span class="pw-badge" style="background:#8497B0">고르는 중 · ${pwDone()}/${PW_STEPS[PW.tool].length}</span>`; }
function pwDone(){ return PW_STEPS[PW.tool].filter(st=>st.multi?(PW.pick[st.k]&&PW.pick[st.k].done):(PW.pick[st.k]&&PW.pick[st.k].v!=null)).length; }
function pwStepHtml(st,compact){ const p=PW.pick[st.k]||{}, sel=v=>st.multi?(p.m||[]).includes(v):p.v===v;
 const same=st.same&&PW.pick[st.same]&&PW.pick[st.same].v!=null?`<button class="pw-same" data-pwsame="${st.k}">팔·손목과 같음 (${esc(st.opts.find(o=>o.v===PW.pick[st.same].v).label)})</button>`:"";
 const knee="";
 return `<div class="pw-q">${esc(st.q)}</div>${same}<div class="pw-opts ${compact?"c":""} n${st.opts.length}">${st.opts.map(o=>`<button class="pw-opt ${sel(o.v)?"on":""}" data-pwopt="${st.k}|${o.v}"><div class="pw-fig">${o.fig()}</div><div class="pw-lab">${esc(o.label)}</div>${o.sub?`<div class="pw-sub">${esc(o.sub)}</div>`:""}</button>`).join("")}${st.multi?`<button class="pw-opt ${p.done&&!(p.m||[]).length?"on":""}" data-pwnone="${st.k}"><div class="pw-fig">${pwIcon("no","해당 없음")}</div><div class="pw-lab">해당 없음</div></button>`:""}</div>
  ${(st.adj||[]).length?`<div class="pw-adjt">추가 확인 ${st.kneeFig?"(서 있을 때만 — 앉은 자세는 해당 없음)":"(해당하면 누르세요)"}</div>${knee}<div class="pw-adjs">${st.adj.map(a=>`<button class="pw-adj ${(p.a||{})[a.k]?"on":""}" data-pwadj="${st.k}|${a.k}"><span class="pw-chk">${(p.a||{})[a.k]?"✓":""}</span>${a.fig?`<span class="pw-afig">${a.fig()}</span>`:""}<span class="pw-adl">${esc(a.label)}</span><span class="pw-d">${a.d>0?"+":"−"}${Math.abs(a.d)}</span></button>`).join("")}</div>`:""}`; }
function pwResultHtml(){ const {sc,r}=pwRes(), t=PW.tool, St=PW_STEPS[t]; const miss=St.filter(st=>st.multi?!(PW.pick[st.k]&&PW.pick[st.k].done):!(PW.pick[st.k]&&PW.pick[st.k].v!=null));
 if(miss.length)return `<div class="pw-q">아직 고르지 않은 항목이 있습니다.</div><div class="pw-miss">${miss.map(st=>`<button class="pw-adj" data-pwgo="${St.indexOf(st)}"><span class="pw-adl">${esc(st.title)}</span><span class="pw-d">고르기 ›</span></button>`).join("")}</div>`;
 const base={rula:{ua:1,la:1,wr:1,wt:1,neck:1,trunk:1,legs:1},reba:{trunk:1,neck:1,legs:1,ua:1,la:1,wr:1,load:0,coup:0,act:0}}[t];
 let ex=Object.keys(base).map(k=>[k,sc[k]-base[k]]).filter(x=>x[1]>=(["la","legs","wt"].includes(x[0])?1:2));
 if(t==="rula"){ if((sc.fA||0)>=2||(sc.fB||0)>=2)ex.push(["force",2]); if(sc.mA||sc.mB)ex.push(["muscle",1]); }
 ex.sort((a,b)=>b[1]-a[1]); const H=PW_HINT[t];
 const rows=St.map(st=>`<tr><td>${esc(st.title)}</td><td class="b">${sc[st.k]}</td></tr>`).join("");
 return `<div class="pw-res" style="border-color:${pwLvColor(t,r)}"><div class="pw-big" style="background:${pwLvColor(t,r)}">${r.fin}</div><div><div class="pw-rt">${t==="rula"?`RULA 최종 점수 · 조치수준 ${r.lv}`:`REBA 점수 · 위험 수준`}</div><div class="pw-rl">${esc(t==="rula"?r.txt:r.lv)}</div><div class="pw-rs">${t==="rula"?`점수 A ${r.sA} (팔·손목) · 점수 B ${r.sB} (목·몸통·다리)`:`점수 A ${r.sA} · 점수 B ${r.sB} · 표 C ${r.tC} + 활동 ${sc.act}`}</div></div></div>
  ${ex.length?`<div class="pw-adjt">부담이 큰 부위와 개선 단서</div><div class="pw-hints">${ex.slice(0,3).map(([k])=>`<div class="pw-hint"><b>${esc((St.find(s=>s.k===k)||{title:k==="force"?"힘·하중":"근육 사용"}).title)}</b> — ${esc(H[k]||"")}</div>`).join("")}</div>`:`<div class="pw-hint">크게 부담되는 부위가 없습니다.</div>`}
  <div class="pw-adjt">부위별 점수</div><table class="pw-tb">${rows}</table>`; }
function pwRender(){ if(!PW)return; let el=document.getElementById("pw"); if(!el){ el=document.createElement("div"); el.id="pw"; document.body.appendChild(el); document.body.style.overflow="hidden"; }
 const t=S.tasks[PW.ti], St=PW_STEPS[PW.tool], N=St.length, ph=(S.risk.photos[t.id]||{}).before||((S.photos||{})[t.proc]||{}).before;
 const info=`<div class="pw-info"><div class="pw-row"><label>평가 장면<input data-pwf="scene" value="${esc(PW.scene)}" placeholder="예: 하부 볼트 풀 때 (사진 3번)"></label></div><div class="pw-row two"><label>평가자<input data-pwf="who" value="${esc(PW.who)}" placeholder="이름"></label><label>평가한 쪽<select data-pwf="side">${["","오른쪽","왼쪽","양쪽 비슷"].map(x=>`<option ${PW.side===x?"selected":""}>${x}</option>`).join("")}</select></label></div>${ph?`<button class="pw-phbtn" data-pwph="1">${PW.photo?"작업 사진 접기 ▲":"작업 사진 보기 ▼"}</button>${PW.photo?`<img class="pw-ph" src="${ph}" alt="작업 사진">`:""}`:""}</div>`;
 let body, foot; const note=PW.note?`<div class="pw-note">${esc(PW.note)}</div>`:"";
 if(PW.mode==="quick"){ body=note+info+St.map((st,i)=>`<section class="pw-sec"><h4><span class="pw-num">${i+1}</span>${esc(st.title)} <span class="pw-grp">${st.grp==="A"?"그룹 A":st.grp==="B"?"그룹 B":""}</span></h4>${pwStepHtml(st,true)}</section>`).join("")+`<section class="pw-sec"><h4>결과</h4>${pwResultHtml()}</section>`;
  foot=`<button class="pw-bt" data-pwx="1">닫기</button><button class="pw-bt p" data-pwsave="1" ${pwDone()<N?"disabled":""}>${pwDone()<N?`${N-pwDone()}개 남음`:"저장"}</button>`; }
 else { const s=PW.step; const st=St[s];
  body=(s===0?note+info:"")+(s<N?`<h3 class="pw-h">${esc(st.title)}</h3>${pwStepHtml(st,false)}`:`<h3 class="pw-h">결과</h3>${pwResultHtml()}`);
  const cur=st&&(st.multi?(PW.pick[st.k]||{}).done:(PW.pick[st.k]||{}).v!=null);
  foot=`<button class="pw-bt" data-pwnav="-1" ${s===0?"disabled":""}>‹ 이전</button>${s<N?`<button class="pw-bt p" data-pwnav="1" ${cur?"":"disabled"}>${cur?(s===N-1?"결과 보기 ›":"다음 ›"):"먼저 고르세요"}</button>`:`<button class="pw-bt p" data-pwsave="1" ${pwDone()<N?"disabled":""}>저장하고 닫기</button>`}`; }
 el.innerHTML=`<div class="pw-box"><div class="pw-top"><div class="pw-tt"><b>${PW.tool.toUpperCase()}</b> · ${esc(t.id)} ${esc(t.name)}</div><button class="pw-x" data-pwx="1" aria-label="닫기">✕</button></div>
  <div class="pw-bar"><div class="pw-prog">${PW.mode==="quick"?"":St.map((x,i)=>`<i class="${i<PW.step?"d":i===PW.step?"c":""}" data-pwgo="${i}" title="${esc(x.title)}"></i>`).join("")+`<i class="${PW.step===N?"c":""}" data-pwgo="${N}" title="결과"></i>`}</div>${pwBadge()}<button class="pw-mode" data-pwmode="1">${PW.mode==="quick"?"한 단계씩 보기":"한 화면에 모두"}</button></div>
  <div class="pw-body">${body}</div><div class="pw-foot">${foot}</div></div>`;
 if(PW.mode!=="quick"){ const b=el.querySelector(".pw-body"); if(b&&PW._scrollTop!==false)b.scrollTop=0; } }
function pwSave(){ const {sc}=pwRes(), t=S.tasks[PW.ti]; const o=Object.assign({},t[PW.tool]||{},sc,{pick:PW.pick,scene:PW.scene,who:PW.who,side:PW.side,date:today(),via:"그림 선택"});
 t[PW.tool]=o; if(PW.who)S.ui.lastWho=PW.who; save(); pwClose(); render(); if(typeof FV!=="undefined"&&FV)fvRender(true); }
document.addEventListener("click",e=>{ if(!PW){ const op=e.target.closest("[data-pwopen]"); if(op){ e.preventDefault(); const [tool,i]=op.dataset.pwopen.split(":"); pwOpen(tool,+i); } return; }
 const q=s=>e.target.closest(s); let x;
 if((x=q("[data-pwx]"))){ if(pwDone()&&!confirm("저장하지 않고 닫을까요? 고른 내용은 사라집니다."))return; pwClose(); return; }
 if((x=q("[data-pwopt]"))){ const [k,v]=x.dataset.pwopt.split("|"); const st=PW_STEPS[PW.tool].find(s=>s.k===k); const p=PW.pick[k]=PW.pick[k]||{};
  if(st.multi){ p.m=p.m||[]; p.m=p.m.includes(v)?p.m.filter(z=>z!==v):[...p.m,v]; p.done=true; }
  else { p.v=+v; if(PW.mode!=="quick"&&!(st.adj||[]).length&&!st.multi){ pwRender(); setTimeout(()=>{ if(PW&&PW_STEPS[PW.tool][PW.step]&&PW_STEPS[PW.tool][PW.step].k===k){ PW.step++; pwRender(); } },260); return; } }
  const sy=document.querySelector("#pw .pw-body").scrollTop; pwRender(); document.querySelector("#pw .pw-body").scrollTop=sy; return; }
 if((x=q("[data-pwnone]"))){ const k=x.dataset.pwnone; PW.pick[k]={m:[],done:true}; if(PW.mode!=="quick"){ PW.step++; } const sy=document.querySelector("#pw .pw-body").scrollTop; pwRender(); if(PW.mode==="quick")document.querySelector("#pw .pw-body").scrollTop=sy; return; }
 if((x=q("[data-pwadj]"))){ const [k,a]=x.dataset.pwadj.split("|"); const st=PW_STEPS[PW.tool].find(s=>s.k===k); const p=PW.pick[k]=PW.pick[k]||{}; p.a=p.a||{}; p.a[a]=!p.a[a];
  const ad=st.adj.find(z=>z.k===a); if(ad.x&&p.a[a])p.a[ad.x]=false; const sy=document.querySelector("#pw .pw-body").scrollTop; pwRender(); document.querySelector("#pw .pw-body").scrollTop=sy; return; }
 if((x=q("[data-pwsame]"))){ const k=x.dataset.pwsame, st=PW_STEPS[PW.tool].find(s=>s.k===k); PW.pick[k]={v:PW.pick[st.same].v}; if(PW.mode!=="quick"){ PW.step++; } const sy=document.querySelector("#pw .pw-body").scrollTop; pwRender(); if(PW.mode==="quick")document.querySelector("#pw .pw-body").scrollTop=sy; return; }
 if((x=q("[data-pwnav]"))){ PW.step=Math.max(0,Math.min(PW_STEPS[PW.tool].length,PW.step+(+x.dataset.pwnav))); pwRender(); return; }
 if((x=q("[data-pwgo]"))){ PW.mode="step"; PW.step=+x.dataset.pwgo; pwRender(); return; }
 if((x=q("[data-pwmode]"))){ PW.mode=PW.mode==="quick"?"step":"quick"; S.ui.pwMode=PW.mode; pwRender(); return; }
 if((x=q("[data-pwph]"))){ PW.photo=!PW.photo; pwRender(); return; }
 if((x=q("[data-pwsave]"))){ pwSave(); return; } },true);
document.addEventListener("input",e=>{ if(!PW)return; const f=e.target.dataset&&e.target.dataset.pwf; if(f)PW[f]=e.target.value; },true);
document.addEventListener("change",e=>{ if(!PW)return; const f=e.target.dataset&&e.target.dataset.pwf; if(f)PW[f]=e.target.value; },true);
document.addEventListener("keydown",e=>{ if(PW&&e.key==="Escape"){ pwClose(); } });
