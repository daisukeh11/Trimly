const cacheName = "trimly:" + self.registration.scope + ":2";
self.addEventListener("install", event => {
  event.waitUntil(caches.open(cacheName).then(cache =>
    cache.addAll(["./index.html", "./manifest.webmanifest", "./icons/mint-192.png", "./icons/mint-512.png"])
  ));
});
self.addEventListener("activate", event => {
  const prefix = "trimly:" + self.registration.scope + ":";
  event.waitUntil(caches.keys().then(names => Promise.all(
    names.filter(name => name.startsWith(prefix) && name !== cacheName).map(name => caches.delete(name))
  )));
});
self.addEventListener("fetch", event => {
  if (event.request.mode !== "navigate") return;
  const url = new URL(event.request.url);
  if (![self.registration.scope, new URL("index.html", self.registration.scope).href].includes(url.href)) return;
  event.respondWith((async () => {
    const cache = await caches.open(cacheName);
    try {
      const response = await fetch(event.request);
      if (response.ok) await cache.put("./index.html", response.clone());
      return response;
    } catch { return await cache.match("./index.html") || Response.error(); }
  })());
});
self.addEventListener("push", event => {
  event.waitUntil(self.registration.showNotification("Trimly", {
    body:"今日の体重と運動を記録する時間です。", tag:"trimly-daily", icon:"./icons/mint-192.png"
  }));
});
self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(new URL("./index.html", self.registration.scope).href));
});
