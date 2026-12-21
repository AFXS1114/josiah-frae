// Calendar & Event modal utility for Josiah Christening
// Option 2: Pre-filled Google Calendar event + .ics download (phone imports as native event)

/**
 * Builds standard iCal UTC timestamp: YYYYMMDDTHHMMSSZ
 */
function toIcalUtc(dateObj) {
  const pad = (n) => String(n).padStart(2, '0');
  return (
    dateObj.getUTCFullYear() +
    pad(dateObj.getUTCMonth() + 1) +
    pad(dateObj.getUTCDate()) +
    'T' +
    pad(dateObj.getUTCHours()) +
    pad(dateObj.getUTCMinutes()) +
    pad(dateObj.getUTCSeconds()) +
    'Z'
  );
}

/**
 * Parses eventDate ('YYYY-MM-DD') and eventTime ('HH:MM') into Start/End Date objects
 */
function getEventDates(inv) {
  const dateStr = inv?.eventDate || '2026-12-21';
  const timeStr = inv?.eventTime || '07:00';
  const [year, month, day] = dateStr.split('-').map(Number);
  const [hour, minute] = timeStr.split(':').map(Number);

  const start = new Date(year, month - 1, day, hour, minute, 0);
  const end = new Date(start.getTime() + 2 * 60 * 60 * 1000); // 2 hours duration by default
  return { start, end };
}

/**
 * Generates Google Calendar web-intent URL with pre-filled title, dates, details, location
 */
function buildGoogleCalendarUrl(inv) {
  const { start, end } = getEventDates(inv);
  const datesParam = `${toIcalUtc(start)}/${toIcalUtc(end)}`;

  const title = `The Christening of ${inv?.babyName || 'JOSIAH FRAE'}`;
  const details = `${inv?.headline || 'Welcome, little light.'}\n\n${inv?.intro || ''}\n\nTime: ${inv?.time || ''}\nVenue: ${inv?.venue || ''}\nAddress: ${inv?.address || ''}\n\n${inv?.closingNote || ''}`;
  const location = [inv?.venue, inv?.address].filter((v) => v && !v.startsWith('PLEASE ADD')).join(', ') || 'Venue TBA';

  const params = new URLSearchParams({
    action: 'TEMPLATE',
    text: title,
    dates: datesParam,
    details: details,
    location: location,
  });

  return `https://calendar.google.com/calendar/render?${params.toString()}`;
}

/**
 * Generates an .ics file with a built-in alarm (VALARM) 15 mins before & at event start
 * On mobile (Android & iOS), tapping this automatically prompts the phone's native Calendar app to save it
 */
function downloadIcsFile(inv) {
  const { start, end } = getEventDates(inv);
  const title = `The Christening of ${inv?.babyName || 'JOSIAH FRAE'}`;
  const description = `${inv?.headline || 'Welcome, little light.'}\\n${inv?.intro || ''}\\nVenue: ${inv?.venue || ''}\\nAddress: ${inv?.address || ''}`;
  const location = [inv?.venue, inv?.address].filter((v) => v && !v.startsWith('PLEASE ADD')).join(', ') || 'Venue TBA';
  const now = new Date();

  const icsLines = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//Josiah Christening//Invitation//EN',
    'CALSCALE:GREGORIAN',
    'METHOD:PUBLISH',
    'BEGIN:VEVENT',
    `UID:josiah-christening-${start.getTime()}@invitation`,
    `DTSTAMP:${toIcalUtc(now)}`,
    `DTSTART:${toIcalUtc(start)}`,
    `DTEND:${toIcalUtc(end)}`,
    `SUMMARY:${title}`,
    `DESCRIPTION:${description}`,
    `LOCATION:${location}`,
    'STATUS:CONFIRMED',
    // Native phone alarm/reminder: rings 15 minutes before the event
    'BEGIN:VALARM',
    'TRIGGER:-PT15M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Reminder: Josiah\'s Christening starts in 15 minutes',
    'END:VALARM',
    // Second alarm at exact start time
    'BEGIN:VALARM',
    'TRIGGER:PT0M',
    'ACTION:DISPLAY',
    'DESCRIPTION:Josiah\'s Christening is starting now!',
    'END:VALARM',
    'END:VEVENT',
    'END:VCALENDAR',
  ];

  const blob = new Blob([icsLines.join('\r\n')], { type: 'text/calendar;charset=utf-8' });
  const url = window.URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `josiah-christening-${inv?.eventDate || 'event'}.ics`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  window.URL.revokeObjectURL(url);
}

export const openCalendarModal = () => {
  const inv = window.invitation || {};
  const googleUrl = buildGoogleCalendarUrl(inv);

  const modal = document.createElement('div');
  modal.className = 'map-modal calendar-modal';

  modal.innerHTML = `
    <div class="map-content" style="max-width: 480px; text-align: left;">
      <div class="map-header">
        <h3>Save to Calendar</h3>
        <button class="close-map">×</button>
      </div>
      <div class="map-body calendar-body" style="padding: 22px;">
        <div style="background: #edf5f8; padding: 14px 16px; border-radius: 8px; margin-bottom: 18px; border-left: 3px solid #274d63;">
          <strong style="font-family: 'Playfair Display', serif; font-size: 16px; color: #234659; display: block; margin-bottom: 4px;">
            ${inv.babyName || 'JOSIAH FRAE'} &mdash; Christening
          </strong>
          <span style="font-size: 12px; color: #527285; display: block; line-height: 1.5;">
            📅 <strong>Date:</strong> ${inv.date || 'To be updated'}<br/>
            ⏰ <strong>Time:</strong> ${inv.time || 'To be updated'}<br/>
            📍 <strong>Place:</strong> ${inv.venue || 'Venue TBA'}
          </span>
        </div>

        <p style="font-size: 13px; color: #527285; line-height: 1.5; margin-bottom: 16px;">
          Choose your calendar below. When added, your phone will alert you before the event starts (even with your browser closed!):
        </p>

        <div style="display: flex; flex-direction: column; gap: 10px; margin-bottom: 16px;">
          <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" class="cal-action-btn cal-google-btn" style="display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 18px; background: #274d63; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 13px; letter-spacing: 0.05em; transition: opacity .2s;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2"></rect><line x1="16" y1="2" x2="16" y2="6"></line><line x1="8" y1="2" x2="8" y2="6"></line><line x1="3" y1="10" x2="21" y2="10"></line></svg>
            Add to Google Calendar
          </a>

          <button class="cal-action-btn cal-ics-btn" style="display: flex; align-items: center; justify-content: center; gap: 8px; padding: 13px 18px; background: #fff; color: #274d63; border: 1.5px solid #274d63; border-radius: 8px; font-weight: 600; font-size: 13px; letter-spacing: 0.05em; cursor: pointer; transition: background .2s;">
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"></path><polyline points="7 10 12 15 17 10"></polyline><line x1="12" y1="15" x2="12" y2="3"></line></svg>
            Download Event (.ics / Apple / Outlook)
          </button>
        </div>

        <div class="cal-status-box" style="font-size: 11px; color: #6e8a9c; line-height: 1.5; padding: 10px; background: #f8fbfa; border-radius: 6px; text-align: center;">
          💡 <em>Tip for phone users:</em> The <strong>Download (.ics)</strong> button will prompt your phone's built-in Calendar app to save the reminder with alarms automatically set.
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(modal);

  requestAnimationFrame(() => {
    modal.classList.add('active');
  });

  const closeModal = () => {
    modal.classList.remove('active');
    setTimeout(() => {
      if (modal.parentNode) modal.parentNode.removeChild(modal);
    }, 300);
  };

  modal.querySelector('.close-map').addEventListener('click', closeModal);

  modal.querySelector('.cal-ics-btn').addEventListener('click', () => {
    downloadIcsFile(inv);
    const statusBox = modal.querySelector('.cal-status-box');
    statusBox.innerHTML = '✓ <strong>Downloaded!</strong> Tap the notification or downloaded file on your phone to add it directly to your native Calendar.';
    statusBox.style.color = '#2e7d32';
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) closeModal();
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', handleKeyDown);
    }
  };
  document.addEventListener('keydown', handleKeyDown);
};

export const initCalendarLinks = () => {
  document.addEventListener('click', (e) => {
    if (e.target.closest('.calendar-link')) {
      e.preventDefault();
      openCalendarModal();
    }
  });
};
