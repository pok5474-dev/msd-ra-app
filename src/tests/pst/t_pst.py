import asyncio,json,base64
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ctx=await b.new_context(viewport={"width":1366,"height":900}); pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='part';render()")
    async with ctx.expect_page() as np: await pg.click("[data-pst='proc']")
    w=await np.value; await w.wait_for_load_state(); await w.evaluate("window.print=()=>{}")
    R["procPages"]=await w.evaluate("document.querySelectorAll('section').length"); R["qrs"]=await w.evaluate("document.querySelectorAll('.qr svg').length")
    await w.set_viewport_size({"width":1123,"height":794}); await w.screenshot(path="post_proc.png"); await w.close()
    async with ctx.expect_page() as np: await pg.click("[data-qrprint]")
    w=await np.value; await w.wait_for_load_state(); await w.screenshot(path="qr_sheet.png",full_page=True)
    svg=await w.evaluate("document.querySelector('.s svg').outerHTML"); open("q.svg","w").write(svg); await w.close()
    # 서명
    await pg.click("[data-sgshare]"); await pg.fill("[data-sgname]","박○○")
    box=await pg.locator("#sg canvas").bounding_box()
    await pg.mouse.move(box["x"]+40,box["y"]+60); await pg.mouse.down()
    for i in range(12): await pg.mouse.move(box["x"]+40+i*25,box["y"]+60+(20 if i%2 else -10))
    await pg.mouse.up(); await pg.click("[data-sgsave]")
    await pg.fill("[data-sgname]","김○○"); await pg.click("[data-sgsave]")  # 서명 없이 → 경고
    R["signs"]=await pg.evaluate("(S.shares[0].signs||[]).map(x=>[x.name,x.img.length])")
    await pg.screenshot(path="sign.png"); await pg.click("#sg [data-sgx]")
    # 해시 경로 (휴대폰)
    ph=await (await b.new_context(viewport={"width":390,"height":844})).new_page(); ph.on("pageerror",lambda e:errs.append(str(e)))
    await ph.goto("file:///home/claude/web/msd_ra_app_HC.html#proc-C02"); await ph.wait_for_function("window.__ready"); await ph.wait_for_timeout(400)
    R["route"]=await ph.evaluate("[!!document.getElementById('fv'), FV.proc, location.hash]")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
