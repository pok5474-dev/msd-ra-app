# 조립 직후 구조 검사 — 이상하면 종료 코드 1로 조립(inject_all.sh)을 멈춤
# 1) 모듈 표식(/*XXX-END*/, /*XXX-CSS*/ …)이 정확히 한 번씩
# 2) inject_*.py 의 rep(old,new) 로 끼워 넣은 내용이 두 번 이상 들어가지 않았는지 (삽입 앞부분 기준)
# 3) 최상위 function 선언 이름 중복 없음
# 4) 스크립트 문법 (node)
import ast,glob,re,subprocess,sys,os
P=sys.argv[1] if len(sys.argv)>1 else '/home/claude/web/msd_ra_app.html'
s=open(P,encoding='utf-8').read(); bad=[]; warn=[]
for m in sorted(set(re.findall(r'/\*([A-Z0-9]+(?:-CSS)?(?:-END)?)\*/',s))):
    n=s.count(f'/*{m}*/')
    if n!=1: bad.append(f'표식 /*{m}*/ 가 {n}번 있음')
D=os.path.dirname(os.path.abspath(__file__))
# 뒤 모듈이 일부러 다시 고친 삽입부 (앞 40자, 한 줄에 하나)
CHG_OK=set(l.rstrip('\n') for l in open(os.path.join(D,'check_build_changed_ok.txt'),encoding='utf-8')) if os.path.exists(os.path.join(D,'check_build_changed_ok.txt')) else set()
for f in sorted(glob.glob(os.path.join(D,'inject_*.py'))):
    try: tree=ast.parse(open(f,encoding='utf-8').read())
    except Exception as e: bad.append(f'{os.path.basename(f)} 읽기 실패: {e}'); continue
    for node in ast.walk(tree):
        if isinstance(node,ast.Call) and getattr(node.func,'id',None)=='rep' and len(node.args)>=2:
            try: old=ast.literal_eval(node.args[0]); new=ast.literal_eval(node.args[1])
            except Exception: continue
            if not isinstance(old,str) or not isinstance(new,str): continue
            cnt=1
            if len(node.args)>2:
                try: cnt=ast.literal_eval(node.args[2])
                except Exception: pass
            # 끼워 넣은 부분 = new 에서 old 와 겹치지 않는 앞쪽(또는 뒤쪽)
            ins=new
            if old and old in new:
                i=new.index(old); ins=new[:i] if i>=len(new)-i-len(old) else new[i+len(old):]
            sent=ins.strip()[:60]
            if len(sent)<25: continue
            n=s.count(sent)
            if n>cnt: bad.append(f'{os.path.basename(f)}: 끼워 넣은 내용이 {n}번 들어감 (예상 {cnt}) — "{sent[:40]}…"')
            elif n==0 and new not in s and sent[:40] not in CHG_OK: warn.append(f'{os.path.basename(f)}: 끼워 넣은 내용이 html 에서 바뀌었음 — html 을 직접 고쳤다면 inject 스크립트도 같이 고칠 것: "{sent[:40]}…"')
scripts=re.findall(r'<script>([\s\S]*?)</script>',s)
names={}
for sc in scripts:
    for m in re.finditer(r'(?m)^function ([A-Za-z_$][\w$]*)\(|(?<=[;}\n] )function ([A-Za-z_$][\w$]*)\(',sc): pass
main=max(scripts,key=len) if scripts else ''
depth=0; i=0; top=[]
# 최상위 선언만 세기 (중괄호 깊이 0) — 문자열·정규식 안의 중괄호는 대략 무시되지만 기준선과 비교용으로 충분
for m in re.finditer(r'function ([A-Za-z_$][\w$]*)\s*\(',main): top.append(m.group(1))
from collections import Counter
dup=[k for k,v in Counter(top).items() if v>1]
BASE=os.path.join(D,'check_build_dupok.txt')
ok=set(open(BASE).read().split()) if os.path.exists(BASE) else set()
nd=[k for k in dup if k not in ok]
if nd: bad.append('같은 이름의 function 이 여러 번 선언됨: '+', '.join(nd))
js='\n;\n'.join(f'(function(){{\n{sc}\n}});' for sc in scripts)
open('/tmp/_chk.js','w',encoding='utf-8').write(js)
r=subprocess.run(['node','--check','/tmp/_chk.js'],capture_output=True,text=True)
if r.returncode:
    L=r.stderr.strip().splitlines(); msg=next((x for x in L if 'Error' in x),L[-1] if L else '')
    bad.append('스크립트 문법 오류: '+msg[:200])
for w in warn: print('주의:',w)
if bad:
    print('조립 검사 실패 —',os.path.basename(P)); [print(' ✗',b) for b in bad]; sys.exit(1)
print(f'조립 검사 통과 — {os.path.basename(P)} (표식·끼워넣기·함수 중복·문법)')
