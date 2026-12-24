# 내 책 읽기 · 요약 (my-book-app) v1.19

한국어·영어 **어떤 스캔본/전자책 PDF든 내 기기에만 올려서** 쪽을 넘기며 보고 · 읽어주고 · 요약하는 **범용 책 읽기 PWA(Progressive Web App)** 입니다.
공개 저장소에는 앱 코드(HTML·CSS·JS·아이콘)만 들어 있고, **책 PDF·추출 텍스트·OCR 결과·북마크·메모·요약·Gemini API 키는 모두 사용자의 기기 브라우저 저장소(IndexedDB / localStorage)에만** 저장됩니다. 어디로도 전송되지 않습니다.

- 배포 주소: `https://sajo2210-star.github.io/my-book-app/`
- 로그인·회원가입·광고·분석 도구 없음
- 서버 없이 브라우저 혼자서 동작 (HTTPS에서 홈 화면 앱으로 설치 가능)
- **저작권 0% BYO 구조**: 교재·정답지·해설지처럼 각자 정당하게 가진 PDF를 각자 기기에 올려 쓰는 방식 (my-toeic-app과 같음)
- **손가락으로 앱 크기가 바뀌지 않게 고정**: `viewport`를 `maximum-scale=1, user-scalable=no, viewport-fit=cover`로 두고, `html, body`에 `touch-action: pan-y; overscroll-behavior-x: none;`을 적용하며 `gesturestart` 이벤트를 취소합니다(세로 스크롤만 허용). `html/body`에는 `overflow-x: hidden`을 두지 않아(구형 iPadOS Safari에서 상단 고정 탭·띠가 스크롤과 함께 사라지던 원인 제거) 가로 넘침은 안쪽 카드에서만 막습니다. 입력 요소는 16px 이상이라 iOS Safari 입력칸 자동 확대가 없습니다.

## 4개 탭 (초슬림 상단 탭)

- **v1.19 마침표 뒤 공백 누락("점" 오독) 영구 수정**: OCR 텍스트에서 마침표(`.`) **바로 뒤에 공백 없이** 한글·영문이 붙으면(`아닙니다.AI를`, `식입니다.이`, `됩니다.AI가`, `줍니다.WHY는`) Google Cloud TTS가 문장 끝 마침표가 아니라 도메인·파일명의 점처럼 오인해 `.`을 **`"점"`이라고 소리 내어 읽던** 문제를 고쳤습니다. 화면에 보이는 원문·`지금 읽는 줄`·문장 목록·요약은 **그대로 두고**, TTS로 보내는 글(`cleanTextForTts`)에서만 `insertSpaceAfterTightPeriodForTts`로 마침표 뒤에 한 칸을 띄웁니다 — `아닙니다.AI를 → 아닙니다. AI를`, `식입니다.이 → 식입니다. 이`, `됩니다.AI가 → 됩니다. AI가`, `줍니다.WHY는 → 줍니다. why는`, `OK.그럼 → OK. 그럼`, `good.다음 → good. 다음`. 소수점·버전(`3.14`, `1.25배`, `v1.18`), 약어(`U.S.`, `e.g.`, `Ph.D.`), 도메인·파일명(`google.com`, `github.io`, `index.html`, `app.js`), 말줄임표(`...`)는 건드리지 않습니다. `cleanTextForTts` 결과가 바뀌면 TTS 캐시 키 해시도 바뀌므로 새 음성을 자동으로 받습니다.
- **v1.18 대문자 영단어 발음 · 고립 마침표("점") 제거**: `STORY`, `WHY`, `NATIVE`, `CYCLE`처럼 **전부 대문자로 적힌 일반 영단어**를 TTS가 약어·이니셜로 착각해 `S-T-O-R-Y`처럼 철자 하나씩 읽던 문제를 고쳤습니다. 화면에 보이는 원문·`지금 읽는 줄`·문장 목록·요약은 **그대로 두고**, TTS로 보내는 글(`cleanTextForTts`)에서만 `STORY는 → story는`, `WHY는 → why는`, `NATIVE는 → native는`, `CYCLE은 → cycle은`, `SYNC → sync`, `PROMPT → prompt`, `AGENT → agent`, `WORKFLOW → workflow`처럼 소문자로 바꿉니다. 진짜 약어(`AI`·`API`·`OCR`·`LLM`·`SQL`·`TOEIC`…)와 모음이 없는 약어(`PDF`·`SNS`·`KTX`·`HTML`…)는 대문자 그대로입니다. 또 OCR 잡음으로 섞인 **고립 마침표**(`" . "`, `" .. "`, 줄 머리 점, 점뿐인 줄)를 지워 `"점"`이라고 읽던 문제를 없앴습니다 — 소수점(`3.14`)·약어(`U.S.`, `e.g.`)·문장 끝 마침표(`합니다.`)는 그대로입니다.
- **v1.17 줄넘김 읽기 자연스럽게 · 다음 쪽 바로 이어 읽기**: PDF에서 낱말 중간에 줄이 바뀐 글(`소식부\n터`, `결과\n물을`)을 그대로 공백으로 이어 붙여 `소식부 터`, `결과 물을`처럼 낭독이 끊기고 어색하던 문제를 고쳤습니다. 이제 줄 경계를 판단해 **조사·어미로 이어지는 줄은 공백 없이**(`소식부|터 → 소식부터`, `시대에|는 → 시대에는`, `습관|이 → 습관이`), **어절 사이 줄바꿈은 공백 하나**(`할 수|있습니다 → 할 수 있습니다`), **영문 하이픈 줄바꿈은 붙여서**(`algo-\nrithm → algorithm`) 이어 붙이며, **문장 끝 부호·제목·불릿·빈 줄(문단) 경계는 그대로** 둡니다. `Google Cloud TTS` 자동 넘김도 고쳤습니다 — 현재 쪽 **마지막 덩어리를 읽는 동안 다음 쪽 첫 덩어리를 백그라운드로 미리 받아**(자동 넘김 ON · 상한 미도달 · 429 쿨다운 아님 · 다음 쪽 글이 있을 때만) 쪽을 넘기는 순간 **대기 0초로 바로 이어 읽고**, 글자가 준비된 다음 쪽은 **캔버스 그림을 그리기 전에 낭독부터 시작**합니다. 화면의 단일 `#ttsAudio`를 끝까지 재사용하고 사용자 탭에서 오디오 재생 권한을 열어(iOS Safari) 쪽·덩어리마다 새 `Audio`를 만들지 않으며, `ended`·`error`가 겹쳐도 **자동 넘김은 딱 한 번만** 실행합니다. 스캔 쪽이면 OCR이 끝나는 대로 자동으로 읽습니다.
- **v1.16 요약 자동 저장 · 삭제한 책의 요약 영구 보관**: `내장 핵심 요약`·`Gemini 깊은 요약` 결과가 만들어지는 **즉시** 버튼을 누르지 않아도 IndexedDB `summaries`에 자동 저장됩니다(같은 `(bookId·시작 쪽·끝 쪽·종류)`는 본문이 같으면 재사용, 다르면 덮어쓰기 — 중복 레코드 0 · `bookTitle` 제목 스냅숏 함께 저장 · 토스트 `요약을 서재에 자동 저장했어요.`). 결과 카드의 저장 버튼은 `✓ 자동 저장됨` 비활성 초록 배지가 되고 그 옆에 `📋 요약 복사`·`▷ 요약 읽어주기`가 남습니다. `서재`에서 책을 삭제(`🗑 삭제`)하면 책 PDF·메타·표지·OCR 캐시·북마크만 지우고 **저장한 요약은 지우지 않으며**, 서재 맨 아래 **`📝 보관된 요약`** 섹션(삭제된 책이 있을 때만 표시)에 제목·범위·모드·날짜·본문·`복사`·`삭제`로 다시 볼 수 있습니다. `내 서재` 집계(`저장한 요약 N개`)에도 보관된 요약이 그대로 포함됩니다.
- **v1.15 요약 지정 범위 펼침 메뉴**: 요약 탭의 `지정 범위`를 숫자 입력칸 2개 + `적용` 버튼 대신 **펼침 메뉴(`<select>`) 2개** `[ 9쪽 ▾ ] ~ [ 11쪽 ▾ ]`(`#sumRangeStartSelect` · `#sumRangeEndSelect`)로 바꿨습니다. 옵션은 그 책의 **`1쪽` ~ `${book.totalPages}쪽`(예: 361쪽)** 전체라 내 책이 어디까지인지 한눈에 보이고, 숫자 키패드가 화면을 가리지 않습니다. 드롭다운을 바꾸는 즉시 범위가 반영되고 `요약할 범위: 9~11쪽 (3쪽) · 현재 361쪽` 안내도 바로 갱신됩니다(적용 버튼 없음). 시작 쪽을 끝 쪽보다 크게 고르면 끝 쪽 = 시작 쪽, 끝 쪽을 시작 쪽보다 작게 고르면 시작 쪽 = 끝 쪽으로 자동 보정됩니다.
- **v1.14 Google Cloud TTS 단락 묶음 · 설정 정리**: 문장 1개씩 호출하는 대신 지금 쪽 문장들을 자연스러운 호흡 순서로 합쳐 **UTF-8 1,400바이트(한글 약 450자) 이내 '단락 묶음'**으로 통째로 요청·캐시·재생합니다(`buildGcpChunks`). 현재 덩어리를 읽는 동안 **다음 덩어리 1개를 백그라운드 프리페치**해 전환 틈이 없고, `지금 읽는 줄`에는 그 덩어리의 문장 범위(`문장 1~8 / 8`)와 덩어리 글을 보여 줍니다. 설정에서 `Google Cloud · Chirp 3: HD`를 고르면 쓰지 않는 **`읽기 목소리 (기기 음성)` 블록을 숨기고**, 대신 Google Cloud 카드의 `목소리` 드롭다운 오른쪽 **`▶ 미리듣기`**로 Chirp 3: HD / Neural2 / WaveNet을 바로 비교해 들을 수 있습니다.
- **v1.13 아이폰 상단 Safe Area**: `--safe-top: env(safe-area-inset-top, 0px)`을 `.app-shell` padding-top · `.tabs-bar` sticky `top` · `.book-top-sticky` `top: calc(--safe-top + --sticky-top-offset)`에 반영하고, 화면 맨 위에 전체 폭 불투명 `fixed` 가림막 `#safeTopScrim`(높이 = `--safe-top` · 배경 `--ground` · `z-index: 29` · `pointer-events: none`)을 둡니다. 홈 화면 PWA에서 스크롤해도 4개 탭 바는 상태바(시계·배터리) 바로 아래에 머물러 윗부분이 잘리지 않습니다. `--safe-top`이 `0px`인 PC·Android에서는 높이 0 · 기존 초슬림 여백(390×844 상단 3줄 139→141px)을 유지합니다.

### 1. 책 읽기 (기본 탭)
- **상단 고정 띠 맨 위 (my-toeic-app v1.45 스타일)**: `[ 책 선택 ▾ ]` (선명한 블루 솔리드 `#2563EB` + 흰 글씨) `|` (2×22px 구분선) `◀ [ 쪽 입력 ] ▶` (둥근 캡슐 그룹) 네 칸 한 줄. 책을 바꾸면 그 책의 **마지막 읽던 쪽**에서 이어 열립니다.
- **쪽 자동 이동**: 쪽 번호를 입력한 뒤 **Enter**를 누르거나 바깥을 터치해 **blur**만 돼도 바로 그 쪽으로 이동합니다 (`inputmode="numeric"`, `enterkeyhint="go"`, `이동` 버튼 없음). 빈 값·숫자가 아닌 값·쪽 범위 밖 값은 현재 쪽으로 되돌아갑니다(범위 밖은 1~전체 쪽으로 보정). `◀`/`▶`로 한 쪽씩 이동.
- **v1.4 상단 고정 3줄 초슬림**: ① 탭 바 `[책 읽기] [요약] [서재] [설정]` ② `[책 선택 ▾] | ◀ [쪽] ▶` ③ `[▷ 읽기]` ↔ `■ 중지` · `[1.0x ▾]`(0.8x~2.0x) · `[▾ 도구 펼치기]`(기본 접힘, 펼치면 `▴ 도구 감추기` · v1.11). `[▾ 도구 펼치기]`를 펼치면 **한 줄**(v1.9): `[☑ 자동]` · 줌 `[－] 100% [＋] [맞춤]` · `[✨ 요약]`(요약 탭으로 이동)이 함께 놓이고(480px 이상 넓은 화면에서는 `자동 넘김` · `✨ 요약하기` 전체 이름, v1.11: 남는 폭을 세 블록에 고르게 배분해 왼쪽 끝부터 오른쪽 끝까지 빈틈없이 채움), 그 아래 `전체 OCR N/M쪽` 진행바 + `[전체 인식]/[⏸ 일시정지]/[▶ 이어서 인식]`이 패널로 나옵니다. 스캔 책의 전체 OCR이 남아 있으면 3줄 맨 아래 **3px 초슬림 파란 진행선**과 `[▾ 도구 펼치기]` 옆 **짧은 상태 뱃지(`70/222`)**만 표시해 줄 수를 늘리지 않습니다. **v1.6 비율 조정**: 2줄에서는 쪽 입력 칸을 슬림화(모바일 50px · PC 60px)해 줄어든 폭을 전부 `[책 선택 ▾]` 드롭다운에 몰아주고, 3줄에서는 빈 여백을 없애 도구 버튼이 `1.0x ▾` 오른쪽부터 줄 끝까지 가로로 늘어납니다(OCR 뱃지는 그 안에서 도구 버튼 바로 왼쪽).
- **v1.4 본문 맨 위 — 스캔한 책(PDF) 이미지 뷰어**: 상단 3줄 고정 띠 바로 아래에 책 쪽이 먼저 오고(카드 여백·머리글 축소), `추출 텍스트 & 지금 읽는 줄` 카드는 그 아래에 옵니다. **PDF.js 페이지 렌더링**: pdf.js 3.11.174를 앱 안 `vendor/pdfjs/3.11.174/`(같은 출처, 서비스 워커 앱 셸 캐시)에서 먼저 불러오고 실패할 때만 cdnjs로 폴백(v1.2). 쪽을 화면 폭에 맞춰 캔버스에 렌더(고해상도 기기 DPR 반영, 최대 2배). 줌은 50%~300%. 임시 캔버스에 그린 뒤 표시 캔버스로 복사해 쪽을 빠르게 연달아 넘겨도 이전 렌더와 부딪히지 않습니다. 렌더가 끝나면 `page.cleanup()`으로 쪽 자원을 정리합니다.
- **추출 텍스트 & 지금 읽는 줄 카드 (접이식, v1.4: 책 이미지 아래)**: PDF 텍스트 레이어에서 뽑은 문장 목록(문장 번호·한국어/영어 자동 분리, 제목 줄은 따로)과 재생 중 현재 문장 하이라이트(`지금 읽는 줄`)를 보여 줍니다. 목록 안에서 현재 문장으로 자동 스크롤되며, 문장을 누르면 그 문장부터 읽습니다. `☆ 북마크`로 지금 쪽을 북마크(★)합니다.
- **무료 OCR (v1.3 — 자동)**: 글자가 거의 없는 이미지 스캔 쪽을 열면(내장 텍스트 12자 미만, OCR 캐시 없음) **자동으로 OCR을 시작**합니다(기본 ON · 설정에서 끌 수 있음). 노란 경고 대신 `스캔 이미지 글자를 자동으로 읽는 중… 45%` 같은 차분한 진행 표시가 뜨고, 끝나면 바로 추출 텍스트 목록에 채워 IndexedDB(`ocr`)에 캐시합니다(쪽 배지 `OCR 글자`). **`▷ 이 쪽 읽기`**를 누르면 글자가 없어도 자동으로 OCR(또는 진행 중 OCR 완료)을 기다렸다가 바로 낭독을 시작하고, `■ 중지`로 대기를 깔끔히 취소합니다. `자동 넘김` 중에는 지금 읽는 동안 **다음 1쪽을 조용히 미리 OCR**(동시에 1건, 현재 쪽이 우선)해 다음 쪽을 끊김 없이 읽습니다. OCR 결과가 비공백 4자 미만인 그림/백지 쪽은 `empty`로 마킹해 무한 재시도하지 않고, 자동 넘김 중이면 짧게 안내 후 다음 쪽으로 넘어갑니다. 자동 OCR이 꺼졌거나 실패(오프라인)했을 때만 수동 `🔍 이 쪽 글자 인식(OCR)` / `↻ 다시 OCR` 버튼이 조용한 띠로 보입니다. Tesseract.js 5(CDN) `kor+eng`, 처음 한 번만 인터넷 연결 필요.
- **책 전체 OCR (v1.3 — 전체 글자 인식)**: `서재`의 책 카드에 `📖 전체 글자 인식` 버튼(진행 중 `⏸ 일시정지`, 일부 완료 `▶ 이어서 인식 (42/268)`, 완료 `✅ OCR 완료 268/268`)이 있고, 스캔 책이 아직 전체 OCR 미완료면 `책 읽기` 상단에도 `전체 OCR 42/268쪽` + 진행바 + `[전체 인식]/[⏸ 일시정지]` 한 줄 컨트롤이 보입니다. Tesseract 작업은 **언제나 1건만 직렬 실행**하고, 도중에 다른 쪽으로 넘어가거나 `▷ 이 쪽 읽기`를 누르면 **그 쪽을 즉시 최우선**(priority 0)으로 처리한 뒤 큐로 돌아갑니다. 쪽마다 끝나는 즉시 `ocr` 캐시(텍스트·`empty`·내장 텍스트 쪽 `native` 마커)에 저장하므로 앱을 닫았다 다시 열어도 **`▶ 이어서 인식`으로 완료된 쪽을 건너뛰고 이어서** 합니다. 내장 텍스트가 충분한 쪽은 OCR 없이 자동 건너뛰어 완료 카운트에 넣고, 쪽마다 캔버스·페이지 자원을 즉시 해제하며 `약 8분 남음`처럼 예상 남은 시간을 보여 줍니다. 저장된 전체 OCR 캐시는 `요약`(현재 쪽·최근 5쪽·지정 범위)에도 그대로 쓰입니다.
- **구형 iPadOS 15 안전망 (`html.sticky-fallback`)**: sticky가 풀리는 환경에서만 JS가 한 번 래치로 켜고, 탭 바와 고정 띠를 순수 CSS `position: fixed`(+컴포지터 승격)로 고정합니다. 스크롤 중에는 DOM·스타일을 바꾸지 않아 흔들림 0px. 빠진 높이는 탭 전환·리사이즈 때만 `.content`의 padding-top으로 채웁니다.

### 2. 요약
- **범위 선택**: `현재 쪽` / `최근 5쪽` / `지정 범위 (시작~끝 쪽)`. 현재 페이지는 책 읽기의 지금 쪽을 따라갑니다. **v1.15 `지정 범위`**: `<select>` 드롭다운 2개(`#sumRangeStartSelect` · `#sumRangeEndSelect`)를 `[ 9쪽 ▾ ] ~ [ 11쪽 ▾ ]` 한 줄(높이 42px · `flex: 1` · `min-width: 0`)로 배치하고 옵션은 `1쪽`~`전체 쪽` 전체를 `DocumentFragment`로 한 번에 만듭니다(같은 쪽수면 재생성 스킵). 바꾸는(`change`) 즉시 반영·자동 보정(시작 > 끝이면 끝 = 시작 / 끝 < 시작이면 시작 = 끝), 책을 열면 현재 쪽~현재+2쪽으로 prefill하고 현재 쪽·책이 바뀌면 1~전체 쪽으로 안전하게 클램핑·동기화합니다.
- **① ⚡ 내장 핵심 요약 (무료 · 오프라인 · 즉시)**: 서버·API 키 0원. 문장 빈도·위치 기반 간이 TF-IDF 추출 요약으로 **핵심 문장 3~5개 + 핵심 키워드 칩 5~8개**. 한국어 조사·영어 불용어 제거.
- **② ✨ Gemini 깊은 요약 (선택형)**: 설정 탭에 사용자가 넣은 본인 무료 Gemini API 키가 있을 때만 브라우저에서 `generativelanguage.googleapis.com`으로 직접 호출합니다(모델: `gemini-3.5-flash-lite` — v1.10에서 2026-12-01 옛 텍스트 모델 종료에 맞춰 교체). **API 키는 `x-goog-api-key` 헤더로만 보내고 URL·요청 본문·콘솔·요약 결과·내보내기 파일에 남기지 않습니다.** 키가 없으면 키 발급 안내(Google AI Studio)와 `설정에서 키 넣기` 버튼을 보여 줍니다. 모델이 종료·이용 제한되면 Google 원문 대신 깔끔한 한국어 안내(`지금 고른 모델(…)은 Google이 더 이상 제공하지 않아요…`)를 토스트로 보여 줍니다.
- **③ 📋 요약 프롬프트 복사**: 범위 본문 + 깔끔한 요약 지시문을 한 번에 클립보드에 복사(제미나이 앱·EBS AI이솦 등에 붙여넣기 용).
- 결과 카드 (v1.16): **만들어지면 바로 자동 저장**(IndexedDB `summaries` · 같은 책·같은 범위·같은 종류는 중복 없이 하나만 유지 · `bookTitle` 제목 스냅숏 저장 · 토스트 `요약을 서재에 자동 저장했어요.`) · `▷ 요약 읽어주기`(TTS, 현재 문장 하이라이트) · `📋 요약 복사`(핵심 문장/본문 + 핵심 키워드를 클립보드로) · `✓ 자동 저장됨`(비활성 초록 배지 — 저장한 기록을 서재에서 지웠을 때만 `💾 서재에 저장` 버튼으로 돌아옵니다).
- 글자가 없는 스캔 쪽은 안내 문구로 OCR을 먼저 하도록 알려 줍니다.

### 3. 서재
- **`+ 책 PDF 올리기`**: 여러 권 한 번에 추가 · IndexedDB `books`에 Blob 저장(한 파일 300MB 이하, PDF만) · 페이지 수 자동 확인 · 올리면 바로 책 읽기로 이어집니다.
- **책 목록**: **왼쪽 책표지 썸네일(64×90px, v1.11)** · 제목(✏️ 제목 편집) · 전체 쪽수 · 마지막 읽던 쪽 · 진행률 바 · `▶ 이어 읽기` · `📖 전체 글자 인식`(v1.3: `⏸ 일시정지` / `▶ 이어서 인식 (42/268)` / `✅ OCR 완료 268/268`) · 🗑 삭제(**v1.16**: 확인 문구 `이 책 PDF를 서재에서 삭제할까요? 저장된 요약은 보관함에 남아요.` — 책 PDF·메타·표지 캐시·OCR 캐시·북마크·메모만 지우고 **저장한 요약은 영구 보존**해 서재 맨 아래 `📝 보관된 요약`에 남김).
- **표지 썸네일 (v1.11)**: PDF 1쪽을 폭 160px JPEG(`quality: 0.72`)로 **처음 한 번만** 렌더해 IndexedDB `covers` 스토어에 영구 캐시합니다(기기 안에만 저장 · 외부 전송 0). 이미 올라가 있던 책도 `서재` 탭을 열면 백그라운드에서 **한 권씩 순차적으로** 생성되며(서재 탭을 보고 있을 때만 · 메모리 보호), 실패하거나 파일이 없는 책은 깔끔한 책 아이콘 플레이스홀더를 보여 줍니다.
- **책별 북마크·메모**: `한 줄 메모 추가`(쪽 번호 + 메모) · 목록에서 `열기`(그 쪽으로 이동) · `삭제`.
- **책별 저장한 요약**: 종류 배지(내장/Gemini) · 범위·날짜 · 미리보기 · 펼쳐서 핵심 문장·키워드·본문 보기 · 삭제.
- 다른 기기에서 가져온, 이 기기에 PDF가 없는 기록은 `📦 가져온 기록 (책 PDF 없음)`으로 제목별로 모아 보여 줍니다.
- **📝 보관된 요약 (v1.16)**: 서재에 없는 책(삭제된 책 · 다른 기기에서 가져온 요약)의 요약만 서재 맨 아래 섹션에 모아 보여 줍니다 — 제목 스냅숏(`📕 「책 제목」`, 없으면 `삭제된 책`) · 모드 배지 · 범위·날짜 · 핵심 키워드 · 본문(펼침 없이 바로) · `복사` · `삭제`. 보관된 요약이 0개면 섹션을 숨깁니다. 요약 자체는 개별 `삭제` 버튼으로만 지워지고, `전체 초기화`는 기존대로 전부 지웁니다.

### 4. 설정
- **🎨 화면 테마**: `다크(기본) / 라이트 / 자동` — `localStorage my_book_theme_v1`, `<head>` 인라인 스크립트로 첫 페인트 전에 적용(깜빡임 없음). 자동은 기기 설정(`prefers-color-scheme`)을 따라갑니다.
- **📷 스캔 쪽 자동 글자 인식 (OCR)** (v1.3): `스캔 쪽 자동 글자 인식(OCR)` 토글 — 기본 ON, `my_book_settings_v1.ocrAuto`에 저장. 끄면 스캔 쪽을 열어도 자동으로 읽지 않고 `🔍 이 쪽 글자 인식(OCR)` 버튼을 눌렀을 때만 인식합니다(`▷ 이 쪽 읽기`는 꺼져 있어도 OCR 후 읽음).
- **🔊 읽어주기 (TTS) 목소리 & 기본 속도**:
  - **읽어주기 방식** (`my_book_tts_engine_v1`, 기본 `device`): `시스템에 따름 (무료 · 오프라인)` / **`Google Cloud · Chirp 3: HD (월 100만 자 무료 · 추천)`** (`gcp`, v1.12) / `Gemini AI 음성 (2027-01 종료 예정)` (`gemini`, 기존 호환 유지).
  - **기기 음성**: 기기에 설치된 한국어·영어 TTS 목소리 목록에 품질 배지(`★ 고급` / `표준`)를 붙여 보여 주고, 맨 위에 **`시스템에 따름`** 옵션(기본값 · `__system__`, v1.11에서 `시스템 기본 음성 (아이폰 설정 따름)`을 짧고 범용적인 문구로 교체)이 있어 `u.voice`를 지정하지 않고 `u.lang`만으로 **기기 설정의 음성(아이폰이면 예: 지안(프리미엄))**을 그대로 따릅니다. 그 아래 `자동 — 고급 음성 우선`(`value=""`)을 고르면 **가장 자연스러운 고급 한국어 음성**(Premium/Enhanced/고급/향상/Natural/Neural/Online/WaveNet → Google 한국의 · Microsoft · Sora · Yuna 순)을 자동으로 먼저 골라 읽습니다. `▶ 미리듣기` 버튼으로 *“안녕하세요. 오늘도 좋은 책 한 쪽을 함께 읽어 볼까요?”* 샘플을 들어 볼 수 있습니다. 기기에 한국어 기본형만 있고 고급 음성이 없으면 `설정`과 `책 읽기` 하단에 접이식 1줄 안내(*더 자연스러운 목소리: 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 한국어 → 유나(고급) 받기 (구 iOS: 콘텐츠 말하기)* — v1.11 iOS 26 이름 반영)가 나타납니다.
  - **한국어 텍스트 전처리(`cleanTextForTts`)**: 스캔·PDF 추출 텍스트의 줄 중간 강제 개행 병합, 머리글·쪽번호(`- 12 -`, `p. 7`, `3쪽`, `제목 | 45`)·특수 기호(`■`, `▶`, `•`, 연속 `-`/`=`) 제거, 하이픈 줄바꿈 정리, 문장 부호 기준 자연스러운 쉼(200~320ms, `ttsPauseMs` — v1.7). **문장 나누기(`splitSentences`)**는 소수(`1.1`, `3.5MB`)·복점 약어(`U.S.`, `e.g.`, `Ph.D.`)·닫는 따옴표(`”`, `’`)·PDF 줄바꿈을 이어 붙이고, `“…”라고 말했다` 같은 화자 표시는 따로 쪼개지 않습니다(v1.7).
  - **문장 건너뛰기 방지(v1.7)**: 기기 음성 낭독 중 iOS Safari가 일시적 오류(`interrupted`·`audio-busy`·`synthesis-failed` 등)를 내거나 12자 이상 문장이 220ms 안에 `onend`로 꺼지면 **건너뛰지 않고 같은 문장을 300ms 뒤 1회 자동 재시도**합니다(재시도까지 실패한 문장만 다음 문장으로 넘어가고 `ttsStats.retries/skipped`에 조용히 기록). 중지·새 읽기 때는 옛 utter의 `onstart/onend/onerror`를 먼저 끊어 지연 이벤트가 새 세션을 건드리지 못하게 하고, `speechSynthesis.paused`면 `resume()`을 한 번 부릅니다.
  - **연속 큐 낭독 (v1.8 · 기본값)**: `낭독 방식`을 `연속 큐 (안 끊김 · 추천)`(`ttsMode: "queue"`)으로 두면 `buildTtsChunks()`가 문장을 150~260자 안팎의 덩어리(문단·문장 경계, `maxChars` 220자)로 묶고, `startDeviceQueue()`가 **터치 제스처 안에서 `speechSynthesis.speak()` 네이티브 큐에 `setTimeout` 없이 한꺼번에 투입**합니다(iOS 음성 엔진이 스스로 이어 읽어 문장이 씹히는 문제 방지). 260자를 넘는 단일 문장은 쉼표·세미콜론·공백 기준으로 나누며(글자 손실 0), 덩어리마다 `startIdx`/`endIdx`를 유지해 하이라이트가 맞춰집니다. 중간 덩어리 `onerror`는 남은 덩어리(현재 포함)만 1회 재투입하고 `canceled`/`interrupted`는 즉시 무시합니다. `문장별 (하이라이트 강조)`(`ttsMode: "sentence"`)을 고르면 v1.7 문장별 낭독(재시도·조기 onend 가드)을 그대로 사용합니다.
  - **빈 상태 `cancel()` 금지(v1.8)**: `cancelSpeechInternal()`은 `speechSynthesis.speaking || pending`일 때만 `cancel()`을 부릅니다(iOS Safari에서 직후 `speak()`를 삼키던 버그 방지).
  - **Gemini AI 음성(선택형 · 기기 내 키 사용)**: Gemini AI 목소리 드롭다운(`my_book_gemini_tts_voice_v1`, 기본 `Kore` — Kore 차분한 여성, Aoede 밝은 여성, Puck 경쾌한 남성, Charon 중후한 남성, Zephyr 부드러운 음성 외 5종). 공식 Gemini TTS API(`gemini-2.5-flash-preview-tts:generateContent`, `responseModalities: ["AUDIO"]`, `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`)를 **`x-goog-api-key` 헤더로만** 호출합니다(URL/본문/로그/내보내기 미노출). 응답의 base64 `audio/L16` PCM(24kHz mono 16-bit LE)을 브라우저에서 표준 WAV Blob으로 바꿔 `<audio>`로 재생하며 속도(`playbackRate`)가 연동됩니다. 같은 책·쪽·목소리 결과는 **IndexedDB `tts_cache`**에 저장해 다시 API를 부르지 않고 즉시 재생합니다. 키가 없거나 네트워크 오류·할당량(429) 초과 시 토스트 안내와 함께 자동으로 기기 TTS로 이어 읽습니다. **429를 받으면 10분 세션 쿨다운(`geminiTtsCooldownUntil`)**에 들어가 그동안은 Gemini를 다시 부르지 않고 터치 즉시 기기 음성으로 직행합니다(iOS Safari 제스처 차단 방지). `▶ 미리듣기`도 Gemini 선택 시 Gemini TTS로 샘플을 재생하며 실패하면 상태줄·토스트로 이유를 알려 줍니다.
  - **Google Cloud TTS · Chirp 3: HD (v1.12 · 추천 · 4개 기기 공통 AI 음성)**: `ttsEngine === "gcp"`일 때만 보이는 전용 카드에서 Google Cloud TTS API 키(`my_book_gcp_tts_key_v1`, `type="password"` + 보기 토글 · 이 기기 localStorage 전용 · JSON 백업 미포함 · 하드코딩 0)를 넣고 `키 저장` → `연결 테스트`(실제 `POST https://texttospeech.googleapis.com/v1/text:synthesize` 호출, 키는 **`X-Goog-Api-Key` 헤더로만** — URL 쿼리 키 파라미터 0건). 성공 문구 `✅ 연결 성공 — Chirp 3: HD (ko-KR-Chirp3-HD-Kore) · MP3 N바이트 수신`, 401/403/429/네트워크 실패는 친절한 한국어 오류(키 미노출). 목소리는 `Chirp 3: HD` 여성 6(Kore 기본, Aoede, Leda, Zephyr, Callirrhoe, Autonoe) · 남성 4(Charon, Puck, Fenrir, Orus) + 절약/대체 `Neural2` 3(월 100만 자 무료) · `WaveNet` 3(월 400만 자 무료) = 16종(`my_book_gcp_tts_voice_v1`). 말하기 속도는 상단 기본 속도(0.8x~2.0x)가 `audioConfig.speakingRate`로 자동 연동(재생 배속은 1.0 — 이중 반영 없음). 요청 1건은 UTF-8 1,500바이트 이하로 안전 분할(`splitByUtf8Bytes`, 문장 부호 → 공백 경계 · 글자 손실 0 · Google 5,000바이트 한도 여유). 응답 base64 MP3는 **IndexedDB `tts_cache`**에 `gcp:목소리:속도:해시` 키(`mime: audio/mpeg`, `mp3Buffer`)로 영구 캐시해 같은 문장은 다시 들을 때 **API 호출 0회·0원**. 429/할당량 초과 시 **세션 10분 쿨다운** 후 즉시 `시스템에 따름` 기기 음성으로 자동 폴백, 키 없음/401/403·네트워크 오류도 기기 음성 자동 폴백 + 카드형 토스트 안내. `▶ 미리듣기`도 현재 엔진이 `gcp`면 Chirp 3: HD로 미리듣기(키 없으면 기기 음성으로 미리듣기 + 안내).
  - **Google Cloud TTS 단락 묶음 호출 · 설정 정리 (v1.14)**: `buildGcpChunks(sentences, 1400)`가 현재 쪽 문장들을 자연스러운 호흡 순서로 `" "`로 이어 붙여 **UTF-8 1,400바이트 이내(한글 약 450자 · 5,000바이트 API 한도 여유)** 덩어리로 묶고, 문장마다였던 `text:synthesize` 호출을 **덩어리 당 1회**로 줄입니다(한국어 8문장 · 약 366자 쪽 → 886바이트 1덩어리 · 1회 호출). 한 문장이 1,400바이트를 넘을 때만 `splitByUtf8Bytes`로 문장 부호·공백에서 나눠 같은 문장 인덱스로 넣습니다(글자 손실 0). IndexedDB `tts_cache` 키도 덩어리 텍스트 기준 `gcp:목소리:속도:해시(chunkText)`로 저장해 **같은 쪽을 다시 들으면 API 호출 0회·0원**. 현재 덩어리를 재생하는 동안 **다음 덩어리 1개를 백그라운드로 미리 받아 캐시**(`prefetchGcpChunk` · `gcpPrefetchCalls/gcpPrefetchHits`)해 덩어리 전환 틈이 없고, 상한 초과·429 쿨다운·폴백 중에는 프리페치하지 않습니다. `지금 읽는 줄`에는 현재 덩어리의 첫~끝 문장 범위(`지금 읽는 줄 · 문장 1~8 / 8 · 묶음 1/3`)와 덩어리 글을 표시하고 문장 목록은 그 범위를 모두 하이라이트합니다. 오류·429·상한 도달 시에는 기존과 똑같이 `시스템에 따름` 기기 음성 자동 폴백 + 카드형 14px 토스트. 기기 음성(`시스템에 따름`)·Gemini AI 음성은 기존 방식을 그대로 둡니다(기기 음성은 `ttsMode: "queue"` 연속 큐 유지).
  - **설정 정리 (v1.14)**: 읽어주기 방식을 `Google Cloud · Chirp 3: HD`로 고르면 쓰지 않는 **`읽기 목소리 (기기 음성)` 블록**(`#deviceVoiceRow` 드롭다운·미리듣기·`#voicePreviewStatus`, 설명문 `#voiceSystemHint`, 목소리 개수 안내 `#voiceHint`, 접이식 고급 음성 안내 `#voiceAdviceSettings`)을 `hidden`으로 깔끔하게 숨깁니다. `읽기 언어`·`기본 속도`·`자동 넘김`은 그대로 보입니다. `시스템에 따름`으로 되돌리면 기기 음성 블록이 그대로 복원됩니다. Google Cloud 카드의 `목소리` 드롭다운 오른쪽에 **`▶ 미리듣기` 버튼(`#gcpVoicePreviewBtn`)**을 두어 선택한 Chirp 3: HD / Neural2 / WaveNet 목소리로 짧은 한국어 샘플(`안녕하세요. 오늘도 좋은 책 한 쪽을 함께 읽어 볼까요?`)을 바로 재생하고(같은 목소리·속도는 캐시 재사용 · 상태줄 `#gcpVoicePreviewStatus`), 키가 없거나 429 쿨다운 중이면 이유를 한국어로 안내합니다.
  - **Google Cloud TTS 사용량 카운터 · 이 기기의 월 안전 상한 (v1.12)**: Google Cloud 콘솔 Quota에는 월 글자 수 하드 캡이 없고 분당 요청 수 제한(`Chirp3RequestsPerMinutePerProject` 기본 200회/분)만 있으므로, 앱이 기기별 상한을 직접 지킵니다. `localStorage my_book_gcp_usage_v1`에 이번 달(`YYYY-MM`) 전송 글자 수와 캐시 절약 횟수를 조용히 집계해 카드에 `이번 달 사용량(이 기기): 약 12,400 / 200,000자 (캐시 절약 38회)`처럼 표시하고, `my_book_gcp_monthly_cap_v1`(기본 **200,000자** — 4개 기기 합산 80만 자로 월 100만 자 무료 안에 안전 · `0` = 무제한 · 0이 아니면 최소 10,000자)를 숫자 입력으로 바꿀 수 있습니다. 상한의 **80% 도달 시 주황(amber) 경고**, **100% 도달 시 API 호출을 자동 차단**하고 즉시 무료 기기 음성으로 폴백 + `이 기기의 월 안전 상한(200,000자)에 도달해 무료 기기 음성으로 전환했어요.` 카드형 토스트. 캐시에 있는 문장은 상한과 무관하게 0원으로 재생됩니다.
  - **접이식 콘솔 세팅 안내 4줄**: ① `Cloud Text-to-Speech API` 활성화 & 결제 계정 연결 ② API 키 제한(HTTP 리퍼러 `https://sajo2210-star.github.io/*` + `Cloud Text-to-Speech API`만 허용) ③ **`예산 알림($1) + 할당량에서 Chirp3RequestsPerMinutePerProject를 분당 10~20회로 낮추기 (월 글자 수 캡은 앱 안전 상한 사용)`** ④ 발급된 키를 위 칸에 붙여 넣고 `연결 테스트`.
  - 읽기 언어(자동 감지/한국어/English) · 기본 속도(0.8x~2.0x) · 자동 다음 쪽 넘김 (책 읽기 컨트롤 바와 양방향 동기화).
- **✨ Gemini API 키 (선택)**: `<input type="password">` — 키 저장 · 연결 테스트(`POST /v1beta/models/gemini-3.5-flash-lite:generateContent`로 키와 지금 고른 모델이 실제로 응답하는지 확인) · 키 삭제 · 모델 선택(`gemini-3.5-flash-lite`). 키는 이 기기의 `localStorage my_book_gemini_key_v1`에만 저장되고 화면에 다시 표시하지 않습니다.
- **🗂️ 데이터 관리**: 북마크·요약·메모 JSON 내보내기 / 가져오기(책 PDF·Gemini 키는 백업에 미포함) · 전체 초기화.
- 하단: 앱 버전 `v1.19` · 저작권 푸터 `© 2026 경남대학교 로컬크리에이터학과 최우영`.

## 저장소에 올라가는 것 / 내 기기에만 저장되는 것

| 구분 | 위치 |
|---|---|
| 앱 코드 (`index.html`, `sw.js`, `manifest.webmanifest`, `icons/`) | GitHub Pages 공개 저장소 |
| 책 PDF (ArrayBuffer) | IndexedDB `my-book-app-db` › `book_files` (v1.2). v1.1 이하의 `books.blob`은 열 때 자동으로 옮겨집니다 |
| OCR 결과 캐시 | IndexedDB › `ocr` (키 `책id:쪽` — v1.3: OCR 텍스트, `empty`(그림/백지), `native`(내장 텍스트 쪽 완료 표시) 세 종류) |
| Gemini AI 음성 캐시 (WAV) | IndexedDB › `tts_cache` (키 `book:책id:쪽\|목소리\|텍스트해시\|길이`) |
| Google Cloud TTS 음성 캐시 (MP3, v1.12) | IndexedDB › `tts_cache` (키 `gcp:목소리:속도:텍스트해시` · 레코드 `mime: audio/mpeg`, `mp3Buffer` — 같은 문장을 어느 책·쪽에서든 재사용) |
| 서재 책표지 썸네일 (JPEG dataURL, ~160px) | IndexedDB › `covers` (v1.11 · 키 `책id`, 기기 안에만) |
| 북마크·메모 | IndexedDB › `marks` |
| 저장한 요약 | IndexedDB › `summaries` |
| 테마 | localStorage `my_book_theme_v1` |
| 읽기 목소리·속도·자동 넘김·자동 OCR·모델·낭독 방식(`ttsMode`) | localStorage `my_book_settings_v1` |
| 읽어주기 방식(device/gcp/gemini) · Gemini AI 목소리 · Google Cloud TTS 목소리 | localStorage `my_book_tts_engine_v1`, `my_book_gemini_tts_voice_v1`, `my_book_gcp_tts_voice_v1` |
| Gemini API 키 | localStorage `my_book_gemini_key_v1` |
| Google Cloud TTS API 키 (v1.12) | localStorage `my_book_gcp_tts_key_v1` (이 기기에만 · JSON 백업 미포함) |
| Google Cloud TTS 이번 달 사용량 · 캐시 절약 횟수 (v1.12) | localStorage `my_book_gcp_usage_v1` (`{ month: "YYYY-MM", chars, cacheSaves }` — 월이 바뀌면 자동 0) |
| Google Cloud TTS 이 기기의 월 안전 상한 (v1.12) | localStorage `my_book_gcp_monthly_cap_v1` (기본 200,000자 · 0 = 무제한 · 최소 10,000자) |

- **서비스 워커** `sw.js`: `CACHE_NAME = "my-book-app-v19"`, 같은 출처 앱 셸(`index.html`·아이콘·`vendor/pdfjs/3.11.174/pdf.min.js`·`pdf.worker.min.js`)만 네트워크 우선 캐시. 외부 CDN(Tesseract.js/언어 모델·CMap, pdf.js 폴백)·TTS·Gemini API 요청은 가로채지 않습니다.
- **IndexedDB** `my-book-app-db` 버전 4 (v1.11에서 `covers` 스토어 추가 · v1.2에서 `book_files` · v1.1에서 `tts_cache` 추가). 업그레이드는 스토어만 더하고 기존 기록(books·book_files·ocr·marks·summaries·tts_cache)은 그대로 둡니다.
- **manifest**: `name: "내 책 읽기 · 요약"`, `short_name: "내 책 읽기"`, `start_url: "./"`, `display: "standalone"`, 다크 테마 색 `#101114`. 아이콘 192/512(PIL로 만든 책 아이콘).

## 외부 서비스 (선택 · 사용자가 누를 때만)

- pdf.js 3.11.174 — 앱 안 `vendor/pdfjs/3.11.174/`(Apache-2.0, LICENSE 포함)에서 로드. 그 로딩이 실패할 때만 cdnjs 폴백, 한글 CMap·표준 폰트가 필요한 PDF에서만 `cdn.jsdelivr.net`(pdfjs-dist)에서 해당 조각을 받습니다
- Tesseract.js 5 + `kor+eng` 언어 데이터(`tessdata.projectnaptha.com`) — 스캔 쪽을 열었을 때의 자동 OCR(기본 ON · 설정에서 끌 수 있음), `▷ 이 쪽 읽기`, `전체 글자 인식`, 수동 `이 쪽 글자 인식(OCR)`/`다시 OCR`을 눌렀을 때만. 자동 넘김 중 다음 쪽 프리페치도 같은 OCR로 이 기기 브라우저 안에서만 처리합니다(결과는 IndexedDB에만 저장).
- Google Gemini API `generativelanguage.googleapis.com` — 설정에 본인 키를 넣고 `Gemini 깊은 요약`/`연결 테스트`를 눌렀을 때, 또는 읽어주기 방식을 `Gemini AI 음성`으로 골라 읽기·미리듣기를 했을 때만 (키는 `x-goog-api-key` 요청 헤더로만 전송, TTS는 `gemini-2.5-flash-preview-tts` 모델)
- **Google Cloud Text-to-Speech API** `texttospeech.googleapis.com/v1/text:synthesize` (v1.12) — 설정에서 본인 Google Cloud TTS API 키를 넣고 읽어주기 방식을 `Google Cloud · Chirp 3: HD`로 고른 뒤 읽기·미리듣기·`연결 테스트`를 했을 때만 호출합니다. 키는 **`X-Goog-Api-Key` 요청 헤더로만** 전송하며 URL·요청 본문·화면·로그·내보내기 파일에 남기지 않습니다. 받은 음성 MP3는 이 기기 IndexedDB `tts_cache`에만 저장됩니다.
- 그 밖의 서버 전송 없음

## 검증

- Playwright 헤드리스로 합성 한국어+영어 혼합 5쪽 PDF(저장소 미포함, 별도 scratch)와 1쪽 이미지 스캔 PDF로 검증:
  - 390×844 다크/라이트 · 768×1024 (구형 iPadOS `sticky-fallback` ON) · 1280×800 PC 다크
  - 업로드 → 서재 등록 → 책 읽기 표시 → 블루 책 선택 + 캡슐 쪽 이동(Enter/blur) → 가로 넘침 0 · 겹침/잘림 0
  - 스크롤 후 상단 고정 gap 0 · 폴백 좌표 변화 0px
  - 내장 핵심 요약 · 프롬프트 복사 · 요약 저장 → 서재 표시 · Gemini 키 미입력 안내 · (모의 응답) Gemini 요약에서 키 미노출
  - 테마 전환 · 푸터 · 키 저장/삭제 · 내보내기/가져오기 · 전체 초기화
  - 스캔 쪽 OCR 안내 버튼 → 실제 OCR(`kor+eng`) 인식 → IndexedDB 캐시
  - pageerror 0 · 콘솔 오류 0
- 스크린샷: `tool-results/pwa_book_v10_read_390.png`, `pwa_book_v10_summary_390.png`, `pwa_book_v10_library_390.png`

## v1.1 한국어 음성 개선 (2026-12-24)

- `APP_VERSION = "1.1"`, `meta app-version = "1.1"`, `sw.js` `CACHE_NAME = "my-book-app-v2"`, IndexedDB `my-book-app-db` 버전 2(`tts_cache` 스토어 추가).
- 고급 한국어 기기 음성 자동 우선(`pickBestKoVoice`) + 품질 배지(`★ 고급`/`표준`) + `▶ 미리듣기` + 고급 음성 미설치 기기용 접이식 안내 + `cleanTextForTts`/`ttsPauseMs` 호흡 개선.
- Gemini AI 음성(TTS) 선택형 옵션: 공식 `gemini-2.5-flash-preview-tts` API, `x-goog-api-key` 헤더 전용 전송, 24kHz PCM → WAV Blob → `<audio>` 재생(속도 `playbackRate` 연동), IndexedDB `tts_cache` 재사용, 키 없음/네트워크/429 시 토스트 + 기기 TTS 자동 폴백, 책 읽기 탭 엔진 배지.
- Playwright 헤드리스 검증 113/113 통과 (390×844 다크·라이트 · 768×1024 iPadOS 15 폴백 ON · 1280×800 PC 다크): 모의 음성 목록(Yuna 표준 vs Yuna (Enhanced)) 자동 고급 우선·드롭다운 배지, 고급 음성 없을 때 아이폰 안내, `cleanTextForTts` 단위 테스트, Gemini TTS 모의 응답(PCM base64 → WAV 12044 bytes → `<audio>` Blob src → `playbackRate` 1.5 → `tts_cache` 재사용 → 429 폴백 → 키 헤더 전용·URL/본문/DOM 미노출), 기존 기능 회귀 없음(내장 요약·서재·테마·구형 아이패드 고정 0px·가로 넘침 0·pageerror 0).
- 스크린샷: `tool-results/pwa_book_v11_tts_settings_390.png`

## v1.2 PDF 열기 오류 수정 (2026-12-24)

- **증상**: 아이폰에서 222쪽 스캔 PDF(「클로드 코드 바이브 코딩」)를 20쪽까지 읽다가 다시 열었을 때 `쪽을 그리지 못했어요 — PDF를 열지 못했어요. 파일이 손상됐거나 지원하지 않는 형식일 수 있어요.` + `글자가 거의 없는 쪽이에요` OCR 안내가 함께 뜸.
- **원인**: v1.1은 책 PDF를 `books` 레코드의 `Blob`(File)으로 IndexedDB에 넣고, 쪽을 넘길 때마다 `books` 레코드를 통째로 다시 썼습니다. iOS Safari는 IndexedDB에 넣은 큰 `Blob`을 앱을 껐다 켜면 읽지 못하는 사례가 있고(`blob.arrayBuffer()` 실패·0바이트), 20쪽까지 넘기는 동안 거대한 Blob이 20번 재직렬화됐습니다. 게다가 pdf.js를 cdnjs에서만 받아 와서 로딩이 끊기거나 워커가 실패하면 같은 오류 문구 하나로만 보였고, 열기 실패 상태에서도 OCR 안내(`글자가 거의 없는 쪽이에요`)를 띄워 스캔 문제처럼 보였습니다.
- **수정**
  - **저장**: PDF 원본을 별도 `book_files` 스토어에 **ArrayBuffer**로 저장(DB 버전 3). `books`에는 제목·쪽수·진행률 같은 작은 정보만 두어 쪽을 넘길 때 거대한 PDF를 다시 쓰지 않습니다. v1.1 이하 `books.blob` 레코드는 열 때 자동으로 `book_files`로 이전합니다.
  - **열기**: `freshBookBytes()`로 IndexedDB에서 **매번 새 ArrayBuffer 복사본**을 꺼내 pdf.js `getDocument`에 넘깁니다(pdf.js는 버퍼를 워커로 transfer/detach 하므로 같은 버퍼를 두 번 쓰지 않음). `disableAutoFetch: true`, `disableStream: false`, `isEvalSupported: false`, `cMapUrl`/`cMapPacked: true`, `standardFontDataUrl`(jsdelivr pdfjs-dist 3.11.174) 지정. 렌더 후 `page.cleanup()`.
  - **pdf.js 로딩**: 앱 안 `vendor/pdfjs/3.11.174/pdf.min.js`·`pdf.worker.min.js`(cdnjs 파일과 sha256 동일)에서 먼저 로드 → 실패할 때만 cdnjs 폴백. 워커 생성·로드 실패 시 pdf.js 자동 가짜 워커에 더해, 우리 코드가 worker 스크립트를 `<script>`로 직접 불러 메인 스레드 모드로 **한 번 더 재시도**합니다.
  - **진단**: 오류 카드를 `PDF를 열지 못했어요`/`이 쪽을 그리지 못했어요` 제목과 `(상세: err.name: err.message)`로 나눠 보여 주고, 원인별 문구를 구분합니다(도구 로딩 실패·빈 파일·손상/InvalidPDF·비밀번호·메모리 부족·워커 실패·기타).
  - **파일 다시 연결**: PDF가 비었거나(0바이트) 손상된 경우 오류 카드에 **`📎 이 책 파일 다시 연결하기`** 버튼을 띄워, 서재에서 같은 책에 새 PDF를 연결합니다(책 id·제목·북마크·메모·요약·OCR 캐시 유지).
  - **OCR 안내 오인 방지**: PDF를 못 열었거나 쪽 그림을 못 그렸을 때는 `글자가 거의 없는 쪽이에요`/OCR 버튼을 숨기고 `PDF를 먼저 열어야 글자를 읽거나 인식(OCR)할 수 있어요.`로 표시합니다. OCR 안내 띠는 그림을 다 그린 뒤에만 보입니다.
  - IndexedDB `versionchange`·`close` 때 연결을 닫아 다른 탭과의 버전 충돌을 방지.
- `APP_VERSION = "1.2"`, `meta app-version = "1.2"`, `sw.js` `CACHE_NAME = "my-book-app-v3"`, IndexedDB `my-book-app-db` 버전 3(`book_files` 추가).
- **Playwright 헤드리스 검증 78/78 통과**: 정상 텍스트 PDF 1~5쪽 왕복 2바퀴 · 빠른 연속 이동 · 줌 125%/100% · 리로드 후 5쪽 이어읽기 · 워커 생성 차단 · 워커 요청만 차단 · 로컬 worker 스크립트 완전 차단→CDN worker 폴백(리로드 후에도) · pdf.min.js 로드 실패 안내→복구 후 다시 시도 · 빈 PDF(0B) 안내+재연결+기록 유지+리로드 후에도 복구 · v1.1 0바이트 Blob · 깨진 PDF(InvalidPDF)+재연결 · v1.1 Blob→v1.2 ArrayBuffer 자동 이전 · 390×844 다크/라이트 가로 넘침 0 · 768×1024 렌더 · pageerror 0.
- 스크린샷: `tool-results/pwa_book_v12_read_390_dark.png`, `tool-results/pwa_book_v12_read_390_light.png`, `tool-results/pwa_book_v12_empty_error_390.png`, `tool-results/pwa_book_v12_tool_error_390.png`, `tool-results/pwa_book_v12_read_768.png`

## v1.3 자동 OCR · 바로 읽기 · 책 전체 OCR (2026-12-24)

- **배경**: 우영님이 PC에서 v1.2로 스캔본 책(「바이브 코딩을 위한 안티그래비티 2.0」 268쪽)을 잘 열었으나 “스캔한 책이 ocr로 되어있지 않더라도, 읽는 대에는 문제가 없어야 하고,” “그림처럼 한페이지씩 글자인식을 하는게 아니라, 책전체를 글자인식을 해야 할것같아.”라고 요청.
- **자동 OCR (`ocrAuto`, 기본 ON)**: 쪽을 열었을 때 내장 텍스트가 비공백 12자 미만(기존 스캔 판정 기준)이고 OCR 캐시(`ocr`)도 없으면 버튼을 누르지 않아도 자동으로 Tesseract(`kor+eng`) OCR을 시작합니다. 노란 경고 배너 대신 차분한 블루 진행 표시(`스캔 이미지 글자를 자동으로 읽는 중… 45%` + 진행바)를 보여 주고, 끝나면 즉시 추출 텍스트 목록에 채워 IndexedDB(`ocr`)에 저장합니다(쪽 배지 `OCR 글자`). 진행률은 Tesseract 로그에서 받아 문장을 바꾸는 대신 글자 위치를 갱신합니다.
- **`▷ 이 쪽 읽기` = 자동 OCR 대기 후 즉시 낭독**: 글자가 아직 없고 스캔 쪽이면 “글자를 찾지 못했어요”로 멈추지 않고 자동으로 OCR을 실행(이미 진행 중이면 그 작업의 완료를 대기)한 뒤, 끝나는 즉시 `startSequence`로 낭독을 시작합니다. 대기 중에는 버튼이 `■ 중지`로 바뀌고 `지금 읽는 줄 — 스캔 이미지 글자를 인식한 뒤 바로 읽어요…` + 진행률이 보이며, `■ 중지`를 누르면 대기/읽기를 깔끔히 취소합니다(진행 중이던 OCR은 백그라운드에서 끝나 캐시에 남음). 자동 OCR을 꺼 두어도 `▷ 이 쪽 읽기`는 사용자가 명시적으로 누른 것이므로 OCR 후 읽습니다.
- **다음 쪽 프리페치**: `자동 넘김` ON + `▷ 이 쪽 읽기` 중에는 현재 쪽을 읽는 동안 **다음 1쪽**이 스캔 쪽이고 캐시가 없으면 조용히 백그라운드 OCR로 미리 캐시합니다(우선순위 1 · 동시에 최대 1건 · 현재 쪽이 최우선). 다음 쪽으로 자동으로 넘어가면 OCR 대기 없이 바로 읽습니다.
- **수동 버튼 단순화**: 자동 OCR이 꺼졌거나 실패(오프라인)했을 때, 또는 그림만 있는 쪽일 때만 조용한 띠(`ocr-manual`/`ocr-failed`)에 `🔍 이 쪽 글자 인식(OCR)` / `↻ 다시 OCR` / `🔍 다시 OCR` 버튼을 보여 줍니다. 자동 진행 중에는 버튼·경고를 숨겨 화면이 지저분해지지 않습니다.
- **그림/백지 쪽 처리**: OCR 결과가 비공백 4자 미만이면 `{ key, bookId, page, text:"", empty:true }`로 캐시해 무한 재시도하지 않습니다(`그림만 있는 쪽이에요`). `자동 넘김` 중이면 `그림만 있는 쪽이라 건너뛰어요`를 짧게 띄우고 다음 쪽으로 이어 읽으며, 마지막 쪽이면 안내 후 멈춥니다.
- **책 전체 OCR 큐 (전체 글자 인식)**:
  - `서재`의 각 책 카드에 `📖 전체 글자 인식` 버튼 — 진행 중 `⏸ 일시정지`(+ `42/268쪽 · 약 8분 남음`), 일부 완료 `▶ 이어서 인식 (42/268)`, 완료 `✅ OCR 완료 268/268`(비활성).
  - `책 읽기` 상단(고정 컨트롤 카드 안)에 스캔 책이 아직 전체 OCR 미완료일 때만 보이는 작은 한 줄 컨트롤: `전체 OCR 42/268쪽 · 약 8분 남음` + 진행바 + `[전체 인식]` / `[⏸ 일시정지]`. 스캔 책 여부는 스캔 쪽을 만났을 때 `books.hasScan`으로 기억합니다(텍스트 PDF에는 안 보임). 완료되면 숨김.
  - **현재 쪽 최우선**: 전체 OCR이 도는 중에 다른 쪽으로 넘어가거나 `▷ 이 쪽 읽기`를 누르면 그 쪽 요청을 priority 0으로 넣어, 지금 처리 중인 쪽이 끝나는 대로 **큐의 다음 쪽보다 먼저** 처리한 뒤 큐로 돌아갑니다. 쪽을 옮기면 더 이상 보지 않는 쪽의 대기 중 요청은 거둡니다(진행 중인 쪽은 캐시에 남도록 끝까지 둠).
  - **영구 이어하기**: 쪽 OCR이 끝나는 즉시 `ocr` 캐시에 저장하므로, 일시정지 후 앱을 닫았다 다시 열어도 `▶ 이어서 인식`이 완료된 쪽(`text`·`empty`·`native`)을 건너뛰고 남은 쪽만 처리합니다.
  - **내장 텍스트 쪽 자동 스킵**: 텍스트가 충분한 쪽은 OCR 없이 `{ text:"", native:true }` 마커만 저장하고 완료 카운트에 포함합니다(텍스트 PDF에 `전체 글자 인식`을 눌러도 Tesseract를 한 번도 돌리지 않고 5/5 완료).
  - **메모리·발열 보호**: Tesseract 작업은 언제나 1건만 직렬 실행(`pumpOcr`), 쪽마다 OCR용 캔버스(`2000px` 이하)와 `page.cleanup()`을 즉시 해제(`canvas.width = 0`). 진행률·평균 쪽 처리 시간으로 `약 N초/분 남음`을 표시.
  - **요약 연동**: 저장된 전체 OCR 캐시는 `요약`(현재 쪽·최근 5쪽·지정 범위)의 `getPageText`가 그대로 읽어 씁니다(추가 OCR 0회).
- **설정**: `📷 스캔 쪽 자동 글자 인식 (OCR)` 카드 — `스캔 쪽 자동 글자 인식(OCR)` 토글(기본 ON, `my_book_settings_v1.ocrAuto`).
- 버전: `APP_VERSION = "1.3"`, `meta app-version = "1.3"`, 푸터 `v1.3`, `sw.js` `CACHE_NAME = "my-book-app-v4"`. IndexedDB `my-book-app-db` 버전 3·스토어 구성은 그대로 두고 `ocr` 스토어에 `empty`·`native` 레코드 종류만 더했습니다(기존 OCR 캐시는 그대로 완료 쪽으로 인정).
- **Playwright 헤드리스 검증 130/130 통과** (합성 텍스트 5쪽 PDF · 이미지 전용 스캔 6쪽 PDF[빈 백지 1쪽 포함] · 390×844 다크/라이트 · 1280×720):
  - 텍스트 PDF 회귀: 업로드·렌더·줌·쪽 이동·리로드 이어 읽기·북마크·내장 요약·요약 저장·테마 전환·서재 `📖 전체 글자 인식` → `✅ OCR 완료 5/5`(내장 텍스트 5쪽 자동 스킵, Tesseract 0회) · 가로 넘침 0 · pageerror 0
  - 스캔 PDF 자동 OCR: 버튼 클릭 없이 1쪽 진행 표시(`스캔 이미지 글자를 자동으로 읽는 중…`) → 추출 텍스트 6문장·`OCR 글자` 배지·IndexedDB 캐시 저장 · 리로드 후 캐시 즉시 표시(재OCR 0회)
  - 2쪽 이동 직후 `▷ 이 쪽 읽기`: `■ 중지`·`인식한 뒤 바로 읽어요…` 진행 → OCR 완료 대기 후 자동 TTS 시작(`owner: page`) → `■ 중지`로 정지 · 대기 중 `■ 중지` 취소 시 TTS 미시작
  - 자동 넘김 + 프리페치: 1쪽 읽는 동안 2쪽 미리 OCR(1건·현재 쪽 TTS 유지) → 2쪽은 캐시 ts 불변(재OCR 0)으로 바로 읽기 → 3쪽(백지) empty 프리페치 → `그림만 있는 쪽이라 건너뛰어요` 후 4쪽 OCR·자동 읽기 → 5쪽 프리페치
  - 백지 쪽: empty 마킹·무한 재시도 0(2.6초간 추가 OCR 0, 재방문에도 0)·`🔍 다시 OCR` 수동 버튼
  - 설정 자동 OCR OFF: 저장·리로드 유지 · 쪽을 열어도 자동 OCR 0 · `🔍 이 쪽 글자 인식(OCR)` 수동 띠 · `▷ 이 쪽 읽기`는 OCR 후 낭독 · 라이트 테마 390 넘침 0
  - 오프라인/CDN 차단: 첫 OCR 실패 → `↻ 다시 OCR` 실패 띠(무한 재시도 0) → 복구 후 클릭으로 인식 성공
  - 책 전체 OCR: `▶ 이어서 인식 (1/6)` → `⏸ 일시정지`(진행률·남은 시간) → 일시정지 → 리로드 → `▶ 이어서 인식 (3/6)` → 남은 3쪽만 OCR(완료 쪽 ts 불변, `ocrRuns = 6-N`) → `✅ OCR 완료 6/6` · 완료 후 5쪽 이동 + `▷ 이 쪽 읽기` 재OCR 0 즉시 TTS · 내장 요약(4~6쪽)이 캐시로 동작(추가 OCR 0)
  - 전체 OCR 도중 5쪽으로 이동 → 완료 순서 `[1, 2, 5, 3, 4, 6]`(현재 쪽 최우선) · 6/6 완료
  - 1280×720 PC·390×844 라이트 포함 가로 넘침 0 · pageerror 0 · `my-toeic-app` 파일 sha256 무변경
- 스크린샷: `tool-results/pwa_book_v13_auto_ocr_390.png`, `tool-results/pwa_book_v13_auto_ocr_1280.png`, `tool-results/pwa_book_v13_auto_ocr_390_light.png`, `tool-results/pwa_book_v13_whole_ocr_390.png`, `tool-results/pwa_book_v13_whole_ocr_library_390.png`, `tool-results/pwa_book_v13_whole_ocr_1280.png`, `tool-results/pwa_book_v13_settings_ocr_390.png`

## v1.4 상단 3줄 초슬림 · 책 우선 배치 (2026-12-24)

- **배경**: 우영님이 아이폰 v1.3 실사용 화면(상단 고정 영역이 5줄 — 탭 · 책 선택/쪽 · 읽기/자동 넘김/속도 · 줌/요약 · 전체 OCR)을 보내며 “상단 줄이 5개야. 이 줄을 최대한 간소화 하고, 아래에 스캔한 책을 배치해줘”라고 요청.
- **상단 고정 3줄 초슬림** (390×844 기준 상단 고정 높이 **278px → 139px**, 약 50% 감소):
  1. 탭 바 `[책 읽기] [요약] [서재] [설정]` — 세로 패딩·버튼 높이 슬림화(60px → 47px)
  2. `[책 선택 ▾]` (블루 솔리드) `|` `◀ [쪽] ▶` 캡슐 — 높이 42/38px → 40/36px, 모바일 36/34px
  3. **`[▷ 읽기]`** ↔ `■ 중지` · **`[1.0x ▾]`** · **`[▾ 도구]`** (접이식 토글 · 기본 접힘, 펼치면 `▴ 도구`)
     - `[▾ 도구]` 패널: `✓ 자동 넘김` + `✨ 요약하기` / 줌 `－ 100% ＋ 맞춤` / `전체 OCR 70/222쪽 · 약 10분 남음` + 진행바 + `[전체 인식]`·`[⏸ 일시정지]`·`[▶ 이어서 인식]`
     - 스캔 책의 전체 OCR이 미완료인 동안: 3줄 바로 아래 **3px 초슬림 파란 진행선**(`#bookOcrSlim`, `position:absolute`이라 높이·줄 수 영향 0) + `[▾ 도구]` 옆 **짧은 상태 뱃지 `70/222`**(`#bookOcrBadge`, 진행 중엔 블루 솔리드)만 표시
- **본문 순서 변경 (책 읽기 탭)**: 상단 고정 띠 바로 아래에 **스캔한 책(PDF) 이미지 뷰어**가 먼저 오고(카드 패딩 10px→7px, 머리글 패딩 축소, 여백 제거), 그 아래에 **추출 텍스트 & 지금 읽는 줄** 카드가 옵니다. 390×844 첫 화면에서 책 캔버스가 **y=695 → y=175**에서 시작해 한 쪽 전체(486px)가 바로 보입니다.
- 자동 OCR 진행/실패/수동 안내 띠(`#ocrStrip`), 오류 카드·`↻ 다시 시도`·`📎 이 책 파일 다시 연결하기`는 PDF 뷰어 카드 안에 그대로 유지(패딩만 슬림화).
- 기능 회귀 0: `▷ 읽기`/`■ 중지`·자동 넘김·속도·줌·요약하기·전체 OCR 시작/일시정지/이어하기·추출 텍스트·북마크·`my_book_*` 설정·IndexedDB(`my-book-app-db` v3)·구형 iPadOS `sticky-fallback` 모두 기존 그대로.
- 버전: `APP_VERSION = "1.4"`, `meta app-version = "1.4"`, 푸터 `v1.4`, `sw.js` `CACHE_NAME = "my-book-app-v5"`. `my-toeic-app` 무변경.
- **Playwright 헤드리스 검증 122/122 통과**: 390×844 다크/라이트 · 768×1024(구형 iPadOS 폴백) · 1280×720.
  - 레이아웃: 상단 고정 3줄(**139px**, v1.3 278px 대비 −139px) · 도구 패널 기본 숨김 · 책 캔버스 y=175(첫 화면에 전체 쪽 보임) · 책 이미지가 추출 텍스트보다 위 · 가로 넘침 0 · 스크롤 시 3줄 고정
  - 도구 패널: 펼침/접힘 · 자동 넘김 · 줌 125%/맞춤 · 요약하기(요약 탭 이동) · 전체 OCR 시작/일시정지/이어하기 · 진행선·뱃지 갱신
  - 회귀: 텍스트 PDF(자동 OCR 0 · 내장 요약 · 서재 전체 OCR 자동 스킵) · 스캔 PDF 자동 OCR → 캐시 → 리로드 → 2쪽 ▷ 읽기 TTS → ■ 중지 · 백지 쪽 empty · 자동 OCR OFF · 책 전체 OCR 완료 후 캐시 읽기/요약 · 768 폴백 스크롤 좌표 변화 0px · pageerror 0
- 스크린샷: `tool-results/pwa_book_v14_slim_390.png`, `tool-results/pwa_book_v14_tools_open_390.png`, `tool-results/pwa_book_v14_slim_1280.png`

## v1.5 시스템 기본 음성(아이폰 설정 따름) · Gemini TTS 429 세션 쿨다운 (2026-12-24)

- **배경**: 우영님이 아이폰 설정(`읽기 및 말하기 → 음성 → 한국어`)을 **`지안(프리미엄)`**으로 바꿨는데도 v1.4에서 반영이 안 된다고 스크린샷과 함께 제보. v1.4는 `자동`일 때도 `pickVoiceForLang()`이 iOS Safari에서 `Yuna`만 돌려주는 목소리를 `u.voice`로 강제 지정해 아이폰 시스템 기본 음성을 덮어쓰고 있었습니다.
- **`시스템 기본 음성 (아이폰 설정 따름)` 옵션·기본값**: `voiceSelect` 맨 위에 `<option value="__system__">시스템 기본 음성 (아이폰 설정 따름)</option>`을 추가하고 `state.settings.voiceURI` 기본값을 `"__system__"`으로 바꿨습니다. `pickVoiceForLang()`은 `voiceURI === "__system__"`이면 **`null`을 반환**해 `u.voice`를 아예 지정하지 않고 `u.lang`(`ko-KR` / `en-US`)만 설정합니다 — `▷ 읽기`와 `▶ 미리듣기` 모두 같습니다.
- **자동(고급 음성 우선) 유지**: 드롭다운 둘째 줄에 `자동 — 고급 음성 우선 · ★ 고급 …`(`value=""`)을 남겨 두어 언제든 다시 고를 수 있습니다. 사용자가 직접 고른 실제 URI는 그대로 존중하며, v1.4 이하에서 `""`(자동)로 저장돼 있던 값은 로드할 때 `__system__`으로 자동 이행합니다(`saveSettings`에 `settingsVersion: 2`를 넣어 v1.5에서 새로 고른 자동 `""`는 유지).
- **설정 안내 1줄 추가**: `읽기 목소리 (기기 음성)` 아래에 *아이폰에서 지안·소라·수현 등 프리미엄 목소리는 '시스템 기본 음성'을 고른 뒤 아이폰 설정(읽기 및 말하기 → 음성 → 한국어)에서 선택해 보세요. 일부 iOS 버전에서는 Safari가 기본 유나 목소리만 허용해 화면 말하기가 필요할 수 있어요.*
- **표시**: `updateTtsEngineBadge()`는 `__system__`일 때 **`시스템 기본 음성`**(title: 아이폰 설정을 따라요), 미리듣기 상태줄도 `시스템 기본 음성`으로 표시합니다.
- **Gemini TTS 429 세션 쿨다운(10분 · 무음 방지)**: Gemini TTS가 HTTP 429를 반환하면 `geminiTtsCooldownUntil = Date.now() + 10분`을 세팅하고, 그동안 `speakSentence()`·`startSequence()`·미리듣기가 Gemini를 다시 부르지 않고 **터치 즉시 기기 음성으로 직행**합니다. 기기 음성은 `startSequence()`에서 `setTimeout` 없이 동기 `speak()`로 시작해 iOS Safari의 사용자 제스처 안에서 재생되도록 했습니다(429 뒤 비동기 대기 때문에 소리가 차단되던 문제 방지). 10분이 지나면 Gemini 재시도를 다시 허용합니다. `ttsEngineHint`에 `429 초과 시 자동으로 기기 음성으로 전환돼요.` 문구를 유지합니다.
- 버전: `APP_VERSION = "1.5"`, `meta app-version = "1.5"`, 푸터 `v1.5`, `sw.js` `CACHE_NAME = "my-book-app-v6"`. `my-toeic-app` 무변경.
- **Playwright 헤드리스 검증 85/85 통과**:
  - `voiceURI === "__system__"`: `SpeechSynthesisUtterance`의 `u.voice`가 지정되지 않고(`voiceAssigned=false`) `u.lang === "ko-KR"`만 전달 · `pickVoiceForLang` → `null` · `▷ 읽기`·`▶ 미리듣기` 모두 동일
  - `voiceURI === ""`(자동): `pickBestKoVoice()` → `Yuna (Enhanced)` 정상 유지 · 특정 URI(`Sora`) 저장 시 그 목소리 선택 · 리로드 후 유지 · v1.4 `""` → `__system__` 이행 · v1.5 자동 `""` 유지
  - 드롭다운 첫 옵션 `시스템 기본 음성 (아이폰 설정 따름)` / 둘째 `자동 — 고급 음성 우선…` · 배지·미리듣기 상태줄 `시스템 기본 음성` · `voiceSystemHint`·`ttsEngineHint` 문구
  - Gemini 429 모의 응답 → 쿨다운 시작(약 10분) · 토스트 · 429 이후 문장과 다음 `▷ 읽기`·미리듣기에서 **Gemini 네트워크 호출 0**으로 즉시 기기 음성 · 10분 경과 후 Gemini 재시도 재개
  - 390×844 / 1280×720 가로 넘침 0 · 상단 3줄 초슬림(150px 이하) 유지 · pageerror 0 · console error 0
- 스크린샷: `tool-results/pwa_book_v15_system_voice_390.png`

## v1.6 상단 비율 조정 — 책 제목 확대 · [▾ 도구] 가로 확장 (2026-12-24)

- **배경**: 우영님이 아이폰 v1.5 실사용 화면(`IMG_5634`)을 보내며 “두번째 줄 책제목은 가로로 더 늘리고, 페이지 창은 줄이고, 아래줄 도구 박스는 가로로 더 늘리면 좋겠다”라고 요청.
- **2줄 비율 개선 (`#bookPageNav`)**:
  - 쪽 입력 칸(`#bookPageInput`, 1~9999)을 숫자에 딱 맞게 슬림화 — 모바일 **50px**(패딩 3px), PC **60px**(패딩 5px), `font-variant-numeric: tabular-nums`. `9999` 4자리(32px)도 38px 안쪽에 여유 있게 들어갑니다.
  - `◀`·`▶` 버튼은 콤팩트 유지(모바일 34px · PC 36px), 쪽 이동 그룹(`.nav-move-group`)은 `flex: 0 0 auto` 고정 폭.
  - 줄어든 폭 전부를 왼쪽 `[책 선택 ▾]` 드롭다운에 `flex: 1 1 auto; min-width: 0;`으로 몰아줌. 390px 실측: 드롭다운 **165.7px → 220.0px (+54.3px)**, 긴 제목 `에이전트워크플로우_261203_220128_OCR`이 보이는 글자 수 **8자 → 14자**(`에이전트워크플로우_26…`). PC 1280px: **354.3px → 632.0px**, 긴 제목 27자가 잘림 없이 전부 표시.
- **3줄 `[▾ 도구]` 가로 확장**:
  - 가운데 빈 여백을 만들던 `.ctrl-spacer`를 없애고 `.tools-zone`(`flex: 1 1 auto`) + `.tools-toggle-btn`(`flex: 1 1 auto; min-width: 0`)으로 변경. `[▾ 도구]`가 `1.0x ▾` 오른쪽(간격 6px)부터 줄 끝까지 채웁니다 — 390px 실측 **58px → 203px**, 1280px **58px → 633px**.
  - OCR 진행 중 숫자 뱃지(`#bookOcrBadge`, 예 `191/222`)는 `.tools-zone` 안에서 `[▾ 도구]` 바로 왼쪽에 같은 줄 가운데 정렬(겹침 0·줄 바꿈 0). 뱃지가 떠도 줄 수는 3줄 그대로, 뱃지가 차지한 만큼 `[▾ 도구]`만 144px로 줄어듭니다.
  - 상단 3줄 고정 높이는 그대로 **139px**(행 `[0, 47, 92]`, 1280px 141px). 기존 기능·동작 변경 0.
- 버전: `APP_VERSION = "1.6"`, `meta app-version = "1.6"`, 푸터 `v1.6`, `sw.js` `CACHE_NAME = "my-book-app-v7"`. `my-toeic-app` 무변경.
- **Playwright 헤드리스 검증 174/174 통과** (`scratch/my_book_app/verify_v16.py`):
  - 390×844 다크/라이트 · 320×568 · 768×1024(구형 iPadOS 폴백) · 1280×720: 상단 3줄(139px) · 가로 넘침 0 · pageerror 0 · console error 0
  - 긴 제목 책(361쪽) 4쪽·361쪽 상태: 드롭다운 220px · `361`·`9999` 잘림 없음 · `◀`/`▶` 361↔360 동작 · 리로드 361쪽 이어읽기
  - OCR: 스캔 6쪽 자동 OCR 뱃지 · 도구 패널 전체 OCR 시작→일시정지→이어서 완료(6/6) · 뱃지 `191/222` 표시 상태 3줄·겹침 0·가로 넘침 0
  - 회귀: 시스템 기본 음성·Gemini TTS 429 세션 쿨다운(v1.5) · 도구 패널(자동 넘김·줌 125%/맞춤·요약하기) · 추출 접기/펼치기 · 북마크 · 내장 요약 · `▷ 읽기`↔`■ 중지` · 768 폴백 스크롤 좌표 변화 0px
- 스크린샷: `tool-results/pwa_book_v16_topbar_390.png` (390 일반), `tool-results/pwa_book_v16_topbar_ocr_390.png` (390 OCR 뱃지 `191/222`), `tool-results/pwa_book_v16_topbar_1280.png` (PC)

## v1.7 TTS 문장 건너뛰기 버그 수정 — 일시적 오류·조기 onend에 같은 문장 1회 재시도 (2026-12-24)

- **배경**: 우영님이 `my-book-app` 실사용 중 **“읽어주는 중간에 문장을 뛰어넘고 읽어주기도 해. 정확도가 많이 떨어지는 것 같아.”**라고 제보. `speakSentenceDevice()`가 `u.onerror = advance;`로 돼 있어 iOS Safari가 일시적인 `onerror`(`interrupted`·`synthesis-failed`·`audio-busy` 등)를 내면 **확인 없이 `tts.idx++`로 다음 문장을 건너뛰고**, 15자 이상 문장이 `onend`로 너무 빨리 꺼져도(예: 15자 이상인데 250ms 만에 끝남) 재시도 없이 넘어갔습니다. `cancel()` 직후 옛 utter의 `canceled` 이벤트가 꼬이거나 iOS 오디오 세션이 `paused`로 남을 때의 보호도 없었습니다.
- **일시적 오류 → 같은 문장 1회 자동 재시도 (`speakSentenceDevice`)**:
  - `u.onerror`를 `advance`와 분리. `!tts.active || tts.token !== token`(사용자가 중지·다른 세션)이면 **아무 것도 하지 않고 즉시 무시**합니다(`canceled` 포함).
  - 사용자가 멈추지 않았는데(`tts.active && tts.token === token`) `interrupted`·`audio-busy`·`synthesis-failed`·`synthesis-unavailable`·`canceled` 등 오류가 오면 **`idx++` 하지 않고 같은 문장을 300ms 뒤 1회 자동 재시도**합니다(`speechSynthesis.resume()` 가드 + `onIndex` 재호출 없음). 재시도까지 실패한 정말 읽을 수 없는 문장만 다음 문장으로 넘기고 `ttsStats.skipped`·`lastSkipReason`에 남깁니다. 재시도 횟수는 `ttsStats.retries`·`lastRetryReason`, 예산은 문장마다 1회(`tts.retryKey`/`tts.retryCount`)입니다.
  - **조기 `onend` 감지**: `u.onstart` 시각(없으면 `speak` 시각) 기준으로 **12자 이상 문장이 220ms 안에 `onend`로 끝나면** iOS Safari가 문장을 씹은 것으로 보고 역시 같은 문장을 1회 재시도합니다. 12자 미만 짧은 문장은 정상 종료로 봅니다.
  - **안전한 `tts.utter` 정리**: `cancelSpeechInternal()`이 `speechSynthesis.cancel()` 전에 옛 utter의 `onstart/onend/onerror`를 `null`로 끊어 지연 도착한 이벤트가 새 세션의 `idx`를 건드리지 못하게 했습니다(`advance`도 진행 시 핸들러를 끊음).
  - **문장 사이 호흡 200~320ms**: `ttsPauseMs`를 `기본 200 · 쉼표 230 · 대시 250 · 문장 끝 280 · 말줄임 320`으로 올려 문장 경계 `onend`/`speak` 충돌을 줄였습니다.
  - `speechSynthesis.paused`면 `speak` 앞에서 `resume()`을 한 번 부르는 `resumeSpeechIfPaused()` 추가. v1.5의 **터치 제스처 안 동기 `speak()`**, `__system__`(u.voice 미지정 + `u.lang="ko-KR"`), **Gemini 429 10분 쿨다운**은 그대로 유지합니다.
- **`splitSentences()` 보강**:
  - 소수(`1.1`, `3.5MB`, 대문자 다음 점 포함)와 복점 약어(`U.S.`, `e.g.`, `i.e.`, `Ph.D.`, `a.m.`)에서 문장을 쪼개지 않도록 `isAbbrevPeriod()` 도입(약어 목록에 `jr·sr·inc·ltd·fig·vol·pp·p·cf·al` 추가, `1.`·`1장.` 같은 목록 번호 유지).
  - 닫는 따옴표·괄호(`” ’ 」 』 》 〉`)를 같은 문장으로 붙이고, **닫는 따옴표 뒤에 공백 없이 이어지는 한국어**(`“…”라고 말했다`)는 화자 표시로 보고 한 문장으로 둡니다.
  - **PDF 줄바꿈**: 이 글에서 가장 긴 줄의 절반 이상을 채운 줄은 문단이 줄바꿈된 본문으로 보고 다음 줄과 이어 붙입니다. 영문 소문자로 시작하는 줄도 이어 붙이고, 제목·번호·기호(`제1장`, `1.`, `Chapter N`, `•`, `-`)로 시작하는 줄은 머리글로 남깁니다.
- **곁들여 수정(원인 명백한 2줄)**: 서재에서 책을 처음 올린 직후 숨겨진 화면에서 먼저 그려져 첫 렌더 캔버스가 **120px 폭**으로 작아지던 문제를 `openBook()`이 읽기 탭을 먼저 보이게 한 뒤 그리도록 고쳤습니다(`switchTab("read")` → `renderPage`, 390px 실측 **120px → 344px = 실제 영역 폭**).
- 버전: `APP_VERSION = "1.7"`, `meta app-version = "1.7"`, 푸터 `v1.7`, `sw.js` `CACHE_NAME = "my-book-app-v8"`. `my-toeic-app` 무변경.
- **Playwright 헤드리스 검증 109/109 통과** (`scratch/my_book_app/verify_v17.py`):
  - ① `u.onerror({error:"interrupted"})` 1회 → 건너뛰지 않고 300ms 뒤 같은 문장 재시도 → 재시도 `onend`(220ms 이상) 뒤 정확히 다음 문장으로 진행(`idx=1`)
  - ② `u.onerror({error:"canceled"})` + `!tts.active` → 무시(`idx=-1` 유지 · 새 발화 0 · retries/skipped 증가 0)
  - ③ 옛 utter의 지연 `onend`/`onerror`/`onstart`를 새 세션 뒤에 호출 → 새 세션 `idx=0` 유지, 새 세션은 정상 진행
  - ④ 12자 이상 문장이 50ms 만에 조기 `onend` → 같은 문장 1회 재시도(`lastRetryReason=early-end`) · 6자 문장은 재시도 안 함
  - ⑤ 재시도까지 실패(2회 오류)한 문장만 다음 문장으로 넘어가고 `skipped=1` · 11문장 PDF 자동 완주 → **11/11 순서대로 빠짐없이** 읽힘(`retries 0 · skipped 0`)
  - ⑥ `splitSentences()` 한국어 산문·닫는 따옴표·`1.1`·`3.5MB`·`Dr.`·`e.g.`·`U.S.`·`Ph.D.`·`1. 제목`·PDF 줄바꿈·`1장.` 머리글 12케이스
  - ⑦ v1.5(시스템 기본 음성·Gemini 429 10분 쿨다운·429 뒤 Gemini 호출 0) + v1.6(상단 3줄 139px·쪽 입력 50px·`[▾ 도구]` 203px·드롭다운 220px) 회귀 0, 390/768/1280 가로 넘침 0, `pageerror 0`
- 스크린샷: `tool-results/pwa_book_v17_tts_safe_390.png`

## v1.8 iOS 연속 큐(Queue) 낭독 — 문장 건너뛰기 개편 (2026-12-24)

- **배경**: 우영님이 v1.7 배포 직후(13:59) 아이폰 실사용에서 **"문장을 뛰어넘어서 읽고있다. 수정부탁해"**라고 다시 제보. v1.7은 문장 하나가 끝날 때마다 `setTimeout(200~320ms)` 뒤 `speechSynthesis.speak()`를 다시 부르는 **문장별 타이머 방식**이었다. iOS Safari(특히 iOS 26 · 프리미엄 음성 `지안`/`유나`)에서는 ① 문장마다 타이머 → `speak()`를 수십 번 반복하면 오디오 세션 전환 중 다음 문장이 씹히거나 건너뛰어지고, ② 빈 상태에서 부른 `cancel()`이 직후 `speak()`를 삼키는 버그가 있으며, ③ 한 번에 너무 긴(500~1000자) utter는 iOS가 도중에 끊을 수 있다.
- **연속 큐(Queue) 낭독 모드 — 기본값 (`ttsMode: "queue"`)**:
  - `buildTtsChunks(sentences, maxChars=220)`: 문장을 순서대로 합쳐 **220자 안팎(최소 1문장 보장, 최대 260자)** 덩어리로 묶고 `startIdx`/`endIdx` 매핑을 유지합니다. 한국어·영어가 섞인 책에서 엉뚱한 목소리로 읽히지 않도록 **문장 언어가 바뀌는 곳에서는 덩어리를 나눕니다**. 260자를 넘는 단일 문장은 `splitLongForTts()`가 **쉼표·세미콜론·콜론·가운뎃점 → 공백** 기준으로 안전하게 분할합니다(단어 중간 절단 0, 글자 손실 0).
  - `startDeviceQueue(sentences, opts)`: **터치 제스처 동기 흐름 안에서 `for` 루프로 덩어리 전체를 `speechSynthesis.speak(u)`에 연속 투입**합니다(`setTimeout` 0회). iOS 음성 엔진이 JS 타이머 개입 없이 스스로 이어 읽어 문장 건너뛰기가 줄고, 화면 꺼짐·저전력에서도 안정적입니다.
  - 각 `u`는 `token`·세대(`tts.queueGen`) 가드로 보호하고, `u.onstart`에서 `onIndex(chunk.startIdx)`로 하이라이트를 옮기며 `ttsStats.queueChunks`·`lastSpoken`을 기록합니다. **마지막 덩어리 `onend`에서만 `finishSequence()`**를 부릅니다.
  - **오류 보호**: 사용자가 멈추지 않았는데(`tts.active && tts.token === token`) 덩어리에서 `onerror`가 나면 **남은 덩어리(현재 포함)만 1회 재투입**합니다(`ttsStats.queueRetries`·`lastRetryReason`, 재투입 뒤 옛 utter의 지연 이벤트는 세대 가드로 무시). `canceled`/`interrupted` 및 `!tts.active`는 즉시 무시합니다.
  - 시작 전 `speechSynthesis.paused`면 `resume()` 1회. `__system__`은 `u.voice` 미지정 + `u.lang`(`ko-KR`/`en-US`), **Gemini 429 10분 쿨다운**과 Gemini 문장별 재생 경로는 그대로 유지합니다.
  - 소리 없는 헤드리스 환경(`voices.length === 0 && !systemVoice`)은 v1.7처럼 타이머 기반 문장 진행·하이라이트로 폴백합니다.
- **빈 상태 `cancel()` 금지**: `cancelSpeechInternal()`은 `speechSynthesis.speaking || pending`일 때만 `cancel()`을 부릅니다(iOS Safari에서 직후 `speak()`를 삼키던 버그 방지).
- **설정 탭 「낭독 방식」 세그먼트**: `연속 큐 (안 끊김 · 추천)` ↔ `문장별 (하이라이트 강조)` 두 버튼(`my_book_settings_v1.ttsMode`, 기본 `queue`). `문장별`은 v1.7 문장별 낭독(재시도·조기 `onend` 가드 · 하이라이트 문장별 강조)을 그대로 사용합니다. 전환하면 읽던 낭독은 멈추고 새로 고른 방식으로 다음 읽기부터 적용합니다.
- 버전: `APP_VERSION = "1.8"`, `meta app-version = "1.8"`, 푸터 `v1.8`, `sw.js` `CACHE_NAME = "my-book-app-v9"`. `my-toeic-app` 무변경. v1.6 상단 3줄 초슬림(139px · 책 제목 220px · 쪽 입력 50px · `[▾ 도구]` 203px)과 v1.7 업로드 직후 캔버스 폭(390px에서 344px)은 그대로입니다.
- **Playwright 헤드리스 검증 113/113 통과** (`scratch/my_book_app/verify_v18.py`):
  - ① `buildTtsChunks()` 15문장(짧은/긴 문장 + 400자 초장문) → 공백 제외 전 문자 순서 일치(**글자 손실 0**), 덩어리 전부 220자 이하, `startIdx`/`endIdx` 연속(0~14), 초장문은 구두점·공백 경계로만 분할(단어 중간 절단 0)
  - ② `▷ 읽기` 클릭 직후 **setTimeout 없이** 덩어리 수만큼 `speak()`가 같은 시각(±50ms)에 연속 투입 → 각 `onstart` 하이라이트 `startIdx` 일치·`lastSpoken` 갱신 → 마지막 `onend`에서 `finishSequence()` 완주(`queueStarts/Ends=덩어리 수 · queueFinished=1 · 누락 0`)
  - ③ 대기 상태(`speaking=false, pending=false`)에서 `▷ 읽기` → `cancel()` **0회**
  - ④ 재생 중 `■ 중지` → `cancel()` 1회 · 정지 뒤 옛 청크의 지연 `onend/onerror/onstart` → 상태·통계 변화 0
  - ⑤ 설정 탭 `연속 큐` ↔ `문장별` 전환·새로고침 영속성, 구버전 설정(ttsMode 없음) → 기본 `queue`, `문장별`에서 v1.7 재시도 경로 회귀 0, `__system__`(u.voice 미지정 + ko-KR/en-US), `paused`면 `resume()` 1회, 중간 덩어리 `onerror` → 남은 덩어리만 1회 재투입·두 번째 오류엔 재투입 0, `canceled`/`interrupted` 즉시 무시
  - ⑥ Gemini 429 → 10분 쿨다운 · 추가 Gemini 요청 0 · 즉시 기기 음성 폴백 회귀 0, v1.6 상단 3줄(높이 139px · 책 제목 220px · 쪽 입력 50px · `[▾ 도구]` 203px)·v1.7 업로드 직후 캔버스 폭(344px) 회귀 0, 390/768/1280 가로 넘침 0, `pageerror 0`
- 스크린샷: `tool-results/pwa_book_v18_tts_queue_390.png` (설정 탭 「낭독 방식」 선택 포함)

## v1.9 [▾ 도구] 패널 한 줄 통합 — 자동 · 줌 · 요약을 한 줄로 (2026-12-24)

- **배경**: 우영님이 `[▾ 도구]` 펼침 패널 사진(`IMG_5639` — 1줄 왼쪽 `☑ 자동 넘김` · 오른쪽 `✨ 요약하기`, 2줄 `－ 100% ＋ 맞춤`)을 보내며 **"이것도 한줄로 하면 어떨까?"**라고 요청.
- **한 줄 통합 (`#toolsRowMain`)**: 패널 위 두 `.tools-row`를 하나로 합쳐 한 줄 **`[☑ 자동] [－] 100% [＋] [맞춤] … [✨ 요약]`**으로 배치합니다.
  - **반응형 이름**: 479px 이하는 간결하게 `자동` · `✨ 요약`, **480px 이상**(태블릿·PC)은 `자동 넘김` · `✨ 요약하기` 전체 이름(`.tools-lbl-short` / `.tools-lbl-full` + `@media (min-width: 480px)`). `aria-label="자동 넘김"`을 체크박스에 두어 읽기 접근성 이름은 유지합니다.
  - **컴팩트 크기**: 자동 넘김 칩 `36px` 높이 · 줌 `－`/`＋` `30×36px` · `맞춤` `42×36px` · 요약 `36px` 높이. 모두 세로 가운데 정렬(중심 y 동일), `100%` 라벨은 `min-width: 38px` · `tabular-nums` · `flex-shrink: 0`.
  - **배치**: 자동 넘김 · 줌 그룹은 왼쪽에 잇대고, `✨ 요약`은 `margin-left: auto`로 줄 오른쪽 끝(`[▾ 도구]`와 같은 끝선)에 붙습니다.
  - **wrap 안전망**: 기본 `flex-wrap: nowrap`, `@media (max-width: 339.98px)`에서만 `wrap` 허용(320px에서도 실측 한 줄에 들어가지만 더 좁아지면 안전하게 줄바꿈).
  - `전체 OCR` 한 줄(`#bookOcrBar`)은 기존 그대로 아래 줄에 나옵니다(요소·동작 변경 0).
- **실측 (Playwright 헤드리스, v1.8 2줄 기준값과 비교)**:

| 화면 | 패널 행 수 (이전→이후) | 패널 높이 | 펼침 고정 띠 bottom | 요소 중심 y | 겹침/잘림/가로 넘침 |
|---|---|---|---|---|---|
| 390×844 다크·라이트 | 2줄 → **1줄** | **94px → 48px (-46px)** | **240px → 194px (-46px)** | 162/162/162/162/162/162 | 0 / 0 / 0 |
| 320×568 | 2줄 → **1줄** | 94px → 48px | 240px → 194px | 162 ×6 | 0 / 0 / 0 |
| 768×1024 (iPad) | 2줄 → **1줄** | 94px → 48px | 242px → 196px (-46px) | 164 ×6 | 0 / 0 / 0 |
| 1280×720 (PC) | 2줄 → **1줄** | 94px → 48px | 242px → 196px (-46px) | 164 ×6 | 0 / 0 / 0 |

  - 390px 한 줄 폭: `자동`(63px) · `－`(30) · `100%`(38) · `＋`(30) · `맞춤`(42) · `✨ 요약`(58px, 오른쪽 끝) → 내부 342px 안에 여유.
  - 320px: 6개 요소 합 277px < 내부 280px — 한 줄 유지(넘침 0).
  - 768/1280: `자동 넘김`(94px) · `✨ 요약하기`(88px) 전체 이름 표시.
  - 768 `sticky-fallback`(구형 iPadOS) 스크롤 450px: 고정 띠 좌표 변화 **0px**(top/x/w/h 모두 0), 도구 한 줄 유지.
  - 전체 OCR 줄을 함께 표시해도 위 한 줄은 그대로(중심 y 162 ×6), OCR 줄은 그 아래 별도 줄(간격 6px).
- 버전: `APP_VERSION = "1.9"`, `meta app-version = "1.9"`, 푸터 `v1.9`, `sw.js` `CACHE_NAME = "my-book-app-v10"`. `my-toeic-app` 무변경. v1.6 상단 3줄 초슬림(139px · 책 제목 220px · 쪽 입력 50px · `[▾ 도구]` 203px) · v1.7 업로드 직후 캔버스 폭(390px에서 344px) · v1.8 `연속 큐` 기본값은 그대로입니다.
- **Playwright 헤드리스 검증**:
  - `verify_v19.py` **117/117 통과**: 390 다크/라이트 한 줄(동일 중심 y ±2px·겹침 0·잘림 0·가로 넘침 0·터치 높이 34~36px), 자동 체크 토글(체크·상태·저장), `＋` 100%→125%(캔버스 344→430px) → `－` 100%, `＋`×2 150% → `맞춤` 100%(344px), `✨ 요약` → 요약 탭 이동·복귀, 도구 접기(고정 띠 139px 원복), OCR 줄 함께 표시 시 2행, 320·768·1280 한 줄, 768 구형 iPadOS 폴백 좌표 변화 0px, v1.6/v1.7/v1.8 회귀 0, `pageerror 0`.
  - `verify_v19_regress.py` (v1.8 검증 113항목을 v1.9 버전 표기로 실행) **113/113 통과**: v1.8 연속 큐 낭독·ttsMode 전환·429 쿨다운·`buildTtsChunks`·`cancel()` 0회 등 v1.5~v1.8 기능 회귀 0.
- 스크린샷: `tool-results/pwa_book_v19_tools_oneline_390.png` (390×844 다크, `[▾ 도구]` 펼침)

## v1.10 Gemini 모델 교체(gemini-3.5-flash-lite) · 토스트 카드형 수정 (2026-12-24)

- **배경**: 우영님이 `요약` 탭에서 `✨ Gemini 깊은 요약`을 눌렀을 때(`IMG_5640`) `Gemini 요약에 실패했어요: This model models/… is no longer available to new users. Please update your code to use models/gemini-3.5-flash-lite for the latest features and …` 오류가 떴습니다.
  - ① 직전 버전까지 기본이던 옛 Gemini 텍스트 모델이 **2026-12-01부로 신규 사용자에게 종료(HTTP 404)**됐고, Google이 응답에서 `gemini-3.5-flash-lite`를 안내했습니다. 옛 드롭다운의 나머지 두 선택지도 각각 2.5 이용 제한·종료 상태였습니다.
  - ② 긴 오류 문구가 알약형(`border-radius: 999px`) `.toast`에서 **거대한 흰 동그라미**로 깨져 화면을 가렸습니다.
- **Gemini 텍스트 모델 교체**
  - `DEFAULT_MODEL = "gemini-3.5-flash-lite"`, `GEMINI_TEXT_MODELS = ["gemini-3.5-flash-lite"]`. 설정 `Gemini 모델` 드롭다운은 `gemini-3.5-flash-lite (기본 · 추천)` 하나로 정리(2026-12 기준 GA · 무료 키로도 넉넉 · 종료 예정 없음).
  - `loadSettings()`: 저장된 `geminiModel`이 `GEMINI_TEXT_MODELS`에 없으면(단종·이용 제한된 옛 모델) `DEFAULT_MODEL`로 **자동 이행** — 기존 사용자의 `localStorage`에 남은 옛 모델명 때문에 계속 실패하지 않습니다.
  - `callGeminiSummary()`: 요청 `generationConfig`는 `maxOutputTokens: 2048`만 전송(Gemini 3 모델은 `temperature` 같은 샘플링 값을 무시하므로 제거), 응답 `parts` 중 `thought: true` 파트는 요약에서 제외.
  - `testGeminiConnection()`: `GET /v1beta/models?pageSize=1` → **`POST /v1beta/models/{model}:generateContent`**(짧은 연결 확인 프롬프트)로 바꿔 키뿐 아니라 지금 고른 모델이 실제로 응답하는지까지 확인. 성공 문구 `✅ 연결 성공 — 키와 gemini-3.5-flash-lite 모델이 정상 동작해요.`
  - **모델 단종 안내 한국어화 (`geminiModelGuidance`)**: Google 오류에 `no longer available` / `update your code to use models/…` / `is deprecated` 등이 있으면 `지금 고른 모델(…)은 Google이 더 이상 제공하지 않아요. Google 안내 모델: gemini-3.5-flash-lite — 설정 탭 → Gemini 모델에서 바꿔 주세요.`로 다듬어 요약 토스트(`Gemini 요약에 실패했어요: …`)와 연결 테스트 상태줄에 표시합니다(영문 원문·API 키 미노출). 429 `무료 사용량을 넘었어요…` · 400 API 키 오류 문구는 그대로입니다.
  - **TTS 모델은 그대로**: `GEMINI_TTS_MODEL = "gemini-2.5-flash-preview-tts"` · `GEMINI_TTS_URL` 변경 없음.
- **`.toast` 카드형 수정**
  - `border-radius: 999px` → **`14px`**, **`width: max-content`**(`left: 50%` 고정 요소가 가용 폭 화면 반쪽=390px에서 최대 195px로 좁아져 `max-width`가 무의미하던 문제 해소), `max-width: min(calc(100vw - 32px), 420px)`, `max-height: 40vh; overflow-y: auto;`, `padding: 11px 16px; line-height: 1.45; word-break: break-word; overflow-wrap: anywhere;`.
  - 390×844 실측: 짧은 1줄 토스트(`Gemini 깊은 요약을 만들었어요.`) **216×40.8px 한 줄**, 긴 모델 단종 안내 토스트 **358×97.4px 4줄**(왼쪽 16px · 오른쪽 374px — 화면 안쪽, 가로 잘림 0), 합성 5줄 오류 문자열 **358×135.1px 6줄**, 40줄을 넘으면 `40vh`(337.6px)에서 세로 스크롤. 모두 모서리 14px 둥근 사각형.
- 버전: `APP_VERSION = "1.10"`, `meta app-version = "1.10"`, 푸터 `v1.10`, `sw.js` `CACHE_NAME = "my-book-app-v11"`. `my-toeic-app` 무변경. v1.6 상단 3줄(고정 띠 bottom 139px) · v1.7 업로드 직후 캔버스 폭(390px에서 344px) · v1.8 `연속 큐`(기본 `ttsMode: "queue"`) · v1.9 도구 패널 한 줄(48px)은 그대로입니다.
- **Playwright 헤드리스 검증 172/172 통과** (`scratch/my_book_app/verify_v110.py`) · 회귀 `verify_v110_regress.py` **113/113 통과**(v1.8 연속 큐·ttsMode·429 쿨다운·`buildTtsChunks`·`cancel()` 0회·시스템 기본 음성 등 v1.5~v1.8 항목을 v1.10 버전 표기로 실행):
  - 정적: `index.html`·`sw.js`·`README.md`에 옛 텍스트 모델 참조 **0건**(TTS `gemini-2.5-flash-preview-tts`만 유지), `DEFAULT_MODEL`·드롭다운 옵션 `gemini-3.5-flash-lite`, `.toast` CSS(14px · `width: max-content` · max-width 420px min · max-height 40vh · overflow-y auto · padding 11px 16px · line-height 1.45 · break-word), `temperature` 제거, `my-toeic-app` 무변경.
  - 모의 API: `✨ Gemini 깊은 요약` → 요청 URL `…/v1beta/models/gemini-3.5-flash-lite:generateContent` POST · `x-goog-api-key` 헤더 · URL/본문·화면·토스트에 키 미노출 · 본문 `maxOutputTokens: 2048`·`temperature` 없음 → 요약 3줄·키워드 칩 4개 렌더 · `thought` 파트 제외.
  - 모델 단종(404) 모의: 옛 모델 상태에서 `…더 이상 제공하지 않아요. Google 안내 모델: gemini-3.5-flash-lite — 설정 탭 → Gemini 모델에서 바꿔 주세요.` 한국어 토스트(영문 원문 미노출) · 4줄 · 358×97.4px · 둥근 사각형(radius 14px) · 화면 안쪽 · 글자 잘림 0. 429·400 API 키·500 긴 오류 문구 동작 유지.
  - 토스트 모양: 합성 5줄 오류 358×135.1px 6줄(가로 잘림 0) · 40줄 초과 시 40vh 상한 + 세로 스크롤 · 390 라이트/768/1280에서도 둥근 사각형·화면 안쪽(768/1280 `max-width: 420px`).
  - 저장값 이행: 옛 텍스트 모델 3종이 저장돼 있어도 `gemini-3.5-flash-lite`로 자동 이행·드롭다운 표시 일치, 이미 새 모델이면 유지.
  - 연결 테스트: 성공(`POST /v1beta/models/gemini-3.5-flash-lite:generateContent` · `✅ 연결 성공 — 키와 gemini-3.5-flash-lite 모델이 정상 동작해요.`), 단종 404 → 한국어 안내 상태줄, 400 API 키 → 키 확인 안내.
  - 회귀: 390×844 다크/라이트 · 768×1024(구형 iPadOS `sticky-fallback` 스크롤 450px 좌표 변화 0px) · 1280×720 — 상단 3줄 139px · 도구 패널 한 줄 48px · 업로드 직후 캔버스 폭 344px · 가로 넘침 0 · pageerror 0 · console error 0. Gemini TTS 요청 URL은 `gemini-2.5-flash-preview-tts:generateContent` 그대로.
- 스크린샷: `tool-results/pwa_book_v110_toast_fix_390.png` (390×844 다크, 모델 단종 안내 토스트 카드형)

## v1.11 서재 책표지 썸네일 · 120px 우표 축소 버그 영구 수정 · 도구 문구/한 줄 정리 · iOS 26 음성 안내 (2026-12-24)

- **배경**: 우영님이 서재 화면(`IMG_5641`)을 보며 **"좌측에 책표지가 나타나면 좋지 않을까? 너의 생각은 어때?" → "좋아"**, 책 읽기 화면(`IMG_5642` — `에이전트워크플로우 9 / 361쪽`이 가운데 120px 우표처럼 쪼그라듦)을 보며 **"앗. 이건 아니야. 책을 보면서 듣는데 이러면 안보여."**, 도구 버튼(`IMG_5643`)을 보며 **"도구 감추기. 도구펼치기 로 수정 / 펼쳐진 도구 자동에서 요약까지 빈틈없이 정리해줘"**, 목소리 드롭다운(`IMG_5644`)을 보며 **"아이폰에 따름, 시스템에 따름 이 맞을것 같아."**라고 요청했습니다.
- **① 서재 왼쪽 책표지 썸네일 (64×90px)**
  - 카드 맨 위를 `flex` 가로 배치로 바꿔 **왼쪽 `[표지 64×90px]` + 오른쪽 `[제목 / ✏️ 제목 / 전체 N쪽 · 마지막 읽던 쪽 / 진행률 바 / ▶ 이어 읽기 + 🗑 삭제 / 📖 전체 글자 인식]`**으로 정리했습니다(`.lib-book-head` · `.lib-cover` `flex: 0 0 64px; border-radius: 8px; object-fit: cover; box-shadow + --ring 테두리`로 다크/라이트 모두 구분, 간격 12px).
  - PDF 1쪽을 폭 `160px` JPEG(`quality: 0.72` · 보통 10~20KB)로 **처음 한 번만** 렌더해 **IndexedDB `covers` 스토어(keyPath `id`)**에 영구 캐시합니다. `DB_VERSION` 3→4, `onupgradeneeded`에서 `covers` 스토어만 추가하고 기존 스토어·레코드는 그대로 보존합니다(실제 v3→v4 업그레이드 테스트로 책·메모·요약 보존 확인). `전체 초기화`(`STORES`)와 책 삭제에 `covers`도 포함됩니다. **저작권 0% — 캐시는 이 기기 IndexedDB에만, 외부 전송 0.**
  - 이미 올라가 있던 책도 `서재` 탭을 열면 `queueMissingCovers()`가 **한 권씩 순차적으로**(서재 탭을 보고 있을 때만 · 읽기 중 메모리 보호 · 쪽마다 40ms 양보) 생성하며, 다 되면 `applyCoverToCard()`로 카드 이미지만 바로 바꿔 넣습니다. 실패하거나 파일이 없는 책은 **깔끔한 책 아이콘 플레이스홀더**(SVG)만 유지하고 에러 표시는 없습니다(세션 내 재시도 안 함).
  - 390px 실측: 표지 **64×90px** (left 32~96) · 제목 left 108(gap 12px) · 제목 폭 187px · `▶ 이어 읽기` 높이 **42px** · 카드/페이지 가로 넘침 **0** · 겹침 **0**. 표지 이미지 naturalWidth 160 · JPEG dataURL(3.5~4.5KB 합성 PDF 기준).
- **② 책 읽기 120px 우표 축소 버그 영구 수정**
  - 원인: `renderCanvas()`가 `wrap.clientWidth`(숨겨진 탭·레이아웃 전에는 0)를 그대로 써서 `Math.max(120, …)` → **120px로 굳었습니다.**
  - `measureStageWidth()`: 측정 폭이 **`240px` 미만이면 `Math.max(240, (window.innerWidth || 390) - 48)`**로 보정(앱 셸 폭 상한 `min(…, app-shell - 46)`도 함께 적용해 PC에서 넘치지 않게). `renderCanvas()`는 이 값을 쓰고 `lastCanvasFitWidth`에 기록합니다.
  - `ensureCanvasFit()`: 현재 탭이 `read`이고 캔버스가 보일 때 **실제 컨테이너 폭과 마지막 렌더 폭이 20px 이상 벌어지면** `rerenderCanvasOnly()`로 현재 쪽을 다시 그립니다. 호출 지점: `switchTab("read")`(0ms·120ms) · `resize`(디바운스 140ms) · `orientationchange`(120ms·420ms) · **`ResizeObserver(#bookCanvasWrap)`**(60ms).
  - 390×844 실측: 업로드 직후 **344px** · 숨김 상태 `renderPage()` **342px(보정 폭)** → 읽기 탭 전환 후 342→**344px** · 서재 `▶ 이어 읽기` **344px** · 768×1024 리사이즈 **722px** · 1280×720 리사이즈 **774px** · 다시 390 **344px** — 모든 경우 캔버스 폭 **≥ 300px**, 컨테이너와 차이 ≤ 2.5px, **120px 0건**.
- **③ 도구 버튼 문구 · 펼친 도구 한 줄 빈틈없이**
  - `#toolsToggleBtn`: 닫힘 **`▾ 도구 펼치기`** / 펼침 **`▴ 도구 감추기`**(`aria-expanded` 유지). 좁은 화면(≤380px)에서는 패딩 7px · 12.5px로 미세 조정.
  - OCR 진행 뱃지(`#bookOcrBadge`, 예 `191/222`)가 떠도 390px에서 **뱃지 50px + 버튼 148px**이 6px 간격으로 같은 줄에 들어가고 겹침·잘림 0(768/1280도 동일).
  - `.tools-row-main`: `justify-content: space-between; gap: 6px;` + 세 블록(`toggle-chip` · `zoom-group` · `quick-summary-btn`) 모두 **`flex: 1 1 auto`**로 남는 폭을 고르게 배분 → 390px에서 row 24~366, kids 24~366(좌우 여백 0), 간격 6.0/6.0, 세로 중심 y 162.0 ×3, 패널 높이 **48px**(v1.9 유지), 글자 잘림 0. 768/1280에서도 좌우 끝까지 채우고 간격 6px.
- **④ iOS 26 음성 안내 문구**: 하단 접이식 안내를 `더 자연스러운 목소리: 설정 → 손쉬운 사용 → 읽기 및 말하기 → 음성 → 한국어 → 유나(고급) 받기 (구 iOS: 콘텐츠 말하기)`로 다듬었습니다(`VOICE_ADVICE_TEXT` · `#voiceAdviceRead` · `#voiceAdviceSettings`).
- **⑤ 목소리 기본 옵션 `시스템에 따름`**: 설정 탭 `읽기 목소리 (기기 음성)` 첫 옵션을 **`시스템에 따름`**(값 `__system__` 유지 · `VOICE_SYSTEM` 불변 · 동작 동일)으로 교체하고, 배지(`#ttsEngineBadge`)·툴팁·설명·힌트의 `아이폰 설정 따름` 표현을 `시스템에 따름`(기기 설정)으로 통일했습니다. 390px에서 드롭다운 글자 잘림 0.
- **⑥ 버전·캐시**: `APP_VERSION = "1.11"`, `meta app-version = "1.11"`, 푸터 `v1.11`, `sw.js` `CACHE_NAME = "my-book-app-v12"`, `DB_VERSION = 4`. **`my-toeic-app` 무변경.**
- **Playwright 헤드리스 검증** (`work/my_book_app/verify_v11.py` **186/186 통과**, `verify_v11_upgrade.py` **8/8 통과**):
  - 390×844 다크·라이트 · 768×1024 · 1280×720 — 서재 표지 2권 자동 생성·리로드 후 캐시 유지(생성 0회 · 이미지 2개), 가로 넘침 0, pageerror 0, 콘솔 오류 0.
  - 120px 방지: 숨김 `renderPage()` / 숨김→읽기 전환 / 서재→이어 읽기 / 768·1280·390 리사이즈 전부 344·722·774·344px.
  - 도구: 문구 전환 · 뱃지 동행(겹침/잘림 0) · 한 줄 꽉 채움(간격 6.0 · 좌우 여백 0 · 중심 y 일치) · 패널 48px.
  - 회귀: v1.6 상단 3줄 고정 띠 bottom **139px**(책 선택 220px · 쪽 입력 50px) · v1.8 `ttsMode: "queue"` 기본값 · v1.9 도구 패널 한 줄 48px · v1.10 `gemini-3.5-flash-lite` + `.toast` 14px 둥근 사각형(width max-content · max-width 358px).
  - DB 업그레이드: 기존 v3 DB에 책 1권 · 메모 1 · 요약 1 시드 → v4로 올라가며 `covers` 추가, 기존 스토어 6개·레코드 전부 보존, 파일 없는 책은 책 아이콘 플레이스홀더(에러 0).
- 스크린샷: `tool-results/pwa_book_v111_library_cover_390.png` (서재 왼쪽 표지 썸네일) · `tool-results/pwa_book_v111_read_fullwidth_390.png` (책 읽기 꽉 찬 344px) · `tool-results/pwa_book_v111_tools_full_390.png` (펼친 도구 한 줄 + `▴ 도구 감추기` + 뱃지 191/222)

## v1.12 Google Cloud TTS (Chirp 3: HD) 연동 · 기기별 월 안전 상한 (2026-12-24)

- **배경**: 우영님이 태블릿 비서 미라클(@choiuyeong340)과 의논해 `my-book-app`의 범용 AI 음성을 **Google Cloud Text-to-Speech (Chirp 3: HD)**로 연동하기로 결정했습니다. (“아이폰,, 갤럭시,, 아이패드에서 범용으로 사용해야 하는데 Pc도” — 아이폰·갤럭시·아이패드·PC 4개 기기 모두 같은 고품질 한국어 AI 목소리, 월 100만 자 무료.) 기존 `gemini-2.5-flash-preview-tts`는 2027-01-30 종료 예정이라 `Gemini AI 음성 (2027-01 종료 예정)`으로 표시만 바꿔 호환 유지합니다.
- **미라클 공식 문서 확인(2026-12-10 갱신 `docs.cloud.google.com/text-to-speech/quotas`)에 따른 정정**: Google Cloud 콘솔 Quota에는 **월 글자 수 하드 캡이 없고 분당 요청 수 제한**(`Chirp3RequestsPerMinutePerProject` 기본 200회/분)만 있습니다. 그래서 앱 안에 **기기별 월 안전 상한**을 두었습니다 — 기본 **200,000자/기기**(4개 기기 합산 80만 자 → 월 100만 자 무료 안전권), `0` = 무제한, 0이 아니면 최소 10,000자. 콘솔 세팅 안내 3단계도 `예산 알림($1) + 할당량에서 Chirp3RequestsPerMinutePerProject를 분당 10~20회로 낮추기 (월 글자 수 캡은 앱 안전 상한 사용)`으로 정확히 적었습니다.
- **① 읽어주기 방식 확장 (`index.html`)**: `#ttsEngineSelect` 옵션을 `시스템에 따름 (무료 · 오프라인)`(`device`, 기본값 유지) / **`Google Cloud · Chirp 3: HD (월 100만 자 무료 · 추천)`**(`gcp`) / `Gemini AI 음성 (2027-01 종료 예정)`(`gemini`) 3개로 정리. `ttsEngine === "gcp"`일 때만 보조 카드 `#gcpTtsCard`가 펼쳐지며(접힘 없음 · 390/768/1280 가로 넘침 0) 다음을 담습니다.
  - **API 키**: `<input type="password">` + `보기/숨기기` 토글 · `키 저장` · `연결 테스트` · `키 삭제` · 상태줄. 저장 키 `my_book_gcp_tts_key_v1`(이 기기 localStorage 전용 · **하드코딩 0** · JSON 백업 미포함 · 저장 후 입력칸 비움 · 화면·DOM에 다시 표시하지 않음). `전체 초기화`는 Gemini 키와 함께 GCP 키·목소리·사용량·상한도 지웁니다.
  - **연결 테스트**: `"안녕하세요. 연결 테스트입니다."`로 실제 `POST https://texttospeech.googleapis.com/v1/text:synthesize` 호출(`X-Goog-Api-Key` 헤더 전용 — URL 쿼리 키 파라미터 **0건**) → 성공 시 `✅ 연결 성공 — Chirp 3: HD (ko-KR-Chirp3-HD-Kore) · MP3 644바이트 수신`, 401/403/400은 `키가 맞지 않거나 Cloud Text-to-Speech API가 꺼져 있어요…`, 429는 `요청 한도를 넘었어요(429). 1분 뒤에 다시 시도해 주세요.`, 네트워크 오류는 연결 안내. 테스트는 사용량 카운터에 넣지 않습니다.
  - **목소리 16종**(`#gcpVoiceSelect`, `my_book_gcp_tts_voice_v1`, 기본 `ko-KR-Chirp3-HD-Kore`): `Chirp 3: HD — 여성` 6(Kore · 차분·또렷, Aoede, Leda, Zephyr, Callirrhoe, Autonoe) · `Chirp 3: HD — 남성` 4(Charon, Puck, Fenrir, Orus) · `Neural2 — 절약/대체` 3(A 여 · B 여 · C 남, 월 100만 자 무료) · `WaveNet — 절약/대체` 3(A 여 · B 여 · C 남, 월 400만 자 무료).
  - **말하기 속도**: 상단 기본 속도(0.8x~2.0x)가 `audioConfig.speakingRate`로 자동 연동. 재생 `<audio>.playbackRate`는 1.0으로 두어 속도가 두 번 적용되지 않게 하고, 캐시 키에 속도(`:1.00:` / `:1.50:`)를 넣어 속도별로 따로 캐시합니다.
  - **사용량 표시줄**: `이번 달 사용량(이 기기): 약 12,400 / 200,000자 (캐시 절약 38회)` (`my_book_gcp_usage_v1` · 월이 바뀌면 자동 0). 상한 입력(`#gcpCapInput`, 기본 200000 · 0 = 무제한 → `/ 무제한`)을 바꾸면 즉시 저장·표시 갱신.
  - **80% 경고(주황)**: `⚠️ 이 기기의 월 안전 상한의 80%를 썼어요. 상한에 도달하면 무료 기기 음성으로 자동 전환돼요.` (amber `rgb(251,191,36)` 다크 · 아직 차단하지 않음).
  - **100% 도달 → 자동 차단**: API 호출 전에 상한을 먼저 확인해 **GCP 네트워크 호출 0회**로 막고, 즉시 `시스템에 따름` 기기 음성으로 폴백하며 카드형(14px) 토스트 **`이 기기의 월 안전 상한(200,000자)에 도달해 무료 기기 음성으로 전환했어요.`**를 띄웁니다(`gcpBlockedByCap`·`lastError: "CAP"`). 카드에는 `⛔ … 200,000자` 경고. 캐시에 있는 문장은 상한과 무관하게 0원으로 재생합니다.
  - **접이식 콘솔 세팅 안내 4줄**(`<details id="gcpConsoleGuide">`): ① `Cloud Text-to-Speech API` 활성화 & 결제 계정 연결 ② API 키 제한: HTTP 리퍼러 `https://sajo2210-star.github.io/*` + `Cloud Text-to-Speech API`만 허용 ③ `예산 알림($1) + 할당량에서 Chirp3RequestsPerMinutePerProject를 분당 10~20회로 낮추기 (월 글자 수 캡은 앱 안전 상한 사용)` ④ 발급된 키를 위 칸에 붙여 넣고 `연결 테스트`.
- **② `Google Cloud TTS` 재생·캐시 엔진**
  - `callGcpTts()`: `POST https://texttospeech.googleapis.com/v1/text:synthesize`, 헤더 `Content-Type: application/json` + **`X-Goog-Api-Key`**, 바디 `{ input: { text }, voice: { languageCode: "ko-KR", name }, audioConfig: { audioEncoding: "MP3", speakingRate } }` (languageCode는 목소리명 앞 5자리에서 안전하게 유도). 키는 URL·본문·오류 문구에서 제거(`***`).
  - `utf8ByteLength()` · `splitByUtf8Bytes(text, 1500)`: UTF-8 바이트 기준 분할 — 문장 부호(뒤 35% 이후) → 공백(뒤 50% 이후) 경계에서 자르고 서로게이트 쌍을 가르지 않음. 각 조각 ≤ 1,500바이트(Google 5,000바이트 한도 안전 여유), 조각을 이어 붙이면 원문 그대로(글자 손실 0). 분할된 조각들의 MP3 바이트를 이어 붙여 하나의 `ArrayBuffer`로 저장합니다.
  - **IndexedDB `tts_cache` 재사용**: 키 `gcp:${voiceName}:${rateFixed}:${hash(text)}`, 레코드 `{ key, bookId, page, voice, mime: "audio/mpeg", mp3Buffer, size, textLen, rate, createdAt }`. 같은 문장을 다시 들으면 **API 호출 0회·0원·즉시 재생**하며 `cacheSaves`(캐시 절약 횟수)가 1 오릅니다.
  - **오류/한도 보호**: 429·`RESOURCE_EXHAUSTED`/quota → **세션 10분 쿨다운**(`gcpTtsCooldownUntil`) 후 즉시 `시스템에 따름` 기기 음성으로 자동 폴백 + 카드형 토스트(`Google Cloud TTS 사용량(429)을 넘어 기기 음성으로 이어 읽어요. (10분 동안 기기 음성)`). 쿨다운 중에는 `startSequence()`가 곧바로 연속 큐(기기 음성)로 가고 GCP 추가 호출은 0회. 키 없음/401/403 → 그 세션은 기기 음성 자동 폴백 + 안내 토스트(403은 쿨다운을 걸지 않음). 재생기 `playAudioBufferForTts()`는 WAV(Gemini) · MP3(GCP) 공용입니다.
  - **`▶ 미리듣기`**: 엔진이 `gcp`이고 키가 있으면 `Chirp 3: HD`로 미리듣기(상태줄 `✅ Google Cloud TTS 미리듣기 끝 — Chirp 3: HD (ko-KR-Chirp3-HD-Kore)`), 키가 없으면 기기 음성으로 미리듣고 `Google Cloud TTS API 키가 없어 기기 음성으로 미리듣기해요.` 안내.
  - **진단 API**(`window.__myBookApp`): `splitByUtf8Bytes`, `utf8ByteLength`, `gcpTtsVoice`, `gcpVoiceLabel`, `gcpTtsCacheKey`, `gcpTtsVoices`, `getGcpKeyLength`, `getGcpUsage`, `getGcpMonthlyCap`, `setGcpMonthlyCap`, `gcpCapBlockedFor`, `isGcpTtsCoolingDown`, `gcpTtsCooldownRemainingMs`, `getGcpTtsState` 추가(키·음성 데이터 없음). `getTts()`에 `engineRequested` · `gcpCoolingDown` · `gcpCooldownRemainingMs` · `gcpCapBlocked` 추가.
- **③ 버전·캐시**: `APP_VERSION = "1.12"`, `meta app-version = "1.12"`, 푸터 `v1.12`, `sw.js` `CACHE_NAME = "my-book-app-v13"`. `my-toeic-app` 무변경. DB 버전은 4 그대로(새 스토어 없음).
- **Playwright 헤드리스 검증** (`verify_v12.py` **132/132 통과**, `verify_v12_regress.py` **186/186 통과** — v1.11 검증 186항목을 v1.12 표기로 실행):
  - ① 모의 `text:synthesize`: `POST https://texttospeech.googleapis.com/v1/text:synthesize` (쿼리 `?key=` 0건 · URL·본문에 키 미노출) · `X-Goog-Api-Key` 헤더 · `Content-Type: application/json` · 바디 `input.text` · `voice {ko-KR, ko-KR-Chirp3-HD-Kore}` · `audioConfig {MP3, speakingRate 1.0}` · 1.5x 설정 시 `speakingRate 1.5` · 목소리 Charon 변경 시 `voice.name ko-KR-Chirp3-HD-Charon`. 반환 base64 MP3(644바이트 짜리 합성 MP3) → IndexedDB `tts_cache` 키 `gcp:ko-KR-Chirp3-HD-Kore:1.00:<hash>` · `mime audio/mpeg` · `mp3Buffer 644` 저장 → **같은 문장 재재생 시 네트워크 호출 0회(총 1건 유지 · `cacheHits 1` · `lastCacheUsed true`)** · 사용량 글자 수 증가(22자) · 캐시 절약 1회 · 표시줄 `이번 달 사용량(이 기기): 약 22 / 200,000자 (캐시 절약 1회)`.
  - ② 초장문: 한글 2,500자(**7,500바이트**) → `splitByUtf8Bytes` 5조각(각 최대 1,500바이트) · 이어 붙이면 원문 그대로 · 요청 바디 `input.text` 5건 모두 **1,500바이트 이하(5,000 초과 0건)** · 조각 합계 = 정제 문장 2,500자(글자 손실 0) · 사용량 증가 2,500자. 문장 부호가 있으면 문장 경계에서 분할. `utf8ByteLength` 한글 3 · 영문 1 · 이모지 4.
  - ③ 429: 첫 문장 429 → 총 호출 1건에서 멈춤(두 번째 문장 추가 호출 0) · 쿨다운 남은 시간 599,277ms(≈10분) · 즉시 기기 음성 폴백(`engineActual device`) · 카드형 14px 토스트 · 과금 글자 0 · 쿨다운 중 재생은 추가 호출 0회로 연속 큐(기기 음성) 시작. 403: 호출 1건에서 멈춤 · `API 키를 확인해 주세요 — 기기 음성으로 이어 읽어요.` 토스트 · 폴백 · 쿨다운 없음(`lastError KEY`). 키 없음: GCP 호출 0회 · 기기 음성 폴백 + 안내 토스트 · 미리듣기는 기기 음성 안내.
  - ④ 연결 테스트: 성공 `✅ 연결 성공 — Chirp 3: HD (ko-KR-Chirp3-HD-Kore) · MP3 644바이트 수신`(요청 문장 `안녕하세요. 연결 테스트입니다.` · 사용량 미증가 · 키 미노출) · 401 → `❌ 키가 맞지 않거나 Cloud Text-to-Speech API가 꺼져 있어요…` · 429 → `❌ 요청 한도를 넘었어요(429)…`(키 미노출).
  - ⑤ 설정 UI·영속성: 엔진 옵션 3개 문구 · gcp 카드 토글 · 목소리 16종/4그룹 · 기본 Kore · 콘솔 안내 4줄(3단계 정확 일치) · 키 `password`/보기 토글/저장(입력칸 비움 · DOM 미노출)/삭제 버튼 활성 · 목소리·키·엔진·상한 리로드 후 복원 · **상한 150000 저장 → 0(무제한) → 5000→10000 보정 → 200000** · **80% 경고 주황(`rgb(251, 191, 36)`, 차단 안 함)** · **100% 도달 → 경고 `⛔` + GCP 네트워크 호출 0회 + `gcpBlockedByCap 1` + 기기 음성 폴백(`lastError CAP`) + 카드형 토스트 `이 기기의 월 안전 상한(200,000자)에 도달해 무료 기기 음성으로 전환했어요.` + 사용량 증가 0**. 390/768/1280 가로 넘침 0 · 390/768/1280 `pageerror 0`.
  - ⑥ v1.11 회귀 0: 서재 표지 64×90px · 책 읽기 344px · `▾ 도구 펼치기`/`▴ 도구 감추기` · 도구 패널 한 줄 48px · 상단 3줄 139px · `시스템에 따름` · `gemini-3.5-flash-lite` · `ttsMode queue` · `.toast` 14px · DB v4 (v1.11 186항목 전부 통과).
- 스크린샷: `tool-results/pwa_book_v112_gcp_tts_settings_390.png` (390×844 다크, Google Cloud TTS 설정 카드 · 콘솔 세팅 4줄 펼침)

## v1.13 아이폰 상단 Safe Area 여백 수정 (2026-12-24)

- **배경**: 아이폰 실기기(`IMG_5646`)에서 맨 위 4개 탭 바(`책 읽기 / 요약 / 서재 / 설정`)가 상단 상태바(시계·와이파이·배터리) 뒤로 올라가 윗부분이 블러 띠에 잘려 보였습니다. iOS 홈 화면 PWA의 Liquid Glass 스크롤 블러가 상태바 아래로 약 35~40px 더 번지는데, 기존 `.tabs-bar`는 `top: 0` + `padding: calc(6px + env(safe-area-inset-top))`이라 탭이 안전 영역 바로 밑(여유 0px)에서 시작해 블러 띠 안에 들어갔습니다.
- **① `--safe-top` 토큰 (`index.html`)**: `:root { --safe-top: env(safe-area-inset-top, 0px); }` — iOS가 알려 주는 상태바·노치 높이를 그대로 쓰고, 검증에서는 `--safe-top: 54px` 주입으로 시뮬레이션합니다. `env()` 값을 CSS 변수로 한 번 감싸 두면 `getComputedStyle`·테스트 주입이 쉬워집니다.
- **② 레이아웃 수정**:
  - `.app-shell { padding-top: var(--safe-top) }` — 페이지 자체가 상태바 아래에서 시작.
  - `.tabs-bar { top: var(--safe-top); padding: 8px 10px 5px; }` — 스크롤해도 탭 바가 상태바 바로 아래에 고정되고, 탭 버튼은 그 아래 **8px** 여유(기존 6px + 2px)에서 시작합니다. `0px` 기기에서는 상단 3줄이 139px → **141px**(139~145 이내 초슬림 유지).
  - `.book-top-sticky { top: calc(var(--safe-top) + var(--sticky-top-offset)) }` — 책 읽기 고정 띠(책 선택·쪽 이동·도구 줄)도 상태바 + 탭 바 높이 바로 아래에 고정.
  - `html.sticky-fallback`(구형 iPadOS 15) 안전망에도 `--safe-top`을 더했습니다: `.tabs-bar { position: fixed; top: var(--safe-top) }`, `.app-shell { padding-top: calc(var(--safe-top) + var(--tabs-fallback-h)) }`, `.book-top-sticky { top: calc(var(--safe-top) + var(--tabs-bar-h)) }`.
- **③ 상태바 가림막 `#safeTopScrim`**: `<body>` 맨 앞의 전체 폭 `position: fixed; top: 0` · 높이 `var(--safe-top)` · 배경 `var(--ground)`(다크 `rgb(16,17,20)` · 라이트 `rgb(246,247,249)`) · `z-index: 29`(탭 바 30 아래, 책 읽기 고정 띠 26·본문 위) · `pointer-events: none`. 스크롤 중 본문이 상태바 뒤로 지나가는 영역을 불투명하게 덮고, WebKit이 이 전체 폭·불투명 `fixed` 띠를 '상단 색상 확장'으로 인정하면 iOS 26/27의 상태바 블러도 단색으로 바뀝니다. `--safe-top`이 0px이면 높이 0이라 아무 영향이 없습니다.
- **④ JS (`getSafeTopPx` · `getSafeArea`)**: `#safeTopScrim` 높이를 실측해 `is-stuck` 판정(`getSafeTopPx() + getStickyTopOffset()`)과 구형 WebKit 폴백 판정(`br.top < getSafeTopPx() - 1.5`)에 반영했습니다. 진단용 `window.__myBookApp.getSafeTopPx()` · `getSafeArea()` 추가(민감정보 없음).
- **⑤ 버전·캐시**: `APP_VERSION = "1.13"`, `meta app-version = "1.13"`, 푸터 `v1.13`, `sw.js` `CACHE_NAME = "my-book-app-v14"`. **`my-toeic-app` 무변경.** DB 버전은 4 그대로.
- **Playwright 헤드리스 검증** (`verify_v113.py` **116/116 통과** — 결과 파일 `scratch/my_book_app/verify_v113_result.json`):
  - ① **iOS Safe Area 시뮬레이션**(`--safe-top: 54px` 주입 · 390×844 및 390×600 y=400): 스크롤 전(y=0)·후(y=400) 모두 탭 바 `top = 54px`, 탭 버튼 `top = 62px ≥ 54px`, 상태바 영역(0~54px)과 겹침 **0px**, 탭 잘림 **0**, 책 읽기 고정 띠 `top = 103px`(54+49)·바닥 `195px`, `#safeTopScrim` 0~54px `fixed` 불투명.
  - ② **일반 기기 회귀**(safe-top 0px): 390×844 상단 3줄 **141px**(139~145 이내) · 768×1024 **143px** · 1280×720 **143px** · 가로 넘침 0 · `pageerror 0` · scrim 높이 0.
  - ③ **4개 탭**(책 읽기·요약·서재·설정) 모두 스크롤 시 탭 바 54px·겹침 0·잘림 0·scrim 54px.
  - ④ v1.6~v1.12 회귀 0: 캔버스 344px(120px 방지) · 서재 표지 64×90px · `▾ 도구 펼치기`/`▴ 도구 감추기` · 도구 패널 한 줄 48px · `시스템에 따름` · `Chirp 3: HD` · GCP 목소리 16종 · `gemini-3.5-flash-lite` · `ttsMode queue` · 카드형 14px 토스트.
  - ⑤ 구형 iPadOS `sticky-fallback` + Safe Area 54/0px, 라이트 테마 scrim 색, 파일·버전·`my-toeic-app` 무변경 검사.
- 스크린샷: `tool-results/pwa_book_v113_safearea_top_390.png` (390px · `--safe-top: 54px` 시뮬레이션 · 스크롤 상태) · `tool-results/pwa_book_v113_safearea_top_y400_390.png` (y=400 스크롤 상태)
- **배포 확인**: `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `09bb8b68b169d0f1cdbb8ccc2bcc734f727dfac95789e64355a6cdd266f382d8`) · `sw.js` · `README.md` · `manifest.webmanifest` sha256 로컬과 일치, 실서버 페이지 `version 1.13` · `--safe-top: 54px` 주입 시 탭 바 54~103px · 탭 버튼 top 62px · `pageerror 0` 확인.

## v1.14 Google Cloud TTS 단락 묶음 호출 · 설정 정리 (2026-12-24)

- **배경**: 우영님 실사용 피드백 — ① “그냥 들을 만해. 너가 만들어 올린 내부앱 음성보단 못한거 같아” → 문장 1개씩 잘게 쪼개 Google Cloud TTS를 부르던 방식을 **한 단락(최대 UTF-8 1,400바이트 · 한글 약 450자)씩 통째로 묶어 부르도록** 바꿔 호흡·억양을 부드럽게 하고 API 요청 수를 대폭 줄였습니다. ② “맞아, 설정에 사용안하는 음성은 선택에서 삭제하는게 좋아”(IMG_5648) → `Google Cloud · Chirp 3: HD`를 고르면 아래 쓰지 않는 `읽기 목소리 (기기 음성)` 블록을 깔끔하게 숨기고, Google Cloud 카드의 `목소리` 드롭다운 오른쪽에 `▶ 미리듣기` 버튼을 두었습니다.
- **① `Google Cloud TTS` 단락 묶음 호출 (`index.html`)**
  - `buildGcpChunks(sentences, maxBytes = 1400)` — 문장들을 자연스러운 호흡 순서로 공백 한 칸으로 이어 붙여 UTF-8 1,400바이트 이내 덩어리로 묶고 `startIdx`/`endIdx`(원래 문장 인덱스)를 유지합니다. 한 문장이 1,400바이트를 넘을 때만 `splitByUtf8Bytes`로 문장 부호·공백 경계에서 나눠 같은 문장 인덱스로 넣습니다(글자 손실 0). `GCP_TTS_CHUNK_BYTES = 1400`.
  - `startSequence()`가 `gcp` 엔진이면 이 덩어리로 `playGcpChunk()`(덩어리 1개 = `text:synthesize` 1회)를 재생하고, 재생이 끝나면 다음 덩어리로 이어 읽습니다. 기기 음성(`device`, `ttsMode: "queue"` 연속 큐)·Gemini AI 음성 경로는 그대로입니다.
  - **캐시**: IndexedDB `tts_cache` 키 `gcp:${voiceName}:${rateFixed}:${hash(chunkText)}`(`mime: audio/mpeg`, `mp3Buffer`) — 같은 쪽을 다시 들으면 API 호출 0회·0원, `cacheSaves` 증가.
  - **다음 덩어리 백그라운드 프리페치**: 현재 덩어리를 재생하는 동안 `prefetchGcpChunk()`가 바로 다음 덩어리 1개를 미리 받아 캐시(`gcpPrefetchCalls`/`gcpPrefetchHits`) → 덩어리 전환 틈 0초. **상한 초과·429 쿨다운·기기 음성 폴백 중에는 프리페치하지 않습니다.** 프리페치가 429를 받으면 쿨다운이 걸리고 다음 덩어리 시작 때 기기 음성 폴백 + 토스트.
  - **`지금 읽는 줄`**: 덩어리의 첫~끝 문장 범위와 덩어리 글을 표시(예: `지금 읽는 줄 · 문장 1~8 / 8 · 묶음 1/3`), 문장 목록은 그 범위의 문장을 모두 하이라이트. 덩어리 글 표시는 180자(`GCP_TTS_CHUNK_SHOW_CHARS`) 이후 `…`로 줄입니다.
  - **오류 폴백**: 429·키 오류·상한 도달·네트워크 오류는 기존과 똑같이 `시스템에 따름` 기기 음성으로 자동 폴백(덩어리의 첫 문장부터) + 카드형 14px 토스트.
  - 진단 API 추가: `buildGcpChunks`, `gcpChunkRangeInfo`, `toggleGcpVoicePreview`, `getTts()`의 `gcpChunks`·`gcpChunkIdx`·`gcpPrefetchReady`·`gcpPrefetchIdx`, `getTtsStats()`의 `gcpChunks`·`gcpChunkPlays`·`gcpPrefetchCalls`·`gcpPrefetchHits`.
- **② 설정 탭 정리**
  - `#deviceVoiceRow`(읽기 목소리 (기기 음성) 드롭다운 + `▶ 미리듣기` + `#voicePreviewStatus`), 설명문 `#voiceSystemHint`, 목소리 안내 `#voiceHint`, 고급 음성 안내 `#voiceAdviceSettings`를 `ttsEngine === "gcp"`일 때 `hidden`으로 숨깁니다. `읽기 언어`·`기본 속도`·`자동 넘김`은 그대로 표시. `device`로 되돌리면 그대로 복원됩니다.
  - Google Cloud 카드 `목소리` 드롭다운 오른쪽 `▶ 미리듣기`(`#gcpVoicePreviewBtn`) + 상태줄 `#gcpVoicePreviewStatus`: 선택한 Chirp 3: HD / Neural2 / WaveNet 목소리로 `안녕하세요. 오늘도 좋은 책 한 쪽을 함께 읽어 볼까요?` 샘플을 바로 재생합니다(같은 목소리·속도는 캐시 재사용, 두 번째부터 호출 0회). 키가 없으면 `❌ Google Cloud TTS API 키가 없어요. 위 키 칸에 먼저 넣어 주세요.` + 토스트, 429 쿨다운 중이면 안내. 재생 중 버튼은 `■ 정지`.
- **③ 버전·캐시**: `APP_VERSION = "1.14"`, `meta app-version = "1.14"`, 푸터 `v1.14`, `sw.js` `CACHE_NAME = "my-book-app-v15"`. **`my-toeic-app` 무변경.** DB 버전은 4 그대로(새 스토어 없음).
- **Playwright 헤드리스 검증**: (`verify_v114.py` **90/90 통과** · `verify_v114_regress.py` **116/116 통과** — v1.13 검증 116항목을 v1.14 표기로 실행):
  - ① **단락 묶음 호출**: 한국어 8문장(366자 · 886바이트) 쪽 `▷ 읽기` → 기존 8회 호출이 **단 1회** `text:synthesize`로 합쳐짐(`input.text` = 8문장을 이은 덩어리 전체 · ≤1,400바이트 · voice `ko-KR-Chirp3-HD-Kore` · MP3 · speakingRate 1.0). `지금 읽는 줄 · 문장 1~8 / 8` + 덩어리 글 표시, 문장 목록 8개 모두 `is-current` 하이라이트, 사용량 증가 = 덩어리 글자 366자, `tts_cache` 키 `gcp:ko-KR-Chirp3-HD-Kore:1.00:<hash(chunkText)>`(`audio/mpeg`, MP3 5,228바이트) 저장.
  - ② **캐시·프리페치**: 같은 쪽 재재생 → API 호출 0회(총 1건 유지) · `cacheHits +1` · `cacheSaves +1` · 사용량 글자 그대로 · 표시줄 `캐시 절약 N회`. 16문장 → 2덩어리(1,342B · 199B · 범위 0~13 / 14~15), 1번 덩어리 재생 중 2번 덩어리 백그라운드 프리페치(`gcpPrefetchReady` · `gcpPrefetchIdx 1` · `gcpPrefetchCalls +1`) → 2번은 추가 요청 0으로 프리페치 버퍼 재생(`gcpPrefetchHits +1` · `gcpChunkPlays 2` · `gcpRequests 2` · 사용량 +651자). 재재생 시 호출 0회 · `cacheHits +2`.
  - ② **긴 글 2,500자(7,500바이트)**: `buildGcpChunks` 6덩어리(최대 1,398B ≤ 1,400B) · 공백 제외 이어 붙이면 원문 그대로(손실 0) · 문장 나눈 글은 문장 경계 5덩어리(최대 1,363B · 130문장 전체 포함) · 실제 재생 요청 6건 `input.text` [1,398×5, 510]B 모두 ≤1,400B · 과금 글자 2,500자 그대로.
  - ③ **설정 UI**: `gcp` 선택 → `#deviceVoiceRow`(기기 음성 드롭다운·미리듣기) `hidden`·`offsetParent` 없음, `#voiceSystemHint`·`#voiceHint`·`#voiceAdviceSettings` 숨김, `읽기 언어`·`기본 속도`·`자동 넘김` 표시. GCP 카드 목소리 드롭다운(205px) 바로 오른쪽 `▶ 미리듣기`(89px · 같은 줄 · 42px) 표시. `device` 선택 → 기기 음성 블록 복원. 미리듣기: 키 없음 `❌ Google Cloud TTS API 키가 없어요…` 호출 0회 → 키 저장 후 Kore로 1회 요청(`input.text` = 미리듣기 문장) · 재생 중 `■ 정지` · 완료 `✅ Google Cloud TTS 미리듣기 끝 — Chirp 3: HD · Kore … (ko-KR-Chirp3-HD-Kore)` · 같은 목소리 다시 → 호출 0회(캐시 절약 1회) · Charon 변경 → 새 요청 · 재생 중 다시 누르면 정지.
  - ④ **회귀**: 월 안전 상한 — 2번 덩어리가 상한을 넘을 상황에서 프리페치 안 함(요청 1건 · `gcpPrefetchCalls 0`) → 그 덩어리 시작 때 API 호출 0으로 차단(`gcpBlockedByCap +1` · `lastError CAP`) + 기기 음성 폴백 + 카드형 14px 토스트 `이 기기의 월 안전 상한(200,000자)에 도달해 무료 기기 음성으로 전환했어요.` · 사용량 199,990자(≤200,000) · 100% 도달 시 새 문장 API 호출 0회·사용량 증가 0. 429 → 호출 1건에서 멈춤·10분 쿨다운(남은 599,271ms)·기기 음성 폴백·14px 토스트·과금 0·쿨다운 중 재생은 호출 0회로 연속 큐 시작. 키 없음 → 호출 0회·폴백·안내 토스트. v1.13 Safe Area 54px 시뮬레이션(탭 바 54px·탭 버튼 62px·상태바 영역 겹침 0·scrim 0~54px `fixed` 불투명·고정 띠 103px)과 0px 기기 상단 3줄 띠 139~145px, 390/768/1280 가로 넘침 0, `pageerror 0`·콘솔 오류 0.
- 스크린샷: `tool-results/pwa_book_v114_gcp_clean_settings_390.png` (390×844 다크 · Google Cloud 선택 시 기기 음성 블록이 사라진 설정 + 목소리 옆 ▶ 미리듣기)
- **배포 확인**: 커밋 `3f7bd55` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `0dcdc64c73d76af633cb3a56d1334437fb387718bcb3cbd55af1a133099f3295` · 373,744바이트) · `sw.js` · `README.md` · `manifest.webmanifest` sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.14` · `meta 1.14` · 푸터 `v1.14` · `buildGcpChunks` 동작(3문장 → 1덩어리 44바이트) · gcp 선택 시 `#deviceVoiceRow` 숨김 · 목소리 옆 `▶ 미리듣기` 표시 · `device` 복원 · 가로 넘침 0 · `pageerror 0`.

## v1.15 요약 지정 범위 펼침 메뉴 변경 (2026-12-24)

- **배경**: 우영님 UX 요청(`IMG_5652`) — “지정범위는 펼침 단추로 해야해. 사용자가 페이지가 어디까지 인지 알수없으니까.” 숫자 입력칸(`<input>`) 2개 + `적용` 버튼은 아이폰에서 숫자 키패드가 화면 절반을 가리고, 끝 쪽수를 모른 채 직접 쳐야 해서 불편했습니다.
- **① `요약` 탭 → `지정 범위`를 펼침 메뉴(`<select>`) 2개로 전면 교체 (`index.html`)**
  - 기존 `#rangeStartInput` · `#rangeEndInput` 숫자 입력칸과 `#rangeApplyBtn` `적용` 버튼을 완전히 제거하고 **`[ 9쪽 ▾ ] ~ [ 11쪽 ▾ ]`** 펼침 메뉴 2개(`#sumRangeStartSelect` · `#sumRangeEndSelect`)로 교체했습니다.
  - **옵션**: 그 책의 `1쪽` ~ `${book.totalPages}쪽` 전체(361쪽 책이면 1~361쪽). 큰 책(2,000쪽 이상)도 `DocumentFragment`로 한 번에 생성하고, 같은 쪽수(같은 책)면 `data-range-total` 비교로 재생성하지 않습니다(`ensureSummaryRangeOptions`).
  - **레이아웃**: `.range-row` 한 줄(`flex-wrap: nowrap`) · `.range-select`는 `flex: 1 1 0; min-width: 0; height: 42px;` · `~` 기호가 가운데 — 390px에서 두 드롭다운이 154px씩 나란히 꽉 차고 가로 넘침 0, 높이 42px, 글자 16px(아이폰 입력 확대 없음), 글자 가운데 정렬. 기존 `.styled-select` 디자인(다크/라이트 테마 색 · 단일 ▾ 화살표 · 둥근 모서리)을 그대로 씁니다.
  - **즉시 적용**: 드롭다운을 바꾸는(`change`) 순간 바로 `getSummaryRange()`에 반영되고 `요약할 범위: 9~11쪽 (3쪽) · 현재 361쪽` 안내(`#scopeInfo`)도 즉시 갱신됩니다. `적용` 버튼은 없습니다.
  - **자동 보정**: 시작 쪽을 끝 쪽보다 크게 고르면 끝 쪽 = 시작 쪽, 끝 쪽을 시작 쪽보다 작게 고르면 시작 쪽 = 끝 쪽으로 자동 맞춥니다(`onSummaryRangeSelectChange` · `getSummaryRange`에서도 시작 > 끝이면 끝 = 시작으로 방어). `0`쪽 같은 잘못된 범위는 나오지 않습니다.
  - **동기화**: 책을 열면 현재 쪽~현재+2쪽으로 prefill(쪽 끝은 `Math.min(total, cur + 2)`로 클램핑), 현재 쪽·책이 바뀌어도 1~전체 쪽으로 안전하게 클램핑하고 시작 ≤ 끝을 유지합니다. 책이 바뀌면 옵션을 새 쪽수로 다시 만듭니다.
  - 진단 API 추가: `window.__myBookApp.getSummaryRangeState()`.
- **② 버전·캐시**: `APP_VERSION = "1.15"`, `meta app-version = "1.15"`, 푸터 `v1.15`, `sw.js` `CACHE_NAME = "my-book-app-v16"`. **`my-toeic-app` 무변경.** DB 버전은 4 그대로(새 스토어 없음).
- **Playwright 헤드리스 검증**: (`verify_v115.py` **128/128 통과** · `verify_v115_regress.py` **116/116 통과** — v1.14 회귀 116항목을 v1.15 표기로 실행: Safe Area 54px · 상단 3줄 139~145px · 390/768/1280 가로 넘침 0 · 표지 64×90 · 도구 한 줄 48px · 연속 큐 · Chirp 3: HD · gemini-3.5-flash-lite · 14px 토스트 · 구형 iPadOS sticky-fallback):
  - ① **지정 범위 펼침 메뉴**: 361쪽 합성 PDF에서 `#sumRangeStartSelect`·`#sumRangeEndSelect` 옵션 수 361(첫 `1쪽` · 끝 `361쪽` · 10번째 `10쪽`) · `#rangeApplyBtn` 없음 · `#rangeRow` 안 button/input 0 · 요약 탭 input/inputmode 0 · 옵션은 `DocumentFragment` 일괄 생성. 390×844에서 한 줄(세로 중심 [200, 200, 200]) · 두 드롭다운 154px씩(행 326px 꽉 채움 · `flex 1 1 0` · `min-width: 0`) · 높이 42px · `~` 가운데 · 가로 넘침 0 · 기존 styled-select(appearance none · 그라데이션 화살표 · 16px · 12px 둥근 모서리).
  - ② **즉시 반영 & 자동 보정**: 끝=10 → `요약할 범위: 1~10쪽 (10쪽) · 현재 1쪽`, 시작=5 → `5~10쪽 (6쪽)` 즉시 갱신(state.summaryScope도 5·10) · 시작=15 → 끝 15 자동 보정(`15쪽`) · 끝=3 → 시작 3 자동 보정(`3쪽`) · 끝=361 → `3~361쪽 (359쪽)`.
  - ② **선택 범위만 요약**: 5~10쪽에서 내장 핵심 요약 → `5~10쪽 · 문장 5개` · 고른 문장이 모두 5~10쪽(5·5·6·6·7쪽) 글에서만 · Gemini(모의) 요청 1건 `models/gemini-3.5-flash-lite:generateContent` · 프롬프트 `[책] 「v115_book_361p」 · 5~10쪽` · 5쪽 첫 문장·10쪽 셋째 문장 포함 · 4쪽·11쪽 미포함 · 키는 `x-goog-api-key` 헤더로만 · 결과 카드 `Gemini 요약 · 5~10쪽` · 요약 프롬프트 복사 클립보드에도 5~10쪽 본문만.
  - ③ **동기화·회귀**: 탭을 오가도 5~10쪽 유지 · 20쪽으로 이동 후 `… · 현재 20쪽` · 현재 쪽 `20쪽` · 최근 5쪽 `16~20쪽 (5쪽)` · 5쪽 책 추가 시 옵션 1~5쪽 재생성·`1~3쪽` prefill · 361쪽 책 복귀 시 361개 복원·20~22쪽 prefill · 5쪽 책 4쪽에서 복귀 시 끝 쪽 5로 클램핑(`4~5쪽 (2쪽)`) · 새로고침 후 20~22쪽 prefill·재생성. 390 다크/라이트 · 768×1024 · 1280×720 가로 넘침 0·한 줄·42px · Safe Area 54px 시뮬레이션 겹침 0 · 표지/도구/스크롤 고정/토스트/Chirp 3: HD 회귀 116/116 · `pageerror 0`·콘솔 오류 0 · `my-toeic-app` 무변경.
- 스크린샷: `tool-results/pwa_book_v115_summary_range_select_390.png` (390×844 다크 · 요약 탭 `지정 범위` `[ 9쪽 ▾ ] ~ [ 11쪽 ▾ ]` 한 줄)
- **배포 확인**: 커밋 `5dec36c` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `a59aaf360a153ab6f1fb5f07754f7decd6e0300707308efff3ae12f2113b71a9` · 376,242바이트) · `sw.js`(sha256 `c388dee2692c77800ad70a1fa4c5ab533b5bc233b6228d9ae34bec8dc5f24022`) · `manifest.webmanifest`(sha256 `7f2e4ee7017b42d3d470b320fc32fd43d1d98271aae8360604e778e3bbbd7117`) sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.15` · `meta 1.15` · 푸터 `v1.15` · sw `CACHE_NAME my-book-app-v16` · 361쪽 책에서 `#sumRangeStartSelect`·`#sumRangeEndSelect` 옵션 361개 · `적용` 버튼 없음 · 1~3쪽 → 5~10쪽 (6쪽) → 시작 15→끝 15 → 끝 3→시작 3 → 9~11쪽 (3쪽) 즉시 반영 · 한 줄 42px · 가로 넘침 0 · `pageerror 0`.

## v1.16 요약 자동 저장 · 책 삭제 후 요약 영구 보존 (2026-12-24)

- **배경**: 우영님 UX 요청(`#25422`) — “미안 , 그럼 이건 자동저장 되어야해. 서재에서 삭제 하더라도”. 요약을 만들고 `요약 저장`을 누르지 않고 나가면 소중한 요약이 사라지고, 서재에서 책을 삭제하면 그 책의 요약까지 함께 지워지던 문제를 고쳤습니다.
- **① 요약 생성 즉시 자동 저장 (`index.html`)**
  - `⚡ 내장 핵심 요약`·`✨ Gemini 깊은 요약` 결과가 만들어지는 순간 `autoSaveSummary()`가 IndexedDB `summaries` 스토어에 바로 저장합니다(버튼 클릭 불필요). 저장 후 결과 카드·서재·설정 데이터 현황을 즉시 다시 그립니다.
  - **중복 방지**: 저장 자리는 `(bookId · start · end · kind)`. 같은 자리에 이미 요약이 있으면 — 본문이 같으면 그 기록을 새로 쓰지 않고 재사용(토스트 `이미 서재에 저장된 요약이에요.`), 본문이 다르면(다시 돌려 내용이 바뀌면) 같은 레코드 id를 유지한 채 새 내용으로 덮어씁니다. 같은 조건을 몇 번을 돌려도 레코드는 하나입니다(`findSameSummarySlot` · `summaryContentSig`).
  - **`bookTitle` 스냅숏**: 저장 당시 책 제목을 레코드에 함께 저장해, 나중에 책을 삭제해도 보관함에서 제목을 정확히 보여 줍니다. 옛 레코드에 `bookTitle`이 없으면 `삭제된 책`으로 안전하게 표시합니다.
  - **결과 카드 버튼**: 기존 `💾 이 요약 저장` → `✓ 자동 저장됨` **비활성 초록 배지**(`.sum-saved-badge:disabled` — `opacity: 1`이라 흐려지지 않음). 옆에 `📋 요약 복사`(핵심 문장/본문 + `핵심 키워드:`를 클립보드로, `요약을 복사했어요.`)와 `▷ 요약 읽어주기`가 그대로 있습니다. 저장한 기록을 서재에서 지워 `savedId`가 없어질 때만 버튼이 `💾 서재에 저장`으로 되살아납니다.
  - **토스트**: `요약을 서재에 자동 저장했어요.` (기존 카드형 토스트 그대로).
  - 저장 직후 `서재` 탭의 `저장한 요약 N개` 집계와 책 카드 안 `📝 저장한 요약` 목록·개수가 즉시 갱신됩니다.
- **② 서재에서 책을 삭제해도 저장한 요약은 영구 보존**
  - `deleteBook()`은 이제 **책 PDF(`book_files`)·책 메타(`books`)·표지(`covers`)·OCR 캐시(`ocr`)·TTS 캐시(`tts_cache`)·북마크·메모(`marks`)만** 지우고, `summaries`(IndexedDB + 메모리)는 **절대 건드리지 않습니다**.
  - 서재 삭제 확인 문구: **`이 책 PDF를 서재에서 삭제할까요? 저장된 요약은 보관함에 남아요.`**
  - 삭제 후 토스트: `책 PDF를 서재에서 삭제했어요. 저장한 요약 N개는 보관함에 남아 있어요.`
  - **`📝 보관된 요약` 섹션**: `서재` 탭 맨 아래 `#libraryArchived`에, 현재 서재에 없는 `bookId`(삭제된 책 등)의 요약만 모아 보여 줍니다 — `📕 「책 제목」`(bookTitle 스냅숏) · 모드 배지(`내장 요약`/`Gemini 요약`) · 범위·날짜 · 핵심 키워드 칩 · **본문(접지 않고 바로)** · `복사` · `삭제`. 보관된 요약이 0개면 섹션을 통째로 숨겨 화면을 깔끔하게 유지합니다.
  - `내 서재` 집계(`총 N권 · 북마크·메모 N개 · 저장한 요약 N개`)는 보관된 요약까지 포함한 실제 `state.summaries.length`라 책 삭제 후에도 숫자가 어긋나지 않습니다(`총 0권 · … · 저장한 요약 2개`).
  - 요약 자체를 지우고 싶을 때는 각 요약의 개별 `삭제` 버튼(책 카드 안·보관된 요약 카드 모두)을 쓰며, `전체 초기화`는 기존대로 전부 지웁니다. 보관된 요약은 새로고침·재시작 후에도 IndexedDB에 남아 그대로 유지됩니다.
- **② 버전·캐시**: `APP_VERSION = "1.16"`, `meta app-version = "1.16"`, 푸터 `v1.16`, `sw.js` `CACHE_NAME = "my-book-app-v17"`. DB는 `DB_VERSION = 4`의 `summaries` 스토어 그대로(`bookTitle` 필드만 추가 저장 — 스키마 변경·마이그레이션 없음). **`my-toeic-app` 무변경.** 진단 API 추가: `window.__myBookApp.getSummariesState()`.
- **Playwright 헤드리스 검증**: (`verify_v116.py` **102/102 통과** · `verify_v116_regress.py` **116/116 통과** — v1.15 회귀 116항목을 v1.16 표기로 실행: Safe Area 54px · 상단 3줄 139~145px · 390/768/1280 가로 넘침 0 · 표지 64×90 · 도구 한 줄 48px · 연속 큐 · Chirp 3: HD · gemini-3.5-flash-lite · 카드형 토스트 · 구형 iPadOS sticky-fallback):
  - ① **자동 저장**: `내장 핵심 요약` 실행 → `요약 저장`을 한 번도 누르지 않고 `state.summaries` 1건·IndexedDB `summaries` 1건 저장(`bookTitle` = 책 제목 · kind builtin · 1쪽 · 문장 4개 · 키워드 8개) · 결과 카드 `✓ 자동 저장됨`(`disabled` · `opacity 1` 초록 배지) + `📋 요약 복사` + `▷ 요약 읽어주기` · 토스트 `요약을 서재에 자동 저장했어요.` · 서재 즉시 `저장한 요약 1개`·책 카드 `📝 저장한 요약 1`·항목 1개. `📋 요약 복사` → 클립보드에 핵심 문장 + `핵심 키워드:`. `Gemini 깊은 요약`(모의 응답 1건) → 클릭 없이 자동 저장 → `저장한 요약 2개`·IndexedDB 2건(builtin+gemini · 본문·키워드·`bookTitle` 저장). 같은 조건 같은 본문 재실행 → 중복 0(그대로 1·2건, `이미 서재에 저장된 요약이에요.`). 같은 Gemini 조건·다른 본문 → 새 레코드 없이 같은 id로 덮어쓰기(본문·키워드 갱신, 여전히 2건). 서재에 책이 있을 때는 `📝 보관된 요약` 섹션 숨김.
  - ② **책 삭제 후 영구 보존**: 확인 문구 정확히 `이 책 PDF를 서재에서 삭제할까요? 저장된 요약은 보관함에 남아요.` · 삭제 후 `books 0 · book_files 0 · marks 0 · covers 0 · OCR 캐시 0`인데 `summaries`는 삭제 전과 같은 id·bookTitle·본문으로 2건 그대로 · 서재 맨 아래 `📝 보관된 요약 2` 카드(내장+Gemini)에 `📕 「책 제목」`·`1쪽 · 2026. 12. 24.`·모드 배지·키워드 칩·본문 그대로·항목마다 `복사`/`삭제` · 집계 `총 0권 · 북마크·메모 0개 · 저장한 요약 2개` · `libraryOrphan`(가져온 기록) 비어 중복 없음 · 가로 넘침 0. 새로고침 후에도 보관된 요약 2개·IndexedDB 2건 그대로. 보관된 요약 `복사` → 클립보드에 본문 · `삭제` → 1개(배지 1, DB 1건) → 다시 삭제 → 0개·섹션 통째로 숨김·`저장한 요약 0개`·새로고침 후에도 숨김 유지.
  - ③ **UI·회귀**: 390 다크/라이트 · 768×1024 · 1280×720 — 결과 카드 버튼 3개가 카드 안, 보관된 요약 카드·항목·버튼 가로 넘침 0(긴 책 제목도 줄바꿈) · 라이트 테마 · Safe Area 54px 시뮬레이션에서 탭 바 top 54·탭 버튼 top≥54·상태바 겹침 0과 보관된 요약 스크롤 넘침 0 · v1.15 지정 범위 펼침 메뉴(옵션 1~1쪽·모드 복귀) 정상 · `pageerror 0`·콘솔 오류 0 · `my-toeic-app` 무변경.
- 스크린샷: `tool-results/pwa_book_v116_archived_summaries_390.png` (390×844 다크 · 책 삭제 후에도 `📝 보관된 요약 2`에 제목·모드·범위·날짜·키워드·본문이 그대로 살아 있는 서재 화면 · 토스트 `책 PDF를 서재에서 삭제했어요. 저장한 요약 2개는 보관함에 남아 있어요.`)
- **배포 확인**: 커밋 `4a1760e` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `18b5406b93df1f9aa6c7cf62033400e42c46b89a282a914e480286b5e141dbaa` · 386,371바이트) · `sw.js`(sha256 `70b5e4cf95c3324838c50c256f881952bbc5abed8ea0205fa5e71a9550c81229`) · `manifest.webmanifest`(sha256 `7f2e4ee7017b42d3d470b320fc32fd43d1d98271aae8360604e778e3bbbd7117`) sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.16` · `meta 1.16` · 푸터 `v1.16` · sw `CACHE_NAME my-book-app-v17` · 8문장 PDF에서 `⚡ 내장 핵심 요약` → 클릭 없이 `summaries` 1건 자동 저장(`bookTitle` v114_8sent · 1쪽 · 문장 3 · 키워드 8) · 카드 버튼 `[▷ 요약 읽어주기, 📋 요약 복사, ✓ 자동 저장됨(disabled · opacity 1)]` · 토스트 `요약을 서재에 자동 저장했어요.` · 같은 조건 재실행 중복 0(`이미 서재에 저장된 요약이에요.`) · 서재 `저장한 요약 1개`·`📝 저장한 요약 1` → 책 삭제 확인 문구 `이 책 PDF를 서재에서 삭제할까요? 저장된 요약은 보관함에 남아요.` → `총 0권 · 북마크·메모 0개 · 저장한 요약 1개`·`📝 보관된 요약 1`에 `📕 「v114_8sent」`·`내장 요약`·`1쪽 · 2026. 12. 24.`·본문 167자·`복사`/`삭제` · 새로고침 후에도 그대로 · 개별 삭제 후 섹션 숨김 · 가로 넘침 0 · `pageerror 0`·콘솔 오류 0.

## v1.17 줄넘김 읽기 자연스럽게 · 다음 쪽 자동 이어 읽기 수정 (2026-12-24)

- **배경**: 우영님 실사용 제보(`#25461`) — “줄넘김때 조금 어색하네. .읽는게 / 그리고 다음페이지를 바로 읽어야 하는데 안되고 있네.”
  - PDF에서 줄이 낱말 중간에서 바뀐 글(`소식부\n터 확인했고`, `결과\n물을`, `시대에\n는`, `습관\n이`, `문\n제를`)을 `splitSentences`·`cleanTextForTts`가 모든 줄바꿈을 공백으로 바꿔 `소식부 터`, `결과 물을`처럼 낭독이 끊기고 어색했습니다.
  - `Google Cloud TTS` 단락 묶음 낭독에서 쪽이 끝나면 **다음 쪽 첫 덩어리를 쪽을 넘긴 뒤에야** 새로 요청하고(대기 1~3초), 그림 렌더까지 마친 뒤에야 낭독을 시작해 "다음 쪽을 바로 이어 읽지 못하는" 느낌을 주었습니다.
- **① 한국어 줄넘김(강제 개행) 자연스럽게 이어 붙이기 (`joinWrappedLines` · `koLineJoinDecision` · `splitSentences` · `cleanTextForTts`)**
  - 줄 경계마다 **붙임(none) / 공백 하나(space) / 줄바꿈 유지(break)** 를 판단하는 공용 도우미를 만들고 `splitSentences`의 문단 묶기와 `cleanTextForTts`의 줄 병합이 같은 규칙을 씁니다.
  - **붙임(공백 없이)**: 앞 줄 끝 음절과 다음 줄 첫머리가 조사·어미를 이루면(`부|터 → 부터` `사`..) 붙이고, 다음 줄이 조사·어미(습니다·입니다·하며·에서·부터·처럼·으로·는·을·를·랑 …)로 시작하거나 숫자 뒤 단위(년·월·일·개·명·원 …)면 붙입니다. → `소식부\n터 확인했고` → `소식부터 확인했고`, `시대에\n는` → `시대에는`, `습관\n이` → `습관이`, `문\n제를` → `문제를`.
  - **공백 하나**: 앞 줄이 낱말을 끝낸 형태(합니다·습니다·하는·되는·있는·새로운·위한·은·는·이·가·을·를·의·에·로·도·만·운·한·할·된·될·인·던·등·들 …)로 끝나거나, 앞 낱말이 의존 명사(`수`·`것`·`때` …)이거나, 다음 줄이 문단 끝의 짧은 줄이면 공백 하나를 넣습니다. → `할 수\n있습니다` → `할 수 있습니다`, `습관이\n무엇보다` → `습관이 무엇보다`, `문제를\n어떻게` → `문제를 어떻게`.
  - **낱말 중간 개행**: 앞 줄이 줄을 가득 채운 본문 줄(가장 긴 줄의 80% 이상, 최소 10자)이면 낱말 중간에서 끊긴 것으로 보고 붙입니다. → `결과\n물을` → `결과물을`, `들\n려왔다` → `들려왔다`.
  - **하이픈·대시**: 하이픈(`-` `‐` `‑`) 줄바꿈은 하이픈을 지우고 붙이고(`algo-\nrithm` → `algorithm`, `예-\n제입니다` → `예제입니다`), 줄 끝 대시(`–` `—`)는 지우고 쉼(공백)으로.
  - **유지**: 문장 끝 부호(`. ! ? 。 ！ ？ … : ;`)·제목(`제1장`, `1.`, `■ ▶ • -` 등)·빈 줄(`\n\n`) 문단 경계는 그대로 두고, 제목은 본문과 분리된 문장으로 남깁니다(`splitSentences` 제목 판정 `koIsHeadingLine`). 불릿 항목은 각각 별개 문장으로 유지됩니다.
  - `buildGcpChunks`는 문장마다 `cleanTextForTts`를 일관되게 적용해 줄바꿈이 남은 문장도 낱말 중간에서 끊기지 않으며, 문단 묶음 글에 이중 공백·불필요한 중간 끊김이 없습니다.
- **② 다음 쪽 자동 이어 읽기 (`advanceToNextPageAndRead` · `onPageSpeechDone` · `renderPage`)**
  - `finishSequence`가 `onDone`을 꺼내 비워 `ended`·`error`가 겹쳐도 완료 처리는 한 번만, `advanceToNextPageAndRead`는 `autoAdvanceBusy` 가드로 **다음 쪽 넘김을 딱 한 번만** 실행합니다(통계 `autoAdvances`·`autoAdvanceErrors`).
  - 자동 넘김으로 들어온 쪽은 **글자가 준비돼 있으면 캔버스 그림을 그리기 전에 `beginPageSequence(0)`으로 낭독을 먼저 시작**합니다(그림 렌더를 기다리지 않음). 쪽을 그리는 동안 ■ 중지를 누르면(`tts.token` 변화) 자동 낭독을 시작하지 않습니다.
  - 다음 쪽이 스캔 쪽이면 기존대로 OCR이 끝나는 대로 자동으로 읽습니다.
- **③ 다음 쪽 첫 덩어리 백그라운드 프리페치 (`prefetchNextPageFirstChunk`)**
  - 현재 쪽의 **마지막 덩어리를 읽는 동안** 다음 쪽 텍스트(캐시·PDF)로 첫 덩어리를 만들어 `text:synthesize`를 미리 받아 `tts.nextPagePrefetch`에 둡니다(IndexedDB `tts_cache`에도 저장 · 사용량·상한 반영).
  - 조건: **자동 넘김 ON · Google Cloud 엔진 · 상한 미도달 · 429 쿨다운 아님 · 기기 음성 폴백 아님 · 다음 쪽에 읽을 글자가 있음(스캔 쪽 OCR 전이면 안 함)**. 하나라도 어긋나면 미리 받지 않습니다.
  - 쪽을 넘기면 `playGcpChunk(chunkIdx 0)`이 프리페치 버퍼를 그대로 재생(추가 API 호출 0회 · `gcpNextPrefetchHits`), 아직 받는 중이면 최대 6초 기다려 같은 조각을 두 번 요청하지 않습니다. 쪽 넘김의 `stopSpeech`에서도 프리페치는 지워지지 않고(다른 책으로 바뀔 때만 버림) 한 번 쓰면 소비됩니다.
- **④ iOS Safari 오디오 연속 재생 (`playAudioBufferForTts` · `unlockTtsAudioForIos`)**
  - 화면의 단일 `#ttsAudio` 엘리먼트를 끝까지 재사용합니다(없으면 만들어 붙이고, `new Audio()`로 새로 만들지 않음).
  - `▷ 이 쪽 읽기`·`요약 읽어주기`를 누르는 **사용자 탭 안에서** 아주 짧은 무음 WAV로 한 번 재생해 오디오 재생 권한을 열어 둡니다 → 이후 비동기(네트워크 응답·쪽 넘김) 뒤의 `audio.play()`가 차단되지 않고 이어집니다.
- **⑤ 버전·캐시**: `APP_VERSION = "1.17"`, `meta app-version = "1.17"`, 푸터 `v1.17`, `sw.js` `CACHE_NAME = "my-book-app-v18"`. DB 스키마 변경 없음(DB v4 그대로). **`my-toeic-app` 무변경.** 진단 API 확장: `getTts()`에 `gcpNextPrefetchReady`·`gcpNextPrefetchPage`·`gcpNextPrefetchPending`·`autoAdvanceBusy`, `getTtsStats()`에 `gcpNextPrefetchCalls`·`gcpNextPrefetchHits`·`autoAdvances`·`autoAdvanceErrors`.
- **Playwright 헤드리스 검증**: (`verify_v117.py` **86/86 통과** · `verify_v117_regress.py` **116/116 통과** — v1.16 회귀 116항목을 v1.17 표기로 실행: Safe Area 54px · 상단 3줄 139~145px · 390/768/1280 가로 넘침 0 · 표지 64×90 · 도구 한 줄 48px · 연속 큐 · Chirp 3: HD · gemini-3.5-flash-lite · 14px 토스트 · 구형 iPadOS sticky-fallback · `verify_v117_v116regress.py` **102/102 통과**(v1.16 요약 자동 저장·보관된 요약) · `verify_v117_v114regress.py` **90/90 통과**(v1.14 GCP 단락 묶음·프리페치·설정 숨김·미리듣기)):
  - ① **줄넘김 병합**: `소식부\n터` → `소식부터`, `결과\n물을` → `결과물을`, `할 수\n있습니다` → `할 수 있습니다`, `시대에\n는` → `시대에는`, `습관\n이` → `습관이`, `방법이\n무엇보다` → `방법이 무엇보다`, `algo-\nrithm` → `algorithm`, `총 12\n명` → `총 12명`, `그는 말했다 –\n그래서` → `그는 말했다 그래서` · 빈 줄 문단 2문장 유지 · 제목 `제1장 새로운 시작`이 본문과 분리된 문장 · 불릿 두 줄 각각 별개 문장 유지 · `buildGcpChunks` 문단 묶음 글에 `소식부 터`·`결과 물을`·`algo- rithm` 같은 낱말 중간 공백 0·이중 공백 0·모든 덩어리 ≤1,400바이트 · v1.1 전처리 c1~c9 회귀 0.
  - ② **다음 쪽 자동 이어 읽기**: 2쪽 PDF(1쪽에 실제 `소식부/터` 줄넘김 포함) — 1쪽 글이 `소식부터 확인했고`로 병합된 문장 2개 · `▷ 이 쪽 읽기` → 1쪽 덩어리 재생 중 2쪽 첫 덩어리 프리페치 완료(`gcpNextPrefetchReady`, page 1 유지, API 요청 2건) · 1쪽 마지막 덩어리 `ended` → **36ms 뒤 2쪽 `playing`**(`2 / 2쪽` 이동 · 단일 `#ttsAudio` 재사용 · 오디오 엘리먼트 1개) · 2쪽 시작 시 추가 API 호출 0회(`gcpNextPrefetchHits 1`) · `autoAdvances 1` · `gcpChunkPlays 2` · `fallbacks 0` · 마지막 쪽에서 더 넘어가지 않고 `마지막 쪽까지 읽었어요.` · `playing` 2회·`ended` 2회 · pageerror 0·콘솔 오류 0.
  - ③ **프리페치 가드**: 자동 넘김 OFF → 1쪽 재생 중 프리페치 0(`gcpNextPrefetchCalls` 그대로)·1쪽 끝에 넘어가지 않고 정지 · 월 상한 초과(1쪽은 되고 2쪽은 초과하도록 사용량 설정) → 프리페치 0·요청 1건 유지 → 2쪽 상한 차단(`gcpBlockedByCap`)·`월 안전 상한` 토스트·기기 음성 폴백 · 모의 429 → 쿨다운 시작·`engineActual device`·프리페치 0·요청 1건 유지.
  - ②' **스캔 쪽 OCR 자동 이어 읽기**: 스캔 6쪽 PDF(글자 0) → 1쪽 자동 OCR 완료 뒤 바로 낭독(`source ocr` · 문장 6개) → 1쪽 끝나면 2쪽으로 자동 이동해 OCR 완료 뒤 자동 낭독 재개(`autoAdvances 1`).
  - ④ **회귀**: 390/768/1280 가로 넘침 0 · Safe Area 54px 시뮬레이션 겹침 0 · v1.15 지정 범위 펼침 메뉴(옵션 1~2쪽) · v1.16 `내장 핵심 요약` 자동 저장(`summaries 1건` · `✓ 자동 저장됨`) · `pageerror 0`·콘솔 오류 0.
- **배포 확인**: 커밋 `7fa8577` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `9d6c027e7d651385526c17f33e0a7c757a0620dc69888f4f20284f2075eebea1` · 407,149바이트) · `sw.js`(sha256 `6c6e1fbea6eada8250a8d6e64bd77a1cd291386651c1356aa62bbdf1eb4dd2b4`) · `manifest.webmanifest`(sha256 `7f2e4ee7017b42d3d470b320fc32fd43d1d98271aae8360604e778e3bbbd7117`) sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.17` · `meta 1.17` · 푸터 `v1.17` · sw `CACHE_NAME my-book-app-v18` · `#ttsAudio` 1개 · 실서버 `cleanTextForTts`
  `소식부\n터 → 소식부터` · `결과\n물을 → 결과물을` · `할 수\n있습니다 → 할 수 있습니다` · `algo-\nrithm → algorithm` · 2쪽 PDF 1쪽 문장 `소식부터 확인했고` · 1쪽 재생 중 2쪽 첫 덩어리 프리페치 완료(요청 2건) · 자동으로 `2 / 2쪽` 이동 + 2쪽 재생(`engineActual gcp` · `autoAdvances 1` · `gcpNextPrefetchHits 1` · 1쪽 ended→2쪽 playing **35ms**) · 마지막 쪽 `마지막 쪽까지 읽었어요.` · 가로 넘침 0 · `pageerror 0`·콘솔 오류 0.

## v1.18 대문자 영단어 발음 · 고립 마침표("점") 제거 (2026-12-24)

- **배경**: 우영님 실사용 제보 2건
  - `#25590` (`IMG_5653`) — “스토리를 에티오알와이로 읽어. 이건 아닌것 같아”: `STORY`처럼 **전부 대문자로 적힌 일반 영단어**를 TTS가 약어·이니셜로 착각해 `S-T-O-R-Y`처럼 철자 하나씩 읽었습니다.
  - `#25534` / `#25544` — “글을 읽는데 .(마침표)를 읽어… 점이라고 읽어”: OCR 잡음으로 섞인 **고립 마침표**(`" . "`, `" .. "`, 단독 줄 `"."`)를 TTS가 `"점"`이라고 읽었습니다.
- **원칙**: 화면에 보이는 텍스트(원문 · `지금 읽는 줄` · 문장 목록 · `요약`)는 **절대 건드리지 않고**, TTS로 보낼 때(`cleanTextForTts`)만 바꿉니다. 특정 책 하드코딩이 아닌 **범용 규칙**입니다.
- **① ALL CAPS 일반 영단어 소문자화 (`normalizeAllCapsEnglishForTts`)**
  - 영문 알파벳 낱말 토큰(`[A-Za-z]+` — 앞뒤가 영문 알파벳이 아닌 경계와 같은 뜻, 한글 조사가 붙어도 낱말만 매칭)이 **3글자 이상 · 전체 대문자**일 때 판단합니다.
  - **진짜 약어 화이트리스트(`TTS_ACRONYM_KEEP`)는 대문자 유지**: `AI` `API` `URL` `URI` `UI` `UX` `PC` `OS` `DB` `ID` `IT` `HR` `PR` `QA` `QR` `OK` `IO` `IP` `TV` `VR` `AR` `XR` `ML` `DL` `NLP` `LLM` `GPT` `RAG` `MCP` `CLI` `GUI` `SDK` `IDE` `PDF` `OCR` `TTS` `STT` `CSV` `SVG` `PNG` `JPG` `JPEG` `GIF` `MP3` `WAV` `HTML` `CSS` `JSON` `XML` `SQL` `HTTP` `HTTPS` `REST` `CORS` `JWT` `AWS` `GCP` `FAQ` `CEO` `CTO` `CFO` `COO` `PM` `PD` `SNS` `ROI` `KPI` `B2B` `B2C` `SAAS` `SEO` `RAM` `ROM` `CPU` `GPU` `NPU` `SSD` `USB` `LAN` `WAN` `VPN` `DNS` `SSL` `TLS` `USA` `UK` `EU` `UN` `WHO` `IMF` `GDP` `VAT` `ESG` `ROE` `PER` `PBR` `ETF` `IPO` `KTX` `SRT` `CCTV` `LED` `LCD` `OLED` `NFC` `GPS` `BLE` `IOT` `TOEIC` `TOEFL` `ADSP` `SQLD` `KST` `UTC` `AM` `VIP` `DIY` `MVP` `POC` `NDA` `MOU` `RND` `FYI` `TBD` `ETA` `SLA` `IBM` `AMD` `ARM` `NVIDIA` `ATM` `BGM` `SMS` `MMS`.
  - **모음(`A` `E` `I` `O` `U` `Y`)이 하나도 없는 약어**는 화이트리스트에 없어도 무조건 대문자 유지(`PDF` · `SNS` · `GPT` · `LLM` · `KTX` · `SQL` · `HTML` …).
  - 그 밖의 3글자 이상 ALL CAPS 영단어는 **소문자로**: `STORY는 → story는` · `WHY는 → why는` · `NATIVE는 → native는` · `CYCLE은 → cycle은` · `SYNC → sync` · `PROMPT → prompt` · `AGENT → agent` · `WORKFLOW → workflow` · `The STORY of the WORLD → The story of the world`.
  - 1~2글자(`AI` `IT` `OK` `AM` `PM`), 낱말 전체가 대문자가 아닌 말(`Story` `SaaS` `STORYs`), 점으로 시작하는 이름(`.NET`)은 그대로 둡니다.
  - 구형 iPadOS Safari 호환을 위해 lookbehind 없이 토큰 단위로 처리합니다.
- **② 고립 마침표("점" 오독) 제거 (`stripIsolatedPeriodNoiseForTts`)**
  - **점뿐인 줄** `"."` · `".."` · `"..."` · `". ."` 은 줄 정리 단계에서 버립니다(장식 기호 줄 규칙에 포함).
  - **줄 머리의 점**: `". 다음 문장입니다." → "다음 문장입니다."`, `".. 그래서" → "그래서"`, `"제1장 .\n본문" → "제1장\n본문"` (`.NET`처럼 점 뒤에 바로 글자가 오면 그대로).
  - **공백·줄 경계로 고립된 1~2개 점**: `"안녕하세요 . 반갑습니다." → "안녕하세요 반갑습니다."`, `"안녕하세요 .. 반갑습니다." → "안녕하세요 반갑습니다."`, `"첫 줄\n.\n둘째 줄" → "첫 줄 둘째 줄"`.
  - **건드리지 않음**: 숫자 소수점(`3.14`, `1.25배`), 영문 약어(`U.S.`, `e.g.`), 문장 끝 마침표(`합니다.`), 말줄임표(`...`).
  - TTS 호출부에서 `cleanTextForTts(s) || 원문` 폴백을 없애, 정리가 끝나 빈 문장(단독 `"."` · `".."` · 쪽번호 같은 잡음)은 **원문으로 되돌리지 않고 건너뜁니다**(`speakSentenceDevice` · `speakSentenceGemini` · `speakSentenceGcp` · `buildTtsChunks` · `buildGcpChunks`). `splitSentences`의 화면 문장 목록은 그대로입니다.
  - TTS 캐시 키는 `cleanTextForTts` 적용 후 텍스트 해시라, `story는`·정리된 문장으로 바뀌면 자동으로 새 음성을 받습니다(기존 캐시는 무해).
- **③ 버전·캐시**: `APP_VERSION = "1.18"`, `meta app-version = "1.18"`, 푸터 `v1.18`, `sw.js` `CACHE_NAME = "my-book-app-v19"`. DB 스키마 변경 없음(DB v4 그대로). **`my-toeic-app` 무변경.** 진단 API 추가: `normalizeAllCapsEnglishForTts` · `stripIsolatedPeriodNoiseForTts` · `ttsAcronymKeep()`.
- **Playwright 헤드리스 검증**: (`verify_v118.py` **75/75 통과** · v1.17 기능 회귀 `verify_v118_v117regress.py` **86/86** · v1.16 기본 회귀 `verify_v118_regress.py` **116/116** · v1.16 요약 회귀 `verify_v118_v116regress.py` **102/102** · v1.14 GCP 회귀 `verify_v118_v114regress.py` **90/90**):
  - ① **ALL CAPS 영단어**: `STORY는 AI에게 우리의 기억을 줍니다.` → `story는 AI에게 우리의 기억을 줍니다.` · `WHY는 AI가 달려갈 방향을 정합니다.` → `why는 AI가 달려갈 방향을 정합니다.` · `NATIVE는 사람과 AI가 함께 일할 구조를 만듭니다.` → `native는 …` · `CYCLE은 그 구조가 반복할수록 스스로 진화하게 합니다.` → `cycle은 …` · `SYNC와 PROMPT와 AGENT와 WORKFLOW` → `sync와 prompt와 agent와 workflow` · `START STOP OPEN CLOSE NOTE TIP` → 전부 소문자 · `PDF와 OCR과 API와 LLM과 SQL은 대문자 유지` · `ADSP` · `TOEIC` · `KTX` · `SNS` · `HTML` 대문자 유지 · 화이트리스트 120여 개 모두 유지 · 모음 없는 약어 17개 유지 · `Story` · `SaaS` · `STORYs` · `.NET` · `AI` · `IT` · `OK` 그대로 · 화면 `splitSentences` 목록은 `STORY는…` 원문 그대로(화면 불변).
  - ② **고립 마침표**: `안녕하세요 . 반갑습니다.` → `안녕하세요 반갑습니다.` · `. 다음 문장입니다.` → `다음 문장입니다.` · `.. 그래서 우리는 결정했다.` → `그래서 우리는 결정했다.` · `첫 줄\n.\n둘째 줄` → `첫 줄 둘째 줄` · 단독 `.` · `..` · `...` → 빈 문자열(건너뜀) · `안녕하세요 .. 반갑습니다.` → `안녕하세요 반갑습니다.` · `이 . 문장에는 . 여러 점이 있다.` → `이 문장에는 여러 점이 있다.` · `제1장 .\n본문은 이어집니다.` → `제1장\n본문은 이어집니다.` · `STORY.\n. \nWHY!` → `story.\nwhy!` · **유지**: `버전 3.14와 1.25배` · `U.S. 군대와 e.g. 예시입니다.` · `합니다. 다음 문장입니다.` 그대로.
  - ③ **TTS 파이프라인(E2E · 2쪽 합성 PDF + Google Cloud TTS 모의)**: 1쪽 화면 문장 목록은 `STORY는 AI에게 …`, `WHY는 …`, `안녕하세요 .` 원문 그대로 · 실제 `text:synthesize` 요청 1쪽 본문 `story는 AI에게 우리의 기억을 줍니다. why는 AI가 달려갈 방향을 정합니다. 안녕하세요 반갑습니다.` (`STORY`·`WHY`·` . `·단독 `.` 0 · 문장 끝 마침표 3개) · 2쪽 본문 `native는 사람과 AI가 함께 일할 구조를 만듭니다. cycle은 그 구조가 반복할수록 스스로 진화하게 합니다.` (점뿐인 줄 `.` 문장은 보내지 않음 · 마침표 2개) · `buildGcpChunks`·`buildTtsChunks`에서 `.` 잡음 문장 제외 · 1쪽 끝 → 자동으로 2/2쪽 이동 + 재생(요청 2건 · `gcpNextPrefetchHits 1` · `autoAdvances 1` · `gcpChunkPlays 2` · `fallbacks 0`) · `마지막 쪽까지 읽었어요.` · 단일 `#ttsAudio` 재사용 · `pageerror 0`·콘솔 오류 0.
  - ④ **회귀**: v1.17 줄넘김 병합(`소식부\n터 → 소식부터` · `결과\n물을 → 결과물을` · `할 수\n있습니다 → 할 수 있습니다`)과 다음 쪽 자동 이어 읽기 86/86 · Safe Area 54px·상단 3줄·구형 iPadOS sticky-fallback·390/768/1280 가로 넘침 0 116/116 · v1.16 요약 자동 저장 102/102 · v1.14 GCP 단락 묶음·프리페치 90/90 · 390/768/1280 가로 넘침 0 · `pageerror 0`.
- **배포 확인**: 커밋 `cbc3d28` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `73f0776f908adb02a22b19fd245ac726af903a871157de0a78d6c9a130e56019` · 412,154바이트) · `sw.js`(sha256 `abecdf4734edc6f4ed48d3b78ebba421bda50d7f7cf367ffbbff70644f0f81b0`) · `manifest.webmanifest`(sha256 `7f2e4ee7017b42d3d470b320fc32fd43d1d98271aae8360604e778e3bbbd7117`) sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.18` · `meta 1.18` · 푸터 `v1.18` · sw `CACHE_NAME my-book-app-v19` · `#ttsAudio` 1개 · 실서버 `cleanTextForTts` `STORY는 → story는` · `WHY는 → why는` · `NATIVE는 → native는` · `CYCLE은 → cycle은` · `SYNC와 PROMPT와 AGENT와 WORKFLOW → sync와 prompt와 agent와 workflow` · `PDF와 OCR과 API와 LLM과 SQL` 유지 · `안녕하세요 . 반갑습니다. → 안녕하세요 반갑습니다.` · `. 다음 문장입니다. → 다음 문장입니다.` · `첫 줄\n.\n둘째 줄 → 첫 줄 둘째 줄` · `버전 3.14와 1.25배` 유지 · `U.S.`·`합니다.` 유지 · v1.17 회귀 `소식부\n터 → 소식부터` · 2쪽 PDF 1쪽 화면 문장 `STORY는 AI에게 우리의 기억을 줍니다. .` 원문 유지 · GCP 모의 요청 1쪽 `story는 AI에게 우리의 기억을 줍니다. why는 AI가 달려갈 방향을 정합니다. 안녕하세요 반갑습니다.` · 2쪽 `native는 사람과 AI가 함께 일할 구조를 만듭니다. cycle은 그 구조가 반복할수록 스스로 진화하게 합니다.` · 자동으로 `2 / 2쪽` 이동(1쪽 ended→2쪽 playing **36ms** · `autoAdvances 1` · `gcpNextPrefetchHits 1` · `gcpChunkPlays 2` · `fallbacks 0`) · 마지막 쪽 `마지막 쪽까지 읽었어요.` · `pageerror 0`·콘솔 오류 0.

## v1.19 마침표 뒤 공백 누락("점" 오독) 영구 수정 (2026-12-24)

- **배경**: 우영님 14쪽 실사용 제보 (`#25643` "한페이지 안에서 '점. 점'.. '점' 이라고 읽어")
  - 14쪽 `에이전트워크플로우_261203_220128_OCR_v2.pdf` 실제 `get_text()` 원문에 마침표 바로 뒤에 공백 없이 글자가 붙은 곳이 정확히 3곳이었습니다: `…방법이 아닙니다.AI를 한 번 쓰…`(`아닙니다.AI를`) · `…바꾸는 공식입니다.이 네 가지 코드가…`(`공식입니다.이`) · `…성장하는 동료가 됩니다.AI가 일을…`(`됩니다.AI가`).
  - 마침표(`.`) 바로 뒤에 공백 없이 한글·영문이 붙으면 Google Cloud TTS(`Chirp 3: HD` / `Neural2`)가 문장 끝 마침표가 아니라 도메인·파일명의 점처럼 오인해 `.`을 **`"점"`이라고 소리 내어 읽었습니다** — 정확히 3회, 우영님이 들은 "점. 점.. 점".
- **원칙**: 화면에 보이는 원문 · `지금 읽는 줄` · 문장 목록 · 요약은 **그대로 두고**, TTS로 보낼 때(`cleanTextForTts`)만 바꿉니다. 특정 책 하드코딩이 아닌 **범용 규칙**입니다.
- **① 마침표 뒤 공백 보강 (`insertSpaceAfterTightPeriodForTts`)**
  - **한글 + `.` + 한글/영문** → 한 칸: `아닙니다.AI를 → 아닙니다. AI를` · `식입니다.이 → 식입니다. 이` · `됩니다.AI가 → 됩니다. AI가` · `줍니다.WHY는 → 줍니다. WHY는`.
  - **영문 2글자 이상 + `.` + 한글** → 한 칸: `OK.그럼 → OK. 그럼` · `good.다음 → good. 다음`. 도메인·파일명의 점(`google.com이다` · `github.io에서` · `READFIRST.md라고`)과 이메일·경로는 앞 글자가 `.` · `/` · `@` · `-` · `_`이라 건드리지 않습니다.
  - **순서**: `normalizeAllCapsEnglishForTts`보다 **먼저** 실행해 `줍니다.WHY는 → 줍니다. WHY는 → 줍니다. why는`처럼 공백 보강 뒤 ALL CAPS 소문자화 경계까지 맞춥니다.
  - **건드리지 않음**: 소수점·버전(`3.14` · `1.25` · `1.19` · `v1.18` · `1.25배` · `1.0장`), 약어(`U.S.` · `e.g.` · `i.e.` · `Ph.D.` · `Mr.` · `Dr.`), 도메인·파일명(`google.com` · `github.io` · `example.co.kr` · `index.html` · `app.js` · `sw.js`), URL, 말줄임표(`...`). 구형 iPadOS Safari 호환을 위해 lookbehind를 쓰지 않습니다.
  - TTS 캐시 키는 `cleanTextForTts` 적용 후 텍스트 해시라 `아닙니다. AI를`의 새 MP3를 자동으로 받습니다(기존 캐시는 무해).
- **② 버전·캐시**: `APP_VERSION = "1.19"`, `meta app-version = "1.19"`, 푸터 `v1.19`, `sw.js` `CACHE_NAME = "my-book-app-v20"`. DB 스키마 변경 없음(DB v4 그대로). **`my-toeic-app` 무변경.** 진단 API 추가: `insertSpaceAfterTightPeriodForTts`.
- **Playwright 헤드리스 검증**: `verify_v119.py` **126/126 통과** · v1.18 기능 회귀 `verify_v119_v118regress.py` **75/75** · v1.17 회귀 `verify_v119_v117regress.py` **86/86** · v1.16 기본 회귀 `verify_v119_regress.py` **116/116** · v1.16 요약 회귀 `verify_v119_v116regress.py` **102/102** · v1.14 GCP 회귀 `verify_v119_v114regress.py` **90/90**:
  - ① **14쪽 실제 원문**: `아닙니다.AI를 → 아닙니다. AI를` · `식입니다.이 → 식입니다. 이` · `됩니다.AI가 → 됩니다. AI가` · `줍니다.WHY는 → 줍니다. why는` · `STORY는 AI에게 → story는 AI에게` · `SYNC CODE → sync code`. 14쪽 실제 `get_text()` 원문 전체를 `splitSentences → buildGcpChunks/buildTtsChunks`에 통과시켜 `아닙니다. AI를` · `공식입니다. 이 네 가지` · `됩니다. AI가`가 들어가고 **공백 없는 한글 마침표 0건** · 15쪽 실제 원문도 `파도입니다. 그 파도` · `이야기하지 않습니다. 우리`로 보강되고 공백 없는 마침표 0건 · 화면 문장 목록(`splitSentences`)은 원문 그대로(`아닙니다.AI를`, `됩니다.AI가` 유지 · `공식입니다.`/`이 네 가지`는 문장만 나뉠 뿐 공백을 보태지 않음).
  - ② **보존**: `3.14` · `1.25` · `1.19` · `v1.18` · `1.19그리고` · `1.25배` · `1.0장` · `3.14배와 1.25배` · `U.S.` · `e.g.` · `i.e.` · `Ph.D.` · `Mr.` · `Dr.` · `google.com` · `github.io` · `example.co.kr` · `index.html` · `app.js` · `sw.js` · URL · `...` 전부 변경 0(insert 규칙) · `google.com이다` · `github.io에서` · `READFIRST.md라고` · `제1.2절` · 말줄임표 문장 그대로 · 영문+`.`+한글 `OK.그럼 → OK. 그럼` · `good.다음 → good. 다음`.
  - ③ **TTS 파이프라인(E2E · 2쪽 합성 PDF + Google Cloud TTS 모의)**: 1쪽 화면 문장 목록은 원문 그대로 · 실제 `text:synthesize` 요청 1쪽 본문 `…싱크 코드(sync code)라고 부릅니다. story는 AI에게 우리의 기억을 줍니다. 싱크 코드는 단순히 AI를 더 잘사용하는 방법이 아닙니다. AI를 한 번 쓰고 버리는 도구입니다. 바꾸는 공식입니다. 이 네 가지 코드가 연결되면 AI는 새롭게 됩니다. 함께 성장하는 동료가 됩니다. AI가 일을 시작하게 만드는 것입니다.` · 2쪽 본문 `줍니다. why는 AI가 달려갈 방향을 정합니다. OK. 그럼 버전 3.14와 1.25배는 그대로입니다.` · TTS 캐시 키가 `아닙니다. AI를`(정리된 글) 기준으로 바뀜(`…8mqgsi` ≠ v1.18의 `아닙니다.AI를` 키 `…1mdnc2q`) · 1쪽 끝 → 자동으로 `2 / 2쪽` 이동 + 재생(요청 2건 · `gcpNextPrefetchHits 1` · `autoAdvances 1` · `gcpChunkPlays 2` · `fallbacks 0`) · `마지막 쪽까지 읽었어요.` · 단일 `#ttsAudio` 재사용 · `pageerror 0`·콘솔 오류 0.
  - ④ **회귀**: v1.18 ALL CAPS 8건 + 고립 마침표 11건 단위 회귀 0 · v1.18 기능(E2E 2쪽 PDF) · v1.17 줄넘김(`소식부\n터 → 소식부터`)·다음 쪽 자동 이어 읽기 · v1.16 요약 자동 저장(`summaries 1건` · `✓ 자동 저장됨`) · 390/768/1280 가로 넘침 0 · `pageerror 0`.
- **배포 확인**: 커밋 `6260eef` → `git push` 후 실서버 `https://sajo2210-star.github.io/my-book-app/` 의 `index.html`(sha256 `83b84e854d03277ceaf1a445fd91ed23f8dc958469648e854dde01b9e77ba2cc` · 415,172바이트) · `sw.js`(sha256 `78b0579f4aea9a508436b408e21ae588948b3c211111a562d8d995713bebf173`) · `manifest.webmanifest`(sha256 `7f2e4ee7017b42d3d470b320fc32fd43d1d98271aae8360604e778e3bbbd7117`) sha256 로컬과 일치. 실서버 Playwright 스모크: `version 1.19` · `meta 1.19` · 푸터 `v1.19` · sw `CACHE_NAME my-book-app-v20` · `#ttsAudio` 1개 · 실서버 `cleanTextForTts` `아닙니다.AI를 → 아닙니다. AI를` · `공식입니다.이 → 공식입니다. 이` · `됩니다.AI가 → 됩니다. AI가` · `줍니다.WHY는 → 줍니다. why는` · `STORY는 → story는` · `SYNC CODE → sync code` · `OK.그럼 → OK. 그럼` · `good.다음 → good. 다음` · 보존 `3.14` · `1.25배` · `v1.18` · `U.S.` · `e.g.` · `github.io` · `index.html` · `google.com이다` · `...` · v1.18 회귀 `SYNC와 PROMPT와 AGENT와 WORKFLOW → sync와 prompt와 agent와 workflow` · `안녕하세요 . 반갑습니다. → 안녕하세요 반갑습니다.` · `. 다음 문장입니다. → 다음 문장입니다.` · 2쪽 PDF 1쪽 화면 문장 `…아닙니다.AI를 한 번 쓰고…` 원문 유지 · GCP 모의 요청 1쪽 `…싱크 코드(sync code)라고 부릅니다. story는 AI에게 … 아닙니다. AI를 한 번 쓰고 버리는 도구입니다. 바꾸는 공식입니다. 이 네 가지 코드가 연결되면 … 함께 성장하는 동료가 됩니다. AI가 일을 시작하게 만드는 것입니다.` · 2쪽 `줍니다. why는 AI가 달려갈 방향을 정합니다. OK. 그럼 버전 3.14와 1.25배는 그대로입니다.` · 자동으로 `2 / 2쪽` 이동(1쪽 ended→2쪽 playing **36ms** · `autoAdvances 1` · `gcpNextPrefetchHits 1` · `gcpChunkPlays 2` · `fallbacks 0`) · 마지막 쪽 `마지막 쪽까지 읽었어요.` · `pageerror 0`·콘솔 오류 0.
