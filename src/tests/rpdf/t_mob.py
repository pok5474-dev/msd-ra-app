import asyncio,json,subprocess,re
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); r={}
    for dev in ["iPhone 13","Pixel 7"]:
      ctx=await b.new_context(**p.devices[dev]); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      await pg.goto("http://localhost:8770/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
      c=pg.locator("[data-fvclose]")
      if await c.count(): await c.first.tap()
      await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render();window.print=()=>{window.__p=1}")
      await pg.wait_for_timeout(600)  # 저장·내보내기 화면이 한 번 더 그려지는 것 기다림
      btn=pg.locator("[data-rpdf]"); await btn.scroll_into_view_if_needed(); bb=await btn.bounding_box()
      await btn.tap(); await pg.wait_for_function("window.__p")
      vis=await pg.evaluate("getComputedStyle(document.getElementById('view')).display!=='none' && getComputedStyle(document.getElementById('rpdf')).display==='none'")
      await pg.screenshot(path=f"mob_{dev[:4]}.png")
      await pg.emulate_media(media="print"); vis2=await pg.evaluate("[getComputedStyle(document.getElementById('rpdf')).display, getComputedStyle(document.querySelector('header')).display]"); await pg.emulate_media(media="screen")
      r[dev]=dict(btn=[round(bb['width']),round(bb['height'])],screen_ok=vis,print=vis2,errs=errs); await ctx.close()
    print(json.dumps(r,ensure_ascii=False))
asyncio.run(main())
