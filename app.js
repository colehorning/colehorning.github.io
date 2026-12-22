/* Cole Horning: Through My Eyes */
(() => {
  const D = window.DATA;
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const fine = matchMedia('(hover:hover) and (pointer:fine)').matches;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isMobile = () => innerWidth <= 820;
  const lerp = (a, b, t) => a + (b - a) * t;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const pad = (n, l = 2) => String(n).padStart(l, '0');
  const ss = im => (im.s.startsWith('http') ? '' : `srcset="${im.t} 720w, ${im.s} 1800w"`);
  const mouse = { x: innerWidth / 2, y: innerHeight / 2, vx: 0, vy: 0 };
  addEventListener('pointermove', e => { mouse.vx = e.clientX - mouse.x; mouse.vy = e.clientY - mouse.y; mouse.x = e.clientX; mouse.y = e.clientY; }, { passive: true });

  /* ---------- HERO RING ---------- */
  const ring = $('#ring'), hero = $('#hero');
  const cards = D.ring.map((im, i) => {
    const c = el('div', 'card' + (im.a ? ' alpha' : ''));
    const img = new Image(); img.src = im.t; img.alt = ''; img.decoding = 'async'; img.draggable = false;
    c.appendChild(img); ring.appendChild(c); return c;
  });
  let R = 0;
  function layoutRing() {
    const m = isMobile();
    const cw = m ? Math.min(124, innerWidth * .31) : clamp(innerWidth * .15, 140, 270);
    const ch = cw * 1.33;
    R = m ? Math.min(innerWidth * .62, 300) : clamp(innerWidth * .32, 300, 640);
    ring.style.setProperty('--cw', cw + 'px'); ring.style.setProperty('--ch', ch + 'px');
    cards.forEach((c, i) => {
      c.style.setProperty('--cw', cw + 'px'); c.style.setProperty('--ch', ch + 'px');
      const a = i / cards.length * 360;
      const y = (i % 2 ? 1 : -1) * (m ? 18 : 34);
      c.style.transform = `rotateY(${a}deg) translateZ(${R}px) translateY(${y}px)`;
    });
  }
  layoutRing(); addEventListener('resize', layoutRing);
  let ang = 0, vel = reduce ? 0 : .12, tiltX = -8, tiltY = 0, drag = null;
  hero.addEventListener('pointerdown', e => { drag = { x: e.clientX, a: ang, t: performance.now(), lastX: e.clientX }; hero.setPointerCapture?.(e.pointerId); });
  hero.addEventListener('pointermove', e => { if (!drag) return; const dx = e.clientX - drag.lastX; drag.lastX = e.clientX; ang += dx * .25; vel = dx * .25; });
  const endDrag = () => { if (!drag) return; drag = null; };
  hero.addEventListener('pointerup', endDrag); hero.addEventListener('pointercancel', endDrag);
  let heroVisible = true;
  new IntersectionObserver(([e]) => heroVisible = e.isIntersecting).observe(hero);
  function tickRing() {
    if (heroVisible) {
      if (!drag) { vel = lerp(vel, reduce ? 0 : .12, .02); ang += vel; }
      const tx = fine ? -8 + (mouse.y / innerHeight - .5) * -10 : -8;
      const ty = fine ? (mouse.x / innerWidth - .5) * 8 : 0;
      tiltX = lerp(tiltX, tx, .05); tiltY = lerp(tiltY, ty, .05);
      ring.style.transform = `translateZ(-${R}px) rotateX(${tiltX}deg) rotateZ(${tiltY * .3}deg) rotateY(${ang}deg)`;
    }
    requestAnimationFrame(tickRing);
  }
  requestAnimationFrame(tickRing);

  // title: photo-in-letters + per-letter rise

  // background-clip on spans: give each the same bg positioned as a whole
  // (simpler: keep clip on the parent; spans inherit transparent color)

  /* ---------- LOADER ---------- */
  const loader = $('#loader'), countEl = $('#loadCount');
  const toWait = [...cards.map(c => c.querySelector('img'))];
  let loaded = 0; toWait.forEach(i => { if (i.complete) loaded++; else i.onload = i.onerror = () => loaded++; });
  const t0 = performance.now();
  let seen = false; try { seen = sessionStorage.getItem('ch-seen') === '1'; sessionStorage.setItem('ch-seen', '1'); } catch (e) {}
  const minT = seen || reduce ? 350 : 1500;
  (function loadTick() {
    const t = performance.now() - t0;
    const p = Math.min(1, Math.min(t / minT, (loaded / toWait.length) * .7 + t / 4000 + (seen ? .7 : 0)));
    countEl.textContent = pad(Math.round(p * 100), 3);
    if (p < 1 && t < 6000) return requestAnimationFrame(loadTick);
    loader.classList.add('snap'); flash(.35);
    setTimeout(() => { loader.classList.add('done'); document.body.classList.remove('is-loading'); hero.classList.add('is-ready'); }, 420);
  })();

  /* ---------- CURSOR (viewfinder) ---------- */
  const vf = $('#vf'), vfLabel = $('#vfLabel'), vfRead = $('#vfRead');
  let cx = mouse.x, cy = mouse.y, lensMode = false;
  if (fine) {
    document.documentElement.classList.add('has-vf');
    addEventListener('pointermove', () => vf.classList.add('on'), { once: true });
    document.addEventListener('mouseleave', () => vf.classList.remove('on'));
    document.addEventListener('mouseenter', () => vf.classList.add('on'));
    addEventListener('pointerdown', () => vf.classList.add('is-press'));
    addEventListener('pointerup', () => vf.classList.remove('is-press'));
    document.addEventListener('mouseover', e => {
      const t = e.target.closest('[data-cursor], .pcard, a, button, .row, .clip, .g');
      if (lensMode) return;
      if (t) {
        const label = t.dataset.cursor || (t.matches('.row, .pcard') ? 'Open' : t.matches('.clip') ? 'Play' : t.matches('.g') ? 'View' : '');
        vfLabel.textContent = label; vf.classList.toggle('is-big', !!label || t.matches('a,button'));
      } else vf.classList.remove('is-big');
    });
    const shutters = ['1/30', '1/60', '1/125', '1/250', '1/500', '1/1000', '1/2000', '1/4000'];
    let sp = 0, lastRead = 0;
    (function cur(now) {
      const nx = lerp(cx, mouse.x, .28), ny = lerp(cy, mouse.y, .28);
      if (Math.abs(nx - cx) + Math.abs(ny - cy) > .05) { cx = nx; cy = ny; vf.style.left = cx + 'px'; vf.style.top = cy + 'px'; }
      sp = lerp(sp, Math.hypot(mouse.vx, mouse.vy), .1); mouse.vx *= .8; mouse.vy *= .8;
      if (now - lastRead > 90) {
        lastRead = now;
        const s = shutters[clamp(Math.round(sp / 6) + 2, 0, 7)];
        const iso = 100 * 2 ** clamp(Math.round((1 - cy / innerHeight) * 4), 0, 5);
        const f = ['1.4', '2', '2.8', '4', '5.6', '8'][clamp(Math.round(cx / innerWidth * 5), 0, 5)];
        vfRead.textContent = `ISO ${iso} · f/${f} · ${s}`;
      }
      requestAnimationFrame(cur);
    })(0);
  }
  const flashEl = $('#flash');
  function flash(o) { flashEl.style.setProperty('--o', o || .55); flashEl.classList.remove('go'); void flashEl.offsetWidth; flashEl.classList.add('go'); }

  /* ---------- NAV ---------- */
  const nav = $('#nav'); let lastY = scrollY;
  addEventListener('scroll', () => {
    const y = scrollY;
    nav.classList.toggle('is-solid', y > innerHeight * .8);
    if (y > 160 && y > lastY + 4 && !menu.classList.contains('open')) nav.classList.add('is-hidden');
    else if (y < lastY - 4 || y < 160) nav.classList.remove('is-hidden');
    lastY = y;
  }, { passive: true });
  if (fine) addEventListener('pointermove', e => { if (e.clientY < 70) nav.classList.remove('is-hidden'); }, { passive: true });
  const burger = $('#burger'), menu = $('#menu');
  const setMenu = open => { menu.classList.toggle('open', open); burger.setAttribute('aria-expanded', open); burger.setAttribute('aria-label', open ? 'Close menu' : 'Open menu'); menu.setAttribute('aria-hidden', !open); document.body.classList.toggle('no-scroll', open); };
  burger.addEventListener('click', () => setMenu(!menu.classList.contains('open')));
  $$('a', menu).forEach(a => a.addEventListener('click', () => setMenu(false)));

  /* ---------- MARQUEE (duplicate for loop) ---------- */
  const mq = $('#marquee'); const mqClone = el('span', null, mq.innerHTML); mqClone.style.display = 'contents'; mqClone.setAttribute('aria-hidden', 'true'); mq.appendChild(mqClone);
  $('#yrsCount').dataset.to = new Date().getFullYear() - 2019;
  $('#filmCount').textContent = `(${pad(D.film.length)})`;

  /* ---------- STATEMENT ---------- */
  const st = $('#statementText');
  (function splitWords(node) {
    [...node.childNodes].forEach(n => {
      if (n.nodeType === 3) {
        const frag = document.createDocumentFragment();
        n.textContent.split(/(\s+)/).forEach(part => {
          if (!part) return;
          if (/^\s+$/.test(part)) frag.appendChild(document.createTextNode(' '));
          else frag.appendChild(el('span', 'w', part));
        });
        n.replaceWith(frag);
      }
    });
  })(st);
  $$('img[data-inline]', st).forEach(img => { const d = D.inline[+img.dataset.inline]; img.src = d.t; });
  const stItems = [...st.children];
  function stUpdate() {
    const r = st.getBoundingClientRect();
    const p = clamp((innerHeight * .85 - r.top) / (r.height + innerHeight * .35), 0, 1);
    const n = Math.round(p * stItems.length);
    stItems.forEach((w, i) => w.classList.toggle('on', i < n));
  }
  addEventListener('scroll', stUpdate, { passive: true }); stUpdate();

  /* counters */
  const counters = $$('.count');
  const cio = new IntersectionObserver(es => es.forEach(e => {
    if (!e.isIntersecting) return; cio.unobserve(e.target);
    const to = +e.target.dataset.to, suf = e.target.dataset.suffix || '', t0 = performance.now();
    (function step(now) { const p = Math.min(1, (now - t0) / 1200); e.target.textContent = Math.round(to * (1 - (1 - p) ** 3)) + (p === 1 ? suf : ''); if (p < 1) requestAnimationFrame(step); })(t0);
  }), { threshold: .6 });
  counters.forEach(c => cio.observe(c));

  /* ---------- WORK GRIDS (design / photography) ---------- */
  let lastRowBtn = null;
  const PHOTO = ['futurecamp', 'studio', 'outdoor'];
  const grids = { design: $('#designGrid'), photo: $('#photoGrid') };
  let nD = 0, nP = 0;
  D.projects.forEach((p, i) => {
    const isPhoto = PHOTO.includes(p.id);
    const n = isPhoto ? ++nP : ++nD;
    const b = el('button', 'pcard rv');
    b.setAttribute('aria-label', `Open ${p.title}, ${p.cat}`);
    b.innerHTML = `<span class="tile">
        <span class="tile__corners" aria-hidden="true"><span class="br tl"></span><span class="br tr"></span><span class="br bl"></span><span class="br br_"></span></span>
        <span class="tile__top mono"><span class="tile__num">${pad(n)}</span><span class="tile__sep">/</span><span>${p.cat}</span></span>
        <span class="tile__title">${p.title}</span>
        <span class="tile__bottom mono"><span class="tile__meta">${p.client} · ${p.year}</span><span class="tile__cta" aria-hidden="true">${p.jump ? 'Shop the prints ↓' : 'View project →'}</span></span>
      </span>`;
    if (p.jump) { b.setAttribute('aria-label', `${p.title}: go to the print shop`); b.dataset.cursor = 'Shop'; }
    b.addEventListener('click', () => {
      if (p.jump) { const t = $(p.jump); if (t) t.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' }); return; }
      lastRowBtn = b; openProject(i);
    });
    if (fine) {
      let timer = null, imgs = null, k = 0;
      b.addEventListener('mouseenter', () => {
        const tile = b.querySelector('.tile');
        if (!imgs) {
          const ci = p.cover || 0;
          const list = [p.imgs[ci], ...p.imgs.filter((_, x) => x !== ci)].slice(0, 4);
          const media = el('span', 'tile__media'); media.setAttribute('aria-hidden', 'true');
          imgs = list.map(im => { const m = new Image(); m.src = im.t; m.alt = ''; m.decoding = 'async'; if (im.a) m.className = 'alpha'; media.appendChild(m); return m; });
          tile.insertBefore(media, tile.firstChild);
        }
        k = 0; imgs.forEach(m => m.classList.remove('on'));
        requestAnimationFrame(() => imgs[0].classList.add('on'));
        clearInterval(timer);
        if (imgs.length > 1) timer = setInterval(() => { imgs[k].classList.remove('on'); k = (k + 1) % imgs.length; imgs[k].classList.add('on'); }, 1100);
      });
      b.addEventListener('mouseleave', () => { clearInterval(timer); if (imgs) imgs.forEach(m => m.classList.remove('on')); });
    }
    (isPhoto ? grids.photo : grids.design).appendChild(b);
  });
  $('#designCount').textContent = `(${pad(nD)})`;
  $('#photoCount').textContent = `(${pad(nP)})`;

  /* ---------- SERMON CLIP VIDEO ---------- */
  { const pg = $('#printGrid');
    if (pg && window.PRINTS) window.PRINTS.forEach((p, k) => {
      const a = el('a', 'print'); a.href = p.u; a.target = '_blank'; a.rel = 'noopener';
      a.setAttribute('aria-label', `${p.t} print, buy on Etsy (opens in a new tab)`); a.dataset.cursor = 'Buy';
      a.innerHTML = `<span class="print__img"><img src="${p.i}" alt="${p.t} Christian wall art print by ColePrints" loading="lazy" decoding="async"><span class="print__buy mono">Buy on Etsy ↗</span></span><span class="print__cap"><span class="print__t">${p.t}</span><span class="print__v mono">${p.v}</span></span>`;
      pg.appendChild(a);
    });
  }
  const sv = $('#sermonVid'), sbtn = $('#sermonSound');
  if (sv) {
    if (!reduce) new IntersectionObserver(([e]) => { if (e.isIntersecting) sv.play().catch(() => {}); else sv.pause(); }, { threshold: .35 }).observe(sv);
    const setSound = on => { sv.muted = !on; sbtn.setAttribute('aria-pressed', on); sbtn.textContent = on ? 'Sound on · tap to mute' : 'Tap for sound'; };
    sbtn.addEventListener('click', () => { const on = sv.muted; if (on) { sv.currentTime = sv.currentTime || 0; sv.play().catch(() => {}); } setSound(on); });
    sv.addEventListener('click', () => { if (sv.paused) sv.play().catch(() => {}); else sv.pause(); });
  }

  /* ---------- PROJECT OVERLAY ---------- */
  const proj = $('#proj'), projScroll = $('#projScroll');
  let current = -1;
  const gio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); gio.unobserve(e.target); } }), { root: projScroll, rootMargin: '0px 0px -5% 0px' });
  function openProject(i, push = true) {
    const p = D.projects[i]; current = i;
    const ci = p.cover || 0, cov = p.imgs[ci];
    const hero = $('#projHero');
    const wasOpen = proj.classList.contains('open');
    const fit = !cov.a && p.fit === 'contain';
    hero.className = 'proj__hero' + (cov.a ? ' alpha' : '') + (fit ? ' fit' : '');
    hero.innerHTML = (fit ? `<img class="amb" src="${cov.t}" alt="">` : '') + `<img class="main" src="${cov.s}" alt="${p.title}"${p.pos ? ` style="object-position:${p.pos}"` : ''}>`;
    $('#projNum').textContent = `${pad(i + 1)} / ${pad(D.projects.length)} · ${p.cat}`;
    $('#projTitle').textContent = p.title;
    $('#projMeta').innerHTML = [['For', p.client], ['Role', p.role], ['Year', p.year], ['Note', p.tag]].map(([k, v]) => `<div><dt>${k}</dt><dd>${v}</dd></div>`).join('');
    $('#projDesc').textContent = p.desc;
    const shopA = $('#projShop'); if (p.shop) { shopA.href = p.shop; shopA.textContent = (p.shopLabel || 'Shop') + ' ↗'; shopA.hidden = false; } else shopA.hidden = true;
    const gal = $('#projGallery'); $$('.g', gal).forEach(g => gio.unobserve(g)); gal.innerHTML = '';
    p.imgs.filter((_, k) => k !== ci).forEach((im, k) => {
      const b = el('button', 'g' + (im.a ? ' alpha' : ''));
      b.setAttribute('aria-label', `View image ${k + 2}`);
      b.innerHTML = `<img src="${im.t}" ${ss(im)} sizes="(max-width:820px) 50vw, 33vw" alt="${p.title}, image ${k + 2}" loading="lazy" width="${im.w}" height="${im.h}">`;
      b.addEventListener('click', () => openLB(p.imgs, p.imgs.indexOf(im), p.title));
      gal.appendChild(b); gio.observe(b);
    });
    hero.onclick = () => openLB(p.imgs, ci, p.title);
    const nx = D.projects[(i + 1) % D.projects.length];
    $('#projNextTitle').textContent = nx.title;
    projScroll.scrollTop = 0;
    proj.classList.add('open'); proj.setAttribute('aria-hidden', 'false'); document.body.classList.add('no-scroll');
    if (push) history[wasOpen ? 'replaceState' : 'pushState']({ p: i }, '', '#' + p.id);
    setTimeout(() => $('#projClose').focus({ preventScroll: true }), 50);
  }
  function closeProject(pop = false) {
    closeLB(true);
    if (!proj.classList.contains('open')) return;
    proj.classList.remove('open'); proj.setAttribute('aria-hidden', 'true'); document.body.classList.remove('no-scroll');
    if (!pop) { if (history.state && history.state.p != null) history.back(); else history.replaceState({}, '', location.pathname + location.search + '#work'); }
    current = -1;
    if (lastRowBtn) lastRowBtn.focus({ preventScroll: true });
  }
  $('#projClose').addEventListener('click', () => closeProject());
  $('#projNext').addEventListener('click', () => { projScroll.scrollTo({ top: 0 }); openProject((current + 1) % D.projects.length); });
  addEventListener('popstate', () => {
    closeLB(true);
    const id = location.hash.slice(1); const i = D.projects.findIndex(p => p.id === id);
    if (i >= 0) openProject(i, false); else closeProject(true);
  });
  { const i = D.projects.findIndex(p => p.id === location.hash.slice(1)); if (i >= 0) setTimeout(() => openProject(i, false), 1700); }

  /* ---------- LIGHTBOX ---------- */
  const lb = $('#lb'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
  let lbList = [], lbI = 0, lbTitle = '';
  let lbReturn = null;
  function openLB(list, i, title) { lbReturn = document.activeElement; lbList = list; lbI = i; lbTitle = title; lbShow(); lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false'); setTimeout(() => $('#lbClose').focus({ preventScroll: true }), 30); }
  function lbShow() { const im = lbList[lbI]; lbImg.src = im.s; lbImg.className = im.a ? 'alpha' : ''; lbCap.textContent = `${lbTitle} — ${pad(lbI + 1)} / ${pad(lbList.length)}`; }
  const lbStep = d => { lbI = (lbI + d + lbList.length) % lbList.length; lbShow(); };
  function closeLB(silent) {
    if (!lb.classList.contains('open')) return;
    lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true');
    if (!silent && lbReturn && lbReturn.focus) lbReturn.focus({ preventScroll: true });
  }
  $('#lbPrev').onclick = () => lbStep(-1); $('#lbNext').onclick = () => lbStep(1); $('#lbClose').onclick = () => closeLB();
  lb.addEventListener('click', e => { if (e.target === lb) closeLB(); });
  let sx = null; lb.addEventListener('touchstart', e => sx = e.touches[0].clientX, { passive: true });
  lb.addEventListener('touchend', e => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx; if (Math.abs(dx) > 40) lbStep(dx < 0 ? 1 : -1); sx = null; });
  addEventListener('keydown', e => {
    if (lb.classList.contains('open')) {
      if (e.key === 'Tab') { const f = [$('#lbClose'), $('#lbPrev'), $('#lbNext')].filter(b => b.offsetParent); const k = f.indexOf(document.activeElement); e.preventDefault(); f[(k + (e.shiftKey ? -1 : 1) + f.length) % f.length].focus(); return; }
      if (e.key === 'Escape') closeLB(); if (e.key === 'ArrowRight') lbStep(1); if (e.key === 'ArrowLeft') lbStep(-1); return; }
    if (e.key === 'Escape') { if (proj.classList.contains('open')) closeProject(); else if (menu.classList.contains('open')) setMenu(false); }
  });

  /* ---------- THROUGH THE LENS ---------- */
  const lens = $('#lens'), track = $('#stripTrack'), strip = $('#strip');
  const frames = D.lens.map((im, i) => {
    const f = el('div', 'frame');
    f.style.setProperty('--ar', (im.w / im.h).toFixed(3));
    f.innerHTML = `<img class="bw" src="${im.t}" alt="" loading="lazy" draggable="false"><img class="col" src="${im.t}" alt="" loading="lazy" draggable="false">
      <span class="frame__corners"><span class="br tl"></span><span class="br tr"></span><span class="br bl"></span><span class="br br_"></span></span>
      <span class="frame__no">${pad(i + 1)}A  ▸  ${pad(i + 1)}</span>`;
    track.appendChild(f); return f;
  });
  const lensIdx = $('#lensIdx'), shotsEl = $('#shots'); let shots = 0;
  const compactQ = matchMedia('(max-width:820px), (max-height:620px)');
  const compact = () => compactQ.matches;
  let extra = 0, lensVisible = false, lensTick = false, hoverFrame = null;
  const VW = 220, VH = 150;
  function lensLayout() {
    if (compact()) { lens.style.removeProperty('--lens-h'); strip.style.setProperty('--track-w', track.scrollWidth + 'px'); return; }
    const padR = parseFloat(getComputedStyle(track).paddingRight) || 0;
    extra = Math.max(0, track.scrollWidth + padR - innerWidth);
    lens.style.setProperty('--lens-h', `calc(100vh + ${extra}px)`);
  }
  function lensProgress() {
    const r = lens.getBoundingClientRect();
    return clamp(-r.top / Math.max(1, r.height - innerHeight), 0, 1);
  }
  function lensScroll() {
    if (compact()) return;
    const p = lensProgress();
    track.style.transform = `translate3d(${(-p * extra).toFixed(1)}px,0,0)`;
    strip.style.setProperty('--holes-x', (-p * extra).toFixed(1) + 'px');
    lensIdx.textContent = `${pad(Math.round(p * (frames.length - 1)) + 1)} / ${pad(frames.length)}`;
    if (fine) syncHover();
  }
  function compactIdx() {
    let best = 0, bd = 1e9; const mid = innerWidth / 2;
    frames.forEach((f, i) => { const r = f.getBoundingClientRect(); const d = Math.abs(r.left + r.width / 2 - mid); if (d < bd) { bd = d; best = i; } });
    lensIdx.textContent = `${pad(best + 1)} / ${pad(frames.length)}`;
    frames.forEach((f, i) => f.classList.toggle('full', i === best || f.dataset.kept === '1'));
  }
  new IntersectionObserver(([e]) => { lensVisible = e.isIntersecting; }).observe(lens);
  addEventListener('scroll', () => {
    if (!lensVisible || lensTick) return; lensTick = true;
    requestAnimationFrame(() => { lensTick = false; lensScroll(); });
  }, { passive: true });
  strip.addEventListener('scroll', () => { if (compact()) compactIdx(); }, { passive: true });
  strip.addEventListener('wheel', e => {
    if (!compact() || !fine || Math.abs(e.deltaY) <= Math.abs(e.deltaX)) return;
    const max = strip.scrollWidth - strip.clientWidth;
    if ((e.deltaY > 0 && strip.scrollLeft >= max - 1) || (e.deltaY < 0 && strip.scrollLeft <= 0)) return;
    e.preventDefault(); strip.scrollLeft += e.deltaY;
  }, { passive: false });
  const relayout = () => {
    lensLayout();
    if (compact()) { track.style.transform = ''; compactIdx(); }
    else { frames.forEach(f => { if (f.dataset.kept !== '1') f.classList.remove('full'); }); lensScroll(); }
  };
  addEventListener('resize', relayout);
  compactQ.addEventListener?.('change', relayout);
  addEventListener('load', relayout);
  frames.forEach(f => f.querySelector('img').addEventListener('load', () => { lensLayout(); if (!compact()) lensScroll(); }, { once: true }));
  setTimeout(relayout, 300);

  function paintLens(f, x, y) {
    const col = f.querySelector('.col');
    if (f.classList.contains('full')) { col.style.clipPath = ''; return; }
    const r = f.getBoundingClientRect();
    const lx = x - r.left, ly = y - r.top;
    const t = clamp(ly - VH / 2, 0, r.height), l = clamp(lx - VW / 2, 0, r.width);
    const btm = clamp(r.height - (ly + VH / 2), 0, r.height), rr = clamp(r.width - (lx + VW / 2), 0, r.width);
    col.style.clipPath = `inset(${t}px ${rr}px ${btm}px ${l}px)`;
  }
  function setHover(f) {
    if (hoverFrame === f) return;
    if (hoverFrame && hoverFrame.dataset.kept !== '1') hoverFrame.querySelector('.col').style.clipPath = 'inset(50% 50% 50% 50%)';
    hoverFrame = f;
    lensMode = !!f;
    if (f) { vf.classList.remove('is-big'); vf.classList.add('is-lens'); vfLabel.textContent = ''; }
    else vf.classList.remove('is-lens');
  }
  function syncHover() {
    if (compact()) return setHover(null);
    const hit = document.elementFromPoint(mouse.x, mouse.y);
    const f = hit && hit.closest ? hit.closest('.frame') : null;
    setHover(f);
    if (f) paintLens(f, mouse.x, mouse.y);
  }
  if (fine) {
    strip.addEventListener('pointermove', () => syncHover());
    strip.addEventListener('pointerleave', () => setHover(null));
  }
  frames.forEach(f => f.addEventListener('click', () => {
    if (f.dataset.kept === '1') return;
    f.dataset.kept = '1'; f.classList.add('full'); f.querySelector('.col').style.clipPath = '';
    flash(); shots++; shotsEl.textContent = pad(shots, 3);
  }));

  /* ---------- FILM ---------- */
  const fg = $('#filmGrid');
  const IG = 'https://instagram.com/madenew_media';
  D.film.forEach((c, i) => {
    const playable = c.yt || c.drive;
    const b = el('div', 'clip rv' + (c.v ? ' v' : ''));
    b.setAttribute('role', 'button'); b.tabIndex = 0;
    b.setAttribute('aria-label', playable ? `Play ${c.title}` : `${c.title}, watch on Instagram (opens in a new tab)`);
    b.dataset.cursor = playable ? 'Play' : 'Instagram ↗';
    const icon = playable ? '<svg viewBox="0 0 24 24"><path d="M5 3l16 9-16 9z"/></svg>' : '<svg viewBox="0 0 24 24" class="ext"><path d="M7 17L17 7M9 7h8v8" fill="none" stroke="#fff" stroke-width="2"/></svg>';
    const src = i === 0 && !c.s.startsWith('http') ? c.s : c.t;
    b.innerHTML = `<div class="clip__media">
        <img src="${src}" alt="" loading="lazy" onerror="this.style.visibility='hidden'">
        <span class="clip__play">${icon}</span>
        ${playable ? '' : `<span class="clip__soon mono">${c.ig ? 'Watch on Instagram ↗' : 'On Instagram ↗'}</span>`}
        <span class="clip__rec mono"><span class="rec"></span>${c.len}</span>
      </div>
      <div class="clip__info"><span class="clip__title">${c.title}</span><span class="clip__meta mono">${c.client || ''}${c.client ? ' · ' : ''}${c.year}</span></div>`;
    const go = () => {
      if (!playable) { const a = el('a'); a.href = c.ig || IG; a.target = '_blank'; a.rel = 'noopener'; document.body.appendChild(a); a.click(); a.remove(); return; }
      if (b.classList.contains('playing')) return;
      const url = c.yt ? `https://www.youtube-nocookie.com/embed/${c.yt}?autoplay=1&rel=0&modestbranding=1&playsinline=1` : `https://drive.google.com/file/d/${c.drive}/preview`;
      const f = el('iframe'); f.src = url; f.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen'; f.allowFullscreen = true; f.title = c.title;
      b.querySelector('.clip__media').appendChild(f); b.classList.add('playing');
    };
    b.addEventListener('click', go); b.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } });
    fg.appendChild(b);
  });

  /* ---------- ABOUT ---------- */
  const ai = $('#aboutImg');
  D.about.forEach((im, k) => { const m = new Image(); m.src = im.s; m.alt = k ? '' : 'Portrait of Cole Horning'; m.loading = 'lazy'; ai.appendChild(m); });

  /* ---------- CONTACT ---------- */
  const toast = $('#toast');
  $('#copyEmail').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText('colehorning7@gmail.com'); } catch (e) { location.href = 'mailto:colehorning7@gmail.com'; return; }
    toast.classList.add('on'); flash(.25); setTimeout(() => toast.classList.remove('on'), 1600);
  });

  $('#yr').textContent = new Date().getFullYear();

  /* ---------- REVEALS ---------- */
  $$('.section-head, .lens__head, .about__body > *, .contact__title span, .statement__stats > div').forEach(e => e.classList.add('rv'));
  const rio = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); } }), { rootMargin: '0px 0px -8% 0px' });
  $$('.rv').forEach((e, i) => { e.style.transitionDelay = (i % 4) * 0.06 + 's'; rio.observe(e); });
})();
