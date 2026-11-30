import asyncio, json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.evaluate("fvClose()"); await pg.evaluate("localStorage.clear()")
    await pg.evaluate("S.ui.mode='msd';S.ui.tab='rula';render()")
    i=await pg.evaluate("S.tasks.findIndex(t=>t.id==='P04')")
    await pg.click(f"[data-pwopen='rula:{i}']"); await pg.wait_for_timeout(200)
    await pg.fill("[data-pwf='scene']","언더커버 볼트 풀 때"); await pg.fill("[data-pwf='who']","이○○")
    await pg.click("[data-pwph]"); await pg.screenshot(path="s0_info.png")
    await pg.click("[data-pwph]")
    # ua=3 + abducted -> 4
    await pg.click("[data-pwopt='ua|3']"); await pg.click("[data-pwadj='ua|ab']"); await pg.screenshot(path="s1_ua.png",full_page=False)
    await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwopt='la|2']"); await pg.click("[data-pwadj='la|mid']"); await pg.screenshot(path="s2_la.png"); await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwopt='wr|3']"); await pg.screenshot(path="s3_wr.png"); await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwopt='wt|1']"); await pg.wait_for_timeout(400)
    await pg.click("[data-pwopt='mA|1']"); await pg.wait_for_timeout(400)
    await pg.screenshot(path="s5_fA.png")
    await pg.click("[data-pwopt='fA|2']"); await pg.wait_for_timeout(400)
    await pg.click("[data-pwopt='neck|3']"); await pg.click("[data-pwadj='neck|tw']"); await pg.screenshot(path="s6_neck.png"); await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwopt='trunk|3']"); await pg.screenshot(path="s7_trunk.png"); await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwopt='legs|1']"); await pg.wait_for_timeout(400)
    await pg.screenshot(path="s9_mB.png")
    await pg.click("[data-pwsame='mB']"); await pg.wait_for_timeout(200)
    await pg.click("[data-pwsame='fB']"); await pg.wait_for_timeout(200)
    await pg.screenshot(path="s11_res.png",full_page=False)
    st=await pg.evaluate("PW&&PW.step")
    await pg.click("[data-pwsave]"); await pg.wait_for_timeout(300)
    r=await pg.evaluate(f"(()=>{{const t=S.tasks[{i}];return {{rula:t.rula,res:rula(t.rula)}}}})()")
    # quick mode on REBA P05
    j=await pg.evaluate("S.tasks.findIndex(t=>t.id==='P05')")
    await pg.evaluate("S.ui.tab='reba';render()")
    await pg.click(f"[data-pwopen='reba:{j}']"); await pg.click("[data-pwmode]"); await pg.wait_for_timeout(200)
    await pg.screenshot(path="q0_quick.png")
    for sel in ["trunk|3","neck|2","legs|2","load|1","ua|2","la|2","wr|2","coup|1"]:
        await pg.click(f"[data-pwopt='{sel}']")
    await pg.click("[data-pwadj='legs|k2']"); await pg.click("[data-pwadj='trunk|tw']")
    await pg.click("[data-pwopt='act|st']"); await pg.click("[data-pwopt='act|rp']")
    await pg.evaluate("document.querySelector('#pw .pw-body').scrollTop=99999"); await pg.screenshot(path="q1_quick_end.png")
    await pg.click("[data-pwsave]"); await pg.wait_for_timeout(300)
    r2=await pg.evaluate(f"(()=>{{const t=S.tasks[{j}];return {{reba:t.reba,res:reba(t.reba)}}}})()")
    await pg.evaluate("S.ui.tab='rula';render()"); await pg.screenshot(path="tab_rula.png")
    print(json.dumps({"step":st,"rula":{k:v for k,v in r["rula"].items() if k!="pick"},"res":r["res"],"reba":{k:v for k,v in r2["reba"].items() if k!="pick"},"res2":r2["res"]},ensure_ascii=False)); print("errs",errs)
    await b.close()
asyncio.run(main())
