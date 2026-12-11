const CACHE_NAME = 'pvc-inventory-shell-v1'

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
    if (request.method !== 'GET' || new URL(request.url).origin !== self.location.origin) return

    event.respondWith((async () => {
        const cache = await caches.open(CACHE_NAME)
        const cachedResponse = await cache.match(request)
        if (cachedResponse) return cachedResponse

        try {
            const response = await fetch(request)
            if (response.ok) cache.put(request, response.clone())
            return response
        } catch {
            if (request.mode === 'navigate') return (await cache.match('./')) || Response.error()
            return Response.error()
        }
    })())
})
