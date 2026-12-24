// Works offline after the first visit. build.sh replaces @@VERSION@@, so every new build gets a fresh cache.
const PREFIX = 'vignette-', CACHE = PREFIX + '@@VERSION@@';
const L = 'lib/flashraw/';
const CORE = ['./', 'manifest.webmanifest', 'icons/icon-192.png', 'icons/apple-touch-icon.png'];
// the camera RAW decoder is about 4 MB: fetched after install, so a slow connection cannot block the app itself
const RAW = ['browser.js', 'core.js', 'errors.js', 'flashraw_bindgen.js', 'flashraw_simd.wasm', 'threads.js', 'worker-entry.browser.js', 'worker-protocol.js', 'worker.browser.js'].map(f => L + f);
self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(CORE.map(u => new Request(u, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  // only this app's old caches: other apps share this web address
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith(PREFIX) && k !== CACHE).map(k => caches.delete(k))))
    .then(() => self.clients.claim()));
});
// the page asks for this once it is up
self.addEventListener('message', e => {
  if (e.data === 'cache-raw') e.waitUntil(caches.open(CACHE).then(async c => { for (const u of RAW) if (!await c.match(u)) await c.add(u); }).catch(() => {}));
});
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  const own = u.origin === location.origin && r.url.startsWith(self.registration.scope);
  const font = /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
  if (!own && !font) return;
  e.respondWith((async () => {
    const c = await caches.open(CACHE), hit = await c.match(r.mode === 'navigate' ? './' : r);
    if (hit) return hit;
    const res = await fetch(r);
    if (res.ok || res.type === 'opaque') c.put(r, res.clone()).catch(() => {});
    return res;
  })());
});
