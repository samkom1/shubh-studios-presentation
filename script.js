const modal = document.getElementById('video-modal');
const video = document.getElementById('sample-video');
const videoLabel = document.getElementById('video-label');
let previousFocus;

document.querySelectorAll('.play[data-video]').forEach(button => {
  button.addEventListener('click', () => {
    previousFocus = button;
    const title = button.dataset.label || 'Sample video';
    videoLabel.textContent = title;
    const frame = document.createElement('iframe');
    frame.title = title;
    frame.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    frame.allowFullscreen = true;
    frame.referrerPolicy = 'strict-origin-when-cross-origin';
    const url = new URL(button.dataset.video);
    url.searchParams.set('playsinline', '1');
    url.searchParams.set('autoplay', '1');
    frame.src = url.href;
    video.replaceChildren(frame);
    modal.showModal();
    updateMotion();
  });
});

document.getElementById('close-video').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener('close', () => {
  video.replaceChildren();
  updateMotion();
  previousFocus?.focus({ preventScroll: true });
});

const drawer = document.querySelector('#drawer');
const burger = document.querySelector('.burger');
burger.addEventListener('click', () => {
  drawer.showModal();
  burger.setAttribute('aria-expanded', 'true');
});
drawer.addEventListener('click', e => {
  if (e.target.closest('button,a') || e.clientX < drawer.getBoundingClientRect().left) drawer.close();
});
drawer.addEventListener('close', () => burger.setAttribute('aria-expanded', 'false'));

const hero = document.querySelector('.hero');
const motion = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let visible = true;
function updateMotion() {
  motion.hidden = reduced.matches;
  motion.textContent = paused ? 'Resume motion' : 'Pause motion';
  const stop = reduced.matches || paused || !visible || document.hidden || modal.open;
  hero.classList.toggle('paused', stop);
}
motion.onclick = () => { paused = !paused; updateMotion(); };
reduced.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', updateMotion);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(hero);
updateMotion();

const workshop = document.querySelector('#workshop-dashboard');
window.addEventListener('message', event => {
  if (event.source !== workshop.contentWindow) return;
  const height = event.data?.workshopHeight;
  if (Number.isFinite(height) && height > 300 && height < 3000) workshop.style.height = height + 'px';
});

const offerButtons = document.querySelectorAll('.offer-switch button');
function selectOffer(selected) {
  offerButtons.forEach(button => {
    const active = button === selected;
    button.setAttribute('aria-pressed', String(active));
    document.getElementById(button.getAttribute('aria-controls')).hidden = !active;
  });
}
offerButtons.forEach(button => button.addEventListener('click', () => selectOffer(button)));
selectOffer(offerButtons[0]);
