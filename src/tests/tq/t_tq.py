import asyncio,json,shutil
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ph=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,accept_downloads=True); A=await ph.new_page(); A.on("pageerror",lambda e:errs.append("A:"+str(e)))
    A.on("dialog",lambda d:asyncio.ensure_future(d.accept("정비반장 이○○") if d.type=="prompt" else d.accept()))
    await A.goto(URL); await A.wait_for_function("window.__ready"); await A.wait_for_timeout(300)
    R["schema"]=await A.evaluate("[S.schema, (S.tbm||[]).map(t=>t.id)]")
    await A.click("#fv [data-tqopen]"); await A.wait_for_selector("#tq")
    await A.select_option("#tq [data-tqk='proc']",index=2); await A.wait_for_timeout(150)
    R["picked"]=await A.evaluate("[TQ.proc, Object.keys(TQ.sel).length, document.querySelectorAll('#tq .tq-it').length]")
    await A.fill("#tq [data-tqk='n']","4"); await A.fill("#tq [data-tqk='work']","언더커버 탈거 2대")
    await A.set_input_files("#tq [data-tqph]:not([capture])","/home/claude/fv/a_list.png"); await A.wait_for_timeout(700)
    R["ov"]=await A.evaluate("[document.querySelector('#tq .nw-body').scrollWidth,document.querySelector('#tq .nw-body').clientWidth]")
    await A.screenshot(path="tq.png")
    await A.click("#tq [data-tqsave]"); await A.wait_for_timeout(200)
    R["saved"]=await A.evaluate("(()=>{const t=S.tbm[S.tbm.length-1]; return {id:t.id,proc:t.proc,n:t.n,hz:t.hz.map(h=>h.link),ph:!!t.photos.p1,via:t.via}})()")
    async with A.expect_download() as d: await A.click("#fv [data-sysend]")
    shutil.copy(await (await d.value).path(),"tb.json")
    pc=await b.new_context(viewport={"width":1280,"height":900}); B=await pc.new_page(); B.on("pageerror",lambda e:errs.append("B:"+str(e))); B.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await B.goto(URL); await B.wait_for_function("window.__ready"); await B.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await B.wait_for_timeout(600)
    await B.set_input_files("[data-syfile]","tb.json"); await B.wait_for_selector("#sy .xi-box"); print("DBG",await B.evaluate("[!!SY, !!document.getElementById('sy'), document.querySelectorAll('[data-syfile]').length, ERRS.slice(0,2)]"), errs)
    R["pcnews"]=await B.evaluate("[SY.news.map(x=>x.k), SY.rows.length]")
    await B.click("[data-syapply]")
    R["pctbm"]=await B.evaluate("[S.tbm.length, S.tbm[S.tbm.length-1].via]")
    await B.evaluate("S.ui.mode='ra';S.ui.tab='tbm';S.ui.tbmSel=S.tbm.length-1;render()"); await B.screenshot(path="pc_tbm.png")
    await B.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await B.wait_for_timeout(600)
    R["ph0"]=await B.evaluate("phStats()")
    await B.click("[data-phshrink]"); await B.wait_for_timeout(2500)
    R["ph1"]=await B.evaluate("[phStats(), S.ui.phMsg]")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
