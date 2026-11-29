import { setLanguage, translate } from './language.js';
import { setupAnimations } from './animation.js';
import './photos.js';

const splash = document.querySelector('.splash');
let splashFinished = Promise.resolve();
if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  splash.hidden = false;
  splashFinished = Promise.allSettled(splash.getAnimations().map(animation => animation.finished))
    .then(() => splash.remove());
} else {
  splash.remove();
}

const languageSwitch = document.querySelector('#language');
let language = 'en';
try {
  if (localStorage.getItem('portfolio-language') === 'id') language = 'id';
} catch {
  // The switch remains usable when storage is unavailable.
}
setLanguage(language);
const lenis = setupAnimations(splashFinished);

const experienceList = document.querySelector('#pengalaman .experience-list');
const experienceControls = document.querySelector('.experience-controls');
const [previousExperience, nextExperience] = experienceControls.querySelectorAll('button');
function updateExperienceControls() {
  const remaining = experienceList.scrollWidth - experienceList.clientWidth - experienceList.scrollLeft;
  previousExperience.setAttribute('aria-disabled', String(experienceList.scrollLeft < 2));
  nextExperience.setAttribute('aria-disabled', String(remaining < 2));
}
experienceControls.hidden = false;
experienceList.addEventListener('scroll', updateExperienceControls, { passive: true });
new ResizeObserver(updateExperienceControls).observe(experienceList);
for (const button of [previousExperience, nextExperience]) {
  button.addEventListener('click', () => {
    if (button.getAttribute('aria-disabled') === 'true') return;
    const [first, second] = experienceList.children;
    experienceList.scrollBy({
      left: Number(button.dataset.step) * (second.offsetLeft - first.offsetLeft),
      behavior: lenis.prefersReducedMotion ? 'instant' : 'smooth',
    });
  });
}

languageSwitch.addEventListener('click', () => {
  language = language === 'en' ? 'id' : 'en';
  setLanguage(language);
  world?.preview();
  try {
    localStorage.setItem('portfolio-language', language);
  } catch {
    // Keep the selection for the current page.
  }
});

const start = document.querySelector('#start');
const exploration = document.querySelector('#exploration');
const status = document.querySelector('#graphics-status');
const portal = document.querySelector('#portal');
const music = document.querySelector('#garden-music');
const musicToggle = document.querySelector('#garden-music-toggle');
const stationChime = document.querySelector('#station-chime');
const chimeRates = { about: 1, experience: 1.12, contact: 1.26 };
music.volume = 0.55;
stationChime.volume = 0.65;
stationChime.preservesPitch = false;
let musicEnabled = true;

function setMusicEnabled(enabled) {
  musicEnabled = enabled;
  musicToggle.setAttribute('aria-pressed', String(enabled));
  if (!enabled) {
    music.pause();
    stationChime.pause();
  }
}

function playMusic() {
  music.play().catch(error => {
    if (error.name !== 'AbortError' && exploration.open) setMusicEnabled(false);
  });
}

musicToggle.addEventListener('click', () => {
  setMusicEnabled(!musicEnabled);
  if (musicEnabled) playMusic();
});

exploration.addEventListener('stationopen', event => {
  if (!musicEnabled) return;
  stationChime.currentTime = 0;
  stationChime.playbackRate = chimeRates[event.detail] ?? 1;
  stationChime.play().catch(() => {});
});

const preview = document.querySelector('#garden-preview');
let worldLoading;
let world;
let scrollPosition;

function loadWorld() {
  if (!worldLoading) {
    worldLoading = import('./main.js')
      .then(({ mountWorld }) => (world = mountWorld(preview)))
      .catch(error => {
        worldLoading = undefined;
        throw error;
      });
  }
  return worldLoading;
}

const previewObserver = new IntersectionObserver(([entry]) => {
  if (!entry.isIntersecting) return;
  previewObserver.disconnect();
  loadWorld().then(game => game.preview()).catch(() => {});
});
previewObserver.observe(preview);

function portalAnimation() {
  return Promise.allSettled(portal.getAnimations().map(animation => animation.finished));
}

start.addEventListener('click', async () => {
  start.disabled = true;
  status.hidden = true;
  try {
    scrollPosition = { left: window.scrollX, top: window.scrollY };
    lenis.stop();
    portal.hidden = false;
    exploration.showModal();
    if (musicEnabled) playMusic();
    document.documentElement.classList.add('exploring');
    await Promise.all([loadWorld(), portalAnimation()]);
    if (!exploration.open) return;
    world.resume();
    portal.classList.add('revealing');
    await portalAnimation();
  } catch {
    if (exploration.open) exploration.close();
    status.textContent = translate('error');
    status.hidden = false;
  } finally {
    portal.hidden = true;
    portal.classList.remove('revealing');
    start.disabled = false;
    if (!exploration.open) start.focus({ preventScroll: true });
  }
});

document.querySelector('#exit-world').addEventListener('click', () => exploration.close());
exploration.addEventListener('close', () => {
  music.pause();
  music.currentTime = 0;
  stationChime.pause();
  stationChime.currentTime = 0;
  portal.hidden = true;
  world?.pause();
  document.documentElement.classList.remove('exploring');
  lenis.start();
  start.focus({ preventScroll: true });
  window.scrollTo(scrollPosition);
});
