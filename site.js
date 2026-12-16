'use strict';

// All content stays accessible without JavaScript; controls enhance navigation and exploration.
const header = document.querySelector('#site-header');
const indexToggle = document.querySelector('.index-toggle');
const indexDrawer = document.querySelector('#index-drawer');
const indexClose = document.querySelector('.index-close');

function openDrawer() {
  indexDrawer.hidden = false;
  document.documentElement.classList.add('drawer-open');
  document.body.classList.add('drawer-open');
  indexToggle.setAttribute('aria-expanded', 'true');
  indexClose.focus({ focusVisible: false });
}

function closeDrawer(restoreFocus = false) {
  if (indexDrawer.hidden) return;
  indexDrawer.hidden = true;
  document.documentElement.classList.remove('drawer-open');
  document.body.classList.remove('drawer-open');
  indexToggle.setAttribute('aria-expanded', 'false');
  if (restoreFocus) indexToggle.focus();
}

indexToggle.addEventListener('click', () => {
  if (indexDrawer.hidden) openDrawer();
  else closeDrawer(false);
});

indexClose.addEventListener('click', event => {
  closeDrawer(event.detail === 0);
});
indexDrawer.querySelectorAll('[data-drawer-link]').forEach(link => {
  link.addEventListener('click', () => closeDrawer(false));
});

document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !indexDrawer.hidden) {
    event.preventDefault();
    closeDrawer(true);
  }
});

// Scroll-aware header: pins smoothly when scrolling up, tucks away on downward scroll.
let lastScrollY = window.scrollY;
window.addEventListener('scroll', () => {
  const currentY = window.scrollY;
  if (!indexDrawer.hidden || currentY < 88) {
    header.classList.remove('is-hidden');
  } else if (currentY > lastScrollY + 8) {
    header.classList.add('is-hidden');
  } else if (currentY < lastScrollY - 6) {
    header.classList.remove('is-hidden');
  }
  lastScrollY = currentY;
}, { passive: true });

// Live Hong Kong clock (tabular 24h).
const clock = document.querySelector('#hk-clock');
function updateClock() {
  const now = new Date();
  clock.dateTime = now.toISOString();
  clock.textContent = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Hong_Kong',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false
  }).format(now);
}
updateClock();
setInterval(updateClock, 30000);

// Places switcher.
const cities = {
  beijing: {
    code: 'BJS',
    kicker: '01 / China',
    title: 'Beijing',
    description: 'Born here.'
  },
  toronto: {
    code: 'YYZ',
    kicker: '02 / Canada',
    title: 'Toronto',
    description: 'Attended elementary school through part of high school here. Played at the highest level of baseball for my age since middle school. City champion and provincial finalist. Proud alum of the Etobicoke Rangers and Ontario Royals.'
  },
  connecticut: {
    code: 'CT',
    kicker: '03 / 2017',
    title: 'Connecticut',
    description: 'Graduated from The Hotchkiss School with my high school diploma and played varsity baseball there.'
  },
  baltimore: {
    code: 'BWI',
    kicker: '04 / 2017–2021',
    title: 'Baltimore',
    description: 'Johns Hopkins · Applied Math & Statistics.'
  },
  newyork: {
    code: 'NYC',
    kicker: '05 / 2022–2023',
    title: 'New York',
    description: 'Columbia · Financial Engineering.'
  },
  hongkong: {
    code: 'HKG',
    kicker: '06 / Now',
    title: 'Hong Kong',
    description: 'CUHK Statistics PhD. Jain Global, Pulsar Trading & Kronos Research.'
  }
};

const cityButtons = document.querySelectorAll('[data-city]');
cityButtons.forEach(button => button.addEventListener('click', () => {
  const city = cities[button.dataset.city];
  if (!city) return;
  cityButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  ['code', 'kicker', 'title', 'description'].forEach(key => {
    document.getElementById(`city-${key}`).textContent = city[key];
  });
}));

function stepCity(step) {
  const buttons = [...cityButtons];
  const active = buttons.findIndex(button => button.getAttribute('aria-pressed') === 'true');
  const next = buttons[(active + step + buttons.length) % buttons.length];
  next.click();
  return next;
}

document.querySelector('.next-city').addEventListener('click', () => stepCity(1));
document.querySelector('.route-track').addEventListener('keydown', event => {
  if (['ArrowLeft', 'ArrowUp', 'ArrowRight', 'ArrowDown'].includes(event.key)) {
    event.preventDefault();
    const dir = (event.key === 'ArrowLeft' || event.key === 'ArrowUp') ? -1 : 1;
    stepCity(dir).focus();
  }
});

// Work location filter.
const filterButtons = document.querySelectorAll('[data-filter]');
const experienceRows = document.querySelectorAll('.experience-row');
filterButtons.forEach(button => button.addEventListener('click', () => {
  const filter = button.dataset.filter;
  let count = 0;
  experienceRows.forEach(row => {
    row.hidden = filter !== 'all' && row.dataset.location !== filter;
    if (!row.hidden) count++;
  });
  filterButtons.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
  document.querySelector('#experience-count').textContent = `${count} experience${count === 1 ? '' : 's'}`;
}));

// Photo gallery.
const photos = [
  {
    src: 'hkiss_bsbl2.jpg',
    alt: 'Yulin pitching in a Hotchkiss uniform with his throwing arm and blue glove extended'
  },
  {
    src: 'pitching.jpg',
    alt: 'Yulin following through on a pitch on a floodlit baseball field at dusk'
  }
];

let photoIndex = 0;
function showPhoto(step) {
  photoIndex = (photoIndex + step + photos.length) % photos.length;
  const photo = photos[photoIndex];
  const image = document.querySelector('#baseball-photo');
  image.src = photo.src;
  image.alt = photo.alt;
  document.querySelector('#photo-count').textContent =
    `${String(photoIndex + 1).padStart(2, '0')} / ${String(photos.length).padStart(2, '0')}`;
}

document.querySelector('#previous-photo').addEventListener('click', () => showPhoto(-1));
document.querySelector('#next-photo').addEventListener('click', () => showPhoto(1));
document.querySelector('.gallery').addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    showPhoto(event.key === 'ArrowLeft' ? -1 : 1);
  }
});

let swipeStart;
const photoSurface = document.querySelector('.photo-wrap');
photoSurface.addEventListener('pointerdown', event => {
  if (event.pointerType === 'mouse') return;
  swipeStart = { x: event.clientX, y: event.clientY };
  photoSurface.setPointerCapture(event.pointerId);
});
photoSurface.addEventListener('pointerup', event => {
  if (!swipeStart) return;
  const dx = event.clientX - swipeStart.x;
  const dy = event.clientY - swipeStart.y;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5) showPhoto(dx < 0 ? 1 : -1);
  swipeStart = null;
});
photoSurface.addEventListener('pointercancel', () => { swipeStart = null; });

// Email obfuscation and clipboard copy.
function getEmailAddress() {
  return document.querySelector('#email-address')
    .textContent
    .trim()
    .replace(/\s*\[AT\]\s*/i, String.fromCharCode(64));
}

document.querySelectorAll('[data-email-link]').forEach(link => link.addEventListener('click', event => {
  event.preventDefault();
  window.location.href = `mailto:${getEmailAddress()}`;
}));

let copyTimer;
document.querySelector('#copy-email').addEventListener('click', async () => {
  const status = document.querySelector('#copy-status');
  clearTimeout(copyTimer);
  try {
    await navigator.clipboard.writeText(getEmailAddress());
    status.textContent = 'Copied to clipboard.';
  } catch {
    status.textContent = 'Select the address above and replace [AT] with @.';
  }
  copyTimer = setTimeout(() => { status.textContent = ''; }, 5000);
});

// Subtle section entrance reveal matching LO:TECH rhythm.
const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
const revealNodes = document.querySelectorAll('[data-reveal]');
if (!motionQuery.matches && 'IntersectionObserver' in window) {
  document.documentElement.classList.add('js-ready');
  const observer = new IntersectionObserver((entries, obs) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('is-visible');
      obs.unobserve(entry.target);
    });
  }, { rootMargin: '0px 0px 8% 0px', threshold: 0.01 });
  revealNodes.forEach(node => observer.observe(node));

  document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', () => {
      revealNodes.forEach(node => node.classList.add('is-visible'));
    });
  });
}
