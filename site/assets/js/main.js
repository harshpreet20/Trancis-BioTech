/* Trancis BioTech | Motion engine
 * One passive scroll listener feeds a single rAF loop. Each scroll-driven
 * module only runs while its section intersects the viewport, so idle
 * sections cost nothing. Reveals, counters and step states use
 * IntersectionObserver and never touch the scroll loop.
 */
(() => {
  'use strict';

  const root = document.documentElement;
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const finePointer = matchMedia('(pointer: fine)').matches;
  const isMobile = () => matchMedia('(max-width: 767px)').matches;
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ------------------------------------------------------------------
   * Preloader: plays once per session.
   * ------------------------------------------------------------------ */
  function preloader() {
    const out = $('[data-preload-count]');
    const seen = sessionStorage.getItem('trancis-intro');
    if (reduceMotion || seen || !out) { root.classList.add('is-ready'); return; }
    sessionStorage.setItem('trancis-intro', '1');
    const dur = 1150;
    const t0 = performance.now();
    const tick = (now) => {
      const p = clamp((now - t0) / dur);
      out.textContent = String(Math.round((1 - Math.pow(1 - p, 3)) * 100));
      if (p < 1) requestAnimationFrame(tick);
      else setTimeout(() => root.classList.add('is-ready'), 120);
    };
    requestAnimationFrame(tick);
  }

  /* ------------------------------------------------------------------
   * Menu overlay
   * ------------------------------------------------------------------ */
  function menu() {
    const btn = $('[data-menu-toggle]');
    const panel = $('[data-menu]');
    if (!btn || !panel) return;
    const label = btn.querySelector('.sr-only');
    const set = (open) => {
      root.classList.toggle('menu-open', open);
      btn.setAttribute('aria-expanded', String(open));
      panel.setAttribute('aria-hidden', String(!open));
      label.textContent = open ? 'Close menu' : 'Open menu';
      root.style.overflow = open ? 'hidden' : '';
      if (open) panel.querySelector('a')?.focus({ preventScroll: true });
    };
    btn.addEventListener('click', () => set(!root.classList.contains('menu-open')));
    $$('[data-menu-link]').forEach((a) => a.addEventListener('click', () => set(false)));
    addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && root.classList.contains('menu-open')) { set(false); btn.focus(); }
    });
  }

  /* ------------------------------------------------------------------
   * Nav: hide on scroll down, reveal on scroll up, invert over dark.
   * ------------------------------------------------------------------ */
  const nav = $('[data-nav]');
  let lastY = scrollY;
  function navOnScroll(y) {
    if (!nav || root.classList.contains('menu-open')) return;
    const down = y > lastY + 4;
    const up = y < lastY - 4;
    if (down && y > 240) nav.classList.add('is-hidden');
    else if (up || y < 240) nav.classList.remove('is-hidden');
    lastY = y;
  }
  function navTheme() {
    if (!nav) return;
    const dark = $$('.hero, .section--dark, .section--deep, .footer');
    const state = new Map();
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => state.set(e.target, e.isIntersecting));
      nav.classList.toggle('is-on-dark', [...state.values()].some(Boolean));
    }, { rootMargin: '-3% 0px -95% 0px' });
    dark.forEach((el) => io.observe(el));
  }

  /* ------------------------------------------------------------------
   * Storyboard rail + active nav link
   * ------------------------------------------------------------------ */
  const railFill = $('[data-rail-fill]');
  function rail() {
    const list = $('[data-rail-list]');
    const railEl = $('[data-rail]');
    const chapters = $$('[data-chapter]');
    if (!list || !chapters.length) return;
    const items = chapters.map((sec, i) => {
      const li = document.createElement('li');
      li.textContent = String(i).padStart(2, '0');
      list.appendChild(li);
      return li;
    });
    const navLinks = $$('.nav__links a');
    const chip = $('[data-chip]');
    const chipNum = $('[data-chip-num]');
    const chipLabel = $('[data-chip-label]');
    let chipTimer, chipHide;
    const setChip = (i) => {
      if (!chip) return;
      chip.classList.toggle('is-visible', i > 0);
      // On phones the chip would sit over body text: announce the chapter, then get out of the way.
      clearTimeout(chipHide);
      if (isMobile() && i > 0) chipHide = setTimeout(() => chip.classList.remove('is-visible'), 2600);
      if (chipLabel.textContent === chapters[i].dataset.chapter) return;
      clearTimeout(chipTimer);
      chip.classList.add('is-swapping');
      chipTimer = setTimeout(() => {
        chipNum.textContent = String(i).padStart(2, '0');
        chipLabel.textContent = chapters[i].dataset.chapter;
        chip.classList.remove('is-swapping');
        chip.classList.add('is-entering');
        requestAnimationFrame(() => requestAnimationFrame(() => chip.classList.remove('is-entering')));
      }, reduceMotion ? 0 : 260);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        const i = chapters.indexOf(e.target);
        items.forEach((li, j) => li.classList.toggle('is-active', j === i));
        railEl.classList.toggle('is-visible', i > 0);
        setChip(i);
        const id = e.target.id;
        navLinks.forEach((a) => a.classList.toggle('is-active', a.getAttribute('href') === `#${id}`));
      });
    }, { rootMargin: '-50% 0px -50% 0px' });
    chapters.forEach((c) => io.observe(c));
  }

  /* ------------------------------------------------------------------
   * Reveal + counters + quality steps (IntersectionObserver only)
   * ------------------------------------------------------------------ */
  function reveals() {
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        e.target.classList.add('is-in');
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -12% 0px', threshold: 0.05 });
    $$('[data-reveal]').forEach((el) => io.observe(el));
  }

  function counters() {
    const fmt = (v, d) => v.toLocaleString('en-US', { minimumFractionDigits: d, maximumFractionDigits: d });
    const run = (el) => {
      const target = parseFloat(el.dataset.count);
      const dec = parseInt(el.dataset.decimals || '0', 10);
      if (reduceMotion) { el.textContent = fmt(target, dec); return; }
      const dur = 1900;
      const t0 = performance.now();
      const tick = (now) => {
        const p = clamp((now - t0) / dur);
        const eased = p === 1 ? 1 : 1 - Math.pow(2, -10 * p);
        el.textContent = fmt(target * eased, dec);
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    };
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => { if (e.isIntersecting) { run(e.target); io.unobserve(e.target); } });
    }, { threshold: 0.6 });
    $$('[data-count]').forEach((el) => io.observe(el));
  }

  function qualitySteps() {
    const steps = $$('[data-step]');
    const out = $('[data-step-current]');
    if (!steps.length) return;
    const io = new IntersectionObserver((entries) => {
      entries.forEach((e) => {
        if (!e.isIntersecting) return;
        steps.forEach((s) => s.classList.toggle('is-active', s === e.target));
        if (out) out.textContent = e.target.dataset.step;
      });
    }, { rootMargin: '-45% 0px -45% 0px' });
    steps.forEach((s) => io.observe(s));
    steps[0].classList.add('is-active');
  }

  /* ------------------------------------------------------------------
   * Scroll-driven modules
   * ------------------------------------------------------------------ */
  const modules = [];
  function addModule(el, update) {
    const mod = { el, update, visible: false };
    modules.push(mod);
    new IntersectionObserver(([e]) => { mod.visible = e.isIntersecting; if (mod.visible) requestTick(); }, { rootMargin: '20% 0px' }).observe(el);
    return mod;
  }

  // Word-by-word illumination of the "who we are" statement
  function wordReveal() {
    const el = $('[data-words]');
    if (!el) return;
    const words = el.textContent.trim().split(/\s+/);
    el.textContent = '';
    const spans = words.map((w, i) => {
      const s = document.createElement('span');
      s.className = 'w';
      s.textContent = w;
      el.append(s, i < words.length - 1 ? ' ' : '');
      return s;
    });
    if (reduceMotion) return;
    let lastLit = -1;
    addModule(el, (vh) => {
      const r = el.getBoundingClientRect();
      const start = vh * 0.85;
      const end = vh * 0.4;
      const p = clamp((start - r.top) / (start - end + r.height * 0.6));
      const lit = Math.round(p * spans.length);
      if (lit === lastLit) return;
      spans.forEach((s, i) => s.classList.toggle('is-lit', i < lit));
      lastLit = lit;
    });
  }

  // Pinned horizontal portfolio track
  function horizontal() {
    const sec = $('[data-hscroll]');
    const track = $('[data-htrack]');
    const bar = $('[data-hprogress]');
    if (!sec || !track) return;
    let distance = 0;
    const layout = () => {
      // Pin only where a full-height scene fits: not on phones, not in short landscape viewports.
      const pinned = !reduceMotion && !isMobile() && innerHeight >= 620;
      sec.classList.toggle('is-static', !pinned);
      if (!pinned) { sec.style.height = ''; track.style.transform = ''; distance = 0; return; }
      distance = Math.max(0, track.scrollWidth - innerWidth);
      sec.style.height = `${innerHeight + distance}px`;
    };
    layout();
    addEventListener('resize', debounce(() => { layout(); requestTick(); }, 150));
    addModule(sec, () => {
      if (!distance) return;
      const r = sec.getBoundingClientRect();
      const p = clamp(-r.top / distance);
      track.style.transform = `translate3d(${(-p * distance).toFixed(1)}px,0,0)`;
      if (bar) bar.style.scale = `${p.toFixed(4)} 1`;
    });
  }

  // Parallax: whole element (hero card) and inner images inside bezels
  function parallax() {
    if (reduceMotion) return;
    $$('[data-parallax]').forEach((el) => {
      const f = parseFloat(el.dataset.parallax);
      addModule(el, () => { el.style.transform = `translate3d(0,${(-scrollY * f).toFixed(1)}px,0)`; });
    });
    $$('[data-parallax-inner]').forEach((img) => {
      const f = parseFloat(img.dataset.parallaxInner);
      const frame = img.parentElement;
      addModule(frame, (vh) => {
        const r = frame.getBoundingClientRect();
        const off = (r.top + r.height / 2 - vh / 2) * f;
        img.style.transform = `translate3d(0,${off.toFixed(1)}px,0)`;
      });
    });
  }

  let ticking = false;
  function requestTick() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(frame);
  }
  function frame() {
    ticking = false;
    const vh = innerHeight;
    const y = scrollY;
    navOnScroll(y);
    if (railFill) {
      const max = document.documentElement.scrollHeight - vh;
      railFill.style.scale = `1 ${clamp(y / max).toFixed(4)}`;
    }
    for (const m of modules) if (m.visible) m.update(vh);
  }

  /* ------------------------------------------------------------------
   * Canvas: DNA double helix (hero)
   * ------------------------------------------------------------------ */
  function helix() {
    const canvas = $('[data-helix]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let w = 0, h = 0, dpr = 1, running = false, t = 0, last = 0;
    let mx = 0, my = 0, tmx = 0, tmy = 0;

    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      const mobile = w < 768;
      const ax0 = mobile ? w * 0.1 : w * 0.38, ay0 = mobile ? h * 1.05 : h * 1.1;
      const ax1 = mobile ? w * 1.1 : w * 1.05, ay1 = mobile ? h * 0.05 : h * -0.1;
      const dx = ax1 - ax0, dy = ay1 - ay0;
      const len = Math.hypot(dx, dy);
      const nx = -dy / len, ny = dx / len;
      const R = Math.min(w, h) * (mobile ? 0.14 : 0.13);
      const N = mobile ? 34 : 52;
      const pts = [];
      for (let i = 0; i < N; i++) {
        const s = i / (N - 1);
        const cx = ax0 + dx * s + mx * 18 * (1 - s);
        const cy = ay0 + dy * s + my * 18 * s;
        const ph = i * 0.36 + t * 0.55 + mx * 0.6;
        const sn = Math.sin(ph), cs = Math.cos(ph);
        pts.push({
          a: { x: cx + nx * sn * R, y: cy + ny * sn * R, z: cs },
          b: { x: cx - nx * sn * R, y: cy - ny * sn * R, z: -cs },
          s,
        });
      }
      // edge fade so the helix dissolves into the frame
      const fade = (s) => Math.sin(Math.PI * clamp(s * 1.05));
      // rungs
      ctx.lineWidth = 1;
      for (const p of pts) {
        const f = fade(p.s);
        ctx.strokeStyle = `rgba(143,184,174,${(0.08 + 0.1 * (1 - Math.abs(p.a.z))) * f})`;
        ctx.beginPath(); ctx.moveTo(p.a.x, p.a.y); ctx.lineTo(p.b.x, p.b.y); ctx.stroke();
      }
      // backbones
      const backbone = (key, rgb) => {
        ctx.beginPath();
        pts.forEach((p, i) => (i ? ctx.lineTo(p[key].x, p[key].y) : ctx.moveTo(p[key].x, p[key].y)));
        ctx.strokeStyle = `rgba(${rgb},.16)`; ctx.lineWidth = 1.2; ctx.stroke();
      };
      backbone('a', '240,138,60');
      backbone('b', '233,230,222');
      // nucleotides, depth sorted
      const nodes = [];
      pts.forEach((p) => { nodes.push({ ...p.a, s: p.s, c: '240,138,60', glow: true }); nodes.push({ ...p.b, s: p.s, c: '233,230,222', glow: false }); });
      nodes.sort((m, n) => m.z - n.z);
      for (const n of nodes) {
        const depth = (n.z + 1) / 2;
        const r = 1.4 + depth * 3.6;
        const a = (0.18 + depth * 0.72) * fade(n.s);
        ctx.fillStyle = `rgba(${n.c},${a})`;
        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2); ctx.fill();
        if (n.glow && depth > 0.85) {
          ctx.fillStyle = `rgba(240,138,60,${0.12 * fade(n.s)})`;
          ctx.beginPath(); ctx.arc(n.x, n.y, r * 3.2, 0, Math.PI * 2); ctx.fill();
        }
      }
    };

    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now;
      t += dt;
      mx += (tmx - mx) * 0.05; my += (tmy - my) * 0.05;
      draw();
      requestAnimationFrame(loop);
    };

    size();
    addEventListener('resize', debounce(() => { size(); draw(); }, 150));
    if (reduceMotion) { draw(); return; }
    if (finePointer) {
      canvas.parentElement.addEventListener('pointermove', (e) => {
        tmx = (e.clientX / innerWidth) * 2 - 1;
        tmy = (e.clientY / innerHeight) * 2 - 1;
      }, { passive: true });
    }
    visibilityLoop(canvas, (on) => { running = on; if (on) { last = 0; requestAnimationFrame(loop); } });
  }

  /* ------------------------------------------------------------------
   * Canvas: dotted globe with supply arcs (footprint)
   * ------------------------------------------------------------------ */
  function globe() {
    const canvas = $('[data-globe]');
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const rad = Math.PI / 180;
    const vec = (lat, lon) => [Math.cos(lat * rad) * Math.sin(lon * rad), Math.sin(lat * rad), Math.cos(lat * rad) * Math.cos(lon * rad)];

    // Fibonacci sphere
    const N = 1400;
    const dots = [];
    const golden = Math.PI * (3 - Math.sqrt(5));
    for (let i = 0; i < N; i++) {
      const y = 1 - (i / (N - 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const th = golden * i;
      dots.push([Math.cos(th) * r, y, Math.sin(th) * r]);
    }

    // Hubs map to the region list order in the HTML
    const origin = { lat: 17.4, lon: 78.5 };
    const hubs = [
      { lat: 40.2, lon: -74.6 },
      { lat: 52.4, lon: 4.9 },
      { lat: 17.4, lon: 78.5 },
      { lat: 25.2, lon: 55.3 },
      { lat: -23.5, lon: -46.6 },
      { lat: 1.35, lon: 103.8 },
    ];
    const slerpArc = (a, b, steps = 48) => {
      const A = vec(a.lat, a.lon), B = vec(b.lat, b.lon);
      const dot = clamp(A[0] * B[0] + A[1] * B[1] + A[2] * B[2], -1, 1);
      const om = Math.acos(dot);
      const out = [];
      for (let i = 0; i <= steps; i++) {
        const s = i / steps;
        const k0 = Math.sin((1 - s) * om) / Math.sin(om), k1 = Math.sin(s * om) / Math.sin(om);
        const lift = 1 + 0.18 * Math.sin(Math.PI * s) * (om / Math.PI + 0.3);
        out.push([(A[0] * k0 + B[0] * k1) * lift, (A[1] * k0 + B[1] * k1) * lift, (A[2] * k0 + B[2] * k1) * lift]);
      }
      return out;
    };
    const arcs = hubs.map((h, i) => (i === 2 ? null : slerpArc(origin, h)));

    let w = 0, dpr = 1, rotY = -78 * rad, targetY = null, running = false, t = 0, last = 0, active = -1;
    const tilt = -0.32;
    const size = () => {
      dpr = Math.min(devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      canvas.width = w * dpr; canvas.height = w * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    const project = (p, R, c) => {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const x1 = p[0] * cy + p[2] * sy;
      const z1 = -p[0] * sy + p[2] * cy;
      const cx = Math.cos(tilt), sx = Math.sin(tilt);
      const y2 = p[1] * cx - z1 * sx;
      const z2 = p[1] * sx + z1 * cx;
      return { x: c + x1 * R, y: c - y2 * R, z: z2 };
    };

    const draw = () => {
      const c = w / 2, R = w * 0.42;
      ctx.clearRect(0, 0, w, w);
      // rim
      ctx.strokeStyle = 'rgba(143,184,174,.18)'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(c, c, R, 0, Math.PI * 2); ctx.stroke();
      // dots
      for (const d of dots) {
        const p = project(d, R, c);
        if (p.z < -0.05) continue;
        ctx.fillStyle = `rgba(233,230,222,${0.08 + p.z * 0.5})`;
        ctx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6);
      }
      // arcs with a travelling pulse
      arcs.forEach((arc, i) => {
        if (!arc) return;
        const hi = active === i;
        ctx.lineWidth = hi ? 1.8 : 1.1;
        for (let k = 1; k < arc.length; k++) {
          const a = project(arc[k - 1], R, c), b = project(arc[k], R, c);
          // hide segments occluded by the sphere
          const behind = (q) => q.z < 0 && Math.hypot(q.x - c, q.y - c) < R;
          if (behind(a) || behind(b)) continue;
          const s = k / arc.length;
          const pulse = Math.max(0, 1 - Math.abs(((t * 0.35 + i * 0.17) % 1.4) - s) * 6);
          const base = hi ? 0.65 : 0.28;
          ctx.strokeStyle = `rgba(240,138,60,${Math.min(1, base + pulse * 0.7)})`;
          ctx.beginPath(); ctx.moveTo(a.x, a.y); ctx.lineTo(b.x, b.y); ctx.stroke();
        }
      });
      // hubs
      hubs.forEach((h, i) => {
        const p = project(vec(h.lat, h.lon), R, c);
        if (p.z < 0) return;
        const hi = active === i;
        const ring = 6 + ((t * 0.9 + i * 0.3) % 1) * 14;
        ctx.strokeStyle = `rgba(240,138,60,${(1 - ((t * 0.9 + i * 0.3) % 1)) * 0.6})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, ring, 0, Math.PI * 2); ctx.stroke();
        ctx.fillStyle = hi ? '#f6b27a' : '#f08a3c';
        ctx.beginPath(); ctx.arc(p.x, p.y, hi ? 5 : 3.5, 0, Math.PI * 2); ctx.fill();
      });
    };

    const loop = (now) => {
      if (!running) return;
      const dt = Math.min(0.05, (now - (last || now)) / 1000);
      last = now; t += dt;
      if (targetY === null) rotY += dt * 0.12;
      else {
        let diff = ((targetY - rotY + Math.PI) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2) - Math.PI;
        rotY += diff * Math.min(1, dt * 3.2);
      }
      draw();
      requestAnimationFrame(loop);
    };

    // Region list drives the globe
    $$('[data-region]').forEach((li) => {
      const i = parseInt(li.dataset.region, 10);
      const on = () => { active = i; targetY = -hubs[i].lon * rad; $$('[data-region]').forEach((x) => x.classList.toggle('is-active', x === li)); if (reduceMotion) { rotY = targetY; draw(); } };
      const off = () => { active = -1; targetY = null; li.classList.remove('is-active'); };
      li.tabIndex = 0;
      li.addEventListener('pointerenter', on);
      li.addEventListener('focus', on);
      li.addEventListener('pointerleave', off);
      li.addEventListener('blur', off);
    });

    size();
    addEventListener('resize', debounce(() => { size(); draw(); }, 150));
    draw();
    if (reduceMotion) return;
    visibilityLoop(canvas, (on) => { running = on; if (on) { last = 0; requestAnimationFrame(loop); } });
  }

  /* ------------------------------------------------------------------
   * Magnetic buttons (fine pointers only)
   * ------------------------------------------------------------------ */
  function magnetic() {
    if (!finePointer || reduceMotion) return;
    $$('.magnetic').forEach((el) => {
      el.addEventListener('pointermove', (e) => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left - r.width / 2) * 0.18;
        const y = (e.clientY - r.top - r.height / 2) * 0.3;
        el.style.translate = `${x.toFixed(1)}px ${y.toFixed(1)}px`;
      });
      el.addEventListener('pointerleave', () => { el.style.translate = ''; });
    });
  }

  /* ------------------------------------------------------------------
   * Hero instrument: hairline crosshair that trails the pointer
   * ------------------------------------------------------------------ */
  function instrument() {
    const el = $('[data-instrument]');
    if (!el || !finePointer || reduceMotion) return;
    const hero = el.parentElement;
    const ix = $('[data-ix]', el), iy = $('[data-iy]', el), ir = $('[data-ir]', el), read = $('[data-iread]', el);
    let tx = 0, ty = 0, x = 0, y = 0, w = 1, h = 1, raf = 0;
    const step = () => {
      x += (tx - x) * 0.18; y += (ty - y) * 0.18;
      ix.style.transform = `translate3d(0,${y.toFixed(1)}px,0)`;
      iy.style.transform = `translate3d(${x.toFixed(1)}px,0,0)`;
      ir.style.transform = `translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0)`;
      read.style.transform = `translate3d(${(x + 18).toFixed(1)}px,${(y + 18).toFixed(1)}px,0)`;
      read.textContent = `X ${(x / w).toFixed(3)}   Y ${(1 - y / h).toFixed(3)}`;
      raf = Math.abs(tx - x) + Math.abs(ty - y) > 0.3 ? requestAnimationFrame(step) : 0;
    };
    hero.addEventListener('pointerenter', (e) => {
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height; x = tx = e.clientX - r.left; y = ty = e.clientY - r.top;
      el.classList.add('is-on');
    });
    hero.addEventListener('pointermove', (e) => {
      const r = hero.getBoundingClientRect();
      w = r.width; h = r.height; tx = e.clientX - r.left; ty = e.clientY - r.top;
      if (!raf) raf = requestAnimationFrame(step);
    }, { passive: true });
    hero.addEventListener('pointerleave', () => el.classList.remove('is-on'));
    hero.addEventListener('pointerdown', () => el.classList.add('is-press'));
    addEventListener('pointerup', () => el.classList.remove('is-press'));
  }

  /* ------------------------------------------------------------------
   * Product finder. SAMPLE DATA for design purposes: replace with the
   * real catalogue (ideally fetched from a CMS/PIM endpoint).
   * ------------------------------------------------------------------ */
  const CATALOGUE = [
    { name: 'Adapalene', form: 'Topical gel', str: '0.1%, 0.3%', route: 'Topical', area: 'Dermatology', markets: ['US', 'EU', 'India'] },
    { name: 'Clobetasol propionate', form: 'Cream, ointment', str: '0.05%', route: 'Topical', area: 'Dermatology', markets: ['US', 'India', 'EM'] },
    { name: 'Bortezomib', form: 'Powder for injection', str: '3.5 mg vial', route: 'IV, subcutaneous', area: 'Oncology', markets: ['US', 'EU', 'EM'] },
    { name: 'Imatinib', form: 'Film-coated tablet', str: '100 mg, 400 mg', route: 'Oral', area: 'Oncology', markets: ['EU', 'India', 'EM'] },
    { name: 'Capecitabine', form: 'Film-coated tablet', str: '150 mg, 500 mg', route: 'Oral', area: 'Oncology', markets: ['US', 'EU', 'India'] },
    { name: 'Atorvastatin', form: 'Film-coated tablet', str: '10, 20, 40, 80 mg', route: 'Oral', area: 'Cardiometabolic', markets: ['US', 'EU', 'India', 'EM'] },
    { name: 'Telmisartan', form: 'Tablet', str: '20, 40, 80 mg', route: 'Oral', area: 'Cardiometabolic', markets: ['India', 'EM'] },
    { name: 'Metformin', form: 'Extended-release tablet', str: '500 mg, 1000 mg', route: 'Oral', area: 'Cardiometabolic', markets: ['US', 'India', 'EM'] },
    { name: 'Levetiracetam', form: 'Tablet, oral solution', str: '250 to 1000 mg; 100 mg/mL', route: 'Oral', area: 'Neuroscience', markets: ['US', 'EU', 'India'] },
    { name: 'Escitalopram', form: 'Film-coated tablet', str: '5, 10, 20 mg', route: 'Oral', area: 'Neuroscience', markets: ['US', 'EU', 'EM'] },
    { name: 'Progesterone', form: 'Soft capsule', str: '100 mg, 200 mg', route: 'Oral, vaginal', area: "Women's health", markets: ['EU', 'India', 'EM'] },
    { name: 'Latanoprost', form: 'Eye drops, preservative-free', str: '0.005%', route: 'Ophthalmic', area: 'Ophthalmology', markets: ['US', 'EU'] },
    { name: 'Timolol', form: 'Eye drops', str: '0.25%, 0.5%', route: 'Ophthalmic', area: 'Ophthalmology', markets: ['India', 'EM'] },
    { name: 'Insulin glargine', form: 'Prefilled pen', str: '100 U/mL', route: 'Subcutaneous', area: 'Biosimilars', markets: ['EU', 'India', 'EM'] },
    { name: 'Trastuzumab', form: 'Powder for infusion', str: '150 mg, 440 mg vial', route: 'IV', area: 'Biosimilars', markets: ['India', 'EM'] },
    { name: 'Budesonide / formoterol', form: 'Dry powder inhaler', str: '160/4.5 mcg', route: 'Inhaled', area: 'Respiratory', markets: ['EU', 'India', 'EM'] },
  ];

  function finder() {
    const list = $('[data-finder-list]');
    if (!list) return;
    const q = $('[data-finder-q]');
    const seg = $('[data-finder-area]');
    const thumb = $('.seg__thumb', seg);
    const areaBtns = $$('button', seg);
    const marketBtns = $$('[data-finder-market] button');
    const count = $('[data-finder-count]');
    const empty = $('[data-finder-empty]');
    const reset = $('[data-finder-reset]');
    const detail = $('.finder__detail');
    const d = {
      area: $('[data-d-area]'), name: $('[data-d-name]'), form: $('[data-d-form]'),
      str: $('[data-d-str]'), route: $('[data-d-route]'), markets: $('[data-d-markets]'),
    };
    const state = { q: '', area: 'all', markets: new Set(), selected: null };

    const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    const highlight = (text, term) => {
      // Builds nodes, never HTML strings: the query is user input.
      const frag = document.createDocumentFragment();
      if (!term) { frag.append(text); return frag; }
      const i = norm(text).indexOf(term);
      if (i < 0) { frag.append(text); return frag; }
      const m = document.createElement('mark');
      m.textContent = text.slice(i, i + term.length);
      frag.append(text.slice(0, i), m, text.slice(i + term.length));
      return frag;
    };

    const moveThumb = () => {
      const on = areaBtns.find((b) => b.getAttribute('aria-checked') === 'true');
      if (!on) return;
      thumb.style.setProperty('--x', `${on.offsetLeft}px`);
      thumb.style.setProperty('--w', `${on.offsetWidth}px`);
    };

    const show = (p) => {
      state.selected = p.name;
      $$('.finder__row', list).forEach((r) => r.setAttribute('aria-selected', String(r.dataset.name === p.name)));
      const fill = () => {
        d.area.textContent = p.area;
        d.name.textContent = p.name;
        d.form.textContent = p.form;
        d.str.textContent = p.str;
        d.route.textContent = p.route;
        d.markets.replaceChildren(...p.markets.map((m) => {
          const s = document.createElement('span');
          s.textContent = m === 'EM' ? 'Emerging' : m;
          return s;
        }));
      };
      if (reduceMotion) { fill(); return; }
      detail.classList.add('is-swapping');
      setTimeout(() => { fill(); detail.classList.remove('is-swapping'); }, 220);
    };

    const render = () => {
      const term = norm(state.q.trim());
      const rows = CATALOGUE.filter((p) =>
        (state.area === 'all' || p.area === state.area) &&
        [...state.markets].every((m) => p.markets.includes(m)) &&
        (!term || norm(`${p.name} ${p.form} ${p.area}`).includes(term)));

      list.replaceChildren(...rows.map((p, i) => {
        const li = document.createElement('li');
        li.style.setProperty('--i', String(Math.min(i, 10)));
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'finder__row';
        btn.dataset.name = p.name;
        btn.setAttribute('aria-selected', String(p.name === state.selected));
        const idx = document.createElement('span');
        idx.className = 'finder__idx';
        idx.textContent = String(i + 1).padStart(2, '0');
        const mol = document.createElement('span');
        mol.className = 'finder__mol';
        const b = document.createElement('b');
        b.append(highlight(p.name, term));
        const f = document.createElement('span');
        f.append(highlight(p.form, term));
        mol.append(b, f);
        const tag = document.createElement('span');
        tag.className = 'finder__tag';
        tag.textContent = p.area;
        btn.append(idx, mol, tag);
        btn.addEventListener('click', () => {
          show(p);
          // Single-column layouts put the detail card below the whole list: bring it into view.
          if (matchMedia('(max-width: 900px)').matches) detail.scrollIntoView({ block: 'nearest', behavior: reduceMotion ? 'auto' : 'smooth' });
        });
        li.append(btn);
        return li;
      }));

      count.textContent = `${rows.length} ${rows.length === 1 ? 'result' : 'results'}`;
      empty.hidden = rows.length > 0;
      reset.hidden = !(state.q || state.area !== 'all' || state.markets.size);
      if (rows.length && !rows.some((p) => p.name === state.selected)) show(rows[0]);
    };

    let qTimer;
    q.addEventListener('input', () => { clearTimeout(qTimer); qTimer = setTimeout(() => { state.q = q.value; render(); }, 120); });
    areaBtns.forEach((b) => b.addEventListener('click', () => {
      areaBtns.forEach((x) => x.setAttribute('aria-checked', String(x === b)));
      state.area = b.dataset.value;
      moveThumb();
      render();
    }));
    // Arrow keys move between radio options, per the ARIA radiogroup pattern
    seg.addEventListener('keydown', (e) => {
      if (!['ArrowLeft', 'ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      const i = areaBtns.findIndex((b) => b.getAttribute('aria-checked') === 'true');
      const next = areaBtns[(i + (e.key === 'ArrowRight' ? 1 : -1) + areaBtns.length) % areaBtns.length];
      next.click(); next.focus();
    });
    marketBtns.forEach((b) => b.addEventListener('click', () => {
      const on = b.getAttribute('aria-pressed') !== 'true';
      b.setAttribute('aria-pressed', String(on));
      if (on) state.markets.add(b.dataset.value); else state.markets.delete(b.dataset.value);
      render();
    }));
    reset.addEventListener('click', () => {
      q.value = ''; state.q = ''; state.area = 'all'; state.markets.clear();
      areaBtns.forEach((x) => x.setAttribute('aria-checked', String(x.dataset.value === 'all')));
      marketBtns.forEach((x) => x.setAttribute('aria-pressed', 'false'));
      moveThumb(); render(); q.focus();
    });
    // "/" focuses search unless the user is typing elsewhere
    addEventListener('keydown', (e) => {
      if (e.key !== '/' || e.target.closest('input, textarea, select')) return;
      const r = list.closest('section').getBoundingClientRect();
      if (r.top < innerHeight && r.bottom > 0) { e.preventDefault(); q.focus(); }
    });
    addEventListener('resize', debounce(moveThumb, 100));
    document.fonts?.ready.then(moveThumb);

    moveThumb();
    render();
  }

  /* ------------------------------------------------------------------
   * Helpers
   * ------------------------------------------------------------------ */
  function debounce(fn, ms) {
    let id;
    return (...a) => { clearTimeout(id); id = setTimeout(() => fn(...a), ms); };
  }
  // Runs a canvas loop only while on screen and while the tab is visible
  function visibilityLoop(el, setRunning) {
    let inView = false;
    const apply = () => setRunning(inView && !document.hidden);
    new IntersectionObserver(([e]) => { inView = e.isIntersecting; apply(); }).observe(el);
    document.addEventListener('visibilitychange', apply);
  }

  /* ------------------------------------------------------------------
   * Boot
   * ------------------------------------------------------------------ */
  const year = $('[data-year]');
  if (year) year.textContent = String(new Date().getFullYear());

  preloader();
  menu();
  navTheme();
  rail();
  reveals();
  counters();
  qualitySteps();
  wordReveal();
  horizontal();
  parallax();
  helix();
  globe();
  magnetic();
  instrument();
  finder();

  addEventListener('scroll', requestTick, { passive: true });
  addEventListener('resize', requestTick, { passive: true });
  requestTick();
})();
