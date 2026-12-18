// Port of the supplied artwork. Loaded exclusively by the local preview gate.
export async function mount(resetFinds) {
  const css = document.createElement('link');
  css.rel = 'stylesheet';
  css.href = new URL('portal.css', import.meta.url).href;
  await new Promise((resolve, reject) => {
    css.onload = resolve;
    css.onerror = reject;
    document.head.append(css);
  });
  const menu = document.querySelector('.menu');
  const landing = menu.closest('.landing');
  const reset = document.createElement('button');
  reset.type = 'button';
  reset.className = 'null-reset';
  reset.textContent = 'RESET PROGRESS';
  reset.addEventListener('click', resetFinds);
  landing.append(reset);
  const room = document.createElement('dialog');
  room.className = 'null-room';
  room.setAttribute('aria-label', 'PROJECT NULL');
  room.innerHTML = '<button type="button" aria-label="Close">×</button>';
  document.body.append(room);
  menu.insertAdjacentHTML(
    'beforeend',
    `<div class="null-stage">
    <svg class="null-orbit" viewBox="0 0 600 600" aria-hidden="true">
      <defs><path id="null-track" d="M300 37 a263 263 0 1 1 0 526 a263 263 0 1 1 0 -526"/></defs>
      <circle class="track" cx="300" cy="300" r="263"/>
      <g class="null-glyphs" id="alien-orbit">
        <g id="alien-letters" fill="none" stroke="#cd538f" stroke-width="1.25" stroke-linecap="round" stroke-linejoin="round"></g>
      </g>
    </svg>
    <svg class="null-portal" viewBox="0 0 560 320">
      <defs>
        <linearGradient id="null-rim" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="#8f165e"/>
          <stop offset="55%" stop-color="#5d306f"/>
          <stop offset="88%" stop-color="#8f165e">
            <animate attributeName="stop-color" dur="16s" repeatCount="indefinite"
              values="#8f165e;#8f165e;#65c5cb;#8f165e;#8f165e" keyTimes="0;.48;.62;.77;1"/>
          </stop>
          <stop offset="100%" stop-color="#8f165e"/>
        </linearGradient>
        <clipPath id="binary-clip">
          <use href="#shape-live" class="null-moving"/>
          <use href="#shape-still" class="null-still"/>
        </clipPath>
        <radialGradient id="binary-veil" gradientTransform="translate(0 .18) scale(1 .64)">
          <stop offset="0" stop-color="#02030b" stop-opacity=".99"/>
          <stop offset=".68" stop-color="#02030b" stop-opacity=".06"/>
          <stop offset="1" stop-color="#02030b" stop-opacity="0"/>
        </radialGradient>
      </defs>
      <g fill="#02030b" stroke="url(#null-rim)" stroke-width="2.5" aria-hidden="true">
        <path id="shape-live" class="null-moving" d="M272 25 C313 12 350 32 374 59 C396 83 430 68 452 97 C481 131 449 160 458 185 C467 211 437 234 399 241 C364 248 348 283 308 289 C270 299 246 273 219 263 C191 255 157 270 126 237 C97 207 105 177 126 150 C145 124 118 101 154 76 C185 50 226 53 272 25 Z">
          <animate attributeName="d" dur="2.6s" repeatCount="indefinite" calcMode="spline"
            keyTimes="0;.42;1" keySplines=".18 .82 .45 1;.25 .08 .62 1"
            values="M272 25 C313 12 350 32 374 59 C396 83 430 68 452 97 C481 131 449 160 458 185 C467 211 437 234 399 241 C364 248 348 283 308 289 C270 299 246 273 219 263 C191 255 157 270 126 237 C97 207 105 177 126 150 C145 124 118 101 154 76 C185 50 226 53 272 25 Z;M272 30 C316 25 353 39 378 62 C403 85 436 93 451 119 C468 147 467 172 456 197 C444 224 421 245 393 257 C365 271 337 286 306 288 C270 294 239 285 211 273 C181 263 155 247 133 224 C110 200 102 172 111 145 C118 119 133 92 160 70 C186 49 226 37 272 30 Z;M272 25 C313 12 350 32 374 59 C396 83 430 68 452 97 C481 131 449 160 458 185 C467 211 437 234 399 241 C364 248 348 283 308 289 C270 299 246 273 219 263 C191 255 157 270 126 237 C97 207 105 177 126 150 C145 124 118 101 154 76 C185 50 226 53 272 25 Z"/>
        </path>
        <path id="shape-still" class="null-still" d="M272 30 C316 25 353 39 378 62 C403 85 436 93 451 119 C468 147 467 172 456 197 C444 224 421 245 393 257 C365 271 337 286 306 288 C270 294 239 285 211 273 C181 263 155 247 133 224 C110 200 102 172 111 145 C118 119 133 92 160 70 C186 49 226 37 272 30 Z"/>
      </g>
      <g clip-path="url(#binary-clip)">
        <g class="binary-upright">
          <g id="binary-data" class="binary-flow"></g>
          <rect width="560" height="320" fill="url(#binary-veil)" pointer-events="none" aria-hidden="true"/>
        </g>
      </g>
    </svg>
    <button class="null-button" type="button" aria-label="PROJECT NULL"><span class="null-label" aria-hidden="true">PROJECT NULL</span></button>
    <div class="signal-tool" hidden>
      <input class="signal-manual" type="text" aria-label="Binary fragment for manual copying" readonly hidden>
      <div class="signal-status" role="status"></div>
    </div>
  </div>`,
  );

  const ns = 'http://www.w3.org/2000/svg';
  const alphabet = [
    'M-4-6L4 6M4-6L-4 6',
    'M0-6V6M-3-6H3M-3 6H3',
    'M-4 5L-4-4L2-6L4-2L0 1L4 5M-4 0H0',
    'M-5-3L0-6L5-3L2 2L-2 2L-5-3M0 2V6',
    'M-5 4L-1-6L4 0L1 3L5 6M-3 1H1',
    'M-4-6H2L4-3L-2 3V6M-4 0L3 3',
    'M-4 6L-1-6L4-4V1L-2 4M0-2H5',
    'M-4-5L2-5L5-1L1 3L1 6M-4-5V1L-1 3',
    'M-5-5L-1-2L3-6M-1-2L-1 5L4 3L5 0',
    'M-5 2L0-6L5 2L1 6L-2 4M-2 0L3 0',
    'M-4-6L0-3L4-6M-4 6L0 3L4 6M0-3V3',
    'M-5 1L-3-5L1-5L4-1L1 6L-4 5M-3 0H3',
  ];
  const layer = document.getElementById('alien-letters');
  const count = 96;
  for (let i = 0; i < count; i++) {
    const deg = (360 * i) / count;
    const rad = (deg * Math.PI) / 180;
    const path = document.createElementNS(ns, 'path');
    path.setAttribute('d', alphabet[(i * 7 + Math.floor(i / 11)) % alphabet.length]);
    path.setAttribute(
      'transform',
      'translate(' +
        (300 + 263 * Math.sin(rad)) +
        ' ' +
        (300 - 263 * Math.cos(rad)) +
        ') rotate(' +
        deg +
        ')',
    );
    layer.append(path);
  }
  const field = document.getElementById('binary-data');
  const make = (tag) => document.createElementNS(ns, tag);
  const texture = document.createElement('canvas');
  texture.width = 1560;
  texture.height = 1260;
  const ctx = texture.getContext('2d');
  ctx.scale(2, 2);
  ctx.font = '8px monospace';
  const unit = ctx.measureText('0').width;
  const countPerRow = Math.floor(780 / unit);
  const bits = (n) => Array.from({ length: n }, () => (Math.random() < 0.5 ? '0' : '1')).join('');
  for (let row = 0; row < 45; row++) {
    ctx.fillStyle = row % 3 === 0 ? '#64c1c978' : '#54aab363';
    ctx.fillText(bits(countPerRow), 0, 9 + row * 14);
  }
  const url = texture.toDataURL();
  for (const x of [-780, 0, 780]) {
    const image = make('image');
    image.setAttribute('href', url);
    image.setAttribute('x', x);
    image.setAttribute('y', -157);
    image.setAttribute('width', '780');
    image.setAttribute('height', '630');
    field.append(image);
  }
  const stage = document.querySelector('.null-stage');
  const portal = stage.querySelector('.null-portal');
  const button = stage.querySelector('.null-button');
  const label = button.querySelector('.null-label');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const original = Array.from('PROJECT NULL');
  const cells = original.map((ch) => {
    const span = document.createElement('span');
    span.className = 'null-cell';
    span.textContent = ch;
    return span;
  });
  label.replaceChildren(...cells);
  let onScreen = false;
  const restore = () =>
    cells.forEach((cell, i) => {
      cell.textContent = original[i];
    });
  const pause = () => {
    const off = !onScreen || document.hidden || reduced.matches || stage.hidden || room.open;
    stage.classList.toggle('null-paused', off);
    if (off) {
      portal.pauseAnimations?.();
      restore();
    } else portal.unpauseAnimations?.();
    schedule(off);
  };
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      onScreen = entry.isIntersecting;
      pause();
    }).observe(stage);
  }
  document.addEventListener('visibilitychange', pause);
  reduced.addEventListener?.('change', pause);
  button.addEventListener('mouseenter', restore);
  button.addEventListener('focus', restore);
  function burst(cell) {
    const box = button.getBoundingClientRect(),
      letter = cell.getBoundingClientRect();
    if (!box.width || !letter.width) return;
    for (let i = 0; i < 6; i++) {
      const side = i % 2 ? 1 : -1,
        edge = side < 0 ? letter.left : letter.right;
      const outside = i < 2 ? 0 : 1 + Math.random() * 5,
        size = i < 2 ? 4 : 3 + Math.round(Math.random() * 2);
      const pixel = document.createElement('span');
      pixel.className = 'null-pixel';
      pixel.setAttribute('aria-hidden', 'true');
      Object.assign(pixel.style, {
        left: edge - box.left + side * outside - size / 2 + 'px',
        top: letter.top - box.top + letter.height * (0.13 + Math.random() * 0.74) - size / 2 + 'px',
        width: size + 'px',
        height: size + 'px',
        animationDelay: Math.round(Math.random() * 65) + 'ms',
      });
      pixel.style.setProperty('--dx', side * (3 + Math.random() * 6) + 'px');
      pixel.style.setProperty('--dy', Math.random() * 10 - 5 + 'px');
      button.append(pixel);
      setTimeout(() => pixel.remove(), 680);
    }
  }
  function glitch() {
    if (!onScreen || document.hidden || reduced.matches || button.matches(':hover,:focus')) return;
    const picked = [];
    const candidates = original.flatMap((c, i) => (c === ' ' ? [] : [i]));
    const goal = Math.random() < 0.15 ? 6 : 2 + (Math.random() < 0.5 ? 1 : 0);
    while (candidates.length && picked.length < goal) {
      const j = Math.floor(Math.random() * candidates.length);
      const i = candidates.splice(j, 1)[0];
      if (picked.every((k) => Math.abs(k - i) > 1)) picked.push(i);
    }
    for (const i of picked) {
      const s = make('svg'),
        p = make('path');
      s.setAttribute('viewBox', '-7 -8 14 16');
      p.setAttribute('d', alphabet[Math.floor(Math.random() * alphabet.length)]);
      p.setAttribute('fill', 'none');
      p.setAttribute('stroke', 'currentColor');
      p.setAttribute('stroke-width', '1.6');
      s.append(p);
      cells[i].replaceChildren(s);
      burst(cells[i]);
    }
    setTimeout(restore, 420);
  }
  const signalTool = stage.querySelector('.signal-tool');
  const status = signalTool.querySelector('.signal-status');
  const manual = signalTool.querySelector('.signal-manual');
  const phrase = 'You should not be here.';
  const binary = Array.from(phrase, (ch) => ch.charCodeAt(0).toString(2).padStart(8, '0')).join(' ');
  let active = null,
    hideAt = 0,
    feedbackTimer;
  function showSignal() {
    if (!onScreen || document.hidden || active || stage.hidden || room.open) return;
    const row = [17, 18, 26, 27][Math.floor(Math.random() * 4)];
    const y = -148 + row * 14;
    const matrix = getComputedStyle(field).transform;
    const dx = matrix === 'none' ? 0 : new DOMMatrixReadOnly(matrix).m41;
    const x = Math.ceil((145 + Math.random() * 88 - dx) / unit) * unit;
    const g = make('g'),
      bg = make('rect'),
      glyphs = make('text');
    g.setAttribute('class', 'signal-hit');
    g.setAttribute('tabindex', '0');
    g.setAttribute('role', 'button');
    g.setAttribute('aria-label', 'Copy hidden binary fragment');
    bg.setAttribute('x', x);
    bg.setAttribute('y', y - 35);
    bg.setAttribute('width', (binary.length + 4) * unit);
    bg.setAttribute('height', 62);
    bg.setAttribute('fill', 'transparent');
    glyphs.setAttribute('x', x + 2 * unit);
    glyphs.setAttribute('y', y);
    glyphs.setAttribute('font-family', 'monospace');
    glyphs.setAttribute('font-size', '8');
    glyphs.setAttribute('fill', '#e166a5');
    glyphs.setAttribute('pointer-events', 'none');
    glyphs.textContent = binary;
    const strip = bg.cloneNode();
    strip.setAttribute('y', y - 8);
    strip.setAttribute('height', 11);
    strip.setAttribute('fill', '#02030b');
    g.append(bg, strip, glyphs);
    g.addEventListener('click', copySignal);
    g.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        copySignal();
      }
    });
    field.append(g);
    active = g;
    hideAt = Date.now() + 9500;
  }
  async function copySignal() {
    hideAt = Date.now() + 9500;
    clearTimeout(feedbackTimer);
    signalTool.hidden = false;
    try {
      if (!navigator.clipboard?.writeText) throw Error();
      await navigator.clipboard.writeText(binary);
      status.textContent = 'COPIED';
    } catch {
      manual.value = binary;
      manual.hidden = false;
      manual.focus();
      manual.select();
      let done = false;
      try {
        done = document.execCommand('copy');
      } catch {}
      if (done) {
        manual.hidden = true;
        active?.focus();
        status.textContent = 'COPIED';
      } else {
        status.textContent = 'Ctrl+C / ⌘C';
      }
    }
    if (manual.hidden)
      feedbackTimer = setTimeout(() => {
        signalTool.hidden = true;
      }, 2200);
  }
  manual.addEventListener('blur', () => {
    manual.hidden = true;
    signalTool.hidden = true;
  });
  const moving = document.getElementById('shape-live');

  const anim = moving.querySelector('animate');
  const frames = anim.getAttribute('values').split(';');
  const nums = frames.map((path) => path.match(/-?\d+(?:\.\d+)?/g).map(Number));
  const size = 140,
    canvas = document.createElement('canvas');
  canvas.className = 'pixel-rim';
  canvas.width = canvas.height = size;
  canvas.setAttribute('aria-hidden', 'true');
  portal.after(canvas);
  const c = canvas.getContext('2d', { willReadFrequently: true });

  const lerp = (a, b, t) => a + (b - a) * t;
  function bezier(x, x1, y1, x2, y2) {
    const cubic = (t, a, b) => 3 * (1 - t) ** 2 * t * a + 3 * (1 - t) * t * t * b + t ** 3;
    let lo = 0,
      hi = 1;
    for (let i = 0; i < 12; i++) {
      const m = (lo + hi) / 2;
      if (cubic(m, x1, x2) < x) lo = m;
      else hi = m;
    }
    return cubic((lo + hi) / 2, y1, y2);
  }
  function draw() {
    const t = portal.getCurrentTime();
    const phase = (t % 2.6) / 2.6,
      part = phase < 0.42 ? 0 : 1;
    const mix = reduced.matches
      ? 1
      : part === 0
        ? bezier(phase / 0.42, 0.18, 0.82, 0.45, 1)
        : bezier((phase - 0.42) / 0.58, 0.25, 0.08, 0.62, 1);
    let at = 0;
    const outline = reduced.matches
      ? frames[1]
      : frames[0].replace(/-?\d+(?:\.\d+)?/g, () => {
          const i = at++;
          return lerp(nums[part][i], nums[part + 1][i], mix).toFixed(2);
        });
    const transform = getComputedStyle(portal).transform;
    const m = transform === 'none' ? null : new DOMMatrixReadOnly(transform);
    c.resetTransform();
    c.clearRect(0, 0, size, size);
    c.translate(size / 2, size / 2);
    if (m) c.rotate(Math.atan2(m.b, m.a));
    c.scale(size / 560, size / 560);
    c.translate(-280, -160);
    const gradient = c.createLinearGradient(0, 0, 560, 320);
    const pulse = reduced.matches ? 0 : Math.max(0, 1 - Math.abs((t % 16) / 16 - 0.62) / 0.15);
    gradient.addColorStop(0, '#8f165e');
    gradient.addColorStop(0.55, '#5d306f');
    gradient.addColorStop(
      0.88,
      'rgb(' + [143, 22, 94].map((v, i) => Math.round(lerp(v, [101, 197, 203][i], pulse))).join(',') + ')',
    );
    gradient.addColorStop(1, '#8f165e');
    c.strokeStyle = gradient;
    c.lineWidth = 2.5;
    c.stroke(new Path2D(outline));
    const pixels = c.getImageData(0, 0, size, size);
    for (let i = 3; i < pixels.data.length; i += 4) pixels.data[i] = pixels.data[i] > 42 ? 255 : 0;
    c.putImageData(pixels, 0, 0);
  }
  // Throttle just the low resolution rim. Suspend all recurring work off screen.
  let timer = 0,
    nextSignal = 0,
    nextGlitch = 0;
  function schedule(off) {
    clearInterval(timer);
    if (!onScreen || document.hidden || stage.hidden || room.open) return;
    draw();
    if (off) {
      showSignal();
      return;
    }
    nextSignal = Date.now() + 2400;
    nextGlitch = Date.now() + 4400;
    timer = setInterval(() => {
      draw();
      const now = Date.now();
      if (now >= nextGlitch) {
        glitch();
        nextGlitch = now + 4400;
      }
      if (active && now > hideAt && !active.matches(':hover,:focus') && manual.hidden) {
        active.remove();
        active = null;
        nextSignal = now + 4000;
      }
      if (!active && now >= nextSignal) showSignal();
    }, 67);
  }
  if (!('IntersectionObserver' in window)) onScreen = true;
  const close = room.querySelector('button');
  close.addEventListener('click', () => room.close());
  room.addEventListener('close', () => {
    landing.classList.remove('null-inside');
    pause();
    if (!stage.hidden) button.focus({ preventScroll: true });
  });
  button.addEventListener('click', () => {
    if (stage.hidden || room.open) return;
    room.showModal();
    landing.classList.add('null-inside');
    pause();
    if (reduced.matches || !room.animate) return;
    room.animate(
      [
        { clipPath: 'inset(48% 0 49%)', transform: 'translateX(-4%)', background: '#802253' },
        { clipPath: 'inset(28% 0 35%)', transform: 'translateX(6%)', background: '#07252b' },
        { clipPath: 'inset(15% 0 6%)', transform: 'translateX(-2%)', background: '#290e26' },
        { clipPath: 'inset(21% 0 16%)', transform: 'translateX(3%)' },
        { clipPath: 'inset(0)', transform: 'none' },
      ],
      { duration: 480, easing: 'steps(8,end)' },
    );
  });
  return {
    setVisible(show) {
      stage.hidden = reset.hidden = !show;
      landing.classList.toggle('null-ready', show);
      if (!show) {
        if (room.open) room.close();
        active?.remove();
        active = null;
        signalTool.hidden = manual.hidden = true;
      }
      pause();
    },
  };
}
