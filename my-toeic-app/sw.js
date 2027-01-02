/* my-toeic-app 오프라인 앱 셸 서비스 워커 — v1.59: 캐시 이름 v60(앱 안 pdf.js CMap 지원 — 한국어 등 CJK PDF 글자층은 index.html 에 있음) · v1.58: 캐시 이름 v59(앱 안 교재 보기·오늘 단어 중지·이어듣기는 index.html 에 있음) · v1.56: 캐시 이름 v57(앱 안 Part 6 빈칸 정답 표시·보기 2단 문항 번호 매칭 수정은 index.html 에 있음) · v1.55: 캐시 이름 v56(앱 안 교재 보기 '표지' 메뉴·교재 읽기 고급 음성 연결은 index.html 에 있음) · v1.54: 캐시 이름 v55(앱 안 📅 학습 시작일 날짜 칸 정렬 수정은 index.html 에 있음) · v1.53: 캐시 이름 v54(앱 안 🔑 키 발급 안내·글자 제한·월 사용량 한도는 index.html 에 있음) · v1.52: 캐시 이름 v53(앱 안 고급 음성 Chirp 3: HD 는 index.html 에 있음) · v1.51: 캐시 우선(Cache-First)(앱 안 🔁 반복 듣기는 index.html 에 있음) · v1.50: 캐시 우선(Cache-First) + 안전한 백그라운드 갱신
   - 같은 출처(내비게이션 = index.html · 아이콘 · manifest · 사용설명서 그림/PDF)와 PDF 보기 도구(pdf.js, cdnjs 정적 2개 파일)만 캐시한다.
   - 캐시에 정상 응답이 있으면 즉시 반환 → 주 서버가 404·5xx·오프라인·정지 상태여도 이미 설치한 기기에서는 앱이 그대로 열리고 단어·문제·PDF 보기를 계속한다.
   - 백그라운드 재검증(Stale-While-Revalidate)은 res.ok && res.status === 200 (HTML 은 text/html) 일 때만 캐시를 바꾼다.
     404·5xx·네트워크 오류 응답으로는 기존의 정상 캐시를 절대 덮어쓰지 않는다.
   - 설치(install)는 APP_SHELL 을 하나씩 200 OK 인지 확인하며 새 캐시에 넣고, 하나라도 실패하면 설치는 실패한다(옛 캐시·옛 서비스 워커가 그대로 남음).
   - 서버 상태(응답 200 인지 404/5xx/오프라인인지)를 열린 창에 알려 앱 아래 상태 배너가 켜지게 한다.
   - 외부 CDN(Tesseract.js·언어 모델)·TTS·사전/번역 API 요청은 가로채지 않고 그대로 통과시킨다.
   - v1.47: 사용설명서 이미지(guide/*.jpg)·PDF 는 앱 셸 프리캐시에 넣지 않고 열 때만 런타임 캐시 · v1.48 문구 정비 · v1.49 교재 확대는 index.html 에 있음 */
const CACHE_NAME = "my-toeic-app-v60";
const CACHE_PREFIX = "my-toeic-app-";
const APP_SHELL = [
  "./",
  "./index.html",
  "./manifest.webmanifest",
  "./icons/icon-192.png",
  "./icons/icon-512.png",
];
const INDEX_URL = new URL("./index.html", self.location).href;
const NET_CHECK_PARAM = "__mytoeic_net_check";
const VENDOR_URLS = [
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js",
  "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js",
];

function isGoodResponse(res, requireHtml) {
  if (!res) return false;
  if (!res.ok || res.status !== 200) return false;
  var ct = "";
  try { ct = String(res.headers.get("content-type") || "").toLowerCase(); } catch (e) { ct = ""; }
  if (requireHtml) return ct.indexOf("text/html") !== -1;
  // 200 이어도 text/html 이면 404 안내 페이지 같은 '가짜 정상 응답'일 수 있으므로 자산 캐시에는 쓰지 않는다
  return ct.indexOf("text/html") === -1;
}

function isSameOrigin(urlStr) {
  try { return new URL(urlStr).origin === self.location.origin; } catch (e) { return false; }
}

function notifyClients(online, status) {
  var msg = { type: "my-toeic-net", online: !!online, status: status || 0, at: Date.now() };
  self.clients.matchAll({ type: "window", includeUncontrolled: true }).then(function (list) {
    for (var i = 0; i < list.length; i++) {
      try { list[i].postMessage(msg); } catch (e) { /* 무시 */ }
    }
  }).catch(function () { });
}

/* 설치 — 200 OK 를 확인한 응답만 새 캐시에 넣는다. 실패하면 install 이 실패해 옛 캐시·옛 서비스 워커가 그대로 남는다. */
function precache() {
  return caches.open(CACHE_NAME).then(function (cache) {
    return Promise.all(APP_SHELL.map(function (u) {
      var requireHtml = (u === "./" || u === "./index.html");
      return fetch(new Request(u, { cache: "no-store" })).then(function (res) {
        if (!isGoodResponse(res, requireHtml)) throw new Error("precache failed " + u + " " + (res ? res.status : 0));
        return cache.put(u, res.clone());
      });
    }));
  });
}

self.addEventListener("install", function (event) {
  event.waitUntil(
    precache()
      .then(function () { return self.skipWaiting(); })
  );
});

/* 활성화 — 이 앱(my-toeic-app)의 옛 캐시만 지운다. 같은 출처의 다른 앱(my-book-app 등) 캐시는 건드리지 않는다. */
self.addEventListener("activate", function (event) {
  event.waitUntil(
    caches.keys()
      .then(function (keys) {
        return Promise.all(keys.filter(function (k) {
          return k.indexOf(CACHE_PREFIX) === 0 && k !== CACHE_NAME;
        }).map(function (k) { return caches.delete(k); }));
      })
      .then(function () { return self.clients.claim(); })
  );
});

function offlineFallbackResponse() {
  return new Response(
    '<!DOCTYPE html><html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>오프라인</title></head><body style="font-family:sans-serif;padding:24px;line-height:1.6"><h1>오프라인 상태예요</h1><p>인터넷에 연결한 뒤 다시 열어 주세요. 한 번이라도 정상적으로 연 기기에서는 오프라인 모드로 계속 공부할 수 있어요.</p></body></html>',
    { status: 200, headers: { "Content-Type": "text/html; charset=utf-8" } }
  );
}

/* HTML(index.html) 재검증 — 200 OK + text/html 일 때만 캐시를 바꾼다. 실패하면 서버 상태만 알린다. */
function revalidateHtml(reqUrl, cache) {
  return fetch(new Request(reqUrl, { cache: "no-store" })).then(function (res) {
    if (isGoodResponse(res, true)) {
      return cache.put(INDEX_URL, res.clone()).then(function () { notifyClients(true, 200); });
    }
    notifyClients(false, res ? res.status : 0);
  }).catch(function () {
    notifyClients(false, 0);
  });
}

/* 캐시 우선 내비게이션 — 캐시에 있으면 즉시 반환하고 백그라운드에서 재검증한다. */
function handleHtml(event, req) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(INDEX_URL).then(function (cached) {
      if (cached) {
        event.waitUntil(revalidateHtml(req.url, cache));
        return cached;
      }
      return fetch(new Request(req.url, { cache: "no-store" })).then(function (res) {
        if (isGoodResponse(res, true)) {
          cache.put(INDEX_URL, res.clone()).catch(function () { });
          notifyClients(true, 200);
          return res;
        }
        notifyClients(false, res ? res.status : 0);
        return res;
      }).catch(function () {
        notifyClients(false, 0);
        return offlineFallbackResponse();
      });
    });
  });
}

/* 자산 재검증 — 200 OK 일 때만 교체. 실패해도 기존 캐시를 지우지 않고, 성공했을 때만 '온라인'을 알린다. */
function revalidateAsset(req, cache) {
  return fetch(new Request(req.url, { cache: "no-store" })).then(function (res) {
    if (isGoodResponse(res, false)) {
      return cache.put(req, res.clone()).then(function () {
        if (isSameOrigin(req.url)) notifyClients(true, 200);
      });
    }
  }).catch(function () { });
}

/* 캐시 우선 자산 — 캐시에 있으면 즉시 반환하고 백그라운드에서 재검증한다. */
function handleAsset(event, req) {
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(req, { ignoreVary: true }).then(function (cached) {
      if (cached) {
        event.waitUntil(revalidateAsset(req, cache));
        return cached;
      }
      return fetch(req).then(function (res) {
        if (isGoodResponse(res, false)) {
          cache.put(req, res.clone()).catch(function () { });
          if (isSameOrigin(req.url)) notifyClients(true, 200);
        }
        return res;
      }).catch(function () {
        return new Response("offline", { status: 503, statusText: "Offline" });
      });
    });
  });
}

/* 외부 pdf.js(pdf.min.js · pdf.worker.min.js) — script 태그 요청은 no-cors 라서 상태를 알 수 없으므로
   CORS 로 한 번 더 받아(200 OK + 비어 있지 않은 JS) 캐시에 넣고, 이후에는 캐시에서 바로 돌려준다. */
function fetchVendor(url) {
  return fetch(new Request(url, { mode: "cors", credentials: "omit", cache: "no-store" }));
}

function revalidateVendor(url, cache) {
  return fetchVendor(url).then(function (res) {
    if (isGoodResponse(res, false)) return cache.put(url, res.clone());
  }).catch(function () { });
}

function handleVendor(event, req) {
  var url = req.url.split("#")[0];
  return caches.open(CACHE_NAME).then(function (cache) {
    return cache.match(url, { ignoreVary: true }).then(function (cached) {
      if (cached) {
        event.waitUntil(revalidateVendor(url, cache));
        return cached;
      }
      return fetchVendor(url).then(function (res) {
        if (isGoodResponse(res, false)) cache.put(url, res.clone()).catch(function () { });
        return res;
      }).catch(function () {
        return new Response("", { status: 503, statusText: "Offline" });
      });
    });
  });
}

self.addEventListener("fetch", function (event) {
  var req = event.request;
  if (req.method !== "GET") return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }

  if (url.origin === self.location.origin) {
    // 앱의 서버 상태 확인 — 캐시를 쓰지 않고 네트워크 응답을 그대로 돌려준다(캐시 저장 안 함).
    if (url.searchParams && url.searchParams.get(NET_CHECK_PARAM) !== null) {
      event.respondWith(
        fetch(new Request(req.url, { cache: "no-store" })).catch(function () {
          return new Response("offline", { status: 503, statusText: "Offline" });
        })
      );
      return;
    }
    // 부분 요청(Range)은 캐시하지 않고 그대로 통과
    var range = "";
    try { range = req.headers.get("range") || ""; } catch (eR) { range = ""; }
    if (range) return;
    var accept = "";
    try { accept = req.headers.get("accept") || ""; } catch (eA) { accept = ""; }
    var isHtml = req.mode === "navigate" || accept.indexOf("text/html") !== -1;
    if (isHtml) { event.respondWith(handleHtml(event, req)); return; }
    event.respondWith(handleAsset(event, req));
    return;
  }

  // 외부: PDF 보기 도구(pdf.js) 정적 스크립트만 캐시 우선 — 오프라인에서도 이미 본 교재 PDF를 계속 연다.
  // 나머지(Tesseract.js·언어 모델·Google TTS·사전·번역 API)는 가로채지 않고 그대로 통과.
  if (VENDOR_URLS.indexOf(url.origin + url.pathname) === -1) return;
  event.respondWith(handleVendor(event, req));
});
