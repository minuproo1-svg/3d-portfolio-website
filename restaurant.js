/* Restaurant sample: a turning table with plates from different cuisines (canvas, no downloads needed) */
(function () {
  const { lerp, clamp, mk, fit } = IX;
  const cv = document.getElementById('rCanvas'), ctx = cv.getContext('2d');
  const stage = document.getElementById('rStage'), info = document.getElementById('rInfo'), listEl = document.getElementById('rList');
  const S = 800, C = 400;

  /* ---------- drawing helpers ---------- */
  function circle(g, x, y, r, fill, stroke, lw) {
    g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2);
    if (fill) { g.fillStyle = fill; g.fill(); }
    if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw || 1; g.stroke(); }
  }
  function rad(g, x, y, r0, r1, c0, c1) {
    const gr = g.createRadialGradient(x, y, r0, x, y, r1); gr.addColorStop(0, c0); gr.addColorStop(1, c1); return gr;
  }
  function leaf(g, x, y, len, rot, c1, c2) {
    g.save(); g.translate(x, y); g.rotate(rot);
    const w = len * 0.42, gr = g.createLinearGradient(-len / 2, 0, len / 2, 0);
    gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr;
    g.beginPath(); g.moveTo(-len / 2, 0); g.quadraticCurveTo(0, -w, len / 2, 0); g.quadraticCurveTo(0, w, -len / 2, 0); g.fill();
    g.strokeStyle = 'rgba(255,255,255,.3)'; g.lineWidth = Math.max(1, len * 0.025);
    g.beginPath(); g.moveTo(-len / 2, 0); g.lineTo(len * 0.45, 0); g.stroke(); g.restore();
  }
  function polar(R, cx, cy, maxR) {
    const a = R() * Math.PI * 2, r = Math.sqrt(R()) * maxR; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  }
  function plateWhite(g, navy) {
    circle(g, C, C, 392, rad(g, C - 60, C - 80, 40, 420, '#ffffff', '#d9dee6'));
    if (navy) circle(g, C, C, 384, null, '#1f3a7a', 7);
    circle(g, C, C, 300, rad(g, C, C, 120, 300, '#eceff4', '#dfe4ec'), 'rgba(0,0,0,.08)', 3);
  }

  /* ---------- dishes ---------- */
  function pizza() {
    const [cv0, g] = mk(S), R = IX.rng(7);
    circle(g, C, C, 392, rad(g, C - 40, C - 60, 60, 420, '#c18a52', '#8b5a2b'));
    [378, 360].forEach(r => circle(g, C, C, r, null, 'rgba(0,0,0,.14)', 3));
    circle(g, C, C, 336, rad(g, C, C, 220, 336, '#e8ae5f', '#c4802f'));
    for (let i = 0; i < 110; i++) { const a = R() * 6.283, r = 295 + R() * 35; circle(g, C + Math.cos(a) * r, C + Math.sin(a) * r, 3 + R() * 7, 'rgba(110,55,10,.3)'); }
    for (let i = 0; i < 70; i++) { const a = R() * 6.283, r = 295 + R() * 35; circle(g, C + Math.cos(a) * r, C + Math.sin(a) * r, 2 + R() * 3, 'rgba(255,255,255,.28)'); }
    circle(g, C, C, 292, rad(g, C, C, 40, 292, '#dc4a2c', '#a62912'));
    for (let i = 0; i < 40; i++) { const [x, y] = polar(R, C, C, 262), r = 24 + R() * 26; circle(g, x, y, r, rad(g, x, y, 2, r, '#fff3c4', '#f1c766')); }
    for (let i = 0; i < 11; i++) {
      const a = (i / 11) * 6.283 + R() * 0.3, r = i < 7 ? 205 : 90, x = C + Math.cos(a) * r, y = C + Math.sin(a) * r;
      circle(g, x, y, 38, rad(g, x - 8, y - 8, 4, 40, '#c44331', '#8e1b10'), '#74150c', 3);
      for (let k = 0; k < 4; k++) circle(g, x + (R() - .5) * 40, y + (R() - .5) * 40, 4, 'rgba(255,170,120,.4)');
    }
    for (let i = 0; i < 8; i++) { const [x, y] = polar(R, C, C, 230); leaf(g, x, y, 74 + R() * 24, R() * 6.283, '#2f8f3a', '#6cc04a'); }
    return cv0;
  }
  function curry() {
    const [cv0, g] = mk(S), R = IX.rng(21);
    circle(g, C, C, 392, rad(g, C - 80, C - 100, 40, 420, '#3b3b3f', '#0d0d0f'));
    circle(g, C, C, 372, null, 'rgba(255,255,255,.22)', 4);
    circle(g, C, C, 346, rad(g, C, C, 250, 346, '#1e1e21', '#2c2c30'));
    circle(g, C, C, 326, rad(g, C - 30, C - 30, 20, 326, '#f6a33a', '#b5521a'));
    g.strokeStyle = 'rgba(255,240,215,.75)'; g.lineWidth = 16; g.lineCap = 'round'; g.beginPath();
    for (let a = 0; a < 15; a += 0.08) { const r = 8 + a * 11; const x = C + Math.cos(a) * r, y = C + Math.sin(a) * r; a ? g.lineTo(x, y) : g.moveTo(x, y); }
    g.stroke();
    for (let i = 0; i < 10; i++) {
      const [x, y] = polar(R, C, C, 235), s = 54 + R() * 14;
      g.save(); g.translate(x, y); g.rotate(R() * 3);
      g.fillStyle = '#f7e0b0'; g.strokeStyle = '#d7b676'; g.lineWidth = 3;
      g.beginPath(); g.roundRect(-s / 2, -s / 2, s, s, 10); g.fill(); g.stroke();
      g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(-s / 2 + 6, -s / 2 + 6, s * 0.5, 7); g.restore();
    }
    for (let i = 0; i < 12; i++) { const [x, y] = polar(R, C, C, 270); leaf(g, x, y, 44 + R() * 16, R() * 6.283, '#1d7a2e', '#4cb34a'); }
    for (let i = 0; i < 6; i++) { const [x, y] = polar(R, C, C, 250); circle(g, x, y, 11, '#d92a1c'); circle(g, x, y, 5, '#ff8a70'); }
    return cv0;
  }
  function sushi() {
    const [cv0, g] = mk(S), R = IX.rng(33);
    circle(g, C, C, 392, rad(g, C - 90, C - 110, 30, 430, '#34363c', '#0e0f12'));
    circle(g, C, C, 372, null, 'rgba(255,255,255,.14)', 3);
    const fills = ['#ff7a59', '#86c94f', '#ec4a40', '#ffcf5c'];
    const roll = (x, y, r, f) => {
      circle(g, x, y, r, rad(g, x - 10, y - 10, 4, r, '#ffffff', '#ece8d8'));
      circle(g, x, y, r * 0.8, null, '#18241b', r * 0.22);
      circle(g, x, y, r * 0.5, rad(g, x - 4, y - 4, 2, r * 0.5, '#ffffffaa', f));
      for (let i = 0; i < 16; i++) { const a = R() * 6.283, q = r * (0.9 + R() * 0.1); circle(g, x + Math.cos(a) * q * 0.95, y + Math.sin(a) * q * 0.95, 1.8, 'rgba(120,110,80,.5)'); }
      for (let i = 0; i < 6; i++) { const a = R() * 6.283, q = r * R() * 0.4; circle(g, x + Math.cos(a) * q, y + Math.sin(a) * q, 2, 'rgba(255,255,255,.7)'); }
    };
    for (let i = 0; i < 8; i++) { const a = (i / 8) * 6.283; roll(C + Math.cos(a) * 250, C + Math.sin(a) * 250, 62, fills[i % 4]); }
    for (let i = 0; i < 5; i++) { const a = (i / 5) * 6.283 + 0.3; roll(C + Math.cos(a) * 118, C + Math.sin(a) * 118, 44, fills[(i + 1) % 4]); }
    circle(g, C, C, 36, rad(g, C - 6, C - 6, 3, 36, '#b8e86a', '#5c9a2a'));
    for (let i = 0; i < 7; i++) { const a = i * 0.9; leaf(g, C + Math.cos(a) * 18, C + Math.sin(a) * 18, 44, a, '#f2a0b6', '#fcc9d6'); }
    return cv0;
  }
  function salad() {
    const [cv0, g] = mk(S), R = IX.rng(45);
    plateWhite(g, true);
    circle(g, C, C, 300, rad(g, C, C, 100, 300, '#69b83f', '#3f8a2a'));
    for (let i = 0; i < 60; i++) {
      const [x, y] = polar(R, C, C, 285), cols = [['#2f8a34', '#74c050'], ['#4aa63a', '#9bd25a'], ['#1f7a30', '#58b048']][i % 3];
      leaf(g, x, y, 84 + R() * 50, R() * 6.283, cols[0], cols[1]);
    }
    for (let i = 0; i < 7; i++) {
      const [x, y] = polar(R, C, C, 240);
      circle(g, x, y, 34, rad(g, x, y, 4, 34, '#ff7a6a', '#d8281c')); circle(g, x, y, 22, 'rgba(255,200,170,.55)');
      for (let k = 0; k < 5; k++) circle(g, x + (R() - .5) * 26, y + (R() - .5) * 26, 3, '#ffe6a0');
    }
    for (let i = 0; i < 6; i++) { const [x, y] = polar(R, C, C, 245); circle(g, x, y, 30, '#d5eba5', '#8bbf4f', 5); circle(g, x, y, 16, null, 'rgba(120,170,70,.6)', 3); }
    for (let i = 0; i < 7; i++) { const [x, y] = polar(R, C, C, 250); circle(g, x, y, 15, '#2a2316'); circle(g, x, y, 6, '#8a7f5a'); }
    for (let i = 0; i < 9; i++) { const [x, y] = polar(R, C, C, 250); g.save(); g.translate(x, y); g.rotate(R() * 3); g.fillStyle = '#fffdf5'; g.fillRect(-14, -14, 28, 28); g.restore(); }
    return cv0;
  }
  function dessert() {
    const [cv0, g] = mk(S), R = IX.rng(58);
    plateWhite(g, false);
    circle(g, C, C, 372, null, '#d8b567', 3);
    for (let i = 0; i < 9; i++) { const [x, y] = polar(R, C, C, 255), r = 26 + R() * 40; circle(g, x, y, r, rad(g, x, y, 2, r, '#4a2411', '#2a1209')); }
    circle(g, C, C, 175, rad(g, C - 40, C - 50, 10, 185, '#7b4423', '#2a1208'));
    circle(g, C, C, 175, null, 'rgba(0,0,0,.35)', 5);
    circle(g, C, C, 74, rad(g, C - 12, C - 14, 4, 80, '#6a3418', '#1e0b04'));
    circle(g, C - 24, C - 28, 14, 'rgba(255,255,255,.4)');
    for (let i = 0; i < 90; i++) { const [x, y] = polar(R, C, C, 175); circle(g, x, y, 1.5 + R() * 2.5, 'rgba(255,255,255,.55)'); }
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * 6.283 + 0.4, x = C + Math.cos(a) * 272, y = C + Math.sin(a) * 272;
      g.save(); g.translate(x, y); g.rotate(a + 1.57);
      g.fillStyle = rad(g, 0, 0, 3, 50, '#ff5c4d', '#c3162a'); g.beginPath(); g.moveTo(0, 46); g.bezierCurveTo(-46, 12, -40, -34, 0, -28); g.bezierCurveTo(40, -34, 46, 12, 0, 46); g.fill();
      for (let k = 0; k < 12; k++) circle(g, (R() - .5) * 50, (R() - .5) * 52, 2, '#ffe9a8');
      leaf(g, 0, -34, 36, -1.57, '#2a8a3a', '#6cc060'); g.restore();
    }
    for (let i = 0; i < 4; i++) { const a = i * 1.57 + 0.9, x = C + Math.cos(a) * 205, y = C + Math.sin(a) * 205; leaf(g, x, y, 54, a, '#1e7a3a', '#58b868'); }
    return cv0;
  }


  /* ---------- menu data ---------- */
  const DISHES = [
    { make: pizza, cuisine: 'Italian', name: 'Margherita Fire', price: '$14', acc: [255, 106, 61], desc: 'Stone-baked crust, slow-cooked tomato sauce, fresh mozzarella and basil picked this morning.' },
    { make: curry, cuisine: 'Indian', name: 'Butter Paneer Bowl', price: '$13', acc: [255, 157, 46], desc: 'Soft paneer simmered in a rich tomato and cream sauce, finished with fresh coriander.' },
    { make: sushi, cuisine: 'Japanese', name: "Chef's Roll Platter", price: '$22', acc: [62, 212, 208], desc: 'Thirteen hand-rolled pieces with salmon, tuna and avocado, served with wasabi and ginger.' },
    { make: salad, cuisine: 'Mediterranean', name: 'Green Goddess Salad', price: '$12', acc: [159, 217, 74], desc: 'Crisp greens, cherry tomatoes, cucumber, olives and feta with our herb dressing.' },
    { make: dessert, cuisine: 'French', name: 'Molten Chocolate Cake', price: '$9', acc: [255, 92, 138], desc: 'Warm dark chocolate cake with a flowing centre, fresh strawberries and powdered sugar.' }
  ];
  const N = DISHES.length, sprites = [];
  let built = false;
  function build() {
    if (built) return; built = true;
    DISHES.forEach((d, i) => {
      sprites[i] = d.make();
      const li = document.createElement('li');
      li.innerHTML = `<b>${d.name}</b><i></i><span>${d.price}</span>`;
      li.onclick = () => goTo(i);
      listEl.appendChild(li);
    });
  }

  /* ---------- state ---------- */
  let active = false, lastT = 0, pos = 0, target = 0, spin = 0, lastIdx = -1;
  let dragging = false, x0 = 0, pos0 = 0, moved = 0, vel = 0, lastX = 0, lastTm = 0, mx = 0, tmx = 0;
  let glow = [255, 106, 61];
  const L = { w: 0, h: 0, cx: 0, cy: 0, D: 0, Rx: 0, Ry: 0, wide: true };
  const mod = (a, n) => ((a % n) + n) % n;
  const TILT = 0.5;

  function setInfo(i) {
    const d = DISHES[i];
    info.classList.add('out');
    setTimeout(() => {
      document.getElementById('rCuisine').textContent = d.cuisine;
      document.getElementById('rName').textContent = d.name;
      document.getElementById('rDesc').textContent = d.desc;
      document.getElementById('rPrice').textContent = d.price;
      info.classList.remove('out');
    }, 260);
    [...listEl.children].forEach((e, k) => e.classList.toggle('on', k === i));
  }
  function goTo(i) {
    let d = mod(i - Math.round(pos), N); if (d > N / 2) d -= N;
    target = Math.round(pos) + d;
  }
  const step = k => { target = Math.round(target) + k; };

  /* ---------- drawing ---------- */
  function drawTable(ctx, t) {
    const tx = L.cx, ty = L.cy + L.Ry * 0.12, rx = L.Rx + L.D * 0.62, ry = L.Ry + L.D * 0.36;
    /* soft spotlight from above */
    const sp = ctx.createLinearGradient(L.cx, 0, L.cx, ty);
    sp.addColorStop(0, `rgba(${glow},0)`); sp.addColorStop(1, `rgba(${glow},.10)`);
    ctx.fillStyle = sp; ctx.beginPath(); ctx.moveTo(L.cx - L.D * 0.12, 0); ctx.lineTo(L.cx + L.D * 0.12, 0); ctx.lineTo(tx + rx * 0.85, ty); ctx.lineTo(tx - rx * 0.85, ty); ctx.closePath(); ctx.fill();
    /* table side */
    ctx.fillStyle = '#120a06'; ctx.beginPath(); ctx.ellipse(tx, ty + 26, rx, ry, 0, 0, 6.2832); ctx.fill();
    /* top */
    let g = ctx.createRadialGradient(tx - rx * 0.25, ty - ry * 0.4, ry * 0.1, tx, ty, rx);
    g.addColorStop(0, '#4a2c1b'); g.addColorStop(0.55, '#2a170e'); g.addColorStop(1, '#120a06');
    ctx.fillStyle = g; ctx.beginPath(); ctx.ellipse(tx, ty, rx, ry, 0, 0, 6.2832); ctx.fill();
    /* coloured glow pooling on the wood */
    g = ctx.createRadialGradient(L.cx, L.cy + L.Ry, 0, L.cx, L.cy + L.Ry, rx * 0.75);
    g.addColorStop(0, `rgba(${glow},.30)`); g.addColorStop(1, `rgba(${glow},0)`);
    ctx.save(); ctx.beginPath(); ctx.ellipse(tx, ty, rx, ry, 0, 0, 6.2832); ctx.clip(); ctx.fillStyle = g; ctx.fillRect(0, 0, L.w, L.h);
    /* wood grain */
    ctx.strokeStyle = 'rgba(255,200,150,.045)'; ctx.lineWidth = 2;
    for (let i = -8; i < 9; i++) { ctx.beginPath(); ctx.ellipse(tx, ty, rx * (0.2 + (i + 8) * 0.055), ry * (0.2 + (i + 8) * 0.055), 0, 0, 6.2832); ctx.stroke(); }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,220,170,.22)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.ellipse(tx, ty, rx, ry, 0, Math.PI * 1.05, Math.PI * 1.95); ctx.stroke();
    /* gold inlay ring */
    ctx.strokeStyle = 'rgba(242,196,109,.35)'; ctx.lineWidth = 3; ctx.beginPath(); ctx.ellipse(tx, ty, rx * 0.93, ry * 0.9, 0, 0, 6.2832); ctx.stroke();
  }

  function plates(ctx, t) {
    const order = [];
    for (let i = 0; i < N; i++) {
      const th = (i - pos) * (Math.PI * 2 / N);
      order.push({ i, th, k: (Math.cos(th) + 1) / 2 });
    }
    order.sort((a, b) => a.k - b.k);
    const front = mod(Math.round(pos), N);
    order.forEach(o => {
      const sc = lerp(0.5, 1, Math.pow(o.k, 0.85)), w = L.D * sc, hh = w * TILT;
      const x = L.cx + Math.sin(o.th) * L.Rx, y0 = L.cy + Math.cos(o.th) * L.Ry;
      const isF = o.i === front, bob = isF ? Math.sin(t * 1.6) * 3 : 0, y = y0 + bob;
      o.x = x; o.y = y; o.w = w;
      /* shadow + plate edge */
      ctx.save();
      ctx.fillStyle = 'rgba(0,0,0,.45)'; ctx.filter = 'blur(' + Math.round(w * 0.04) + 'px)'; ctx.beginPath(); ctx.ellipse(x, y + hh * 0.2 + 8, w * 0.52, hh * 0.52, 0, 0, 6.2832); ctx.fill(); ctx.filter = 'none';
      ctx.fillStyle = '#0d0a09'; ctx.beginPath(); ctx.ellipse(x, y + w * 0.035, w * 0.5, hh * 0.5, 0, 0, 6.2832); ctx.fill();
      /* the dish, squashed to look like it lies on the table, and slowly turning */
      ctx.translate(x, y); ctx.scale(1, TILT); ctx.rotate(spin * (isF ? 1 : 0.5) + o.i * 1.7);
      ctx.drawImage(sprites[o.i], -w / 2, -w / 2, w, w);
      ctx.restore();
      /* dim the plates at the back */
      const dim = (1 - o.k) * 0.55;
      if (dim > 0.02) { ctx.fillStyle = `rgba(10,6,4,${dim.toFixed(3)})`; ctx.beginPath(); ctx.ellipse(x, y, w * 0.5, hh * 0.5, 0, 0, 6.2832); ctx.fill(); }
      /* glossy highlight */
      ctx.save(); ctx.globalAlpha = 0.16 * o.k; ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.ellipse(x - w * 0.16, y - hh * 0.2, w * 0.17, hh * 0.07, -0.35, 0, 6.2832); ctx.fill(); ctx.restore();
    });
    /* steam over the front plate */
    const f = order[order.length - 1];
    for (let j = 0; j < 7; j++) {
      const p = (t * 0.22 + j / 7) % 1, sx = f.x + Math.sin(t * 0.9 + j * 1.7) * f.w * 0.07 + (j - 3) * f.w * 0.04, sy = f.y - p * f.w * 0.62;
      const r = f.w * (0.05 + 0.08 * p), a = Math.sin(Math.PI * p) * 0.2;
      const g = ctx.createRadialGradient(sx, sy, 0, sx, sy, r); g.addColorStop(0, `rgba(255,255,255,${a})`); g.addColorStop(1, 'rgba(255,255,255,0)');
      ctx.fillStyle = g; ctx.beginPath(); ctx.arc(sx, sy, r, 0, 6.2832); ctx.fill();
    }
    return order;
  }

  let lastOrder = [];
  function frame(now) {
    if (!active) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const { w, h, dpr } = fit(cv);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const wide = w >= 860;
    L.w = w; L.h = h; L.wide = wide;
    L.D = wide ? Math.min(w * 0.3, h * 0.6) : Math.min(w * 0.7, h * 0.34);
    L.cx = wide ? w * 0.46 : w * 0.5; L.cy = wide ? h * 0.46 : h * 0.3;
    L.Rx = L.D * 0.95; L.Ry = L.D * 0.3;

    if (!dragging) pos += (target - pos) * Math.min(1, dt * 5.5);
    spin += dt * 0.35;
    const idx = mod(Math.round(pos), N);
    if (idx !== lastIdx) { lastIdx = idx; setInfo(idx); }
    const ac = DISHES[idx].acc;
    glow = glow.map((v, k) => v + (ac[k] - v) * Math.min(1, dt * 4));
    const gl = glow.map(Math.round);

    /* background glow in the dish colour */
    const bg = ctx.createRadialGradient(L.cx, L.cy + L.Ry, 0, L.cx, L.cy + L.Ry, Math.max(w, h) * 0.75);
    bg.addColorStop(0, `rgba(${gl},.30)`); bg.addColorStop(0.5, `rgba(${gl},.07)`); bg.addColorStop(1, `rgba(${gl},0)`);
    ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);

    const gsave = glow; glow = gl;
    drawTable(ctx, now / 1000);
    lastOrder = plates(ctx, now / 1000);
    glow = gsave;
  }

  /* ---------- input ---------- */
  const px = ev => { const r = cv.getBoundingClientRect(); return [ev.clientX - r.left, ev.clientY - r.top]; };
  cv.addEventListener('pointerdown', ev => { dragging = true; x0 = ev.clientX; pos0 = pos; moved = 0; vel = 0; lastX = ev.clientX; lastTm = performance.now(); cv.setPointerCapture(ev.pointerId); });
  cv.addEventListener('pointermove', ev => {
    if (!dragging) return;
    const dx = ev.clientX - x0; moved = Math.max(moved, Math.abs(dx));
    pos = pos0 - dx / (L.w * 0.2);
    const now = performance.now(), dtm = Math.max(8, now - lastTm) / 1000;
    vel = vel * 0.6 + (-(ev.clientX - lastX) / (L.w * 0.2) / dtm) * 0.4; lastX = ev.clientX; lastTm = now;
  });
  const up = ev => {
    if (!dragging) return; dragging = false;
    if (moved < 6 && ev && ev.type === 'pointerup') {            /* a tap: pick the plate under the finger */
      const [x, y] = px(ev); let best = null;
      lastOrder.forEach(o => { const dx = (x - o.x) / (o.w * 0.5), dy = (y - o.y) / (o.w * TILT * 0.5); if (dx * dx + dy * dy <= 1 && (!best || o.k > best.k)) best = o; });
      if (best) { goTo(best.i); return; }
    }
    target = Math.round(clamp(pos + vel * 0.18, pos - 2, pos + 2));
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  let wheelLock = 0;
  stage.addEventListener('wheel', ev => {
    if (Math.abs(ev.deltaY) < 8 && Math.abs(ev.deltaX) < 8) return; ev.preventDefault();
    const now = performance.now(); if (now < wheelLock) return; wheelLock = now + 500;
    step((ev.deltaY || ev.deltaX) > 0 ? 1 : -1);
  }, { passive: false });
  document.getElementById('rNext').onclick = () => step(1);
  document.getElementById('rPrev').onclick = () => step(-1);
  document.getElementById('rOrder').onclick = () => IX.toast('Sample website: a table booking form would open here for your restaurant.');
  addEventListener('keydown', ev => {
    if (!active) return;
    if (ev.key === 'ArrowRight' || ev.key === 'ArrowDown') step(1);
    if (ev.key === 'ArrowLeft' || ev.key === 'ArrowUp') step(-1);
  });

  IX.restaurant = {
    start() { build(); lastIdx = -1; active = true; lastT = performance.now(); requestAnimationFrame(frame); },
    stop() { active = false; }
  };
})();
