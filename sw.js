const CACHE_NAME = 'pvc-inventory-shell-v4'

self.addEventListener('install', event => {
    event.waitUntil(caches.open(CACHE_NAME).then(cache => cache.add('./')))
    self.skipWaiting()
})

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys().then(keys => Promise.all(keys
            .filter(key => key.startsWith('pvc-inventory-shell-') && key !== CACHE_NAME)
            .map(key => caches.delete(key))))
    )
    self.clients.claim()
})

self.addEventListener('fetch', event => {
    const request = event.request
    const url = new URL(request.url)
    if (request.method !== 'GET' || url.origin !== self.location.origin || url.pathname.endsWith('/sw.js')) return

    const laTrangChinh = request.mode === 'navigate' || request.headers.get('accept')?.includes('text/html')
    event.respondWith(laTrangChinh ? taiTrangChinh(request) : taiTaiNguyen(request))
})

async function taiTrangChinh(request)
{
    const cache = await caches.open(CACHE_NAME)
    try {
        const response = await fetch(new Request(request, {cache: 'no-cache'}))
        if (response.ok) await cache.put('./', response.clone())
        return response
    } catch {
        return (await cache.match('./')) || Response.error()
    }
}

async function taiTaiNguyen(request)
{
    const cache = await caches.open(CACHE_NAME)
    const cachedResponse = await cache.match(request)
    if (cachedResponse) return cachedResponse

    try {
        const response = await fetch(request)
        if (response.ok) await cache.put(request, response.clone())
        return response
    } catch {
        return Response.error()
    }
}
