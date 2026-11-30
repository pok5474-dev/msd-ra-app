import asyncio,json,shutil
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    c=await b.new_context(viewport={"width":1280,"height":900},accept_downloads=True); pg=await c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='reg';render()"); await pg.click("[data-lawadd]")
    await pg.fill("[data-k='lawlog.0.what']","위험성 등급 기준"); await pg.dispatch_event("[data-k='lawlog.0.what']","change")
    await pg.fill("[data-k='lawlog.0.change']","상 기준 13점 이상 → 12점 이상"); await pg.dispatch_event("[data-k='lawlog.0.change']","change")
    R["law"]=await pg.evaluate("S.lawlog"); await pg.locator("h3:has-text('기준·제도 변경 기록')").scroll_into_view_if_needed(); await pg.screenshot(path="law.png")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await pg.click("[data-simple]")
    R["simple"]=await pg.evaluate("[S.ui.simple, document.body.classList.contains('simple')]"); await pg.screenshot(path="simple.png")
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()"); R["ratabs"]=await pg.evaluate("[...document.querySelectorAll('#tabs button[data-go]')].map(b=>b.textContent)")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); R["multiHidden"]=await pg.evaluate("getComputedStyle(document.querySelector('.multi-sec')).display")
    await pg.click("[data-simple]") if await pg.locator("[data-simple]").count() else await pg.evaluate("S.ui.simple=false;render()")
    await pg.evaluate("S.ui.simple=false;save();render()")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    shutil.copy(await (await d.value).path(),"x.xlsx")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
