/*
 * Circle sequence — "How it works" on the Landing Page Optimization page.
 *
 * Figma prototype (LPO flow from 117:5329). Desktop frames:
 *   1:9580  → 1:9650   zoomed view slides up into place (0.3s ease-out) — here: the scroll-in
 *   1:9650  → 1:9711 → 1:9772 → 1:9833 → 1:9894   steps 01→05, Smart Animate 1.2s ease-out each
 *   1:9894  → 1:9955   zoom out to the whole circle, 1.2s ease-out
 *   1:9955  → 1:10538  next scroll: circle fades out, testimonials slide in from the right
 *                      (1460 → 80), 0.6s ease-out
 *   1:10538 → 1:10871  next scroll: testimonials out left (80 → −1760), footer (form) rises in from below, 0.6s ease-out
 * Each frame waits for a click in the prototype; on the site each step holds while you scroll, and a
 * step's video playing to the end moves on to the next step.
 * Mobile frames (390×844, the page 123:6963 scrolled to y 2763): 1:4057 → 1:4155 → 1:4253 → 1:4351 →
 * 1:4449 (steps 01→05) → 1:4547 (whole circle), Smart Animate 0.6s ease-out each; then the page simply
 * carries on (1:4727 is the testimonials scrolled into view).
 *
 * Like Smart Animate, this interpolates every element between the frames' recorded positions
 * (KEYFRAMES below, read from the Figma file). Dots also pulse (65 ↔ 53px, 0.8s).
 *
 * Markup (Webflow):
 *   [data-cp="circle"]                   the section
 *     .lpo-how_component                 the stage (1440×793, the page's 1440 frame from y 3721)
 *       svg[data-cp="circle-svg"]        one per breakpoint; the visible one is used
 *         circle[data-cp="circle-track"] / circle[data-cp="circle-progress"] (clipped by an ellipse) /
 *         g[data-cp="circle-dot"] ×5
 *       [data-cp="circle-step"] ×5       step text, 01→05
 *       [data-cp="circle-media"] ×5      video slot per step, 01→05 (hidden until the script shows it),
 *         holding video[data-cp="circle-video"][data-media="desktop"|"mobile"] — the one for the
 *         current breakpoint is shown; only the current step's video plays
 *
 * Both step one frame at a time, like the prototype's clicks/taps: scrolling on from a frame plays
 * the move to the next on its own clock (desktop 1.2s, mobile 0.6s, ease-out).
 * Reduced motion: the whole circle, still. Needs GSAP + ScrollTrigger.
 */
(function () {
  'use strict';

  /*
   * Keyframes, one per prototype frame, in stage pixels: the prototype frame's position minus the
   * stage's top in the whole-circle frame (desktop y 172 in 1:9955; mobile y 86, the stage being the
   * page's 390 frame from y 2849). The last keyframe is the whole circle = the page layout.
   *   path:  [x, y, w, h] of the circle's bounding box
   *   dots:  [centreX, centreY, diameter] per step
   *   text:  [x, y, width] per step
   *   media: [x, y] per step (video slot), in step order 01→05; none in the whole view, so they fade
   *          out. (Figma names step 04's video Rectangle 273 and step 05's Rectangle 272.)
   *   mask:  the "Mask group" disc that reveals the dark line: [centreX, centreY, w, h, rotation°]
   *          (on mobile it covers the whole line in every frame)
   */
  var KEYFRAMES = {};
  KEYFRAMES.mobile = [
    { path: [-415, -12, 1259, 1259], mask: [210, 611, 1360, 1360, 0],
      dots: [[213, -12, 40], [772, 325, 40], [670, 1052, 40], [-239, 1052, 40], [-346, 332, 40]],
      text: [[54, 28, 318], [827, 215, 212], [712, 1054, 293], [-487, 1082, 317], [-706, 280, 311]],
      media: [[54, 148], [734, 371], [670, 1197], [-366, 1213], [-706, 418]] },
    { path: [-1085, -236, 1259, 1259], mask: [-460, 387, 1360, 1360, 0],
      dots: [[-457, -236, 40], [102, 101, 40], [0, 828, 40], [-909, 828, 40], [-1016, 108, 40]],
      text: [[-616, -196, 318], [150, -6, 234], [42, 830, 293], [-1157, 858, 317], [-1376, 56, 311]],
      media: [[-616, -76], [64, 137], [0, 973], [-1036, 989], [-1376, 194]] },
    { path: [-945, -1060, 1259, 1259], mask: [-320, -437, 1360, 1360, 0],
      dots: [[-317, -1060, 40], [242, -723, 40], [140, 4, 40], [-769, 4, 40], [-876, -716, 40]],
      text: [[-476, -1020, 318], [290, -830, 234], [190, -21, 177], [-1017, 34, 317], [-1236, -768, 311]],
      media: [[-476, -900], [204, -687], [58, 146], [-896, 165], [-1236, -630]] },
    { path: [58, -1110, 1259, 1259], mask: [683, -487, 1360, 1360, 0],
      dots: [[686, -1110, 40], [1245, -773, 40], [1143, -46, 40], [234, -46, 40], [127, -766, 40]],
      text: [[527, -1070, 318], [1293, -880, 234], [1193, -71, 177], [28, -2, 317], [-233, -818, 311]],
      media: [[527, -950], [1207, -737], [1061, 96], [28, 125], [-233, -680]] },
    { path: [299, -283, 1259, 1259], mask: [924, 340, 1360, 1360, 0],
      dots: [[927, -283, 40], [1486, 54, 40], [1384, 781, 40], [475, 781, 40], [352, 90, 40]],
      text: [[768, -243, 318], [1534, -53, 234], [1434, 756, 177], [227, 811, 317], [26, 11, 282]],
      media: [[768, -123], [1448, 90], [1302, 923], [227, 951], [18, 147]] },
    { path: [61.086, 243, 254, 254], mask: [192.97, 374.65, 286.09, 286.09, 0],
      dots: [[188.5, 242.5, 21], [304.5, 318.5, 21], [273.5, 464.5, 21], [103.5, 464.5, 21], [71.5, 318.5, 21]],
      text: [[127, 0, 112], [261, 39, 117], [218, 514, 159], [20, 494, 163], [12, 51, 97]],
      media: null }
  ];
  KEYFRAMES.desktop = [
    { path: [161, -259, 2525, 2525], mask: [646.5, 8.5, 27, 27, 0],
      dots: [[645.5, 8.5, 65], [1903.5, -163.5, 65], [2683.5, 921.5, 65], [2241.5, 1964.5, 65], [378.5, 1710.5, 65]],
      text: [[752, -8, 443], [1587, -127, 408], [2170, 783, 417], [1722, 1770, 417], [566, 1676, 417]],
      media: [[128, 192], [1519, 73], [1931, 995], [1162, 1976], [37, 1081]] },
    { path: [-1134, -42, 2525, 2525], mask: [-28, 98, 1276, 1276, 0],
      dots: [[-649.5, 225.5, 65], [608.5, 53.5, 65], [1388.5, 1138.5, 65], [946.5, 2181.5, 65], [-916.5, 1927.5, 65]],
      text: [[-543, 209, 443], [292, 90, 408], [875, 1000, 417], [427, 1987, 417], [-729, 1893, 417]],
      media: [[-1167, 409], [227, 290], [636, 1212], [-133, 2193], [-1258, 1298]] },
    { path: [-1572, -1061, 2525, 2525], mask: [130.5, -799.5, 2469, 2469, 0],
      dots: [[-1087.5, -793.5, 65], [170.5, -965.5, 65], [950.5, 119.5, 65], [508.5, 1162.5, 65], [-1354.5, 908.5, 65]],
      text: [[-981, -810, 443], [-146, -929, 408], [437, -19, 417], [-11, 968, 417], [-1167, 874, 417]],
      media: [[-1605, -610], [-211, -729], [198, 193], [-571, 1174], [-1696, 279]] },
    { path: [-870, -1997, 2525, 2525], mask: [1291.5, -1001.5, 2469, 2469, 0],
      dots: [[-385.5, -1729.5, 65], [872.5, -1901.5, 65], [1652.5, -816.5, 65], [1210.5, 226.5, 65], [-652.5, -27.5, 65]],
      text: [[-279, -1746, 443], [556, -1865, 408], [1139, -955, 417], [691, 32, 417], [-465, -62, 417]],
      media: [[-903, -1546], [491, -1665], [900, -743], [131, 238], [-994, -657]] },
    { path: [350, -1327, 2525, 2525], mask: [1303, 797, 1492, 1492, 0],
      dots: [[834.5, -1059.5, 65], [2092.5, -1231.5, 65], [2872.5, -146.5, 65], [2430.5, 896.5, 65], [567.5, 642.5, 65]],
      text: [[941, -1076, 443], [1776, -1195, 408], [2359, -285, 417], [1911, 702, 417], [755, 608, 417]],
      media: [[317, -876], [1711, -995], [2120, -73], [1351, 908], [226, 13]] },
    { path: [429.73, 106.35, 504.4, 504.4], mask: [691.62, 367.44, 567.72, 567.72, 0],
      dots: [[471.5, 219.5, 35], [763.5, 120.5, 35], [932.5, 331.5, 35], [787.5, 587.5, 35], [484.5, 514.5, 35]],
      text: [[123, 62, 307], [907, 0, 401], [1000, 294, 329], [866, 587, 417], [161, 438, 324]],
      media: null }
  ];

  var MODES = {
    desktop: {
      name: 'desktop', query: '(min-width: 768px)', keyframes: KEYFRAMES.desktop,
      media: { w: 980, h: 540 },                       // video slot (Figma 980×540)
      strokeZoomed: 15,                                // line thickness while zoomed (10 in the whole view)
      stageTop: 172, frameHeight: 1024,                // stage top in the 1440×1024 frame 1:9955
      travel: 1.2, zoomOut: 1.2,                       // 01→05 and 05 → whole, Smart Animate 1.2s ease-out
      // 1:9955 → 1:10538 (0.6s ease-out): circle fades, testimonials 1460 → 80 with their cards 127px
      // below the stage top (299 vs 172). Then 1:10538 → 1:10871 (0.6s ease-out): testimonials leave
      // left (80 → −1760 at 1440), footer rises in from below with its heading landing 8px below the stage top (180 vs 172).
      // Distances are measured on the page so the slides start/end just off screen at any width.
      tail: { cardsBelowStage: 127, headingBelowStage: 8, footerRise: 890, duration: 0.6, ease: figmaEaseOut, offscreenGap: 20, scrollPerStep: 0.6 }
    },
    mobile: {
      name: 'mobile', query: '(max-width: 767px)', keyframes: KEYFRAMES.mobile,
      media: { w: 271, h: 593 },                       // portrait video slot (Figma 271×593)
      strokeZoomed: 10,                                // 6 in the whole view
      stageTop: 86, frameHeight: 844,                  // frame 1:4547 (390×844)
      // Stepped, like the prototype: each step owns a slice of the scroll, and entering it plays
      // the frame's own transition (Smart Animate 0.6s ease-out) instead of following the finger.
      stepped: { duration: 0.6, scrollPerStep: 1 },
      tail: null
    }
  };
  var HOLD = 1;                  // scroll spent resting on each step, in the same units as `travel`
  var TAIL_GAP = 24;             // breathing room kept under the footer's last line (see trimTail)
  var FOOTER_GAP = 24;          // the footer heading never lands closer than this under the header
  // Figma's end frames keep the header in view above the form (header bottom 89, heading 180 at
  // 1440×1024), so the heading must land below the header, not merely below the window top.
  function footerMinTop() {
    var h = document.querySelector('[data-cp="header"], .header_component');
    return (h ? h.offsetHeight : 0) + FOOTER_GAP;
  }
  var SCROLL_PER_UNIT = 0.45;    // viewport heights of scrolling per timeline second
  var PULSE = { ratio: 53 / 65, duration: 0.8, ease: 'power1.out' };
  var USER_INPUT = ['wheel', 'touchstart', 'keydown', 'mousedown'];

  // Figma's "Ease out" curve: cubic-bezier(0, 0, 0.58, 1).
  function figmaEaseOut(t) {
    // Solve x(u) = t for the bezier parameter u (x1 = 0, x2 = 0.58), then return y(u) (y1 = 0, y2 = 1).
    var u = t;
    for (var i = 0; i < 8; i++) {
      var x = 3 * (1 - u) * u * u * 0.58 + u * u * u - t;
      var dx = 3 * (2 * u - 3 * u * u) * 0.58 + 3 * u * u;
      if (Math.abs(x) < 1e-6 || dx === 0) break;
      u = Math.min(1, Math.max(0, u - x / dx));
    }
    return 3 * (1 - u) * u * u + u * u * u;
  }

  // Phones: keep the sequence to one step per gesture.
  //
  // A flick carries far more scroll than a step is worth, so the whole sequence used to go by
  // in a single throw and the visitor saw only the last frame — reported as the animation
  // "cutting", and on a large phone as no animation at all, while a slow drag worked fine.
  // Two things hold the prototype's pace without taking the scroll away from the visitor:
  //
  //   - the step shown is capped at one beyond the step the gesture started from, so a throw
  //     plays one transition instead of racing through five. A slow drag is never capped, so
  //     scrolling through step by step behaves exactly as before;
  //   - once the finger is off AND the platform's momentum has died (every scroll event pushes
  //     the timer back, so it only fires on real stillness), the page settles on the nearest
  //     step. A frame is therefore always left showing whole, never part-way through.
  //
  // Both ends count as rest points, or a visitor who meant to leave would be pulled back in.
  function stepper(zones, last, busy) {
    var FLICK = 60;        // px between scroll events above which the page is being thrown
    var DRAG = 300;        // ms of gentle movement that marks a deliberate drag, not a throw's tail
    var STILL = 140;       // ms of quiet that means the gesture, and its momentum, are over

    var rest = 0, shown = 0, prev = null, prevT = 0, slow = 0, timer = null, settling = false, jumped = false, pin = null;

    // What separates a deliberate drag from a throw is simply whether the finger is still down:
    // everything after it lifts is the platform's momentum, and momentum is what used to carry
    // the visitor through the whole sequence. Where there is no touch to watch, fall back to how
    // long the page has been moving gently — a throw's tail is brief, a drag's is not.
    var touching = false, hasTouch = false;
    try {
      hasTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
      window.addEventListener('touchstart', function () { touching = true; }, { passive: true });
      window.addEventListener('touchend', function () { touching = false; }, { passive: true });
      window.addEventListener('touchcancel', function () { touching = false; }, { passive: true });
    } catch (err) { log('touch watch failed', err); }

    // Where step k comes to rest, as a fraction of the pin. Steps own a slice each; a sequence
    // whose last frame is only reached at the very end rests that one on the pin's end instead.
    function centre(k) { return k < zones ? (k + 0.5) / zones : 1; }

    function settle() {
      timer = null;
      if (!pin || settling || (busy && busy())) return;
      var p = pin.progress;
      // Leaving is only allowed from the ends. A throw from the middle that overshot the pin is
      // still that gesture's one step, so bring it back. A jump is different from a throw: the
      // platform's momentum arrives as a long run of small steps, while a menu link to the footer
      // moves the page in one go, and that is the visitor asking to be somewhere else.
      if (p <= 0 || (p >= 1 && shown >= last)) return;
      if (jumped) return;
      rest = shown;                                   // this gesture is spent; the next one starts here
      var want = Math.round(pin.start + centre(shown) * (pin.end - pin.start));
      if (Math.abs(want - pin.scroll()) < 2) return;
      settling = true;
      var done = function () { settling = false; };
      window.setTimeout(done, 900);                   // never leave the flag stuck
      try {
        if (window.cpLenis) window.cpLenis.scrollTo(want, { duration: 0.35, onComplete: done });
        else { window.scrollTo(0, want); done(); }
      } catch (err) { done(); log('settle failed', err); }
    }

    // Call from the pin's onUpdate with the step the scroll has actually reached; returns the
    // step to show.
    return function (self, reached) {
      pin = self;
      var y = self.scroll();
      var t = Date.now();
      var moved = prev === null ? 0 : Math.abs(y - prev);
      var dt = prevT ? Math.min(100, t - prevT) : 0;
      prev = y; prevT = t;
      if (!settling) {
        jumped = moved > 2 * window.innerHeight;
        slow = moved <= FLICK ? slow + dt : 0;
        if (hasTouch ? touching : slow >= DRAG) rest = reached;
      }
      // Out of the pin: the frame left showing is what sits on the page above or below it. A
      // throw out of the top used to leave a middle step showing (one step back per gesture),
      // and that step's zoomed-in artwork then hung over the section above. Leaving from the
      // top always rests on the first frame; a jump past the end rests on the last.
      if (self.progress <= 0) { window.clearTimeout(timer); rest = shown = 0; return 0; }
      if (self.progress >= 1 && jumped) { window.clearTimeout(timer); rest = shown = last; return last; }
      window.clearTimeout(timer);
      timer = window.setTimeout(settle, STILL);
      shown = Math.max(rest - 1, Math.min(rest + 1, reached));
      return shown;
    };
  }

  // Desktop: after the sequence, one wheel or trackpad gesture is one step (whole → reviews →
  // form), not a fixed slice of scroll.
  //
  // Each step used to start only once 0.6 of a screen height had been scrolled into it. A
  // trackpad swipe carries far less than that through Lenis, so reaching the form took three or
  // four swipes, the form step then had another ~0.6 screen of scroll that changed nothing, and
  // a visitor resting near a step boundary saw the reviews slide in and out (the flicker). Here
  // the first movement of a gesture picks the next or previous step and the page glides to that
  // step's resting point; the rest of the same gesture, including the trackpad's momentum, is
  // swallowed so one swipe can never play two steps. A new gesture is a pause of QUIET ms or a
  // sharp rise in the wheel delta (a fresh swipe started during the old one's momentum).
  //
  // restAt(k): where step k rests (0 = whole sequence shown, count = the last step, the pin's end).
  // glideFor(from, to): seconds the glide takes. query: the layout this applies to. Leaving
  // upwards from step 0 or downwards from the last step is ordinary scrolling, so the sequence
  // itself and the page below are untouched.
  function tailGestures(pin, restAt, count, glideFor, query) {
    var QUIET = 220;        // ms without wheel events that ends a gesture
    var lastT = 0, lastMag = 0, spent = false, busy = false;

    function nearest(y) {
      var best = 0, dist = Infinity;
      for (var k = 0; k <= count; k++) {
        var d = Math.abs(restAt(k) - y);
        if (d < dist) { dist = d; best = k; }
      }
      return best;
    }

    function glide(y, seconds) {
      busy = true;
      var done = function () { busy = false; };
      window.setTimeout(done, seconds * 1000 + 400);   // never leave the flag stuck
      if (window.cpLenis) {
        window.cpLenis.scrollTo(y, { duration: seconds, lock: true, force: true, onComplete: done });
      } else {
        var pos = { y: window.pageYOffset };
        window.gsap.to(pos, { y: y, duration: seconds, ease: 'power2.out', overwrite: true,
          onUpdate: function () { window.scrollTo(0, pos.y); }, onComplete: done });
      }
    }

    function swallow(e) { e.preventDefault(); e.stopImmediatePropagation(); }

    function onWheel(e) {
      try {
        if (query && !window.matchMedia(query).matches) return;          // not this layout
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;            // sideways: the card row
        if (e.target && e.target.closest && e.target.closest('[data-lenis-prevent]')) return;
        var dy = e.deltaY * (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? window.innerHeight : 1);
        var now = Date.now(), mag = Math.abs(dy);
        var fresh = now - lastT > QUIET || (mag > 15 && mag > lastMag * 1.6);
        lastT = now; lastMag = mag;

        var y = window.pageYOffset;
        var inside = y >= restAt(0) - 2 && y <= restAt(count) + 2;
        if (!inside && !busy) { spent = false; return; }
        if (busy || (spent && !fresh)) return swallow(e);
        spent = false;

        var from = nearest(y), dir = dy > 0 ? 1 : dy < 0 ? -1 : 0;
        if (!dir) return swallow(e);
        if ((dir < 0 && from === 0) || (dir > 0 && from === count)) return;   // ordinary scrolling
        var to = from + dir;
        swallow(e);
        spent = true;
        glide(restAt(to), glideFor(from, to));
      } catch (err) { log('tail gesture failed', err); }
    }

    window.addEventListener('wheel', onWheel, { capture: true, passive: false });
    return function () { window.removeEventListener('wheel', onWheel, { capture: true }); };
  }

  function log(msg, e) { try { console.debug('[circle] ' + msg, e || ''); } catch (_) {} }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function all(root, sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  function visibleSvg(section) {
    var svgs = all(section, 'svg[data-cp="circle-svg"]');
    for (var i = 0; i < svgs.length; i++) if (svgs[i].getBoundingClientRect().width > 0) return svgs[i];
    return null;
  }

  function setup(section) {
    var svg = visibleSvg(section);
    var stage = section.querySelector('.lpo-how_component') || (svg && svg.parentNode.parentNode);
    var steps = all(section, '[data-cp="circle-step"]');
    if (!svg || !stage || steps.length !== 5) return null;
    var progress = svg.querySelector('[data-cp="circle-progress"]');
    var dots = all(svg, '[data-cp="circle-dot"]');
    if (!progress || dots.length !== 5) return null;
    var m = progress.parentNode.transform.baseVal.consolidate();
    var pm = m ? m.matrix : { a: 1, d: 1, e: 0, f: 0 }, bb = progress.getBBox();
    return {
      svg: svg, stage: stage, steps: steps, dots: dots, progress: progress, pathMatrix: pm,
      // The circle's real box in stage pixels (what the camera maps onto each frame's circle box).
      pathBox: [pm.e + pm.a * bb.x, pm.f + pm.d * bb.y, pm.a * bb.width, pm.d * bb.height],
      media: all(section, '[data-cp="circle-media"]'),
      centers: dots.map(function (d) {
        var c = d.querySelector('circle');
        return { x: +c.getAttribute('cx'), y: +c.getAttribute('cy'), r: +c.getAttribute('r') };
      })
    };
  }

  // The reveal ellipse inside the progress circle's clipPath (from the markup, or made here).
  function clipEllipse(c) {
    var ref = /url\(#([^)]+)\)/.exec(c.progress.getAttribute('clip-path') || '');
    var clip = ref && c.svg.querySelector('[id="' + ref[1] + '"]');
    var ellipse = clip && clip.querySelector('ellipse');
    if (ellipse) return ellipse;
    var id = 'cp-circle-clip-' + Math.random().toString(36).slice(2, 8);
    clip = document.createElementNS('http://www.w3.org/2000/svg', 'clipPath');
    ellipse = document.createElementNS('http://www.w3.org/2000/svg', 'ellipse');
    clip.setAttribute('id', id);
    clip.appendChild(ellipse);
    c.progress.parentNode.insertBefore(clip, c.progress);
    c.progress.setAttribute('clip-path', 'url(#' + id + ')');
    return ellipse;
  }

  // Scrolls the window to `y` over `seconds`; any wheel, touch, key or click cancels it, so the
  // visitor always stays in control.
  function autoScroll(gsap, y, seconds, done) {
    var pos = { y: window.pageYOffset }, tween = null;
    function cancel() {
      if (!tween) return;
      tween.kill(); tween = null;
      USER_INPUT.forEach(function (t) { window.removeEventListener(t, cancel, true); });
      done();
    }
    USER_INPUT.forEach(function (t) { window.addEventListener(t, cancel, true); });
    tween = gsap.to(pos, {
      y: y, duration: seconds, ease: 'none',
      onUpdate: function () { window.scrollTo(0, pos.y); },
      onComplete: function () { tween = { kill: function () {} }; cancel(); }
    });
  }

  function init(section, gsap, mode) {
    var c = setup(section);
    if (!c) return log('markup incomplete');
    // A previous layout's tweens on the stage must not finish on top of this one (see teardown).
    gsap.killTweensOf(c.stage);
    var media = c.media.length === 5 ? c.media : [];
    var K = mode.keyframes, last = K.length - 1;

    // The camera scales one <g> holding the circle and dots; step text and videos are HTML and only move.
    var world = c.svg.querySelector('g[data-cp-world]');
    if (!world) {
      world = document.createElementNS('http://www.w3.org/2000/svg', 'g');
      world.setAttribute('data-cp-world', '');
      all(c.svg, ':scope > :not(defs)').forEach(function (n) { world.appendChild(n); });
      c.svg.appendChild(world);
    }
    // Line thickness on screen: the frames' stroke while zoomed, the static layout's in the whole view.
    var strokes = all(c.svg, '[data-cp="circle-track"], [data-cp="circle-progress"]').map(function (p) {
      var gm = p.parentNode.transform.baseVal.consolidate(), gs = gm ? (gm.matrix.a + gm.matrix.d) / 2 : 1;
      return { el: p, gs: gs, whole: (+p.getAttribute('stroke-width') || 1) * gs };
    });
    gsap.set(c.svg, { overflow: 'visible' });
    gsap.set(section, { overflowX: 'clip' });
    media.forEach(function (el) { gsap.set(el, { width: mode.media.w, height: mode.media.h, left: 0, top: 0 }); });
    var base = c.steps.map(function (s) { return { x: s.offsetLeft, y: s.offsetTop }; });

    // World transform for a keyframe: maps the page's circle box onto the frame's circle box.
    var box = c.pathBox;
    function camera(k) {
      var s = k.path[2] / box[2];
      return { s: s, tx: k.path[0] - s * box[0], ty: k.path[1] - s * box[1] };
    }
    var ellipse = clipEllipse(c);
    ellipse.setAttribute('cx', 0);
    ellipse.setAttribute('cy', 0);
    var pm = c.pathMatrix;

    // Halo pulse (prototype: dot variant Default ↔ Variant2, 0.8s ease-out, looping).
    c.dots.forEach(function (d) {
      var halo = d.querySelector('circle');
      gsap.to(halo, { scale: PULSE.ratio, svgOrigin: halo.getAttribute('cx') + ' ' + halo.getAttribute('cy'),
        duration: PULSE.duration, ease: PULSE.ease, yoyo: true, repeat: -1 });
    });

    // Each slot holds a desktop and a mobile cut; show this breakpoint's, hide (and stop) the other.
    var videos = media.map(function (el) {
      var mine = null;
      all(el, 'video[data-cp="circle-video"]').forEach(function (v) {
        var match = (v.getAttribute('data-media') || mode.name) === mode.name;
        if (match && !mine) mine = v;
        else { try { v.pause(); } catch (_) {} }
        gsap.set(v, { display: match && v === mine ? 'block' : 'none' });
      });
      if (mine && mine.preload === 'none') mine.preload = 'auto';
      // iPhone Safari can leave a video blank (not even its poster) while it is still loading, or
      // when Low Power Mode blocks it from playing, and the visitor saw an empty grey box. Paint the
      // poster on the box behind the video, so the frame always shows and the video plays over it.
      try {
        var poster = mine && mine.getAttribute('poster');
        if (poster) {
          el.style.backgroundImage = 'url("' + poster.replace(/"/g, '%22') + '")';
          el.style.backgroundSize = 'cover';
          el.style.backgroundPosition = 'center';
        }
      } catch (e) { log('poster', e); }
      return mine;
    });

    // Only the current step's video plays, from the start each time its step is reached, and only
    // while the section is pinned (so step 01 doesn't play out before the visitor gets there).
    var playing = -1, engaged = false;
    function engage(self) { engaged = self.isActive; render(); }
    function playStep(n) {
      if (n === playing) return;
      try {
        if (videos[playing]) videos[playing].pause();
        if (videos[n]) { videos[n].currentTime = 0; var p = videos[n].play(); if (p && p.catch) p.catch(function () {}); }
      } catch (e) { log('video', e); }
      playing = n;
    }

    var state = { p: 0 };
    function render() {
      // A step's video starts once its frame has arrived, never part-way through the move: starting
      // a video (seek + first decode) while the whole stage is moving made the move stutter, worst
      // at point 2 where it first happened. The previous video plays on until then.
      var near = Math.round(state.p);
      if (!engaged) playStep(-1);
      else if (Math.abs(state.p - near) < 0.02) playStep(near < last ? near : -1);
      var i = Math.min(Math.floor(state.p), last - 1), f = state.p - i, a = K[i], b = K[i + 1];
      var ca = camera(a), cb = camera(b);
      var s = lerp(ca.s, cb.s, f), tx = lerp(ca.tx, cb.tx, f), ty = lerp(ca.ty, cb.ty, f);
      world.setAttribute('transform', 'translate(' + tx + ' ' + ty + ') scale(' + s + ')');
      strokes.forEach(function (p) {
        var wa = i === last ? p.whole : mode.strokeZoomed, wb = i + 1 === last ? p.whole : mode.strokeZoomed;
        p.el.setAttribute('stroke-width', lerp(wa, wb, f) / (p.gs * s));
      });
      c.dots.forEach(function (d, n) {
        var x = lerp(a.dots[n][0], b.dots[n][0], f), y = lerp(a.dots[n][1], b.dots[n][1], f);
        var size = lerp(a.dots[n][2], b.dots[n][2], f), p = c.centers[n];
        var k = size / (p.r * 2) / s;
        d.setAttribute('transform', 'translate(' + (x - tx) / s + ' ' + (y - ty) / s + ') scale(' + k + ') translate(' + -p.x + ' ' + -p.y + ')');
      });
      c.steps.forEach(function (el, n) {
        gsap.set(el, {
          x: lerp(a.text[n][0], b.text[n][0], f) - base[n].x,
          y: lerp(a.text[n][1], b.text[n][1], f) - base[n].y,
          width: lerp(a.text[n][2], b.text[n][2], f)
        });
      });
      media.forEach(function (el, n) {
        var from = a.media[n], to = b.media ? b.media[n] : from;   // into the whole view: fade in place
        gsap.set(el, { x: lerp(from[0], to[0], f), y: lerp(from[1], to[1], f), autoAlpha: b.media ? 1 : 1 - f });
      });
      // Mask: [centreX, centreY, width, height, rotation] on screen → circle coordinates.
      var mk = a.mask.map(function (v, q) { return lerp(v, b.mask[q], f); });
      var lx = ((mk[0] - tx) / s - pm.e) / pm.a, ly = ((mk[1] - ty) / s - pm.f) / pm.d;
      ellipse.setAttribute('rx', mk[2] / 2 / (s * pm.a));
      ellipse.setAttribute('ry', mk[3] / 2 / (s * pm.d));
      ellipse.setAttribute('transform', 'translate(' + lx + ' ' + ly + ') rotate(' + mk[4] + ')');
    }

    // Pin so the stage sits where Figma puts it, with the Figma frame centred on the screen's real
    // height (as the prototype viewer does); never so low that the whole circle doesn't fit.
    var stageInSection = c.stage.getBoundingClientRect().top - section.getBoundingClientRect().top;

    // A window shorter than the Figma frame (a laptop at 1470×800, a phone shorter than 844): the
    // stage used to pin at the very top, so step text and the whole circle's top labels sat under
    // the header and videos ran off the bottom. Like the prototype viewer, which scales a frame
    // down to fit, the stage is scaled just enough that every frame's own content — its step text
    // and video, or the whole circle — fits between the header and the bottom of the window. At
    // the Figma frame's height (1024 desktop, 844 phone) it is 1 and the stage sits where Figma has it.
    var band = [0, c.stage.offsetHeight];
    K.forEach(function (k, i) {
      if (i === last || !k.media) return;
      var th = c.steps[i].offsetHeight || 120;
      band[0] = Math.min(band[0], k.text[i][1], k.media[i][1]);
      band[1] = Math.max(band[1], k.text[i][1] + th, k.media[i][1] + mode.media.h);
    });
    var FIT = mode.stepped ? { header: 50, above: 12, below: 12 } : { header: 89, above: 24, below: 16 };
    function headerBottom() {
      try {
        var h = document.querySelector('[data-cp="header"], .header_component');
        // The header may be slid away at this moment; its resting bottom is what matters.
        if (h) return Math.max(FIT.header, h.offsetTop + h.offsetHeight);
      } catch (e) { log('header', e); }
      return FIT.header;
    }
    function fitScale() {
      var room = window.innerHeight - headerBottom() - FIT.above - FIT.below;
      var s = Math.max(0.5, Math.min(1, room / (band[1] - band[0])));
      gsap.set(c.stage, { scale: s, transformOrigin: '50% 0%' });
      return s;
    }
    function pinTop() {
      var vh = window.innerHeight;
      var s = fitScale();
      var lo = headerBottom() + FIT.above - band[0] * s;        // highest content clears the header
      var hi = vh - FIT.below - band[1] * s;                     // lowest content stays on screen
      var top = Math.min(Math.max(mode.stageTop + (vh - mode.frameHeight) / 2, lo), Math.max(lo, hi));
      return Math.round(top - stageInSection);
    }

    // Step videos play once; when one ends and the visitor hasn't scrolled, scroll on to the next
    // step at the prototype's own pace (`targetY` gives the resting scroll position of a step).
    var auto = null;
    function advanceWhenVideoEnds(pin, targetY, seconds) {
      videos.forEach(function (v, k) {
        if (!v) return;
        v.loop = false;
        v.addEventListener('ended', function () {
          if (auto || !pin.isActive || playing !== k || Math.abs(state.p - k) > 0.02) return;
          auto = true;
          autoScroll(gsap, targetY(k + 1), seconds(k + 1), function () { auto = null; });
        });
      });
    }

    if (mode.stepped) {
      // One slice of scroll per frame: 01…05 and then the whole circle (1:4547). Crossing into a slice
      // plays the prototype's transition to that frame, one step per gesture however hard the flick —
      // see stepper(). The whole circle used to have no slice of its own: leaving step 05 ended the
      // pin and the zoom-out played while the section was already scrolling away, so the circle
      // never rested in place and the top labels (05, 01, 02) slid under the header — worse the
      // shorter the screen. Now it rests pinned like the other frames, then the page carries on
      // (1:4547 → 1:4727, testimonials right under the circle).
      var zones = last + 1, current = 0, st = mode.stepped;
      var step = stepper(zones, last, function () { return !!auto; });
      var zonePx = function () { return Math.round(window.innerHeight * st.scrollPerStep); };
      var stepPin = window.ScrollTrigger.create({
        trigger: section,
        start: function () { return 'top ' + pinTop() + 'px'; },
        end: function () { return '+=' + zonePx() * zones; },
        pin: true,
        anticipatePin: 1,
        invalidateOnRefresh: true,
        onToggle: engage,
        onUpdate: function (self) {
          var target = step(self, Math.min(last, Math.floor(self.progress * zones)));
          if (target === current) return;
          current = target;
          gsap.to(state, { p: target, duration: st.duration, ease: figmaEaseOut, overwrite: true, onUpdate: render });
        }
      });
      advanceWhenVideoEnds(stepPin,
        function (k) { return stepPin.start + (Math.min(k, last) + 0.5) * zonePx(); },
        function () { return st.duration; });
      render();
      return function teardown() {
        gsap.killTweensOf(state);
        try { gsap.set(c.stage, { clearProps: 'transform' }); } catch (e) { log('teardown failed', e); }
      };
    }

    // After the whole circle (prototype 1:9955 → 1:10538 → 1:10871): the circle fades out as the next
    // section (testimonials) slides in from the right; then the testimonials slide out left and the
    // section after them (the footer) rises in from below to where they were. Both are pulled up next to the stage,
    // measured now from the natural layout, before pinning.
    var o = mode.tail;
    var next = section.nextElementSibling;
    var after = next && next.parentNode ? next.parentNode.nextElementSibling : null;
    var afterHeading = after ? after.querySelector('h1, h2, h3') : null;
    if (!afterHeading) after = null;
    var stageTopInSection = c.stage.offsetTop;
    var fitAfter = null;   // keeps the footer heading on screen (see below)
    var nextMargin = 0, afterMargin = 0, cards = [];
    if (next) {
      var docTop = function (el) { return el.getBoundingClientRect().top + window.pageYOffset; };
      var margin = function (el) { return parseFloat(getComputedStyle(el).marginTop) || 0; };
      var S = docTop(section);
      cards = all(next, '*').filter(function (el) { var r = el.getBoundingClientRect(); return r.width > 300 && r.width < 900 && r.height > 200; });
      var cardsTop = cards.length ? Math.min.apply(null, cards.map(function (el) { return docTop(el); })) : docTop(next);
      // Testimonial cards land o.cardsBelowStage below the stage top.
      var dNext = (stageTopInSection + o.cardsBelowStage) - (cardsTop - S);
      nextMargin = margin(next) + dNext;
      if (after) {
        // The footer heading lands o.headingBelowStage below the stage top (it moves by dNext too).
        var dAfter = (stageTopInSection + o.headingBelowStage) - (docTop(afterHeading) + dNext - S);
        afterMargin = margin(after) + dAfter;
      }
    }

    // The circle part (01 → 05 → whole), as in the prototype: each move between frames plays on its
    // own clock, Smart Animate 1.2s ease-out, instead of being dragged along by the scroll (which,
    // on top of the smooth scrolling, made the moves lag behind the wheel and then crawl in).
    // The scroll is laid out as a hold per frame with a travel between holds; scrolling NUDGE past a
    // frame's hold plays the move to the next frame, and scrolling back before a frame's hold plays
    // the move back. The wide gap between the two keeps a visitor resting near a border from
    // bouncing between frames.
    var units = HOLD * 6 + mode.travel * 4 + mode.zoomOut;
    var NUDGE = 0.15;              // ~70px at 1024 high
    var holdAt = [0];              // where each frame's hold starts, in timeline units
    for (var n = 1; n <= last; n++) holdAt.push(holdAt[n - 1] + HOLD + (n === last ? mode.zoomOut : mode.travel));
    var shownStep = 0;
    function stepFor(t) {
      var k = shownStep;
      while (k < last && t > holdAt[k] + HOLD + NUDGE) k++;
      while (k > 0 && t < holdAt[k] - NUDGE) k--;
      return k;
    }

    // Then, like the prototype's clicks, one scroll step each: testimonials in (0.6s), form (0.6s).
    // Each step plays its whole transition on time; scrolling back plays it in reverse.
    var steps = !next ? 0 : after ? 2 : 1;
    var stepPx = function () { return window.innerHeight * o.scrollPerStep; };
    var circlePx = function () { return window.innerHeight * SCROLL_PER_UNIT * units; };
    // tailStep starts unknown (-1), so the first update always sets the stage, the testimonials and
    // the footer together, whatever state an earlier layout left them in.
    var stage = c.stage, tailStep = -1, level = [], nextIn = 0, nextOut = 0, tailPad = null;

    if (next) {
      // Card row extents in the natural layout, so the slides start and end just off screen at any
      // screen width (Figma 1440: testimonials start at 1460, leave to −1760 + 1750 = −10).
      var cardsLeft = Infinity, cardsRight = -Infinity;
      cards.forEach(function (el) { var r = el.getBoundingClientRect(); cardsLeft = Math.min(cardsLeft, r.left); cardsRight = Math.max(cardsRight, r.right); });
      if (!cards.length) { cardsLeft = 0; cardsRight = window.innerWidth; }
      nextIn = window.innerWidth + o.offscreenGap - cardsLeft;                  // testimonials: from right
      nextOut = cardsRight + o.offscreenGap;                                    // testimonials: out left
      gsap.set(section.parentNode, { overflowX: 'clip' });
      gsap.set(next, { marginTop: nextMargin, x: nextIn, autoAlpha: 0, position: 'relative', zIndex: 1 });
      level.push(next);
      if (after) {
        // The footer is pulled up over the testimonials' place, so the page wrapper ends at the footer
        // while the main area still runs past it: clip that overflow, or it scrolls on as blank space.
        if (after.parentNode) gsap.set(after.parentNode, { overflow: 'clip' });
        gsap.set(after, { marginTop: afterMargin, autoAlpha: 0, position: 'relative', zIndex: 1 });
        // Figma lands the footer heading a fixed distance from the stage top, which on a short window
        // (e.g. 1440×661, where the stage pins at the very top) put it above the top of the screen,
        // cut in half at the end of the sequence. It never lands higher than FOOTER_GAP under the
        // header (the header stays in view, as in Figma's end frame); the
        // extra margin is worked out again before every refresh (resize, rotation). On a full-height
        // screen it adds nothing. Scrolling on past the end (short screens) brings the heading up to
        // the header, and header-scroll.js then slides the header away.
        fitAfter = function () {
          var landing = pinTop() + stageInSection + o.headingBelowStage;
          gsap.set(after, { marginTop: afterMargin + Math.max(0, footerMinTop() - landing) });
        };
        fitAfter();
        window.ScrollTrigger.addEventListener('refreshInit', fitAfter);
        level.push(after);
      }
    }

    // The last step of the sequence rests at the end of the pin — but the page did not end there.
    // The footer carries ~215px of empty bottom padding, so there was a further scroll past the pin,
    // and taking it unpinned the section and slid the whole composition off the top: the visitor
    // landed on a form cut in half above blank space. That padding is trimmed here so the page ends
    // with the pin, keeping only the scroll needed to bring the footer's own last line into view
    // (TAIL_GAP under it) on screens too short for the whole thing.
    // Re-run on every refresh (load, resize, a late image), since all of it moves with them.
    function trimTail(end) {
      var tail = after || next;
      if (!tail) return;
      gsap.set(level, { y: 0 });                       // measure the page as it stands at the pin's end
      if (tailPad === null) tailPad = parseFloat(getComputedStyle(tail).paddingBottom) || 0;
      gsap.set(tail, { paddingBottom: tailPad });      // back to the footer's own padding, then measure
      var content = -Infinity;
      all(tail, '*').forEach(function (el) {
        var r = el.getBoundingClientRect();
        if (r.width > 0 && r.height > 0) content = Math.max(content, r.bottom);
      });
      if (content === -Infinity) content = tail.getBoundingClientRect().bottom;
      content += window.pageYOffset;
      var want = Math.max(end + window.innerHeight, Math.round(content) + TAIL_GAP);
      var over = Math.round(document.documentElement.scrollHeight - want);
      // Only the padding can give: a negative bottom margin does not shrink the page wrapper.
      if (over > 0) gsap.set(tail, { paddingBottom: Math.max(0, tailPad - over) });
    }

    // Footer, as in the prototype (Smart Animate 0.6s ease-out into the footer frame): it is solid
    // the whole way and rises from just below the screen (Figma: heading 1110 → 180 on CRO) while
    // the cards slide off to the left. The rise is the Figma distance scaled to the window height,
    // so it always starts off screen. It runs on yPercent because y already belongs to the pin
    // (the level sections follow the scroll with it); GSAP adds the two. At rest it is 0.
    function moveFooter(s, prev, tw, figmaRise) {
      if (!after) return;
      var pct = (figmaRise * window.innerHeight / 1024) / Math.max(1, after.offsetHeight) * 100;
      if (prev === -1) { gsap.set(after, { autoAlpha: s === 2 ? 1 : 0, yPercent: 0 }); return; }
      if (s === 2) {
        if (parseFloat(gsap.getProperty(after, 'opacity')) < 0.01) gsap.set(after, { yPercent: pct });
        gsap.set(after, { autoAlpha: 1 });
        gsap.to(after, Object.assign({}, tw, { yPercent: 0 }));
      } else if (prev === 2) {
        gsap.to(after, Object.assign({}, tw, { yPercent: pct, onComplete: function () { gsap.set(after, { autoAlpha: 0, yPercent: 0 }); } }));
      }
    }

    function goToTail(s) {
      if (s === tailStep) return;
      var tw = { duration: o.duration, ease: o.ease, overwrite: 'auto' };
      gsap.to(stage, Object.assign({ autoAlpha: s === 0 ? 1 : 0 }, tw));
      if (s === 0) gsap.to(next, Object.assign({ x: nextIn, onComplete: function () { gsap.set(next, { autoAlpha: 0 }); } }, tw));
      else { gsap.set(next, { autoAlpha: 1 }); gsap.to(next, Object.assign({ x: s === 1 ? 0 : -nextOut }, tw)); }
      moveFooter(s, tailStep, tw, o.footerRise);
      tailStep = s;
    }

    var pin = window.ScrollTrigger.create({
      trigger: section,
      start: function () { return 'top ' + pinTop() + 'px'; },
      end: function () { return '+=' + Math.round(circlePx() + steps * stepPx()); },
      pin: true,
      invalidateOnRefresh: true,
      onToggle: engage,
      onRefresh: function (self) { trimTail(self.end); update(self, true); },
      onUpdate: function (self) { update(self, false); }
    });

    // One gesture per step after the sequence (see tailGestures). Re-init replaces the old one.
    if (steps) {
      if (section._cpTailOff) section._cpTailOff();
      section._cpTailOff = tailGestures(pin, function (k) {
        if (k <= 0) return pin.start + circlePx();
        if (k >= steps) return pin.end;
        return pin.start + circlePx() + (k - 0.5) * stepPx();
      }, steps, function () { return 0.6; }, mode.query);
    }

    // Resting scroll position of step k (01 → … → 05 → whole), mid-way through its hold.
    var holdTime = function (k) { return k < last ? HOLD / 2 + k * (HOLD + mode.travel) : units - HOLD / 2; };
    advanceWhenVideoEnds(pin,
      function (k) { return pin.start + (holdTime(k) / units) * circlePx(); },
      function (k) { return k === last ? mode.zoomOut : mode.travel; });

    function update(self, instant) {
      var into = self.scroll() - self.start, span = circlePx();
      var prog = Math.max(0, Math.min(1, into / span));
      var target = stepFor(prog * units);
      if (instant) {
        gsap.killTweensOf(state);
        shownStep = target; state.p = target; render();
      } else if (target !== shownStep) {
        var zoom = Math.max(target, shownStep) === last;
        shownStep = target;
        gsap.to(state, { p: target, duration: zoom ? mode.zoomOut : mode.travel, ease: figmaEaseOut, overwrite: true, onUpdate: render });
      }
      if (steps) {
        // Content after the section stays exactly where it will be when the pin ends.
        gsap.set(level, { y: Math.min(0, Math.max(self.start - self.end, self.scroll() - self.end)) });
        // Each step starts as soon as its slice of scroll is entered.
        var s = into <= span + 1 ? 0 : Math.min(steps, 1 + Math.floor((into - span) / stepPx() + 0.0001));
        if (instant) { tailStep = -1; }
        goToTail(s);
      }
    }
    render();

    // When this layout is replaced (phone ↔ desktop width, a rotated iPad, DevTools' device mode),
    // gsap.matchMedia undoes what was set here at start-up — but not what the scroll callbacks set
    // later: the stage moved or faded, the footer faded in or out, the testimonials moved. Left
    // behind, that state could show the footer form on top of the sequence, or hide the footer on
    // a phone. So the slide-out is cleared here, and the next layout starts from the page's own state.
    return function teardown() {
      try {
        if (section._cpTailOff) { section._cpTailOff(); section._cpTailOff = null; }
        if (fitAfter) window.ScrollTrigger.removeEventListener('refreshInit', fitAfter);
        gsap.killTweensOf([stage, state].concat(level));
        gsap.set(stage, { clearProps: 'transform,opacity,visibility' });
        if (level.length) gsap.set(level, { clearProps: 'transform,opacity,visibility,marginTop,position,zIndex,paddingBottom' });
      } catch (e) { log('teardown failed', e); }
    };
  }

  // Whole circle, still: the layout as published, with the reveal disc from the markup.
  function showFinal(section) {
    var c = setup(section);
    if (c) clipEllipse(c);
  }

  function boot() {
    var sections = document.querySelectorAll('[data-cp="circle"]');
    if (!sections.length) return;
    var gsap = window.gsap, ScrollTrigger = window.ScrollTrigger;
    var reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    for (var i = 0; i < sections.length; i++) {
      var section = sections[i];
      try {
        if (reduced || !gsap || !ScrollTrigger) {
          if (!gsap || !ScrollTrigger) log('GSAP/ScrollTrigger missing — showing final state');
          showFinal(section);
          continue;
        }
        gsap.registerPlugin(ScrollTrigger);
        // Phones resize the viewport as the address bar hides/shows; don't re-layout pins for that.
        ScrollTrigger.config({ ignoreMobileResize: true });
        (function (s) {
          var mm = gsap.matchMedia();
          Object.keys(MODES).forEach(function (k) {
            mm.add(MODES[k].query, function () {
              // init's teardown runs when this layout stops matching (see the end of init).
              try { return init(s, gsap, MODES[k]); } catch (e) { log(k + ' init failed', e); showFinal(s); }
            });
          });
        })(section);
      } catch (e) {
        log('init failed', e);
        try { showFinal(section); } catch (_) {}
      }
    }
  }

  // Webflow injects its own GSAP late, so wait for GSAP + ScrollTrigger (max ~5s), then boot.
  // If they never arrive, boot() falls back to the final still state.
  function whenReady() {
    if (!document.querySelector('[data-cp="circle"]')) return;
    var tries = 0;
    (function check() {
      if ((window.gsap && window.ScrollTrigger) || ++tries > 50) return boot();
      setTimeout(check, 100);
    })();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', whenReady);
  else whenReady();
})();
