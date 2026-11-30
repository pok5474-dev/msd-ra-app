import asyncio, json, time, random
from playwright.async_api import async_playwright
import importlib.util
spec=importlib.util.spec_from_file_location("gen","gen.py")
URL="file:///home/claude/web/msd_ra_app.html"; KEY="hc-msd-ra-webapp-v1"
async def main():
  # big scenario
  exec(open("gen.py").read().split("SC=[")[0], globals())
  _,S=scen("big","(시뮬) 대형 2,000명",2000,"50","mfg",[f"부서{i}" for i in range(50)],["공정"],["작업"],99)
  print("big",len(S["procs"]),len(S["tasks"]),len(S["risk"]["other"]))
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1500,"height":900}); errs=[]; dlg=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:(dlg.append(d.message),asyncio.ensure_future(d.accept())))
    await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(S,ensure_ascii=False))})"); await pg.reload(); await pg.wait_for_function("window.__ready")
    T={}
    for m,t in [("ra","risk"),("msd","check"),("msd","cond"),("out","summary"),("common","procs")]:
      await pg.evaluate(f"S.ui.mode='{m}';S.ui.tab='{t}'"); t0=time.time(); await pg.evaluate("render()"); T[t]=round((time.time()-t0)*1000)
    # input latency: change a field on risk tab
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    t0=time.time(); await pg.select_option("[data-k='risk.other.0.G']","5"); T["input_risk"]=round((time.time()-t0)*1000)
    print("render ms",T,"ls KB",round(await pg.evaluate(f"localStorage.getItem('{KEY}').length")/1024),"errs",errs)
    # photo quota: add 1000px jpeg-like dataURL ~180KB each to TBM/photos until failure
    big="data:image/jpeg;base64,"+"A"*180000
    for i in range(60):
      await pg.evaluate(f"(()=>{{S.photos['P{i:03d}']={{before:'{big}'}}; save();}})()")
    await pg.wait_for_timeout(1500); print("storageOK",await pg.evaluate("storageOK"),"dialogs",dlg)
    await pg.evaluate("render()")
    banner=await pg.evaluate("document.body.innerText.includes('자동 저장이 되지 않습니다')")
    print("warning banner shown:",banner)
    await pg.reload(); await pg.wait_for_function("window.__ready")
    n=await pg.evaluate("Object.keys(S.photos).length"); print("photos after reload:",n, "tasks",await pg.evaluate("S.tasks.length"))
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    t0=time.time(); await pg.select_option("[data-k='risk.other.0.G']","4"); print("input latency with paging (s)",round(time.time()-t0,2))
    await b.close()
asyncio.run(main())
