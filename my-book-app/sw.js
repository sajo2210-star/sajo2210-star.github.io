/* 오프라인 앱 셸 서비스 워커 — 같은 출처만 캐시(네트워크 우선), 외부 CDN(Tesseract.js/언어 모델·CMap)·TTS·Gemini API 요청은 가로채지 않음
   v1.2: pdf.js(3.11.174)를 앱 안 vendor/ 에 함께 두고 앱 셸처럼 캐시한다 → 인터넷이 끊겨도 PDF 읽기 가능
   v1.3: 스캔 쪽 자동 OCR·책 전체 OCR 큐 — 앱 셸은 index.html(1.3)로 갱신
   v1.4: 상단 고정 3줄 초슬림([▷ 읽기] · 1.0x · [▾ 도구]) · 책 이미지 우선 배치 — 앱 셸은 index.html(1.4)로 갱신
   v1.5: 시스템 기본 음성(아이폰 설정 따름) 옵션·기본값 · Gemini TTS 429 세션 쿨다운(10분) 즉시 기기 음성 전환 — 앱 셸은 index.html(1.5)로 갱신
   v1.6: 상단 2줄 비율 조정(쪽 입력칸 슬림화 → [책 선택] 드롭다운 확대) · 3줄 [▾ 도구] 가로 확장(도구 영역 flex) — 앱 셸은 index.html(1.6)로 갱신
   v1.7: TTS 문장 건너뛰기 수정 — 일시적 onerror·조기 onend이면 같은 문장 1회 재시도(건너뛰지 않음) · 취소된 옛 utter 핸들러 정리 · 문장 사이 호흡 200~320ms · splitSentences 약어·소수·닫는 따옴표 보강 — 앱 셸은 index.html(1.7)로 갱신
   v1.8: iOS 연속 큐 낭독(기본) — 문장을 150~260자 덩어리로 묶어 터치 제스처 안에서 네이티브 큐에 setTimeout 없이 일괄 투입(문장 건너뛰기 방지) · 설정에서 연속 큐↔문장별 전환 · 빈 상태 cancel() 금지 — 앱 셸은 index.html(1.8)로 갱신
   v1.9: [▾ 도구] 패널 위 2줄을 한 줄로 통합 — [☑ 자동] [－] 100% [＋] [맞춤] [✨ 요약] (390px 한 줄, 480px 이상은 자동 넘김·요약하기) — 앱 셸은 index.html(1.9)로 갱신
   v1.10: Gemini 요약·연결 테스트 모델을 gemini-3.5-flash-lite로 교체(옛 텍스트 모델 단종 대응·저장된 옛 모델 자동 이행·모델 단종 안내 한국어 문장) · .toast 둥근 사각형 카드형(14px·max-width 420px·40vh 스크롤) — 앱 셸은 index.html(1.10)로 갱신
   v1.11: 서재 왼쪽 책표지 썸네일(64×90 · PDF 1쪽 160px JPEG 한 번 렌더해 IndexedDB covers 스토어 영구 캐시 · DB v4) · 책 읽기 120px 우표 축소 버그 영구 수정(최소 240px 보정 + 20px 이상 벌어지면 자동 재렌더·ResizeObserver/회전/리사이즈) · 도구 버튼 '▾ 도구 펼치기'/'▴ 도구 감추기' · 펼친 도구 한 줄 빈틈없이 채움 · iOS 26 '읽기 및 말하기' 음성 안내 — 앱 셸은 index.html(1.11)로 갱신
   v1.12: Google Cloud TTS (Chirp 3: HD) AI 음성 엔진 추가 · 기기별 월 안전 상한(기본 200,000자) · 월 사용량 카운터 · X-Goog-Api-Key 헤더 전용 · 1,500바이트 UTF-8 분할 · IndexedDB tts_cache 재사용 · 429 10분 쿨다운 + 기기 음성 자동 폴백 — 앱 셸은 index.html(1.12)로 갱신
   v1.13: 아이폰 상단 Safe Area 여백 수정 — --safe-top(env(safe-area-inset-top))을 .app-shell padding-top · 탭 바 sticky top · 책 읽기 고정 띠 top에 반영 · #safeTopScrim(전체 폭 fixed 불투명 --ground 가림막)으로 iOS 26/27 Liquid Glass 상태바 블러 가림 · 탭 패딩 8px(0px 기기 139→141px 초슬림 유지) — 앱 셸은 index.html(1.13)로 갱신
   v1.14: Google Cloud TTS 단락 묶음 호출 — 문장 1개씩 대신 한 단락(최대 1,400바이트 · 한글 약 450자)씩 묶어 한 번에 요청·캐시·재생(호흡·억양 자연스러움 · 요청 수 대폭 감소) · 다음 덩어리 1개 백그라운드 프리페치 · '지금 읽는 줄'에 덩어리 문장 범위 표시 · 설정에서 Google Cloud 선택 시 쓰지 않는 '읽기 목소리 (기기 음성)' 블록 숨김 · Google Cloud 카드 목소리 옆 ▶ 미리듣기 추가 — 앱 셸은 index.html(1.14)로 갱신
   v1.15: 요약 탭 '지정 범위'를 숫자 입력칸+적용 버튼 대신 펼침 메뉴(<select>) 2개 [#sumRangeStartSelect 1쪽~전체 쪽] ~ [#sumRangeEndSelect 1쪽~전체 쪽]로 교체(바꾸는 즉시 반영 · 자동 보정 · DocumentFragment 일괄 생성·같은 책 재생성 스킵) — 앱 셸은 index.html(1.15)로 갱신
   v1.16: 요약 자동 저장(내장 핵심 요약·Gemini 깊은 요약이 만들어지면 바로 IndexedDB summaries 저장 · 같은 (bookId·start·end·kind)는 중복 없이 재사용/덮어쓰기 · bookTitle 스냅샷 저장 · 결과 카드 '✓ 자동 저장됨' 배지 · 요약 복사) · 서재에서 책을 삭제해도 저장한 요약은 영구 보존(서재 맨 아래 '📝 보관된 요약' 섹션 · 책 삭제는 PDF·메타·표지·OCR·북마크만) — 앱 셸은 index.html(1.16)로 갱신
   v1.17: 줄넘김 읽기 자연스럽게(낱말 중간 강제 개행 이어 붙이기 — 소식부\n터 → 소식부터 · 결과\n물을 → 결과물을 · 어절 사이는 공백 하나 · 문장 끝·제목·불릿·빈 줄 경계 유지) · 다음 쪽 자동 이어 읽기 수정(쪽을 넘기자마자 바로 낭독 시작 · 다음 쪽 첫 덩어리 백그라운드 프리페치로 대기 0초 · 단일 #ttsAudio 재사용 + 탭에서 오디오 권한 열기 · 중복 넘김 방지 가드) — 앱 셸은 index.html(1.17)로 갱신
   v1.18: TTS 텍스트 전처리 보강 — ALL CAPS 일반 영단어 소문자화(STORY·WHY·NATIVE·CYCLE … → story·why·native·cycle · 약어·무모음 약어는 대문자 유지 · 화면 원문 불변) · 고립 마침표(" . ", " .. ", 줄 머리 점) 제거("점" 오독 방지 · 소수점·약어·문장 끝 마침표 유지) — 앱 셸은 index.html(1.18)로 갱신
   v1.19: 마침표 뒤 공백 누락(점 오독) 영구 수정 — 마침표('.') 바로 뒤에 공백 없이 붙은 한글/영문에 공백 보강(아닙니다.AI를 → 아닙니다. AI를 · 식입니다.이 → 식입니다. 이 · 됩니다.AI가 → 됩니다. AI가 · 줍니다.WHY는 → 줍니다. why는 · OK.그럼 → OK. 그럼) · 소수점·버전(3.14 · 1.25배 · v1.18)·약어(U.S. · e.g.)·도메인·파일명(google.com · index.html)·말줄임표(...) 유지 · 화면 원문 불변 — 앱 셸은 index.html(1.19)로 갱신 
   v1.20: 요약 범위 드롭다운 옵션에 쪽 제목 미리보기(기기 캐시 글만 · "88쪽 · 제2장 에이전트 워크…") · 드롭다운 위 라벨 '시작 쪽'/'끝 쪽' — 앱 셸은 index.html(1.20)로 갱신
   v1.21: 하단 '추출 텍스트 & 지금 읽는 줄' 카드 기본 접힘 초슬림 한 줄 바([☆ 북마크] … [▾ 텍스트 펼치기 (N)] / 펼치면 [▴ 텍스트 감추기]) · 지금 읽는 줄·문장 목록·안내 문구는 접힘 시 display:none · 펼침 상태는 localStorage(my_book_text_panel_open_v1) 기억 · 접혀도 백그라운드 낭독·자동 넘김·북마크·요약·OCR 그대로 — 앱 셸은 index.html(1.21)로 갱신
   v1.22: 구형 iPadOS Safari MP3 재생 3단 폴백 — ① 단일 #ttsAudio + Blob URL → ② data:audio/mpeg;base64(≤1.5MB) → ③ Web Audio API(AudioContext.decodeAudioData → AudioBufferSourceNode · playbackRate · ■ 중지 즉시 정지 · onended로 다음 덩어리 이어 읽기) · 사용자 탭(미리듣기·연결 테스트·▷ 읽기·문장 탭)에서 #ttsAudio와 공유 AudioContext를 함께 언락 · 재생 <audio>는 display:none 대신 화면 밖 1px · 3단 모두 실패할 때만 원인(단계 · err.name/MEDIA_ERR_*)을 함께 안내 — 앱 셸은 index.html(1.22)로 갱신
   v1.23: 쪽 번호 자동 건너뛰기 — 쪽 맨 위·맨 아래 2줄 안의 단독 쪽 번호(20 · - 20 - · · 20 · · 20 / 222 · p. 20 · 20쪽 …)를 TTS 낭독용 문장에서 건너뜀(stripEdgePageNumbersForTts · 설정 탭 토글 기본 ON · 본문 속 연도·수치·목록 번호는 보존 · 화면 원문·OCR 저장본 불변) — 앱 셸은 index.html(1.23)로 갱신
   v1.24: 머리글·꼬리글 쪽 번호 확장("6 프롤로그" · "프롤로그 6" · "24 | 제1장 시작하기" · "CHAPTER 1 15" 같은 짧은 머리글·꼬리글도 맨 위·맨 아래 2줄 안에서 TTS에서 건너뜀 · 문장 종결·길이·단위·숫자 비율 안전장치) · 맞춤 버튼을 화면 전체 맞춤(상하·좌우 contain: fitMode "page")으로 — 남은 가시 높이와 가용 너비 둘 다에 맞는 최대 배율, 도구 패널·리사이즈·회전·책 열기 때 자동 재계산, −/+는 수동 배율로 전환 — 앱 셸은 index.html(1.24)로 갱신
   v1.25: 읽기 · 멈춤(일시정지) · 이어 읽기 — ▷ 읽기 → ⏸ 멈춤(지금 읽던 자리 그대로: Google Cloud MP3는 audio.pause() + currentTime·현재 덩어리 유지, 기기 음성은 현재 문장 인덱스 유지) → ▷ 이어 읽기(그 자리에서 재개 · 구형 Safari에서 audio.play() 실패 시 같은 덩어리 재로드+currentTime 시크 폴백) · 재생/일시정지 중에만 보이는 ↺(처음부터 읽기) · 쪽 변경·다른 책 열기 시 자동 초기화 · 멈춤 중 다음 덩어리/다음 쪽 자동 넘김·오류 토스트 오작동 0 · 한글 줄바꿈 병합 보강(만들|어 → 만들어 · 무엇|을 → 무엇을 · 좋|겠다는 → 좋겠다는 · 안내서예|요 → 안내서예요 · 기록이|요 → 기록이요, 할 수|있습니다 · 좋은|사람입니다 · 다음|페이지 보존) — 앱 셸은 index.html(1.25)로 갱신
   v1.26: ↺(처음부터 읽기) 단추 제거 — 상단 3줄 [▷ 읽기/⏸ 멈춤/▷ 이어 읽기] [1.0x ▾] [▾ 도구 펼치기] 세 컨트롤로 정리 · 지금 쪽 번호를 쪽 입력칸에 다시 넣고 Enter → 그 쪽 처음부터 다시 읽기 · 이어 읽기 경화(메모리 덩어리 버퍼 즉시 재생 폴백 · 0.8초 재개 감시 · 멈춘 <audio>는 무음 WAV 언락으로 건드리지 않음) · 장·절 제목 ?/! 꼬리글 + 공백 없이 붙은 쪽 번호(01장 이런 법 없다는데요?21 · 20 01부 …[제작기]) 제거 · 본문 서술문 보존 — 앱 셸은 index.html(1.26)로 갱신
   v1.27: 다단(2단/3단) 편집본 좌·우 단 자동 감지·정렬 — PDF 내장 텍스트 조각의 x 점유(coverage)로 가운데 세로 빈 통로(gutter)를 찾아 2단/3단을 판정(보수적 안전장치: 단마다 ≥3줄·≥40자·폭 25%↑·채움 40%↑·y병렬 겹침 40%↑, 1단·표·라벨 목록은 절대 다단 아님) · 전폭(spanning) 줄 분리 후 [상단 전폭 → 왼쪽 단 위→아래 → 가운데 단 → 오른쪽 단 → 하단 전폭] 순서로 배열 · 같은 줄은 x 순서대로 합치고 글자 틈으로 공백 복원 · 1단이면 기존 경로 그대로 · EXTRACT_TEXT_VERSION 1.27 첫 실행에 파생 텍스트 캐시만 비움(북마크·요약·설정·키 보존) — 앱 셸은 index.html(1.27)로 갱신
   v1.28: 3번째 줄에 [✨ 요약] 이동 — [▷ 읽기/⏸ 멈춤/▷ 이어 읽기] [1.0x ▾] [▾ 도구/▴ 도구] [✨ 요약] 네 컨트롤 한 줄(320px~) · 도구 버튼 짧은 표기(펼치기/감추기는 aria-label) · 도구 패널 4번째 줄은 [☑ 자동] [－] 100% [＋] [맞춤] 다섯 컨트롤 균형 정렬 · 요약 버튼 동작 그대로 — 앱 셸은 index.html(1.28)로 갱신
   v1.29: 3번째 줄 순서 재배치 — [▾ 도구/▴ 도구] [✨ 요약] [1.0x ▾] [▷ 읽기/⏸ 멈춤/▷ 이어 읽기] (오른손 엄지 동선: 도구 왼쪽 끝 · 읽기 오른쪽 끝) · 책 이미지 위 머리줄(제목·쪽 번호·엔진 뱃지)을 아래 북마크/텍스트 바 한 줄로 옮겨 책 화면 세로 확장(쪽 번호·뱃지·제목 ≤600px만) · 좁은 화면 데이터 축약(data-compact/data-short)으로 한 줄 유지 — 앱 셸은 index.html(1.29)로 갱신
   v1.30: TTS 텍스트 정리 — 줄·문장 앞 장식·불릿 기호(□ ○ ◎ △ • ※ → …)와 OCR 오독(口·O·o)을 TTS에서만 건너뛰고 본문 "A → B" 수식은 보존(stripBulletSymbolsForTts) · 대괄호 부제가 붙은 긴 머리글·꼬리글("20 01부 … [제작기]", 여러 칸 공백 포함)을 쪽 상·하단 2줄 안에서 범용 건너뛰기(44자·9어절·제목 모양 안전장치) · 쪽 넘김 자연스러움(다음 쪽 글자·첫 덩어리 미리 준비를 첫 덩어리부터 · 쪽을 넘어 이어지는 문장은 전환 텀 0으로 바로 · 문장이 끝난 경계는 260ms 호흡) — 앱 셸은 index.html(1.30)로 갱신 */
/* v1.31: 문장 1줄 간편 수정(문장 목록 ✎ → 인라인 입력칸 · 저장/취소/원본 복원 · 자동 저장 후 목록·TTS·요약에 즉시 반영 · 원본 PDF·OCR 저장본 불변) · 교정 JSON 내보내기/가져오기(수정한 줄만 담은 가벼운 JSON 으로 기기 간·지인 간 공유 · 현재 책 기준 bookKey=파일 지문 해시) — 앱 셸은 index.html(1.31)로 갱신 */
/* v1.32: 공백 없이 붙은 꼬리글 쪽 번호의 인쇄↔PDF 쪽 오프셋 보정("01장 이런 법 없다는데요?19" = PDF 20쪽 · 인쇄 19쪽 · "3201부 …[제작기]" = 쪽 32 + 01부 … · 제목 안 수량이 든 ? 꼬리글) — 앱 셸은 index.html(1.32)로 갱신 */
/* v1.33: 아이패드 문장 수정 ✎ 탭 → 화면 자판(키보드) — touchend/click 제스처 콜스택 안에서 동기 focus() + layout 확정(offsetWidth) + setSelectionRange(끝) + scrollIntoView({block:'center'}) · inputmode="text"·enterkeyhint="done"·autocapitalize="off"·font-size 16px 유지 · visualViewport 자판 높이 변화에 편집 줄 재맞춤 — 앱 셸은 index.html(1.33)로 갱신 */
/* v1.34: ① TTS OCR 불릿 오독 제거 — OCR이 ○·□ 불릿을 단독 한글 자음 ㅇ·ㅁ으로 저장한 경우(ㅇ첫째, 확신입니다. · ㅁ 1부는… · ㅇ 둘째,… · …합니다. ㅇ첫째, …)를 TTS로 보내는 글에서만 건너뛴다(stripOcrBulletMisreadForTts · 줄·문장 시작·문장 뒤에서만 · ㅇㅇ·ㅋㅋ·ㅎㅎ 초성어와 문장 중간 정상 한글, O형·OK·O/X·O는 보존 · 화면 원문·문장 목록·OCR 저장본 불변) ② 구형 iPadOS 홈 화면 앱(Standalone PWA) 문장 수정 자판 — 편집 입력칸·[저장][취소][원본 복원]을 #sentenceList(overflow-y:auto 내부 스크롤) 밖 고정 편집 시트(#sentenceEditBar · 일반 문서 흐름 display:block)로 옮겨 정적 <input> 을 직접 탭해도 자판이 열리게 · visualViewport 자판 높이만큼 시트를 위로 올림 · 편집 중인 줄은 목록에서 표시 · 편집칸·저장·취소·원본 복원·Enter/Esc·교정 JSON 동작 그대로 — 앱 셸은 index.html(1.34)로 갱신 */
/* v1.35: 천 단위 쉼표 숫자 TTS 읽기 — "1,400개" · "12,000원" · "1,234,567원"처럼 천 단위 쉼표(,)가 든 숫자를 TTS가 쉼표에서 끊어 읽던 문제를 TTS로 보내는 글(cleanTextForTts)에서만 쉼표를 떼어 고친다(normalizeThousandCommaNumbersForTts · 1,400 → 1400 · 1,234,567 → 1234567 · 여러 쉼표 반복 · 나열 1, 2, 3 · 1,23 · 2025, 2026년 · 문장 쉼표 · 소수점 보존 · 화면 원문·문장 목록·OCR 저장본 불변 · Web Speech API·Google Cloud TTS·Gemini TTS 경로 공통) — 앱 셸은 index.html(1.35)로 갱신 */
/* v1.36: OCR이 잘라낸 장·절 제목 꼬리글 제거 — "02장 표지판 1,400개를 조사하 35" · "…조사하35" · "…조사하라고요? 35"처럼 쪽 맨 위·맨 아래 2줄 안에서 장·부·편·절 표시로 시작하고 끝에 쪽 번호(|번호 − PDF 쪽| ≤ 30 · 공백 있음/없음)가 붙은 줄을 마침표(.)·서술어 끝·80자 초과가 아닐 때만 TTS에서 건너뛴다(isClippedChapterEdgeHeadingLine · 화면 원문·문장 목록·OCR 저장본 불변 · "02장에서 35개의 사례를 모았습니다." 같은 본문 문장 100% 보존) — 앱 셸은 index.html(1.36)로 갱신 */
/* v1.37: 문장 삭제(건너뛰기) — 편집 시트(#sentenceEditBar) 입력칸을 비우고 [저장]하면 오류로 거부하지 않고 그 문장을 삭제(교정값 "")로 저장 · [저장] [삭제] [취소] 세 버튼 한 줄(삭제는 은은한 빨간 톤 · [삭제]는 입력칸을 지우지 않고 바로 삭제) · 삭제한 문장은 목록에 '삭제됨 · 복원' 작은 한 줄만 남아 [복원]([원본 복원]과 같은 교정 맵 항목 제거)으로 원문 그대로 되살림 · TTS(Google Cloud TTS 덩어리·Web Speech API·Gemini)·'지금 읽는 줄'·문장 개수·요약에서 제외(원문 인덱스·하이라이트 유지) · 교정 JSON에 "" 삭제 상태 그대로 직렬화·가져오기 · 원본 PDF·OCR 저장본 불변 — 앱 셸은 index.html(1.37)로 갱신 */
/* v1.38: Gemini 현재 쪽 오타 다듬기 — 추출 텍스트 패널 머리에 [✨ 오타 다듬기] 버튼(proofreadPageBtn) 추가 · 현재 쪽에서 이미 삭제("")한 문장은 빼고 남은 문장을 JSON 문자열 배열로 Gemini에 보내 명백한 OCR 오타·깨진 글자·잘못된 띄어쓰기/줄바꿈 잔여만 최소 교정, 그림·스크린샷 속 의미 없는 잡텍스트 조각만 ""로 삭제 · 기존 Gemini 키·모델 설정과 호출 헬퍼(callGeminiSummary · responseMimeType "application/json" · 코드펜스/앞뒤 설명 방어 파싱) 재사용 · 응답이 배열이 아니거나 길이가 입력과 다르면 아무것도 저장하지 않고 오류 안내 · 실제로 달라진 줄만 기존 교정 저장소(myBookApp.corrections.v1)에 orig → fixed 또는 orig → "" 로 저장하고 refreshCorrectionsAfterChange 로 문장 목록·TTS·지금 읽는 줄·요약·문장 개수·교정 JSON에 즉시 반영 · 원본 PDF·OCR 저장본·rawText 불변([원본 복원] 가능) — 앱 셸은 index.html(1.38)로 갱신 */
/* v1.39: 자동 오타 다듬기 스위치 — 설정 탭 Gemini API 카드 안에 자동 오타 다듬기 토글(autoProofreadToggle · 기본 OFF · localStorage myBookApp.autoProofread.v1) · 쪽을 열 때 스위치 ON + Gemini 키 + 남은 문장 > 0 + 미완료 쪽이면 자동으로 한 번 다듬음 · 완료 기록(localStorage myBookApp.proofreadDone.v1 · 책 키 → 쪽 번호 배열)으로 이미 다듬은 쪽은 자동 재호출 0 · 읽기(▷) 중이면 다음 쪽 1쪽 미리 다듬기(현재 쪽 먼저 · 요청 1개 직렬화) · 실패·429 는 토스트 없이 조용히 건너뛰고 429 는 60초 쿨다운 · 읽어 주는 도중 교정은 재생을 끊지 않고 저장본·목록만 갱신 · 원본 PDF·OCR 저장본·rawText 불변([원본 복원]·[교정 내보내기] 그대로) — 앱 셸은 index.html(1.39)로 갱신 */
/* v1.40: ⭐ 책 단위 메모·형광펜 모음 & 내보내기 — 문장 목록 행에 ☆/★ 형광펜 버튼(sent-hl-btn · 누르면 즉시 토글 + 노란 배경 · localStorage myBookApp.highlights.v1 · 책 키 → [{key,page,text,memo,createdAt}] · key=page+"::"+text) · 아래 북마크 바에 [⭐ 노트 N](notesBtn) → 바텀 시트(#notesSheet · 쪽 번호 → 등록순 · p.XX 뱃지 탭으로 그 쪽 이동 · 한 줄 메모 정적 입력칸 #noteMemoInput · [메모]/[삭제]) · [.md 내보내기]/[.txt 내보내기]("{책 제목}_노트.md|txt" · 빈 노트는 '내보낼 노트가 없어요.' 토스트) · 교정으로 문장이 바뀌거나 삭제돼도 저장한 노트는 그대로 유지 · 원본 PDF·OCR 저장본·rawText·교정·proofreadDone 불변 · 3번째 줄 도구 바·책 화면 세로 높이 무변경 — 앱 셸은 index.html(1.40)로 갱신 */
/* v1.41: 🌙 취침 타이머 — 펼침 도구 패널(#toolsPanel · #toolsRowSleep)의 [🌙 취침](sleepTimerBtn) 버튼 → 바텀 시트(#sleepTimerSheet · 기존 .notes-sheet/.notes-backdrop 스타일 재사용 · 15분/30분/60분 · 이 쪽 끝나면 멈춤 · 끄기 · ✕/backdrop/Esc 닫기) · 작동 중 버튼 문구 실시간 카운트다운(🌙 14:58 · 60분도 분:초 MM:SS) 또는 🌙 이 쪽 끝 + .active 파랑/남색 강조 · Date.now()+durationMs 기준 1초 tick(백그라운드 스로틀링 뒤에도 정확) · 만료 시 stopSpeech()(자동 다음 쪽 넘김까지 중단) + 현재 쪽(과 지금 읽던 문장) 자동 북마크(기존 북마크 저장 경로 addPageBookmark 재사용 · 같은 쪽 중복 0) + 토스트 + off · 이 쪽 끝 모드는 onPageSpeechDone(쪽 종료 콜백)에서 다음 쪽으로 넘어가지 않고 정지·북마크·토스트·off · 시작 기본값은 항상 꺼짐(기기 저장 없음) · 새 책 열기·책 삭제 시 자동 해제 · 원본 PDF·OCR 저장본·rawText·교정·proofreadDone·형광펜 노트 불변 · 3번째 줄 도구 바·책 화면 세로 높이 무변경 — 앱 셸은 index.html(1.41)로 갱신 */
/* v1.42: 🎧 책별 읽기 속도·목소리 기억 — localStorage myBookApp.bookAudioPrefs.v1(책 키 → { rate, ttsEngine, gcpVoice, deviceVoiceURI, updatedAt }) · 3번째 줄 속도 드롭다운은 현재 책 기억에만 저장(전역 기본 1.0x 안 샘) · 설정 탭 목소리·엔진·기본 속도는 전역 기본값 + 열린 책에도 기억 · openBook 즉시 적용(속도 드롭다운·설정 셀렉트·TTS 파라미터) · deleteBook 정리 · 설정 탭 TTS 카드 맨 아래 #bookAudioMemoryRow(🎧 이 책 기억됨: 1.3x · 목소리명 + [기본값으로] 토스트) · 3번째 줄 도구 바·책 화면 세로 높이 무변경 — 앱 셸은 index.html(1.42)로 갱신 */
/* v1.43: 🔍 책 전체 검색 — 펼침 도구 패널(#toolsRowSleep)의 [🔍 검색](bookSearchBtn) 옆 한 줄 → 바텀 시트(#bookSearchSheet · 기존 .notes-sheet/.notes-backdrop 스타일 재사용 · 검색 입력 #bookSearchInput + [검색] #bookSearchRunBtn + 상태 #bookSearchStatus + 결과 #bookSearchResults) · OCR 저장본·쪽 캐시·교정 적용본 우선 즉시 검색 + 글자 없는 쪽은 PDF.js 글자층 순차 스캔(검색 중… (k/N쪽) · 취소) · 대소문자 무시·공백 정규화 · p.XX 뱃지 + ±35자 문맥 <mark> 강조 · 항목 클릭 → 쪽 이동+시트 닫힘 · 최대 100건 상한(상위 100건만 보여 드려요.) · 원본 PDF·OCR 저장본·교정·노트 불변 — 앱 셸은 index.html(1.43)로 갱신 */
/* v1.44: 문장 행 ☆/★(형광펜)·✎(수정) 아이콘을 인라인 SVG(18px)로 바꾸고 버튼 32×30px · 고대비 색 + 은은한 배경·테두리(다크: ☆ #FEF08A · ★ #FACC15 · ✎ #E0F2FE → 파란 활성 줄 위에서도 잘 보임) · 3번째 줄 [▾ 도구/▴ 도구] 더 크고 또렷하게(14px · 굵기 900 · 뚜렷한 테두리 · 38px 높이 그대로) — 앱 셸은 index.html(1.44)로 갱신 */
/* v1.45: 3번째 줄 도구 버튼 문구를 '▾ 도구 펼치기' ↔ '▴ 도구 감추기' 로 — 버튼 글자와 aria-label 을 같은 말로 맞추고 320·390·768px 모두에서 네 컨트롤([▾ 도구 펼치기] [✨ 요약] [1.0x ▾] [▷ 읽기]) 한 줄 유지 · 전체 OCR 진행 뱃지가 보일 때는 .tools-zone.has-ocr-badge 로 뱃지·버튼 글자를 조금 더 아껴 글자가 테두리에 닿지 않게 · 3번째 줄 38px · 책 화면 세로 높이 그대로 — 앱 셸은 index.html(1.45)로 갱신 */
/* v1.46: 자동 오타 다듬기 — '딜레이 없는 다음 쪽 미리 다듬기(선행 프리페치)' — 켜 두면 쪽 열기·렌더·▷ 읽기를 늦추지 않고 다음 쪽(page+1) 우선 · page+2 까지 최대 2쪽을 백그라운드 직렬 큐(동시 Gemini 요청 1개)로 미리 다듬어 교정 저장소·완료 기록·pageTextCache 에 조용히 저장 · 미리 다듬는 쪽이 지금 쪽이 아니면 DOM 갱신·TTS 재호출·applyPageText 금지 · 지금 쪽은 읽지 않을 때만 선행 1~2쪽 뒤에 낮은 우선순위로 하나 · 미리 다듬어진 쪽으로 넘기면 0ms 로 깨끗한 문장 표시·읽기 · 완료 쪽 재호출 0 · 429 60초 쿨다운 · 수동 [✨ 오타 다듬기] 는 진행 중 자동 요청 1개가 끝나길 잠깐 기다렸다 지금 쪽 즉시 실행 · 설정 안내 문구 갱신 — 앱 셸은 index.html(1.46)로 갱신 */
/* v1.47: 범용 표 읽기 순서 — PDF 내장 텍스트 좌표에서 2~3열 표의 칸 글자가 가로 줄 순서로 섞인 페이지를 찾아 '행 → 왼쪽 칸부터 위→아래' 순서로 다시 묶는다(extractPdfTableLines · extractPdfLinesFromItems · 보수적 안전장치로 1단 본문·다단·한 줄 표는 그대로) · Gemini [✨ 오타 다듬기]·자동 미리 다듬기 프롬프트에 '표·칸 읽기 순서 규칙' 추가(가로 줄 순서로 뒤섞인 표를 각 행 왼쪽 칸부터 이어 붙인 순서로 바로잡기 · 원문 내용 빠짐·지어냄 0 · 일반 산문 문장 순서 불변 · 여러 항목으로 나뉜 행은 시작 항목에 합치고 나머지는 "") · EXTRACT_TEXT_VERSION 1.47 — 앱 셸은 index.html(1.47)로 갱신 */
/* v1.48: 📄 OCR 버튼을 책 읽기 3번째 줄(접혀 있어도 항상 보이는 줄)로 — [▾ 도구 펼치기] [OCR] [✨ 요약] [1.0x ▾] [▷ 읽기] 다섯 컨트롤 재배분(#rowOcrBtn · .row-ocr-btn · 390px 한 줄 · 폭 고정) · 지금 연 책의 전체 OCR 상태(시작 'OCR' · 진행/이어서 '45/358' 파랑 · 완료 '✓ OCR' 초록·비활성) · 누르면 서재 버튼과 같은 toggleBookOcr 경로 · 서재 책 카드 OCR 버튼·진행 문구는 그대로 · 펼침 도구 패널 [🌙 취침] [🔍 검색] 그대로, 전체 OCR 줄은 진행률만(중복 버튼 제거) · [▾ 도구 펼치기] 옆 진행 뱃지는 3번째 줄 OCR 버튼이 대신(3px 초슬림 진행선 그대로) — 앱 셸은 index.html(1.48)로 갱신 */
/* v1.49: 📄 OCR 버튼 확대 · 읽기 속도(1.0x ▾)를 펼침 도구 패널로 — 3번째 줄을 [▾ 도구 펼치기] [OCR] [✨ 요약] [▷ 읽기] 네 컨트롤로 정리하고 #speedSelect(.speed-wrap · 같은 change 핸들러·같은 책별 기억)를 #toolsRowSleep 의 [🌙 취침] [🔍 검색] 옆 세 번째 칸으로 이동(3열 1fr 그리드로 390·768·1024·320px 한 줄 균형) · [OCR] (.row-ocr-btn) 넉넉한 폭·또렷한 글씨(기본 84px·14px · ≤430 80px·13.5px · ≤380 72px·13px · ≤339.98 66px·12.5px · 일시정지 때도 72/68/62px · 'OCR'·'45/358'·'✓ OCR' 모두 잘림 없음) · 서재 OCR 버튼·toggleBookOcr 경로·3px 초슬림 진행선 그대로 — 앱 셸은 index.html(1.49)로 갱신 */
/* v1.50: 🔧 Google Cloud TTS HTTP 400 오진·자동 재시도 — HTTP 400(BAD_REQUEST)과 401/403(KEY) 분리(400은 '이 문장을 TTS가 읽지 못했어요(400)' 안내 · 키 탓 금지 · 서버가 API_KEY_INVALID 라고 밝힌 400만 KEY · 401/403 키 안내에 (401)/(403) 표시 · 연결 테스트(gcpKeyTest)도 400/401/403 구분) · 400(BAD_REQUEST)이면 문제 글자(제어문자·제로폭·짝 없는 서로게이트·깨진 글자·기호 반복 잡음)를 다듬고(sanitizeTextForTtsRetry) 길면 ≤260자·≤700바이트 절·공백 경계에서 나눠(buildTtsRetryPieces) 한 번만 자동 재시도(callGcpTtsWithRetry · 400→다듬기·분할→200 성공 · 연속 400이면 정직한 토스트와 기기 음성 폴백 · 실패 음성 캐시 0 · tts.token 바뀜·멈춤 가드 · Gemini TTS 도 같은 규칙) · 범용(특정 책·문장 하드코딩 0) · 구형 iPadOS 금지 문법 0 · v1.49 레이아웃 그대로 — 앱 셸은 index.html(1.50)로 갱신 */
/* v1.51: 🔗 책에서 찾은 링크 자동 수집 — 쪽을 그릴 때 PDF 링크 주석(URL)과 쪽 그림의 QR코드(로컬 번들 jsQR 1.4.0 · vendor/jsqr/1.4.0/jsQR.js · 오프라인·기기 내)를 찾아 http/https 만 안전하게 받아들여(javascript:·data: 거부) 책별로 자동 저장(localStorage myBookApp.bookLinks.v1 · 책+정규화 URL 중복 0) · 찾은 링크는 서재 책 카드 '🔗 모은 링크 (N)'(📝 저장한 요약 바로 아래 · 쪽 번호·종류 배지·탭 열기·삭제 × · 책 삭제 시 정리) · 독서 화면에는 링크가 있는 쪽에만 슬림 칩 바 · ▶ 유튜브(영상 ID)는 앱 안 모달(youtube-nocookie.com/embed/ID + [▶ 유튜브에서 열기]) · ☕ 네이버 카페 · 💬 카톡방 · 🔗 웹은 새 창(_blank noopener noreferrer) · v1.50 TTS 400 재시도 다듬기 보강(실제 400 로그 줄 사례: 슬래시·밀집 기호 묶음→공백 · 읽을 글 거의 없으면 재시도 건너뜀) · v1.50 400/401/403 구분·자동 재시도 유지 · v1.49 레이아웃 그대로 · 구형 iPadOS 금지 문법 0 — 앱 셸은 index.html(1.51)로 갱신 */
/* v1.52: 한 쪽 다중 QR 정밀 인식 — PDF 쪽을 고해상도(짧은 변 ≥ 1500px)로 다시 그려 스캔 · 큰/중간/작은 QR 3단 겹침 타일(3×4 → 5×7 → 10×14 · 30% 겹침) · 찾은 QR 은 qr.location 네 모서리 다각형만 살짝 넓혀 흰색으로 가림(사각 경계가 옆 QR의 흰 여백을 먹지 않게) · 쪽당 QR 12개까지 · 색지·어두운 사진은 회색조 Otsu 이진화 폴백 · 같은 호스트 링크가 여러 개면 경로 꼬리로 구분 표시(🔗 m.site.naver.com/1XIpu) · v1.51 링크 자동 수집·유튜브 모달·서재 '🔗 모은 링크'·hidden 그대로 — 앱 셸은 index.html(1.52)로 갱신 */
/* v1.53: 좌우 여백 인덱스 탭(엄지 탭) 제외 — PDF 내장 텍스트 좌표에서 본문 띠(core band) 밖 여백에 따로 떨어진 짧은 탭 글자(1과목·1장·Level 제1회 …)를 걸러 표·다단 판정과 줄 합치기 전에 뺀다(쪽 그림·OCR 저장본 그대로 · 표·다단·일반 본문 오탐 0) · 서재 책 카드 OCR 버튼을 표지 아래 2줄 둥근 상자로(✅ OCR완료 495/495 · ⏳ OCR 중 45/495 · 📖 전체 OCR 시작) · 모은 링크 이름 바꾸기(✏️ → customLabel · 서재·쪽 칩 바 공통) · 쪽 링크 칩 바 한 줄 콤팩트(11px · 28px · 같은 호스트 링크는 🔗 1XIpu 꼬리만) — 앱 셸은 index.html(1.53)로 갱신 */
/* v1.54: 서재 '🔗 모은 링크' 편집(연필)·삭제(×) 버튼 시인성 개선 — 어두운 배경에서 작고 흐리던 ✏️ 이모지·× 글자 버튼을 책 읽기 문장 편집(.sent-edit-btn)과 같은 밝고 선명한 단색 SVG 아이콘(18px · currentColor) + 뚜렷한 둥근 네모 테두리(2px · 34×34px · border-radius 10px)로 교체(연필 path 는 SENT_PEN_ICON_SVG 와 동일 · 삭제는 같은 굵기의 선명한 채운 X SVG) · 라이트/다크 CSS 변수(--link-act* · --link-del*)로 대비 확보 · hover·active·편집 중 상태 · 기능(customLabel 이름 바꾸기·초기화 · 링크 삭제 hidden · aria-label/title) 그대로 · 삭제(×) 누를 때 확인 창('이 링크를 삭제할까요?\n(표시 이름)') — 취소하면 링크·hidden 그대로 · 실수로 지운 링크 복원 — 그 책에 지운 링크(hidden)가 1개 이상일 때만 제목 줄 오른쪽 '지운 링크 복원 (M)'(확인 창 '지운 링크 M개를 다시 모을 수 있게 복원할까요?') → hidden 을 비우고 삭제 때 기억해 둔 기록(hiddenRecords · customLabel 포함)을 바로 되살림 · 기록 없는 예전 hidden 은 해당 쪽을 다시 열면 재수집 · 책 삭제 시 hiddenRecords 도 정리 — 앱 셸은 index.html(1.54)로 갱신 */
/* v1.55: 문장 수정 편집창 확대 — 한 줄 input → 여러 줄 textarea(자동 줄바꿈 soft wrap · 내용만큼 자동 높이 최소 4줄 122px ~ 최대 가시 영역 45% · 넘치면 세로 스크롤 · 16px 글자 · 줄 간격 1.55 · 시트 가로 여백 6px · Enter 저장/Shift+Enter 줄바꿈/Esc 취소 · 한글 조합 중 Enter 가드) · 요약 삭제 확인 창('이 요약을 삭제할까요?\n(「책 제목」 1~5쪽 · 내장 요약)') · 책 삭제 확인 창('이 책을 삭제할까요?\n(「책 제목」 · 저장한 요약은 보관함에 남아요)') — 앱 셸은 index.html(1.55)로 갱신 */
/* v1.56: Google Cloud TTS · Chirp 3: HD 설정 카드 안에 초보자용 API 키 발급 안내 추가 — 아래 Gemini API 키(Google AI Studio)와 다른 곳에서 발급받는다는 한 줄 안내 · Google Cloud Console(https://console.cloud.google.com/)과 Cloud Text-to-Speech API 바로가기(https://console.cloud.google.com/apis/library/texttospeech.googleapis.com) 외부 링크(.ext-link · target=_blank rel=noopener noreferrer) · 쉬운 3단계(① 결제 계정 연결 — 월 100만 자 무료 한도 안에서는 0원 ② Cloud Text-to-Speech API 검색 → 사용 누르기 ③ API 및 서비스 → 사용자 인증 정보 → API 키 만들기 — 키 제한에서 Text-to-Speech API만 허용 권장) · 다크/라이트 CSS 변수(--card·--card-line·--text·--quiet·--blue)로 기존 카드와 조화 · 기존 키 저장·연결 테스트·키 삭제·보기·목소리 선택·미리듣기·Gemini API 키 카드 그대로 — 앱 셸은 index.html(1.56)로 갱신 */
/* v1.57: 범용 문구 전수 정비 — '이 기기의 월 안전 상한' 안내를 기기 수에 묶이지 않는 문구로(Chirp 3: HD 월 100만 자 무료 · 여러 기기에서 같은 키를 쓰면 100만 ÷ 기기 수 · 예: 혼자 쓰면 90만 자, 여러 대면 20만 자) · 개인 서비스 서버 표현 → '외부 서버'(2곳) · 푸터의 개인 이름·학교 → '© 2026 내 책 읽기 · 요약' · 요약 프롬프트 토스트의 특정 AI 서비스 이름 제거 · 기기 목록 표현 → '어느 기기에서든' · 기능·로직·레이아웃 무변경 — 앱 셸은 index.html(1.57)로 갱신 */
/* v1.58: 푸터 저작권 줄 복원 — '© 2026 경남대학교 로컬크리에이터학과 최우영'(v1.57의 다른 범용 문구 정비·기능·로직·레이아웃은 그대로) — 앱 셸은 index.html(1.58)로 갱신 */
/* v1.59: 백지·읽을 문장 없는 쪽 자동 건너뛰기 — 연속 읽기(자동 넘김)·▷ 읽기 시작 중 글자가 없거나 읽을 문장이 없는 쪽(백지·사진/간지·기호만·삭제된 문장만)을 만나면 멈추지 않고 다음 읽을 쪽으로 자동 건너뛰어 이어 읽기(연속 백지 한 번에 건너뜀 · 살펴보는 쪽 수는 책 전체 쪽 수 한도 무한 루프 가드 · 끝까지 백지면 '이후 읽을 내용이 없어 읽기를 마쳤어요.' 안내 후 종료 · Google Cloud Chirp 3: HD·기기 음성 공통) — 앱 셸은 index.html(1.59)로 갱신 */
/* v1.60: 📖 그림 사용설명서 — 설정 맨 위 [📖 사용설명서 보기] → 앱 안 전체 화면 사용설명서 뷰(그림 8장 guide/guide-01~08.jpg · 목차 점프 · 맨 위로 · ✕/Esc 닫기 · 📄 인쇄·공유용 PDF 내려받기 guide/my-book-app-guide.pdf) · 설명서 이미지·PDF 는 앱 셸 프리캐시(APP_SHELL)에 넣지 않고 열어 볼 때만 네트워크/런타임 캐시(같은 출처 GET → 캐시 폴백)로 불러와 설치 용량을 가볍게 유지 · 기능·로직·localStorage 키 무변경 — 앱 셸은 index.html(1.60)로 갱신 */
/* v1.61: 학우분께 드리는 인사말 — 앱 안 사용설명서 맨 위 소개 카드(.guide-wish)와 공유용 PDF 표지·마무리 쪽에 ‘이 앱이 경남대학교 로컬크리에이터학과 학우분들의 학습도우미가 되기를 바라면서’ · 기능·로직·localStorage 키 무변경 — 앱 셸은 index.html(1.61)로 갱신 */
/* v1.62: 🎧 듣기 다듬기 5종 — 설정 탭 새 카드(반복 머리글·꼬리글·쪽 번호 자동 생략 · 목록·프롬프트 숨 고르기 · 표·그림 페이지 읽기 선택과 잡글자 쪽 자동 건너뛰기 · 괄호 속 영문·한자 병기 생략 · 핵심 요약·예시 상자 구분 · 기본 모두 ON · 화면 원문 유지) — 앱 셸은 index.html(1.62)로 갱신 */
/* v1.63: OCR 변형 반복 머리글·꼬리글 자동 생략 보강 — 쪽 가장자리 2줄을 숫자·구분자·대시·화살표를 걷어낸 글자 2-gram 유사도(0.72 이상)로 묶어 3쪽 이상 반복되면 낭독에서 생략(쪽 번호 근거가 있는 가장자리만 · 문장 종결·서술어·요약:/추천 프롬프트/예시: 소제목 보존 · 두 줄 꼬리글 · 콜론 없는 단독 박스 제목(예시·꿀팁·주의·요약·핵심 요약·프롬프트 예시) 쉼 · 한 줄 한 셀 표(날짜·금액 열)와 '…표' 캡션 감지 · 화면 원문·저장본 불변) — 앱 셸은 index.html(1.63)로 갱신 */
/* v1.64: 🚨 대용량 PDF 업로드·서재 안전 강화(32MB↑ 4MB 조각 저장 · 트랜잭션 완료 기준 성공 · 남은 공간 확인 · 실패 오류 카드 · 책 목록 읽기 실패 오표시 방지·다시 시도 · 남은 책 파일 복구 · 단권 레코드·DB v4·localStorage 키 18개 그대로) — 새 캐시로 갱신하며, 설치 때 앱 셸을 HTTP 캐시가 아닌 네트워크에서 새로 받고(cache:"reload") 문서(index.html)는 network-first(cache:"no-cache")로 받아 옛 index.html과 새 캐시가 섞이지 않게 한다 — 앱 셸은 index.html(1.64)로 갱신 */
/* v1.65: 앱 안 확인창(모달) — 100MB↑ 큰 파일 확인창을 window.confirm 대신 앱 안 모달(appConfirm)로 교체 · pdfHeaderLooksValid 예외를 오류 카드·토스트로 표시 — 앱 셸은 index.html(1.65)로 갱신 */
/* v1.66: 📖 책 화면 영역 독립 확대 — 상단·하단 바는 그대로 두고 책 쪽 영역(#bookCanvasWrap)만 핀치 줌(100~350%)·두 번 탭(100↔200%)·한 손가락 이동(pan clamp) · 100% 좌우 스와이프 쪽 넘김 유지 · 확대 중 스와이프 페이지 넘김 차단 · 다음 쪽도 배율 유지 · 도구 펼치기 안 [100%] [130%] [160%] [여백 맞춤] · 우상단 반투명 복귀 칩 · my_book_settings_v1(pageZoom·autoCropMargin · 새 localStorage 키 0) — 앱 셸은 index.html(1.66)로 갱신 */
/* v1.80: 🔘 월 안전 상한 원터치 빠른 선택(30만·50만·70만·90만 자) — 설정 > Google Cloud TTS의 '이 기기의 월 안전 상한 (자)' 숫자 입력칸 바로 아래 빠른 선택 버튼 4개(#gcpCapQuick · .gcp-cap-quick-btn · data-gcp-cap 300000/500000/700000/900000 · '30만'·'50만'·'70만'·'90만') · 누르면 자판 없이 즉시 기존 setGcpMonthlyCap 저장 + #gcpCapInput 값 + #gcpUsageLine·#gcpUsageWarn + 활성 표시(aria-pressed=true) 갱신 + 토스트('월 안전 상한을 90만 자로 바꿨어요') · updateGcpCapQuickButtons · applyGcpCapQuick · 기존 숫자 입력칸 그대로 · CSS v1.80 블록만 추가 · DB·localStorage 키·EXTRACT_TEXT_VERSION 무변경) — 앱 셸은 index.html(1.80)로 갱신 */
/* v1.79: 🗣️ 대문자 IT·문서 영문 약어 TTS 발음 보정 — expandItAcronymsForTts (cleanTextForTts 안 괄호 병기 생략 뒤 1곳 · AGI→에이지아이 · API→에이피아이 · LLM→엘엘엠 · RAG→래그 · GPT→지피티 · MCP→엠씨피 · PDF→피디에프 · OCR→오씨알 · URL→유알엘 · QR→큐알 · CLI→씨엘아이 · GUI→지유아이 · UI→유아이 · UX→유엑스 · PWA→피더블유에이 · TTS→티티에스 · HTML→에이치티엠엘 · CSS→씨에스에스 · SQL→에스큐엘 · JSON→제이슨 · CSV→씨에스브이 · SDK→에스디케이 · GPU→지피유 · CPU→씨피유 · NLP→엔엘피 · SNS→에스엔에스 · FAQ→에프에이큐 · 27개 낱말 전체 비교 · 화면 원문 불변) — 앱 셸은 index.html(1.79)로 갱신 */
/* v1.78: 🖼️ 그림 캡처 속 작은 글씨·옆 상자(QR 설명) 분리 + 📖 쪽 경계 화면 넘김 타이밍 — filterPdfSmallCaptureItems · pdfAnalyzeSmallCapture(줄 높이 중앙값이 페이지에서 가장 넓은 본문 줄 높이의 0.70배 미만인 줄이 이어지는 캡처 덩어리 — 안전: 3줄 이상·작은 줄 2개 이상·24자 이상 + 높이 들쭉날쭉(최대/최소 1.2배 이상) 또는 줄 시작 제각각(0.5×본문 높이 이상 다른 시작점 3개 이상 · 흩어짐 0.8배 이상) · 작은 줄 사이 큰 조각은 0.95배 미만만 · 글자 조각 수(낱말 수)는 판정에 안 씀) · filterPdfSideBoxItems · pdfAnalyzeSideBoxes(가로 점유가 가장 긴 본문 단 [mainL, mainR] 오른쪽 0.75×글자높이 바깥 3줄 이상·폭 30% 미만·줄 시작 같은 좁은 상자) · extractPdfLinesFromItems(1단 경로 · v1.27 다단·v1.47/v1.71 표 경로는 그대로) · 설정 listenSkipArtifacts(기본 ON · 끄면 다시 뽑기 refreshAfterPdfArtifactSkipChange) · EXTRACT_TEXT_VERSION 1.55 · renderPage(keepSpeech) 반투명 화면 넘김 · fireCrossPageEarlyTurn · crossPageEarlyHeadRatio · 기기 onboundary / 글자 비율 타이머 · TTS_HEADING_PAUSE_BEFORE_MS 500→240 · AFTER 780→300(소제목 앞뒤 쉼을 마침표 수준으로 단축) · CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.78)로 갱신 */
/* v1.77: 🎧 긴 소제목 + 새 문장 접속어 '하지만' — detectGeneralHeadingLines 의 길이 상한을 문맥이 분명한 후보 줄(쪽 첫 줄·앞 줄이 문장 종결 부호로 끝남·앞/뒤 빈 줄·앞 소제목 뒤)에서 0.55배 → 0.78배(최대 32자 · 본문 줄을 가득 채운 줄은 제외)로 늘려 30자 한글 소제목까지 감지 · koLineJoinDecision 의 다음 줄 꼬리 '하지만·이어서' 는 앞 줄이 가득 찬 본문 줄일 때만 낱말 중간 이어짐(none)으로 보고, 짧은 소제목 줄 뒤에서는 공백으로 판정(새 문장 시작) · 화면 원문·저장소 구조 무변경 — 앱 셸은 index.html(1.77)로 갱신 */
/* v1.76: 🗣️ 괄호 안은 읽지 않기(TTS 전용) — stripBracketGlossesForTts: 소괄호 (…)·전각 （…） 안은 한글·숫자·한자·영문을 가리지 않고 통째로 생략(중첩 4회 · 300자 초과 짝 잃은 괄호 유지 · 앞뒤 공백·조사 정리 · 남은 글자 0이면 원문 유지) · 대괄호 [ ] 는 기존 규칙 · 설정 listenDropGloss(기본 ON) 연동 · koLocalJoinContext(삽화 옆 좁은 단락 지역 줄 폭 문맥 — joinWrappedLines·detectGeneralHeadingLines 줄 경계 판정) · 화면 원문·CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.76)로 갱신 */
/* v1.75: 🎧 소제목 감지 정교화 — ttsHeadingEndsWithLinkTail 관형어 뒤 명사 보호(어머니·고양이·카메라 …) · ttsHeadingTitleHeadShape(두 줄로 꺾인 제목 첫 줄) · isTtsChapterLabelLine(장 번호 단독 줄 01·1·1장·CHAPTER 1) · detectGeneralHeadingLines 제목 덩어리(flags 1/2) · 쪽 맨 끝 줄 소제목 인정(v1.74 쪽 경계 이어 읽기와 연동: 소제목은 다음 쪽과 잇지 않음) · 제목 → 부제목 연속 · joinWrappedLines headingFlags 2 이어 묶기 · CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.75)로 갱신 */
/* v1.74: 📖 쪽을 넘어 이어지는 문장 — isCrossPageIncompleteTail · isCrossPageContinuationHead · buildCrossPageMergedText · computeCrossPageMergePlan · prepareCrossPageMerge · beginPageSequence 합쳐 읽기(tts.sentences 스냅숏만) · onPageSpeechDone 다음 쪽 첫 문장 건너뛰기 예약 · renderPage/startPageRead 준비 · prefetchNextPageFirstChunk 건너뛴 다음 문장부터 · CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.74)로 갱신 */
/* v1.73: 🎧 일반 소제목(단독 줄) 자동 감지 + 앞뒤 쉼 — ttsGeneralHeadingShape · ttsIsGeneralHeadingLine(줄 단계 감지 registry) · detectGeneralHeadingLines · splitSentences 줄 단계 분리(headingFlags) · applyListenPolishToCleanTts '… 소제목.' · ttsPauseMs(sentence, nextSentence) 앞 500ms/뒤 780ms · buildGcpChunks·buildTtsChunks 소제목 별도 덩어리 · gcpChunkGapPauseMs 실제 휴지 · CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.73)로 갱신 */
/* v1.72: 📖 내장 텍스트층(이미 OCR된 PDF 포함) 자동 감지 — judgeTextLayer · textLayerSamplePages(앞·중·뒤 최대 7쪽 균등 샘플 · 65% 이상 글자 쪽) · probeTextLayerForBook/probeTextLayerProbes(비동기 · book.nativeText 캐시) · '✓ OCR됨' / '✅ 텍스트 있음 · 바로 읽기' 버튼 · 전체 OCR 진행률 바 숨김 · 클릭 시 appConfirm 안내(기본 그냥 읽기 · 빈 쪽만 OCR) · CSS·DB·localStorage 키 무변경 — 앱 셸은 index.html(1.72)로 갱신 */
/* v1.71: 📊 표 셀 단위 읽기 — extractPdfGridTableLines · gridTableOrderFromRows(그리드 표: 행 → 왼쪽 칸 → 오른쪽 칸 · 칸 안 줄바꿈 자연 병합) · ocrTableOrderedText(Tesseract 구조 좌표로 스캔 쪽 표 다시 만들기) · 예전 OCR 저장본(layoutV 없음)은 쪽을 열 때 한 번 더 인식 · 표 읽기 순서 · extractPdfTableLines(v1.47) 결과는 그대로 — 앱 셸은 index.html(1.71)로 갱신 */
/* v1.70: 🧱 실사용 검증 버그 5건 — ① 표 구조 일관성 가드(v1.47 extractPdfTableLines 뒤): 행 간격이 글자 높이의 8배를 넘거나(다른 블록) · 안쪽 행 간격이 보통의 3배를 넘거나 · 두 행이 1.1배보다 좁거나 · 왼쪽 열 폭이 본문 폭 10% 미만이거나 · 왼쪽 열 시작점이 1.2배 넘게 흔들리면 가짜 표로 보고 표 경로를 버림 · ② 반복 머리글(v1.62)을 빼기 전 원본 줄 기준 가장자리로만 쪽 번호·머리글을 지움(밀려 올라온 첫 장소 제목 보존) · ③ 1단 경로의 단독 숫자 줄 삭제는 원본 가장자리(12%)에 홀로 놓인 숫자 줄만(회전 문서의 '14'·'29'·'1/2/3' 보존) · ④ cleanTextForTts 전용 stripLatexNoiseTokensForTts($\fraac}$ · \ac}$ 같은 LaTeX성 OCR 쓰레기 토큰 제거) · ⑤ '맞춤' 버튼(fitToPage)이 페이지 확대 배율(v1.66)도 100%로 초기화 · 화면 원문·OCR 저장본·요약·CSS·DB v4·localStorage 키 19개 그대로 */
/* v1.69: 🧭 다단 본문 표 오인 가드 — index.html extractPdfTableLines 가 (①) 한 행 묶음이 평균 5줄 이상 단락을 품거나 (②) 한 칸이 150자 이상이거나 (③) 표로 잡은 영역 바깥 줄이 12줄 이상이고 그중 좌·우 두 덩어리(2단 본문 · 빈틈 ≥ max(8pt, 1.2×글자높이))가 6줄 이상·20% 이상이면 표 경로를 버리고, extractPdfLinesFromItems 는 다단(v1.27) 감지가 통과한 쪽을 표보다 먼저 읽는다(원문 1단 순서 폴백 · 진짜 표는 그대로) — 앱 셸은 index.html(1.69)로 갱신 */
/* v1.68: 🔊 TTS 말줄임표·목차 점선 잡음 제거 — index.html cleanTextForTts 전용 normalizeEllipsisAndLeaderDotsForTts(목차 점선 리더 ・・・ … ⋯⋯ ... → ", " · 문장 끝 말줄임표 → "." · 점만 있는 줄 버림) — 앱 셸은 index.html(1.68)로 갱신 */
/* v1.67: 🛡️ 오프라인 우선(Cache-First · Stale-While-Revalidate) Service Worker — 주 서버가 404·5xx·오프라인·정지여도 이미 설치한 사용자는 앱을 100% 그대로 연다
   · index.html 내비게이션·앱 정적 자산(JS/CSS/아이콘/vendor)은 캐시에 정상 응답이 있으면 즉시 반환하고, 뒤에서 네트워크로 재검증(Stale-While-Revalidate)
   · 캐시 갱신은 res.ok && res.status === 200 인 정상 응답만(HTML 은 Content-Type text/html + 정상 길이 + 앱 마커 확인) — 404·5xx·네트워크 오류 응답으로 기존 정상 캐시를 덮어쓰거나 지우지 않는다
   · activate 는 새 캐시에 index.html·앱 셸이 모두 정상으로 들어 있을 때만 이전 my-book-app-* 캐시의 자산을 새 캐시로 옮긴 뒤 정리 — 다른 앱 캐시(my-toeic-app 등)는 건드리지 않는다
   · version.json · sw.js 는 캐시하지 않고 네트워크로 그대로 통과(앱의 주 서버 상태·버전 확인용) — 앱 셸은 index.html(1.70)로 갱신 */
const CACHE_NAME = "my-book-app-v81";
const CACHE_PREFIX = "my-book-app-";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
  "./vendor/pdfjs/3.11.174/pdf.min.js",
  "./vendor/pdfjs/3.11.174/pdf.worker.min.js",
  "./vendor/jsqr/1.4.0/jsQR.js",
];
const SCOPE_PATH = new URL("./", self.location).pathname;
const INDEX_URL = new URL("./index.html", self.location).href;
const HTML_MIN_CHARS = 50000;            /* 정상 index.html(~1MB)보다 넉넉히 낮추되 오류·안내 페이지(수 KB)는 걸러 내는 최소 길이 */
const HTML_MARKER_A = "window.__myBookApp";
const HTML_MARKER_B = "my-book-app";

function isHealthyResponse(res) {
  try { return !!res && res.ok === true && res.status === 200; } catch (e) { return false; }
}
function isHtmlResponse(res) {
  try { return (res.headers.get("content-type") || "").toLowerCase().indexOf("text/html") >= 0; } catch (e) { return false; }
}
function isHealthyHtmlBody(text) {
  if (typeof text !== "string") return false;
  if (text.length < HTML_MIN_CHARS) return false;
  if (text.indexOf(HTML_MARKER_A) < 0) return false;
  if (text.indexOf(HTML_MARKER_B) < 0) return false;
  return true;
}
function openOwnCache() {
  return caches.open(CACHE_NAME).catch(function () { return null; });
}
async function shellLooksValid(cache) {
  if (!cache) return false;
  try {
    const res = await cache.match(INDEX_URL);
    if (!isHealthyResponse(res) || !isHtmlResponse(res)) return false;
    const text = await res.text();
    return isHealthyHtmlBody(text);
  } catch (e) { return false; }
}
async function migrateOldBookCaches(cacheNow) {
  let keys = [];
  try { keys = (await caches.keys()).filter(function (k) { return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME; }); } catch (e) { keys = []; }
  for (let i = 0; i < keys.length; i++) {
    try {
      const old = await caches.open(keys[i]);
      const reqs = await old.keys();
      for (let j = 0; j < reqs.length; j++) {
        const r = reqs[j];
        if (r.url === INDEX_URL) continue;  /* 옛 index.html 이 새 index.html 을 덮지 않게 */
        let has = null;
        try { has = await cacheNow.match(r); } catch (eM) { has = null; }
        if (has) continue;
        let res = null;
        try { res = await old.match(r); } catch (eR) { res = null; }
        if (isHealthyResponse(res)) { try { await cacheNow.put(r, res); } catch (eP) { /* 무시 */ } }
      }
    } catch (e) { /* 옛 캐시 하나를 못 읽어도 나머지 진행 */ }
  }
  for (let i = 0; i < keys.length; i++) { try { await caches.delete(keys[i]); } catch (e) { /* 무시 */ } }
}
function putOwnCache(key, res) {
  return caches.open(CACHE_NAME).then(function (cache) { return cache.put(key, res); }).catch(function () { /* 용량·일시 오류에도 기존 캐시는 그대로 */ });
}

self.addEventListener("install", function (event) {
  event.waitUntil((async function () {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL.map(function (u) {
      try { return new Request(u, { cache: "reload" }); } catch (e) { return u; }
    }));
    /* 새 캐시의 index.html 이 정상인지 확인 — 아니면 설치를 실패시켜 옛 정상 캐시·서비스 워커를 지킨다 */
    if (!(await shellLooksValid(cache))) throw new Error("shell invalid");
    await self.skipWaiting();
  })());
});

self.addEventListener("activate", function (event) {
  event.waitUntil((async function () {
    try {
      const cache = await openOwnCache();
      const ok = await shellLooksValid(cache);
      if (ok) await migrateOldBookCaches(cache);   /* 새 캐시가 정상일 때만 옛 자산을 옮기고 정리 — 아니면 아무것도 지우지 않는다 */
    } catch (e) { /* 어떤 의심스러운 상황에서도 옛 캐시를 지우지 않는다 */ }
    try { await self.clients.claim(); } catch (e) { /* 무시 */ }
  })());
});

/* 같은 출처 앱 자산을 네트워크에서 받아 '정상 응답'일 때만 캐시에 반영한다 */
async function fetchAndRevalidate(req, url, isNavigate, cacheKey) {
  let fetchReq = req;
  try {
    fetchReq = new Request(req.url, { cache: "no-cache", credentials: "same-origin" });
  } catch (e) { fetchReq = req; }
  const res = await fetch(fetchReq);
  if (!isHealthyResponse(res)) return res;   /* 404·5xx·opaque 등 — 그대로 돌려주기만 하고 캐시는 건드리지 않는다 */
  const html = isNavigate || isHtmlResponse(res);
  if (html) {
    if (!isHtmlResponse(res)) return res;    /* HTML 요청인데 HTML 이 아니면 캐시하지 않는다 */
    let body = "";
    try { body = await res.clone().text(); } catch (e) { return res; }
    if (!isHealthyHtmlBody(body)) return res; /* 정상 길이·앱 마커 확인 실패(점검·오류 페이지) → 캐시 갱신 안 함 */
    await putOwnCache(isNavigate ? INDEX_URL : cacheKey, res.clone());
    return res;
  }
  if (res.type && res.type !== "basic" && res.type !== "default") return res;
  await putOwnCache(cacheKey, res.clone());
  return res;
}

async function findHealthyCached(cache, cacheKey, isNavigate, url) {
  let hit = null;
  if (cache) {
    try { hit = await cache.match(cacheKey); } catch (e) { hit = null; }
  }
  if (hit && isHealthyResponse(hit) && (!isNavigate || isHtmlResponse(hit))) return hit;
  /* 현재 캐시에 없으면 이전 my-book-app-* 캐시라도 정상 사본이 있으면 쓴다(전환 중 안전망) */
  let keys = [];
  try { keys = await caches.keys(); } catch (e) { keys = []; }
  for (let i = 0; i < keys.length; i++) {
    if (keys[i].indexOf(CACHE_PREFIX) !== 0 || keys[i] === CACHE_NAME) continue;
    try {
      const c = await caches.open(keys[i]);
      const old = await c.match(cacheKey);
      if (old && isHealthyResponse(old) && (!isNavigate || isHtmlResponse(old))) return old;
    } catch (e) { /* 무시 */ }
  }
  /* 내비게이션은 검색어(?cb=...)가 달라도 앱 셸 index.html 을 찾는다 */
  if (isNavigate) {
    try {
      const idx = await caches.match(INDEX_URL);
      if (idx && isHealthyResponse(idx) && isHtmlResponse(idx)) return idx;
    } catch (e) { /* 무시 */ }
  }
  return null;
}

function offlineDocumentResponse() {
  const html = '<!DOCTYPE html><html lang="ko"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width, initial-scale=1">' +
    '<title>내 책 읽기 · 요약</title></head><body style="margin:0;padding:32px 20px;font-family:system-ui,sans-serif;background:#101114;color:#e5e7eb;text-align:center">' +
    '<h1 style="font-size:18px">📡 오프라인 상태예요</h1><p style="font-size:14px;line-height:1.6">이 기기에 앱을 한 번 설치(온라인으로 열기)하면 인터넷이 없어도 계속 열 수 있어요. 연결된 뒤 다시 열어 주세요.</p></body></html>';
  return new Response(html, { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } });
}

self.addEventListener("fetch", function (event) {
  const req = event.request;
  if (req.method !== "GET") return;
  let url = null;
  try { url = new URL(req.url); } catch (e) { return; }
  /* 외부(CDN Tesseract.js·CMap·pdf.js 폴백, Gemini API·TTS) 요청은 캐시하지 않고 그대로 통과 */
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;
  /* 주 서버 상태·버전 확인(version.json)과 서비스 워커 스크립트 자체는 캐시하지 않고 네트워크로 통과 */
  if (url.pathname === SCOPE_PATH + "version.json" || url.pathname === SCOPE_PATH + "sw.js") return;

  const isNavigate = req.mode === "navigate" || (req.headers.get("accept") || "").toLowerCase().indexOf("text/html") >= 0;
  const cacheKey = isNavigate ? INDEX_URL : req;

  /* 네트워크 재검증은 지금 바로 시작 — 캐시가 있으면 기다리지 않고 그대로 돌려주고, 이 요청은 뒤에서 캐시만 갱신한다 */
  const networkPromise = fetchAndRevalidate(req, url, isNavigate, cacheKey);
  try { event.waitUntil(networkPromise.then(function () {}, function () {})); } catch (e) { /* 무시 */ }

  event.respondWith((async function () {
    const cache = await openOwnCache();
    const cached = await findHealthyCached(cache, cacheKey, isNavigate, url);
    if (cached) return cached;   /* Cache-First — 주 서버가 404·5xx·오프라인·정지여도 캐시로 즉시 */
    try {
      const fresh = await networkPromise;
      if (fresh) return fresh;
    } catch (e) { /* 네트워크 오류 → 아래 폴백 */ }
    if (isNavigate) {
      try { const idx = await caches.match(INDEX_URL); if (idx) return idx; } catch (e) { /* 무시 */ }
      return offlineDocumentResponse();
    }
    return new Response("offline", { status: 503, statusText: "Offline" });
  })());
});
