import sys,random,json,subprocess
from openpyxl import load_workbook
random.seed(int(sys.argv[2]))
wb=load_workbook('e.xlsx'); w6,w7,w8=wb['RULA'],wb['REBA'],wb['NLE']; n=w6.max_row
FS=[0.1,0.2,0.3,0.5,0.7,1,1.5,2,2.5,3,4,5,6,7,8,9,10,11,12,13,14,14.5,15,15.5,16]
C={"rula":[],"reba":[],"nle":[]}
for r in range(2,n+1):
    x=dict(ua=random.randint(1,6),la=random.randint(1,3),wr=random.randint(1,4),wt=random.randint(1,2),mA=random.randint(0,1),fA=random.randint(0,3),neck=random.randint(1,6),trunk=random.randint(1,6),legs=random.randint(1,2),mB=random.randint(0,1),fB=random.randint(0,3))
    for c,k in zip("DEFGHIJKLMN",["ua","la","wr","wt","mA","fA","neck","trunk","legs","mB","fB"]): w6[f"{c}{r}"]=x[k]
    y=dict(trunk=random.randint(1,5),neck=random.randint(1,3),legs=random.randint(1,4),load=random.randint(0,3),ua=random.randint(1,6),la=random.randint(1,2),wr=random.randint(1,3),coup=random.randint(0,3),act=random.randint(0,3))
    for c,k in zip("DEFGHIJKL",["trunk","neck","legs","load","ua","la","wr","coup","act"]): w7[f"{c}{r}"]=y[k]
    z=dict(H=random.choice([10,20,25,30,40,50,63,64,70]),V=random.choice([0,30,75,76,120,175,180]),D=random.choice([10,25,40,80,175,180]),A=random.choice([0,30,90,135,140]),F=random.choice(FS),dur=random.choice(["1시간 이하","1~2시간","2~8시간"]),coup=random.choice(["양호","보통","불량"]),kg=random.choice([5,10,15,23,30]))
    for c,k in zip("CDEFGHIK",["kg","H","V","D","A","F","dur","coup"]): w8[f"{c}{r}"]=z[k]
    C["rula"].append(x);C["reba"].append(y);C["nle"].append(z)
wb.save(sys.argv[1]); json.dump(C,open(sys.argv[1]+'.json','w'),ensure_ascii=False)
