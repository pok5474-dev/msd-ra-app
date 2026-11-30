import asyncio,json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
BREAK="""Object.defineProperty(window,'indexedDB',{get(){return {open(){throw new Error('blocked')}}}});
Storage.prototype.setItem=function(){throw new Error('blocked')};"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ctx=await b.new_context(viewport={"width":1280,"height":900},accept_downloads=True); pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    R["first"]=await pg.evaluate("[STORE.lv,STORE.ls,STORE.idb,STORE.kept,!!document.getElementById('nojs'), !!document.querySelector('.st-bar.warn')]")
    await pg.reload(); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    R["second"]=await pg.evaluate("[STORE.lv,STORE.kept,STORE.prev&&STORE.prev.n]")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await pg.wait_for_timeout(300)
    await pg.locator("#storecard").screenshot(path="storecard.png")
    async with pg.expect_download() as d: await pg.click("#storecard [data-act='backup']")
    await pg.evaluate("render()")
    R["afterbk"]=await pg.evaluate("[bkDays(), !!document.querySelector('.st-bar.warn')]")
    # 휴대폰 화면
    ph=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); q=await ph.new_page(); q.on("pageerror",lambda e:errs.append(str(e)))
    await q.goto(URL); await q.wait_for_function("window.__ready"); await q.wait_for_timeout(600)
    R["phone"]=await q.evaluate("[!!document.getElementById('fv'), !!document.querySelector('#fv .st-bar.warn'), document.querySelector('#fv .fv-body').scrollWidth, document.querySelector('#fv').clientWidth, document.documentElement.scrollWidth]")
    await q.screenshot(path="fv_strip.png")
    # 저장 불가 환경
    bad=await b.new_context(viewport={"width":390,"height":844}); await bad.add_init_script(BREAK); r=await bad.new_page(); r.on("pageerror",lambda e:errs.append("BAD:"+str(e))); r.on("dialog",lambda d:asyncio.ensure_future(d.dismiss()))
    await r.goto(URL); await r.wait_for_function("window.__ready",timeout=8000); await r.wait_for_timeout(600)
    R["bad"]=await r.evaluate("[STORE.lv, !!document.querySelector('#fv .st-bar.bad'), storageOK]")
    await r.screenshot(path="fv_bad.png")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
