import { invitation } from '../data/invitation';

const STORAGE_KEY = 'josiah_event_notifications_enabled';

function cleanField(value, fallback = '') {
  if (!value || String(value).startsWith('PLEASE ADD')) return fallback;
  return String(value).trim();
}

/**
 * Parses invitation.eventDate ('YYYY-MM-DD') and timeStr ('HH:MM') into a local Date.
 */
export function parseEventDateTime(dateStr, timeStr) {
  const [year, month, day] = (dateStr || '2026-12-21').split('-').map(Number);
  const [hour, minute] = (timeStr || '06:00').split(':').map(Number);
  return new Date(year, month - 1, day, hour, minute, 0, 0);
}

/**
 * Builds the push/local notification payload directly from invitation.js.
 */
export function buildEventNotificationPayload(inv = invitation, prefix = '') {
  const babyName = inv.babyName || 'JOSIAH FRAE';
  const venue = cleanField(inv.venue, 'Venue TBA');
  const address = cleanField(inv.address);
  const locationLine = address ? `${venue} — ${address}` : venue;
  const description = inv.calendarLink?.description || inv.headline || 'Welcome, little light.';

  const title = `${prefix ? `${prefix} ` : ''}${babyName} — Christening`.trim();
  const body = [
    description,
    `📅 ${inv.date || inv.eventDate} at ${inv.time || inv.eventTime}`,
    `📍 ${locationLine}`,
  ].join('\n');

  return {
    title,
    body,
    snoozeMinutes: inv.calendarLink?.snoozeMinutes || 5,
    url: '/#details',
    tag: 'josiah-christening-event',
  };
}

export function getNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  return Notification.permission;
}

export function isNotificationsEnabled() {
  try {
    return localStorage.getItem(STORAGE_KEY) === 'true' && getNotificationPermission() === 'granted';
  } catch {
    return false;
  }
}

async function postToServiceWorker(message) {
  if (!('serviceWorker' in navigator)) return false;
  try {
    const registration = await navigator.serviceWorker.ready;
    const target = registration.active || navigator.serviceWorker.controller;
    if (target) {
      target.postMessage(message);
      return true;
    }
    if (message.type === 'SHOW_EVENT_NOTIFICATION' && registration.showNotification) {
      await registration.showNotification(message.title, {
        body: message.body,
        icon: '/icons/icon-192.png',
        badge: '/icons/icon-192.png',
        tag: message.tag || 'josiah-christening-event',
      });
      return true;
    }
  } catch (err) {
    console.warn('Service worker notification error:', err);
  }
  return false;
}

/**
 * Triggers an immediate notification with the event details from invitation.js.
 */
export async function sendEventNotificationNow(inv = invitation) {
  const perm = getNotificationPermission();
  if (perm === 'unsupported') {
    return { ok: false, message: 'Notifications are not supported in this browser.' };
  }

  let finalPerm = perm;
  if (finalPerm === 'default') {
    finalPerm = await Notification.requestPermission();
  }

  if (finalPerm !== 'granted') {
    return { ok: false, message: 'Notification permission was denied. Please enable it in browser settings.' };
  }

  const payload = buildEventNotificationPayload(inv, '🕊️');
  const sentViaSw = await postToServiceWorker({
    type: 'SHOW_EVENT_NOTIFICATION',
    ...payload,
  });

  if (!sentViaSw) {
    new Notification(payload.title, {
      body: payload.body,
      icon: '/icons/icon-192.png',
      tag: payload.tag,
    });
  }

  return { ok: true, message: 'Event notification sent!' };
}

/**
 * Requests permission and schedules reminders based on invitation.js eventDate, eventTime, and calendarLink.alarmTime.
 */
export async function enableEventNotifications(inv = invitation, { silent = false } = {}) {
  const perm = getNotificationPermission();
  if (perm === 'unsupported') {
    return { ok: false, status: 'unsupported', message: 'Notifications are not supported in this browser.' };
  }

  let finalPerm = perm;
  if (finalPerm === 'default') {
    finalPerm = await Notification.requestPermission();
  }

  if (finalPerm !== 'granted') {
    return { ok: false, status: finalPerm, message: 'Permission denied. Enable notifications in your browser settings.' };
  }

  try {
    localStorage.setItem(STORAGE_KEY, 'true');
  } catch {
    // ignore storage errors
  }

  await postToServiceWorker({ type: 'CANCEL_ALARMS' });

  const now = Date.now();
  const eventStart = parseEventDateTime(inv.eventDate, inv.eventTime);
  const reminders = [
    {
      label: '⏰ Starting in 15 mins:',
      triggerAt: eventStart.getTime() - 15 * 60 * 1000,
      tag: 'josiah-reminder-15m',
    },
    {
      label: '🎉 Happening Now:',
      triggerAt: eventStart.getTime(),
      tag: 'josiah-reminder-start',
    },
  ];

  if (inv.calendarLink?.alarmTime) {
    const alarmDate = parseEventDateTime(inv.eventDate, inv.calendarLink.alarmTime);
    if (alarmDate.getTime() !== eventStart.getTime()) {
      reminders.push({
        label: '🔔 Event Alarm:',
        triggerAt: alarmDate.getTime(),
        tag: 'josiah-reminder-alarm',
      });
    }
  }

  let scheduledCount = 0;
  for (const item of reminders) {
    const delayMs = item.triggerAt - now;
    if (delayMs > 0) {
      const payload = buildEventNotificationPayload(inv, item.label);
      await postToServiceWorker({
        type: 'SCHEDULE_ALARM',
        ...payload,
        tag: item.tag,
        delayMs,
      });
      scheduledCount += 1;
    }
  }

  // Send an immediate confirmation notification with the event details (unless syncing silently)
  if (!silent) {
    const confirmPayload = buildEventNotificationPayload(inv, '🔔 Reminders Active:');
    await postToServiceWorker({
      type: 'SHOW_EVENT_NOTIFICATION',
      ...confirmPayload,
      tag: 'josiah-reminder-confirmed',
    });
  }

  return {
    ok: true,
    status: 'granted',
    scheduledCount,
    message:
      scheduledCount > 0
        ? `Reminders enabled (${scheduledCount} upcoming alert${scheduledCount > 1 ? 's' : ''} scheduled).`
        : 'Notifications enabled! Event details sent.',
  };
}

export async function disableEventNotifications() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    // ignore
  }
  await postToServiceWorker({ type: 'CANCEL_ALARMS' });
  return { ok: true, message: 'Event reminders turned off.' };
}
