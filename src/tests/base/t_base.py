import asyncio,json
from playwright.async_api import async_playwright
URL="file:///home/claude/web/msd_ra_app_HC.html"
GEN="file:///home/claude/web/msd_ra_app.html"
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(viewport={"width":1280,"height":900}); pg=await ctx.new_page(); errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
    R={}
    await pg.goto(URL); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(400)
    R["fresh"]=await pg.evaluate("(async()=>({schema:S.schema,mt:Object.keys(S._mt).length,snaps:(await snapList()).map(x=>x.kind+':'+x.label)}))()")
    # 편집 → 수정 시각
    await pg.evaluate("S.ui.mode='ra';S.ui.tab='risk';render()")
    await pg.evaluate("setP('risk.msd.P04.N','반장 김'); save(); S.tasks[0].rula=Object.assign({},S.tasks[0].rula,{ua:3}); save()")
    R["mt"]=await pg.evaluate("Object.keys(S._mt)")
    # 키 왕복
    R["key"]=await pg.evaluate("""(()=>{ const f=flatS(); const ks=Object.keys(f); let bad=[]; ks.forEach(k=>{ const v=keyGet(k); if(v!==f[k])bad.push(k); }); return {n:ks.length,bad:bad.slice(0,5)}; })()""")
    # 화면 오류 격리
    await pg.evaluate("V._bk=V.site; V.site=()=>{throw new Error('시험 오류')}; S.ui.mode='common';S.ui.tab='site';render()")
    R["crash"]=await pg.evaluate("[!!document.querySelector('.crash'), ERRS.length, document.querySelector('header')!=null]")
    await pg.evaluate("V.site=V._bk; render()")
    # hook 오류 격리
    await pg.evaluate("HOOK.home.push(['시험 카드',()=>{throw new Error('x')}]); S.ui.mode='home';S.ui.tab='guide';render()")
    R["hookerr"]=await pg.evaluate("[document.querySelectorAll('.warn').length>0, !!document.querySelector('[data-go=\"common:site\"]')]")
    await pg.evaluate("HOOK.home.pop(); render()")
    # 기능 끄기
    await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render()"); await pg.wait_for_timeout(300)
    await pg.click("[data-feat='fv']"); await pg.click("[data-feat='xi']")
    R["featoff"]=await pg.evaluate("[getComputedStyle(document.querySelector('.fvbtn')).display, getComputedStyle(document.getElementById('xicard')).display, feat('fv')]")
    await pg.click("[data-feat='fv']"); await pg.click("[data-feat='xi']")
    R["featon"]=await pg.evaluate("[getComputedStyle(document.querySelector('.fvbtn')).display, feat('xi')]")
    await pg.screenshot(path="data.png",full_page=True)
    # 복원 지점 되돌리기
    sid=await pg.evaluate("(async()=>{ const L=await snapList(); return L.find(x=>x.kind==='daily').id })()")
    await pg.evaluate(f"snapRestore('{sid}')"); await pg.wait_for_timeout(600)
    R["restored"]=await pg.evaluate("[S.risk.msd.P04.N, (S.tasks[0].rula||{}).ua]")
    R["snaps2"]=await pg.evaluate("(async()=>(await snapList()).map(x=>x.label))()")
    # 옛 자료(v1) 불러오기 → 변환 전 지점
    await pg.evaluate("(async()=>{ const o=JSON.parse(JSON.stringify(S)); delete o.schema; delete o._mt; o._saved=Date.now()+5000; await idbK('put',KEY,JSON.stringify(o)); localStorage.setItem(KEY,JSON.stringify(o)); })()")
    await pg.reload(); await pg.wait_for_function("window.__ready"); await pg.wait_for_timeout(500)
    R["v1load"]=await pg.evaluate("(async()=>({schema:S.schema, snaps:(await snapList()).map(x=>x.label)}))()")
    # 더 새 버전 자료
    await pg.evaluate("S.schema=99; S.future={a:1}; save()"); await pg.wait_for_timeout(800)
    await pg.reload(); await pg.wait_for_function("window.__ready")
    R["newer"]=await pg.evaluate("[S.schema, !!S.future, BASE_MSG.slice(0,20)]")
    await pg.evaluate("S.schema=2; delete S.future; save()")
    R["perfHC"]=await pg.evaluate("(()=>{ const t0=performance.now(); for(let i=0;i<10;i++){ S.site.ceo='x'+i; save(); } return +((performance.now()-t0)/10).toFixed(1); })()")
    # 성능: 대규모 예시
    pg2=await ctx.new_page(); await pg2.goto(GEN); await pg2.wait_for_function("window.__ready")
    await pg2.evaluate("S=inferModes(SAMPLES.hosp[1]()); migrate(); save()")
    R["perf"]=await pg2.evaluate("(()=>{ const t0=performance.now(); for(let i=0;i<10;i++){ S.site.name='x'+i; save(); } const t1=performance.now(); return {ms_per_save:+((t1-t0)/10).toFixed(1), leaves:Object.keys(flatS()).length}; })()")
    print(json.dumps(R,ensure_ascii=False,indent=1)); print("pageerrors",errs)
    await b.close()
asyncio.run(main())
