export const invitation = {
  monogram: 'JF+',
  babyName: 'JOSIAH FRAE',
  headline: 'Welcome, little light.',
  intro: 'A little blessing, a lifetime of love.',
  date: 'MONDAY, DECEMBER 21, 2026',
  time: '06:16 AM',
  // Structured event values used for the "Add Event" link & calendar file (.ics)
  // eventDate: YYYY-MM-DD, eventTime: HH:MM (24-hour, local time)
  eventDate: '2026-12-21',
  eventTime: '06:16',
  venue: 'PLEASE ADD CHURCH / VENUE',
  address: 'PLEASE ADD ADDRESS',
  calendarLink: {
    text: 'Add to Calendar',
    url: 'https://calendar.google.com/calendar/u/0/r?tab=mc',
    description: 'Josiah Christening - Welcome little light',
    alarmTime: '06:16',
    snoozeMinutes: 5
  },
  mapLink: {
    text: 'View Location on Map',
    anchor: '#map-modal',
    lat: 12.665261487375632, 
    lng: 123.8755644763829
   
  },
  parents: 'WITH LOVE, THE FAMILY',
  closing: "We can't wait to celebrate with you.",
  closingNote: 'Thank you for being part of this beautiful beginning.',
};

export const photoSlots = [
  {
    id: 'cover-01',
    filename: 'josiah-cover-01.jpg',
    label: 'First little portrait',
    className: 'photo-one',
  },
  {
    id: 'cover-02',
    filename: 'josiah-cover-02.jpg',
    label: 'A favorite little moment',
    className: 'photo-two',
  },
  {
    id: 'cover-03',
    filename: 'josiah-cover-03.jpg',
    label: 'Sweetest smile',
    className: 'photo-three',
  },
  {
    id: 'event',
    filename: 'josiah-event-photo.jpg',
    label: 'Christening portrait',
    className: 'photo-event',
  },
];