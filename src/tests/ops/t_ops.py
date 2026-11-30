import asyncio,json,datetime
from playwright.async_api import async_playwright
URL="http://localhost:8770/msd_ra_app_SIM.html"
async def boot(pg):
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    await pg.evaluate("localStorage.setItem('dev|'+KEY,'정비반장 시험'); S=inferModes(SAMPLES.mfg[1]()); migrate(); S._sync={sentAt:Date.now()}; save(); render();")
async def main():
  R={}
  async with async_playwright() as p:
    b=await p.chromium.launch()
    # ── 휴대폰
    ctx=await b.new_context(**p.devices["Pixel 7"],accept_downloads=True); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await ctx.clock.install(time=datetime.datetime(2026,12,2,10,0,0))  # 오전 10시
    await boot(pg)
    await pg.evaluate("""S._sync=Object.assign({},S._sync,{sentAt:Date.now()-3*864e5}); S._mt=S._mt||{}; S.site.name=(S.site.name||'')+' '; save(); S._mt['site.name']=Date.now()-2*864e5; render(); if(typeof fvRender==='function')fvRender();""")
    await pg.wait_for_timeout(300)
    R["late"]=await pg.evaluate("(()=>{const e=document.querySelector('#fv .ops-late');return e?e.textContent.trim().slice(0,60):null})()")
    R["late_count_top"]=await pg.evaluate("document.querySelectorAll('#fv .ops-late').length")
    # 오류 하나 만들고 보내기 → 파일에 errs
    await pg.evaluate("logErr('시험 화면',new Error('시험 오류 메시지'))")
    async with pg.expect_download() as d: await pg.click("#fv .ops-late [data-sysend]")
    f=await (await d.value).path(); P=json.load(open(f,encoding='utf-8')); open('sent1.json','w',encoding='utf-8').write(json.dumps(P,ensure_ascii=False))
    R["file_errs"]=[e["where"] for e in P.get("errs",[])]; R["file_items"]=len(P["items"])
    await pg.wait_for_timeout(300)
    R["late_after_send"]=await pg.evaluate("document.querySelectorAll('.ops-late').length")
    # 같은 날 다시 고치고 보내기 → 이전 오류는 다시 안 실림
    await pg.evaluate("setP('site.addr','시험 주소 2'); S._mt['site.addr']=Date.now(); save(); render();")
    R["morning_today_edit"]=await pg.evaluate("document.querySelectorAll('.ops-late,.ops-eve').length")
    async with pg.expect_download() as d: await pg.evaluate("sySend(false)")
    P2=json.load(open(await (await d.value).path(),encoding='utf-8')); R["file2_errs"]=len(P2.get("errs",[]))
    # 오후 5시 + 오늘 미전송 → 퇴근 전 안내
    await pg.evaluate("setP('site.addr','시험 주소 3'); S._mt['site.addr']=Date.now(); save();")
    await ctx.clock.set_fixed_time(datetime.datetime(2026,12,2,17,5,0)); await pg.evaluate("render(); if(typeof fvRender==='function')fvRender();"); await pg.wait_for_timeout(200)
    R["eve"]=await pg.evaluate("(()=>{const e=document.querySelector('#fv .ops-eve');return e?e.textContent.trim().slice(0,40):null})()")
    R["inS"]=await pg.evaluate("JSON.stringify(S).includes('시험 오류 메시지')")
    await pg.screenshot(path="phone_eve.png"); R["phone_errs"]=errs; await ctx.close()
    # ── PC: 보낸 적 없음 → 미전송이 있어도 경고 없음, 받으면 기기 오류 카드
    ctx=await b.new_context(viewport={"width":1280,"height":900}); pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    await pg.evaluate("S=inferModes(SAMPLES.mfg[1]()); migrate(); save();")
    await pg.evaluate("S._mt=S._mt||{}; S._mt['site.ceo']=Date.now()-5*864e5; S.ui.mode='home'; S.ui.tab='guide'; save(); S._mt['site.ceo']=Date.now()-5*864e5; render();")
    R["pc_home_warn"]=await pg.evaluate("document.querySelectorAll('.ops-late,.ops-eve').length")
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()")
    R["card_before"]=await pg.evaluate("document.querySelectorAll('.ops-err').length")
    await pg.set_input_files("[data-syfile]","sent1.json"); await pg.wait_for_timeout(800)
    await pg.evaluate("render()"); await pg.wait_for_timeout(300)
    R["card_after"]=await pg.evaluate("(()=>{const c=document.querySelector('.ops-err');return c?c.textContent.replace(/\\s+/g,' ').slice(0,140):null})()")
    R["pc_inS"]=await pg.evaluate("JSON.stringify(S).includes('시험 오류 메시지')")
    await pg.screenshot(path="pc_card.png",full_page=False)
    pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    R["preview_open"]=await pg.evaluate("!!document.querySelector('#sy [data-syapply]')")
    await pg.click("#sy [data-syx]"); await pg.wait_for_timeout(200)
    await pg.click("[data-deverrclr]"); await pg.wait_for_timeout(300)
    R["card_cleared"]=await pg.evaluate("document.querySelectorAll('.ops-err').length")
    R["pc_errs"]=errs; await b.close()
  print(json.dumps(R,ensure_ascii=False,indent=1))
asyncio.run(main())
