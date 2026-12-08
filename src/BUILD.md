# 원본·조립·시험 안내 (개발용)

이 폴더는 웹앱을 **고치고 다시 만들 때** 쓰는 원본입니다. 현장 사용자는 볼 필요가 없습니다.
저장소 맨 위의 `index.html`·`sw.js` 등이 실제로 게시되는 완성본입니다.

## 구조

| 폴더 | 내용 |
|---|---|
| `app/msd_ra_app.html` | 본체(단일 HTML). 아래 모듈이 **주입된 상태**로 저장되어 있음 — 이 파일 자체가 기준 원본 |
| `app/build_pwa.py` | 본체 → 게시용 `index.html`·`sw.js`·`manifest`·아이콘·배포묶음 zip |
| `app/build_sim.py`, `app/build_hc.py` | 시뮬레이션판·사업장 전용판 만들기 (전용판 자료 `hc_state.json`은 공개 저장소에 두지 않음) |
| `modules/*.js, *.css` | 기능별 모듈 원본 (아래 표) |
| `modules/inject_*.py`, `inject_all.sh` | 모듈을 본체에 주입하는 스크립트. **다시 실행해도 같은 결과**(멱등)가 되도록 작성됨 |
| `tests/*` | 브라우저 자동 시험 (Playwright) |

## 모듈 (주입 순서)

| 순서 | 모듈 | 기능 |
|---|---|---|
| 1 | picwiz | RULA·REBA 그림으로 평가 |
| 2 | fieldview | 휴대폰 현장 보기 |
| 3 | xlimport | 엑셀에서 다시 불러오기 |
| 4 | **base** | 기반: 자료 버전·자동 변환, 복원 지점, 칸별 수정 시각, 기능 켜기·끄기, 오류 격리(`safe`, `hook`) |
| 5 | storage | 이 기기 저장 상태 점검 |
| 6 | sync | 휴대폰↔PC 변경분 (삭제 전달 포함) |
| 7 | todo | 오늘 할 일 |
| 8 | deploy | 홈 화면 앱(PWA)·새 버전 알림·첫 시작 |
| 9 | nlewiz | NLE 안내 입력·복합 들기 지수(CLI) |
| 10 | fieldplus | TBM 간편 기록·사진 용량 |
| 11 | admin | 기준·제도 변경 기록·간편 모드·엑셀 보호/안내 시트 |
| 12 | slim | 화면 정리(아래 고정 바, 저장·내보내기 3칸) |
| 13 | cycle | 업종 틀·정기평가 이어 하기 |
| 14 | tally | 증상 설문지 인쇄·집계 도우미 |
| 15 | post | 게시용 한 장·서명·공정 QR (QR: qrcode-generator, MIT) |
| 16 | extras | 달력(.ics)·불편 알리기 |
| 17 | guard | 내보내기 후 점검·자동 백업 폴더 |
| 20 | pose | 자세 분석 (시험): 사진 → MediaPipe Pose → 관절 각도 → RULA·REBA 부위 점수 초안. 모델은 msd_pose_pack.js(build_pack.py로 생성, npm @mediapipe/pose 0.5.1675469404, Apache-2.0)를 필요할 때만 읽음. 사진마다 pose.reset() 필수(정지 사진 옵션이 없어 앞 사진 위치를 이어 씀) |
| 19 | ops | 운영 보강: 미전송 경과 경고(어제 이전 → 빨강, 16시 이후 → 퇴근 전 안내), 현장 기기 오류 기록을 변경분 파일에 실어 PC로 전달 |
| 18 | rpdf | 보고서 PDF (워드·한글과 같은 docModel을 인쇄용 화면으로 그려 'PDF로 저장') |

## 고치는 방법 (규칙)

1. 새 기능은 **새 모듈**로 만들고 `HOOK.<자리>.push([이름, 함수, 기능키])`로 화면에 끼운다. 본체 함수는 가능한 한 직접 고치지 않는다.
   - 자리: `home`, `data`, `fvTop`, `fvBottom`, `fvItem`, `tab:<탭이름>`
   - 오류가 나도 그 칸만 안내로 바뀌고 나머지는 동작한다(`safe`).
2. 자료 구조를 바꾸면 `base.js`의 `SCHEMA`를 올리고 `MIGS[새 번호]`에 변환을 추가한다. 변환 전 자료는 복원 지점에 자동 보관된다.
3. 기능을 기기별로 끌 수 있게 `FEATS`에 키를 추가한다.
4. 개인별 증상 응답(건강정보)은 **저장하지 않는다** — 공정별 집계만.

## 조립

```bash
# 경로는 작업 환경 기준(/home/claude/...)으로 되어 있으니 환경에 맞게 바꿔 쓴다
cp app/msd_ra_app.html /home/claude/web/      # 본체
cp modules/* /home/claude/exp/                 # 모듈·주입 스크립트
bash /home/claude/exp/inject_all.sh            # 주입 + 시뮬레이션판·전용판 빌드
python3 /home/claude/web/build_pwa.py          # 게시본(deploy/site) + 배포묶음 zip
```

## 시험 (고친 뒤 반드시 전부)

```bash
cd tests/sim && python3 run.py        # 업종 8개 시나리오: 계산·판정·법정 항목·왕복·XSS
cd tests/hcweb && python3 exp_all.py  # 엑셀·워드·한글 내보내기 5종 (전용판 자료 필요)
# 기능별: pw, fv, xi, base, sync, todo, nw, tq, adm, cli, del, deploy, cyc, ty, pst, ex, guard, rpdf, ops, pose, slim
for d in pw fv xi base sync todo nw tq adm cli del deploy cyc ty pst ex; do (cd tests/$d && for f in t*.py rt*.py; do python3 $f; done); done
```

- 모든 시험에서 `errs []`(화면 오류 없음)여야 한다.
- 화면 복잡도: `tests/slim/measure.py`로 휴대폰 첫 작업 카드 위치(205px)·저장·내보내기 화면 길이(한 화면)를 확인한다.
- 일부 시험은 사업장 전용판(`msd_ra_app_HC.html`)과 그 자료를 쓴다. 공개 저장소에는 그 자료가 없으므로, 담당자 PC의 백업 파일로 대체한다.


## 조립 검사 (check_build.py)
inject_all.sh 가 조립 직후 자동 실행. 실패하면 조립 전 html 로 되돌리고 멈춤.
- 모듈 표식(/*XXX-END*/ 등) 정확히 한 번씩
- inject_*.py 의 rep 로 끼워 넣은 내용이 두 번 이상 들어가지 않았는지
- 같은 이름 function 중복, 스크립트 문법(node --check)
- '주의'는 끼워 넣은 내용이 html 에서 바뀐 경우: html 을 직접 고쳤다면 inject 스크립트도 같이 고칠 것. 뒤 모듈이 일부러 고친 경우는 check_build_changed_ok.txt 에 앞 40자를 적음

## 자세 분석 묶음
- `npm pack @mediapipe/pose` → `src/modules/build_pack.py` 로 msd_pose_pack.js 생성 → 저장소 루트에 index.html 과 함께 둠
- 서비스 워커는 이 파일을 처음 쓸 때 받아 별도 캐시(msdra-pose-버전)에 보관, 앱 업데이트 때 지우지 않음
- 시험: `node src/tests/pose/t_core.js`(합성 자세 11종), t_ui.py(화면), t_sw.py(오프라인)
