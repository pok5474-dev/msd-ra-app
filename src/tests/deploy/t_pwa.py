import asyncio,json,subprocess,time,re
from playwright.async_api import async_playwright
srv=subprocess.Popen(["python3","-m","http.server","8765","-d","/home/claude/deploy/site"],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL); time.sleep(1)
U="http://localhost:8765/"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); pg=await ctx.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(U); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(1500)
    R["sw"]=await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>!!(r&&r.active))")
    R["empty"]=await pg.evaluate("[!!document.getElementById('fv'), !!document.querySelector('#fv .dp-start')]")
    await pg.screenshot(path="empty.png")
    await pg.set_input_files("#fv [data-dpimport]","/home/claude/hcweb/hc_state.json"); await pg.wait_for_timeout(700)
    R["imported"]=await pg.evaluate("[S.tasks.length, document.querySelectorAll('#fv .fv-card').length, !!document.querySelector('#fv .dp-start')]")
    await pg.reload(); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    await ctx.set_offline(True); await pg.reload(); await pg.wait_for_function("window.__ready",timeout=8000); await pg.wait_for_timeout(400)
    R["offline"]=await pg.evaluate("[S.tasks.length, document.title]")
    await ctx.set_offline(False)
    # 새 버전 배포 흉내
    sw=open("/home/claude/deploy/site/sw.js").read(); open("/home/claude/deploy/site/sw.js","w").write(re.sub(r'msdra-\w+','msdra-test2',sw))
    await pg.evaluate("navigator.serviceWorker.getRegistration().then(r=>r.update())"); await pg.wait_for_timeout(1500)
    R["waiting"]=await pg.evaluate("!!DP.waiting")
    await pg.screenshot(path="update.png")
    await pg.click("#fv [data-dpupd]"); await pg.wait_for_timeout(2000); await pg.wait_for_function("window.__ready")
    R["afterUpd"]=await pg.evaluate("caches.keys().then(k=>[k, S.tasks.length])")
    pc=await b.new_context(viewport={"width":1280,"height":900}); q=await pc.new_page(); await q.goto(U); await q.wait_for_function("window.__ready"); await q.wait_for_timeout(800)
    await q.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); R["installcard"]=await q.evaluate("[...document.querySelectorAll('.card h4')].map(h=>h.textContent).filter(t=>t.includes('홈 화면'))")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
try: asyncio.run(main())
finally:
  srv.terminate(); subprocess.run(["python3","/home/claude/web/build_pwa.py"],stdout=subprocess.DEVNULL)
