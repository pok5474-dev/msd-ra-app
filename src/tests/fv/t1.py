import asyncio, json, base64
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,is_mobile=True,has_touch=True); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_selector("#fv .fv-card")
    sw=await pg.evaluate("[document.documentElement.scrollWidth,document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv .fv-body').clientWidth]")
    await pg.screenshot(path="a_list.png")
    await pg.evaluate("FV.only=true;fvRender()"); await pg.wait_for_timeout(100); await pg.screenshot(path="a_list_todo.png")
    n_todo=await pg.evaluate("document.querySelectorAll('#fv .fv-card').length")
    await pg.evaluate("FV.only=false;fvRender()")
    await pg.click("[data-fvitem='P04']"); await pg.wait_for_timeout(100); await pg.screenshot(path="b_eval.png")
    widths={}
    widths['eval']=await pg.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv .fv-body').clientWidth]")
    await pg.click("[data-fvtab='meas']"); await pg.screenshot(path="c_meas.png"); widths['meas']=await pg.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv .fv-body').clientWidth]")
    await pg.fill("[data-fvk='risk.msd.P04.N']","정비반장 이○○"); 
    await pg.click("[data-fvdone]"); 
    await pg.click("[data-fvtab='photo']"); await pg.screenshot(path="d_photo.png"); widths['photo']=await pg.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv .fv-body').clientWidth]")
    # upload photo via album input
    import PIL.Image as Im; Im.new('RGB',(1600,1200),(120,160,200)).save('/tmp/x.jpg')
    await pg.set_input_files("[data-fvphoto='P04|after']:not([capture])","/tmp/x.jpg"); await pg.wait_for_timeout(800)
    await pg.screenshot(path="d_photo2.png")
    # other risk H01 eval
    await pg.click("[data-fvlist]"); await pg.click("[data-fvitem='H01']"); await pg.click("[data-fvset='risk.other.0.G|3']"); await pg.screenshot(path="e_h01.png")
    widths['h01']=await pg.evaluate("[document.querySelector('#fv .fv-body').scrollWidth,document.querySelector('#fv .fv-body').clientWidth]")
    # RULA from field view
    await pg.click("[data-fvlist]"); await pg.click("[data-fvitem='P05']"); await pg.click("[data-pwopen^='rula']"); await pg.wait_for_timeout(200)
    for st,v in [("ua",2),("la",1),("wr",2),("wt",1),("mA",1),("fA",1),("neck",3),("trunk",3),("legs",2)]:
        await pg.click(f"[data-pwopt='{st}|{v}']"); await pg.wait_for_timeout(350)
        if await pg.locator("[data-pwnav='1']:not([disabled])").count() and await pg.evaluate(f"PW.step===PW_STEPS.rula.findIndex(s=>s.k==='{st}')"): await pg.click("[data-pwnav='1']")
    await pg.click("[data-pwsame='mB']"); await pg.wait_for_timeout(150); await pg.click("[data-pwsame='fB']"); await pg.wait_for_timeout(150)
    await pg.click("[data-pwsave]"); await pg.wait_for_timeout(300); await pg.screenshot(path="f_after_rula.png")
    st=await pg.evaluate("(()=>{const r=riskRows().find(r=>r.id==='P04');return {N:r.m.N,P:r.m.P,stat:rStatus(r),ph:!!(S.risk.photos.P04||{}).after,h01G:S.risk.other[0].G,p05:rula(S.tasks.find(t=>t.id==='P05').rula)}})()")
    # persistence
    await pg.reload(); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
    st2=await pg.evaluate("[riskRows().find(r=>r.id==='P04').m.N, !!document.getElementById('fv')]")
    print(json.dumps({"sw":sw,"todo":n_todo,"widths":widths,"st":st,"st2":st2},ensure_ascii=False)); print("errs",errs)
    await b.close()
asyncio.run(main())
