/* 魚路 Fishway service worker：等 App 冇網都開到。
 * 只係將網站本身嘅檔案（HTML、JS、CSS、圖、字型）儲喺部機嘅瀏覽器快取。
 * 唔會傳任何資料出去，亦唔會碰學生入嘅資料（嗰啲喺 localStorage）。 */
const VERSION = "v1";
const PAGES = `fishway-pages-${VERSION}`;
const ASSETS = `fishway-assets-${VERSION}`;
const FONTS = `fishway-fonts-${VERSION}`;
const KEEP = [PAGES, ASSETS, FONTS];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(PAGES)
      .then((c) => c.addAll(["/", "/manifest.webmanifest", "/brand/icon-192.png", "/brand/fishway-mark.svg"]))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k.startsWith("fishway-") && !KEEP.includes(k)).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  );
});

async function trim(name, max) {
  const c = await caches.open(name);
  const keys = await c.keys();
  for (let i = 0; i < keys.length - max; i++) await c.delete(keys[i]);
}

async function put(name, req, res, max) {
  if (!res || (!res.ok && res.type !== "opaque")) return;
  const c = await caches.open(name);
  await c.put(req, res);
  if (max) trim(name, max);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);

  // 頁面：有網就攞最新，冇網就用上次嘅 App
  if (req.mode === "navigate") {
    e.respondWith(
      fetch(req)
        .then((res) => { const copy = res.clone(); e.waitUntil(put(PAGES, "/", copy)); return res; })
        .catch(async () => (await caches.match(req)) || (await caches.match("/")) || Response.error()),
    );
    return;
  }

  // 打包咗嘅 JS／CSS（檔名有 hash，唔會變）：快取優先
  if (url.origin === location.origin && url.pathname.startsWith("/assets/")) {
    e.respondWith(
      caches.match(req).then((hit) => hit || fetch(req).then((res) => { const copy = res.clone(); e.waitUntil(put(ASSETS, req, copy, 80)); return res; })),
    );
    return;
  }

  // 字型（Google Fonts）同網站其他檔案（圖、manifest）：先用快取，背景再更新
  const font = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (font || url.origin === location.origin) {
    const name = font ? FONTS : PAGES;
    e.respondWith(
      caches.match(req).then((hit) => {
        const net = fetch(req).then((res) => { const copy = res.clone(); e.waitUntil(put(name, req, copy, font ? 150 : 60)); return res; });
        if (hit) { e.waitUntil(net.catch(() => {})); return hit; }
        return net;
      }),
    );
  }
});
