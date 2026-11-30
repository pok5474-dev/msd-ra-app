import asyncio,json,subprocess,re,sys
from playwright.async_api import async_playwright
CASES=[("blank","file:///home/claude/web/msd_ra_app.html","S=BLANK();migrate();"),("mfg","file:///home/claude/web/msd_ra_app.html","S=inferModes(SAMPLES.mfg[1]());migrate();"),("sim","file:///home/claude/web/msd_ra_app_SIM.html",""),("hc","file:///home/claude/web/msd_ra_app_HC.html","")]
def norm(t): return re.sub(r'\s+','',t)
async def main():
  out={}
  async with async_playwright() as p:
    b=await p.chromium.launch()
    for name,url,js in CASES:
      pg=await b.new_page(viewport={"width":1200,"height":900}); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
      await pg.goto(url); await pg.wait_for_function("window.__ready"); await pg.evaluate("localStorage.clear()")
      if js: await pg.evaluate(js)
      await pg.evaluate("S.ui.mode='out';S.ui.tab='data';S.ui.slOpen={rare:true,manage:true};render();window.__printed=0;window.print=()=>{window.__printed++;}")
      t0=await pg.title()
      await pg.click("[data-rpdf]"); await pg.wait_for_function("window.__printed>0",timeout=20000)
      title=await pg.title()
      model=await pg.evaluate("JSON.stringify(docModel())")
      await pg.screenshot(path=f"screen_{name}.png")
      await pg.pdf(path=f"r_{name}.pdf",prefer_css_page_size=True,print_background=True)
      imgs=await pg.evaluate("document.querySelectorAll('#rpdf img').length")
      await pg.mouse.click(5,5)
      after=await pg.evaluate("[document.body.classList.contains('rp-on'),document.getElementById('rpdf').innerHTML.length,document.title,!!document.getElementById('rpPage')]")
      await pg.pdf(path=f"after_{name}.pdf")
      txt=subprocess.run(["pdftotext","-layout",f"r_{name}.pdf","-"],capture_output=True,text=True).stdout
      atxt=subprocess.run(["pdftotext",f"after_{name}.pdf","-"],capture_output=True,text=True).stdout
      info=subprocess.run(["pdfinfo",f"r_{name}.pdf"],capture_output=True,text=True).stdout
      pages=int(re.search(r'Pages:\s+(\d+)',info).group(1)); size=re.search(r'Page size:\s+(.*)',info).group(1)
      B=json.loads(model); T=norm(txt); miss=[]
      for blk in B:
        items=[]
        if blk["t"] in("title","h","p"): items=[blk["text"]]
        if blk["t"]=="table": items=blk["head"]+[c for r in blk["rows"] for c in r]
        if blk["t"]=="pics": items=[i.get("cap","") for i in blk["items"]]
        for it in items:
          if it and norm(it) not in T: miss.append(it[:40])
      pics=sum(len([i for i in blk["items"] if i.get("img")]) for blk in B if blk["t"]=="pics")
      out[name]=dict(title_print=title,title0=t0,pages=pages,size=size,blocks=len(B),missing=len(miss),miss=miss[:6],imgs=[imgs,pics],after=after,after_has_report=("근골격계 유해요인조사 및 위험성평가 보고서" in atxt),errs=errs)
      await pg.close()
    await b.close()
  print(json.dumps(out,ensure_ascii=False,indent=1))
asyncio.run(main())
