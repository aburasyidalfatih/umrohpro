// Service Worker for UmrohPro PWA
// Version 3.0 - Complete cache reset for CSS fix
const CACHE_NAME = 'umrohpro-v3';
const STATIC_CACHE = 'umrohpro-static-v3';
const DYNAMIC_CACHE = 'umrohpro-dynamic-v3';

// Assets to cache on install
const STATIC_ASSETS = [
  '/',
  '/favicon.svg',
  '/manifest.json',
  'https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap'
];

// Install event - cache static assets
self.addEventListener('install', (event) => {
  console.log('[SW] Installing Service Worker...');
  
  event.waitUntil(
    caches.open(STATIC_CACHE)
      .then(cache => {
        console.log('[SW] Precaching static assets');
        return cache.addAll(STATIC_ASSETS);
      })
      .then(() => self.skipWaiting())
  );
});

// Activate event - clean up ALL caches for complete reset
self.addEventListener('activate', (event) => {
  console.log('[SW] Activating Service Worker v3...');
  
  event.waitUntil(
    caches.keys()
      .then(cacheNames => {
        // Delete ALL old caches to force fresh start
        return Promise.all(
          cacheNames.map(name => {
            console.log('[SW] Deleting cache:', name);
            return caches.delete(name);
          })
        );
      })
      .then(() => {
        console.log('[SW] All caches cleared, starting fresh');
        return self.clients.claim();
      })
  );
});

// Fetch event - serve from cache, fallback to network
self.addEventListener('fetch', (event) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip admin and API routes
  if (url.pathname.startsWith('/admin') || url.pathname.startsWith('/api')) {
    return;
  }

  // Always fetch fresh for CSS and JS files
  if (url.pathname.includes('.css') || url.pathname.includes('.js') || url.pathname.startsWith('/_astro/')) {
    event.respondWith(
      fetch(request)
        .catch(() => new Response('Offline', { status: 503 }))
    );
    return;
  }

  // Network-first strategy for HTML
  if (request.headers.get('accept')?.includes('text/html')) {
    event.respondWith(
      fetch(request)
        .then(response => {
          // Clone and cache the response
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE)
            .then(cache => cache.put(request, responseClone));
          return response;
        })
        .catch(() => {
          // Fallback to cache if network fails
          return caches.match(request)
            .then(response => {
              return response || caches.match('/');
            });
        })
    );
    return;
  }

  // Network-first for everything else (images, fonts, etc.)
  event.respondWith(
    fetch(request)
      .then(response => {
        // Only cache successful responses
        if (response && response.status === 200 && response.type !== 'error') {
          const responseClone = response.clone();
          caches.open(DYNAMIC_CACHE)
            .then(cache => cache.put(request, responseClone));
        }
        return response;
      })
      .catch(() => {
        // Fallback to cache if offline
        return caches.match(request)
          .then(response => response || new Response('Offline', { status: 503 }));
      })
  );
});

// Background sync for offline form submissions
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-contacts') {
    event.waitUntil(syncContacts());
  }
});

async function syncContacts() {
  try {
    // Get pending submissions from IndexedDB
    const db = await openDB();
    const tx = db.transaction('pending-contacts', 'readonly');
    const store = tx.objectStore('pending-contacts');
    const pending = await store.getAll();

    // Send each pending contact
    for (const contact of pending) {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contact.data)
      });

      if (response.ok) {
        // Remove from pending after successful sync
        const deleteTx = db.transaction('pending-contacts', 'readwrite');
        const deleteStore = deleteTx.objectStore('pending-contacts');
        await deleteStore.delete(contact.id);
      }
    }
  } catch (error) {
    console.error('[SW] Sync failed:', error);
    throw error;
  }
}

function openDB() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('umrohpro-db', 1);
    
    request.onerror = () => reject(request.error);
    request.onsuccess = () => resolve(request.result);
    
    request.onupgradeneeded = (event) => {
      const db = event.target.result;
      if (!db.objectStoreNames.contains('pending-contacts')) {
        db.createObjectStore('pending-contacts', { keyPath: 'id', autoIncrement: true });
      }
    };
  });
}

// Push notification handler (optional)
self.addEventListener('push', (event) => {
  const options = {
    body: event.data?.text() || 'New notification from UmrohPro',
    icon: '/favicon.svg',
    badge: '/favicon.svg',
    vibrate: [200, 100, 200],
    tag: 'umrohpro-notification',
    requireInteraction: false
  };

  event.waitUntil(
    self.registration.showNotification('UmrohPro', options)
  );
});

// Notification click handler
self.addEventListener('notificationclick', (event) => {
  event.notification.close();

  event.waitUntil(
    clients.openWindow('/')
  );
});
