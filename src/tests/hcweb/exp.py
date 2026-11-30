import asyncio,shutil,sys
from playwright.async_api import async_playwright
URL=sys.argv[1] if len(sys.argv)>1 else "file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
    for act,fn in [("xlsx","e.xlsx"),("docx","e.docx"),("hwpx","e.hwpx")]:
      if await pg.locator(f"[data-act='{act}']").count()==0: continue
      async with pg.expect_download() as d: await pg.click(f"[data-act='{act}']")
      shutil.copy(await (await d.value).path(),fn); print("saved",fn)
    print(errs); await b.close()
asyncio.run(main())
