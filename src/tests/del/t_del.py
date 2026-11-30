import asyncio,json,shutil
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    A=await (await b.new_context(accept_downloads=True)).new_page(); A.on("pageerror",lambda e:errs.append("A:"+str(e))); A.on("dialog",lambda d:asyncio.ensure_future(d.accept("반장 이○○") if d.type=="prompt" else d.accept()))
    B=await (await b.new_context(accept_downloads=True,viewport={"width":1280,"height":900})).new_page(); B.on("pageerror",lambda e:errs.append("B:"+str(e))); B.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    for pg in (A,B): await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.evaluate("fvClose&&document.getElementById('fv')&&fvClose()")
    # 휴대폰(A): 기타 위험 H10 삭제(UI 버튼 경로 대신 데이터 조작 후 저장), TBM 추가 후 삭제, 작업 T 추가 후 그대로
    await A.evaluate("S.risk.other.splice(S.risk.other.findIndex(o=>o.id==='H10'),1); save()")
    await A.evaluate("const i=S.tasks.findIndex(t=>t.id==='P11'); S.tasks.splice(i,1); save()")
    await A.evaluate("setP('risk.msd.P04.N','휴대폰 담당'); save()")
    R["pendingA"]=await A.evaluate("syPending().filter(k=>k.startsWith('삭제:'))")
    await A.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await A.wait_for_timeout(300)
    async with A.expect_download() as d: await A.click("[data-sysend]")
    shutil.copy(await (await d.value).path(),"d.json"); R["file_dels"]=json.load(open("d.json")).get("dels")
    # PC(B): H10을 휴대폰 삭제 이후에 고침 → 기본 제외되어야 함
    await B.evaluate("setP('risk.other.'+S.risk.other.findIndex(o=>o.id==='H10')+'.N','PC가 나중에 고침'); save()")
    await B.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await B.wait_for_timeout(600)
    await B.set_input_files("[data-syfile]","d.json"); await B.wait_for_selector("#sy .xi-box")
    R["preview"]=await B.evaluate("SY.dels.map(d=>[d.k,d.on,d.who])")
    await B.screenshot(path="pv.png")
    await B.click("[data-syapply]")
    R["after"]=await B.evaluate("[S.tasks.some(t=>t.id==='P11'), !!S.risk.msd.P11, S.risk.other.some(o=>o.id==='H10'), S.risk.msd.P04.N, S.ui.syMsg]")
    await B.click("[data-syundo]"); await B.wait_for_timeout(200)
    R["undo"]=await B.evaluate("[S.tasks.some(t=>t.id==='P11'), !!S.risk.msd.P11]")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
