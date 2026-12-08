// Phones: keep the browser's address bar out of the way.
// - Browsers with the Fullscreen API (Android Chrome, Samsung Internet, Firefox, iPad Safari): enter fullscreen on
//   the first tap, and again on the next tap whenever the player leaves it (back gesture, notification shade).
//   Browsers only allow this inside a tap, so it can't happen before the player touches the screen.
// - iPhone Safari has no fullscreen for pages. There the game is installable (manifest + apple-mobile-web-app-capable
//   in index.html) and opens with no browser bars from the home screen; a one-time hint says how.
// ?nofs turns it off (testing, embeds).

const touch = matchMedia('(pointer: coarse)').matches || 'ontouchstart' in window;
const standalone = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
const off = new URLSearchParams(location.search).has('nofs');
const el = document.documentElement;
const request = el.requestFullscreen || el.webkitRequestFullscreen;
const current = () => document.fullscreenElement || document.webkitFullscreenElement;
const enabled = document.fullscreenEnabled ?? document.webkitFullscreenEnabled ?? !!request;

// taps on these keep their normal behaviour (typing, links that open new tabs, file pickers)
const SKIP = 'input, textarea, select, a[href], [contenteditable], [data-nofs]';

function enter(e) {
  if (current() || (e.target instanceof Element && e.target.closest(SKIP))) return;
  try {
    const p = request.call(el, { navigationUI: 'hide' });
    if (p && p.catch) p.catch(() => {});   // refused (embedded frame, browser setting): try again on the next tap
  } catch { /* old WebKit throws instead of rejecting */ }
}

if (touch && !standalone && !off) {
  if (request && enabled) {
    // pointerup/touchend/click count as user activation in every engine that supports fullscreen
    for (const t of ['pointerup', 'touchend', 'click']) addEventListener(t, enter, { capture: true, passive: true });
  } else if (/iPhone|iPod/.test(navigator.userAgent)) {
    iosHint();
  }
}

function iosHint() {
  let seen = 0;
  try { seen = +localStorage.getItem('bagverse.fshint') || 0; } catch { /* storage blocked */ }
  if (seen >= 2) return;   // shown on two visits, then never again
  try { localStorage.setItem('bagverse.fshint', String(seen + 1)); } catch { /* storage blocked */ }
  const d = document.createElement('div');
  d.id = 'fshint';
  d.innerHTML = '<b>PLAY FULL SCREEN</b><span>Tap <i class="share"></i> Share, then <b>Add to Home Screen</b>. BagVerse opens from there with no address bar.</span><button type="button" aria-label="Close">✕</button>';
  d.onclick = () => d.remove();   // tap anywhere on it to close
  const show = () => { document.body.appendChild(d); setTimeout(() => d.remove(), 14000); };
  document.readyState === 'loading' ? addEventListener('DOMContentLoaded', show) : show();
}
