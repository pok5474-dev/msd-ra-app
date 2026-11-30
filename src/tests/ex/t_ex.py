import asyncio,json,shutil
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    pc=await b.new_context(viewport={"width":1366,"height":900},accept_downloads=True); pg=await pc.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept("반장 이○○") if d.type=="prompt" else d.accept()))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    R["owners"]=await pg.evaluate("[...document.querySelectorAll('#icsWho option')].map(o=>o.textContent)")
    async with pg.expect_download() as d: await pg.click("[data-ics]")
    shutil.copy(await (await d.value).path(),"a.ics")
    ph=await (await b.new_context(viewport={"width":390,"height":844},accept_downloads=True)).new_page(); ph.on("pageerror",lambda e:errs.append(str(e))); ph.on("dialog",lambda d:asyncio.ensure_future(d.accept("반장 이○○") if d.type=="prompt" else d.accept()))
    await ph.goto("file:///home/claude/web/msd_ra_app_HC.html"); await ph.wait_for_function("window.__ready"); await ph.wait_for_timeout(300)
    R["bar"]=await ph.evaluate("[...document.querySelectorAll('#fv .fv-bar button')].map(b=>b.textContent)")
    R["ov"]=await ph.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv').clientWidth]")
    await ph.screenshot(path="fv_bar.png")
    await ph.click("[data-fbopen]"); await ph.fill("[data-fbk='text']","리프트 2번 잠금장치가 가끔 안 걸림"); await ph.select_option("[data-fbk='where']","H01"); await ph.click("[data-fbsave]")
    R["pending"]=await ph.evaluate("syPending().filter(k=>k.startsWith('feedback')).length")
    async with ph.expect_download() as d: await ph.click("[data-sysend]")
    shutil.copy(await (await d.value).path(),"fb.json")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(500)
    await pg.set_input_files("[data-syfile]","fb.json"); await pg.wait_for_selector("#sy .xi-box"); R["news"]=await pg.evaluate("SY.rows.length+'/'+SY.news.length"); await pg.click("[data-syapply]")
    await pg.evaluate("S.ui.mode='home';S.ui.tab='guide';render()"); R["home"]=await pg.evaluate("document.querySelector('.fb-box')?.textContent.slice(0,60)")
    await pg.screenshot(path="home_fb.png")
    n0=await pg.evaluate("S.opinions.length"); await pg.click("[data-fbop]"); R["op"]=[n0,await pg.evaluate("S.opinions.length"),await pg.evaluate("S.opinions[S.opinions.length-1].text")]
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
