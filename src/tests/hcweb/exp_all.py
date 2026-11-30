import asyncio,shutil,json,zipfile
from playwright.async_api import async_playwright
from lxml import etree
import openpyxl, docx
from hwpx.tools.package_validator import validate_editor_open_safety
CASES=[("base_blank","file:///home/claude/web/msd_ra_app.html","S=BLANK();migrate();"),
 ("base_mfg","file:///home/claude/web/msd_ra_app.html","S=inferModes(SAMPLES.mfg[1]());migrate();"),
 ("base_hosp","file:///home/claude/web/msd_ra_app.html","S=inferModes(SAMPLES.hosp[1]());migrate();"),
 ("hc_weird","file:///home/claude/web/msd_ra_app_HC.html","S.site.name='HC <&> \"테스트\" \\u0007\\uD800 😀';S.notes.msd+='\\n\\u000B제어문자';"),
 ("sim","file:///home/claude/web/msd_ra_app_SIM.html","")]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); ctx=await b.new_context(accept_downloads=True)
    for name,url,js in CASES:
      pg=await ctx.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e))); dl=[]; pg.on("dialog",lambda d:(dl.append(d.message),asyncio.ensure_future(d.accept())))
      await pg.goto(url); await pg.wait_for_function("window.__ready"); await pg.evaluate("localStorage.clear()")
      if js: await pg.evaluate(js)
      await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
      res={}
      for act in ["xlsx","docx","hwpx"]:
        async with pg.expect_download(timeout=60000) as d: await pg.click(f"[data-act='{act}']")
        fn=f"t_{name}.{act}"; shutil.copy(await (await d.value).path(),fn)
        z=zipfile.ZipFile(fn); bad=[]
        for n in z.namelist():
          if n.endswith(('.xml','.rels','.hpf','.rdf')):
            try: etree.fromstring(z.read(n))
            except Exception as e: bad.append((n,str(e)[:80]))
        if act=="xlsx": openpyxl.load_workbook(fn); 
        if act=="docx": docx.Document(fn)
        if act=="hwpx":
          r=validate_editor_open_safety(fn); bad+= [str(x) for x in r.validate_package.issues] + ([str(r.document_validation_error)] if r.document_validation_error else []) + ([] if r.reopen_ok else ['reopen'])
        res[act]=bad or "ok"
      print(name,res,errs,dl); await pg.close()
    await b.close()
asyncio.run(main())
