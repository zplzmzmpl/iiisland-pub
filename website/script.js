function startDesktop(phone, tracks, islandPath) {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];
  const clamp = (n, min, max) => Math.max(min, Math.min(n, max));
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const nav = $('.nav');
  function menu(open) {
    nav.toggleAttribute('data-open', open);
    $('.menu-toggle').setAttribute('aria-expanded', open);
  }
  $('.menu-toggle').onclick = () => menu(!nav.hasAttribute('data-open'));
  document.addEventListener('click', e => {
    if (!e.target.closest('.menu-toggle')) menu(false);
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && nav.hasAttribute('data-open')) {
      menu(false);
      $('.menu-toggle').focus();
    }
  });

  // One silent timeline across desktop, lyric placement and lock screen.
  let index = 0, time = 86, playing = !reduced.matches;
  const offsets = tracks.map(() => 0);
  const clock = n => Math.floor(n/60) + ':' + String(Math.floor(n%60)).padStart(2,'0');
  const panel = $('#hero-panel');
  const fields = {};
  for (const node of all('[data-field]')) (fields[node.dataset.field] ??= []).push(node);
  function write(key, value) {
    fields[key].forEach(node => {if (node.textContent !== value) node.textContent = value;});
  }
  function fill(range) {
    range.style.setProperty('--fill', range.value / range.max * 100 + '%');
  }
  function updateLine() {
    const track = tracks[index];
    const position = Math.max(0,time + offsets[index]/1000);
    write('line', track.lines[Math.floor(position / 8) % track.lines.length]);
  }
  function updateTime() {
    updateLine();
    const track = tracks[index];
    write('time', clock(time));
    for (const seek of all('.seek')) {
      seek.max = track.duration;
      seek.value = Math.floor(time);
      seek.setAttribute('aria-valuetext', clock(time) + '，共 ' + clock(track.duration));
      fill(seek);
    }
  }
  function change(delta) {
    index = (index + tracks.length + delta) % tracks.length;
    if (delta) time = 0;
    const track = tracks[index];
    write('title', track.title);
    write('artist', track.artist);
    write('duration', clock(track.duration));
    $('output').value = offsets[index] + ' ms';
    updateTime();
  }
  function play(on) {
    playing = on;
    document.body.classList.toggle('paused', !on);
    all('[data-control=play]').forEach(btn => {
      btn.setAttribute('aria-label', on ? '暂停演示' : '播放演示');
      btn.querySelector('use').setAttribute('href', on ? '#pause' : '#play');
    });
  }
  for (const button of all('[data-control]')) {
    button.onclick = () => {
      const action = button.dataset.control;
      if (action === 'play') play(!playing);
      else change(action === 'next' ? 1 : -1);
    };
  }
  for (const seek of all('.seek')) {
    seek.oninput = () => { time = Number(seek.value); updateTime(); };
  }
  play(playing);
  change(0);
  setInterval(() => {
    if (phone.matches || !playing || document.hidden || $('.seek:active')) return;
    time = Math.round(time*10 + 1) / 10;
    if (time >= tracks[index].duration) change(1);
    else if (Number.isInteger(time)) updateTime();
    else updateLine();
  }, 100);

  // The same native spring drives the interactive desktop and the screenshot.
  // Preserve velocity on a change of direction. No frames run while at rest.
  function spring(draw) {
    const omega = Math.sqrt(220 - 12 * 12);
    let progress = 0, velocity = 0, target = 0, frame, previousTime;
    function advance(now) {
      const dt = Math.max(0,now-previousTime)/1000;
      previousTime = now;
      const x = progress-target, b = (velocity+12*x)/omega;
      const decay = Math.exp(-12*dt), c = Math.cos(omega*dt), s = Math.sin(omega*dt);
      progress = target + decay*(x*c + b*s);
      velocity = decay*(velocity*c - (12*b + omega*x)*s);
      if (reduced.matches || (Math.abs(progress-target)<.001 && Math.abs(velocity)<.02)) {
        progress = target;
        velocity = 0;
        frame = null;
      } else {
        frame = requestAnimationFrame(advance);
      }
      draw(progress);
    }
    draw(0);
    return open => {
      target = Number(open);
      if (!frame) {
      previousTime = performance.now();
      advance(previousTime);
    }
    };
  }

  const display = $('.display');
  const island = $('.island');
  const mini = $('.mini');
  const floatingLine = $('.hero-lyric');
  const surface = $('.island-mask');
  const lens = $('.island-surface');
  const menuBar = $('.menu');
  let closedHeight, openHeight, progress = 0;
  function drawHero(p) {
    progress = p;
    const height = closedHeight + (openHeight - closedHeight)*p;
    island.style.setProperty('--open',p);
    const shape = 'path("' + islandPath(p,190,1,height) + '")';
    surface.style.clipPath = shape;
    panel.style.clipPath = shape;
    floatingLine.style.opacity = 1-clamp(p*5,0,1);
    lens.style.width = 248 + 94*p + 'px';
    lens.style.height = height + 'px';
    lens.style.setProperty('--shoulder',6+13*p+'px');
    lens.style.setProperty('--curve',14+10*p+'px');
  }
  function scalePanel() {
    if (phone.matches) return;
    const w = display.clientWidth;
    // Actual reference desktop is 1470 pt. Keep controls usable in close-up.
    const scale = clamp(w/1470,.765,1);
    island.style.setProperty('--scale',scale);
    display.style.setProperty('--ear',scale*130+'px');
    openHeight = island.offsetHeight;
    closedHeight = menuBar.offsetHeight/scale;
    island.style.setProperty('--closed-height',closedHeight+'px');
    drawHero(progress);
  }
  scalePanel();
  new ResizeObserver(scalePanel).observe(display);
  const heroSpring = spring(drawHero);

  let hoverOnly = false, heroTimer;
  function expand(open, preview = false) {
    clearTimeout(heroTimer);
    hoverOnly = preview;
    const moveFocus = island.contains(document.activeElement);
    island.dataset.open = open;
    panel.inert = !open;
    mini.inert = open;
    floatingLine.inert = open;
    $('#toggle').textContent = open ? '收起面板' : '展开面板';
    for (const button of [mini, $('#toggle')]) button.setAttribute('aria-expanded', open);
    if (moveFocus) (open ? $('.fold') : mini).focus({preventScroll:true});
    heroSpring(open);
  }
  $('.fold').onclick = () => expand(false);
  mini.onclick = () => expand(true);
  $('#toggle').onclick = () => expand(panel.inert);
  $('.secondary').onclick = () => expand(true);
  island.onpointerenter = e => {
    clearTimeout(heroTimer);
    if (panel.inert && e.pointerType === 'mouse') heroTimer = setTimeout(()=>expand(true,true),300);
  };
  island.onpointerleave = () => {
    clearTimeout(heroTimer);
    if (hoverOnly && !island.matches(':has(:focus-visible)')) heroTimer = setTimeout(()=>expand(false),100);
  };
  island.onkeydown = e => {
    if (e.key !== 'Escape') return;
    expand(false);
  };
  island.onclick = e => {
    if (e.target.closest('.record') && !e.target.closest('button')) expand(false);
  };

  function choice(attribute, select) {
    const buttons = all('button[data-' + attribute + ']');
    buttons.forEach(button => {
      button.onclick = () => {
        buttons.forEach(b => b.setAttribute('aria-pressed', b === button));
        select(button.dataset[attribute],button);
      };
    });
  }
  const shots = $('.shots');
  const trigger = $('.focus-trigger');
  const outline = $('#focus-shell path');
  const art = $('.focus-art');
  const thumbnail = $('.focus-thumbnail');
  const content = $('.focus-content');
  const spectrum = $('.focus-spectrum');
  const lyric = $('.focus-lyric');
  const shadow = $('.focus-shadow');
  let pinned = false, hoverTimer;

  function drawPanel(p) {
    // Original @2x capture coordinates in the 1100-unit desktop viewport.
    // The quadratic shoulders and lower corners follow IslandShape.swift.
    outline.setAttribute('d',islandPath(p,550,2));
    const stage = (start, end) => clamp((p-start)/(end-start),0,1);
    const size = (41+95*p)/136;
    art.setAttribute('transform', `translate(${318-86*p} ${13+63*p}) scale(${size}) translate(-232 -76)`);
    const detail = stage(.03,.28);
    art.setAttribute('opacity',detail);
    thumbnail.setAttribute('opacity',1-detail);
    thumbnail.setAttribute('transform',`translate(${318-86*p} ${13+63*p}) scale(${size*136/41}) translate(-318 -13)`);
    spectrum.setAttribute('opacity',1-stage(0,.35));
    lyric.setAttribute('opacity',1-stage(0,.22));
    lyric.setAttribute('transform',`translate(${-26*stage(0,.3)} 0)`);
    content.setAttribute('opacity',stage(.31,.93));
    content.setAttribute('transform',`translate(550 0) scale(${.92+.08*p}) translate(-550 0)`);
    shadow.style.filter = `drop-shadow(0 ${6*p}px ${12*p}px rgb(17 37 58 / ${.18*stage(0,1)}))`;
  }
  const focusSpring = spring(drawPanel);
  function showShot(open) {
    clearTimeout(hoverTimer);
    if (open === (shots.dataset.view === 'open')) return;
    shots.dataset.view = open ? 'open' : 'closed';
    trigger.setAttribute('aria-expanded',open);
    for (const button of all('[data-shot]')) {
      button.setAttribute('aria-pressed',button.dataset.shot === shots.dataset.view);
    }
    focusSpring(open);
  }
  function selectShot(open) {
    pinned = open;
    showShot(open);
  }
  for (const button of all('[data-shot]')) {
    button.onclick = () => selectShot(button.dataset.shot === 'open');
  }
  trigger.onclick = () => selectShot(shots.dataset.view !== 'open');
  trigger.onkeydown = e => {if (e.key === 'Escape') selectShot(false);};
  trigger.onpointerenter = e => {
    if (e.pointerType !== 'mouse') return;
    clearTimeout(hoverTimer);
    if (!pinned) hoverTimer = setTimeout(() => showShot(true), 300);
  };
  trigger.onpointerleave = () => {
    clearTimeout(hoverTimer);
    if (!pinned) hoverTimer = setTimeout(() => showShot(false), 100);
  };
  choice('style', view => $('.looks').dataset.view = view);
  choice('player', (source, button) => {
    const full = ['apple','spotify'].includes(source);
    $('#capabilities').textContent = button.textContent + (full
      ? ' 支持封面、歌词、播放、切歌、进度、随机与循环。首次连接可能需要自动化授权。'
      : ' 支持封面与歌词。请先在播放器中播放，播放控制与进度取决于系统媒体焦点，暂不支持随机与循环。');
  });

  const stage = $('.lyric-stage');
  const capsule = $('.capsule');
  // Start the new selection at the current glass position, even mid-flight.
  // The button itself moves with its description as the two rows resize.
  const theme = getComputedStyle(document.documentElement);
  const flow = {
    duration:parseFloat(theme.getPropertyValue('--flow-time')),
    easing:theme.getPropertyValue('--flow-curve').trim()
  };
  let glide;
  choice('mode', (mode,button) => {
    if (mode === stage.dataset.mode) return;
    const previous = $('button[data-mode="' + stage.dataset.mode + '"] .refraction');
    const next = button.querySelector('.refraction');
    stage.dataset.mode = mode;
    if (!previous || !next || reduced.matches) return;
    const from = previous.getBoundingClientRect();
    glide?.cancel();
    const to = next.getBoundingClientRect();
    if (!to.width) return;
    const shift = 'translate('+(from.left-to.left)+'px,'+(from.top-to.top)+'px)';
    glide = next.animate({
      transformOrigin:['top left','top left'],
      transform:[shift+' scaleX('+from.width/to.width+')','translate(0,0) scaleX(1)']
    },flow);
  });

  // Keep the disclosure open until its contents have folded away. Reading
  // the animated height before cancelling lets a second click reverse it.
  for (const details of all('details')) {
    const summary = details.querySelector('summary');
    let fold;
    summary.addEventListener('click',event => {
      if (phone.matches || (reduced.matches && !fold)) return;
      event.preventDefault();
      const opening = !details.open || details.hasAttribute('data-closing');
      const start = details.getBoundingClientRect().height;
      fold?.cancel();
      details.open = true;
      details.toggleAttribute('data-closing',!opening);
      const end = opening ? details.getBoundingClientRect().height :
        summary.getBoundingClientRect().height + 2*details.clientTop;
      fold = details.animate({height:[start+'px',end+'px']},{...flow,fill:'forwards',duration:reduced.matches ? 0 : flow.duration});
      fold.onfinish = () => {
        details.open = opening;
        details.removeAttribute('data-closing');
        fold.cancel();
        fold = null;
      };
    });
  }
  const alpha = $('#alpha');
  alpha.oninput = () => {
    fill(alpha);
    capsule.style.setProperty('--opacity', 1 - alpha.value/100);
    capsule.style.setProperty('--frost',(100-alpha.value)*.18 + 'px');
  };
  alpha.oninput();
  $('#ink').onclick = e => {
    e.currentTarget.setAttribute('aria-pressed', capsule.classList.toggle('dark'));
  };
  for (const button of all('[data-adjust]')) {
    button.onclick = () => {
      const delta = Number(button.dataset.adjust);
      offsets[index] = delta ? offsets[index] + delta : 0;
      $('output').value = offsets[index] + ' ms';
      updateTime();
    };
  }
  function draggableLine(line, area, bottom) {
    let drag;
    function move(x,y) {
      const halfW = line.offsetWidth/2 + 5, halfH = line.offsetHeight/2 + 5;
      const height = bottom.offsetTop;
      line.style.left = clamp(x,halfW,area.clientWidth-halfW)+'px';
      line.style.top = clamp(y,halfH,height-halfH)+'px';
    }
    function fit() {
      if (line.offsetWidth && line.style.left) move(line.offsetLeft,line.offsetTop);
    }
    function reset() {line.style.left = line.style.top = '';}
    line.ondblclick = reset;
    line.onpointerdown = e => {
      if (!e.isPrimary || e.button !== 0) return;
      line.setPointerCapture(e.pointerId);
      drag = {x:e.clientX-line.offsetLeft, y:e.clientY-line.offsetTop};
    };
    line.onpointermove = e => {
      if (drag && line.hasPointerCapture(e.pointerId)) move(e.clientX-drag.x,e.clientY-drag.y);
    };
    line.onlostpointercapture = () => drag = null;
    line.onkeydown = e => {
      const steps = {ArrowUp:[0,-10],ArrowDown:[0,10],ArrowLeft:[-10,0],ArrowRight:[10,0]};
      if (e.key === 'Home') reset();
      else if (steps[e.key]) {
        const [x,y] = steps[e.key];
        move(line.offsetLeft+x,line.offsetTop+y);
      } else return;
      e.preventDefault();
    };
    const observer = new ResizeObserver(fit);
    observer.observe(area);
    observer.observe(line);
    return reset;
  }
  $('#reset').onclick = draggableLine(capsule,stage,$('.lyric-tools'));
  draggableLine(floatingLine,display,$('.demo-hint'));
}

(() => {
  'use strict';
  const $ = selector => document.querySelector(selector);
  const all = selector => [...document.querySelectorAll(selector)];

  const tracks = [
    {title:'落日来信', artist:'暮色电台', duration:248,
      lines:['云落在远山的肩上','湖面亮起一盏灯','把晚风写进给你的信里','寄往海的另一边']},
    {title:'留一扇窗给风', artist:'午后信号', duration:214,
      lines:['午后的风翻过这一页','把心事轻轻放在窗边','留一扇窗让音乐经过','下一站还是晴天']},
    {title:'天色慢慢', artist:'山间来客', duration:196,
      lines:['街灯把影子拉长一点','沿着旋律走过这条街','天色慢慢暗了下来','等最后一盏灯为你亮着']}
  ];

  // IslandShape, in Mac points. The shoulders remain attached at y = 0.
  function islandPath(p, center, scale, height = (33+127*p)*scale) {
    const top = (6+13*p)*scale, bottom = (14+10*p)*scale;
    const left = center-(124+47*p)*scale, right = 2*center-left;
    return [
      'M',left-top,0,'Q',left,0,left,top,'V',height-bottom,
      'Q',left,height,left+bottom,height,'H',right-bottom,
      'Q',right,height,right,height-bottom,'V',top,'Q',right,0,right+top,0,'Z'
    ].join(' ');
  }

  // Prepare both sets of controls before glass.js registers their surfaces.
  const panel = $('#hero-panel');
  const lock = $('#lock-panel');
  lock.replaceChildren(...[...panel.children].map(node => node.cloneNode(true)));
  lock.querySelector('.fold').remove();

  const screenshots = $('#screenshots');
  const deck = $('.deck');
  const cards = all('.shot-card');
  const poster = screenshots.querySelector('img');
  const dots = cards.map((card,i) => {
    const dot = document.createElement('button');
    dot.setAttribute('aria-label',card.dataset.title);
    dot.onclick = () => showCard(i);
    $('.dots').append(dot);
    card.onclick = e => {
      if (e.metaKey || e.ctrlKey || e.shiftKey) return;
      e.preventDefault();
      if (i !== current) return showCard(i);
      screenshots.showModal();
      showCard(i);
    };
    return dot;
  });
  let current = 0;
  function showCard(index) {
    const n = cards.length;
    current = (index+n)%n;
    cards.forEach((card,i) => {
      const slot = (i-current+n)%n;
      const distance = slot > n/2 ? slot-n : slot;
      card.dataset.position = distance;
      card.inert = Math.abs(distance)>1;
      card.tabIndex = distance === 0 ? 0 : -1;
      card.setAttribute('aria-label', (distance ? '切换到' : '放大查看') + card.dataset.title);
      dots[i].setAttribute('aria-current', String(!distance));
    });
    const active = cards[current];
    for (const caption of all('.caption')) caption.textContent = active.dataset.title;
    if (screenshots.open) {
      poster.src = active.href;
      poster.alt = active.querySelector('img').alt;
    }
  }
  for (const control of all('[data-step]')) {
    control.onclick = () => showCard(current + Number(control.dataset.step));
  }
  for (const area of [$('#gallery'),screenshots]) {
    area.addEventListener('keydown', e => {
      if (!['ArrowLeft','ArrowRight'].includes(e.key)) return;
      e.preventDefault();
      showCard(current+(e.key === 'ArrowLeft' ? -1 : 1));
      if (e.target.closest('.deck')) cards[current].focus({preventScroll:true});
      if (e.target.closest('.dots')) dots[current].focus({preventScroll:true});
    });
  }
  for (const surface of [deck,poster]) {
    let start;
    surface.onpointerdown = e => {
      if (e.isPrimary && e.button === 0) start = [e.clientX,e.clientY];
    };
    surface.onpointercancel = () => start = null;
    surface.onpointerup = e => {
      if (!start || !e.isPrimary) return;
      const dx = e.clientX-start[0], dy = e.clientY-start[1];
      start = null;
      if (Math.abs(dx) < Math.max(36,Math.abs(dy)*1.3)) return;
      showCard(current + (dx<0 ? 1 : -1));
      // A swipe can dispatch a synthetic click on the newly active card.
      const suppress = event => {event.preventDefault();event.stopPropagation();};
      surface.addEventListener('click',suppress,{capture:true,once:true});
      setTimeout(()=>surface.removeEventListener('click',suppress,true),300);
    };
  }
  screenshots.querySelector('.close').onclick = () => screenshots.close();
  screenshots.onclick = e => {if (e.target === screenshots) screenshots.close();};
  screenshots.onclose = () => cards[current].focus({preventScroll:true});
  showCard(0);

  // Keep the screenshot deck (including its current slide) when a device rotates.
  const phone = matchMedia('(max-width: 760px)');
  let desktopReady = false, mobileReady = false;
  function layout() {
    if (phone.matches && !mobileReady) {
      mobileReady = true;
      startMobileShowcase({phone, tracks, islandPath, advance: () => showCard(current+1)});
    } else if (!phone.matches && !desktopReady) {
      desktopReady = true;
      startDesktop(phone, tracks, islandPath);
    }
  }
  layout();
  phone.addEventListener('change', layout);
})();
