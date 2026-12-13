/* Page motion for the landing pages. Loaded synchronously in <head> so the `js` class is set before
   first paint (content below the fold starts hidden only when this script runs; without it, everything
   is simply visible). Under prefers-reduced-motion nothing moves: all states jump to their end values.
   - .reveal       → gets .is-in when it enters the viewport (IntersectionObserver)
   - .stage        → --p 0..1 as the hero screen scrolls toward the middle (tilt flattens)
   - .header       → .is-scrolled after the first 40px
   - .feat-stage   → --p 0..1 as each feature screen rises into view (grows from 90% to full size)
   - .glyph        → --mx/--my follow the pointer (hover spotlight on the benefit panels)
   - .feat-video   → plays only while on screen; stays paused under reduced motion
   - .pb-video     → Pro band screen: plays only while the band is hovered, else holds its still */
(function () {
  'use strict';
  var root = document.documentElement;
  root.classList.add('js');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }

  function init() {
    var header = document.querySelector('.header');
    var stage = document.querySelector('.stage');
    var reveals = Array.prototype.slice.call(document.querySelectorAll('.reveal'));
    var featStages = Array.prototype.slice.call(document.querySelectorAll('.feat-stage'));

    if (reduce || !('IntersectionObserver' in window)) {
      reveals.forEach(function (el) { el.classList.add('is-in'); });
      featStages.forEach(function (el) { el.style.setProperty('--p', '1'); });
      if (stage) stage.style.setProperty('--p', '1');
    } else {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); }
        });
      }, { rootMargin: '0px 0px -12% 0px', threshold: 0.08 });
      reveals.forEach(function (el) { io.observe(el); });
    }

    var queued = false;
    function frame() {
      queued = false;
      var vh = window.innerHeight || 1;
      if (header) header.classList.toggle('is-scrolled', window.scrollY > 40);
      if (reduce) return;
      if (stage) {
        var r = stage.getBoundingClientRect();
        // 0 while the screen's top sits at the bottom 85% of the viewport, 1 once it reaches 20%.
        stage.style.setProperty('--p', clamp((vh * 0.85 - r.top) / (vh * 0.65)).toFixed(3));
      }
      for (var j = 0; j < featStages.length; j++) {
        var f = featStages[j].getBoundingClientRect();
        // 0 while the screen's top sits at the bottom edge, 1 once it has risen 55% of the viewport.
        featStages[j].style.setProperty('--p', clamp((vh - f.top) / (vh * 0.55)).toFixed(3));
      }
    }
    function onScroll() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    frame();

    // Benefit panels: the hover spotlight follows the pointer. Under reduced motion it stays put
    // (centred on the top edge, from the CSS defaults).
    if (!reduce) {
      Array.prototype.slice.call(document.querySelectorAll('.glyph')).forEach(function (g) {
        g.addEventListener('pointermove', function (e) {
          var r = g.getBoundingClientRect();
          g.style.setProperty('--mx', (e.clientX - r.left).toFixed(0) + 'px');
          g.style.setProperty('--my', (e.clientY - r.top).toFixed(0) + 'px');
        });
      });
    }

    // Feature-card demo videos loop like GIFs: frozen on the first frame under reduced motion,
    // otherwise paused while off screen so only visible cards decode.
    var featVideos = Array.prototype.slice.call(document.querySelectorAll('.feat-video'));
    if (reduce) {
      featVideos.forEach(function (v) { v.removeAttribute('autoplay'); v.pause(); });
    } else if ('IntersectionObserver' in window) {
      var vio = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { var p = e.target.play(); if (p && p.catch) p.catch(function () {}); }
          else e.target.pause();
        });
      }, { threshold: 0.1 });
      featVideos.forEach(function (v) { vio.observe(v); });
    }

    // Pro band screen: at rest the video holds the night-waterfront still (src ends in #t=9.6).
    // While a mouse or pen is over the band it plays muted from there to the end, then loops over
    // the night scene (frame 164 onward at 24fps), the subtitle pair following the hero's cues
    // (164 "Finally, some quiet." / 217 "I wanted to bring you here."). Leaving pauses and
    // returns to the still. Touch never triggers it; under reduced motion it never plays.
    var band = document.querySelector('.pro-band');
    var bandVideo = band && band.querySelector('.pb-video');
    if (bandVideo && !reduce) {
      var bandScreen = bandVideo.parentNode;
      var STILL = 9.6, LOOP_FROM = 164 / 24, LATE_FROM = 217 / 24;
      var hovering = false;
      var playBand = function () { var p = bandVideo.play(); if (p && p.catch) p.catch(function () {}); };
      var syncCue = function () { bandScreen.classList.toggle('is-early', hovering && bandVideo.currentTime < LATE_FROM); };
      bandVideo.addEventListener('timeupdate', syncCue);
      bandVideo.addEventListener('ended', function () {
        if (!hovering) return;
        bandVideo.currentTime = LOOP_FROM;
        playBand();
      });
      band.addEventListener('pointerenter', function (e) {
        if (e.pointerType === 'touch') return;
        hovering = true;
        playBand();
      });
      band.addEventListener('pointerleave', function () {
        if (!hovering) return;
        hovering = false;
        bandVideo.pause();
        bandVideo.currentTime = STILL;
        syncCue();
      });
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
