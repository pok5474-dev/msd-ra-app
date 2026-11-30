import json,re,sys,zipfile
# 사용법: python3 mk_hwpx_tpl.py <한글 서식 파일.hwpx>
z=zipfile.ZipFile(sys.argv[1] if len(sys.argv)>1 else 'tpl.hwpx')
R=lambda n:z.read(n).decode('utf-8')
h=R('Contents/header.xml')
bf3='<hh:borderFill id="3" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0"><hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/><hh:leftBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:rightBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:topBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:bottomBorder type="SOLID" width="0.12 mm" color="#000000"/><hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/></hh:borderFill>'
bf4=bf3.replace('id="3"','id="4"').replace('</hh:borderFill>','<hc:fillBrush><hc:winBrush faceColor="#D9E2F3" hatchColor="#999999" alpha="0"/></hc:fillBrush></hh:borderFill>')
assert '<hh:borderFills itemCnt="2">' in h
h=h.replace('<hh:borderFills itemCnt="2">','<hh:borderFills itemCnt="4">')
i=h.find('</hh:borderFills>'); h=h[:i]+bf3+bf4+h[i:]
h=h.replace('</hh:styles></hh:refList>','</hh:styles><!--BINLIST--></hh:refList>'); assert '<!--BINLIST-->' in h
s=R('Contents/section0.xml')
a=s.index('<hs:sec '); a=s.index('>',a)+1; assert s.startswith('<hp:p id="0"',a)
e=s.index('</hp:ctrl></hp:run>',a)+len('</hp:ctrl></hp:run>')
secHead=s[:a]; firstP=s[a:e]
hpf=R('Contents/content.hpf')
hpf=re.sub(r'<opf:title/>','<opf:title>{{TITLE}}</opf:title>',hpf)
hpf=hpf.replace('synthetic-fixture-author','{{AUTHOR}}')
hpf=re.sub(r'(<opf:meta name="CreatedDate" content="text">)[^<]*',r'\1{{DATE}}',hpf)
hpf=re.sub(r'(<opf:meta name="ModifiedDate" content="text">)[^<]*',r'\1{{DATE}}',hpf)
hpf=re.sub(r'(<opf:meta name="date" content="text">)[^<]*',r'\1{{DATEK}}',hpf)
hpf=re.sub(r'<opf:item id="BIN\d+"[^>]*/>','',hpf)
hpf=hpf.replace('</opf:manifest>','{{BINITEMS}}</opf:manifest>')
T={"version":R('version.xml'),"header":h,"secHead":secHead,"firstP":firstP,"settings":R('settings.xml'),"container":R('META-INF/container.xml'),"rdf":R('META-INF/container.rdf'),"manifest":R('META-INF/manifest.xml'),"hpf":hpf}
json.dump(T,open('hwpx_tpl.json','w'),ensure_ascii=False)
print(len(json.dumps(T,ensure_ascii=False)), hpf[-500:])
print(firstP[:200])
