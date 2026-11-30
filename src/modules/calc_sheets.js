// ─ 엑셀 인간공학 계산 시트 (입력 칸 + 수식 — 엑셀에서 직접 입력해도 자동 계산) ─
const IN=v=>({i:v==null?"":v}), FX=(f,v)=>({f,v:v==null?"":v});
function toolSheets(){ const ts=validTasks(); const SP=10; const out=[];
 const preTxt=t=>{const p=t.pre||{};return p.tool?`${p.tool} ${p.score??""}${p.lv!==""&&p.lv!=null?" / 조치수준 "+p.lv:""}`:"";};
 const lst=(a,b)=>Array.from({length:b-a+1},(_,k)=>a+k).join(",");
 // RULA
 {const rows=[["작업 ID","단위작업명","평가 장면","상완 1~6","하완 1~3","손목 1~4","손목 비틀림 1~2","근육 사용 A 0~1","힘·하중 A 0~3","목 1~6","몸통 1~6","다리 1~2","근육 사용 B 0~1","힘·하중 B 0~3","표 A","점수 A","표 B","점수 B","최종 점수","조치 수준","조치 내용","평가자·평가일","예비 평가 (사진 판독)"]];
  const K=["ua","la","wr","wt","mA","fA","neck","trunk","legs","mB","fB"];
  [...ts,...Array(SP).fill(null)].forEach((t,i)=>{ const r=i+2, x=(t&&t.rula)||{}, c=t?rula(t.rula):null;
   rows.push([t?t.id:IN(""),t?t.name:IN(""),IN(x.scene||""),...K.map(k=>IN(isNum(x[k])?+x[k]:"")),
    FX(`IF(COUNT(D${r}:G${r})<4,"",INDEX('참조표'!$C$6:$J$23,(D${r}-1)*3+E${r},(F${r}-1)*2+G${r}))`,c&&c.tA),FX(`IF(O${r}="","",O${r}+N(H${r})+N(I${r}))`,c&&c.sA),
    FX(`IF(COUNT(J${r}:L${r})<3,"",INDEX('참조표'!$C$27:$N$32,J${r},(K${r}-1)*2+L${r}))`,c&&c.tB),FX(`IF(Q${r}="","",Q${r}+N(M${r})+N(N${r}))`,c&&c.sB),
    FX(`IF(OR(P${r}="",R${r}=""),"",INDEX('참조표'!$C$36:$I$43,MIN(P${r},8),MIN(R${r},7)))`,c&&c.fin),FX(`IF(S${r}="","",IF(S${r}<=2,1,IF(S${r}<=4,2,IF(S${r}<=6,3,4))))`,c&&c.lv),
    FX(`IF(T${r}="","",CHOOSE(T${r},"허용 가능","추가 조사 필요","빠른 개선 필요","즉시 개선"))`,c&&c.txt),IN(x.who||""),t?preTxt(t):""]); });
  const n=rows.length; out.push(["RULA",rows,{dv:[["D",1,6],["E",1,3],["F",1,4],["G",1,2],["H",0,1],["I",0,3],["J",1,6],["K",1,6],["L",1,2],["M",0,1],["N",0,3]].map(([c,a,b])=>({sq:`${c}2:${c}${n}`,list:lst(a,b)})),note:"노란 칸에 점수를 고르면 표 A·B·C를 '참조표' 시트에서 찾아 자동 계산합니다."}]); }
 // REBA
 {const rows=[["작업 ID","단위작업명","평가 장면","몸통 1~5","목 1~3","다리 1~4","하중·힘 0~3","상완 1~6","하완 1~2","손목 1~3","손잡이 0~3","활동 0~3","표 A","점수 A","표 B","점수 B","표 C","REBA 점수","위험 수준","평가자·평가일","예비 평가 (사진 판독)"]];
  const K=["trunk","neck","legs","load","ua","la","wr","coup","act"];
  [...ts,...Array(SP).fill(null)].forEach((t,i)=>{ const r=i+2, x=(t&&t.reba)||{}, c=t?reba(t.reba):null;
   rows.push([t?t.id:IN(""),t?t.name:IN(""),IN(x.scene||""),...K.map(k=>IN(isNum(x[k])?+x[k]:"")),
    FX(`IF(COUNT(D${r}:F${r})<3,"",INDEX('참조표'!$C$47:$N$51,D${r},(E${r}-1)*4+F${r}))`,c&&c.tA),FX(`IF(M${r}="","",M${r}+N(G${r}))`,c&&c.sA),
    FX(`IF(COUNT(H${r}:J${r})<3,"",INDEX('참조표'!$C$55:$H$60,H${r},(I${r}-1)*3+J${r}))`,c&&c.tB),FX(`IF(O${r}="","",O${r}+N(K${r}))`,c&&c.sB),
    FX(`IF(OR(N${r}="",P${r}=""),"",INDEX('참조표'!$C$64:$N$75,MIN(N${r},12),MIN(P${r},12)))`,c&&c.tC),FX(`IF(Q${r}="","",Q${r}+N(L${r}))`,c&&c.fin),
    FX(`IF(R${r}="","",IF(R${r}=1,"무시 가능",IF(R${r}<=3,"낮음",IF(R${r}<=7,"보통",IF(R${r}<=10,"높음","매우 높음")))))`,c&&c.lv),IN(x.who||""),t?preTxt(t):""]); });
  const n=rows.length; out.push(["REBA",rows,{dv:[["D",1,5],["E",1,3],["F",1,4],["G",0,3],["H",1,6],["I",1,2],["J",1,3],["K",0,3],["L",0,3]].map(([c,a,b])=>({sq:`${c}2:${c}${n}`,list:lst(a,b)}))}]); }
 // NLE
 {const rows=[["작업 ID","단위작업명","중량 (kg)","H 수평 (cm)","V 수직 (cm)","D 이동 (cm)","A 비대칭 (°)","빈도 (회/분)","작업시간 구분","FM (자동)","손잡이 상태","HM","VM","DM","AM","CM","RWL (kg)","LI","판정","평가자·평가일","예비 평가 (사진 판독)"]];
  [...ts,...Array(SP).fill(null)].forEach((t,i)=>{ const r=i+2, x=(t&&t.nle)||{}, c=t&&t.nle?nle(t.nle,t.kg):null, rr=v=>isNum(v)?Math.round(v*1e4)/1e4:v;
   const R_=c&&c.RWL!=null&&isNum(t.kg)?(c.RWL===0?"RWL 0 — 작업 재설계":rr(c.LI)):"", S_=R_===""?"":(typeof R_==="string"?"고위험":(R_<=1?"안전 (LI≤1)":R_<=3?"위험 증가 (1<LI≤3)":"고위험 (LI>3)"));
   rows.push([t?t.id:IN(""),t?t.name:IN(""),IN(t&&isNum(t.kg)?+t.kg:""),...["H","V","D","A","F"].map(k=>IN(isNum(x[k])?+x[k]:"")),IN(x.dur||""),
    FX(`IF(OR(H${r}="",I${r}="",E${r}=""),"",IF(H${r}>15,0,INDEX('참조표'!$C$110:$H$126,MIN(COUNTIF('참조표'!$B$110:$B$126,"<"&H${r})+1,17),(MATCH(I${r},{"1시간 이하","1~2시간","2~8시간"},0)-1)*2+IF(E${r}>=75,2,1))))`,c&&rr(c.FM)),IN(x.coup||""),
    FX(`IF(D${r}="","",IF(D${r}<25,1,IF(D${r}>63,0,25/D${r})))`,c&&rr(c.HM)),FX(`IF(E${r}="","",IF(E${r}>175,0,1-0.003*ABS(E${r}-75)))`,c&&rr(c.VM)),FX(`IF(F${r}="","",IF(F${r}<25,1,IF(F${r}>175,0,0.82+4.5/F${r})))`,c&&rr(c.DM)),
    FX(`IF(G${r}="","",IF(G${r}>135,0,1-0.0032*G${r}))`,c&&rr(c.AM)),FX(`IF(OR(K${r}="",E${r}=""),"",IF(K${r}="양호",1,IF(K${r}="보통",IF(E${r}<75,0.95,1),0.9)))`,c&&rr(c.CM)),
    FX(`IF(OR(L${r}="",M${r}="",N${r}="",O${r}="",P${r}="",J${r}=""),"",23*L${r}*M${r}*N${r}*O${r}*J${r}*P${r})`,c&&c.RWL!=null?rr(c.RWL):""),
    FX(`IF(OR(Q${r}="",C${r}=""),"",IF(Q${r}=0,"RWL 0 — 작업 재설계",C${r}/Q${r}))`,R_),FX(`IF(R${r}="","",IF(ISTEXT(R${r}),"고위험",IF(R${r}<=1,"안전 (LI≤1)",IF(R${r}<=3,"위험 증가 (1<LI≤3)","고위험 (LI>3)"))))`,S_),IN(x.who||""),t?preTxt(t):""]); });
  const n=rows.length; out.push(["NLE",rows,{dv:[{sq:`I2:I${n}`,list:"1시간 이하,1~2시간,2~8시간"},{sq:`K2:K${n}`,list:"양호,보통,불량"}]}]); }
 return out; }
function refSheet(){ const R=JSON.parse(document.getElementById("refsheet").textContent); const rows=[]; Object.entries(R).forEach(([a,v])=>{ const m=/^([A-Z]+)(\d+)$/.exec(a); let c=0; for(const ch of m[1])c=c*26+ch.charCodeAt(0)-64; const r=+m[2]-1; (rows[r]=rows[r]||[])[c-1]=v; });
 for(let i=0;i<rows.length;i++){ rows[i]=rows[i]||[]; for(let j=0;j<rows[i].length;j++)if(rows[i][j]===undefined)rows[i][j]=""; }
 return ["참조표",rows,{plain:1}]; }
