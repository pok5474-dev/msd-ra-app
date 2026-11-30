import asyncio,json,shutil
from playwright.async_api import async_playwright
MOCK="window.showDirectoryPicker=async()=>navigator.storage.getDirectory();"
U="http://localhost:8770/msd_ra_app_HC.html"; UD="/tmp/abprof"
async def open_ctx(p):
  c=await p.chromium.launch_persistent_context(UD,viewport={"width":1366,"height":900},accept_downloads=True); await c.add_init_script(MOCK); return c
async def main():
  shutil.rmtree(UD,ignore_errors=True); R={}; errs=[]
  async with async_playwright() as p:
    c=await open_ctx(p); pg=c.pages[0] if c.pages else await c.new_page(); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(U); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(200); await pg.click("[data-abpick]"); await pg.wait_for_timeout(800)
    R["picked"]=await pg.evaluate("[!!AB.dir, AB.msg]"); await c.close()
    # 2번째 실행: 이 시험 환경에서는 폴더 정보 읽기에서 브라우저가 멈출 수 있음
    try:
      c=await open_ctx(p); pg=c.pages[0] if c.pages else await c.new_page(); await pg.goto(U); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(1500)
      R["run2"]=await pg.evaluate("[!!AB.dir, AB.perm, feat('autobk')]"); await c.close()
    except Exception as ex: R["run2"]="멈춤: "+str(ex)[:60]
    try: await c.close()
    except Exception: pass
    # 3번째 실행: 멈춤이 있었다면 자동으로 기능을 끄고 정상 실행
    c=await open_ctx(p); pg=c.pages[0] if c.pages else await c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(U); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(1200)
    R["run3"]=await pg.evaluate("[feat('autobk'), AB.msg, S.tasks.length]")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(200); await pg.screenshot(path="ab_off.png",full_page=True)
    await c.close()
  print(json.dumps(R,ensure_ascii=False)); print("errs",errs)
asyncio.run(main())
