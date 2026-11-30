import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for name,vp,mob in [("tab",{"width":1024,"height":1366},True),("pc",{"width":1440,"height":900},False)]:
      ctx=await b.new_context(viewport=vp,device_scale_factor=1.5 if mob else 1,is_mobile=mob,has_touch=mob); pg=await ctx.new_page()
      await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
      i=await pg.evaluate("S.tasks.findIndex(t=>t.id==='P11')")
      await pg.evaluate(f"S.ui.mode='msd';S.ui.tab='reba';render();pwOpen('reba',{i},'{'step' if mob else 'quick'}')")
      if mob:
        await pg.click("[data-pwopt='trunk|4']"); await pg.click("[data-pwnav='1']"); await pg.click("[data-pwopt='neck|2']"); await pg.click("[data-pwnav='1']")
        await pg.click("[data-pwopt='legs|1']"); await pg.click("[data-pwadj='legs|k2']")
      else:
        for sel in ["trunk|4","neck|2","legs|1","load|2","ua|3"]: await pg.click(f"[data-pwopt='{sel}']")
        await pg.click("[data-pwadj='legs|k2']")
      await pg.wait_for_timeout(300); await pg.screenshot(path=f"{name}.png")
    await b.close()
asyncio.run(main())
