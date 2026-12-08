# 자세 분석 묶음: MediaPipe Pose(Apache-2.0) 파일들을 base64로 담은 스크립트 한 개.
# <script src> 로 읽으므로 USB(file://)에서도 동작. 본 앱과 같은 폴더에 둠.
import base64,json,os,sys
D='/home/claude/pose/npm/package'; OUT=sys.argv[1] if len(sys.argv)>1 else '/home/claude/pose/msd_pose_pack.js'
F=['pose.js','pose_solution_packed_assets_loader.js','pose_solution_simd_wasm_bin.js','pose_solution_simd_wasm_bin.wasm','pose_solution_packed_assets.data','pose_web.binarypb','pose_landmark_full.tflite']
parts=['/*! 근골격계 웹앱 — 자세 분석 묶음. MediaPipe Pose 0.5.1675469404 (Apache License 2.0, Google LLC) 포함 */\n(function(){var P={};']
for f in F:
    b=base64.b64encode(open(os.path.join(D,f),'rb').read()).decode()
    parts.append(f'P[{json.dumps(f)}]="{b}";')
parts.append('window.MSD_POSE_PACK={ver:"0.5.1675469404",model:"full",files:P};})();\n')
open(OUT,'w').write(''.join(parts)); print(OUT, round(os.path.getsize(OUT)/1e6,1),'MB')
