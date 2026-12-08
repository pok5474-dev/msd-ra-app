import asyncio,json
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(); await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    R=await pg.evaluate("""async ()=>{ const out=[]; const m=await pzModel();
     for(const t of S.tasks){ const ph=(S.risk.photos[t.id]||{}).before; if(!ph||!t.pre||!t.pre.score)continue;
      const bl=await (await fetch(ph)).blob(); const cv=await pzImage(bl); const res=await m.send(cv);
      if(!res||!res.poseLandmarks){ out.push({id:t.id,name:t.name,tool:t.pre.tool,pre:t.pre.score,auto:null,why:'사람을 못 찾음'}); continue; }
      const v=i=>res.poseLandmarks[i].visibility, side=[11,13,15,23,25,27].reduce((a,i)=>a+v(i),0)>=[12,14,16,24,26,28].reduce((a,i)=>a+v(i),0)?'L':'R';
      const A=pzAngles(res.poseWorldLandmarks,side); let fin, sc;
      if(t.pre.tool==='RULA'){ sc=pzScores(A,'rula',{mA:1,mB:1,fA:0,fB:0,wt:1}).sc; fin=rula(sc).fin; } else { sc=pzScores(A,'reba',{load:0,coup:0,act:1}).sc; fin=reba(sc).fin; }
      out.push({id:t.id,name:t.name,tool:t.pre.tool,pre:t.pre.score,auto:fin,lying:A.lying,ang:{trunk:Math.round(A.trunk),neck:Math.round(A.neck),ua:Math.round(A.ua),abd:Math.round(A.uaAbd),la:Math.round(A.la),wr:Math.round(A.wr),knee:Math.round(A.knee)},sc,memo:t.pre.memo.slice(0,70)}); }
     return out; }""")
    await b.close()
  for r in R: print(json.dumps(r,ensure_ascii=False))
  ok=[r for r in R if r.get('auto') is not None]; print("분석됨",len(ok),"/",len(R),"| 같음",sum(r['auto']==r['pre'] for r in ok),"| ±1",sum(abs(r['auto']-r['pre'])<=1 for r in ok))
asyncio.run(main())
