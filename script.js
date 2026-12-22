const modal = document.getElementById('video-modal');
const video = document.getElementById('sample-video');
const videoLabel = document.getElementById('video-label');
const playback = document.getElementById('playback');
const seek = document.getElementById('seek');
const videoTime = document.getElementById('video-time');
const mute = document.getElementById('mute');
const videoStatus = document.getElementById('video-status');
let previousFocus;

function formatTime(seconds) {
  const whole = Math.floor(seconds);
  return Math.floor(whole / 60) + ':' + String(whole % 60).padStart(2, '0');
}

function syncPlayer() {
  const ready = modal.open && Number.isFinite(video.duration) && video.duration > 0;
  const elapsed = ready ? video.currentTime : 0;
  const total = ready ? video.duration : 0;
  seek.disabled = !ready;
  seek.max = total;
  seek.value = elapsed;
  seek.setAttribute('aria-valuetext', formatTime(elapsed) + ' of ' + formatTime(total));
  videoTime.textContent = formatTime(elapsed) + ' / ' + formatTime(total);
  playback.textContent = !video.paused && !video.ended ? 'Pause' : 'Play';
}

function showVideoStatus(message) {
  videoStatus.textContent = message;
  videoStatus.hidden = !message;
}

function playSample() {
  video.play().catch(error => {
    if (modal.open && error.name !== 'AbortError' && !video.error) {
      showVideoStatus('Select Play to start the video.');
    }
  });
}

function togglePlayback() {
  if (video.paused || video.ended) {
    if (video.error) video.load();
    playSample();
  } else {
    video.pause();
    showVideoStatus('');
  }
  syncPlayer();
}

playback.addEventListener('click', togglePlayback);
video.addEventListener('click', togglePlayback);
seek.addEventListener('input', () => {
  const position = Number(seek.value);
  if (!seek.disabled) video.currentTime = position;
});
mute.addEventListener('click', () => {
  video.muted = !video.muted;
  mute.textContent = video.muted ? 'Unmute' : 'Mute';
  mute.setAttribute('aria-pressed', String(video.muted));
});
for (const event of ['loadedmetadata', 'durationchange', 'timeupdate', 'play', 'pause', 'ended', 'seeked']) {
  video.addEventListener(event, syncPlayer);
}
video.addEventListener('waiting', () => {
  if (modal.open && !video.paused) showVideoStatus('Buffering…');
});
video.addEventListener('playing', () => showVideoStatus(''));
video.addEventListener('error', () => {
  if (!modal.open) return;
  syncPlayer();
  showVideoStatus('The video could not load. Select Play to retry.');
});

document.querySelectorAll('.play[data-video]').forEach(button => {
  button.addEventListener('click', () => {
    previousFocus = button;
    videoLabel.textContent = button.dataset.label || 'Sample video';
    modal.showModal();
    updateMotion();
    video.src = button.dataset.video;
    syncPlayer();
    showVideoStatus('Loading video…');
    playSample();
  });
});

document.getElementById('close-video').addEventListener('click', () => modal.close());
modal.addEventListener('click', event => {
  if (event.target === modal) modal.close();
});
modal.addEventListener('close', () => {
  video.pause();
  video.removeAttribute('src');
  video.load();
  showVideoStatus('');
  syncPlayer();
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
const loop = hero.querySelector('video');
const motion = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let paused = false;
let visible = true;
function updateMotion() {
  motion.hidden = reduced.matches;
  motion.textContent = paused ? 'Resume motion' : 'Pause motion';
  const stop = reduced.matches || paused || !visible || document.hidden || modal.open;
  hero.classList.toggle('paused', stop);
  if (stop) loop.pause();
  else loop.play().catch(() => {});
}
loop.addEventListener('playing', () => loop.classList.add('loaded'));
loop.addEventListener('error', () => loop.classList.remove('loaded'));
motion.onclick = () => { paused = !paused; updateMotion(); };
reduced.addEventListener('change', updateMotion);
document.addEventListener('visibilitychange', updateMotion);
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting;
  updateMotion();
}).observe(loop);
updateMotion();

const workshop = document.querySelector('#workshop iframe');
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
