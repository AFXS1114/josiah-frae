// PWA Service Worker for Josiah Christening Invitation
const CACHE_NAME = 'josiah-christening-v3';
const PRECACHE_URLS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/icons/icon.svg',
  '/icons/icon-192.png',
  '/icons/icon-512.png',
];

const scheduledTimers = new Set();

self.addEventListener('install', (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => cache.addAll(PRECACHE_URLS))
  );
  self.skipWaiting();
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(
        keys
          .filter((key) => key !== CACHE_NAME)
          .map((key) => caches.delete(key))
      )
    ).then(() => self.clients.claim())
  );
});

// Network-first for navigation, cache-first with runtime caching for same-origin static assets
self.addEventListener('fetch', (e) => {
  const { request } = e;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Never intercept Vite dev server modules, HMR requests, or dependency prebundles
  if (
    url.pathname.startsWith('/@') ||
    url.pathname.startsWith('/src/') ||
    url.pathname.startsWith('/node_modules/') ||
    url.searchParams.has('v') ||
    url.searchParams.has('t')
  ) {
    return;
  }

  if (request.mode === 'navigate') {
    e.respondWith(
      fetch(request)
        .then((response) => {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
          return response;
        })
        .catch(() => caches.match('/index.html'))
    );
    return;
  }

  e.respondWith(
    caches.match(request).then((cached) => {
      if (cached) return cached;
      return fetch(request).then((response) => {
        if (response && response.status === 200) {
          const copy = response.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(request, copy));
        }
        return response;
      });
    })
  );
});

function buildNotificationOptions(payload = {}) {
  const snoozeMinutes = Number(payload.snoozeMinutes) || 5;
  const snoozeCount = Number(payload.snoozeCount) || 0;

  return {
    body: payload.body || "You're invited to celebrate Josiah's Christening!",
    icon: '/icons/icon-192.png',
    badge: '/icons/icon-192.png',
    tag: payload.tag || 'josiah-christening-event',
    renotify: true,
    requireInteraction: true,
    vibrate: [300, 100, 300, 100, 300, 100, 600],
    actions: [
      { action: 'open', title: '📅 View Details' },
      { action: 'snooze', title: `💤 Snooze (${snoozeMinutes}m)` },
      { action: 'dismiss', title: '✖ Dismiss' },
    ],
    data: {
      url: payload.url || '/#details',
      title: payload.title,
      body: payload.body,
      snoozeMinutes,
      snoozeCount,
    },
  };
}

// Handle incoming Web Push notifications
self.addEventListener('push', (e) => {
  let payload = {};
  if (e.data) {
    try {
      payload = e.data.json();
    } catch {
      payload = { body: e.data.text() };
    }
  }

  const title = payload.title || "Josiah's Christening";
  e.waitUntil(
    self.registration.showNotification(title, buildNotificationOptions(payload))
  );
});

// Handle messages from the web app (immediate or scheduled event notifications)
self.addEventListener('message', (e) => {
  const data = e.data;
  if (!data || !data.type) return;

  if (data.type === 'SHOW_EVENT_NOTIFICATION') {
    const title = data.title || "Josiah's Christening";
    e.waitUntil(
      self.registration.showNotification(title, buildNotificationOptions(data))
    );
    return;
  }

  if (data.type === 'CANCEL_ALARMS') {
    scheduledTimers.forEach((id) => clearTimeout(id));
    scheduledTimers.clear();
    return;
  }

  if (data.type === 'SCHEDULE_ALARM') {
    const delayMs = Math.max(0, Number(data.delayMs) || 0);
    const title = data.title || '⏰ Christening Reminder';

    const timerId = setTimeout(() => {
      scheduledTimers.delete(timerId);
      self.registration.showNotification(title, buildNotificationOptions(data));
    }, delayMs);

    scheduledTimers.add(timerId);
  }
});

// Handle notification clicks & action buttons (Open / Snooze / Dismiss)
self.addEventListener('notificationclick', (e) => {
  const notification = e.notification;
  const action = e.action;
  const data = notification.data || {};

  notification.close();

  if (action === 'dismiss') {
    return;
  }

  if (action === 'snooze') {
    const snoozeMinutes = Number(data.snoozeMinutes) || 5;
    const nextSnoozeCount = (Number(data.snoozeCount) || 0) + 1;
    const snoozeMs = snoozeMinutes * 60 * 1000;

    const timerId = setTimeout(() => {
      scheduledTimers.delete(timerId);
      self.registration.showNotification(
        data.title || '⏰ Christening Reminder (Snoozed)',
        buildNotificationOptions({
          ...data,
          body: `[Snooze #${nextSnoozeCount}] ${data.body || ''}`.trim(),
          snoozeCount: nextSnoozeCount,
        })
      );
    }, snoozeMs);

    scheduledTimers.add(timerId);
    return;
  }

  // Default click or 'open' action: focus existing window or open invitation details
  const targetUrl = data.url || '/#details';
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((clientList) => {
      for (const client of clientList) {
        if ('focus' in client) {
          client.focus();
          if ('navigate' in client && targetUrl) {
            return client.navigate(targetUrl).catch(() => client);
          }
          return client;
        }
      }
      if (self.clients.openWindow) {
        return self.clients.openWindow(targetUrl);
      }
    })
  );
});
