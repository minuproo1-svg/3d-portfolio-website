/* Deep-sea scene: black -> anglerfish brings light -> submarine -> Launch -> breaks teeth -> menu floats inside the open mouth */
(function () {
  const { ease, lerp, tween, wait } = IX;
  const NS = 'http://www.w3.org/2000/svg';
  const $ = s => document.querySelector(s);
  function el(tag, attrs, parent) {
    const e = document.createElementNS(NS, tag);
    for (const k in attrs) e.setAttribute(k, attrs[k]);
    if (parent) parent.appendChild(e);
    return e;
  }

  const intro = $('#intro'), svg = $('#seaSvg'), world = $('#world'), fish = $('#fish'),
    jaw = $('#jaw'), tail = $('#tail'), dorsal = $('#dorsal'), upper = $('#upperTeeth'), stumps = $('#stumps'),
    glow = $('#glow'), bulb = $('#bulb'), subWrap = $('#subWrap'), subGlow = $('#subGlow'), flame = $('#flame'),
    popup = $('#popup'), popRing = $('#popRing'), fx = $('#fx'), dark = $('#dark'), flash = $('#flash'),
    mouthIn = $('#mouthIn'), mouthGlow = $('#mouthGlow'), skip = $('#skip'), menu = $('#mouthMenu'),
    menuBrand = $('#menuBrand'), replay = $('#replay');

  /* ---------- mouth curve (matches the artwork) ---------- */
  const P0 = [440, 545], C = [720, 575], P2 = [990, 445];
  const curve = t => { const u = 1 - t; return [u * u * P0[0] + 2 * u * t * C[0] + t * t * P2[0], u * u * P0[1] + 2 * u * t * C[1] + t * t * P2[1]]; };
  const tan = t => {
    const dx = 2 * (1 - t) * (C[0] - P0[0]) + 2 * t * (P2[0] - C[0]), dy = 2 * (1 - t) * (C[1] - P0[1]) + 2 * t * (P2[1] - C[1]);
    const l = Math.hypot(dx, dy); return [dx / l, dy / l];
  };
  const JAW_OPEN = 32;                 /* degrees */
  const FOCUS = [700, 640], ZOOM_L = 1.7, ZOOM_P = 2.1;
  let upperTeeth = [];

  function buildTeeth() {
    upper.innerHTML = ''; stumps.innerHTML = ''; upperTeeth = [];
    const r = IX.rng(5), n = 22;
    for (let i = 0; i < n; i++) {
      const t = 0.03 + (i / (n - 1)) * 0.93 + (r() - .5) * 0.008;
      const [x, y] = curve(t), [tx, ty] = tan(t), nx = -ty, ny = tx;          /* normal points down */
      const L = (56 + 104 * Math.pow(Math.sin(Math.PI * Math.min(1, t * 1.12 + .02)), .75)) * (0.72 + r() * 0.5);
      const hw = 8 + r() * 6, by = 7;
      const b1 = [x - tx * hw - nx * by, y - ty * hw - ny * by], b2 = [x + tx * hw - nx * by, y + ty * hw - ny * by];
      const bx = x - nx * by, byy = y - ny * by;
      const tip = [x + nx * L + tx * 12, y + ny * L + ty * 12];               /* leans toward the throat */
      const mx = (bx + tip[0]) / 2 + tx * 6, my = (byy + tip[1]) / 2 + ty * 6;
      const d = `M${b1[0]} ${b1[1]} Q${mx - tx * hw * .55} ${my - ty * hw * .55} ${tip[0]} ${tip[1]} Q${mx + tx * hw * .55} ${my + ty * hw * .55} ${b2[0]} ${b2[1]} Z`;
      const dsh = `M${bx} ${byy} L${b2[0]} ${b2[1]} Q${mx + tx * hw * .55} ${my + ty * hw * .55} ${tip[0]} ${tip[1]} Q${mx} ${my} ${bx} ${byy} Z`;
      const g = el('g', {}, upper);
      el('path', { d, fill: 'url(#gTooth)', stroke: 'rgba(10,8,4,.55)', 'stroke-width': 1.4, 'stroke-linejoin': 'round' }, g);
      el('path', { d: dsh, fill: '#0a1418', opacity: .3 }, g);
      upperTeeth.push({ el: g, cx: (b1[0] + b2[0] + tip[0]) / 3, cy: (b1[1] + b2[1] + tip[1]) / 3, nx, ny, tx, ty, x, y, hw, L, r: r() });
    }
  }
  /* what stays after the break: short, jagged, broken stumps */
  function buildStumps() {
    stumps.innerHTML = '';
    const r = IX.rng(77);
    upperTeeth.forEach(t => {
      const k = 0.16 + r() * 0.16, h = t.L * k, by = 7;
      const pt = (u, v) => [t.x + t.tx * u + t.nx * v, t.y + t.ty * u + t.ny * v];     /* u along the jaw, v downward */
      const pts = [pt(-t.hw, -by), pt(-t.hw * .92, h * (.35 + r() * .3))];
      const zig = 4;
      for (let i = 0; i <= zig; i++) {
        const u = -t.hw * .78 + (i / zig) * t.hw * 1.56;
        pts.push(pt(u, h * (i % 2 ? .45 + r() * .25 : .8 + r() * .5)));
      }
      pts.push(pt(t.hw * .92, h * (.4 + r() * .3)), pt(t.hw, -by));
      const d = 'M' + pts.map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
      const g = el('g', {}, stumps);
      el('path', { d, fill: 'url(#gStump)', stroke: 'rgba(10,8,4,.6)', 'stroke-width': 1.3, 'stroke-linejoin': 'round' }, g);
      const sh = 'M' + [pt(0, -by), pt(t.hw, -by), pt(t.hw * .92, h * .5)].map(p => p[0].toFixed(1) + ' ' + p[1].toFixed(1)).join(' L') + ' Z';
      el('path', { d: sh, fill: '#0a1418', opacity: .3 }, g);
    });
  }

  /* ---------- state ---------- */
  let st, token = 0, pieces = [], running = false, last = 0, vb = [0, 0, 1600, 900], menuOn = false;
  const fresh = () => ({ fishX: 1150, fishY: 0, bulbA: 0, glowA: 0, lr: 0, jaw: 0, camS: 1, camFx: null, camFy: null,
    subX: -700, flame: 0, subGlowA: 0, popS: 0, shake: 0, subA: 1, time: 0, launched: false, ready: false, mg: 0 });
  const zoom = () => (innerWidth / innerHeight < 1 ? ZOOM_P : ZOOM_L);

  function layout() {
    const w = innerWidth, h = innerHeight, a = w / h;
    if (a >= 1) vb = [0, 0, 1600, 900];
    else { const vw = 860, vh = vw / a; vb = [0, 430 - vh / 2, vw, vh]; }
    svg.setAttribute('viewBox', vb.join(' '));
  }
  addEventListener('resize', layout);

  /* ---------- frame loop ---------- */
  function frame(now) {
    if (!running) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - last) / 1000); last = now; st.time += dt;
    const T = st.time;

    fish.setAttribute('transform', `translate(${st.fishX.toFixed(1)} ${(st.fishY + Math.sin(T * 1.3) * 9).toFixed(1)})`);
    tail.setAttribute('transform', `rotate(${(Math.sin(T * 1.8) * 4).toFixed(2)} 1295 490)`);
    dorsal.setAttribute('transform', `rotate(${(Math.sin(T * 1.5 + 1) * 2.2).toFixed(2)} 1100 270)`);

    const breath = st.jaw < 1 ? Math.sin(T * 1.6) * 0.5 : Math.sin(T * 1.2) * 0.35;
    jaw.setAttribute('transform', `rotate(${-(st.jaw + breath).toFixed(2)} 1000 470)`);
    mouthIn.setAttribute('opacity', Math.min(1, st.jaw / 6).toFixed(2));
    mouthGlow.setAttribute('opacity', (st.mg * (0.8 + 0.2 * Math.sin(T * 2))).toFixed(2));

    const flick = 0.9 + 0.1 * Math.sin(T * 9) * Math.sin(T * 3.1);
    bulb.setAttribute('opacity', (st.bulbA * flick).toFixed(2));
    glow.setAttribute('opacity', (st.glowA * flick).toFixed(2));
    glow.setAttribute('r', (200 + 16 * Math.sin(T * 2.2)).toFixed(1));

    const sy = Math.sin(T * 1.7) * 5 * (1 - st.flame);
    subWrap.setAttribute('transform', `translate(${st.subX.toFixed(1)} ${sy.toFixed(1)})`);
    subWrap.setAttribute('opacity', st.subA.toFixed(2));
    subGlow.setAttribute('opacity', (st.subGlowA * (0.9 + 0.1 * Math.sin(T * 2.7))).toFixed(2));
    flame.setAttribute('transform', `translate(-132 0) scale(${(st.flame * (0.85 + 0.3 * Math.abs(Math.sin(T * 40)))).toFixed(2)} 1)`);

    popup.setAttribute('transform', `translate(190 ${(440 + Math.sin(T * 2.4) * 4).toFixed(1)}) scale(${st.popS.toFixed(3)})`);
    const pr = (T * 0.9) % 1;
    popRing.setAttribute('r', (6 + pr * 9).toFixed(1)); popRing.setAttribute('opacity', (0.9 * (1 - pr)).toFixed(2));

    const cx = vb[0] + vb[2] / 2, cy = vb[1] + vb[3] / 2;
    const fx0 = st.camFx == null ? cx : st.camFx, fy0 = st.camFy == null ? cy : st.camFy;
    const sx = (Math.random() - .5) * 18 * st.shake, sy2 = (Math.random() - .5) * 18 * st.shake;
    world.setAttribute('transform', `translate(${cx} ${cy}) scale(${st.camS.toFixed(3)}) translate(${(-fx0 + sx).toFixed(1)} ${(-fy0 + sy2).toFixed(1)})`);
    st.shake *= Math.pow(0.02, dt);

    for (let i = pieces.length - 1; i >= 0; i--) {
      const p = pieces[i];
      p.life += dt; p.x += p.vx * dt; p.y += p.vy * dt; p.vy += p.g * dt; p.r += p.vr * dt;
      const k = p.life / p.max;
      if (k >= 1) { p.el.remove(); pieces.splice(i, 1); continue; }
      p.el.setAttribute('opacity', (1 - k * k).toFixed(2));
      p.el.setAttribute('transform', `translate(${p.x.toFixed(1)} ${p.y.toFixed(1)}) rotate(${p.r.toFixed(1)} ${p.cx} ${p.cy})`);
    }

    const rc = bulb.getBoundingClientRect();
    dark.style.setProperty('--lx', (rc.left + rc.width / 2).toFixed(0) + 'px');
    dark.style.setProperty('--ly', (rc.top + rc.height / 2).toFixed(0) + 'px');
    dark.style.setProperty('--lr', st.lr.toFixed(0) + 'px');

    /* keep the menu pinned inside the open mouth */
    if (menuOn) {
      const m = fish.getScreenCTM();
      if (m) {
        const pt = svg.createSVGPoint(); pt.x = 690; pt.y = 650;
        const q = pt.matrixTransform(m);
        menu.style.left = q.x.toFixed(1) + 'px'; menu.style.top = q.y.toFixed(1) + 'px';
      }
    }
  }

  function boot() {
    st = fresh(); pieces.forEach(p => p.el.remove()); pieces = []; fx.innerHTML = '';
    buildTeeth(); layout(); hideMenu();
    skip.classList.remove('show'); popup.style.display = '';
    if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); }
  }

  function showMenu() {
    if (menuOn) return; menuOn = true;
    menu.classList.add('show'); menuBrand.classList.add('show'); replay.classList.add('show');
    skip.classList.remove('show');
  }
  function hideMenu() {
    menuOn = false; menu.classList.remove('show'); menuBrand.classList.remove('show'); replay.classList.remove('show');
  }

  /* jump straight to the final scene (used by Skip) */
  function setFinal() {
    const diag = Math.hypot(innerWidth, innerHeight);
    token++; pieces.forEach(p => p.el.remove()); pieces = []; fx.innerHTML = '';
    if (!upperTeeth.length) buildTeeth();
    upper.innerHTML = ''; buildStumps();
    Object.assign(st, { fishX: 0, bulbA: 1, glowA: .9, lr: diag * 1.5, jaw: JAW_OPEN, camS: zoom(), camFx: FOCUS[0], camFy: FOCUS[1], subA: 0, popS: 0, flame: 0, subGlowA: 0, mg: .4, launched: true, ready: false });
    popup.style.display = 'none';
    showMenu();
  }

  /* ---------- sequence ---------- */
  async function play() {
    const my = ++token, dead = () => my !== token;
    boot();
    const diag = Math.hypot(innerWidth, innerHeight);
    setTimeout(() => { if (!dead() && !menuOn) skip.classList.add('show'); }, 1200);

    await wait(900); if (dead()) return;
    for (const [a, ms] of [[1, 120], [0.1, 160], [1, 100], [0.3, 220], [1, 0]]) {
      st.bulbA = a; st.glowA = a * 0.9; st.lr = a * diag * 0.14;
      if (ms) await wait(ms); if (dead()) return;
    }
    tween(1800, p => { st.lr = lerp(diag * 0.14, diag * 0.24, p); }, ease.out, dead);
    await tween(4800, p => { st.fishX = lerp(1150, 0, p); }, ease.out, dead); if (dead()) return;
    tween(2600, p => { st.lr = lerp(diag * 0.24, diag * 1.15, p); }, ease.io, dead);
    await wait(900); if (dead()) return;
    tween(1800, p => { st.subX = lerp(-700, 0, p); st.subGlowA = p * 0.8; }, ease.out, dead);
    await wait(1700); if (dead()) return;
    await tween(650, p => { st.popS = p; }, ease.back, dead); if (dead()) return;
    st.popS = 1; st.ready = true;
  }

  async function launch() {
    if (!st || st.launched || !st.ready) return;
    st.launched = true;
    const my = token, dead = () => my !== token;
    const diag = Math.hypot(innerWidth, innerHeight);
    tween(220, p => { st.popS = 1 - p; }, ease.in, dead);
    tween(260, p => { st.flame = p; }, ease.out, dead);
    await tween(1150, p => { st.subX = lerp(0, 186, p); }, ease.in, dead); if (dead()) return;

    /* IMPACT: the teeth break, stumps stay */
    st.shake = 1.2;
    flash.style.transition = 'none'; flash.style.opacity = '.65';
    requestAnimationFrame(() => { flash.style.transition = 'opacity .6s'; flash.style.opacity = '0'; });
    const rr = IX.rng(99);
    buildStumps();
    upperTeeth.forEach(t => {
      pieces.push({ el: t.el, cx: t.cx.toFixed(1), cy: t.cy.toFixed(1), x: 0, y: 0, r: 0,
        vx: (rr() - 0.3) * 480 + t.nx * 60, vy: (rr() - 0.2) * 360 + 120, g: 260, vr: (rr() - 0.5) * 520, life: 0, max: 1.4 + rr() * 0.6 });
    });
    for (let i = 0; i < 46; i++) {
      const a = rr() * Math.PI * 2, sp = 120 + rr() * 520;
      const c = el('circle', { cx: 450, cy: 560, r: 2 + rr() * 5, fill: rr() > .5 ? '#bff7ff' : '#ffffff' }, fx);
      pieces.push({ el: c, cx: 450, cy: 560, x: 0, y: 0, r: 0, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 80, g: -60, vr: 0, life: 0, max: 0.8 + rr() * 0.8 });
    }
    tween(900, p => { st.jaw = JAW_OPEN * ease.back(p); }, ease.lin, dead);
    const z = zoom();
    tween(1800, p => { st.camS = lerp(1, z, p); st.camFx = lerp(vb[0] + vb[2] / 2, FOCUS[0], p); st.camFy = lerp(vb[1] + vb[3] / 2, FOCUS[1], p); }, ease.io, dead);
    tween(1800, p => { st.lr = lerp(diag * 1.15, diag * 1.5, p); }, ease.io, dead);
    await tween(1300, p => { st.subX = lerp(186, 640, p); st.subA = p > .55 ? 1 - (p - .55) / .45 : 1; st.flame = 1 - Math.max(0, (p - .6) / .4); }, ease.io, dead); if (dead()) return;
    tween(900, p => { st.mg = 0.4 * p; }, ease.out, dead);
    await wait(300); if (dead()) return;
    showMenu();
  }

  popup.addEventListener('click', launch);
  popup.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); launch(); } });
  skip.addEventListener('click', setFinal);
  replay.addEventListener('click', play);
  addEventListener('keydown', e => { if (e.key === 'Escape' && !menuOn && running) setFinal(); });

  IX.intro = {
    play, launch, skip: setFinal,
    pause() { running = false; },
    resume() { if (!running) { running = true; last = performance.now(); requestAnimationFrame(frame); } },
    get menuOn() { return menuOn; }
  };
})();
