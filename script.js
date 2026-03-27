/**
 * script.js — Undangan Isro' Mi'roj Islami Premium
 * Author: Antigravity AI
 * Features: Cover open, GSAP/CSS animations, countdown timer,
 *           background music toggle, guestbook (localStorage), share
 */

'use strict';

/* ============================================================
   SECTION 1: DOM REFERENCES
   ============================================================ */
const coverEl    = document.getElementById('cover');
const btnOpen    = document.getElementById('btn-open');
const mainEl     = document.getElementById('main-content');
const bgMusic    = document.getElementById('bg-music');
const musicBtn   = document.getElementById('music-btn');
const musicIcon  = document.getElementById('music-icon');
const btnShareWa = document.getElementById('btn-share-wa');
const btnCopy    = document.getElementById('btn-copy');
const gbForm     = document.getElementById('guestbook-form');
const gbList     = document.getElementById('guestbook-list');
const toastEl    = document.getElementById('toast');

/* ============================================================
   SECTION 2: GENERATE STARS ON COVER
   ============================================================ */
(function generateStars() {
  const container = document.getElementById('stars');
  if (!container) return;
  const count = 60;
  for (let i = 0; i < count; i++) {
    const star = document.createElement('div');
    star.className = 'star';
    star.style.cssText = `
      left: ${Math.random() * 100}%;
      top: ${Math.random() * 80}%;
      --dur: ${2.5 + Math.random() * 3}s;
      --delay: ${Math.random() * 4}s;
      width: ${1 + Math.random() * 3}px;
      height: ${1 + Math.random() * 3}px;
      opacity: ${0.4 + Math.random() * 0.6};
    `;
    container.appendChild(star);
  }
})();

/* ============================================================
   SECTION 3: COVER — "BUKA UNDANGAN"
   ============================================================ */
function openInvitation() {
  // 1. Animate cover out
  coverEl.classList.add('is-closed');

  // 2. Show main content
  setTimeout(() => {
    coverEl.style.display = 'none';
    mainEl.setAttribute('aria-hidden', 'false');
    mainEl.classList.add('is-open');

    // 3. Show music button
    musicBtn.classList.add('visible');

    // 4. Auto-play music
    tryPlayMusic();

    // 5. Trigger scroll-based reveals
    initRevealObserver();

    // 6. Trigger hero section immediately
    document.querySelectorAll('#section-hero .reveal-elem').forEach((el, i) => {
      setTimeout(() => el.classList.add('is-visible'), i * 180);
    });

    // 7. GSAP scroll-trigger (optional premium)
    initGSAP();

  }, 850);
}

btnOpen.addEventListener('click', openInvitation);

// Allow keyboard activation
btnOpen.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openInvitation(); }
});

/* ============================================================
   SECTION 4: SCROLL-BASED REVEAL (IntersectionObserver)
   ============================================================ */
function initRevealObserver() {
  const elems = document.querySelectorAll('.reveal-elem');

  const observer = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (entry.isIntersecting) {
        const el = entry.target;
        const delay = parseFloat(el.dataset.delay || 0) * 1000;
        setTimeout(() => el.classList.add('is-visible'), delay);
        observer.unobserve(el);
      }
    });
  }, { threshold: 0.05, rootMargin: '0px 0px -20px 0px' });

  elems.forEach(el => {
    // If already in/above viewport, mark visible immediately
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight) {
      const delay = parseFloat(el.dataset.delay || 0) * 1000;
      setTimeout(() => el.classList.add('is-visible'), delay);
    } else {
      observer.observe(el);
    }
  });
}

/* ============================================================
   SECTION 5: GSAP ANIMATIONS (enhanced if GSAP is available)
   NOTE: We do NOT use gsap.from() with opacity on elements that
   are already managed by the CSS reveal-elem/.is-visible system,
   to avoid conflicts. GSAP is used only for subtle extra effects.
   ============================================================ */
function initGSAP() {
  if (typeof gsap === 'undefined' || typeof ScrollTrigger === 'undefined') return;

  gsap.registerPlugin(ScrollTrigger);

  // Subtle parallax background position on heavy sections (no opacity conflict)
  gsap.utils.toArray('.countdown-section, .closing-section').forEach(section => {
    gsap.fromTo(section,
      { backgroundPositionY: '30%' },
      {
        backgroundPositionY: '70%',
        ease: 'none',
        scrollTrigger: {
          trigger: section,
          start: 'top bottom',
          end: 'bottom top',
          scrub: true,
        }
      }
    );
  });
}

/* ============================================================
   SECTION 6: COUNTDOWN TIMER
   ============================================================ */
// Target: 27 Januari 2026, 08:00 WITA (UTC+8)
const EVENT_DATE = new Date('2026-01-27T08:00:00+08:00');

const cdHari  = document.getElementById('cd-hari');
const cdJam   = document.getElementById('cd-jam');
const cdMenit = document.getElementById('cd-menit');
const cdDetik = document.getElementById('cd-detik');

function updateCountdown() {
  const now  = new Date();
  const diff = EVENT_DATE - now;

  if (diff <= 0) {
    // Event has started/passed — show a message
    ['cd-hari','cd-jam','cd-menit','cd-detik'].forEach(id => {
      const el = document.getElementById(id);
      if (el) el.textContent = '00';
    });
    const dateLabel = document.querySelector('.countdown-date-label');
    if (dateLabel) dateLabel.textContent = '🌙 Acara sedang berlangsung — Ahad hadir bersama kami!';
    return;
  }

  const days    = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours   = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
  const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
  const seconds = Math.floor((diff % (1000 * 60)) / 1000);

  setCounter(cdHari,  days,    2);
  setCounter(cdJam,   hours,   2);
  setCounter(cdMenit, minutes, 2);
  setCounter(cdDetik, seconds, 2);
}

function setCounter(el, value, pad) {
  if (!el) return;
  const formatted = String(value).padStart(pad, '0');
  if (el.textContent !== formatted) {
    el.classList.remove('flip');
    // Trigger reflow for animation restart
    void el.offsetWidth;
    el.classList.add('flip');
    el.textContent = formatted;
  }
}

// Start immediately then every second
updateCountdown();
setInterval(updateCountdown, 1000);

/* ============================================================
   SECTION 7: BACKGROUND MUSIC
   ============================================================ */
let isMusicPlaying = false;

function tryPlayMusic() {
  if (!bgMusic) return;
  const playPromise = bgMusic.play();
  if (playPromise !== undefined) {
    playPromise
      .then(() => {
        isMusicPlaying = true;
        updateMusicIcon(true);
      })
      .catch(() => {
        // Autoplay blocked — user hasn't interacted yet
        isMusicPlaying = false;
        updateMusicIcon(false);
      });
  }
}

musicBtn.addEventListener('click', () => {
  if (isMusicPlaying) {
    bgMusic.pause();
    isMusicPlaying = false;
    updateMusicIcon(false);
    showToast('🔇 Musik dijeda');
  } else {
    bgMusic.play()
      .then(() => {
        isMusicPlaying = true;
        updateMusicIcon(true);
        showToast('🎵 Memutar musik...');
      })
      .catch(() => showToast('Gagal memutar musik'));
  }
});

function updateMusicIcon(playing) {
  if (playing) {
    musicBtn.classList.add('is-playing');
    musicIcon.innerHTML = `<path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>`;
  } else {
    musicBtn.classList.remove('is-playing');
    musicIcon.innerHTML = `<path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/>`;
  }
}

/* ============================================================
   SECTION 8: GUESTBOOK — localStorage
   ============================================================ */
const STORAGE_KEY = 'isromiraj_pangkelembun_guestbook';

/** Load messages from localStorage */
function loadMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || getInitialMessages();
  } catch {
    return getInitialMessages();
  }
}

/** Save messages to localStorage */
function saveMessages(msgs) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(msgs));
  } catch { /* quota exceeded — silent fail */ }
}

/** Seed messages to make it look active */
function getInitialMessages() {
  return [
    {
      id: 1,
      name: 'H. Muhammad Anwar',
      from: 'Tokoh Masyarakat Pangkelembun',
      message: 'Barakallahu fiikum. Semoga acara peringatan Isro\' Mi\'roj ini membawa keberkahan bagi seluruh warga Pangkelembun. Kami siap hadir InsyaAllah.',
      time: '2026-01-25T09:30:00',
    },
    {
      id: 2,
      name: 'Ibu Siti Rahmawati',
      from: 'Majelis Ta\'lim Al-Hidayah',
      message: 'Syukran atas undangannya. Semoga majelis ini diberkahi Allah dan menjadi ladang pahala bagi kita semua. Aamiin ya Rabbal Alamin.',
      time: '2026-01-25T14:15:00',
    },
    {
      id: 3,
      name: 'Ustad Haris Wijaya',
      from: 'Pesantren Al-Qur\'an Tabalong',
      message: 'Alhamdulillah, kabar gembira bagi umat Islam di Pangkelembun. Semoga kita bisa mengambil hikmah dari perjalanan agung Rasulullah ﷺ.',
      time: '2026-01-26T08:00:00',
    },
  ];
}

/** Render a single message card */
function renderMessage(msg) {
  const card = document.createElement('div');
  card.className = 'gb-msg-card';
  const initials = (msg.name || '?').trim().split(' ').map(w => w[0]).slice(0, 2).join('').toUpperCase();
  const timeStr = formatTime(msg.time);

  card.innerHTML = `
    <div class="gb-msg-header">
      <div class="gb-avatar">${initials}</div>
      <div class="gb-meta">
        <span class="gb-name">${escapeHtml(msg.name)}</span>
        <span class="gb-from">${escapeHtml(msg.from || '')}</span>
      </div>
      <span class="gb-time">${timeStr}</span>
    </div>
    <p class="gb-text">${escapeHtml(msg.message)}</p>
  `;
  return card;
}

/** Render all messages */
function renderAllMessages() {
  if (!gbList) return;
  gbList.innerHTML = '';
  const msgs = loadMessages();
  // Newest first
  [...msgs].reverse().forEach(msg => {
    gbList.appendChild(renderMessage(msg));
  });
}

/** Handle form submit */
if (gbForm) {
  gbForm.addEventListener('submit', (e) => {
    e.preventDefault();

    const nameInput = document.getElementById('gb-name');
    const fromInput = document.getElementById('gb-from');
    const msgInput  = document.getElementById('gb-msg');

    const name    = nameInput.value.trim();
    const from    = fromInput.value.trim();
    const message = msgInput.value.trim();

    if (!name) { showToast('⚠️ Mohon isi nama Anda'); nameInput.focus(); return; }
    if (!message) { showToast('⚠️ Mohon isi pesan Anda'); msgInput.focus(); return; }

    const msgs = loadMessages();
    const newMsg = {
      id: Date.now(),
      name,
      from,
      message,
      time: new Date().toISOString(),
    };

    msgs.push(newMsg);
    saveMessages(msgs);
    renderAllMessages();

    // Reset form
    gbForm.reset();
    showToast('✅ Ucapan Anda telah terkirim. Jazakumullah!');

    // Scroll to list
    setTimeout(() => gbList.scrollIntoView({ behavior: 'smooth', block: 'start' }), 200);
  });
}

// Initial render
renderAllMessages();

/* ============================================================
   SECTION 9: SHARE BUTTONS
   ============================================================ */
if (btnShareWa) {
  btnShareWa.addEventListener('click', () => {
    const text = encodeURIComponent(
      `🌙 *Undangan Peringatan Isro\' Mi\'roj Nabi Muhammad SAW 1447 H*\n\n` +
      `📅 Ahad, 27 Januari 2026\n` +
      `⏰ Pukul 08.00 WITA\n` +
      `📍 Majelis Ta\'lim Al-Muhajirin, Desa Pangkelembun, Tabalong\n\n` +
      `Kami mengundang Bapak/Ibu/Sdr untuk hadir dan bersama-sama mengambil hikmah dari peristiwa agung Isro\' Mi\'roj Rasulullah ﷺ.\n\n` +
      `🔗 Buka undangan digital:\n${window.location.href}`
    );
    window.open(`https://api.whatsapp.com/send?text=${text}`, '_blank', 'noopener,noreferrer');
  });
}

if (btnCopy) {
  btnCopy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      showToast('✅ Tautan berhasil disalin!');
    } catch {
      // Fallback
      const ta = document.createElement('textarea');
      ta.value = window.location.href;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.select();
      document.execCommand('copy');
      document.body.removeChild(ta);
      showToast('✅ Tautan berhasil disalin!');
    }
  });
}

/* ============================================================
   SECTION 10: TOAST NOTIFICATION
   ============================================================ */
let toastTimer;
function showToast(msg, duration = 2800) {
  if (!toastEl) return;
  clearTimeout(toastTimer);
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), duration);
}

/* ============================================================
   SECTION 11: UTILITY HELPERS
   ============================================================ */
function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function formatTime(isoStr) {
  try {
    const d = new Date(isoStr);
    const now = new Date();
    const diffMs = now - d;
    const diffMin = Math.floor(diffMs / 60000);
    const diffHr  = Math.floor(diffMs / 3600000);
    const diffDay = Math.floor(diffMs / 86400000);

    if (diffMin < 1) return 'Baru saja';
    if (diffMin < 60) return `${diffMin} mnt lalu`;
    if (diffHr < 24) return `${diffHr} jam lalu`;
    if (diffDay < 7) return `${diffDay} hari lalu`;
    return d.toLocaleDateString('id-ID', { day:'numeric', month:'short' });
  } catch {
    return '';
  }
}

/* ============================================================
   SECTION 12: FLOATING BACK-TO-TOP ON SCROLL
   ============================================================ */
window.addEventListener('scroll', () => {
  // Subtle parallax on cover crescent if visible
  if (!coverEl.classList.contains('is-closed')) return;

  const scrollY = window.scrollY;

  // Lazy trigger reveals for sections already passed
  document.querySelectorAll('.reveal-elem:not(.is-visible)').forEach(el => {
    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight * 0.92) {
      const delay = parseFloat(el.dataset.delay || 0) * 1000;
      setTimeout(() => el.classList.add('is-visible'), delay);
    }
  });
}, { passive: true });

/* ============================================================
   SECTION 13: ENTRY — SHOW COVER ANIMATION
   ============================================================ */
// Make sure cover is visible on load (in case CSS was cached with is-closed)
coverEl.classList.remove('is-closed');
