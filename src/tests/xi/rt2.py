import asyncio,shutil,json,openpyxl,datetime
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True,viewport={"width":1280,"height":900}); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    shutil.copy(await (await d.value).path(),"e2.xlsx")
    wb=openpyxl.load_workbook("e2.xlsx"); w=wb["위험성평가"]
    rows={w[f"A{r}"].value:r for r in range(2,w.max_row+1)}
    r=rows["P04"]; w[f"W{r}"]="정비반장 박○○"; w[f"Y{r}"]=datetime.date(2026,11,24); w[f"Z{r}"]=1; w[f"AA{r}"]=2
    r=rows["H01"]; w[f"P{r}"]=2; w[f"X{r}"]="2026. 12. 3."; w[f"AA{r}"]=9
    r=rows["P02"]; w[f"X{r}"]="다음달"
    w[f"A{w.max_row+1}"]="H99"; w[f"T{w.max_row}"]="새 대책"
    wb.save("m2.xlsx")
    await pg.set_input_files("[data-xifile]","m2.xlsx"); await pg.wait_for_selector("#xi .xi-box")
    info=await pg.evaluate("({c:XI.changes.filter(c=>c.tool==='risk').map(c=>({id:c.id,d:c.diffs.map(x=>x.k+':'+x.from+'>'+x.to),b:c.before,a:c.after})),e:XI.errors,u:XI.unknown})")
    print(json.dumps(info,ensure_ascii=False,indent=1))
    await pg.screenshot(path="pv_risk.png")
    await pg.click("[data-xiapply]")
    print(await pg.evaluate("[S.risk.msd.P04.N,S.risk.msd.P04.P,S.risk.msd.P04.Q,S.risk.msd.P04.R,S.risk.other.find(o=>o.id==='H01').G,S.risk.other.find(o=>o.id==='H01').O, rStatus(riskRows().find(r=>r.id==='P04')), S.ui.xiMsg]"))
    print("errs",errs); await b.close()
asyncio.run(main())
