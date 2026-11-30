import asyncio,json,shutil,openpyxl
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); R={}; errs=[]
    c=await b.new_context(viewport={"width":390,"height":844},device_scale_factor=2,accept_downloads=True); pg=await c.new_page(); pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(300)
    # 주 들기 입력 (UI)
    await pg.click("[data-fvitem='P11']") if await pg.locator("[data-fvitem='P11']").count() else await pg.click(".fv-card >> nth=0")
    await pg.click("#fv [data-nwopen]"); await pg.wait_for_selector("#nw")
    await pg.fill("[data-nwk='kg']","20"); await pg.click("[data-nwgo='1']"); await pg.click("[data-nwset='H|40']"); await pg.click("[data-nwgo='1']")
    await pg.fill("[data-nwk='V']","10"); await pg.click("[data-nwgo='1']"); await pg.fill("[data-nwk='dest']","80"); await pg.click("[data-nwgo='1']")
    await pg.click("[data-nwset='A|30']"); await pg.click("[data-nwgo='1']"); await pg.fill("[data-nwk='F']","1"); await pg.click("[data-nwset='dur|1시간 이하']"); await pg.click("[data-nwgo='1']")
    await pg.click("[data-nwset='coup|보통']"); await pg.click("[data-nwgo='1']")
    # 추가 들기 2개
    for name,kg,H,V,dest,A,F in [("휠 → 거치대",12,30,80,120,0,2),("공구함 정리",8,50,100,140,45,4)]:
      await pg.click("[data-nwsub='new']"); await pg.wait_for_timeout(100)
      await pg.fill("[data-nwk='name']",name); await pg.fill("[data-nwk='kg']",str(kg)); await pg.click("[data-nwgo='1']")
      await pg.fill("[data-nwk='H']",str(H)); await pg.click("[data-nwgo='1']"); await pg.fill("[data-nwk='V']",str(V)); await pg.click("[data-nwgo='1']")
      await pg.fill("[data-nwk='dest']",str(dest)); await pg.click("[data-nwgo='1']"); await pg.click(f"[data-nwset='A|{A}']"); await pg.click("[data-nwgo='1']")
      await pg.fill("[data-nwk='F']",str(F)); await pg.click("[data-nwgo='1']"); await pg.click("[data-nwset='coup|양호']"); await pg.click("[data-nwgo='1']")
      R.setdefault("ov",[]).append(await pg.evaluate("[document.querySelector('#nw .nw-body').scrollWidth,document.querySelector('#nw .nw-body').clientWidth]"))
      await pg.click("[data-nwsave]"); await pg.wait_for_timeout(150)
    await pg.screenshot(path="fin.png"); R["ov"].append(await pg.evaluate("[document.querySelector('#nw .nw-body').scrollWidth,document.querySelector('#nw .nw-body').clientWidth]"))
    await pg.click("[data-nwsave]"); await pg.wait_for_timeout(200)
    tid=await pg.evaluate("S.tasks[NW?0:0]&&FV.id||''")
    R["job"]=await pg.evaluate("""(()=>{ const t=S.tasks.find(x=>x.nle&&x.nle.sub&&x.nle.sub.length); const j=nleJob(t);
      const fmv={}; [1,2,3,4,5,6,7].forEach(F=>[10,80,100,30].forEach(V=>fmv[F+'|'+V]=fm(F,t.nle.dur,V)));
      const raw=[Object.assign({},t.nle,{kg:t.kg})].concat(t.nle.sub).map(x=>{ const r=nle(Object.assign({},x,{dur:t.nle.dur}),x.kg); return {kg:+x.kg,F:+x.F,V:+x.V,RWL:r.RWL,FI:23*r.HM*r.VM*r.DM*r.AM*r.CM}; });
      return {id:t.id,CLI:j.LI,lv:j.lv,n:j.n,raw,fmv,fv:document.querySelector('#fv .fv-det')?.textContent}; })()""")
    J=R["job"]; L=[dict(x,STLI=x["kg"]/x["RWL"],FILI=x["kg"]/x["FI"]) for x in J["raw"]]; L.sort(key=lambda x:-x["STLI"])
    cli=L[0]["STLI"]; cum=L[0]["F"]
    for k in L[1:]:
      f1=J["fmv"][f'{int(cum+k["F"])}|{int(k["V"])}']; f0=J["fmv"][f'{int(cum)}|{int(k["V"])}']; cli+=k["FILI"]*(1/f1-1/f0); cum+=k["F"]
    R["py_cli"]=cli; R["match"]=abs(cli-J["CLI"])<1e-9
    del J["fmv"]
    # PC: NLE 표, 엑셀 시트
    p2=await (await b.new_context(viewport={"width":1280,"height":900},accept_downloads=True)).new_page(); p2.on("pageerror",lambda e:errs.append(str(e)))
    st=await pg.evaluate("JSON.stringify(S)")
    await p2.goto(URL); await p2.wait_for_function("window.__ready"); await p2.evaluate("s=>{S=JSON.parse(s);migrate();save();S.ui.mode='msd';S.ui.tab='nle';render()}",st)
    R["tab"]=await p2.evaluate("document.querySelector('.cli-note')?.textContent")
    await p2.evaluate("S.ui.mode='out';S.ui.tab='data';render()"); await p2.wait_for_timeout(300)
    async with p2.expect_download() as d: await p2.click("[data-act='xlsx']")
    shutil.copy(await (await d.value).path(),"c.xlsx")
    wb=openpyxl.load_workbook("c.xlsx"); ws=wb["NLE 복합"]; R["xl"]=[[c.value for c in r][:18] for r in ws.iter_rows(min_row=1,max_row=4)]
    print(json.dumps(R,ensure_ascii=False,indent=1,default=str)); print("errs",errs); await b.close()
asyncio.run(main())
