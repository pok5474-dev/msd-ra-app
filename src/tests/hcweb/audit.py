import asyncio, json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
TABS=[("home","guide"),("common","site"),("common","procs"),("msd","check"),("msd","situ"),("msd","cond"),("msd","rula"),("msd","reba"),("msd","nle"),("msd","pre"),("msd","symp"),("msd","judge"),("msd","sheet"),("ra","reg"),("ra","prep"),("ra","targets"),("ra","risk"),("ra","part"),("ra","contract"),("ra","tbm"),("out","summary"),("out","data")]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1500,"height":950}); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto(URL); await pg.wait_for_function("window.__ready")
    for m,t in TABS:
      await pg.evaluate(f"S.ui.mode='{m}';S.ui.tab='{t}';render()")
      await pg.screenshot(path=f"/home/claude/hcweb/shot/{m}_{t}.png",full_page=False)
    r=await pg.evaluate("""()=>{const rows=riskRows();const g=k=>['상','중','하'].map(x=>rows.filter(r=>r[k]===x).length);
      return {J:g('J'),T:g('T'),judge:S.procs.map(p=>procStats(p).j),burden:validTasks().filter(t=>burden(t)==='부담작업').length,
      status:rows.map(r=>r.id+':'+rStatus(r)),needEval:S.targets.filter(needEval).map(x=>x.code),
      comp:compliance().map(c=>c.item+'|'+c.state+'|'+c.detail),reg:regCheck().replace(/<[^>]+>/g,''),
      sug:S.tasks.map(t=>{const x=suggestHo(t);return t.id+':sure'+x.sure.map(j=>j+1)+' chk'+x.chk.map(j=>j+1)}),
      symp:sympErrCount?sympErrCount():null, ls:(localStorage.getItem(KEY)||'').length}}""")
    print(json.dumps(r,ensure_ascii=False,indent=0)); print("errors",errs)
    await b.close()
asyncio.run(main())
