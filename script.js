// Guest personalization via URL parameter ?guest=TenKhach
(function applyGuestName() {
  try {
    const params = new URLSearchParams(window.location.search);
    const guest = params.get('guest');
    if (!guest || !guest.trim()) return;
    const name = guest.trim();
    
    // Update welcome section
    const welcomeH2 = document.querySelector('.welcome h2');
    if (welcomeH2) welcomeH2.textContent = `Kính mời ${name}`;
    
    const welcomeP = document.querySelector('.welcome > p:not(.eyebrow)');
    if (welcomeP) welcomeP.textContent = `Gia đình chúng tôi trân trọng kính mời ${name} đến dự lễ thành hôn của hai con.`;
    
    // Update page title
    document.title = `Thiệp cưới - Kính mời ${name}`;
  } catch(e) {}
})();

// Guest personalization via URL parameters: ?guest=TenKhach hoặc ?k=TenKhach hoặc ?to=TenKhach
(function initGuestPersonalization() {
  try {
    const params = new URLSearchParams(window.location.search);
    const guest = params.get('guest') || params.get('k') || params.get('to') || params.get('name') || '';
    const cleanGuest = guest.trim();
    if (!cleanGuest) return;

    // Update document title
    document.title = `Thiệp cưới Nguyễn Mạnh & Dương Hoa - Kính gửi ${cleanGuest}`;

    // Update Cover
    const coverContainer = document.querySelector('#cover-guest-container');
    if (coverContainer) {
      coverContainer.innerHTML = `<div class="guest-tag">Kính gửi: <strong>${escapeHtml(cleanGuest)}</strong></div>`;
    }

    // Update Welcome section
    const welcomeTitle = document.querySelector('#welcome-title');
    if (welcomeTitle) {
      welcomeTitle.textContent = `Trân trọng kính mời`;
    }

    const welcomeGuestContainer = document.querySelector('#welcome-guest-container');
    if (welcomeGuestContainer) {
      welcomeGuestContainer.innerHTML = `
        <div class="guest-personal-card">
          <span>Kính gửi</span>
          ${escapeHtml(cleanGuest)}
        </div>
      `;
    }

    const welcomeDesc = document.querySelector('#welcome-desc');
    if (welcomeDesc) {
      welcomeDesc.innerHTML = `Gia đình chúng tôi trân trọng kính mời <strong>${escapeHtml(cleanGuest)}</strong> đến dự lễ thành hôn của hai con.`;
    }

    const welcomeHonor = document.querySelector('#welcome-honor');
    if (welcomeHonor) {
      welcomeHonor.innerHTML = `Sự hiện diện của <strong>${escapeHtml(cleanGuest)}</strong> là niềm vinh hạnh lớn của gia đình chúng tôi.`;
    }

    // Auto-fill RSVP guest name input
    const rsvpNameInput = document.querySelector('#guest-name');
    if (rsvpNameInput && !rsvpNameInput.value) {
      rsvpNameInput.value = cleanGuest;
    }
  } catch (err) {
    console.warn('Guest personalization init error:', err);
  }

  function escapeHtml(str) {
    const div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }
})();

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
    // Cooldown nhẹ nhàng
    window.setTimeout(() => {
      isSliding = false;
    }, 30);
  }, 420);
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
    // Tốc độ trượt nhanh hơn chút, vẫn mượt mà êm ái
    window.scrollBy(0, Math.min(50, time - previousFrame) * 0.075);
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

// Romantic Falling Petals Effect (Cánh hoa rơi lãng mạn)
(function initPetalsEffect() {
  const canvas = document.querySelector('#petals-canvas');
  if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const ctx = canvas.getContext('2d');
  let width = (canvas.width = window.innerWidth);
  let height = (canvas.height = window.innerHeight);

  window.addEventListener('resize', () => {
    width = canvas.width = window.innerWidth;
    height = canvas.height = window.innerHeight;
  }, { passive: true });

  const petalColors = [
    { fill: 'rgba(255, 192, 203, 0.7)', stroke: 'rgba(255, 160, 180, 0.8)' },
    { fill: 'rgba(255, 218, 224, 0.75)', stroke: 'rgba(255, 182, 193, 0.85)' },
    { fill: 'rgba(255, 182, 193, 0.65)', stroke: 'rgba(240, 128, 128, 0.7)' },
    { fill: 'rgba(248, 200, 210, 0.7)', stroke: 'rgba(230, 150, 165, 0.75)' },
    { fill: 'rgba(243, 215, 150, 0.55)', stroke: 'rgba(217, 183, 109, 0.65)' } // vàng ánh kim nhẹ
  ];

  class Petal {
    constructor() {
      this.reset(true);
    }

    reset(initial = false) {
      this.x = Math.random() * width;
      this.y = initial ? Math.random() * height : -20;
      this.size = 9 + Math.random() * 8; // Kích thước cánh hoa
      this.speedY = 0.6 + Math.random() * 0.9; // Rơi chậm rãi nhẹ nhàng
      this.speedX = (Math.random() - 0.5) * 0.8;
      this.rotation = Math.random() * Math.PI * 2;
      this.rotationSpeed = (Math.random() - 0.5) * 0.02;
      this.swing = Math.random() * Math.PI * 2;
      this.swingSpeed = 0.015 + Math.random() * 0.02;
      this.color = petalColors[Math.floor(Math.random() * petalColors.length)];
      this.opacity = 0.55 + Math.random() * 0.35;
    }

    update() {
      this.y += this.speedY;
      this.swing += this.swingSpeed;
      this.x += Math.sin(this.swing) * 0.75 + this.speedX;
      this.rotation += this.rotationSpeed;

      if (this.y > height + 25 || this.x < -30 || this.x > width + 30) {
        this.reset(false);
      }
    }

    draw(c) {
      c.save();
      c.translate(this.x, this.y);
      c.rotate(this.rotation);
      c.scale(Math.cos(this.swing * 0.5), 1); // Hiệu ứng xoay lật 3D nhẹ
      c.globalAlpha = this.opacity;

      c.fillStyle = this.color.fill;
      c.strokeStyle = this.color.stroke;
      c.lineWidth = 0.5;

      // Vẽ hình dạng cánh hoa tròn bầu duyên dáng
      c.beginPath();
      c.moveTo(0, 0);
      c.bezierCurveTo(this.size * 0.5, -this.size * 0.6, this.size, -this.size * 0.2, this.size * 0.6, this.size * 0.8);
      c.bezierCurveTo(this.size * 0.2, this.size * 1.1, -this.size * 0.2, this.size * 1.1, -this.size * 0.6, this.size * 0.8);
      c.bezierCurveTo(-this.size, -this.size * 0.2, -this.size * 0.5, -this.size * 0.6, 0, 0);
      c.closePath();
      c.fill();
      c.stroke();

      c.restore();
    }
  }

  // Số lượng cánh hoa vừa phải để trang nhã và không che chữ
  const petalCount = window.innerWidth < 600 ? 18 : 28;
  const petals = Array.from({ length: petalCount }, () => new Petal());

  let animId = null;
  let isPageVisible = true;

  function render() {
    if (!isPageVisible) return;
    ctx.clearRect(0, 0, width, height);
    for (let i = 0; i < petals.length; i++) {
      petals[i].update();
      petals[i].draw(ctx);
    }
    animId = requestAnimationFrame(render);
  }

  // Tiết kiệm CPU/pin khi tab không hiển thị
  document.addEventListener('visibilitychange', () => {
    isPageVisible = !document.hidden;
    if (isPageVisible) {
      if (!animId) animId = requestAnimationFrame(render);
    } else {
      cancelAnimationFrame(animId);
      animId = null;
    }
  });

  animId = requestAnimationFrame(render);
})();
