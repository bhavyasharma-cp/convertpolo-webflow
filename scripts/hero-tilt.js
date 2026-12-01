/*
 * Hero headlines (CRO, LPO, BBS) — the 10° tilt of the Figma prototype.
 *
 * In Figma every hero line starts below its mask, turned 10° about its top-left corner, and
 * straightens as it rises (e.g. LPO 1:9474 → 1:8089). The rise is a Webflow interaction on each
 * page; all of them except LPO on phones were built without the rotation, and the interactions
 * cannot be edited through the API. So this adds the rotation to the interaction's own timeline,
 * with the start, duration and easing that timeline already has: change the timing in the
 * Designer and the tilt follows. A line whose interaction rotates by itself is left alone.
 *
 * Markup (Webflow): data-cp="hero-line-N" (desktop) and data-cp="hero-m-N" (phones).
 */
(function () {
  'use strict';

  var ANGLE = 10;
  var WAIT = 10000; // ms to wait for Webflow's interactions before giving up

  try {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  } catch (e) { return; }

  function lines() {
    return [].slice.call(document.querySelectorAll('[data-cp^="hero-line-"], [data-cp^="hero-m-"]'));
  }

  function rise(gsap, el) {
    return gsap.getTweensOf(el).filter(function (t) { return t.parent && t.duration() > 0; })[0];
  }

  function tilt(gsap, el) {
    var t = rise(gsap, el);
    if (!t) return false;
    // A line with no delay may be a frame or two in already; it is still behind its mask then.
    if (Math.abs(gsap.getProperty(el, 'rotation')) > 0.01 || t.progress() > 0.1) return true;
    t.parent.fromTo(el,
      { rotation: ANGLE, transformOrigin: '0% 0%' },
      { rotation: 0, duration: t.duration(), ease: t._ease || t.vars.ease, immediateRender: true, overwrite: false },
      t.startTime());
    return true;
  }

  function run() {
    var todo = lines();
    if (!todo.length) return;
    var began = Date.now();
    (function look() {
      try {
        var gsap = window.gsap;
        // Only the set for this screen size gets an interaction; the rest is hidden.
        if (gsap) todo = todo.filter(function (el) { return !tilt(gsap, el); });
        if (todo.length && Date.now() - began < WAIT) window.requestAnimationFrame(look);
      } catch (e) {
        console.debug('hero-tilt:', e);
      }
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', run);
  else run();
})();
