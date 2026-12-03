/* Fitness sample: spinning weight plate */
(function () {
  const { clamp, mk, fit } = IX;
  const cv = document.getElementById('fCanvas'), ctx = cv.getContext('2d'), stage = document.getElementById('fStage');
  const S = 800, C = 400;
  let sprite = null, small = null, active = false, lastT = 0, rot = 0, vel = 0.5, dragging = false, lastAng = 0, lastMove = 0;
  let mx = 0, my = 0, tmx = 0, tmy = 0;
  const sparks = [];
  const g_ = { cx: 0, cy: 0, D: 0 };

  function makePlate(label) {
    const [c, g] = mk(S);
    const circ = (r, f, s, lw) => { g.beginPath(); g.arc(C, C, r, 0, 6.2832); if (f) { g.fillStyle = f; g.fill(); } if (s) { g.strokeStyle = s; g.lineWidth = lw; g.stroke(); } };
    let gr = g.createRadialGradient(C - 120, C - 140, 30, C, C, 400); gr.addColorStop(0, '#59616b'); gr.addColorStop(.6, '#262a30'); gr.addColorStop(1, '#0f1114');
    circ(392, gr, '#7b848f', 4);
    circ(370, null, 'rgba(255,255,255,.1)', 3);
    circ(300, null, '#c6ff3d', 14);
    circ(280, null, 'rgba(0,0,0,.5)', 6);
    for (let r = 120; r < 270; r += 26) circ(r, null, 'rgba(255,255,255,.05)', 2);
    /* text around the rim */
    const txt = label; g.save(); g.translate(C, C); g.fillStyle = '#e8ecef'; g.font = '700 38px Anton, Impact, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    const step = 6.2832 / txt.length;
    for (let i = 0; i < txt.length; i++) { g.save(); g.rotate(i * step); g.translate(0, -338); g.fillText(txt[i], 0, 0); g.restore(); }
    g.restore();
    /* handle slots */
    for (let i = 0; i < 4; i++) {
      g.save(); g.translate(C, C); g.rotate(i * 1.5708 + 0.785); g.translate(0, -196);
      g.fillStyle = '#07080a'; g.beginPath(); g.roundRect(-38, -20, 76, 40, 20); g.fill();
      g.strokeStyle = 'rgba(255,255,255,.16)'; g.lineWidth = 3; g.stroke(); g.restore();
    }
    /* hub */
    gr = g.createRadialGradient(C - 20, C - 24, 6, C, C, 104); gr.addColorStop(0, '#d5dae0'); gr.addColorStop(1, '#6d747d');
    g.save(); g.translate(C, C); g.fillStyle = gr; g.beginPath(); for (let i = 0; i < 6; i++) { const a = i * 1.0472; g.lineTo(Math.cos(a) * 104, Math.sin(a) * 104); } g.fill();
    g.strokeStyle = '#3d434a'; g.lineWidth = 5; g.stroke(); g.restore();
    g.beginPath(); g.arc(C, C, 46, 0, 6.2832); g.fillStyle = '#050607'; g.fill();
    g.strokeStyle = '#c6ff3d'; g.lineWidth = 5; g.stroke();
    return c;
  }
  function build() {
    if (sprite) return;
    sprite = makePlate('IRONFORM  •  45 LB  •  20 KG  •  STRONGER  •  ');
    small = makePlate('TRAIN  •  EAT  •  REPEAT  •  TRAIN  •  EAT  •  REPEAT  •  ');
  }

  function frame(now) {
    if (!active) return;
    requestAnimationFrame(frame);
    const dt = Math.min(0.05, (now - lastT) / 1000); lastT = now;
    const { w, h, dpr } = fit(cv);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, w, h);
    const wide = w >= 860;
    g_.cx = wide ? w * 0.58 : w / 2; g_.cy = wide ? h * 0.46 : h * 0.29;
    g_.D = wide ? Math.min(w * 0.4, h * 0.7) : Math.min(w * 0.7, h * 0.32);
    mx += (tmx - mx) * Math.min(1, dt * 4); my += (tmy - my) * Math.min(1, dt * 4);
    if (!dragging) vel += (0.5 - vel) * Math.min(1, dt * 0.9);
    rot += vel * dt;

    /* lime glow */
    const gl = ctx.createRadialGradient(g_.cx, g_.cy, g_.D * 0.2, g_.cx, g_.cy, g_.D * 0.85);
    gl.addColorStop(0, 'rgba(198,255,61,.22)'); gl.addColorStop(1, 'rgba(198,255,61,0)');
    ctx.fillStyle = gl; ctx.fillRect(0, 0, w, h);

    /* small plate behind */
    ctx.save(); ctx.translate(g_.cx + g_.D * 0.56 + mx * 26, g_.cy + g_.D * 0.38 + my * 20); ctx.rotate(-rot * 0.7); ctx.globalAlpha = 0.9;
    ctx.shadowColor = 'rgba(0,0,0,.5)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
    const sd = g_.D * 0.42; ctx.drawImage(small, -sd / 2, -sd / 2, sd, sd); ctx.restore();
    /* big plate */
    ctx.save(); ctx.translate(g_.cx + mx * 14, g_.cy + my * 10); ctx.rotate(rot);
    ctx.shadowColor = 'rgba(0,0,0,.6)'; ctx.shadowBlur = 60; ctx.shadowOffsetY = 34;
    ctx.drawImage(sprite, -g_.D / 2, -g_.D / 2, g_.D, g_.D); ctx.restore();

    /* sparks when spinning fast */
    const sp = Math.abs(vel);
    if (sp > 2.2 && Math.random() < Math.min(1, sp / 8)) {
      for (let i = 0; i < 2; i++) {
        const a = Math.random() * 6.283;
        sparks.push({ x: g_.cx + Math.cos(a) * g_.D * 0.5, y: g_.cy + Math.sin(a) * g_.D * 0.5, vx: Math.cos(a + 1.57 * Math.sign(vel)) * (160 + Math.random() * 260), vy: Math.sin(a + 1.57 * Math.sign(vel)) * (160 + Math.random() * 260), life: 0 });
      }
    }
    for (let i = sparks.length - 1; i >= 0; i--) {
      const s = sparks[i]; s.life += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 400 * dt;
      if (s.life > 0.7) { sparks.splice(i, 1); continue; }
      ctx.fillStyle = `rgba(198,255,61,${1 - s.life / 0.7})`; ctx.fillRect(s.x, s.y, 3, 3);
    }
  }

  const angOf = ev => { const r = cv.getBoundingClientRect(); return Math.atan2(ev.clientY - r.top - g_.cy, ev.clientX - r.left - g_.cx); };
  cv.addEventListener('pointerdown', ev => { dragging = true; lastAng = angOf(ev); lastMove = performance.now(); cv.setPointerCapture(ev.pointerId); vel = 0; });
  cv.addEventListener('pointermove', ev => {
    const r = cv.getBoundingClientRect();
    tmx = ((ev.clientX - r.left) / r.width - 0.5) * 2; tmy = ((ev.clientY - r.top) / r.height - 0.5) * 2;
    if (!dragging) return;
    const a = angOf(ev); let d = a - lastAng; if (d > Math.PI) d -= 2 * Math.PI; if (d < -Math.PI) d += 2 * Math.PI;
    const now = performance.now(), dtm = Math.max(8, now - lastMove) / 1000;
    rot += d; vel = clamp(d / dtm, -12, 12) * 0.6 + vel * 0.4; lastAng = a; lastMove = now;
  });
  const up = () => { dragging = false; };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  document.getElementById('fJoin').onclick = () => IX.toast('Sample website: your gym sign-up form would open here.');

  IX.fitness = {
    start() { build(); active = true; lastT = performance.now(); requestAnimationFrame(frame); },
    stop() { active = false; }
  };
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { sprite = null; small = null; if (active) build(); });
})();
