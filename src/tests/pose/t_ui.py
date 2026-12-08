import asyncio,json,sys
from playwright.async_api import async_playwright
BASE=sys.argv[1] if len(sys.argv)>1 else "file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  R={}
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1300,"height":950}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(BASE); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S.ui.mode='msd';S.ui.tab='rula';render()")
    R["card"]=await pg.locator(".pz-card").count()
    ti=await pg.evaluate("(()=>{const t=vTasks()[0];return S.tasks.indexOf(t)})()"); await pg.select_option("#pzTask",str(ti))
    R["task"]=await pg.evaluate(f"S.tasks[{ti}].id+' '+S.tasks[{ti}].name")
    R["before"]=await pg.evaluate(f"JSON.stringify(S.tasks[{ti}].rula||{{}})")
    await pg.set_input_files("[data-pzfile]","/home/claude/pose/img/hc_01.jpg")
    await pg.wait_for_function("document.querySelector('#pz .pz-tb')||document.querySelector('#pz .pz-err')",timeout=120000)
    R["err"]=await pg.evaluate("(document.querySelector('#pz .pz-err')||{}).textContent||null")
    R["angles"]=await pg.evaluate("(document.querySelector('#pz .pz-ang')||{}).textContent||null")
    R["fin"]=await pg.evaluate("[...document.querySelectorAll('#pz .pz-fin')].map(x=>x.textContent)")
    await pg.screenshot(path="ui_pz.png")
    await pg.select_option("#pz [data-pzset='rula.fA']","2"); R["fin_after_edit"]=await pg.evaluate("document.querySelector('#pz .pz-fin').textContent")
    await pg.click("#pz [data-pzapply='rula']"); await pg.wait_for_timeout(300)
    R["after"]=await pg.evaluate(f"(()=>{{const x=S.tasks[{ti}].rula;return [x.via,x.fA,x.ua,x.trunk,JSON.stringify(x.pz),rula(x).fin]}})()")
    R["snap"]=await pg.evaluate("snapList().then(L=>L.slice(0,1).map(x=>x.label))")
    await pg.click("#pz [data-pzx]"); R["closed"]=await pg.evaluate("!document.getElementById('pz')")
    # 사람 없는 사진(손만)
    await pg.set_input_files("[data-pzfile]","/home/claude/pose/img/hc_12.jpg")
    await pg.wait_for_function("document.querySelector('#pz .pz-tb')||document.querySelector('#pz .pz-err')",timeout=120000)
    R["hands_only"]=await pg.evaluate("(document.querySelector('#pz .pz-err')||{}).textContent? 'error:'+document.querySelector('#pz .pz-err').textContent.slice(0,30) : 'scored:'+document.querySelector('#pz .pz-ang').textContent.slice(0,60)")
    R["photo_saved"]=await pg.evaluate("JSON.stringify(S).length")
    R["errs"]=errs; await b.close()
  print(json.dumps(R,ensure_ascii=False,indent=1))
asyncio.run(main())
