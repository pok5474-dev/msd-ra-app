import asyncio,json
from playwright.async_api import async_playwright
MOCK="window.showDirectoryPicker=async()=>navigator.storage.getDirectory();"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    ctx=await b.new_context(viewport={"width":1366,"height":900},accept_downloads=True); await ctx.add_init_script(MOCK); pg=await ctx.new_page()
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto("http://localhost:8770/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(300)
    async with pg.expect_download() as d: await pg.click("[data-act='docx']")
    await d.value; await pg.wait_for_timeout(300)
    R["pck"]=await pg.evaluate("PCK&&PCK.map(x=>x.k+':'+x.ids.length)")
    await pg.screenshot(path="pck.png")
    await pg.click("#pck [data-todo] >> nth=0"); await pg.wait_for_timeout(200); R["jump"]=await pg.evaluate("[S.ui.tab,!!document.getElementById('pck')]")
    # 자동 백업
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await pg.wait_for_timeout(200)
    R["abcard"]=await pg.evaluate("!!document.querySelector('[data-abpick]')")
    await pg.click("[data-abpick]"); await pg.wait_for_timeout(800)
    ls="(async()=>{ const d=await navigator.storage.getDirectory(); const L=[]; for await(const [n,h] of d.entries())L.push(n); return L.filter(n=>n.startsWith('자동백업')).length; })()"
    R["files1"]=await pg.evaluate(ls)
    for i in range(9): await pg.evaluate(f"(async()=>{{ await abWrite('시험{i}'); }})()"); await pg.wait_for_timeout(1100 if i==8 else 60)
    await pg.evaluate("(async()=>{ const d=await navigator.storage.getDirectory(); for(let i=1;i<=10;i++){ const f=await d.getFileHandle('자동백업_old_2020-01-'+String(i).padStart(2,'0')+'.json',{create:true}); const w=await f.createWritable(); await w.write('{}'); await w.close(); } })()")
    await pg.evaluate("(async()=>{ await abWrite('정리 시험'); })()"); await pg.wait_for_timeout(800)
    R["files_cap"]=await pg.evaluate(ls)
    # 큰 반영 → 자동
    await pg.evaluate("AB.last=0; beforeBig('시험 큰 반영'); save()"); await pg.wait_for_timeout(3200)
    R["afterBig"]=await pg.evaluate("[AB.due, AB.msg]")
    await pg.evaluate("featSet('precheck',false)")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    await d.value; await pg.wait_for_timeout(200); R["pckOff"]=await pg.evaluate("!!document.getElementById('pck')")
    await pg.evaluate("featSet('precheck',true)")
    print(json.dumps(R,ensure_ascii=False)); print("errs",errs); await b.close()
asyncio.run(main())
