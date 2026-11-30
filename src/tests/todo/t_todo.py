import asyncio,json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    pc=await b.new_context(viewport={"width":1280,"height":900}); A=await pc.new_page(); A.on("pageerror",lambda e:errs.append(str(e)))
    await A.goto(URL); await A.wait_for_function("window.__ready"); await A.wait_for_timeout(400)
    await A.evaluate("S.ui.mode='home';S.ui.tab='guide';render()")
    R["cats"]=await A.evaluate("tdList().map(x=>x.l+':'+x.rows.map(r=>r.id).join(','))")
    await A.screenshot(path="home.png")
    await A.click(".td-it >> nth=0"); await A.wait_for_timeout(400)
    R["jump"]=await A.evaluate("[S.ui.tab, !!document.querySelector('tr.td-flash'), Math.round(document.querySelector('tr.td-flash')?.getBoundingClientRect().top||-1)]")
    await A.screenshot(path="jump.png")
    ph=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); B=await ph.new_page(); B.on("pageerror",lambda e:errs.append(str(e)))
    await B.goto(URL); await B.wait_for_function("window.__ready"); await B.wait_for_timeout(500)
    n0=await B.locator("#fv .fv-card").count()
    await B.click("#fv .td-chip >> nth=0"); await B.wait_for_timeout(200)
    n1=await B.locator("#fv .fv-card").count()
    R["fv"]=[n0,n1,await B.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv').clientWidth]")]
    await B.screenshot(path="fv_todo.png")
    await B.click("#fv .td-chip.on"); R["fvclear"]=await B.locator("#fv .fv-card").count()
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("errs",errs); await b.close()
asyncio.run(main())
