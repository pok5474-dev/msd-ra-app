// 합성 자세로 각도·점수 변환 시험 (세계 좌표: x 오른쪽, y 아래, z 카메라 쪽, 단위 m)
const fs=require('fs'); const src=fs.readFileSync('/home/claude/exp/posewiz.js','utf8').split('/*POSECORE-END*/')[0];
eval(src+';globalThis.pzAngles=pzAngles;globalThis.pzScores=pzScores;');
const rad=d=>d*Math.PI/180;
// 사람은 카메라에서 볼 때 왼쪽(-x)을 보고 서 있음 → 앞쪽 = -x, 옆(왼어깨→오른어깨) = z 방향
function body({trunk=0,neck=0,ua=0,abd=0,elbow=0,wrist=0,knee=0,oneLeg=false}){
 const W=Array.from({length:33},()=>({x:0,y:0,z:0,visibility:1}));
 const set=(i,p)=>{W[i]={x:p[0],y:p[1],z:p[2],visibility:1};};
 const fwd=[-1,0,0], up=[0,-1,0], lat=[0,0,1];
 const comb=(a,ka,b,kb)=>[a[0]*ka+b[0]*kb,a[1]*ka+b[1]*kb,a[2]*ka+b[2]*kb];
 const add=(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], mul=(a,k)=>a.map(x=>x*k);
 const hipL=[0,0,-0.1], hipR=[0,0,0.1]; set(23,hipL); set(24,hipR);
 const tdir=comb(up,Math.cos(rad(trunk)),fwd,Math.sin(rad(trunk)));       // 몸통 방향
 const shM=mul(tdir,0.5); set(11,add(shM,[0,0,-0.18])); set(12,add(shM,[0,0,0.18]));
 const tf=comb(fwd,Math.cos(rad(trunk)),up,-Math.sin(rad(trunk)));        // 몸통에 수직인 앞쪽
 const ndir=comb(tdir,Math.cos(rad(neck)),tf,Math.sin(rad(neck)));
 const earM=add(shM,mul(ndir,0.18)); set(7,add(earM,[0,0,-0.07])); set(8,add(earM,[0,0,0.07])); set(0,add(earM,mul(tf,0.1)));
 // 오른팔: 몸통 아래 방향에서 앞으로 ua°, 옆으로 abd°
 const down=mul(tdir,-1); let udir=comb(down,Math.cos(rad(ua)),tf,Math.sin(rad(ua))); udir=comb(udir,Math.cos(rad(abd)),lat,Math.sin(rad(abd)));
 const sh=W[12], shp=[sh.x,sh.y,sh.z], el=add(shp,mul(udir,0.3)); set(14,el);
 // 하완: 상완 연장선에서 앞/위로 elbow° 굽힘 (상완-앞 평면)
 const pf=comb(tf,Math.cos(rad(ua)),down,-Math.sin(rad(ua)));
 const fdir=comb(udir,Math.cos(rad(elbow)),pf,Math.sin(rad(elbow))); const wr=add(el,mul(fdir,0.25)); set(16,wr);
 const dd=fdir[0]*pf[0]+fdir[1]*pf[1]+fdir[2]*pf[2]; let pf2=[pf[0]-fdir[0]*dd,pf[1]-fdir[1]*dd,pf[2]-fdir[2]*dd]; const l2=Math.hypot(...pf2); pf2=pf2.map(x=>x/l2);
 const hdir=comb(fdir,Math.cos(rad(wrist)),pf2,Math.sin(rad(wrist))); set(18,add(add(wr,mul(hdir,0.08)),[0,0,0.02])); set(20,add(add(wr,mul(hdir,0.08)),[0,0,-0.02]));
 // 왼팔은 내림
 set(13,[0,0.3,-0.18]); set(15,[0,0.55,-0.18]); set(17,[0,0.63,-0.17]); set(19,[0,0.63,-0.19]);
 // 다리: 무릎 굽힘 knee° (정강이가 뒤로)
 const kn=k=>{ const h=k===23?hipL:hipR; const thigh=comb([0,1,0],Math.cos(rad(knee/2)),fwd,Math.sin(rad(knee/2))); const n=add(h,mul(thigh,0.42)); const sh2=comb([0,1,0],Math.cos(rad(knee/2)),fwd,-Math.sin(rad(knee/2))); return [n,add(n,mul(sh2,0.42))]; };
 const [nL,aL]=kn(23),[nR,aR]=kn(24); set(25,nL); set(27,aL); set(26,nR); set(28,oneLeg?add(aR,[0,-0.25,0]):aR);
 return W;
}
const cases=[
 ["바로 선 자세",{},{rula:{ua:1,la:2,neck:1,trunk:1,legs:1},reba:{trunk:1,neck:1,legs:1,ua:1,la:2}}],
 ["몸통 30° 굽힘, 팔 60° 들고 팔꿈치 80°",{trunk:30,ua:60,elbow:80},{rula:{ua:3,la:1,trunk:3},reba:{trunk:3,ua:3,la:1}}],
 ["몸통 70° 굽힘, 목 25° 굽힘",{trunk:70,neck:25},{rula:{trunk:4,neck:3},reba:{trunk:4,neck:2}}],
 ["팔 머리 위 110°",{ua:110,elbow:20},{rula:{ua:4,la:2},reba:{ua:4,la:2}}],
 ["팔 30° 뒤로 폄",{ua:-30},{rula:{ua:2},reba:{ua:2}}],
 ["팔 45° 벌림 (2 + 벌림 1)",{abd:45},{rula:{ua:3},reba:{ua:3}}],
 ["무릎 45° 굽힘",{knee:45},{reba:{legs:2}}],
 ["무릎 90° 쪼그림",{knee:90,trunk:20},{reba:{legs:3}}],
 ["한 발 들기",{oneLeg:true},{rula:{legs:2},reba:{legs:2}}],
 ["목 15° 폄",{neck:-15},{rula:{neck:4},reba:{neck:2}}],
 ["손목 30° 꺾임",{elbow:80,ua:30,wrist:30},{rula:{wr:3},reba:{wr:2}}],
];
let bad=0;
for(const [name,pose,exp] of cases){ const W=body(pose); const A=pzAngles(W,"R"); const got={};
 for(const tool of Object.keys(exp)){ const {sc}=pzScores(A,tool,{}); for(const [k,v] of Object.entries(exp[tool])){ if(sc[k]!==v){ bad++; got[tool+"."+k]=`${sc[k]}≠${v}`; } } }
 console.log((Object.keys(got).length?"✗ ":"✓ ")+name.padEnd(28), `몸통 ${A.trunk.toFixed(0)} 목 ${A.neck.toFixed(0)} 상완 ${A.ua.toFixed(0)}/벌림 ${A.uaAbd.toFixed(0)} 팔꿈치 ${A.la.toFixed(0)} 손목 ${A.wr.toFixed(0)} 무릎 ${A.knee.toFixed(0)}`, Object.keys(got).length?JSON.stringify(got):"");
}
console.log("불일치",bad);
