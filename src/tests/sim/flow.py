import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(viewport={"width":1500,"height":900},accept_downloads=True); errs=[]; dl=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:(dl.append(d.message[:50]),asyncio.ensure_future(d.accept())))
    await pg.goto("file:///home/claude/web/msd_ra_app.html"); await pg.wait_for_function("window.__ready")
    async def go(m,t): await pg.click(f".modes >> text={m}"); await pg.click(f"[data-go='{t}']")
    await go("공통 정보","common:site"); await pg.fill("[data-k='site.name']","테스트 공장"); await pg.press("[data-k='site.name']","Tab")
    await pg.fill("[data-k='site.nW']","120"); await pg.press("[data-k='site.nW']","Tab")
    await pg.select_option("[data-k='site.group']","100")
    await pg.click("[data-go='common:procs']"); await pg.click("[data-act='add:dept']"); await pg.fill("[data-k='depts.0.name']","1라인"); await pg.press("[data-k='depts.0.name']","Tab")
    await pg.fill("[data-k='depts.0.n']","100"); await pg.press("[data-k='depts.0.n']","Tab")
    hc=await pg.inner_text("body"); hcok="20명 적음" in hc
    await pg.click("[data-act='add:proc']"); await pg.select_option("[data-k='procs.0.dept']","D01"); await pg.fill("[data-k='procs.0.name']","포장"); await pg.press("[data-k='procs.0.name']","Tab")
    await pg.fill("[data-k='procs.0.n']","10"); await pg.press("[data-k='procs.0.n']","Tab")
    await pg.click("[data-act='add:task']")
    for k,v in [("name","박스 적재"),("hours","3"),("reps","400"),("kg","26")]:
      await pg.fill(f"[data-k='tasks.0.{k}']",v); await pg.press(f"[data-k='tasks.0.{k}']","Tab")
    await go("근골격계 유해요인조사","msd:check"); body0=await pg.inner_text("body"); chk_only="제안 8호" not in body0
    await go("공통 정보","common:procs"); await pg.select_option("[data-k='tasks.0.mode']","들기·내리기")
    await go("근골격계 유해요인조사","msd:check"); body=await pg.inner_text("body"); sug="제안 8호·10호 체크" in body and chk_only
    await pg.click("[data-act='hosug:0']"); ho=await pg.evaluate("S.tasks[0].ho.map((v,j)=>v?j+1:0).filter(Boolean)")
    await pg.click("[data-go='msd:symp']"); await pg.fill("[data-k='symp.P01.resp']","12"); await pg.press("[data-k='symp.P01.resp']","Tab")
    symerr=(await pg.inner_text("body")).count("공정 인원(10)보다 많음")
    await go("위험성평가","ra:targets"); await pg.click("[data-act='add:target']"); await pg.fill("[data-k='targets.0.name']","컨베이어"); await pg.press("[data-k='targets.0.name']","Tab")
    st1=await pg.evaluate("linkState(S.targets[0].riskNo)[0]")
    await pg.select_option("[data-idadd='targets.0.riskNo']","T01"); st2=await pg.evaluate("linkState(S.targets[0].riskNo)[0]")
    await pg.evaluate("S.targets[0].riskNo='T01, H99';render()"); st3=await pg.evaluate("linkState(S.targets[0].riskNo)[0]")
    await pg.click("[data-act='idrm:targets.0.riskNo:H99']"); st4=await pg.evaluate("S.targets[0].riskNo")
    await go("처음 화면","home:guide"); g=await pg.inner_text("body"); prog="진행 현황" in g and "법정 이행 점검" in g
    await go("결과·데이터","out:data")
    async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
    f=await d.value; await f.save_as("/tmp/flow.xlsx")
    print(dict(headcount_warn=hcok,suggest=sug,ho_after=ho,symp_err=symerr,link=[st1,st2,st3,st4],progress=prog,errors=errs,dialogs=dl))
    await b.close()
asyncio.run(main())
