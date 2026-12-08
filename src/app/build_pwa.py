import hashlib,json,os,shutil,zipfile
src='/home/claude/web/msd_ra_app.html'; out='/home/claude/deploy/site'
shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
s=open(src).read()
NAME="근골격계 유해요인조사·위험성평가"
head=('<link rel="manifest" href="manifest.webmanifest">\n<meta name="theme-color" content="#1F4E79">\n'
 '<link rel="apple-touch-icon" href="apple-touch-icon.png">\n<link rel="icon" href="icon-192.png">\n'
 '<meta name="apple-mobile-web-app-capable" content="yes">\n<meta name="mobile-web-app-capable" content="yes">\n'
 '<meta name="apple-mobile-web-app-title" content="유해요인·위험성">\n<meta name="apple-mobile-web-app-status-bar-style" content="default">\n')
assert '</head>' in s; s=s.replace('</head>',head+'</head>',1)
s=s.replace('<footer>오프라인 단일 파일 · ','<footer>홈 화면에 추가하면 오프라인에서도 동작 · ')
open(out+'/index.html','w').write(s)
for f in ['icon-192.png','icon-512.png','apple-touch-icon.png']: shutil.copy('/home/claude/deploy/'+f,out+'/'+f)
# 자세 분석 묶음 (시험 기능) — 필요할 때만 받고, 받은 뒤엔 앱 업데이트와 관계없이 보관
PACK='/home/claude/pose/msd_pose_pack.js'
shutil.copy(PACK,out+'/msd_pose_pack.js')
packver=hashlib.sha1(open(PACK,'rb').read()).hexdigest()[:10]
man={"name":NAME+" 웹앱","short_name":"유해요인·위험성","lang":"ko","start_url":"./","scope":"./","display":"standalone","orientation":"any",
 "background_color":"#ffffff","theme_color":"#1F4E79","description":"근골격계 유해요인조사와 위험성평가를 현장에서 입력·관리하는 오프라인 웹앱. 입력 자료는 각 기기 안에만 저장됩니다.",
 "icons":[{"src":"icon-192.png","sizes":"192x192","type":"image/png","purpose":"any maskable"},{"src":"icon-512.png","sizes":"512x512","type":"image/png","purpose":"any maskable"}]}
json.dump(man,open(out+'/manifest.webmanifest','w'),ensure_ascii=False,indent=1)
h=hashlib.sha256()
for f in sorted(os.listdir(out)): h.update(open(out+'/'+f,'rb').read())
ver=h.hexdigest()[:10]
sw=f'''// 오프라인 실행용 (버전 {ver}) — 웹앱 파일이 바뀌면 이 번호가 바뀌어 새 버전 알림이 뜹니다
const V="msdra-{ver}", ASSETS=["./","./index.html","./manifest.webmanifest","./icon-192.png","./icon-512.png","./apple-touch-icon.png"];
self.addEventListener("install",e=>{{ e.waitUntil(caches.open(V).then(c=>c.addAll(ASSETS))); }});
const PV="msdra-pose-{packver}";
self.addEventListener("activate",e=>{{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V&&k!==PV).map(k=>caches.delete(k)))).then(()=>self.clients.claim())); }});
self.addEventListener("message",e=>{{ if(e.data==="skip")self.skipWaiting(); }});
self.addEventListener("fetch",e=>{{ const r=e.request; if(r.method!=="GET")return; const u=new URL(r.url); if(u.origin!==location.origin)return;
 if(u.pathname.endsWith("/msd_pose_pack.js")){{ e.respondWith(caches.open(PV).then(c=>c.match(r,{{ignoreSearch:true}}).then(hit=>hit||fetch(r).then(res=>{{ if(res.ok)c.put(r,res.clone()); return res; }})))); return; }}
 e.respondWith(caches.open(V).then(c=>c.match(r,{{ignoreSearch:true}}).then(hit=>hit||(r.mode==="navigate"?c.match("./index.html"):null)).then(hit=>hit||fetch(r)))); }});
'''
open(out+'/sw.js','w').write(sw)
open(out+'/.nojekyll','w').write('')
readme=f'''{NAME} 웹앱 — 배포 묶음 (버전 {ver})

[올리는 방법]
이 폴더의 파일을 그대로 https 주소로 열리는 웹 공간(GitHub Pages, 사내 웹서버, Netlify 등)의 한 폴더에 올리면 됩니다.
서버 프로그램이나 DB는 필요 없습니다. 반드시 https로 열려야 오프라인 실행과 홈 화면 추가가 됩니다.

[자료 보관 원칙]
- 이 웹앱에는 사업장 자료가 들어 있지 않습니다(빈 양식).
- 입력 자료는 각 휴대폰·PC의 브라우저 안에만 저장되며, 서버로 전송되지 않습니다.
- 사업장 자료는 보건관리 담당자가 '백업 파일(.json)'로 나눠 주고, 각 기기에서 한 번 불러옵니다.

[자세 분석 (시험) 묶음]
msd_pose_pack.js 는 사진으로 RULA·REBA 초안을 만드는 시험 기능용 파일입니다(약 21MB, MediaPipe Pose · Apache-2.0).
필요할 때만 한 번 받아 기기에 보관하며, 이 파일이 없어도 다른 기능은 그대로 동작합니다. 게시할 때 index.html 과 같은 곳에 함께 올리세요.

[업데이트]
새 index.html과 sw.js를 덮어쓰면, 사용자가 다음에 열 때 '새 버전이 준비되었습니다 → 지금 적용'이 뜹니다. 입력 자료는 유지됩니다.
'''
open(out+'/읽어보기.txt','w').write(readme)
z='/home/claude/outputs/웹앱_배포묶음.zip'
with zipfile.ZipFile(z,'w',zipfile.ZIP_DEFLATED) as zf:
    for f in sorted(os.listdir(out)): zf.write(out+'/'+f,f)
print(ver,sorted(os.listdir(out)), os.path.getsize(z)//1024,'KB')
