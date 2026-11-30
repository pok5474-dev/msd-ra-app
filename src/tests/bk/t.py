import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(viewport={"width":390,"height":844}); pg=await c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("http://localhost:8766/"); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    await pg.set_input_files("#fv [data-dpimport]","/home/claude/outputs/HC-SH-2026-001_현장배포용_백업.json"); await pg.wait_for_timeout(800)
    print(await pg.evaluate("[S.site.name,S.schema,document.querySelectorAll('#fv .fv-card').length,Object.keys(S.risk.photos).length]"),errs); await b.close()
asyncio.run(main())
