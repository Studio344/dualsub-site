/* Hero video: keeps the subtitle pairs in step with the video (cue starts are frame numbers at 24fps,
   the same frames as the extension's Welcome page: 0 / 46 / 82 / 164 / 217), drives the progress bar,
   and wires the play/pause button. Without this script the video still autoplays muted in a loop
   and the first pair stays on screen. */
(function () {
  'use strict';
  var FPS = 24;
  var screen = document.querySelector('.player-screen');
  var video = screen && screen.querySelector('.hero-video');
  if (!video) return;
  var pairs = Array.prototype.slice.call(screen.querySelectorAll('.demo-pair[data-from]'));
  var starts = pairs.map(function (p) { return Number(p.getAttribute('data-from')); });
  var fill = document.querySelector('.player-progress-fill');
  var toggle = document.querySelector('.player-toggle');
  var current = -1;

  screen.classList.add('is-synced');

  function cueAt(frame) {
    var i = 0;
    for (var k = 0; k < starts.length; k++) if (frame >= starts[k]) i = k;
    return i;
  }
  function render(time) {
    var i = cueAt(Math.floor(time * FPS + 0.001));
    if (i !== current) {
      if (current >= 0) pairs[current].classList.remove('is-active');
      pairs[i].classList.add('is-active');
      current = i;
    }
    if (fill && video.duration) fill.style.width = Math.min(100, (time / video.duration) * 100) + '%';
  }

  var hasRVFC = 'requestVideoFrameCallback' in HTMLVideoElement.prototype;
  var ticking = false;
  function tick(now, meta) {
    render(meta && typeof meta.mediaTime === 'number' ? meta.mediaTime : video.currentTime);
    if (video.paused || video.ended) { ticking = false; return; }
    if (hasRVFC) video.requestVideoFrameCallback(tick); else requestAnimationFrame(tick);
  }
  function start() {
    if (ticking) return;
    ticking = true;
    if (hasRVFC) video.requestVideoFrameCallback(tick); else requestAnimationFrame(tick);
  }
  function syncButton() {
    if (!toggle) return;
    var playing = !video.paused;
    toggle.classList.toggle('is-playing', playing);
    toggle.setAttribute('aria-pressed', playing ? 'false' : 'true');
    toggle.setAttribute('aria-label', playing ? toggle.getAttribute('data-label-pause') : toggle.getAttribute('data-label-play'));
  }

  video.addEventListener('play', function () { start(); syncButton(); });
  video.addEventListener('playing', start);
  video.addEventListener('pause', syncButton);
  video.addEventListener('seeked', function () { render(video.currentTime); });
  video.addEventListener('timeupdate', function () { if (!ticking) render(video.currentTime); });

  if (toggle) {
    toggle.addEventListener('click', function () {
      if (video.paused) { var p = video.play(); if (p && p.catch) p.catch(function () {}); } else video.pause();
    });
  }

  // Reduced motion: hold the first frame (and first subtitle pair); the button still starts playback.
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    video.removeAttribute('autoplay');
    video.pause();
    video.currentTime = 0;
  } else if (video.paused) {
    var p = video.play();
    if (p && p.catch) p.catch(function () {});
  }
  render(video.currentTime || 0);
  syncButton();
  if (!video.paused) start();
})();
