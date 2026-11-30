import asyncio,json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={"ov":[]}; errs=[]
    ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(400)
    await pg.click("[data-fvitem='P05']"); await pg.screenshot(path="fv_eval.png")
    await pg.click("#fv [data-nwopen]"); await pg.wait_for_selector("#nw")
    async def ov(tag):
      R["ov"].append([tag]+await pg.evaluate("[document.querySelector('#nw .nw-body').scrollWidth,document.querySelector('#nw .nw-body').clientWidth]"))
    await pg.fill("[data-nwk='kg']","15"); await ov("kg"); await pg.screenshot(path="s0.png"); await pg.click("[data-nwgo='1']")
    await pg.click("[data-nwset='H|40']"); await ov("H"); await pg.screenshot(path="s1.png"); await pg.click("[data-nwgo='1']")
    await pg.fill("[data-nwk='V']","30"); await ov("V"); await pg.click("[data-nwgo='1']")
    await pg.fill("[data-nwk='dest']","110"); await ov("D"); await pg.screenshot(path="s3.png"); await pg.click("[data-nwgo='1']")
    await pg.click("[data-nwset='A|45']"); await ov("A"); await pg.screenshot(path="s4.png"); await pg.click("[data-nwgo='1']")
    await pg.fill("[data-nwk='cnt']","120"); await pg.fill("[data-nwk='mins']","240"); await pg.click("[data-nwset='dur|1~2시간']"); await ov("F"); await pg.screenshot(path="s5.png"); await pg.click("[data-nwgo='1']")
    await pg.click("[data-nwset='coup|보통']"); await ov("coup"); await pg.screenshot(path="s6.png"); await pg.click("[data-nwgo='1']")
    await pg.fill("[data-nwk='scene']","부품 상자를 바닥에서 들어 선반에 올림"); await pg.fill("[data-nwk='who']","이○○")
    await ov("fin"); await pg.screenshot(path="s7.png")
    await pg.click("[data-nwsave]"); await pg.wait_for_timeout(300)
    R["saved"]=await pg.evaluate("(()=>{const t=S.tasks.find(x=>x.id==='P05'); const r=nle(t.nle,t.kg); return {nle:t.nle,kg:t.kg,RWL:+r.RWL.toFixed(3),LI:+r.LI.toFixed(3),lv:r.lv}})()")
    R["fvdet"]=await pg.evaluate("document.querySelector('#fv .fv-3b [data-nwopen] span').textContent")
    pc=await b.new_context(viewport={"width":1280,"height":900}); q=await pc.new_page(); q.on("pageerror",lambda e:errs.append(str(e)))
    await q.goto(URL); await q.wait_for_function("window.__ready"); await q.evaluate("S.ui.mode='msd';S.ui.tab='nle';render()")
    R["pcbtn"]=await q.locator(".nwbtn").count(); await q.click(".nwbtn >> nth=0"); R["pcopen"]=await q.evaluate("!!document.getElementById('nw')")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
