import json, subprocess, sys
from openpyxl import load_workbook
bad=0; tot=0
for s in [1,2,3]:
    f=f"x{s}.xlsx"; C=json.load(open(f+".json")); wb=load_workbook(f,data_only=True)
    js=json.loads(subprocess.check_output(["node","-e",f"""const c=require('./calc.js');const C={json.dumps(C)};
console.log(JSON.stringify({{rula:C.rula.map(x=>c.rula(x)),reba:C.reba.map(x=>c.reba(x)),nle:C.nle.map(x=>c.nle(x,x.kg))}}))"""]))
    w6,w7,w8=wb['6 RULA'],wb['7 REBA'],wb['8 NLE']
    for i in range(40):
        r=5+i; tot+=3
        e=(w6[f"P{r}"].value,w6[f"R{r}"].value,w6[f"S{r}"].value,w6[f"T{r}"].value); j=js["rula"][i]; g=(j["sA"],j["sB"],j["fin"],j["lv"])
        if tuple(e)!=g: bad+=1; print("RULA",s,i,C["rula"][i],e,g)
        e=(w7[f"N{r}"].value,w7[f"P{r}"].value,w7[f"R{r}"].value,w7[f"S{r}"].value); j=js["reba"][i]; g=(j["sA"],j["sB"],j["fin"],j["lv"])
        if tuple(e)!=g: bad+=1; print("REBA",s,i,C["reba"][i],e,g)
        j=js["nle"][i]; x=C["nle"][i]
        ex=dict(FM=w8[f"J{r}"].value,RWL=w8[f"Q{r}"].value,LI=w8[f"R{r}"].value,lv=w8[f"S{r}"].value)
        ok=True
        def close(a,b):
            if a in ("",None) and b in (None,""): return True
            if isinstance(a,(int,float)) and isinstance(b,(int,float)): return abs(a-b)<1e-6
            return False
        if not close(ex["FM"],j.get("FM")): ok=False
        if not close(ex["RWL"],j.get("RWL")): ok=False
        li_x=ex["LI"]; li_j=j.get("LI")
        if not (close(li_x,li_j) or (isinstance(li_x,str) and li_j is None)): ok=False
        if not ok: bad+=1; print("NLE",s,i,x,ex,{k:j.get(k) for k in ["FM","RWL","LI","lv"]})
print("cases",tot,"mismatch",bad)
