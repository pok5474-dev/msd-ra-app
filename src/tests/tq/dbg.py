import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pc=await b.new_context(viewport={"width":1280,"height":900}); B=await pc.new_page()
    B.on("pageerror",lambda e:print("ERR",e)); B.on("console",lambda m:print("CON",m.text)); B.on("dialog",lambda d:(print("DLG",d.message),asyncio.ensure_future(d.accept())))
    await B.goto("file:///home/claude/web/msd_ra_app_HC.html"); await B.wait_for_function("window.__ready"); await B.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
    print(await B.evaluate("document.querySelectorAll('[data-syfile]').length"))
    await B.set_input_files("[data-syfile]","tb.json"); await B.wait_for_timeout(1500)
    print(await B.evaluate("[!!SY, !!document.querySelector('#sy .xi-box'), SY&&SY.news.length, SY&&SY.rows.length, getComputedStyle(document.getElementById('sy')).display]"))
    await b.close()
asyncio.run(main())
