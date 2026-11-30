import asyncio, json, zipfile, io
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    await pg.fill("[data-k='risk.msd.P04.P']","2026-11-20"); await pg.press("[data-k='risk.msd.P04.P']","Tab")
    await pg.wait_for_timeout(800)
    await pg.reload(); await pg.wait_for_function("window.__ready")
    r=await pg.evaluate("[S.risk.msd.P04.P, Object.keys(S.risk.photos).length, (S.risk.photos.P04.after||'').length, rStatus(riskRows().find(r=>r.id==='P04'))]")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    dl=await d.value; path=await dl.path(); z=zipfile.ZipFile(path); names=[n for n in z.namelist() if 'sheet' in n]
    wb=z.read('xl/workbook.xml').decode()
    import re; sheets=re.findall(r'name="([^"]+)"',wb)
    async with pg.expect_download() as d2: await pg.click("[data-act='backup']")
    bk=json.load(open(await (await d2.value).path()))
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
    await pg.click("[data-act='hcinit']"); r2=await pg.evaluate("S.risk.msd.P04.P||'none'")
    # print summary to pdf
    await pg.evaluate("S.ui.mode='out';S.ui.tab='summary';render()"); await pg.pdf(path="sum.pdf",format="A4",landscape=True,print_background=True)
    print(r, sheets, len(bk['risk']['photos']), r2, errs)
    await b.close()
asyncio.run(main())
