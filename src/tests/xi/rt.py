import asyncio,shutil,json,openpyxl
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True,viewport={"width":1280,"height":900}); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    shutil.copy(await (await d.value).path(),"e.xlsx")
    wb=openpyxl.load_workbook("e.xlsx"); r=wb["RULA"]; rb=wb["REBA"]; n=wb["NLE"]
    print("RULA row2",[c.value for c in r[2]][:14]); print("NLE row2",[c.value for c in n[2]][:11])
    id1=r["A2"].value; id2=r["A3"].value
    for col,v in zip("DEFGHIJKLMN",[3,2,2,1,1,1,3,2,1,0,1]): r[f"{col}2"]=v
    r["C2"]="엑셀 수정 장면"; r["V2"]="김현장 · 2026-11-20"
    r["E3"]=9  # out of range
    last=r.max_row; r[f"A{last}"]="ZZ99"; r[f"D{last}"]=2
    nid=n["A2"].value
    for col,v in zip("CDEFGHIK",[17,40,70,50,30,2,"1~2시간","보통"]): n[f"{col}2"]=v
    rb["D2"]="abc"
    wb.save("m.xlsx")
    await pg.set_input_files("[data-xifile]","m.xlsx")
    await pg.wait_for_selector("#xi .xi-box")
    info=await pg.evaluate("({c:XI.changes.map(c=>({id:c.id,tool:c.tool,d:c.diffs.map(x=>x.k+':'+x.from+'>'+x.to),bl:c.blanks.map(x=>x.k),b:c.before,a:c.after})),e:XI.errors,u:XI.unknown})")
    print(json.dumps(info,ensure_ascii=False,indent=1))
    await pg.screenshot(path="pv_pc.png")
    await pg.set_viewport_size({"width":390,"height":844}); await pg.wait_for_timeout(200)
    print("phone overflow",await pg.evaluate("[document.querySelector('#xi .xi-body').scrollWidth,document.querySelector('#xi .xi-body').clientWidth]"))
    await pg.screenshot(path="pv_ph.png"); await pg.set_viewport_size({"width":1280,"height":900})
    await pg.click("[data-xiapply]")
    st=await pg.evaluate(f"(()=>{{const t=S.tasks.find(x=>x.id==='{id1}'),u=S.tasks.find(x=>x.id==='{nid}');return {{rula:t.rula,nle:u.nle,kg:u.kg,msg:S.ui.xiMsg,res:rula(t.rula).fin}}}})()")
    print(json.dumps(st,ensure_ascii=False))
    await pg.reload(); await pg.wait_for_function("window.__ready")
    print("persist",await pg.evaluate(f"S.tasks.find(x=>x.id==='{id1}').rula.via"))
    # undo flow (before reload undo is gone; test fresh)
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()")
    await pg.set_input_files("[data-xifile]","e.xlsx"); await pg.wait_for_selector("#xi .xi-box")
    print("revert visible",await pg.evaluate("document.querySelectorAll('#xi [data-xion]').length"))
    await pg.click("[data-xiclear]"); print("with clear",await pg.evaluate("document.querySelectorAll('#xi [data-xion]').length"))
    await pg.click("[data-xiapply]"); print("cleared via",await pg.evaluate(f"JSON.stringify(S.tasks.find(x=>x.id==='{id1}').rula)")); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.click("[data-xiundo]"); await pg.wait_for_timeout(300)
    print("after undo via",await pg.evaluate(f"S.tasks.find(x=>x.id==='{id1}').rula.via"), await pg.evaluate("S.ui.xiMsg"))
    print("errs",errs); await b.close()
asyncio.run(main())
