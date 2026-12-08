import asyncio,json,sys,time
from playwright.async_api import async_playwright
VID=sys.argv[1]; BASE=sys.argv[2] if len(sys.argv)>2 else "file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  R={}
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1300,"height":950}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(BASE); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='msd';S.ui.tab='reba';render()")
    ti=await pg.evaluate("S.tasks.indexOf(vTasks()[0])"); await pg.select_option("#pzTask",str(ti))
    t0=time.time(); await pg.set_input_files("[data-pzvideo]",VID)
    await pg.wait_for_function("document.querySelector('#pz .pz-vsum')||document.querySelector('#pz .pz-err')",timeout=300000)
    R["secs"]=round(time.time()-t0,1)
    R["err"]=await pg.evaluate("(document.querySelector('#pz .pz-err')||{}).textContent||null")
    if not R["err"]:
      R["sum"]=await pg.evaluate("document.querySelector('#pz .pz-vsum').textContent.replace(/\\s+/g,' ')")
      R["segs"]=await pg.evaluate("[...document.querySelectorAll('#pz .pz-seg')].map(x=>x.querySelector('.pz-st').textContent+' | '+x.querySelector('.pz-sf').textContent+' | '+x.querySelector('.pz-ss').textContent)")
      R["frames"]=await pg.evaluate("PZ.F.map(f=>f.t+':'+(f.ev?(pzSus(f)?'S':'.')+(f.ev.rf||'')+'/'+(f.ev.bf||''):'x')).join(' ')")
      await pg.screenshot(path="ui_video_list.png")
      await pg.click("#pz [data-pzseg='0']"); await pg.wait_for_function("document.querySelector('#pz .pz-tb')",timeout=60000)
      R["seg0"]=await pg.evaluate("document.querySelector('#pz .pz-vbar').textContent.replace(/\\s+/g,' ')+' || '+[...document.querySelectorAll('#pz .pz-fin')].map(x=>x.textContent).join(' / ')")
      await pg.screenshot(path="ui_video_seg.png")
      nx=pg.locator("#pz [data-pzstep='1']")
      if await nx.is_enabled(): await nx.click(); await pg.wait_for_timeout(1500); R["stepped"]=await pg.evaluate("document.querySelector('#pz .pz-vbar b').textContent")
      await pg.click("#pz [data-pzapply='reba']"); await pg.wait_for_timeout(300)
      R["saved"]=await pg.evaluate(f"[S.tasks[{ti}].reba.via,S.tasks[{ti}].reba.scene,reba(S.tasks[{ti}].reba).fin]")
      await pg.click("#pz [data-pzback]"); await pg.wait_for_timeout(300)
      R["applied_mark"]=await pg.evaluate("document.querySelector('#pz .pz-seg.pz-done .pz-st')?.textContent||null")
    R["errs"]=errs; await b.close()
  print(json.dumps(R,ensure_ascii=False,indent=1))
asyncio.run(main())
