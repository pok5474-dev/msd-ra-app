p='/home/claude/web/msd_ra_app.html'; s=open(p).read()
js=open('/home/claude/exp/nlewiz.js').read().rstrip('\n'); css=open('/home/claude/exp/nlewiz.css').read().rstrip('\n')
A='// ── ⑥ NLE 안내 입력 (NW)'
if A in s: a=s.index(A); b=s.index('/*NW-END*/')+len('/*NW-END*/'); s=s[:a]+js+s[b:]
else: a=s.index('/*DEPLOY-END*/')+len('/*DEPLOY-END*/'); s=s[:a]+'\n'+js+s[a:]
if '/*NW-CSS*/' in s: a=s.index('/*NW-CSS*/'); b=s.index('/*NW-CSS-END*/'); s=s[:a]+'/*NW-CSS*/'+css+s[b:]
else: s=s.replace('</style>','/*NW-CSS*/'+css+'/*NW-CSS-END*/\n</style>',1)
old='return `<tr><td class="auto b">${t.id}</td><td class="auto l">${esc(t.name)}</td><td class="auto">${esc(t.kg??"")}</td>'
new='return `<tr><td class="auto b">${t.id}<button class="nwbtn noprint ${t.nle&&t.nle.via==="안내 입력"?"done":""}" data-nwopen="${i}">${t.nle&&t.nle.via==="안내 입력"?"안내 ✓ 다시":"안내 따라 입력"}</button></td><td class="auto l">${esc(t.name)}</td><td class="auto">${esc(t.kg??"")}</td>'
if new not in s:
    assert s.count(old)==1; s=s.replace(old,new)
def rep(old,new):
    global s
    if new in s or old not in s: return
    assert s.count(old)==1,(old[:60],s.count(old)); s=s.replace(old,new)
rep('if(p==="NLE"){const r=t.nle&&nle(t.nle,t.kg);return r&&r.LI!=null?`NLE LI ${fmt(r.LI)} / ${r.lv}`:"";}','if(p==="NLE"){const r=nleJob(t);return r&&r.LI!=null?`NLE ${r.cli?"CLI":"LI"} ${fmt(r.LI)} / ${r.lv}`:"";}')
rep('ts.filter(t=>t.nle&&nle(t.nle,t.kg)).map(t=>{const r=nle(t.nle,t.kg);return [t.id,t.name,"NLE",`${v(t.kg)}kg`,`LI ${fmt(r.LI)}`,`RWL ${fmt(r.RWL)}kg`,r.lv]}));',
    'ts.filter(t=>t.nle&&nleJob(t)).map(t=>{const r=nleJob(t);return [t.id,t.name,r.cli?`NLE 복합 (들기 ${r.n}개)`:"NLE",`${v(t.kg)}kg`,`${r.cli?"CLI":"LI"} ${fmt(r.LI)}`,`RWL ${fmt(r.RWL)}kg${r.cli?" (주 들기)":""}`,r.lv]}));')
rep('<td class="auto ${lvc}" style="min-width:120px">${r.lv||""}</td>','<td class="auto ${lvc}" style="min-width:120px">${r.lv||""}${(()=>{ const j=(t.nle&&(t.nle.sub||[]).length)?nleJob(t):null; return j?`<b class="cli-note">복합 ${j.n}개 · CLI ${j.LI==null?"계산 전":fmt(j.LI)}${j.LI!=null?" — "+esc(j.lv):""}</b>`:""; })()}</td>')
# 엑셀: 복합 들기 시트 (웹앱 계산값)
rep(' sh.unshift(["사용 안내",xlGuide(),{}]);',' { const mt=validTasks().filter(t=>t.nle&&(t.nle.sub||[]).length); if(mt.length){ const rr=x=>isNum(x)&&Number.isFinite(Number(x))?Math.round(x*1000)/1000:"∞"; const rows=[["작업 ID","단위작업명","순서(STLI 큰 순)","들기","중량(kg)","H","V","D","A","빈도(회/분)","손잡이","FIRWL","STRWL","FILI","STLI","CLI 증분","CLI","판정"]]; mt.forEach(t=>{ const j=nleJob(t); if(!j||!j.C){ rows.push([t.id,t.name,"","입력 중","","","","","","","","","","","","","",j?j.lv:""]); return; } j.C.list.forEach((L,k)=>rows.push([t.id,t.name,k+1,L.x.name||"",L.x.kg,L.x.H,L.x.V,L.x.D,L.x.A,L.x.F,L.x.coup||"",rr(L.FIRWL),rr(L.STRWL),rr(L.FILI),rr(L.STLI),k?rr(L.inc):"",k?"":rr(j.C.CLI),k?"":j.C.lv])); }); rows.push(["","※ 웹앱 계산값 — NIOSH Pub. 94-110(2021) §2.4 복합 들기 지수. 누적 빈도 FM은 주 들기의 작업시간 구분, 더해지는 들기의 V 사용."]); sh.push(["NLE 복합",rows,{}]); } }\n sh.unshift(["사용 안내",xlGuide(),{}]);')
open(p,'w').write(s); print('nw injected')
