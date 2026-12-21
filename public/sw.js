const CACHE_NAME = 'cursor-animator-studio-v4';
const ASSETS_TO_CACHE = [
  './',
  './index.html',
  './logo.png',
  './apple-touch-icon.png',
  './icon-144.png',
  './icon-192.png',
  './icon-384.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './desktop_screenshot.png',
  './mobile_screenshot.png',
  './manifest.json',
  './widgets/quick-launch-template.json',
  './widgets/quick-launch-data.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      return Promise.allSettled(
        ASSETS_TO_CACHE.map((url) => {
          const req =
            url === './' || url === './index.html'
              ? new Request(url, { cache: 'reload' })
              : url;
          return cache
            .add(req)
            .catch((err) => console.warn(`Failed to pre-cache asset ${url}:`, err));
        })
      );
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((cacheNames) => {
      return Promise.all(
        cacheNames.map((cache) => {
          if (cache !== CACHE_NAME) {
            return caches.delete(cache);
          }
          return undefined;
        })
      );
    }).then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  if (
    url.pathname.startsWith('/api') ||
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src') ||
    url.pathname.includes('/@') ||
    url.pathname.includes('hmr') ||
    url.pathname.includes('vite') ||
    url.pathname.endsWith('/sw.js') ||
    url.hostname !== self.location.hostname
  ) {
    return;
  }

  const isNavigationRequest =
    event.request.mode === 'navigate' ||
    event.request.destination === 'document' ||
    url.pathname.endsWith('/index.html');

  // Network-First for HTML / navigation requests so new deployments never serve stale asset hashes
  if (isNavigationRequest) {
    event.respondWith(
      fetch(event.request.url, { cache: 'no-store' })
        .then((response) => {
          if (response && response.status === 200 && response.type === 'basic') {
            const responseToCache = response.clone();
            const indexCopy = response.clone();
            caches.open(CACHE_NAME).then((cache) => {
              cache.put(event.request, responseToCache);
              cache.put('./index.html', indexCopy);
            });
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((cachedPage) =>
            cachedPage || caches.match('./index.html')
          )
        )
    );
    return;
  }

  // Cache-First for static assets (hashed JS/CSS bundles, icons, images)
  event.respondWith(
    caches.match(event.request).then((cachedResponse) => {
      if (cachedResponse) {
        return cachedResponse;
      }
      return fetch(event.request)
        .then((response) => {
          if (!response || response.status !== 200 || response.type !== 'basic') {
            return response;
          }

          const responseToCache = response.clone();
          caches.open(CACHE_NAME).then((cache) => {
            cache.put(event.request, responseToCache);
          });

          return response;
        })
        .catch(() => Response.error());
    })
  );
});

// Background Sync API: defer project sync tasks until stable network connection returns
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-cursor-projects') {
    event.waitUntil(
      self.clients.matchAll({ includeUncontrolled: true, type: 'window' }).then((clients) => {
        clients.forEach((client) => {
          client.postMessage({ type: 'SYNC_CURSOR_PROJECTS' });
        });
      })
    );
  }
});

// Periodic Background Sync API: refresh app shell assets and widget data in the background
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'refresh-studio-assets') {
    event.waitUntil(
      caches.open(CACHE_NAME).then((cache) => {
        return Promise.allSettled(
          ['./manifest.json', './widgets/quick-launch-data.json'].map((url) =>
            fetch(url)
              .then((res) => {
                if (res && res.ok) {
                  return cache.put(url, res);
                }
              })
              .catch(() => {})
          )
        );
      })
    );
  }
});

// Web Push Notifications API: display rich notifications to users
self.addEventListener('push', (event) => {
  let payload = {
    title: 'Cursor Animator Studio',
    body: 'Your cursor studio workspace has new updates ready.',
    url: './'
  };

  if (event.data) {
    try {
      const parsed = event.data.json();
      payload = { ...payload, ...parsed };
    } catch {
      payload.body = event.data.text() || payload.body;
    }
  }

  event.waitUntil(
    self.registration.showNotification(payload.title, {
      body: payload.body,
      icon: './icon-192.png',
      badge: './icon-144.png',
      data: { url: payload.url || './' }
    })
  );
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const targetUrl = (event.notification.data && event.notification.data.url) || './';

  event.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((windowClients) => {
      for (const client of windowClients) {
        if (client.url.includes(self.location.origin) && 'focus' in client) {
          return client.focus();
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});

// Windows PWA Widgets API: render and update Adaptive Card widget
async function updateWidget(widget) {
  if (!self.widgets || !widget) return;
  try {
    const [templateRes, dataRes] = await Promise.all([
      fetch(widget.definition.msAcTemplate || './widgets/quick-launch-template.json'),
      fetch(widget.definition.data || './widgets/quick-launch-data.json')
    ]);
    const template = await templateRes.text();
    const data = await dataRes.text();
    await self.widgets.updateByTag(widget.definition.tag, { template, data });
  } catch (err) {
    console.warn('Widget update failed:', err);
  }
}

self.addEventListener('widgetinstall', (event) => {
  event.waitUntil(updateWidget(event.widget));
});

self.addEventListener('widgetresume', (event) => {
  event.waitUntil(updateWidget(event.widget));
});

self.addEventListener('widgetclick', (event) => {
  if (event.action === 'open-studio' && self.clients.openWindow) {
    event.waitUntil(self.clients.openWindow('./?action=new-cursor'));
  }
});
