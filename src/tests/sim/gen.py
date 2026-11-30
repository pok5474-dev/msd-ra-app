import random, json
CATS=["기계적","전기적","화학적","생물학적","물리적 (소음·진동·온열)","인간공학적","화재·폭발","작업환경 (조도·환기·밀폐)","사회심리적 (폭언·폭행·과로)","기타"]
ACCS=["끼임","부딪힘","물체에 맞음","떨어짐","넘어짐","절단·베임·찔림","감전","화상","중독·질식","소음성 난청","온열·한랭질환","감염","폭언·폭행 (정신적 피해)","기타"]
def scen(key,name,n,group,g3,depts,procNames,taskNames,seed,contractors=0,doc=False,lo=6,mid=12,xss=False):
    R=random.Random(seed); S={"site":{"name":name,"nW":n,"group":group,"g3":g3,"docHM":doc,"raDate":"2026-10-01","msdDate":"2026-09-15"},
      "procs":[],"tasks":[],"situ":{},"symp":{},"judge":{"c1":15,"c2":10,"op":{}},"risk":{"lo":lo,"mid":mid,"msd":{},"other":[],"photos":{}},
      "depts":[],"contractors":[],"cmeet":[],"council":[],"history":[],"targets":[],"tbm":[],"meetings":[],"attendees":[],"opinions":[],"shares":[],"photos":{},
      "seq":{"p":0,"t":0,"h":0,"d":0},"ui":{"mode":"out","tab":"summary","open":{},"fDept":"","rf":{}}}
    pc=0; tc=0; hc=0; per=max(1,n//len(depts))
    for di,dn in enumerate(depts):
        did=f"D{di+1:02d}"; kind="사내 협력업체" if di>=len(depts)-contractors else "직영"
        S["depts"].append({"id":did,"name":dn,"kind":kind,"leader":f"담당{di+1}","n":per})
        for k in range(R.randint(2,4)):
            pc+=1; pid=f"P{pc:03d}"; pn=R.choice(procNames)+f" {pc}"
            if xss and pc==1: pn='<img src=x onerror="window.__xss=1">공정'
            if xss and pc==2: pn='Q&A "따옴표" \'홑\' <b>굵게</b>'
            pw=max(1,per//3); S["procs"].append({"id":pid,"dept":did,"name":pn,"n":pw,"desc":"설명","equip":"설비"})
            resp=max(0,int(pw*R.uniform(.8,1))); sym=int(resp*R.uniform(.2,.7)); mg=int(sym*R.uniform(0,.6)); pain=int(mg*R.uniform(0,.5))
            S["symp"][pid]={"resp":resp,"sym":sym,"mgmt":mg,"pain":pain,"parts":[R.randint(0,sym) for _ in range(6)]}
            for t in range(R.randint(1,5)):
                tc+=1; tid=f"T{tc:03d}"; ho=[R.random()<.15 for _ in range(11)]
                tn=R.choice(taskNames)
                if xss and tc==1: tn='"><script>window.__xss=2</script>작업'
                T={"id":tid,"proc":pid,"name":tn,"nW":R.randint(1,20),"hours":R.choice([0.5,1,2,3,4,6,8,"",None]),"reps":R.choice([0,10,30,100,500,2000]),"kg":R.choice([0,1,5,10,15,20,25,30]),
                   "ho":ho,"A":R.randint(1,5),"B":R.randint(1,5),"hz":[R.random()<.4 for _ in range(6)],"content":"내용","cause":"원인"}
                if R.random()<.2: T["rula"]={k:R.randint(a,b) for k,a,b in [("ua",1,6),("la",1,3),("wr",1,4),("wt",1,2),("mA",0,1),("fA",0,3),("neck",1,6),("trunk",1,6),("legs",1,2),("mB",0,1),("fB",0,3)]}
                if R.random()<.2: T["reba"]={k:R.randint(a,b) for k,a,b in [("trunk",1,5),("neck",1,3),("legs",1,4),("load",0,3),("ua",1,6),("la",1,2),("wr",1,3),("coup",0,3),("act",0,3)]}
                if R.random()<.15: T["nle"]={"H":R.choice([25,40,60]),"V":R.choice([20,75,120]),"D":R.choice([25,80]),"A":R.choice([0,45,90]),"F":R.choice([0.5,2,6,12,16]),"dur":R.choice(["1시간 이하","1~2시간","2~8시간"]),"coup":R.choice(["양호","보통","불량"])}
                S["tasks"].append(T)
                m={}
                if R.random()<.3: m["Y"]=R.randint(1,5); m["AA"]=R.choice(["","사유"])
                if R.random()<.5: m.update({"K":"대책","N":R.choice(["김","이","박"]),"O":R.choice(["2026-01-01","2026-12-31","2027-06-30"])})
                if R.random()<.3: m.update({"P":"2026-10-10","Q":R.randint(1,5),"R":R.randint(1,5),"accept":R.choice(["","수용","수용 불가 — 추가 대책"])})
                if m: S["risk"]["msd"][tid]=m
            for h in range(R.randint(0,3)):
                hc+=1; o={"id":f"H{hc:03d}","proc":pid,"task":"작업","cond":"정상","cat":R.choice(CATS),"acc":R.choice(ACCS),"src":"순회점검","cause":"원인","G":R.randint(1,5),"H":R.randint(1,5)}
                if R.random()<.5: o.update({"K":"대책","N":"담당","O":R.choice(["2026-01-01","2027-01-01"])})
                if R.random()<.3: o.update({"P":"2026-10-01","Q":R.randint(1,5),"R":R.randint(1,5),"accept":R.choice(["","수용"])})
                S["risk"]["other"].append(o)
    if contractors:
        for d in S["depts"][-contractors:]:
            p=[x for x in S["procs"] if x["dept"]==d["id"]][0]
            S["contractors"].append({"name":d["name"],"work":"도급","proc":p["id"],"n":d["n"],"risk":"H001, H999"})
        S["cmeet"].append({"date":"2026-11-01","who":"협의","decide":"결정"})
    S["tbm"]=[{"date":"2026-11-2%d"%i,"start":"08:00","end":"08:10","place":"현장","proc":S["procs"][i]["id"],"leader":"반장","n":5,"hz":[{"link":S["tasks"][0]["id"],"hz":"위험","act":"대책","ok":True}],"ppe":[True],"health":{"n":0},"photos":{}} for i in range(min(3,len(S["procs"])))]
    S["history"]=[{"year":"2025","date":"2025-11-01","tasks":tc-3,"burden":5,"p1":2,"resp":n//2,"sym":n//4,"mgmt":n//10,"J":{"상":5,"중":4,"하":3},"T상":2,"total":12,"done":40,"overdue":3,"tbm":100}]
    S["targets"]=[{"kind":"기계·설비","name":"설비A","proc":S["procs"][0]["id"],"riskNo":"H001"},{"kind":"유해물질","name":"물질B","proc":S["procs"][-1]["id"]}]
    return key,S
SC=[scen("chem","(시뮬) 화학제품 제조",180,"50","mfg",["원료","반응","충전","포장","물류(협력)"],["원료 투입","반응기 운전","충전","포장","시료 채취"],["포대 투입","밸브 조작","드럼 운반","라벨 부착","샘플링"],1,contractors=1),
    scen("call","(시뮬) 콜센터",320,"300","etc",["상담1팀","상담2팀","상담3팀","IT지원"],["인바운드 상담","아웃바운드","민원 응대","전산 지원"],["헤드셋 통화·입력","모니터 입력","고객 폭언 응대"],2),
    scen("hotel","(시뮬) 호텔",260,"100","etc",["객실관리","식음료","조리","시설","세탁(협력)"],["객실 청소","연회 세팅","주방 조리","시설 보수","세탁"],["침대 메이킹","카트 밀기","테이블 운반","냄비 운반","린넨 운반"],3,contractors=1),
    scen("hub","(시뮬) 택배 허브 터미널",540,"100","mfg",["간선 하차","분류","상차","관리","하차 도급A(협력)","상차 도급B(협력)"],["간선 하차","휠소터 분류","권역 상차","수작업 분류"],["박스 하차","레일 분류","박스 상차","대형 화물 이동"],4,contractors=2),
    scen("lab","(시뮬) 대학 연구소",700,"300","etc",["화학 실험실","생물 실험실","기계 실험동","행정","시설(협력)"],["시약 취급","세포 배양","가공 실습","문서 업무","시설 유지"],["시약병 운반","후드 작업","선반 가공","장시간 입력"],5,contractors=1),
    scen("ship","(시뮬) 조선 블록 제작",2000,"50","mfg",["절단","소조립","대조립","도장","의장","크레인","협력A","협력B","협력C"],["강판 절단","소조립 용접","대조립 용접","블록 도장","배관 의장","크레인 신호"],["용접 자세","그라인딩","족장 이동","호스 운반","신호수"],6,contractors=3),
    scen("tiny","(시뮬) 센트럴키친 49명",49,"100","etc",["조리"],["전처리","조리","포장"],["채소 절단","솥 운반","포장"],7),
    scen("edge","(시뮬) 특수문자·경계값 <테스트>",50,"50","mfg",["부서&<1>","부서\"2\""],["공정"],["작업"],8,xss=True)]
json.dump({k:v for k,v in SC},open("scen.json","w"),ensure_ascii=False)
for k,v in SC: print(k,v["site"]["nW"],len(v["depts"]),len(v["procs"]),len(v["tasks"]),len(v["risk"]["other"]))
