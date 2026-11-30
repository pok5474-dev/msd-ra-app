import asyncio,json,shutil
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
PHOTO="/home/claude/fv/a_list.png"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ph=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,accept_downloads=True); A=await ph.new_page(); A.on("pageerror",lambda e:errs.append("A:"+str(e)))
    A.on("dialog",lambda d:asyncio.ensure_future(d.accept("정비반장 이○○") if d.type=="prompt" else d.accept()))
    pc=await b.new_context(viewport={"width":1280,"height":900},accept_downloads=True); B=await pc.new_page(); B.on("pageerror",lambda e:errs.append("B:"+str(e)))
    B.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    for pg in (A,B): await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
    # 휴대폰: 현장 보기에서 P04 대책 탭 입력 (UI)
    await A.click("[data-fvitem='P04']"); await A.click("[data-fvtab='meas']")
    inp=A.locator("[data-fvk$='.N']").first; await inp.fill("정비반장 이○○ (휴대폰)"); await inp.dispatch_event("change")
    await A.evaluate("setP('risk.msd.P04.O','2026-12-05'); save()")
    await A.click("[data-fvtab='photo']"); await A.set_input_files("[data-fvphoto='P04|after']:not([capture])",PHOTO); await A.wait_for_timeout(800)
    await A.evaluate("S.tasks.find(t=>t.id==='P05').rula=Object.assign({},S.tasks.find(t=>t.id==='P05').rula,{ua:3,la:2}); save()")
    await A.evaluate("S.ui.myCode='M'; const id=newId('h'); S.risk.other.push({id,proc:S.procs[0].id,task:'휴대폰에서 추가한 위험',cause:'바닥 오일',G:2,H:3}); save()")
    await A.wait_for_timeout(50)
    # PC: 같은 칸(P04 목표일)을 나중에 고침 + 다른 칸
    await B.evaluate("setP('risk.msd.P04.O','2026-12-20'); save()")
    await A.click("[data-fvlist]") if await A.locator("[data-fvlist]").count() else None
    await A.evaluate("fvRender(true)")
    R["pending"]=await A.evaluate("[syPending().length, !!document.querySelector('#fv .st-bar.sy')]")
    await A.screenshot(path="phone_pending.png")
    async with A.expect_download() as d: await A.click("#fv [data-sysend]")
    dl=await d.value; shutil.copy(await dl.path(),"chg.json"); R["fname"]=dl.suggested_filename
    R["afterSend"]=await A.evaluate("[syPending().length, !!document.querySelector('#fv .st-bar.sy')]")
    P=json.load(open("chg.json")); R["file"]={"items":len(P["items"]),"els":list(P["els"].keys()),"kb":len(open("chg.json").read())//1024}
    # PC 받기
    await B.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await B.wait_for_timeout(200)
    await B.set_input_files("[data-syfile]","chg.json"); await B.wait_for_selector("#sy .xi-box")
    R["preview"]=await B.evaluate("({rows:SY.rows.map(r=>[r.who,r.what,r.on]),news:SY.news.map(x=>x.id+':'+x.name)})")
    await B.screenshot(path="pc_preview.png")
    await B.click("[data-syapply]")
    R["applied"]=await B.evaluate("({N:S.risk.msd.P04.N,O:S.risk.msd.P04.O,ph:!!(S.risk.photos.P04||{}).after,rula:[S.tasks.find(t=>t.id==='P05').rula.ua,S.tasks.find(t=>t.id==='P05').rula.la],newRisk:S.risk.other.filter(o=>o.id.startsWith('M-')).map(o=>o.id+':'+o.task),mtKept:S._mt['risk.msd.P04.N']<Date.now()-50,msg:S.ui.syMsg})")
    await B.set_input_files("[data-syfile]","chg.json"); await B.wait_for_selector("#sy .xi-box")
    R["again"]=await B.evaluate("[SY.rows.length,SY.news.length]"); await B.click("#sy [data-syx]")
    await B.click("[data-syundo]"); await B.wait_for_timeout(200)
    R["undo"]=await B.evaluate("[S.risk.msd.P04.N, S.risk.other.some(o=>o.id.startsWith('M-'))]")
    R["snaps"]=await B.evaluate("(async()=>(await snapList()).map(x=>x.label))()")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
