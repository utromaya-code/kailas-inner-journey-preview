const mobileMenu = document.querySelector('.mobile-menu');
mobileMenu.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => { mobileMenu.open = false; });
});

const audio = document.querySelector('#audio');
const tracks = [...document.querySelectorAll('.track')];
const vinyl = document.querySelector('#vinyl-toggle');
const seek = document.querySelector('#seek');
const elapsed = document.querySelector('#elapsed');
const duration = document.querySelector('#duration');
const playerStatus = document.querySelector('#player-status');
let selectedTrack = tracks[0];

function formatTime(seconds) {
  const total = Math.floor(seconds || 0);
  return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, '0')}`;
}

function syncProgress() {
  const length = Number.isFinite(audio.duration) ? audio.duration : Number(selectedTrack.dataset.length);
  const position = audio.currentTime || 0;
  seek.disabled = !Number.isFinite(audio.duration);
  seek.max = length;
  seek.value = position;
  elapsed.textContent = formatTime(position);
  duration.textContent = formatTime(Number(selectedTrack.dataset.length));
  seek.setAttribute('aria-valuetext', `${formatTime(position)} из ${duration.textContent}`);
}

function syncPlayback() {
  const playing = !audio.paused && !audio.ended;
  vinyl.classList.toggle('is-playing', playing);
  vinyl.setAttribute('aria-label', playing ? 'Поставить фрагмент на паузу' : 'Включить фрагмент');
  for (const track of tracks) {
    track.classList.toggle('is-playing', playing && track === selectedTrack);
  }
  syncProgress();
}

function showAudioError() {
  playerStatus.textContent = 'Фрагмент не загрузился. Попробуйте ещё раз или выберите другой.';
}

function toggleTrack(track) {
  const path = track.dataset.src;
  const hasSource = audio.getAttribute('src') === path;
  const pause = track === selectedTrack && hasSource && !audio.paused;
  playerStatus.textContent = '';
  selectedTrack = track;
  tracks.forEach((item) => item.setAttribute('aria-pressed', String(item === track)));
  if (!hasSource || audio.error) audio.src = path;
  if (pause) {
    audio.pause();
  } else {
    audio.play().catch((error) => {
      if (error.name !== 'AbortError' && selectedTrack === track) showAudioError();
    });
  }
  syncPlayback();
}

tracks.forEach((track) => track.addEventListener('click', () => toggleTrack(track)));
vinyl.addEventListener('click', () => toggleTrack(selectedTrack));
for (const event of ['play', 'pause', 'ended', 'emptied', 'loadedmetadata']) audio.addEventListener(event, syncPlayback);
audio.addEventListener('timeupdate', syncProgress);
audio.addEventListener('error', showAudioError);
seek.addEventListener('input', () => {
  if (Number.isFinite(audio.duration)) audio.currentTime = Number(seek.value);
  syncProgress();
});

const tabs = [...document.querySelectorAll('.tabs a')];
const panels = tabs.map((tab) => document.querySelector(tab.hash));

function selectTab(index, focus = false) {
  tabs.forEach((tab, position) => {
    const active = position === index;
    tab.setAttribute('aria-selected', String(active));
    tab.tabIndex = active ? 0 : -1;
    panels[position].hidden = !active;
  });
  if (focus) tabs[index].focus();
}

document.querySelector('.tabs').setAttribute('role', 'tablist');
tabs.forEach((tab, index) => {
  tab.setAttribute('role', 'tab');
  tab.setAttribute('aria-controls', panels[index].id);
  panels[index].setAttribute('role', 'tabpanel');
  panels[index].setAttribute('aria-labelledby', tab.id);
  panels[index].tabIndex = 0;
  tab.addEventListener('click', (event) => {
    event.preventDefault();
    selectTab(index);
  });
  tab.addEventListener('keydown', (event) => {
    const next = {
      ArrowRight: index + 1,
      ArrowDown: index + 1,
      ArrowLeft: index - 1,
      ArrowUp: index - 1,
      Home: 0,
      End: tabs.length - 1,
    }[event.key];
    if (typeof next !== 'number') return;
    event.preventDefault();
    selectTab((next + tabs.length) % tabs.length, true);
  });
});
function showLinkedTab() {
  const panelIndex = panels.findIndex((panel) => `#${panel.id}` === location.hash);
  if (panelIndex >= 0) selectTab(panelIndex);
}
selectTab(0);
showLinkedTab();
window.addEventListener('hashchange', showLinkedTab);

const booking = document.querySelector('#booking');
const bookingTitle = document.querySelector('#booking-title');
const bookingCopy = document.querySelector('#booking-copy');
const telegram = document.querySelector('#booking-tg');
const whatsapp = document.querySelector('#booking-wa');
const videoDialog = document.querySelector('#video-dialog');
const video = document.querySelector('#video');
const videoTitle = document.querySelector('#video-title');
const videoSource = document.querySelector('#video-source');
const gallery = document.querySelector('.gallery');
const photos = [...gallery.querySelectorAll('[data-photo]')];
const galleryPrev = document.querySelector('.gallery-prev');
const galleryNext = document.querySelector('.gallery-next');
const photoDialog = document.querySelector('#photo-dialog');
const photoFull = document.querySelector('#photo-full');
const photoTitle = document.querySelector('#photo-title');
const photoCount = document.querySelector('#photo-count');
let photoIndex = 0;

if (typeof booking.showModal === 'function') {
  document.querySelectorAll('[data-booking]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      const topic = link.dataset.booking;
      const isReference = topic === 'Рекомендации по похожим мероприятиям';
      const defaultCopy = 'Напишите Диме дату и город мероприятия.';
      bookingTitle.textContent = isReference ? 'Рекомендации' : 'Проверить дату';
      bookingCopy.textContent = topic && !isReference ? `${topic}. ${defaultCopy}` : defaultCopy;
      const details = topic ? `\nИнтересует: ${topic}.` : '';
      const draft = isReference
        ? 'Дима, привет! Планируем мероприятие. Можно попросить отзывы или рекомендации с похожих событий?'
        : `Дима, привет! Планируем мероприятие.${details}\nПодскажи, пожалуйста, свободна ли дата?\nДата:\nГород и площадка:`;
      const message = encodeURIComponent(draft);
      telegram.href = `https://t.me/djrodnoy?text=${message}`;
      whatsapp.href = `https://wa.me/79119261234?text=${message}`;
      booking.showModal();
    });
  });
  document.querySelectorAll('[data-video]').forEach((link) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      audio.pause();
      videoTitle.textContent = link.dataset.video;
      video.src = link.href;
      videoSource.href = link.href;
      videoDialog.showModal();
      video.play().catch(() => {});
    });
  });
  videoDialog.addEventListener('close', () => {
    video.pause();
    video.removeAttribute('src');
    video.load();
  });

  for (const dialog of [booking, videoDialog, photoDialog]) {
    dialog.querySelector('[data-close]').addEventListener('click', () => dialog.close());
    dialog.addEventListener('click', (event) => {
      if (event.target !== dialog) return;
      const bounds = dialog.getBoundingClientRect();
      if (event.clientX < bounds.left || event.clientX > bounds.right || event.clientY < bounds.top || event.clientY > bounds.bottom) dialog.close();
    });
  }
}

function syncGallery() {
  galleryPrev.disabled = gallery.scrollLeft <= 2;
  galleryNext.disabled = gallery.scrollLeft + gallery.clientWidth >= gallery.scrollWidth - 2;
}

function scrollGallery(direction) {
  const first = gallery.querySelector('figure');
  const step = first.getBoundingClientRect().width + Number.parseFloat(getComputedStyle(gallery).columnGap);
  gallery.scrollBy({ left: direction * step });
}

galleryPrev.addEventListener('click', () => scrollGallery(-1));
galleryNext.addEventListener('click', () => scrollGallery(1));
gallery.addEventListener('scroll', syncGallery, { passive: true });
window.addEventListener('resize', syncGallery);
syncGallery();

function showPhoto(index) {
  photoIndex = (index + photos.length) % photos.length;
  const link = photos[photoIndex];
  photoFull.src = link.href;
  photoFull.alt = link.querySelector('img').alt;
  photoTitle.textContent = link.closest('figure').querySelector('figcaption').textContent;
  photoCount.textContent = `${photoIndex + 1} / ${photos.length}`;
}

if (typeof photoDialog.showModal === 'function') {
  photos.forEach((link, index) => {
    link.addEventListener('click', (event) => {
      event.preventDefault();
      showPhoto(index);
      photoDialog.showModal();
    });
  });
  photoDialog.querySelector('.photo-prev').addEventListener('click', () => showPhoto(photoIndex - 1));
  photoDialog.querySelector('.photo-next').addEventListener('click', () => showPhoto(photoIndex + 1));
  photoDialog.addEventListener('keydown', (event) => {
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      showPhoto(photoIndex + (event.key === 'ArrowLeft' ? -1 : 1));
    }
  });
}
