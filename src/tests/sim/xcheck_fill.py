import sys, random, json
from openpyxl import load_workbook
seed=int(sys.argv[2]); random.seed(seed)
wb=load_workbook('/home/claude/tpl/main3f.xlsx'); w2=wb['2 공정·작업 목록']; w6=wb['6 RULA']; w7=wb['7 REBA']; w8=wb['8 NLE']
cases={"rula":[],"reba":[],"nle":[]}
DUR=["1시간 이하","1~2시간","2~8시간"]; CP=["양호","보통","불량"]
FS=[0.1,0.2,0.3,0.5,0.7,1,1.5,2,2.5,3,4,5,6,7,8,9,10,11,12,13,14,14.5,15,15.5,16]
for i in range(50):
    r=5+i
    x=dict(ua=random.randint(1,6),la=random.randint(1,3),wr=random.randint(1,4),wt=random.randint(1,2),mA=random.randint(0,1),fA=random.randint(0,3),neck=random.randint(1,6),trunk=random.randint(1,6),legs=random.randint(1,2),mB=random.randint(0,1),fB=random.randint(0,3))
    for c,k in zip("DEFGHIJKLMN",["ua","la","wr","wt","mA","fA","neck","trunk","legs","mB","fB"]): w6[f"{c}{r}"]=x[k]
    cases["rula"].append(x)
    y=dict(trunk=random.randint(1,5),neck=random.randint(1,3),legs=random.randint(1,4),load=random.randint(0,3),ua=random.randint(1,6),la=random.randint(1,2),wr=random.randint(1,3),coup=random.randint(0,3),act=random.randint(0,3))
    for c,k in zip("DEFGHIJKL",["trunk","neck","legs","load","ua","la","wr","coup","act"]): w7[f"{c}{r}"]=y[k]
    cases["reba"].append(y)
    z=dict(H=random.choice([10,20,25,30,40,50,63,64,70]),V=random.choice([0,30,75,76,120,175,180]),D=random.choice([10,25,40,80,175,180]),A=random.choice([0,30,90,135,140]),F=random.choice(FS),dur=random.choice(DUR),coup=random.choice(CP))
    kg=random.choice([5,10,15,23,30])
    for c,k in zip("DEFGHIK",["H","V","D","A","F","dur","coup"]): w8[f"{c}{r}"]=z[k]
    w2[f"B{19+i}"]="공정"; w2[f"C{19+i}"]=f"작업{i}"; w2[f"I{19+i}"]=kg
    z["kg"]=kg; cases["nle"].append(z)
wb.save(sys.argv[1]); json.dump(cases,open(sys.argv[1]+".json","w"),ensure_ascii=False)
