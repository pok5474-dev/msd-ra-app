import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    pg=await (await b.new_context(viewport={"width":1366,"height":900})).new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto("file:///home/claude/web/msd_ra_app.html"); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
    R["tplButtons"]=await pg.evaluate("[...document.querySelectorAll('[data-tpl]')].map(b=>b.textContent)")
    await pg.screenshot(path="home_empty.png")
    await pg.click("[data-tpl='auto']"); await pg.wait_for_timeout(300)
    R["auto"]=await pg.evaluate("({procs:S.procs.length,tasks:S.tasks.length,other:S.risk.other.length,targets:S.targets.length,msdK:Object.keys(S.risk.msd).length,anyScore:S.tasks.some(t=>t.A||t.B||t.pre)||S.risk.other.some(o=>o.G||o.H),names:JSON.stringify(S).includes('○○'),tab:S.ui.tab,site:S.site.name,K0:S.risk.other[0].K})")
    for k in ["mfg","hosp"]:
      await pg.evaluate("S=BLANK();migrate();save();S.ui.mode='home';S.ui.tab='guide';render()"); await pg.click(f"[data-tpl='{k}']"); await pg.wait_for_timeout(200)
      R[k]=await pg.evaluate("({depts:S.depts.length,procs:S.procs.length,tasks:S.tasks.length,other:S.risk.other.length,people:/[가-힣]○○/.test(JSON.stringify({d:S.depts,p:S.procs,t:S.tasks,o:S.risk.other})),score:S.tasks.some(t=>t.A||t.B),meet:S.meetings.length,tbm:S.tbm.length})")
    # 정기평가: HC 백업 불러와 일부 완료 처리 후 시작
    await pg.evaluate("S=BLANK();migrate();save();S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await pg.wait_for_timeout(300)
    await pg.set_input_files("[data-import]","/home/claude/outputs/HC-SH-2026-001_현장배포용_백업.json"); await pg.wait_for_timeout(700)
    await pg.evaluate("setP('risk.msd.P04.P','2026-11-20'); const i=S.risk.other.findIndex(o=>o.id==='H01'); setP('risk.other.'+i+'.P','2026-11-15'); save(); S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true}; render()")
    print("DBG",await pg.evaluate("[hasData(S), S.ui.tab, !!document.getElementById('cycYear'), (HOOK.data||[]).map(h=>h[0]), ERRS.slice(0,2)]"))
    R["plan"]=await pg.evaluate("(()=>{const P=cycPlan(); return [P.done.length,P.open.length,P.mt,P.op,P.sh,P.tb]})()")
    await pg.fill("#cycYear","2027"); await pg.click("[data-cycgo]"); await pg.wait_for_timeout(400)
    R["after"]=await pg.evaluate("""({cycle:S.cycle.year,kind:S.site.kind,hist:S.history.map(h=>h.year),P04:[S.risk.msd.P04.K||'',S.risk.msd.P04.prevs&&S.risk.msd.P04.prevs[0].year],H01:(o=>[o.G,o.H,o.K||'',o.prevs&&o.prevs.length])(S.risk.other.find(o=>o.id==='H01')),carry:Object.values(S.risk.msd).filter(m=>m.carry).length,
      arch:Object.fromEntries(Object.entries(S.archive[2026]||{}).map(([k,v])=>[k,v.length])),left:[S.meetings.length,S.opinions.length,S.shares.length,S.tbm.length],
      todo:tdList().map(x=>x.k+':'+x.rows.length), unseen:S.tasks.filter(t=>!cycSeen(t.id)).length})""")
    await pg.evaluate("S.ui.mode='home';S.ui.tab='guide';render()"); await pg.screenshot(path="home_cyc.png")
    ph=await (await b.new_context(viewport={"width":390,"height":844})).new_page(); ph.on("pageerror",lambda e:errs.append(str(e)))
    st=await pg.evaluate("JSON.stringify(S)")
    await ph.goto("file:///home/claude/web/msd_ra_app.html"); await ph.wait_for_function("window.__ready"); await ph.evaluate("s=>{S=JSON.parse(s);migrate();save();fvOpen();}",st); await ph.wait_for_timeout(200)
    await ph.click("[data-fvitem='P04']"); await ph.click("[data-fvtab='meas']"); await ph.screenshot(path="fv_cyc.png")
    await ph.click("[data-cycseen='P04']"); R["seen"]=await ph.evaluate("cycSeen('P04')")
    await ph.evaluate("setP('tasks.'+S.tasks.findIndex(t=>t.id==='P05')+'.A',3);save()"); R["seenByEdit"]=await ph.evaluate("cycSeen('P05')")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
