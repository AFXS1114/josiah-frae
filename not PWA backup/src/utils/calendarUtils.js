// In-page Notes & Alarm Keeper utility with localStorage, custom alarm time & 5m snooze
let activeAlarmTimer = null;
let snoozeTimeout = null;

export const openCalendarModal = (dateText, details) => {
  const modal = document.createElement('div');
  modal.className = 'map-modal calendar-modal';

  const encodedTitle = encodeURIComponent('Josiah Christening - ' + (details?.babyName || 'JOSIAH FRAE'));
  const encodedDetails = encodeURIComponent(details?.description || 'A day of blessing and celebration.');
  const encodedLocation = encodeURIComponent(details?.venue || 'Church / Venue');
  const googleUrl = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${encodedTitle}&details=${encodedDetails}&location=${encodedLocation}`;

  // Load existing saved note and alarm time from localStorage if any
  const savedNoteKey = 'josiah_christening_note';
  const defaultNoteText = `Josiah Christening Date: ${dateText}\nTime: ${details?.time || '07:00 AM'}\nVenue: ${details?.venue || 'Church / Venue'}\nAlarm: Set by user (Snooze every 5 mins)`;
  const currentNote = localStorage.getItem(savedNoteKey) || defaultNoteText;

  const alarmStateKey = 'josiah_alarm_state';
  const alarmTimeKey = 'josiah_alarm_time';

  const isAlarmActive = localStorage.getItem(alarmStateKey) === 'true';
  const currentAlarmTime = localStorage.getItem(alarmTimeKey) || '07:00';

  modal.innerHTML = `
    <div class="map-content" style="max-width: 520px;">
      <div class="map-header">
        <h3>Christening Notes & Alarm</h3>
        <button class="close-map">×</button>
      </div>
      <div class="map-body calendar-body" style="padding: 24px; text-align: left;">
        <p style="font-size: 13px; color: #668397; margin-bottom: 12px; line-height: 1.5;">
          📝 <strong>In-Page Keep & Alarm Keeper:</strong> Edit your notes and set your preferred alarm time (defaults to 7:00 AM).
        </p>

        <div style="margin-bottom: 16px;">
          <label style="display: block; font-size: 11px; letter-spacing: 0.15em; font-weight: 600; color: #33546b; margin-bottom: 6px;">YOUR SAVED NOTE:</label>
          <textarea class="keep-textarea" style="width: 100%; height: 90px; padding: 12px; font-family: inherit; font-size: 13px; border: 1px solid #274d633d; border-radius: 6px; background: #f8fbfa; color: #234659; resize: vertical;">${currentNote}</textarea>
        </div>

        <div style="display: flex; gap: 12px; align-items: center; margin-bottom: 16px; background: #f2f7f9; padding: 12px; border-radius: 6px;">
          <div style="flex: 1;">
            <label style="display: block; font-size: 11px; letter-spacing: 0.1em; font-weight: 600; color: #33546b; margin-bottom: 4px;">ALARM TIME:</label>
            <input type="time" class="alarm-time-input" value="${currentAlarmTime}" style="padding: 6px 10px; font-size: 14px; border: 1px solid #274d633d; border-radius: 4px; background: #fff; color: #234659; width: 100%;" />
          </div>
          <div style="flex: 1; display: flex; align-items: flex-end; height: 100%;">
            <span style="font-size: 11px; color: #668397; line-height: 1.4;">✨ Includes automatic 5-minute snooze feature.</span>
          </div>
        </div>

        <div style="display: flex; gap: 10px; margin-bottom: 16px;">
          <button class="save-note-btn" style="flex: 1; padding: 10px; background: #274d63; color: #fff; border: none; border-radius: 6px; font-weight: 600; font-size: 12px; letter-spacing: 0.1em; cursor: pointer;">
            Save Note to Device
          </button>
          <button class="toggle-alarm-btn" style="flex: 1; padding: 10px; background: ${isAlarmActive ? '#2e7d32' : '#e8f0f3'}; color: ${isAlarmActive ? '#fff' : '#274d63'}; border: 1px solid #274d633d; border-radius: 6px; font-weight: 600; font-size: 12px; letter-spacing: 0.1em; cursor: pointer;">
            ${isAlarmActive ? `🔔 Alarm ON (${currentAlarmTime})` : '🔕 Turn ON Alarm'}
          </button>
        </div>

        <div class="alarm-msg-box" style="padding: 10px; border-radius: 6px; background: #edf5f8; font-size: 12px; color: #406880; margin-bottom: 16px; text-align: center;">
          ${isAlarmActive ? `Alarm is armed for ${currentAlarmTime} with 5-minute snooze.` : 'Alarm is currently disabled.'}
        </div>

        <div style="border-top: 1px solid #e0e0e0; padding-top: 14px; display: flex; justify-content: space-between; align-items: center;">
          <a href="${googleUrl}" target="_blank" rel="noopener noreferrer" style="font-size: 12px; color: #274d63; font-weight: 600; text-decoration: underline;">
            Sync to Google Calendar ↗
          </a>
          <span style="font-size: 11px; color: #8899a6;">Stored locally on mobile</span>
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
      if (modal.parentNode) {
        modal.parentNode.removeChild(modal);
      }
    }, 300);
  };

  modal.querySelector('.close-map').addEventListener('click', closeModal);

  // Save note action
  const textarea = modal.querySelector('.keep-textarea');
  const saveBtn = modal.querySelector('.save-note-btn');
  const msgBox = modal.querySelector('.alarm-msg-box');
  const timeInput = modal.querySelector('.alarm-time-input');

  saveBtn.addEventListener('click', () => {
    localStorage.setItem(savedNoteKey, textarea.value);
    localStorage.setItem(alarmTimeKey, timeInput.value);
    msgBox.textContent = '✓ Note & alarm time successfully saved to your device!';
    msgBox.style.color = '#2e7d32';
    setTimeout(() => {
      msgBox.style.color = '#406880';
      msgBox.textContent = localStorage.getItem(alarmStateKey) === 'true' ? `Alarm is armed for ${timeInput.value} with 5-minute snooze.` : 'Alarm is currently disabled.';
    }, 2500);
  });

  // Alarm toggle action
  const alarmBtn = modal.querySelector('.toggle-alarm-btn');
  alarmBtn.addEventListener('click', () => {
    const currentlyActive = localStorage.getItem(alarmStateKey) === 'true';
    const selectedTime = timeInput.value || '07:00';
    localStorage.setItem(alarmTimeKey, selectedTime);

    if (currentlyActive) {
      localStorage.setItem(alarmStateKey, 'false');
      alarmBtn.textContent = `🔕 Turn ON Alarm (${selectedTime})`;
      alarmBtn.style.background = '#e8f0f3';
      alarmBtn.style.color = '#274d63';
      msgBox.textContent = 'Alarm turned off.';
      stopAlarmRinging();
    } else {
      localStorage.setItem(alarmStateKey, 'true');
      alarmBtn.textContent = `🔔 Alarm ON (${selectedTime})`;
      alarmBtn.style.background = '#2e7d32';
      alarmBtn.style.color = '#fff';
      msgBox.textContent = `✓ Alarm armed for ${selectedTime}! (Snooze every 5 mins enabled).`;
      startAlarmChecker();
    }
  });

  modal.addEventListener('click', (e) => {
    if (e.target === modal) {
      closeModal();
    }
  });

  const handleKeyDown = (e) => {
    if (e.key === 'Escape') {
      closeModal();
      document.removeEventListener('keydown', handleKeyDown);
    }
  };
  document.addEventListener('keydown', handleKeyDown);
};

// Background alarm trigger checker
export const startAlarmChecker = () => {
  if (activeAlarmTimer) clearInterval(activeAlarmTimer);

  activeAlarmTimer = setInterval(() => {
    const isAlarmActive = localStorage.getItem('josiah_alarm_state') === 'true';
    if (!isAlarmActive) return;

    const targetTime = localStorage.getItem('josiah_alarm_time') || '07:00';
    const [targetHour, targetMinute] = targetTime.split(':').map(Number);

    const now = new Date();
    const hours = now.getHours();
    const minutes = now.getMinutes();

    // Check if current time matches target alarm time
    if (hours === targetHour && minutes === targetMinute) {
      triggerAlarmRing(targetTime);
    }
  }, 15000); // check every 15 seconds
};

const triggerAlarmRing = (timeStr) => {
  if (document.getElementById('josiah-alarm-popup')) return;

  const alarmModal = document.createElement('div');
  alarmModal.id = 'josiah-alarm-popup';
  alarmModal.className = 'map-modal active';
  alarmModal.style.zIndex = '99999';

  alarmModal.innerHTML = `
    <div class="map-content" style="text-align: center; border: 3px solid #d32f2f;">
      <div class="map-header" style="background: #ffebee;">
        <h3 style="color: #d32f2f;">⏰ CHRISTENING ALARM (${timeStr})</h3>
      </div>
      <div class="map-body" style="padding: 30px;">
        <p style="font-size: 18px; font-family: 'Playfair Display', serif; margin-bottom: 12px; color: #274d63;">
          Time to celebrate Josiah's Christening today!
        </p>
        <p style="font-size: 13px; color: #668397; margin-bottom: 24px;">
          Your scheduled reminder (${timeStr}) is ringing.
        </p>
        <div style="display: flex; gap: 12px; justify-content: center;">
          <button class="snooze-alarm-btn" style="padding: 12px 20px; background: #f5f9fa; color: #274d63; border: 1px solid #274d633d; border-radius: 6px; font-weight: 600; cursor: pointer;">
            Snooze (5 Mins)
          </button>
          <button class="dismiss-alarm-btn" style="padding: 12px 20px; background: #d32f2f; color: #fff; border: none; border-radius: 6px; font-weight: 600; cursor: pointer;">
            Dismiss
          </button>
        </div>
      </div>
    </div>
  `;

  document.body.appendChild(alarmModal);

  try {
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = audioCtx.createOscillator();
    const gain = audioCtx.createGain();
    osc.type = 'sine';
    osc.frequency.value = 587.33; // D5 note
    gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
    osc.connect(gain);
    gain.connect(audioCtx.destination);
    osc.start();
    osc.stop(audioCtx.currentTime + 0.6);
  } catch (e) {
    // Audio context restricted without user interaction
  }

  alarmModal.querySelector('.dismiss-alarm-btn').addEventListener('click', () => {
    alarmModal.remove();
  });

  alarmModal.querySelector('.snooze-alarm-btn').addEventListener('click', () => {
    alarmModal.remove();
    if (snoozeTimeout) clearTimeout(snoozeTimeout);
    snoozeTimeout = setTimeout(() => {
      triggerAlarmRing(timeStr);
    }, 5 * 60 * 1000); // 5 minutes
  });
};

const stopAlarmRinging = () => {
  const existing = document.getElementById('josiah-alarm-popup');
  if (existing) existing.remove();
  if (snoozeTimeout) clearTimeout(snoozeTimeout);
};

export const initCalendarLinks = () => {
  startAlarmChecker();

  document.addEventListener('click', (e) => {
    if (e.target.closest('.calendar-link')) {
      e.preventDefault();
      const dateText = window.invitation?.date || 'SUNDAY, PLEASE ADD DATE';
      const details = {
        babyName: window.invitation?.babyName || 'JOSIAH FRAE',
        description: window.invitation?.calendarLink?.description || 'Josiah Christening',
        venue: window.invitation?.venue || 'Venue TBA',
        time: window.invitation?.time || '07:00 AM'
      };
      openCalendarModal(dateText, details);
    }
  });
};
