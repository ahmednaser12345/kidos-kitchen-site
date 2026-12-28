(function () {
  'use strict';
  const CFG = window.KIDOS_CONFIG, MENU = window.KIDOS_MENU, TABLE = window.KIDOS_TABLE;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const money = n => '$' + n.toLocaleString('en-CA');
  const slug = s => s.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const root = document.documentElement;
  const hasGsap = () => typeof window.gsap !== 'undefined' && typeof window.ScrollTrigger !== 'undefined';
  const motion = () => !root.classList.contains('no-motion') && hasGsap();

  /* ---------------- data ---------------- */
  const items = [], byKey = {}, byName = {};
  MENU.forEach(sec => {
    const add = ([name, price, note]) => {
      const it = { key: sec.id + '-' + slug(name), name, price, note: note || '', sec: sec.id };
      items.push(it); byKey[it.key] = it; byName[name] = it; return it;
    };
    if (sec.groups) sec.groups.forEach(([, list]) => list.forEach(add)); else sec.items.forEach(add);
  });

  /* cart lives in this browser tab only, so a refresh keeps it */
  const STORE = 'kidos-order';
  let qty = {};
  try { qty = JSON.parse(sessionStorage.getItem(STORE) || '{}') || {}; } catch (e) { qty = {}; }
  Object.keys(qty).forEach(k => { if (!byKey[k] || !(qty[k] > 0)) delete qty[k]; });
  const save = () => { try { sessionStorage.setItem(STORE, JSON.stringify(qty)); } catch (e) {} };
  const chosen = () => items.filter(i => qty[i.key] > 0);
  const totals = () => chosen().reduce((a, i) => ({ n: a.n + qty[i.key], t: a.t + qty[i.key] * i.price }), { n: 0, t: 0 });

  /* ---------------- contact bits ---------------- */
  const wa = 'https://wa.me/' + CFG.whatsappNumber;
  $('#hero-wa').href = wa;
  const ph = $('#ft-phone'); ph.textContent = CFG.phoneDisplay; ph.href = wa;
  const ig = $('#ft-ig'); ig.textContent = '@' + CFG.instagram; ig.href = 'https://instagram.com/' + CFG.instagram.toLowerCase();
  $('#ft-fb').textContent = CFG.facebookName;
  $('#ft-city').textContent = CFG.city + ', Ontario';
  $('#after-phone').textContent = CFG.phoneDisplay;

  /* ---------------- marquee ---------------- */
  const words = ['Khoshari', 'Mahashy', 'Moussaka', 'Kaneloni', 'Roast Beef', 'Bechamel', 'Mombar', 'Goulash', 'Escalope Panne', 'Grape Leaves'];
  const mq = $('#marquee');
  const one = words.map(w => `<span>${esc(w)}<i>&middot;</i></span>`).join('');
  mq.innerHTML = one + one;

  /* ---------------- info / reminders ---------------- */
  const infoRow = (label, value) => value
    ? `<div class="info-row"><strong>${esc(label)}</strong><span>${esc(value)}</span></div>`
    : (CFG.showReminders ? `<div class="info-row ph"><strong>To fill in:</strong><span>${esc(label.toLowerCase())}</span></div>` : '');
  $('#info').innerHTML = infoRow('Tray sizes', CFG.traySizes) + infoRow('Order by', CFG.orderDeadline) +
    infoRow('Pickup / delivery', CFG.fulfilment.map(o => o.label + (o.detail ? ' (' + o.detail + ')' : '')).join(' · '));

  /* ---------------- menu ---------------- */
  const ctrlHTML = key => `<div class="ctrl" data-ctrl="${key}"></div>`;
  const rowHTML = it => `<div class="item" data-key="${it.key}"><div class="nm"><div class="n">${esc(it.name)}</div>${it.note ? `<div class="d">${esc(it.note)}</div>` : ''}<div class="p">${money(it.price)}</div></div>${ctrlHTML(it.key)}</div>`;
  const cats = $('#cats'), tabs = $('#tabs');
  MENU.forEach(sec => {
    let body = '';
    if (sec.groups) sec.groups.forEach(([g, list]) => { body += `<h4 class="grp">${esc(g)}</h4>` + list.map(r => rowHTML(byName[r[0]])).join(''); });
    else body = sec.items.map(r => rowHTML(byName[r[0]])).join('');
    cats.insertAdjacentHTML('beforeend', `<section class="cat" id="${sec.id}" aria-labelledby="h-${sec.id}">
      <div class="cat-side"><div class="sticky"><div class="t"><div class="cat-no">${sec.no} &mdash; Ramadan menu</div><h3 id="h-${sec.id}">${esc(sec.title)}</h3><div class="lead">${esc(sec.lead)}</div></div>
      <div class="cat-photo"><img src="assets/img/${sec.photo}.webp" alt="" loading="lazy" width="1000" height="1250"></div></div></div>
      <div class="items">${body}</div></section>`);
    tabs.insertAdjacentHTML('beforeend', `<a class="tab" href="#${sec.id}" data-tab="${sec.id}">${esc(sec.title)}</a>`);
  });

  function drawCtrl(el, key) {
    const n = qty[key] || 0, name = byKey[key].name;
    el.innerHTML = n === 0
      ? `<button class="add" type="button" data-act="plus" aria-label="Add ${esc(name)}">Add</button>`
      : `<div class="qty"><button type="button" data-act="minus" aria-label="One less ${esc(name)}">&minus;</button><output>${n}</output><button type="button" data-act="plus" aria-label="One more ${esc(name)}">+</button></div>`;
    const row = el.closest('.item'); if (row) row.classList.toggle('has', n > 0);
  }
  const drawAll = () => $$('[data-ctrl]').forEach(el => drawCtrl(el, el.dataset.ctrl));

  function change(key, d, fromEl) {
    const before = qty[key] || 0;
    const n = Math.max(0, Math.min(99, before + d));
    if (n === 0) delete qty[key]; else qty[key] = n;
    save(); drawAll(); update();
    if (d > 0 && fromEl) fly(fromEl);
  }
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const holder = b.closest('[data-ctrl]'); if (!holder) return;
    change(holder.dataset.ctrl, b.dataset.act === 'plus' ? 1 : -1, b);
  });

  /* ---------------- totals, bar, drawer lines ---------------- */
  function update() {
    const list = chosen(), { n, t } = totals();
    $('#cart-count').textContent = n;
    $('#bar-count').textContent = n + (n === 1 ? ' tray' : ' trays');
    $('#bar-total').textContent = money(t);
    $('#bar').classList.toggle('on', n > 0 && !document.body.classList.contains('cart-open'));
    $('#cart-lines').innerHTML = list.length
      ? '<h3>Trays</h3>' + list.map(i => `<div class="cl"><div class="nm"><div class="n">${esc(i.name)}</div><div class="v">${qty[i.key]} &times; ${money(i.price)} = ${money(qty[i.key] * i.price)}</div></div>${ctrlHTML(i.key)}</div>`).join('') +
        `<div class="total"><span>Total (${esc(CFG.currency)})</span><b>${money(t)}</b></div>`
      : `<p class="cart-empty">No trays yet. Close this and tap <b style="color:var(--gold2)">Add</b> on any dish.</p>`;
    $$('#cart-lines [data-ctrl]').forEach(el => drawCtrl(el, el.dataset.ctrl));
    if (n > 0) $('#form-err').classList.remove('on');
  }

  /* ---------------- drawer ---------------- */
  let lastFocus = null;
  function openCart() {
    lastFocus = document.activeElement;
    document.body.classList.add('cart-open'); update();
    setTimeout(() => $('#drawer .x').focus(), 50);
  }
  function closeCart() {
    document.body.classList.remove('cart-open'); update();
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  $$('[data-open-cart]').forEach(b => b.addEventListener('click', openCart));
  $$('[data-close-cart]').forEach(b => b.addEventListener('click', closeCart));
  document.addEventListener('keydown', e => {
    if (!document.body.classList.contains('cart-open')) return;
    if (e.key === 'Escape') closeCart();
    if (e.key === 'Tab') {
      const f = $$('#drawer button, #drawer input, #drawer textarea, #drawer a[href]').filter(x => x.offsetParent !== null);
      if (!f.length) return;
      if (e.shiftKey && document.activeElement === f[0]) { e.preventDefault(); f[f.length - 1].focus(); }
      else if (!e.shiftKey && document.activeElement === f[f.length - 1]) { e.preventDefault(); f[0].focus(); }
    }
  });

  /* ---------------- checkout fields ---------------- */
  const fulfil = $('#fulfil');
  if (CFG.fulfilment.length) {
    fulfil.innerHTML = `<div class="f" id="f-ful"><span>Pickup or delivery</span><div class="opts">` +
      CFG.fulfilment.map(o => `<label class="opt"><input type="radio" name="ful" value="${esc(o.id)}" ${CFG.fulfilment.length === 1 ? 'checked' : ''}><div><b>${esc(o.label)}</b>${o.detail ? `<small>${esc(o.detail)}</small>` : ''}</div></label>`).join('') +
      `</div><div class="e">Please choose pickup or delivery.</div></div>
      <label class="f" id="f-addr" style="display:none"><span>Delivery address</span><textarea id="addr" autocomplete="street-address" placeholder="Street, unit, city, postal code" style="min-height:70px"></textarea><div class="e">Please add the delivery address.</div></label>`;
    fulfil.addEventListener('change', () => { const o = chosenFul(); $('#f-addr').style.display = o && o.needsAddress ? '' : 'none'; });
  } else if (CFG.showReminders) {
    fulfil.innerHTML = `<div class="info-row ph" style="margin-bottom:14px"><strong>To fill in:</strong><span>pickup / delivery choice goes here</span></div>`;
  }
  function chosenFul() { const r = $('input[name="ful"]:checked'); return r ? CFG.fulfilment.find(o => o.id === r.value) : null; }

  const pad = n => String(n).padStart(2, '0');
  const d0 = new Date(), today = `${d0.getFullYear()}-${pad(d0.getMonth() + 1)}-${pad(d0.getDate())}`;
  const dateEl = $('#date');
  dateEl.min = CFG.firstDate && CFG.firstDate > today ? CFG.firstDate : today;
  if (CFG.lastDate) dateEl.max = CFG.lastDate;
  const niceDate = v => { const [y, m, d] = v.split('-').map(Number); return new Date(y, m - 1, d).toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' }); };
  const niceTime = v => { let [h, m] = v.split(':').map(Number); const ap = h >= 12 ? 'PM' : 'AM'; h = h % 12 || 12; return `${h}:${pad(m)} ${ap}`; };

  function buildMessage() {
    const { t } = totals(), f = chosenFul(), v = id => $('#' + id) ? $('#' + id).value.trim() : '';
    const L = ["Hi Kido's Kitchen! I'd like to place a Ramadan order.", ''];
    L.push('Name: ' + v('name'), 'Phone: ' + v('phone'));
    L.push('Date: ' + niceDate(v('date')) + (v('time') ? ' at ' + niceTime(v('time')) : ''));
    if (f) L.push(f.label + (f.needsAddress && v('addr') ? ': ' + v('addr').replace(/\s*\n\s*/g, ', ') : ''));
    L.push('', 'ORDER');
    chosen().forEach(i => L.push(`${qty[i.key]} x ${i.name} - ${money(qty[i.key] * i.price)}`));
    L.push('', `TOTAL: ${money(t)} ${CFG.currency}`);
    if (v('notes')) L.push('', 'Notes: ' + v('notes'));
    return L.join('\n');
  }
  const waLink = () => wa + '?text=' + encodeURIComponent(buildMessage());
  window.__kidos = { buildMessage, waLink, qty: () => qty };

  function validate() {
    let ok = true, first = null;
    const mark = (id, bad) => { const el = $('#' + id); if (!el) return; el.classList.toggle('bad', bad); if (bad) { ok = false; first = first || el; } };
    mark('f-name', !$('#name').value.trim());
    mark('f-phone', $('#phone').value.replace(/\D/g, '').length < 10);
    mark('f-date', !$('#date').value);
    if (CFG.fulfilment.length) { const f = chosenFul(); mark('f-ful', !f); mark('f-addr', !!(f && f.needsAddress) && !$('#addr').value.trim()); }
    const err = $('#form-err');
    if (!chosen().length) { err.textContent = 'Add at least one tray to your order first.'; err.classList.add('on'); ok = false; }
    else if (!ok) { err.textContent = 'A few details are missing above.'; err.classList.add('on'); }
    else err.classList.remove('on');
    if (first) first.scrollIntoView({ behavior: 'smooth', block: 'center' });
    return ok;
  }
  $$('.f input, .f textarea').forEach(el => el.addEventListener('input', () => el.closest('.f').classList.remove('bad')));
  $('#send').addEventListener('click', () => { if (!validate()) return; $('#after').classList.add('on'); window.location.href = waLink(); });

  const toast = msg => { const t = $('#toast'); t.textContent = msg; t.classList.add('on'); setTimeout(() => t.classList.remove('on'), 2200); };
  $('#copy').addEventListener('click', async () => {
    const text = buildMessage();
    try { await navigator.clipboard.writeText(text); }
    catch (e) { const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); }
    toast('Order copied');
  });

  /* ---------------- rotating table ---------------- */
  const N = TABLE.length, STEP = 360 / N;
  const ring = $('#ring'), card = $('#dish-card'), prog = $('#table-progress');
  ring.innerHTML = TABLE.map(([img, name]) => `<div class="plate"><div class="pi"><img src="assets/plates/${img}.webp" alt="" width="520" height="520" loading="lazy"></div></div>`).join('');
  prog.innerHTML = TABLE.map(() => '<i></i>').join('');
  card.innerHTML = TABLE.map(([, name, line], i) => {
    const it = byName[name];
    return `<div class="dish" data-i="${i}" ${i ? 'style="opacity:0;visibility:hidden"' : ''}>
      <div class="count"><b>${pad(i + 1)}</b> / ${pad(N)}</div><h3>${esc(name)}</h3><p>${esc(line)}</p>
      <div class="row"><span class="price">${money(it.price)}</span><button class="add-one" type="button" data-one="${it.key}">Add to order</button></div></div>`;
  }).join('');
  $('#static-plates').innerHTML = TABLE.map(([img, name]) => `<figure><img src="assets/plates/${img}.webp" alt="${esc(name)}" loading="lazy"><figcaption>${esc(name)} &middot; ${money(byName[name].price)}</figcaption></figure>`).join('');
  card.addEventListener('click', e => { const b = e.target.closest('[data-one]'); if (b) { change(b.dataset.one, 1, b); toast(byKey[b.dataset.one].name + ' added'); } });

  const plates = $$('.plate', ring), dishes = $$('.dish', card), bars = $$('i', prog);
  function layoutPlates() {
    const W = $('#table-visual').offsetWidth, R = W * 0.355;
    plates.forEach((p, i) => {
      const a = (i * STEP) * Math.PI / 180;
      p.style.transform = `translate(${(R * Math.sin(a)).toFixed(1)}px, ${(-R * Math.cos(a)).toFixed(1)}px)`;
    });
  }
  layoutPlates();
  let active = 0;
  function setActive(i, animate) {
    if (i === active && animate) return;
    const prev = active; active = i;
    bars.forEach((b, k) => b.classList.toggle('on', k === i));
    if (motion() && animate) {
      gsap.to(dishes[prev], { autoAlpha: 0, y: -24, duration: .3, ease: 'power2.in', overwrite: true });
      gsap.fromTo(dishes[i], { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: .5, ease: 'power3.out', delay: .12, overwrite: true });
      plates.forEach((p, k) => gsap.to(p.firstElementChild, { scale: k === i ? 1.16 : .92, duration: .45, ease: 'power2.out', overwrite: 'auto' }));
    } else {
      dishes.forEach((d, k) => { d.style.opacity = k === i ? 1 : 0; d.style.visibility = k === i ? 'visible' : 'hidden'; });
    }
  }
  bars.forEach((b, k) => b.classList.toggle('on', k === 0));

  /* ---------------- fly-to-cart ---------------- */
  function fly(fromEl) {
    if (!motion()) return;
    const target = window.innerWidth > 900 || !$('#bar').classList.contains('on') ? $('.cart-btn') : $('#bar .go');
    const a = fromEl.getBoundingClientRect(), b = target.getBoundingClientRect();
    const dot = document.createElement('div'); dot.className = 'fly'; document.body.appendChild(dot);
    const x0 = a.left + a.width / 2 - 7, y0 = a.top + a.height / 2 - 7, x1 = b.left + b.width / 2 - 7, y1 = b.top + b.height / 2 - 7;
    gsap.set(dot, { x: x0, y: y0, left: 0, top: 0 });
    const tl = gsap.timeline({ onComplete: () => { dot.remove(); gsap.fromTo(target, { scale: 1 }, { scale: 1.12, duration: .14, yoyo: true, repeat: 1, ease: 'power1.out' }); } });
    tl.to(dot, { x: x1, duration: .6, ease: 'power1.inOut' }, 0)
      .to(dot, { y: Math.min(y0, y1) - 80, duration: .28, ease: 'power2.out' }, 0)
      .to(dot, { y: y1, duration: .32, ease: 'power2.in' }, .28)
      .to(dot, { scale: .4, opacity: .6, duration: .2 }, .45);
  }

  /* ---------------- nav + tabs (no GSAP needed) ---------------- */
  const nav = $('#nav');
  const onScroll = () => nav.classList.toggle('solid', window.scrollY > 40);
  window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
  const tabObs = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return;
    $$('.tab').forEach(t => t.classList.toggle('on', t.dataset.tab === e.target.id));
    const on = $('.tab.on'); if (on) tabs.scrollTo({ left: on.offsetLeft - tabs.clientWidth / 2 + on.offsetWidth / 2, behavior: 'smooth' });
  }), { rootMargin: '-40% 0px -55% 0px' });
  $$('.cat').forEach(c => tabObs.observe(c));

  drawAll(); update();

  /* ---------------- motion (GSAP) ---------------- */
  function startMotion() {
    if (!motion()) {
      $('.curtain') && ($('.curtain').style.display = 'none');
      if (!hasGsap()) window.addEventListener('resize', layoutPlates);
      return;
    }
    gsap.registerPlugin(ScrollTrigger);
    const mm = gsap.matchMedia();

    // intro
    const intro = gsap.timeline({ defaults: { ease: 'power3.out' } });
    intro.to('.curtain img', { opacity: 1, scale: 1, duration: .5, startAt: { scale: .85 } })
      .to('.curtain img', { opacity: 0, y: -14, duration: .35, ease: 'power2.in' }, '+=.25')
      .to('.curtain', { autoAlpha: 0, duration: .5 }, '-=.1')
      .from('.hero-media img', { scale: 1.16, duration: 1.8, ease: 'power2.out' }, '-=.5')
      .from('.hero h1 .line > span', { yPercent: 110, duration: 1.05, stagger: .12 }, '<.1')
      .from('.hero-in', { y: 24, autoAlpha: 0, duration: .8, stagger: .1 }, '<.35')
      .from('.nav .wrap > *', { y: -16, autoAlpha: 0, duration: .6, stagger: .06 }, '<');

    // hero parallax
    gsap.to('.hero-media', { yPercent: 14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } });
    gsap.to('.hero .wrap', { y: -80, autoAlpha: .2, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'center center', end: 'bottom top', scrub: true } });

    // marquee that speeds up with scroll
    const loop = gsap.to('#marquee', { xPercent: -50, duration: 34, ease: 'none', repeat: -1 });
    ScrollTrigger.create({
      onUpdate: self => {
        const v = Math.min(Math.abs(self.getVelocity()) / 300, 6);
        gsap.to(loop, { timeScale: (self.direction < 0 ? -1 : 1) * (1 + v), duration: .25, overwrite: true });
        gsap.to(loop, { timeScale: self.direction < 0 ? -1 : 1, duration: 1.2, delay: .25 });
      }
    });

    // rotating table
    const quickPlates = plates.map(p => gsap.quickSetter(p.firstElementChild, 'rotation', 'deg'));
    gsap.set(plates.map(p => p.firstElementChild), { scale: .92 });
    gsap.set(plates[0].firstElementChild, { scale: 1.16 });
    mm.add('(min-width: 1px)', () => {
      const rot = { r: 0 };
      const tw = gsap.to(rot, {
        r: -STEP * (N - 1), ease: 'none',
        onUpdate: () => {
          gsap.set(ring, { rotation: rot.r });
          quickPlates.forEach(q => q(-rot.r));
          setActive(Math.max(0, Math.min(N - 1, Math.round(-rot.r / STEP))), true);
        },
        scrollTrigger: {
          trigger: '#table-stage', start: 'top top', end: () => '+=' + (window.innerHeight * (N - 1) * 0.55),
          pin: true, scrub: .8, anticipatePin: 1, invalidateOnRefresh: true,
          snap: { snapTo: 1 / (N - 1), inertia: false, duration: { min: .2, max: .6 }, delay: .08, ease: 'power2.inOut' },
          onRefresh: layoutPlates
        }
      });
      gsap.from('#table-visual', { scale: .82, rotation: 40, autoAlpha: 0, duration: 1.2, ease: 'power3.out', scrollTrigger: { trigger: '#table', start: 'top 70%' } });
      return () => tw.kill();
    });

    // story + how parallax
    gsap.fromTo('.story-img img', { yPercent: -6 }, { yPercent: 6, ease: 'none', scrollTrigger: { trigger: '.story-img', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.fromTo('.how-bg img', { yPercent: -8 }, { yPercent: 8, ease: 'none', scrollTrigger: { trigger: '.how', start: 'top bottom', end: 'bottom top', scrub: true } });
    gsap.from('.story h2, .how h2, .menu-head h2', { yPercent: 30, autoAlpha: 0, duration: 1, ease: 'power3.out', stagger: .1, scrollTrigger: { trigger: '.story', start: 'top 75%' } });

    // reveals
    gsap.set('.reveal', { y: 40, autoAlpha: 0 });
    ScrollTrigger.batch('.reveal', { start: 'top 88%', once: true, onEnter: els => gsap.to(els, { y: 0, autoAlpha: 1, duration: .9, ease: 'power3.out', stagger: .1 }) });
    gsap.set('.item', { y: 26, autoAlpha: 0 });
    ScrollTrigger.batch('.item', { start: 'top 92%', once: true, interval: .08, batchMax: 6, onEnter: els => gsap.to(els, { y: 0, autoAlpha: 1, duration: .6, ease: 'power2.out', stagger: .05, overwrite: true }) });
    $$('.cat-photo img').forEach(img => gsap.fromTo(img, { yPercent: -8 }, { yPercent: 0, ease: 'none', scrollTrigger: { trigger: img.closest('.cat'), start: 'top bottom', end: 'bottom top', scrub: true } }));
    $$('.cat h3').forEach(h => gsap.from(h, { yPercent: 40, autoAlpha: 0, duration: .9, ease: 'power3.out', scrollTrigger: { trigger: h, start: 'top 85%' } }));
    gsap.from('footer .big', { yPercent: 30, autoAlpha: 0, duration: 1.1, ease: 'power3.out', scrollTrigger: { trigger: 'footer', start: 'top 85%' } });

    window.addEventListener('load', () => ScrollTrigger.refresh());
  }
  startMotion();
})();
