import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); pg=await c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready"); await pg.evaluate("fvClose()")
    await pg.evaluate("S.ui.mode='msd';S.ui.tab='symp';render()"); await pg.click("[data-tyopen]")
    async def sheet(has,parts=(),sev=None,long=None,often=None):
      await pg.click(f"[data-tyhas='{1 if has else 0}']")
      if has:
        for j in parts: await pg.click(f"[data-typart='{j}']")
        await pg.click(f"[data-tysev='{sev}']"); await pg.click(f"[data-tylong='{long}']"); await pg.click(f"[data-tyoften='{often}']")
      await pg.click("[data-tynext]")
    await sheet(False); await sheet(True,(4,),2,1,1)  # 허리 심함 1주이상 → 통증호소
    await sheet(True,(1,3),1,0,1)  # 중간 + 빈도 → 관리대상
    await sheet(True,(3,),0,1,1)   # 약함 → 증상자만
    await sheet(True,(0,),1,0,0); await pg.click("[data-tyundo]")  # 되돌리기
    R["sum"]=await pg.evaluate("[TY.n,TY.sym,TY.mgmt,TY.pain,TY.parts]")
    R["ov"]=await pg.evaluate("[document.querySelector('#ty .nw-body').scrollWidth,document.querySelector('#ty .nw-body').clientWidth]")
    await pg.screenshot(path="ty.png")
    await pg.click("[data-tyapply='set']")
    R["symp"]=await pg.evaluate("S.symp[S.procs[0].id]")
    R["keys"]=await pg.evaluate("(JSON.stringify(S).match(/\"(sev|often|long)\":[^,}]{0,30}/g)||[]).slice(0,5)")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
