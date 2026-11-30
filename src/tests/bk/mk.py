import asyncio,shutil,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(accept_downloads=True); pg=await c.new_page()
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='home';S.ui.tab='guide';delete S._sync;save()")
    async with pg.expect_download() as d: await pg.evaluate("document.querySelector('[data-act=\"backup\"]')?document.querySelector('[data-act=\"backup\"]').click():(S.ui.mode='out',S.ui.tab='data',render(),document.querySelector('[data-act=\"backup\"]').click())")
    shutil.copy(await (await d.value).path(),"/home/claude/outputs/HC-SH-2026-001_현장배포용_백업.json"); await b.close()
asyncio.run(main())
