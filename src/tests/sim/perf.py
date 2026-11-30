import asyncio, json, time
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app.html"; KEY="hc-msd-ra-webapp-v1"
exec(open("gen.py").read().split("SC=[")[0])
_,S=scen("big","big",2000,"50","mfg",[f"부서{i}" for i in range(50)],["공정"],["작업"],99)
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1500,"height":900})
    await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(S,ensure_ascii=False))})"); await pg.reload()
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    r=await pg.evaluate("""(()=>{const o={};let t=performance.now();save();o.save=performance.now()-t;t=performance.now();render();o.render=performance.now()-t;
      t=performance.now();const rr=riskRows();o.riskRows=performance.now()-t;t=performance.now();for(let i=0;i<10;i++)rStatus(rr[i]);o.status=performance.now()-t;
      t=performance.now();const h=V.risk();o.vrisk=performance.now()-t;t=performance.now();document.getElementById('view').innerHTML=h;o.dom=performance.now()-t;o.len=h.length;return o})()""")
    print(r)
    t0=time.time(); await pg.select_option("[data-k='risk.other.0.G']","5"); print("select",time.time()-t0)
    t0=time.time(); await pg.evaluate("(()=>{const el=document.querySelector(\"[data-k='risk.other.1.G']\");el.value='4';el.dispatchEvent(new Event('change',{bubbles:true}));})()"); print("dispatch",time.time()-t0)
    await b.close()
asyncio.run(main())
