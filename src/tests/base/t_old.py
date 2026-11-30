import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); errs=[]; R={}
    for name in ["msd_ra_app.html","msd_ra_app_SIM.html","msd_ra_app_HC.html"]:
      c=await b.new_context(viewport={"width":1280,"height":900}); pg=await c.new_page(); pg.on("pageerror",lambda e,n=name:errs.append(n+":"+str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
      await pg.goto("file:///home/claude/web/"+name); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
      await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(200)
      await pg.set_input_files("[data-import]","/home/claude/hcweb/hc_state.json"); await pg.wait_for_timeout(700)
      R[name]=await pg.evaluate("(async()=>[S.schema, S.tasks.length, (await snapList()).map(x=>x.label), document.querySelectorAll('.warn').length])()")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
