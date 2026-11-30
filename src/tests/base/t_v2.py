import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(); pg=await c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("(async()=>{ const o=JSON.parse(JSON.stringify(S)); o.schema=2; o.tbm=[{date:'2026-11-20',hz:[{}],photos:{}},{date:'2026-11-21',hz:[],photos:{}}]; o._saved=Date.now()+9000; await idbK('put',KEY,JSON.stringify(o)); localStorage.setItem(KEY,JSON.stringify(o)); })()")
    await pg.reload(); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(400)
    print(await pg.evaluate("(async()=>[S.schema, S.tbm.map(t=>t.id), (await snapList()).map(x=>x.label)])()"), errs); await b.close()
asyncio.run(main())
