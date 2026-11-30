import asyncio,json,sys
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"; tag=sys.argv[1]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}
    ph=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2); A=await ph.new_page()
    await A.goto(URL); await A.wait_for_function("window.__ready"); await A.wait_for_timeout(500)
    top=lambda: A.evaluate("Math.round(document.querySelector('#fv .fv-card').getBoundingClientRect().top)")
    R["phone_first_card_y_clean"]=await top()
    await A.evaluate("setP('risk.msd.P04.N','x');save();fvRender(true)"); await A.wait_for_timeout(100)
    R["phone_first_card_y_pending"]=await top()
    R["phone_cards_visible_first_screen"]=await A.evaluate("[...document.querySelectorAll('#fv .fv-card')].filter(c=>c.getBoundingClientRect().top<844).length")
    R["phone_controls_above_list"]=await A.evaluate("(()=>{const y=document.querySelector('#fv .fv-card').getBoundingClientRect().top; return [...document.querySelectorAll('#fv button,#fv input,#fv select,#fv label.fv-only')].filter(e=>e.getBoundingClientRect().bottom<=y&&e.offsetParent).length})()")
    await A.screenshot(path=f"phone_{tag}.png")
    pc=await b.new_context(viewport={"width":1366,"height":768}); B=await pc.new_page()
    await B.goto(URL); await B.wait_for_function("window.__ready"); await B.wait_for_timeout(300)
    await B.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await B.wait_for_timeout(500)
    R["data_visible_cards"]=await B.evaluate("[...document.querySelectorAll('#view .card')].filter(c=>c.getClientRects().length&&!c.closest('details:not([open])')).length")
    R["data_visible_buttons"]=await B.evaluate("[...document.querySelectorAll('#view button,#view label.btn')].filter(c=>c.getClientRects().length&&!c.closest('details:not([open])')).length")
    R["data_page_height"]=await B.evaluate("document.documentElement.scrollHeight")
    R["data_sync_receive_y"]=await B.evaluate("Math.round(document.querySelector('[data-syfile]').closest('label').getBoundingClientRect().top)")
    await B.screenshot(path=f"data_{tag}.png",full_page=True)
    await B.evaluate("S.ui.mode='home';S.ui.tab='guide';render()"); await B.wait_for_timeout(200)
    R["home_page_height"]=await B.evaluate("document.documentElement.scrollHeight")
    R["home_visible_buttons"]=await B.evaluate("[...document.querySelectorAll('#view button,#view label.btn')].filter(c=>c.getClientRects().length&&!c.closest('details:not([open])')).length")
    await B.screenshot(path=f"home_{tag}.png",full_page=True)
    json.dump(R,open(f"m_{tag}.json","w"),ensure_ascii=False,indent=1); print(json.dumps(R,ensure_ascii=False)); await b.close()
asyncio.run(main())
