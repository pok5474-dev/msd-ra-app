import asyncio,json,base64,glob,os
from playwright.async_api import async_playwright
async def main():
  out=[]
  async with async_playwright() as p:
    b=await p.chromium.launch(); pg=await b.new_page(); await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    for f in sorted(glob.glob("/home/claude/pose/img/hc_*.jpg")):
      d=base64.b64encode(open(f,'rb').read()).decode()
      r=await pg.evaluate("""async (d)=>{ const bl=await (await fetch('data:image/jpeg;base64,'+d)).blob(); const cv=await pzImage(bl); const m=await pzModel(); const res=await m.send(cv);
        if(!res||!res.poseLandmarks)return {none:true}; const v=i=>res.poseLandmarks[i].visibility; const L=res.poseLandmarks;
        const core=[11,12,23,24].map(v); const head=Math.max(v(0),v(7),v(8)); const legs=Math.max(...[25,26,27,28].map(v));
        const inF=[11,12,23,24].filter(i=>L[i].x>-0.02&&L[i].x<1.02&&L[i].y>-0.02&&L[i].y<1.02).length;
        const A=pzAngles(res.poseWorldLandmarks,'L');
        return {core:core.map(x=>+x.toFixed(2)),head:+head.toFixed(2),legs:+legs.toFixed(2),inFrame:inF,trunk:Math.round(A.trunk),ua:Math.round(A.ua)}; }""",d)
      r["f"]=os.path.basename(f); out.append(r)
    await b.close()
  for r in out: print(json.dumps(r,ensure_ascii=False))
asyncio.run(main())
