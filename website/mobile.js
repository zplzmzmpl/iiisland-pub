'use strict';
function startMobileShowcase({ phone, tracks, islandPath, advance }) {
  const $ = (s, r = document) => r.querySelector(s),
    all = (s, r = document) => [...r.querySelectorAll(s)],
    set = (e, v) => {
      if (e.textContent !== v) e.textContent = v;
    },
    clip = (x) => Math.max(0, Math.min(1, x)),
    ease = (x) => x * x * (3 - 2 * x),
    step = (x, a, b) => ease(clip((x - a) / (b - a))),
    range = (x, a, b, c, d) => step(x, a, b) - step(x, c, d),
    lerp = (a, b, x) => a + (b - a) * x;
  // Same mass, stiffness and damping as the desktop spring, evaluated at loop time.
  const spring = (t) => {
    if (t <= 0) return 0;
    if (t > 0.75) return 1;
    const w = Math.sqrt(76);
    return 1 - Math.exp(-12 * t) * (Math.cos(t * w) + (12 / w) * Math.sin(t * w));
  };

  // Keep one copy of the controls in the markup, without any simulated buttons in the tab order.
  const parts = all('.paper .art, .paper .details');
  for (const panel of all('.lockcard, .finishes .mask')) {
    panel.append(...parts.map(part => part.cloneNode(true)));
  }

  // Every drawing uses a 390-unit coordinate system. Keep text and pointer paths in sync.
  const size = new ResizeObserver((entries) => {
    for (const { target, contentRect } of entries)
      if (contentRect.width) $('.mock', target).style.transform = 'scale(' + contentRect.width / 390 + ')';
  });
  for (const frame of all('.desktop')) size.observe(frame);
  function mark(e, x, y, opacity = 1) {
    e.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0)';
    e.style.opacity = opacity;
  }

  function bars(el, t) {
    all(':scope > .scene-caption .meter b,:scope > .frame .meter b', el).forEach((b, i) => {
      b.style.transform =
        'scaleY(' + (0.24 + 0.76 * Math.abs(Math.sin(t * 4 + i * 1.16) * Math.cos(t * 2 + i * 2.7))) + ')';
    });
  }
  function path(el, t, points, alpha) {
    let x = points[0][1],
      y = points[0][2];
    for (let i = 1; i < points.length; i++) {
      let [a, b, c] = points[i],
        f = step(t, points[i - 1][0], a);
      x = lerp(x, b, f);
      y = lerp(y, c, f);
    }
    mark($('.cursor', el), x, y, alpha);
    const g = $('.island-surface,.lockcard', el);
    if (g && (el.lightX !== x || el.lightY !== y || el.lightAlpha !== alpha)) {
      const r = $('.mock', el).getBoundingClientRect();
      el.lightX = x;
      el.lightY = y;
      el.lightAlpha = alpha;
      g.dispatchEvent(
        new CustomEvent('glint', {
          detail: alpha > 0.3 ? [r.x + (x * r.width) / 390, r.y + (y * r.width) / 390] : [-1000, -1000]
        })
      );
    }
  }
  const fmt = (s) => Math.floor(s / 60) + ':' + String(Math.floor(s % 60)).padStart(2, '0');
  function lines(el, arr, u) {
    const [a, b] = el.children,
      i = Math.floor(u) % arr.length,
      f = step(u % 1, 0.82, 1);
    set(a, arr[i]);
    set(b, arr[(i + 1) % arr.length]);
    mark(a, 0, -19 * f, 1 - f);
    mark(b, 0, 19 * (1 - f), f);
  }
  function record(el, i, t, played, shift = 1) {
    const tr = tracks[i],
      info = $('.info', el);
    set($('strong', info), tr.title);
    set($('.artist', info), tr.artist);
    lines($('.words', el), tr.lines, t);
    set($('.time', el), fmt(played));
    set($('.duration', el), fmt(tr.duration));
    $('.track b', el).style.width = (100 * played) / tr.duration + '%';
    info.style.opacity = shift;
    info.style.transform = 'translateY(' + (1 - shift) * 5 + 'px)';
    $('.art img:first-child', el).style.opacity = 0.3 + 0.7 * shift;
  }

  // Use the desktop contour with the phone cover, spectrum and controls.
  function morph(el, q) {
    const isl = $('.island', el),
      lens = $('.island-surface', isl),
      a = $('.art', isl),
      s = 21 + 55 * q;
    if (el.lastQ === q) return;
    el.lastQ = q;
    const h = 36 + 124 * q;
    $('.mask', isl).style.clipPath = 'path("' + islandPath(q, 190, 1, h) + '")';
    const curve = 14 + 10 * q;
    lens.style.width = 248 + 94 * q + 'px';
    lens.style.height = h + 'px';
    lens.style.setProperty('--shoulder', 6 + 13 * q + 'px');
    lens.style.borderRadius = '0 0 ' + curve + 'px ' + curve + 'px';
    a.style.width = s + 'px';
    a.style.left = 75 - 37 * q + 'px';
    a.style.top = 7.5 + 14.5 * q + 'px';
    $('.art img+img', isl).style.opacity = step(q, 0.48, 0.98);
    $('.details', isl).style.opacity = step(q, 0.32, 0.96);
    $('.details', isl).style.transform = 'scale(' + (0.92 + 0.08 * q) + ')';
    $('.details', isl).style.transformOrigin = '190px 0';
    $('.meter', isl).style.opacity = 1 - step(q, 0, 0.31);
  }
  function cap(el, txt, alpha) {
    const elem = $('.scene-caption span', el);
    set(elem, txt);
    elem.style.opacity = alpha;
    elem.style.transform = 'translateY(' + (1 - alpha) * 3 + 'px)';
  }
  function click(el, t, at) {
    const z = range(t - at, -0.2, 0, 0.07, 0.24),
      item = $('.next', el);
    item.style.background = 'rgba(132,151,189,' + z * 0.53 + ')';
    item.style.transform = 'scale(' + (1 - z * 0.16) + ')';
  }

  // The pointer first hovers, then changes tracks and returns to the document.
  function writing(el, t) {
    const q = spring(t - 1.44) - spring(t - 5.8),
      next = t >= 3.52 && t < 6.2,
      alpha = step(Math.abs(t - 3.52), 0, 0.21);
    morph(el, q);
    bars(el, t);
    click(el, t, 3.5);
    record(el, next ? 1 : 0, next ? (t - 3.52) / 2 : 2 + t / 1.9, next ? t - 3.52 : 84 + t, alpha);
    path(
      el,
      t,
      [
        [0.45, 263, 333],
        [1.14, 289, 18],
        [1.87, 289, 18],
        [2.42, 299, 106],
        [3.25, 132, 126],
        [3.83, 132, 126],
        [4.91, 140, 124],
        [5.78, 262, 330],
        [7.2, 263, 333]
      ],
      range(t, 0.28, 0.58, 5.97, 6.32)
    );
    $('.caret', el).style.opacity = 0.48 + 0.52 * Math.cos((2 * Math.PI * t) / 0.8);
    const txt =
      t < 1.55 || t >= 5.98
        ? '收起时，只占菜单栏的一小段。'
        : t < 3.52
          ? '指针停在顶部，播放面板展开。'
          : '换了首歌，文稿还在眼前。';
    cap(el, txt, step(Math.min(...[1.55, 3.52, 5.98].map((v) => Math.abs(v - t))), 0, 0.23));
  }

  function lyrics(el, t) {
    const box = $('.capsule', el),
      dock = $('.lyric-island', el),
      drag = range(t, 1.2, 2.61, 7.85, 8.8),
      inside = range(t, 4.6, 5.24, 7.67, 8.28),
      ix = 84 + 44 * drag,
      iy = 81 + 132 * drag;
    const x = lerp(ix, 84, inside),
      y = lerp(iy, -4, inside);
    if (el.lastY !== y) {
      mark(box, x, y, 1 - step(inside, 0.55, 0.94));
      dock.style.width = 210 + 92 * inside + 'px';
      $('.words', dock).style.opacity = step(inside, 0.7, 1);
      el.lastY = y;
    }
    bars(el, t);
    const u = t / 2.3;
    for (const word of all('.words', el)) lines(word, tracks[0].lines, u);
    path(
      el,
      t,
      [
        [0.12, 326, 220],
        [0.95, 281, 108],
        [1.2, 250, 107],
        [2.61, 325, 240],
        [2.95, 325, 240],
        [3.77, 342, 286]
      ],
      range(t, 0.26, 0.78, 3.03, 3.67)
    );
    cap(
      el,
      t < 4.93 || t > 8 ? '独立胶囊，拖到喜欢的位置。' : '岛内歌词，随音乐逐句滚动。',
      step(Math.min(Math.abs(t - 4.93), Math.abs(t - 8)), 0, 0.2)
    );
  }

  function lock(el, t) {
    const card = $('.lockcard', el),
      i = t >= 3.62 ? 2 : 0,
      appear = spring(t - 0.1) - spring(t - 6.55),
      f = step(Math.abs(t - 3.62), 0, 0.2);
    if (el.lastF !== appear) {
      card.style.transform = 'translateY(' + (1 - appear) * 31 + 'px) scale(' + (0.935 + 0.065 * appear) + ')';
      card.style.opacity = clip(appear);
      el.lastF = appear;
    }
    record(card, i, i ? (t - 3.62) / 1.88 : 2 + t / 1.65, i ? t - 3.62 : 86 + t, f);
    path(
      el,
      t,
      [
        [2.14, 311, 419],
        [3.32, 138, 334],
        [3.92, 138, 334],
        [4.92, 311, 419]
      ],
      range(t, 2.1, 2.43, 4.35, 4.93)
    );
    click(card, t, 3.62);
  }

  function appearance(el, t) {
    const v = range(t, 2.12, 3.05, 5.18, 6.11),
      glass = $('.island-surface', el);
    morph(el, 1);
    record(el, 0, 2 + t / 1.7, 84 + t);
    bars(el, t);
    if (v === el.lastV) return;
    el.lastV = v;

    glass.style.background =
      'linear-gradient(rgba(0,0,0,' + v + '),rgba(0,0,0,' + v + ')),rgba(242,250,255,.64)';
    glass.style.borderColor = 'rgba(255,255,255,' + (0.7 - 0.68 * v) + ')';
    glass.style.boxShadow = 'inset 0 -1px 2px rgba(255,255,255,' + (0.6 - 0.6 * v) + ')';
    const ref = $('.refraction', glass);
    if (ref) ref.style.opacity = 0.87 * (1 - v);
    const channel = Math.round(19 + 236 * v);
    $('.island', el).style.color = 'rgb(' + channel + ',' + (channel + 4) + ',' + (channel + 13) + ')';
    $('.track', el).style.background = v > 0.5 ? '#ffffff6a' : '#07163031';
    cap(el, v > 0.5 ? '经典黑' : '液态玻璃', 0.1 + 0.9 * Math.abs(v * 2 - 1));
  }
  // Seconds on the local clock, and the representative frame for reduced motion.
  const scenes = [
    ['.day', writing, 7.2, 2.62],
    ['.sync', lyrics, 9.2, 3.85],
    ['.night', lock, 7.6, 2],
    ['.style', appearance, 6.8, 1]
  ].map(([selector, draw, period, still]) => {
    const el = $(selector);
    return { el, draw, period, still, elapsed: 0, frame: $('.frame', el), visible: false };
  });
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const button = $('#motion'),
    dialog = $('#screenshots'),
    gallery = $('#gallery');
  let paused = reduced.matches,
    last = 0,
    raf = 0,
    timer = 0,
    deckVisible = false,
    browsing = false;
  const playing = () => phone.matches && !document.hidden && !dialog.open && !paused;
  function tick(now) {
    raf = 0;
    if (!playing()) return;
    const delta = last ? Math.min(0.1, (now - last) / 1000) : 0;
    last = now;
    for (const scene of scenes) {
      if (!scene.visible) continue;
      scene.elapsed = (scene.elapsed + delta) % scene.period;
      scene.draw(scene.el, scene.elapsed);
    }
    raf = requestAnimationFrame(tick);
  }
  // Use a timer for the deck alone, with no frame loop while the scenes are off screen.
  function schedule() {
    cancelAnimationFrame(raf);
    clearInterval(timer);
    last = 0;
    const auto = playing() && deckVisible && !browsing;
    $('.caption', gallery).setAttribute('aria-live', auto ? 'off' : 'polite');
    if (!playing()) return;
    if (auto) timer = setInterval(() => { if (playing()) advance(); }, 4500);
    if (scenes.some((s) => s.visible)) raf = requestAnimationFrame(tick);
  }
  function updateButton() {
    button.setAttribute('aria-label', paused ? '播放所有演示' : '暂停所有演示');
    $('use', button).setAttribute('href', paused ? '#play' : '#pause');
  }
  function reset() {
    paused = reduced.matches;
    for (const s of scenes) {
      s.elapsed = paused ? s.still : 0;
      s.draw(s.el, s.elapsed);
    }
    updateButton();
    schedule();
  }
  button.onclick = () => {
    paused = !paused;
    if (!paused) browsing = false;
    updateButton();
    schedule();
  };
  // Keep a manually selected screenshot still, including after closing its enlarged view.
  function browse() {
    if (!phone.matches || browsing) return;
    browsing = true;
    schedule();
  }
  for (const type of ['focusin', 'click', 'keydown']) gallery.addEventListener(type, browse);
  // A vertical scroll across the deck must not count as manual navigation.
  gallery.addEventListener('pointerdown', () => clearInterval(timer));
  gallery.addEventListener('pointercancel', schedule);
  gallery.addEventListener('pointerup', browse);
  const observer = new IntersectionObserver(
    (entries) => {
      for (const e of entries) {
        if (e.target === gallery) deckVisible = e.intersectionRatio >= 0.5;
        else scenes.find((s) => s.frame === e.target).visible = e.intersectionRatio >= 0.14;
      }
      schedule();
    },
    { threshold: [0, 0.14, 0.5] }
  );
  for (const s of scenes) observer.observe(s.frame);
  observer.observe(gallery);
  new MutationObserver(schedule).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  reduced.addEventListener('change', reset);
  phone.addEventListener('change', schedule);
  document.addEventListener('visibilitychange', schedule);
  reset();

  // Preserve links into desktop sections when opened from a phone.
  function followHash() {
    const scene = {
      '#demo': '.day',
      '#focus': '.day',
      '#experience': '.sync',
      '#lock': '.night',
      '#customize': '.style'
    }[location.hash];
    if (phone.matches && scene) $(scene).scrollIntoView({ behavior: 'instant' });
  }
  window.addEventListener('hashchange', followHash);
  followHash();

  const address = $('link[rel="canonical"]').href;
  const copy = $('#copy span');
  let feedback;
  $('#copy').onclick = async () => {
    clearTimeout(feedback);
    try {
      await navigator.clipboard.writeText(address);
      set(copy, '官网链接已复制');
      feedback = setTimeout(() => set(copy, '复制官网链接'), 1800);
    } catch {
      set(copy, address);
      copy.style.userSelect = 'text';
      const range = document.createRange();
      range.selectNodeContents(copy);
      getSelection().removeAllRanges();
      getSelection().addRange(range);
    }
  };
}
