const CACHE_NAME = 'obsidian-portfolio-v42';
const STATIC_ASSETS = [
    './',
    './index.html',
    './manifest.json',
    './assets/style.css',
    './assets/script.js',
    './assets/core-metrics.js',
    './feedback.html',
    './resume.html',
    './status.html',
    './404.html',
    './assets/maintenance-bg.jpg',
    './assets/logo.png',
    './assets/preview.png'
];

// Install Event - Precache critical assets
self.addEventListener('install', (event) => {
    self.skipWaiting();
    event.waitUntil(
        caches.open(CACHE_NAME).then((cache) => {
            return cache.addAll(STATIC_ASSETS).catch(() => {});
        })
    );
});

// Activate Event - Clean up old caches and enable Navigation Preload
self.addEventListener('activate', (event) => {
    self.clients.claim();
    event.waitUntil(
        caches.keys().then((cacheNames) => {
            return Promise.all(
                cacheNames.map((cacheName) => {
                    if (cacheName !== CACHE_NAME) {
                        return caches.delete(cacheName);
                    }
                })
            );
        }).then(() => {
            if (self.registration.navigationPreload) {
                return self.registration.navigationPreload.enable();
            }
        }).then(() => {
            return pulseDatabaseClusters();
        })
    );
});

// =======================================================================
// DATABASE CLUSTER KEEP-ALIVE PULSE
// =======================================================================
const DB_PING_TARGET = 'https://mznzvxwzugimqzhhdnae.supabase.co/rest/v1/site_settings?select=is_maintenance_mode&limit=1';
const DB_PING_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im16bnp2eHd6dWdpbXF6aGhkbmFlIiwicm9sZSI6ImFub24iLCJpYXQiOjE3ODU5ODkzNjksImV4cCI6MjEwMTU2NTM2OX0.AL0sY92IZeP_vSyqYRoKoKkE3oMPvNYukNU3uNbJhWs';

async function pulseDatabaseClusters() {
    try {
        await fetch(DB_PING_TARGET, {
            method: 'GET',
            headers: {
                'apikey': DB_PING_KEY,
                'Cache-Control': 'no-cache'
            }
        });
    } catch (e) {
        // Silent recovery
    }
}

self.addEventListener('message', (event) => {
    if (event.data === 'PING_DB') {
        event.waitUntil(pulseDatabaseClusters());
    }
});

// Fetch Event
self.addEventListener('fetch', (event) => {
    const { request } = event;
    const url = new URL(request.url);

    // Only handle http/https GET requests on same origin; bypass Supabase, Analytics, and external APIs
    if (
        request.method !== 'GET' ||
        !url.protocol.startsWith('http') ||
        url.origin !== self.location.origin ||
        url.hostname.includes('supabase.co')
    ) {
        return;
    }

    const acceptHeader = request.headers.get('accept') || '';

    // STRATEGY 1: HTML Documents -> Network First, fallback to Cache
    if (request.mode === 'navigate' || acceptHeader.includes('text/html')) {
        event.respondWith(
            (async () => {
                try {
                    const preloadResponse = await event.preloadResponse;
                    if (preloadResponse) return preloadResponse;

                    const networkResponse = await fetch(request);
                    if (networkResponse && networkResponse.ok) {
                        const cache = await caches.open(CACHE_NAME);
                        cache.put(request, networkResponse.clone());
                    }
                    return networkResponse;
                } catch (error) {
                    const cachedResponse = await caches.match(request);
                    if (cachedResponse) return cachedResponse;
                    return caches.match('./404.html');
                }
            })()
        );
        return;
    }

    // STRATEGY 2: Images & Fonts -> Cache First, fallback to Network
    if (request.destination === 'image' || request.destination === 'font') {
        event.respondWith(
            caches.match(request).then((cachedResponse) => {
                if (cachedResponse) return cachedResponse;
                return fetch(request).then((networkResponse) => {
                    if (networkResponse && networkResponse.ok) {
                        caches.open(CACHE_NAME).then((cache) => {
                            cache.put(request, networkResponse.clone());
                        });
                    }
                    return networkResponse;
                }).catch(() => {});
            })
        );
        return;
    }

    // STRATEGY 3: JS & CSS -> Network First, fallback to Cache
    event.respondWith(
        fetch(request)
            .then((networkResponse) => {
                if (networkResponse && networkResponse.ok) {
                    caches.open(CACHE_NAME).then((cache) => {
                        cache.put(request, networkResponse.clone());
                    });
                }
                return networkResponse;
            })
            .catch(() => caches.match(request))
    );
});
