import asyncio, json, random
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/web/msd_ra_app.html"); await pg.wait_for_function("window.__ready")
    steps=await pg.evaluate("JSON.parse(JSON.stringify(Object.fromEntries(Object.entries(PW_STEPS).map(([k,v])=>[k,v.map(s=>({k:s.k,min:s.min,max:s.max,multi:!!s.multi,opts:s.opts.map(o=>o.v),adj:(s.adj||[]).map(a=>({k:a.k,d:a.d,x:a.x||null}))}))]))))")
    random.seed(7); bad=0; n=0
    for tool in ["rula","reba"]:
      for _ in range(400):
        pick={}; exp={}
        for st in steps[tool]:
          if st["multi"]:
            m=[v for v in st["opts"] if random.random()<.5]; pick[st["k"]]={"m":m,"done":True}; exp[st["k"]]=len(m); continue
          v=random.choice(st["opts"]); a={}; d=0
          for ad in st["adj"]:
            if random.random()<.4 and not (ad["x"] and a.get(ad["x"])): a[ad["k"]]=True; d+=ad["d"]
          pick[st["k"]]={"v":v,"a":a}; exp[st["k"]]=max(st["min"],min(st["max"],v+d))
        got=await pg.evaluate(f"pwScores('{tool}',{json.dumps(pick)})"); n+=1
        if got!=exp: bad+=1; print(tool,pick,got,exp); break
        # final score consistency
    print("cases",n,"bad",bad,errs)
    await b.close()
asyncio.run(main())
