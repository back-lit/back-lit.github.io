// Keeps this page, and the covers it has shown, for when there is no connection. The network always goes first for the page itself.
const PAGE = 'page-c00e668cee81b128', COVER = /^https:\/\/shared\.akamai\.steamstatic\.com\/store_item_assets\/steam\/apps\/\d+\/library_600x900\.jpg$/
addEventListener('install', e => { skipWaiting(); e.waitUntil(caches.open(PAGE).then(c => c.addAll(['./', 'hanken_grotesk.woff2', 'anton.woff2', 'icon.png', 'app.webmanifest'].map(u => new Request(u, { cache: 'reload' }))))) })
addEventListener('activate', e => e.waitUntil(caches.keys().then(all => Promise.all(all.filter(n => n !== PAGE && n !== 'covers').map(n => caches.delete(n)))).then(() => clients.claim())))
const fresh = async request => { const late = new AbortController(), t = setTimeout(() => late.abort(), 6000); try { return await fetch(request, { signal: late.signal }) } finally { clearTimeout(t) } }
const cover = async request => {
  const kept = await caches.open('covers'), had = await kept.match(request.url); if (had) return had
  try { const r = await fetch(request.url, { mode: 'cors', credentials: 'omit', referrerPolicy: 'no-referrer' }); if (r.ok) { await kept.put(request.url, r.clone()); const all = await kept.keys(); if (all.length > 400) await Promise.all(all.slice(0, 50).map(k => kept.delete(k))) } return r } catch (e) { return fetch(request) }
}
addEventListener('fetch', e => {
  const url = new URL(e.request.url); if (e.request.method !== 'GET') return
  if (COVER.test(url.href)) return e.respondWith(cover(e.request))
  if (url.origin !== location.origin) return
  if (e.request.mode === 'navigate') e.respondWith(fresh(e.request).catch(async x => await caches.match('./') || Promise.reject(x)))
  else e.respondWith(fetch(e.request).catch(async x => await caches.match(e.request) || Promise.reject(x)))
})
