/* 오프라인 앱 셸 서비스 워커 — 같은 출처만 캐시(네트워크 우선), 외부 CDN(pdf.js·Tesseract.js/언어 모델)·TTS·사전/번역 API 요청은 가로채지 않음 · v1.47: 사용설명서 이미지(guide/*.jpg)·PDF 는 앱 셸 프리캐시에 넣지 않고 열 때만 네트워크 → 런타임 캐시 · v1.48: 사용설명서·화면 문구 쉬운 우리말 정비(기능·캐시 구조 무변경) */
/* v1.49: 📖 교재 보기 화면 영역 독립 확대 — 상단 머리글·도구 줄·탭 바는 그대로 두고 교재 쪽 영역(#bookCanvasWrap · 정답지·해설지·단어장 PDF 쪽 포함)만 핀치 줌(100~350%)·두 번 탭(100↔200%)·한 손가락 이동(pan clamp) · 100% 좌우 스와이프로 이전/다음 쪽 · 확대 중 스와이프 쪽 넘김 차단 · 다음 쪽도 배율 유지 · 교재 쪽 위 한 줄 [100%] [130%] [160%] [여백 맞춤] · 우상단 반투명 복귀 칩 · my_toeic_state_v1.settings(pageZoom·autoCropMargin · 새 localStorage 키 0 · 교재 교체 시 100% 초기화) — 앱 셸은 index.html(1.49)로 갱신 */
const CACHE_NAME = "my-toeic-app-v50";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (event) => {
  const req = event.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  // 외부(CDN pdf.js, Google TTS, 예문 사전·Google 번역) 요청은 캐시하지 않고 그대로 통과
  if (url.origin !== self.location.origin) return;

  event.respondWith(
    fetch(req)
      .then((res) => {
        if (res && res.ok && res.type === "basic") {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(req, copy)).catch(() => {});
        }
        return res;
      })
      .catch(() =>
        caches.match(req).then((hit) => {
          if (hit) return hit;
          if (req.mode === "navigate") return caches.match("./index.html");
          return new Response("offline", { status: 503, statusText: "Offline" });
        })
      )
  );
});
