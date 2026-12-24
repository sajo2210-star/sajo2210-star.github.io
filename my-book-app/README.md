# 내 책 읽기 · 요약 (my-book-app) v1.3

한국어·영어 **어떤 스캔본/전자책 PDF든 내 기기에만 올려서** 쪽을 넘기며 보고 · 읽어주고 · 요약하는 **범용 책 읽기 PWA(Progressive Web App)** 입니다.
공개 저장소에는 앱 코드(HTML·CSS·JS·아이콘)만 들어 있고, **책 PDF·추출 텍스트·OCR 결과·북마크·메모·요약·Gemini API 키는 모두 사용자의 기기 브라우저 저장소(IndexedDB / localStorage)에만** 저장됩니다. 어디로도 전송되지 않습니다.

- 배포 주소: `https://sajo2210-star.github.io/my-book-app/`
- 로그인·회원가입·광고·분석 도구 없음
- 서버 없이 브라우저 혼자서 동작 (HTTPS에서 홈 화면 앱으로 설치 가능)
- **저작권 0% BYO 구조**: 교재·정답지·해설지처럼 각자 정당하게 가진 PDF를 각자 기기에 올려 쓰는 방식 (my-toeic-app과 같음)
- **손가락으로 앱 크기가 바뀌지 않게 고정**: `viewport`를 `maximum-scale=1, user-scalable=no, viewport-fit=cover`로 두고, `html, body`에 `touch-action: pan-y; overscroll-behavior-x: none;`을 적용하며 `gesturestart` 이벤트를 취소합니다(세로 스크롤만 허용). `html/body`에는 `overflow-x: hidden`을 두지 않아(구형 iPadOS Safari에서 상단 고정 탭·띠가 스크롤과 함께 사라지던 원인 제거) 가로 넘침은 안쪽 카드에서만 막습니다. 입력 요소는 16px 이상이라 iOS Safari 입력칸 자동 확대가 없습니다.

## 4개 탭 (초슬림 상단 탭)

### 1. 책 읽기 (기본 탭)
- **상단 고정 띠 맨 위 (my-toeic-app v1.45 스타일)**: `[ 책 선택 ▾ ]` (선명한 블루 솔리드 `#2563EB` + 흰 글씨) `|` (2×22px 구분선) `◀ [ 쪽 입력 ] ▶` (둥근 캡슐 그룹) 네 칸 한 줄. 책을 바꾸면 그 책의 **마지막 읽던 쪽**에서 이어 열립니다.
- **쪽 자동 이동**: 쪽 번호를 입력한 뒤 **Enter**를 누르거나 바깥을 터치해 **blur**만 돼도 바로 그 쪽으로 이동합니다 (`inputmode="numeric"`, `enterkeyhint="go"`, `이동` 버튼 없음). 빈 값·숫자가 아닌 값·쪽 범위 밖 값은 현재 쪽으로 되돌아갑니다(범위 밖은 1~전체 쪽으로 보정). `◀`/`▶`로 한 쪽씩 이동.
- **슬림 컨트롤 바** (같은 고정 띠 안 카드):
  - `▷ 이 쪽 읽기` ↔ `■ 중지` · `자동 넘김` 토글 · `속도 0.8x~2.0x` (0.8 / 1.0 / 1.2 / 1.5 / 1.8 / 2.0) · 줌 `－ 100% ＋ 맞춤` · `✨ 요약하기` 빠른 버튼(요약 탭으로 이동)
- **추출 텍스트 & 지금 읽는 줄 카드 (접이식)**: PDF 텍스트 레이어에서 뽑은 문장 목록(문장 번호·한국어/영어 자동 분리, 제목 줄은 따로)과 재생 중 현재 문장 하이라이트(`지금 읽는 줄`)를 보여 줍니다. 목록 안에서 현재 문장으로 자동 스크롤되며, 문장을 누르면 그 문장부터 읽습니다. `☆ 북마크`로 지금 쪽을 북마크(★)합니다.
- **읽어주기 (TTS)** — v1.1에서 한국어 음성 품질을 크게 다듬었습니다(아래 “v1.1 한국어 음성 개선” 참고). 문장 언어를 자동 감지(한국어/English)하거나 설정에서 고른 목소리·언어로 문장 단위 순차 재생. `자동 넘김`이 ON이면 쪽을 다 읽은 뒤 다음 쪽으로 넘어가 이어 읽습니다. 목소리가 하나도 없는 환경(헤드리스 등)에서는 소리 없이 문장 진행·하이라이트만 진행합니다. 책 읽기 탭 스테이지 머리에 현재 엔진 배지(`기기 음성` / `Gemini AI`)가 보입니다.
- **PDF.js 페이지 렌더링**: pdf.js 3.11.174를 앱 안 `vendor/pdfjs/3.11.174/`(같은 출처, 서비스 워커 앱 셸 캐시)에서 먼저 불러오고 실패할 때만 cdnjs로 폴백(v1.2). 쪽을 화면 폭에 맞춰 캔버스에 렌더(고해상도 기기 DPR 반영, 최대 2배). 줌은 50%~300%. 임시 캔버스에 그린 뒤 표시 캔버스로 복사해 쪽을 빠르게 연달아 넘겨도 이전 렌더와 부딪히지 않습니다. 렌더가 끝나면 `page.cleanup()`으로 쪽 자원을 정리합니다.
- **무료 OCR (v1.3 — 자동)**: 글자가 거의 없는 이미지 스캔 쪽을 열면(내장 텍스트 12자 미만, OCR 캐시 없음) **자동으로 OCR을 시작**합니다(기본 ON · 설정에서 끌 수 있음). 노란 경고 대신 `스캔 이미지 글자를 자동으로 읽는 중… 45%` 같은 차분한 진행 표시가 뜨고, 끝나면 바로 추출 텍스트 목록에 채워 IndexedDB(`ocr`)에 캐시합니다(쪽 배지 `OCR 글자`). **`▷ 이 쪽 읽기`**를 누르면 글자가 없어도 자동으로 OCR(또는 진행 중 OCR 완료)을 기다렸다가 바로 낭독을 시작하고, `■ 중지`로 대기를 깔끔히 취소합니다. `자동 넘김` 중에는 지금 읽는 동안 **다음 1쪽을 조용히 미리 OCR**(동시에 1건, 현재 쪽이 우선)해 다음 쪽을 끊김 없이 읽습니다. OCR 결과가 비공백 4자 미만인 그림/백지 쪽은 `empty`로 마킹해 무한 재시도하지 않고, 자동 넘김 중이면 짧게 안내 후 다음 쪽으로 넘어갑니다. 자동 OCR이 꺼졌거나 실패(오프라인)했을 때만 수동 `🔍 이 쪽 글자 인식(OCR)` / `↻ 다시 OCR` 버튼이 조용한 띠로 보입니다. Tesseract.js 5(CDN) `kor+eng`, 처음 한 번만 인터넷 연결 필요.
- **책 전체 OCR (v1.3 — 전체 글자 인식)**: `서재`의 책 카드에 `📖 전체 글자 인식` 버튼(진행 중 `⏸ 일시정지`, 일부 완료 `▶ 이어서 인식 (42/268)`, 완료 `✅ OCR 완료 268/268`)이 있고, 스캔 책이 아직 전체 OCR 미완료면 `책 읽기` 상단에도 `전체 OCR 42/268쪽` + 진행바 + `[전체 인식]/[⏸ 일시정지]` 한 줄 컨트롤이 보입니다. Tesseract 작업은 **언제나 1건만 직렬 실행**하고, 도중에 다른 쪽으로 넘어가거나 `▷ 이 쪽 읽기`를 누르면 **그 쪽을 즉시 최우선**(priority 0)으로 처리한 뒤 큐로 돌아갑니다. 쪽마다 끝나는 즉시 `ocr` 캐시(텍스트·`empty`·내장 텍스트 쪽 `native` 마커)에 저장하므로 앱을 닫았다 다시 열어도 **`▶ 이어서 인식`으로 완료된 쪽을 건너뛰고 이어서** 합니다. 내장 텍스트가 충분한 쪽은 OCR 없이 자동 건너뛰어 완료 카운트에 넣고, 쪽마다 캔버스·페이지 자원을 즉시 해제하며 `약 8분 남음`처럼 예상 남은 시간을 보여 줍니다. 저장된 전체 OCR 캐시는 `요약`(현재 쪽·최근 5쪽·지정 범위)에도 그대로 쓰입니다.
- **구형 iPadOS 15 안전망 (`html.sticky-fallback`)**: sticky가 풀리는 환경에서만 JS가 한 번 래치로 켜고, 탭 바와 고정 띠를 순수 CSS `position: fixed`(+컴포지터 승격)로 고정합니다. 스크롤 중에는 DOM·스타일을 바꾸지 않아 흔들림 0px. 빠진 높이는 탭 전환·리사이즈 때만 `.content`의 padding-top으로 채웁니다.

### 2. 요약
- **범위 선택**: `현재 쪽` / `최근 5쪽` / `지정 범위 (시작~끝 쪽)`. 현재 페이지는 책 읽기의 지금 쪽을 따라갑니다.
- **① ⚡ 내장 핵심 요약 (무료 · 오프라인 · 즉시)**: 서버·API 키 0원. 문장 빈도·위치 기반 간이 TF-IDF 추출 요약으로 **핵심 문장 3~5개 + 핵심 키워드 칩 5~8개**. 한국어 조사·영어 불용어 제거.
- **② ✨ Gemini 깊은 요약 (선택형)**: 설정 탭에 사용자가 넣은 본인 무료 Gemini API 키가 있을 때만 브라우저에서 `generativelanguage.googleapis.com`으로 직접 호출합니다(모델 선택: `gemini-2.5-flash` 기본 / `gemini-2.5-flash-lite` / `gemini-2.0-flash`). **API 키는 `x-goog-api-key` 헤더로만 보내고 URL·요청 본문·콘솔·요약 결과·내보내기 파일에 남기지 않습니다.** 키가 없으면 키 발급 안내(Google AI Studio)와 `설정에서 키 넣기` 버튼을 보여 줍니다.
- **③ 📋 요약 프롬프트 복사**: 범위 본문 + 깔끔한 요약 지시문을 한 번에 클립보드에 복사(제미나이 앱·EBS AI이솦 등에 붙여넣기 용).
- 결과 카드: `▷ 요약 읽어주기`(TTS, 현재 문장 하이라이트) · `💾 이 요약 저장`(IndexedDB `summaries`, 서재에서 다시 보기).
- 글자가 없는 스캔 쪽은 안내 문구로 OCR을 먼저 하도록 알려 줍니다.

### 3. 서재
- **`+ 책 PDF 올리기`**: 여러 권 한 번에 추가 · IndexedDB `books`에 Blob 저장(한 파일 300MB 이하, PDF만) · 페이지 수 자동 확인 · 올리면 바로 책 읽기로 이어집니다.
- **책 목록**: 제목(✏️ 제목 편집) · 전체 쪽수 · 마지막 읽던 쪽 · 진행률 바 · `▶ 이어 읽기` · `📖 전체 글자 인식`(v1.3: `⏸ 일시정지` / `▶ 이어서 인식 (42/268)` / `✅ OCR 완료 268/268`) · 🗑 삭제(그 책의 북마크·메모·요약·OCR 캐시까지 함께 삭제).
- **책별 북마크·메모**: `한 줄 메모 추가`(쪽 번호 + 메모) · 목록에서 `열기`(그 쪽으로 이동) · `삭제`.
- **책별 저장한 요약**: 종류 배지(내장/Gemini) · 범위·날짜 · 미리보기 · 펼쳐서 핵심 문장·키워드·본문 보기 · 삭제.
- 다른 기기에서 가져온, 이 기기에 PDF가 없는 기록은 `📦 가져온 기록 (책 PDF 없음)`으로 제목별로 모아 보여 줍니다.

### 4. 설정
- **🎨 화면 테마**: `다크(기본) / 라이트 / 자동` — `localStorage my_book_theme_v1`, `<head>` 인라인 스크립트로 첫 페인트 전에 적용(깜빡임 없음). 자동은 기기 설정(`prefers-color-scheme`)을 따라갑니다.
- **📷 스캔 쪽 자동 글자 인식 (OCR)** (v1.3): `스캔 쪽 자동 글자 인식(OCR)` 토글 — 기본 ON, `my_book_settings_v1.ocrAuto`에 저장. 끄면 스캔 쪽을 열어도 자동으로 읽지 않고 `🔍 이 쪽 글자 인식(OCR)` 버튼을 눌렀을 때만 인식합니다(`▷ 이 쪽 읽기`는 꺼져 있어도 OCR 후 읽음).
- **🔊 읽어주기 (TTS) 목소리 & 기본 속도**:
  - **읽어주기 방식** (`my_book_tts_engine_v1`, 기본 `device`): `기기 음성 (무료 · 오프라인)` / `Gemini AI 음성 (자연스러움 · 키 필요)`.
  - **기기 음성**: 기기에 설치된 한국어·영어 TTS 목소리 목록에 품질 배지(`★ 고급` / `표준`)를 붙여 보여 주고, 사용자가 직접 고르지 않았다면 **가장 자연스러운 고급 한국어 음성**(Premium/Enhanced/고급/향상/Natural/Neural/Online/WaveNet → Google 한국의 · Microsoft · Sora · Yuna 순)을 자동으로 먼저 골라 읽습니다. `▶ 미리듣기` 버튼으로 *“안녕하세요. 오늘도 좋은 책 한 쪽을 함께 읽어 볼까요?”* 샘플을 들어 볼 수 있습니다. 기기에 한국어 기본형만 있고 고급 음성이 없으면 `설정`과 `책 읽기` 하단에 접이식 1줄 안내(*더 자연스러운 목소리: 아이폰 설정 → 손쉬운 사용 → 콘텐츠 말하기 → 음성 → 한국어 → 유나(고급) 받기*)가 나타납니다.
  - **한국어 텍스트 전처리(`cleanTextForTts`)**: 스캔·PDF 추출 텍스트의 줄 중간 강제 개행 병합, 머리글·쪽번호(`- 12 -`, `p. 7`, `3쪽`, `제목 | 45`)·특수 기호(`■`, `▶`, `•`, 연속 `-`/`=`) 제거, 하이픈 줄바꿈 정리, 문장 부호 기준 자연스러운 쉼(150~250ms, `ttsPauseMs`).
  - **Gemini AI 음성(선택형 · 기기 내 키 사용)**: Gemini AI 목소리 드롭다운(`my_book_gemini_tts_voice_v1`, 기본 `Kore` — Kore 차분한 여성, Aoede 밝은 여성, Puck 경쾌한 남성, Charon 중후한 남성, Zephyr 부드러운 음성 외 5종). 공식 Gemini TTS API(`gemini-2.5-flash-preview-tts:generateContent`, `responseModalities: ["AUDIO"]`, `speechConfig.voiceConfig.prebuiltVoiceConfig.voiceName`)를 **`x-goog-api-key` 헤더로만** 호출합니다(URL/본문/로그/내보내기 미노출). 응답의 base64 `audio/L16` PCM(24kHz mono 16-bit LE)을 브라우저에서 표준 WAV Blob으로 바꿔 `<audio>`로 재생하며 속도(`playbackRate`)가 연동됩니다. 같은 책·쪽·목소리 결과는 **IndexedDB `tts_cache`**에 저장해 다시 API를 부르지 않고 즉시 재생합니다. 키가 없거나 네트워크 오류·할당량(429) 초과 시 토스트 안내와 함께 자동으로 기기 TTS로 이어 읽습니다. `▶ 미리듣기`도 Gemini 선택 시 Gemini TTS로 샘플을 재생하며 실패하면 상태줄·토스트로 이유를 알려 줍니다.
  - 읽기 언어(자동 감지/한국어/English) · 기본 속도(0.8x~2.0x) · 자동 다음 쪽 넘김 (책 읽기 컨트롤 바와 양방향 동기화).
- **✨ Gemini API 키 (선택)**: `<input type="password">` — 키 저장 · 연결 테스트(`GET /v1beta/models`) · 키 삭제 · 모델 선택. 키는 이 기기의 `localStorage my_book_gemini_key_v1`에만 저장되고 화면에 다시 표시하지 않습니다.
- **🗂️ 데이터 관리**: 북마크·요약·메모 JSON 내보내기 / 가져오기(책 PDF·Gemini 키는 백업에 미포함) · 전체 초기화.
- 하단: 앱 버전 `v1.3` · 저작권 푸터 `© 2026 경남대학교 로컬크리에이터학과 최우영`.

## 저장소에 올라가는 것 / 내 기기에만 저장되는 것

| 구분 | 위치 |
|---|---|
| 앱 코드 (`index.html`, `sw.js`, `manifest.webmanifest`, `icons/`) | GitHub Pages 공개 저장소 |
| 책 PDF (ArrayBuffer) | IndexedDB `my-book-app-db` › `book_files` (v1.2). v1.1 이하의 `books.blob`은 열 때 자동으로 옮겨집니다 |
| OCR 결과 캐시 | IndexedDB › `ocr` (키 `책id:쪽` — v1.3: OCR 텍스트, `empty`(그림/백지), `native`(내장 텍스트 쪽 완료 표시) 세 종류) |
| Gemini AI 음성 캐시 (WAV) | IndexedDB › `tts_cache` (키 `book:책id:쪽\|목소리\|텍스트해시\|길이`) |
| 북마크·메모 | IndexedDB › `marks` |
| 저장한 요약 | IndexedDB › `summaries` |
| 테마 | localStorage `my_book_theme_v1` |
| 읽기 목소리·속도·자동 넘김·자동 OCR·모델 | localStorage `my_book_settings_v1` |
| 읽어주기 방식 · Gemini AI 목소리 | localStorage `my_book_tts_engine_v1`, `my_book_gemini_tts_voice_v1` |
| Gemini API 키 | localStorage `my_book_gemini_key_v1` |

- **서비스 워커** `sw.js`: `CACHE_NAME = "my-book-app-v4"`, 같은 출처 앱 셸(`index.html`·아이콘·`vendor/pdfjs/3.11.174/pdf.min.js`·`pdf.worker.min.js`)만 네트워크 우선 캐시. 외부 CDN(Tesseract.js/언어 모델·CMap, pdf.js 폴백)·TTS·Gemini API 요청은 가로채지 않습니다.
- **IndexedDB** `my-book-app-db` 버전 3 (v1.2에서 `book_files` 스토어 추가 · v1.1에서 `tts_cache` 추가). 업그레이드는 스토어만 더하고 기존 기록(books·ocr·marks·summaries·tts_cache)은 그대로 둡니다.
- **manifest**: `name: "내 책 읽기 · 요약"`, `short_name: "내 책 읽기"`, `start_url: "./"`, `display: "standalone"`, 다크 테마 색 `#101114`. 아이콘 192/512(PIL로 만든 책 아이콘).

## 외부 서비스 (선택 · 사용자가 누를 때만)

- pdf.js 3.11.174 — 앱 안 `vendor/pdfjs/3.11.174/`(Apache-2.0, LICENSE 포함)에서 로드. 그 로딩이 실패할 때만 cdnjs 폴백, 한글 CMap·표준 폰트가 필요한 PDF에서만 `cdn.jsdelivr.net`(pdfjs-dist)에서 해당 조각을 받습니다
- Tesseract.js 5 + `kor+eng` 언어 데이터(`tessdata.projectnaptha.com`) — 스캔 쪽을 열었을 때의 자동 OCR(기본 ON · 설정에서 끌 수 있음), `▷ 이 쪽 읽기`, `전체 글자 인식`, 수동 `이 쪽 글자 인식(OCR)`/`다시 OCR`을 눌렀을 때만. 자동 넘김 중 다음 쪽 프리페치도 같은 OCR로 이 기기 브라우저 안에서만 처리합니다(결과는 IndexedDB에만 저장).
- Google Gemini API `generativelanguage.googleapis.com` — 설정에 본인 키를 넣고 `Gemini 깊은 요약`/`연결 테스트`를 눌렀을 때, 또는 읽어주기 방식을 `Gemini AI 음성`으로 골라 읽기·미리듣기를 했을 때만 (키는 `x-goog-api-key` 요청 헤더로만 전송, TTS는 `gemini-2.5-flash-preview-tts` 모델)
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
