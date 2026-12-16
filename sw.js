const CACHE_NAME = "haru-sky-v11";
const PRECACHE_URLS = ["./", "./index.html", "./manifest.json", "./icon-192.png", "./icon-512.png"];
self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE_NAME).then((c) => c.addAll(PRECACHE_URLS)).then(() => self.skipWaiting()).catch(() => self.skipWaiting()));
});
self.addEventListener("activate", (e) => {
  e.waitUntil(caches.keys().then((ks) => Promise.all(ks.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  e.respondWith(
    fetch(e.request).then((r) => {
      if (r && r.ok && r.type === "basic") {
        const cp = r.clone();
        caches.open(CACHE_NAME).then((c) => c.put(e.request, cp));
      }
      return r;
    }).catch(() => caches.match(e.request).then((c) => c || (e.request.mode === "navigate" ? caches.match("./index.html") : Response.error())))
  );
});
self.addEventListener("notificationclick", (e) => {
  e.notification.close();
  e.waitUntil(clients.matchAll({ type: "window", includeUncontrolled: true }).then((ls) => {
    for (const c of ls) if ("focus" in c) return c.focus();
    if (clients.openWindow) return clients.openWindow("./");
  }));
});
