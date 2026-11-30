import asyncio, json, time, sys
from playwright.async_api import async_playwright
SC=json.load(open("scen.json")); KEY="hc-msd-ra-webapp-v1"; URL="file:///home/claude/web/msd_ra_app.html"
TABS=[("home","guide"),("common","site"),("common","procs"),("msd","check"),("msd","situ"),("msd","cond"),("msd","rula"),("msd","reba"),("msd","nle"),("msd","symp"),("msd","judge"),("msd","sheet"),("ra","reg"),("ra","prep"),("ra","targets"),("ra","risk"),("ra","part"),("ra","contract"),("ra","tbm"),("out","summary"),("out","data")]
def grade(v,lo,mid): return "" if v in ("",None) else ("하" if v<=lo else "중" if v<=mid else "상")
def num(v): return isinstance(v,(int,float)) and not isinstance(v,bool)
def oracle(S):
    lo,mid=S["risk"]["lo"],S["risk"]["mid"]; out={}
    for t in S["tasks"]:
        if not t.get("name"): continue
        m=S["risk"]["msd"].get(t["id"],{}); G=m["Y"] if num(m.get("Y")) else t.get("B"); H=m["Z"] if num(m.get("Z")) else t.get("A")
        I=G*H if num(G) and num(H) else ""; Sx=m["Q"]*m["R"] if num(m.get("Q")) and num(m.get("R")) else ""
        out[t["id"]]=(grade(I,lo,mid),grade(Sx,lo,mid))
    for o in S["risk"]["other"]:
        I=o["G"]*o["H"] if num(o.get("G")) and num(o.get("H")) else ""; Sx=o["Q"]*o["R"] if num(o.get("Q")) and num(o.get("R")) else ""
        out[o["id"]]=(grade(I,lo,mid),grade(Sx,lo,mid))
    J={}
    for p in S["procs"]:
        ts=[t for t in S["tasks"] if t["proc"]==p["id"] and t.get("name")]; mx=max([t["A"]*t["B"] for t in ts if num(t.get("A")) and num(t.get("B"))]+[0]); mg=S["symp"].get(p["id"],{}).get("mgmt",0) or 0
        c1,c2=S["judge"]["c1"],S["judge"]["c2"]; J[p["id"]]="1" if mx>=c1 and mg>=1 else "2" if (mx>=c2 or mg>=1) else "3"
    n=S["site"]["nW"]; g=int(S["site"]["group"]); g3=S["site"]["g3"]; doc=S["site"].get("docHM")
    L=[n>=50,n>=50,n>=300,n>=50 and not doc,n>=g,n>=(300 if g==300 else 100),n>=500,True,True]
    sc="" if n<50 else ("2명 이상" if (n>=500 if g3=="mfg" else n>=1000) else "1명 이상")
    return out,J,L,sc
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(); report={}
    for key,S in SC.items():
      errs=[]; ctx=await b.new_context(viewport={"width":1500,"height":900},accept_downloads=True); pg=await ctx.new_page()
      pg.on("pageerror",lambda e:errs.append(str(e))); pg.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
      await pg.goto(URL); await pg.evaluate(f"localStorage.setItem('{KEY}',{json.dumps(json.dumps(S,ensure_ascii=False))})"); await pg.reload(); await pg.wait_for_function("window.__ready")
      times={}
      for m,t in TABS:
        await pg.evaluate(f"(()=>{{S.ui.mode='{m}';S.ui.tab='{t}';}})()"); t0=time.time(); await pg.evaluate("render()"); times[t]=round((time.time()-t0)*1000)
      # dept filters
      for d in S["depts"]:
        for t in ["risk","summary","symp","check","cond","judge","procs"]:
          await pg.evaluate(f"(()=>{{S.ui.fDept='{d['id']}';S.ui.tab='{t}';}})()"); await pg.evaluate("render()")
      await pg.evaluate("S.ui.fDept='';")
      # oracle compare
      rr=await pg.evaluate("riskRows().map(r=>[r.id,r.J,r.T])"); js={a:(b_,c) for a,b_,c in rr}
      out,J,L,sc=oracle(S); rmis=[k for k in out if js.get(k)!=out[k]]
      pj=await pg.evaluate("S.procs.filter(p=>p.name).map(p=>[p.id,procStats(p).j[0]])"); jmis=[a for a,b_ in pj if J[a]!=b_]
      await pg.evaluate("S.ui.mode='common';S.ui.tab='site';render()")
      leg=await pg.evaluate("[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('규모별')).nextElementSibling.nextElementSibling.querySelectorAll('tr')")
      rows=await pg.evaluate("(()=>{const h=[...document.querySelectorAll('h3')].find(h=>h.textContent.includes('규모별'));let e=h.nextElementSibling;while(e&&!(e.tagName==='TABLE'&&e.querySelector('th')&&e.textContent.includes('근거')))e=e.nextElementSibling;return [...e.querySelectorAll('tr')].slice(1).map(r=>[r.cells[0].textContent,r.cells[2].textContent,r.cells[3].textContent])})()")
      lmis=[r[0] for r,exp in zip(rows,L) if (r[1]=="해당")!=exp]
      scshown=rows[0][2]; scok=(sc in scshown) if sc else ("비해당" in scshown)
      # KPI
      kp=await pg.evaluate("[sumSymp('resp'),validTasks().length]"); kok=kp==[sum(v["resp"] for v in S["symp"].values()),len([t for t in S["tasks"] if t.get("name")])]
      # export + backup roundtrip
      await pg.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
      async with pg.expect_download() as d: await pg.click("[data-act='xlsx']")
      dl=await d.value; await dl.save_as(f"exp_{key}.xlsx")
      async with pg.expect_download() as d: await pg.click("[data-act='backup']")
      dl=await d.value; await dl.save_as(f"bk_{key}.json")
      ls=await pg.evaluate(f"localStorage.getItem('{KEY}').length")
      pg2=await ctx.new_page(); pg2.on("pageerror",lambda e:errs.append("pg2:"+str(e))); pg2.on("dialog",lambda d:asyncio.ensure_future(d.accept()))
      await pg2.goto(URL); await pg2.evaluate("localStorage.clear()"); await pg2.reload(); await pg2.wait_for_function("window.__ready"); await pg2.evaluate("S.ui.mode='out';S.ui.tab='data';render()")
      await pg2.set_input_files("[data-import='1']",f"bk_{key}.json"); await pg2.wait_for_timeout(400)
      same=await pg2.evaluate("JSON.stringify(riskRows().map(r=>[r.id,r.J,r.T,r.U]))")==await pg.evaluate("JSON.stringify(riskRows().map(r=>[r.id,r.J,r.T,r.U]))")
      xss=await pg.evaluate("[window.__xss||0]")+await pg2.evaluate("[window.__xss||0]")
      report[key]=dict(errors=errs[:3],risk_mismatch=len(rmis),judge_mismatch=len(jmis),legal_mismatch=lmis,safety_count_ok=scok,kpi_ok=kok,roundtrip=same,xss=xss,ls_kb=round(ls/1024),slowest=max(times.items(),key=lambda x:x[1]))
      print(key,report[key],flush=True); await ctx.close()
    await b.close()
asyncio.run(main())
