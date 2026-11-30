import asyncio,shutil,subprocess,zipfile,re
from playwright.async_api import async_playwright
from hwpx.tools.package_validator import validate_editor_open_safety
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); c=await b.new_context(accept_downloads=True); pg=await c.new_page(); errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    await pg.goto("file:///home/claude/web/msd_ra_app_HC.html"); await pg.wait_for_function("window.__ready")
    await pg.evaluate("""(()=>{ const ph=Object.values(S.risk.photos).find(q=>q.before).before; const L=tbmList();
      for(let i=0;i<3;i++)L.push({id:'TB-t'+i,date:'2026-11-2'+i,start:'08:00',end:'08:15',proc:S.procs[1].id,leader:'이○○',n:4,hz:[{link:'P04',hz:'언더커버',act:'받침대'}],photos:{p1:ph},via:'현장 보기 간편 기록'});
      S.lawlog=[{id:'LW-1',date:'2026-11-25',what:'위험성 등급 기준',change:'상 13→12점',basis:'사업장 지침',who:'김○○'}]; save(); S.ui.mode='out';S.ui.tab='data';render(); })()""")
    await pg.wait_for_timeout(500)
    for k in ['docx','hwpx']:
      async with pg.expect_download() as d: await pg.click(f"[data-act='{k}']")
      shutil.copy(await (await d.value).path(),f"t2.{k}")
    print("errs",errs); await b.close()
asyncio.run(main())
r=subprocess.run(["python3","/tmp/ooxml_val.py","t2.docx"],capture_output=True,text=True).stdout.strip().splitlines()[-1]; print("docx xsd:",r)
x=zipfile.ZipFile("t2.docx").read("word/document.xml").decode(); print("docx law:", "기준·제도 변경 기록" in x, "TBM 2026-11-21" in x, len(re.findall(r'<w:drawing',x)))
v=validate_editor_open_safety("t2.hwpx"); print("hwpx issues:",[str(i) for i in v.validate_package.issues][:3], v.document_validation_error, v.reopen_ok)
h=" ".join(zipfile.ZipFile("t2.hwpx").read(n).decode('utf8','ignore') for n in zipfile.ZipFile("t2.hwpx").namelist() if n.endswith('.xml')); print("hwpx law:","기준·제도 변경 기록" in h, "TBM 2026-11-22" in h)
