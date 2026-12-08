# 웹 주소(서비스 워커)로 쓸 때: 처음 한 번 받은 뒤 오프라인에서도 사진 분석이 되는지
import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:150]))
    await pg.goto("http://localhost:8766/"); await pg.wait_for_function("window.__ready")
    await pg.wait_for_function("navigator.serviceWorker.controller!==null",timeout=20000)
    await pg.reload(); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S=inferModes(SAMPLES.mfg[1]());migrate();save();S.ui.mode='msd';S.ui.tab='reba';render()")
    async def run():
      await pg.set_input_files("[data-pzfile]","/home/claude/pose/img/hc_20.jpg")
      await pg.wait_for_function("document.querySelector('#pz .pz-tb')||document.querySelector('#pz .pz-err')",timeout=120000)
      r=await pg.evaluate("(document.querySelector('#pz .pz-err')||{}).textContent||[...document.querySelectorAll('#pz .pz-fin')].map(x=>x.textContent).join(' / ')")
      await pg.click("#pz [data-pzx]"); return r
    on=await run(); caches=await pg.evaluate("caches.keys()")
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='msd';S.ui.tab='reba';render()")
    off=await run()
    print(json.dumps({"online":on,"caches":caches,"offline":off,"errs":errs},ensure_ascii=False)); await b.close()
asyncio.run(main())
