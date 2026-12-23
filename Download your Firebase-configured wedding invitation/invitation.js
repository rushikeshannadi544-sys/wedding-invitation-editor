import {
  initializeApp
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-app.js';

import {
  getFirestore,
  doc,
  getDoc
} from 'https://www.gstatic.com/firebasejs/11.6.0/firebase-firestore.js';

import {
  firebaseConfig
} from './firebase-config.js';

const id = new URLSearchParams(window.location.search).get('invite');

if (id) {
  const loadingMessage = document.createElement('div');

  loadingMessage.style.cssText =
    'position:sticky;top:0;z-index:999;' +
    'background:#fbf5e6;padding:10px;' +
    'text-align:center;font:16px Georgia';

  loadingMessage.textContent = 'Loading invitation…';
  document.body.prepend(loadingMessage);

  try {
    // Firebase initialization
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);

    const snap = await getDoc(
      doc(db, 'invitations', id)
    );

    if (!snap.exists() || !snap.data().published) {
      throw new Error('Invitation not found or not published');
    }

    const d = snap.data();

    // Update text without changing other HTML elements
    const put = (selector, value) => {
      const element = document.querySelector(selector);

      if (
        element &&
        value !== undefined &&
        value !== null
      ) {
        element.textContent = value;
      }
    };

    // Update valid HTTPS links
    const link = (selector, value) => {
      const element = document.querySelector(selector);

      if (
        element &&
        typeof value === 'string' &&
        /^https:\/\//.test(value)
      ) {
        element.href = value;
      }
    };

    // ==========================================
    // 1. COUPLE NAMES
    // ==========================================

    const groom = (d.groom || '').trim();
    const bride = (d.bride || '').trim();

    const names = document.querySelectorAll('#s2 h2.nm');

    if (names[0]) {
      names[0].textContent = groom;
    }

    if (names[1]) {
      names[1].textContent = bride;
    }

    // ==========================================
    // 2. DECORATIVE WEDDING MONOGRAM
    // ==========================================

    const monogram = document.getElementById('coupleInitials');

    if (monogram) {
      const first = monogram.querySelector('.monogram-first');
      const second = monogram.querySelector('.monogram-second');

      if (first && second) {
        first.textContent = groom.charAt(0).toUpperCase();
        second.textContent = bride.charAt(0).toUpperCase();
      } else {
        // Fallback for the original HTML structure
        monogram.textContent =
          groom.charAt(0).toUpperCase() +
          bride.charAt(0).toUpperCase();
      }

      monogram.setAttribute(
        'aria-label',
        `${groom} and ${bride} wedding monogram`
      );
    }

    // ==========================================
    // 3. BLESSINGS
    // ==========================================

    const blessings = document.querySelectorAll(
      '.blessing .bl-nm'
    );

    if (blessings[0]) {
      blessings[0].textContent = d.blessing1 || '';
    }

    if (blessings[1]) {
      blessings[1].textContent = d.blessing2 || '';
    }

    // ==========================================
    // 4. WEDDING DATE AND TIME
    // ==========================================

    const dateContainer = document.querySelector('#datepill .d');

    if (dateContainer && d.dateLabel != null) {
      const dateText = dateContainer.querySelector('.date-text');

      if (dateText) {
        dateText.textContent = d.dateLabel;
      } else {
        // Preserve the existing calendar SVG icon
        let textNode = Array.from(dateContainer.childNodes)
          .find(node => node.nodeType === Node.TEXT_NODE);

        if (textNode) {
          textNode.textContent = d.dateLabel;
        } else {
          const span = document.createElement('span');
          span.className = 'date-text';
          span.textContent = d.dateLabel;
          dateContainer.appendChild(span);
        }
      }
    }

    put('#datepill .t', d.timeLabel);

    // ==========================================
    // 5. WEDDING VENUE
    // ==========================================

    put('#s2 .venue b', d.venue);
    put('#s2 .venue span', d.address);
    link('#s2 .venue', d.map);

    // ==========================================
    // 6. EVENTS AND VENUES
    // ==========================================

    const eventRows = document.querySelectorAll('#s8 .vn');

    (d.events || []).forEach((event, index) => {
      const row = eventRows[index];

      if (!row) return;

      const set = (selector, value) => {
        const element = row.querySelector(selector);

        if (element && value != null) {
          element.textContent = value;
        }
      };

      set('.dtile em', event.month);
      set('.dtile b', event.day);
      set('.dtile span', event.weekday);

      set('.tx h3', event.title);
      set('.tx .tm', event.time);
      set('.tx .pl', event.place);

      const mapLink = row.querySelector('a.map');

      if (
        mapLink &&
        typeof event.map === 'string' &&
        /^https:\/\//.test(event.map)
      ) {
        mapLink.href = event.map;
      }
    });

    // ==========================================
    // 7. CALENDAR POPUP
    // ==========================================

    put(
      '#calSheet h3',
      `Wedding of ${groom} & ${bride}`
    );

    const calendarRows = document.querySelectorAll(
      '#calSheet .rw'
    );

    if (calendarRows[0]) {
      const dateSpan = calendarRows[0].querySelector('span');

      if (dateSpan) {
        dateSpan.textContent = d.dateLabel || '';

        const timeElement = document.createElement('small');
        timeElement.textContent = `${d.timeLabel || ''} onwards`;

        dateSpan.appendChild(timeElement);
      }
    }

    if (calendarRows[1]) {
      const venueSpan = calendarRows[1].querySelector('span');

      if (venueSpan) {
        venueSpan.textContent = d.venue || '';

        const addressElement = document.createElement('small');
        addressElement.textContent = d.address || '';

        venueSpan.appendChild(addressElement);
      }
    }

    // ==========================================
    // 8. GOOGLE CALENDAR AND ICS DETAILS
    // ==========================================

    const config = window.CONFIG;

    if (config) {
      config.event.title = `Wedding of ${groom} & ${bride}`;
      config.event.where = `${d.venue || ''}, ${d.address || ''}`;
      config.event.map = d.map || '';
    }

    if (d.startLocal && config) {
      const start = new Date(d.startLocal);

      if (!Number.isNaN(start.getTime())) {
        const end = new Date(
          start.getTime() + 4 * 60 * 60 * 1000
        );

        const formatUTC = date =>
          date.toISOString()
            .replace(/[-:]/g, '')
            .replace(/\.\d{3}/, '');

        const formatLocal = date => {
          const parts = new Intl.DateTimeFormat('en-GB', {
            timeZone: 'Asia/Kolkata',
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
            second: '2-digit',
            hourCycle: 'h23'
          }).formatToParts(date);

          const getPart = type =>
            parts.find(part => part.type === type)?.value || '';

          return (
            getPart('year') +
            getPart('month') +
            getPart('day') +
            'T' +
            getPart('hour') +
            getPart('minute') +
            getPart('second')
          );
        };

        config.event.startLocal = formatLocal(start);
        config.event.endLocal = formatLocal(end);
        config.event.tz = 'Asia/Kolkata';
        config.event.startUTC = formatUTC(start);
        config.event.endUTC = formatUTC(end);
      }
    }

    // ==========================================
    // 9. ENGAGEMENT ALBUM PHOTOS
    // ==========================================

    if (Array.isArray(d.photos) && d.photos.length > 0) {
      const photoRow = document.querySelector('#photoRow');

      if (photoRow) {
        const validPhotos = d.photos.filter(
          url => typeof url === 'string' &&
                 /^https:\/\//.test(url)
        );

        if (validPhotos.length > 0) {
          photoRow.innerHTML = '';

          validPhotos.forEach((url, index) => {
            const frame = document.createElement('div');
            frame.className = 'frame';

            const image = document.createElement('img');
            image.src = url;
            image.alt = `Engagement photo ${index + 1}`;
            image.decoding = 'async';

            frame.appendChild(image);
            photoRow.appendChild(frame);
          });

          delete photoRow.dataset.noauto;

          const photoCount = document.querySelector('#photoCount');

          if (photoCount) {
            photoCount.textContent =
              `1 / ${validPhotos.length}`;
          }
        }
      }
    }

    // ==========================================
    // 10. SPECIAL THANKS
    // ==========================================

    put(
      '.credit .thanks',
      `Special Thanks to ${groom} & ${bride}`
    );

    // ==========================================
    // 11. PAGE TITLE
    // ==========================================

    document.title =
      `${groom} & ${bride} · Wedding Invitation`;

    // ==========================================
    // 12. REFRESH LAYOUT
    // ==========================================

    loadingMessage.remove();

    setTimeout(() => {
      window.dispatchEvent(new Event('resize'));
    }, 100);

  } catch (e) {
    console.error('Invitation loading failed:', e);

    loadingMessage.textContent =
      e.message || 'Could not load invitation';
  }
}
