/* PWA + Firebase Messaging service worker for GitHub Pages project path */
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-app-compat.js");
importScripts("https://www.gstatic.com/firebasejs/10.12.2/firebase-messaging-compat.js");

const CACHE_NAME = "nahnu-muslimoon-shell-v1";
const BASE_URL = self.registration.scope;
const SHELL_URLS = [
  BASE_URL,
  new URL("index.html", BASE_URL).href,
  new URL("manifest.json", BASE_URL).href,
  new URL("icon-192.png", BASE_URL).href,
  new URL("icon-512.png", BASE_URL).href
];

self.addEventListener("install", event => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then(cache => cache.addAll(SHELL_URLS))
      .then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", event => {
  event.waitUntil(
    caches.keys()
      .then(keys => Promise.all(keys.filter(k => k !== CACHE_NAME).map(k => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", event => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  const base = new URL(BASE_URL);
  if (url.origin !== base.origin || !url.pathname.startsWith(base.pathname)) return;

  const isAppShell = request.mode === "navigate" ||
    SHELL_URLS.includes(url.href);
  if (!isAppShell) return;

  event.respondWith(
    fetch(request).then(response => {
      if (response && response.ok) {
        const copy = response.clone();
        caches.open(CACHE_NAME).then(cache => cache.put(request, copy));
      }
      return response;
    }).catch(() =>
      caches.match(request).then(cached => cached || caches.match(BASE_URL))
    )
  );
});

/* Firebase Messaging background support is enabled when valid web app
   Firebase config is provided in the page and Web Push VAPID key is set. */
try {
  const firebaseConfig = {
    apiKey: "AIzaSyBkWpAOmrD5BblHeTlhFNJTsKzXPcZYdF8",
    authDomain: "youo-605d2.firebaseapp.com",
    projectId: "youo-605d2",
    messagingSenderId: "375378116313"
  };
  firebase.initializeApp(firebaseConfig);
  const messaging = firebase.messaging();
  messaging.onBackgroundMessage(payload => {
    const title = (payload.notification && payload.notification.title) || "نَحْنُ مُسْلِمُونَ";
    const options = {
      body: (payload.notification && payload.notification.body) || "لديك إشعار جديد",
      icon: new URL("icon-192.png", BASE_URL).href,
      badge: new URL("icon-192.png", BASE_URL).href,
      data: payload.data || {}
    };
    self.registration.showNotification(title, options);
  });
} catch (e) {
  /* Offline shell still works even if Firebase messaging is not configured. */
}

self.addEventListener("notificationclick", event => {
  event.notification.close();
  event.waitUntil(clients.openWindow(BASE_URL));
});
