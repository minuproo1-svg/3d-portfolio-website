/* Shared helpers */
window.IX = window.IX || {};
(function (IX) {
  IX.ease = {
    io: p => (p < .5 ? 4 * p * p * p : 1 - Math.pow(-2 * p + 2, 3) / 2),
    out: p => 1 - Math.pow(1 - p, 3),
    in: p => p * p * p,
    lin: p => p,
    back: p => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(p - 1, 3) + c1 * Math.pow(p - 1, 2); }
  };
  IX.lerp = (a, b, t) => a + (b - a) * t;
  IX.clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  IX.wait = ms => new Promise(r => setTimeout(r, ms));
  IX.tween = function (dur, fn, easing, cancel) {
    easing = easing || IX.ease.io;
    return new Promise(res => {
      const t0 = performance.now();
      (function f(now) {
        if (cancel && cancel()) { res(); return; }
        const p = Math.min(1, (now - t0) / dur);
        fn(easing(p), p);
        if (p < 1) requestAnimationFrame(f); else res();
      })(t0);
    });
  };
  IX.rng = function (a) {
    return function () {
      a |= 0; a = (a + 0x6D2B79F5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  };
  IX.toast = function (msg) {
    const t = document.getElementById('toast');
    t.textContent = msg; t.classList.add('show');
    clearTimeout(IX._tt); IX._tt = setTimeout(() => t.classList.remove('show'), 3200);
  };
  /* make an offscreen canvas */
  IX.mk = function (w, h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h || w;
    return [c, c.getContext('2d')];
  };
  /* size a canvas to its element, returns {w,h,dpr} */
  IX.fit = function (cv) {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = cv.clientWidth, h = cv.clientHeight;
    if (cv.width !== Math.round(w * dpr) || cv.height !== Math.round(h * dpr)) {
      cv.width = Math.round(w * dpr); cv.height = Math.round(h * dpr);
    }
    return { w, h, dpr };
  };
})(window.IX);
