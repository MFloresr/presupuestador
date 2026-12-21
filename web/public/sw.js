// Service worker del Presupuestador: guarda la aplicación (no los precios) para que abra rápido.
// El catálogo y el cálculo del presupuesto vienen siempre de la API: nunca se guardan aquí.
const CACHE = 'presupuestador-v1'
const BASE = ['/', '/favicon.ico', '/icon-192.png', '/icon-512.png', '/apple-touch-icon.png']
// Archivos con hash en el nombre (main-XXXX.js, chunk-XXXX.js, styles-XXXX.css) y tipografías
const CON_HASH = /(?:-[A-Za-z0-9_]{8}\.(?:js|css)|\.woff2?)$/

self.addEventListener('install', (event) => {
  event.waitUntil(caches.open(CACHE).then((c) => c.addAll(BASE)).then(() => self.skipWaiting()))
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((claves) => Promise.all(claves.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim()),
  )
})

self.addEventListener('fetch', (event) => {
  const { request } = event
  if (request.method !== 'GET') return
  const url = new URL(request.url)
  if (url.origin !== self.location.origin || url.pathname.startsWith('/api/')) return

  if (CON_HASH.test(url.pathname)) {
    event.respondWith(
      caches.match(request).then(
        (guardado) =>
          guardado ??
          fetch(request).then((respuesta) => {
            if (respuesta.ok) {
              const copia = respuesta.clone()
              caches.open(CACHE).then((c) => c.put(request, copia))
            }
            return respuesta
          }),
      ),
    )
    return
  }

  if (request.mode === 'navigate') {
    event.respondWith(fetch(request).catch(() => caches.match('/').then((r) => r ?? Response.error())))
  }
})
