const weddingDate = new Date('2026-12-19T17:00:00+07:00');
const photoCount = 24;
let photoIndex = 0;
const photoPath = (index) => `assets/photos/photo-${String(((index % photoCount) + photoCount) % photoCount + 1).padStart(2, '0')}.jpg`;

// Preload neighboring photos for butter-smooth carousel sliding
function preloadPhoto(index) {
  const img = new Image();
  img.src = photoPath(index);
}
for (let i = 0; i < 4; i += 1) {
  preloadPhoto(i);
  preloadPhoto(photoCount - 1 - i);
}

// Photo carousel elements
const galleryStage = document.querySelector('.gallery-stage');
const activePhoto = document.querySelector('#gallery-active');
const leftSidePhoto = document.querySelector('.gallery-side.left');
const rightSidePhoto = document.querySelector('.gallery-side.right');
const galleryCount = document.querySelector('#gallery-count');
const photoDialog = document.querySelector('#photo-dialog');
const dialogImg = photoDialog.querySelector('img');
const dialogCounter = document.querySelector('#dialog-counter');

let isSliding = false;
let autoSlideTimer = null;
const AUTO_SLIDE_DELAY = 3000; // Snappier, smooth sliding speed

function updatePhotoSources() {
  activePhoto.querySelector('img').src = photoPath(photoIndex);
  leftSidePhoto.querySelector('img').src = photoPath(photoIndex - 1);
  rightSidePhoto.querySelector('img').src = photoPath(photoIndex + 1);
  activePhoto.querySelector('img').alt = `Ảnh cưới ${photoIndex + 1} trên ${photoCount}`;
  galleryCount.textContent = `${photoIndex + 1} / ${photoCount}`;
  preloadPhoto(photoIndex + 2);
  preloadPhoto(photoIndex - 2);
}

function stepPhoto(direction = 1) {
  if (isSliding) return;
  isSliding = true;

  const animClass = direction > 0 ? 'animating-next' : 'animating-prev';
  galleryStage.classList.add(animClass);

  window.setTimeout(() => {
    photoIndex = (photoIndex + direction + photoCount) % photoCount;
    updatePhotoSources();
    galleryStage.classList.remove(animClass);
    // Allow small cooldown before next transition
    window.setTimeout(() => {
      isSliding = false;
    }, 40);
  }, 480);
}

function startAutoSlide() {
  stopAutoSlide();
  autoSlideTimer = window.setInterval(() => {
    if (!photoDialog.open) {
      stepPhoto(1);
    }
  }, AUTO_SLIDE_DELAY);
}

function stopAutoSlide() {
  if (autoSlideTimer) {
    window.clearInterval(autoSlideTimer);
    autoSlideTimer = null;
  }
}

// Arrow and thumbnail click events
document.querySelector('#gallery-prev').addEventListener('click', () => {
  stopAutoSlide();
  stepPhoto(-1);
  startAutoSlide();
});

document.querySelector('#gallery-next').addEventListener('click', () => {
  stopAutoSlide();
  stepPhoto(1);
  startAutoSlide();
});

document.querySelectorAll('[data-gallery-step]').forEach((button) => {
  button.addEventListener('click', () => {
    stopAutoSlide();
    stepPhoto(Number(button.dataset.galleryStep));
    startAutoSlide();
  });
});

// Pause auto-sliding when hovering or interacting with gallery
const galleryCarousel = document.querySelector('.gallery-carousel');
galleryCarousel.addEventListener('mouseenter', stopAutoSlide);
galleryCarousel.addEventListener('mouseleave', startAutoSlide);

// Touch swipe support for mobile
let touchStartX = 0;
let touchStartY = 0;
galleryStage.addEventListener('touchstart', (e) => {
  stopAutoSlide();
  touchStartX = e.changedTouches[0].screenX;
  touchStartY = e.changedTouches[0].screenY;
}, { passive: true });

galleryStage.addEventListener('touchend', (e) => {
  const diffX = e.changedTouches[0].screenX - touchStartX;
  const diffY = e.changedTouches[0].screenY - touchStartY;
  if (Math.abs(diffX) > 40 && Math.abs(diffX) > Math.abs(diffY)) {
    if (diffX < 0) stepPhoto(1); // Swipe left = next
    else stepPhoto(-1); // Swipe right = prev
  }
  startAutoSlide();
}, { passive: true });

// Start carousel on load
updatePhotoSources();
startAutoSlide();

// Accessible lightbox with full navigation
function updateDialogPhoto() {
  dialogImg.style.opacity = '0.3';
  window.setTimeout(() => {
    dialogImg.src = photoPath(photoIndex);
    dialogImg.alt = `Ảnh cưới ${photoIndex + 1} trên ${photoCount}`;
    if (dialogCounter) dialogCounter.textContent = `${photoIndex + 1} / ${photoCount}`;
    dialogImg.style.opacity = '1';
  }, 150);
}

activePhoto.addEventListener('click', () => {
  stopAutoSlide();
  updateDialogPhoto();
  photoDialog.showModal();
});

const dialogCloseBtn = photoDialog.querySelector('.dialog-close');
if (dialogCloseBtn) {
  dialogCloseBtn.addEventListener('click', () => {
    photoDialog.close();
    startAutoSlide();
  });
}

const dialogPrevBtn = document.querySelector('#dialog-prev');
const dialogNextBtn = document.querySelector('#dialog-next');

if (dialogPrevBtn) {
  dialogPrevBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    photoIndex = (photoIndex - 1 + photoCount) % photoCount;
    updatePhotoSources();
    updateDialogPhoto();
  });
}

if (dialogNextBtn) {
  dialogNextBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    photoIndex = (photoIndex + 1) % photoCount;
    updatePhotoSources();
    updateDialogPhoto();
  });
}

photoDialog.addEventListener('click', (event) => {
  if (event.target === photoDialog) {
    photoDialog.close();
    startAutoSlide();
  }
});

window.addEventListener('keydown', (e) => {
  if (!photoDialog.open) return;
  if (e.key === 'ArrowLeft') {
    photoIndex = (photoIndex - 1 + photoCount) % photoCount;
    updatePhotoSources();
    updateDialogPhoto();
  } else if (e.key === 'ArrowRight') {
    photoIndex = (photoIndex + 1) % photoCount;
    updatePhotoSources();
    updateDialogPhoto();
  } else if (e.key === 'Escape') {
    photoDialog.close();
    startAutoSlide();
  }
});

// Party countdown and December 2026 calendar.
function updateCountdown() {
  const remaining = Math.max(0, weddingDate.getTime() - Date.now());
  const parts = [
    Math.floor(remaining / 86400000),
    Math.floor(remaining / 3600000) % 24,
    Math.floor(remaining / 60000) % 60,
    Math.floor(remaining / 1000) % 60,
  ];
  ['days', 'hours', 'minutes', 'seconds'].forEach((key, i) => {
    const el = document.querySelector(`[data-${key}]`);
    if (el) el.textContent = String(parts[i]).padStart(2, '0');
  });
}
updateCountdown();
window.setInterval(updateCountdown, 1000);

const calendar = document.querySelector('#calendar');
if (calendar) {
  ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach((day) => {
    const cell = document.createElement('span');
    cell.className = 'weekday';
    cell.textContent = day;
    calendar.append(cell);
  });
  const monthStart = new Date(2026, 11, 1);
  const offset = (monthStart.getDay() + 6) % 7;
  for (let i = 0; i < offset; i += 1) calendar.append(document.createElement('span'));
  for (let day = 1; day <= 31; day += 1) {
    const cell = document.createElement('span');
    cell.textContent = day;
    if (day === 19) {
      cell.className = 'wedding-day';
      cell.setAttribute('aria-current', 'date');
    }
    calendar.append(cell);
  }
}

const formatGCal = (date) => date.toISOString().replaceAll('-', '').replaceAll(':', '').replace(/\.\d{3}Z$/, 'Z');
const endTime = new Date(weddingDate.getTime() + 3 * 60 * 60 * 1000);
const eventQuery = new URLSearchParams({
  action: 'TEMPLATE',
  text: 'Tiệc cưới Nguyễn Mạnh & Dương Hoa',
  dates: `${formatGCal(weddingDate)}/${formatGCal(endTime)}`,
  ctz: 'Asia/Ho_Chi_Minh',
  location: 'Siêu thị Hưng Thoa, Thôn Ngọ Phúc, Xã Xuân Cẩm, Thành phố Bắc Ninh'
});
const calendarLink = document.querySelector('#calendar-link');
if (calendarLink) {
  calendarLink.href = `https://calendar.google.com/calendar/render?${eventQuery}`;
}

// Open invitation & gentle auto-scroll
const scrollControls = document.querySelector('#scroll-controls');
const scrollToggle = document.querySelector('#scroll-toggle');
let scrollFrame = 0;
let previousFrame = 0;
let autoScrolling = false;
const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function stopScroll(hide = true) {
  autoScrolling = false;
  cancelAnimationFrame(scrollFrame);
  if (scrollToggle) scrollToggle.textContent = 'Tiếp tục';
  if (hide && scrollControls) scrollControls.hidden = true;
}

function animateScroll(time) {
  if (!autoScrolling) return;
  if (previousFrame) {
    window.scrollBy(0, Math.min(50, time - previousFrame) * 0.045);
  }
  previousFrame = time;
  // Automatically stop and hide pill before footer so footer buttons are never occluded
  if (window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 60) {
    stopScroll(true);
    return;
  }
  scrollFrame = requestAnimationFrame(animateScroll);
}

function startScroll() {
  if (reducedMotion || !scrollControls) return;
  scrollControls.hidden = false;
  autoScrolling = true;
  previousFrame = 0;
  if (scrollToggle) scrollToggle.textContent = 'Tạm dừng';
  scrollFrame = requestAnimationFrame(animateScroll);
}

const openInviteBtn = document.querySelector('#open-invite');
if (openInviteBtn) {
  openInviteBtn.addEventListener('click', () => {
    if (bgAudio && bgAudio.paused) {
      playMusic();
    }
    document.querySelector('#invitation').scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
    if (!reducedMotion) window.setTimeout(startScroll, 700);
  });
}

if (scrollToggle) {
  scrollToggle.addEventListener('click', () => {
    if (autoScrolling) stopScroll(false);
    else startScroll();
  });
}

const scrollStopBtn = document.querySelector('#scroll-stop');
if (scrollStopBtn) {
  scrollStopBtn.addEventListener('click', () => stopScroll(true));
}

window.addEventListener('wheel', () => { if (autoScrolling) stopScroll(false); }, { passive: true });
window.addEventListener('touchstart', () => { if (autoScrolling) stopScroll(false); }, { passive: true });

// Background music: "I Do" (911 x Đức Phúc) with seamless loop
const bgAudio = document.querySelector('#bg-audio');
const musicButton = document.querySelector('#music-toggle');
const musicNote = document.querySelector('.music-note');

async function playMusic() {
  if (!bgAudio) return;
  try {
    bgAudio.loop = true;
    await bgAudio.play();
    if (musicButton) {
      musicButton.textContent = 'Tắt nhạc';
      musicButton.setAttribute('aria-pressed', 'true');
    }
    if (musicNote) musicNote.classList.add('playing');
  } catch (err) {
    console.warn('Audio play waiting for user gesture:', err);
    if (musicButton) {
      musicButton.textContent = 'Bật nhạc';
      musicButton.setAttribute('aria-pressed', 'false');
    }
    if (musicNote) musicNote.classList.remove('playing');
  }
}

function pauseMusic() {
  if (!bgAudio) return;
  bgAudio.pause();
  if (musicButton) {
    musicButton.textContent = 'Bật nhạc';
    musicButton.setAttribute('aria-pressed', 'false');
  }
  if (musicNote) musicNote.classList.remove('playing');
}

function toggleMusic() {
  if (!bgAudio) return;
  if (bgAudio.paused) {
    playMusic();
  } else {
    pauseMusic();
  }
}

if (musicButton) {
  musicButton.addEventListener('click', toggleMusic);
}

// When audio ends (safeguard for older browsers), ensure loop restarts immediately
if (bgAudio) {
  bgAudio.addEventListener('ended', () => {
    bgAudio.currentTime = 0;
    bgAudio.play().catch(() => {});
  });
}

// RSVP form handler
const rsvpForm = document.querySelector('#rsvp-form');
if (rsvpForm) {
  rsvpForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const message = `Xác nhận tham dự tiệc cưới Nguyễn Mạnh & Dương Hoa\nKhách mời: ${form.get('name')}\nPhản hồi: ${form.get('response')}`;
    try {
      await navigator.clipboard.writeText(message);
      document.querySelector('#rsvp-note').textContent = '✓ Đã sao chép tin nhắn. Hãy dán và gửi cho gia đình nhé!';
    } catch {
      document.querySelector('#rsvp-note').textContent = message;
    }
  });
}

// Guestbook form handler
const wishesNode = document.querySelector('#wishes');
let wishes = [];
try {
  wishes = JSON.parse(localStorage.getItem('manh-hoa-wishes') || '[]');
} catch {
  wishes = [];
}

function renderWishes() {
  if (!wishesNode) return;
  wishesNode.replaceChildren();
  wishes.slice(-8).reverse().forEach(({ name, message }) => {
    const card = document.createElement('div');
    card.className = 'wish-card';
    const title = document.createElement('strong');
    title.textContent = name;
    const text = document.createElement('span');
    text.textContent = message;
    card.append(title, text);
    wishesNode.append(card);
  });
}
renderWishes();

const wishForm = document.querySelector('#wish-form');
if (wishForm) {
  wishForm.addEventListener('submit', (event) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const name = String(form.get('name')).trim();
    const message = String(form.get('message')).trim();
    if (!name || !message) return;
    wishes.push({ name, message });
    try {
      localStorage.setItem('manh-hoa-wishes', JSON.stringify(wishes));
    } catch {
      // Show wish even if localStorage fails
    }
    renderWishes();
    event.currentTarget.reset();
    document.querySelector('#wish-note').textContent = '✓ Đã lưu lời chúc thành công!';
  });
}

// Gift accordion toggle
const giftToggle = document.querySelector('#gift-toggle');
if (giftToggle) {
  giftToggle.addEventListener('click', (event) => {
    const open = event.currentTarget.getAttribute('aria-expanded') === 'true';
    event.currentTarget.setAttribute('aria-expanded', String(!open));
    document.querySelector('#gift-details').hidden = open;
    event.currentTarget.querySelector('span').textContent = open ? 'Chạm để mở' : 'Chạm để đóng';
  });
}
