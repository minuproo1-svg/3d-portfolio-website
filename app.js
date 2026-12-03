/* View manager + contact form */
(function () {
  const CFG = Object.assign({ email: '', instagram: 'ixeloraa', whatsapp: '' }, window.IXELORA_CONFIG || {});
  const views = [...document.querySelectorAll('.view')];

  /* 'hub' = the fish scene with the menu in its mouth */
  IX.go = function (name) {
    views.forEach(v => v.classList.toggle('active', v.id === name));
    const v = document.getElementById(name); if (v) v.scrollTop = 0;
    IX.restaurant.stop(); IX.fitness.stop();
    if (name === 'restaurant') IX.restaurant.start();
    if (name === 'fitness') IX.fitness.start();
    if (name === 'hub') IX.intro.resume();
    else setTimeout(() => { if (views.some(x => x.classList.contains('active'))) IX.intro.pause(); }, 750);
  };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-go]'); if (b) IX.go(b.dataset.go);
  });

  /* ---------- contact info ---------- */
  const ig = document.getElementById('cInsta');
  ig.textContent = '@' + CFG.instagram; ig.href = 'https://instagram.com/' + CFG.instagram;
  const em = document.getElementById('cEmail');
  if (CFG.email) { em.textContent = CFG.email; em.href = 'mailto:' + CFG.email; }
  else document.getElementById('cEmailRow').hidden = true;
  if (CFG.whatsapp) {
    document.getElementById('cWaRow').hidden = false;
    const wa = document.getElementById('cWa'); wa.textContent = '+' + CFG.whatsapp; wa.href = 'https://wa.me/' + CFG.whatsapp;
  }
  document.getElementById('cForm').addEventListener('submit', e => {
    e.preventDefault();
    const f = new FormData(e.target);
    const body = `Name: ${f.get('name')}\nEmail: ${f.get('email')}\nBusiness: ${f.get('type')}\n\n${f.get('msg')}`;
    if (CFG.email) {
      location.href = `mailto:${CFG.email}?subject=${encodeURIComponent('New project enquiry from ' + f.get('name'))}&body=${encodeURIComponent(body)}`;
      IX.toast('Opening your email app...');
    } else {
      (navigator.clipboard ? navigator.clipboard.writeText(body) : Promise.reject()).catch(() => {}).finally(() => {
        IX.toast('Message copied. Opening Instagram, paste it in a DM.');
        setTimeout(() => window.open('https://ig.me/m/' + CFG.instagram, '_blank', 'noopener'), 900);
      });
    }
  });

  IX.intro.play();
})();
