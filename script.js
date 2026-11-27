{
  /* ======================================================================
     Helpers & constants
     ====================================================================== */
  const $ = id => document.getElementById(id);

  const CONFETTI_COLORS = ['#ff5fa2', '#ffd23f', '#b98cff', '#ff9fc7', '#7fd6ff', '#fff'];

  // Birthday moment: midnight, 2 Dec 2026, Beirut time (UTC+2)
  const BIRTHDAY = new Date('2026-12-02T00:00:00+02:00').getTime();

  /* ----------------------------------------------------------------------
     Personal content: edit these
     ---------------------------------------------------------------------- */

  // Photos of Gannah (put the files in a photos/ folder). Empty = placeholder drawing.
  // Example: { src: 'photos/1.jpg', caption: 'that smile ♡', alt: 'Gannah smiling' }
  // TODO: captions are drafts, rewrite them in your own words.
  const PHOTOS = [
    { src: 'photos/2.jpg', caption: 'that smile ♡',           alt: 'Gannah smiling, resting her chin on her hand' },
    { src: 'photos/1.jpg', caption: 'you & your fluffy kokyyy',  alt: 'Gannah hugging her cat' },
    { src: 'photos/4.jpg', caption: 'my favourite girl',      alt: 'Gannah at a cafe with a white tiled wall' },
    { src: 'photos/5.jpg', caption: 'the sunshine itself',     alt: 'Gannah sitting by a cafe window' },
    { src: 'photos/3.jpg', caption: ' ♡',              alt: 'Gannah posing with her hand on her cheek' },
  ];

  // 19 reasons, one per heart. TODO: replace these with Bilal's real reasons.
  const REASONS = [
    'Your laugh makes my whole day better.',
    'You are patient with my nonsense.',
    'You make ordinary days feel like celebrations.',
    'You are always there when I need you.',
    'You are brave about the things that scare you.',
    'You are kind to everyone you meet.',
    'You make me want to be better.',
    'You believe in me.',
    'Your smile is my favourite thing on a screen.',
    'You make the distance feel small.',
    'You remember the little things.',
    'You are silly with me.',
    'You listen, really listen.',
    'You work so hard for your dreams.',
    'You make me laugh when I am down.',
    'You are beautiful inside and out.',
    'You are my best friend.',
    'You make every call the best part of my day.',
    'You are you, and I love you.',
  ];

  // What she wins after popping 19 balloons. TODO: set the real prize.
  const PRIZE_TEXT = 'A dinner of your choice, the first time we are in the same city. I am paying.';

  // Where you both are (exact spots). Shown on the "distance between us" map.
  // Anyone with the link can read these, so blur them to city level if you prefer.
  const LOCATIONS = {
    me:  { name: 'Bilal',  place: 'Lebanon', lat: 33.819668, lon: 35.815156 },
    her: { name: 'Gannah', place: 'Egypt',   lat: 29.999188, lon: 31.162413 },
  };

  // Optional: the day you will meet again, e.g. '2027-06-01T00:00:00+02:00'. null = hidden.
  const MEET_DATE = null;

  const MS_PER_DAY    = 864e5;
  const MS_PER_HOUR   = 36e5;
  const MS_PER_MINUTE = 6e4;
  const MS_PER_SECOND = 1e3;

  /* ======================================================================
     Wiggly name: wrap each letter in a span with a staggered delay
     ====================================================================== */
  const nameEl = $('name');
  nameEl.innerHTML = [...nameEl.textContent]
    .map((letter, i) => `<span style="animation-delay:${-i * .18}s">${letter}</span>`)
    .join('');

  /* ======================================================================
     Countdown
     ====================================================================== */
  const clock = $('clock');

  /** Renders the countdown. Returns false once the birthday has arrived. */
  function updateCountdown() {
    const remaining = BIRTHDAY - Date.now();

    if (remaining <= 0) {
      clock.innerHTML = '<p class="ready">It\'s your birthday today!! 🎂</p>';
      return false;
    }

    const units = [
      [Math.floor(remaining / MS_PER_DAY),                'days'],
      [Math.floor(remaining / MS_PER_HOUR) % 24,          'hours'],
      [Math.floor(remaining / MS_PER_MINUTE) % 60,        'mins'],
      [Math.floor(remaining / MS_PER_SECOND) % 60,        'secs'],
    ];

    clock.innerHTML =
      '<div class="count">' +
      units
        .map(([n, label]) => `<div><strong>${String(n).padStart(2, '0')}</strong><small>${label}</small></div>`)
        .join('') +
      '</div>';
    return true;
  }

  if (updateCountdown()) {
    const timer = setInterval(() => {
      if (!updateCountdown()) clearInterval(timer);
    }, 1000);
  }

  // "Days until we meet" line (only if MEET_DATE is set)
  if (MEET_DATE) {
    const days = Math.ceil((new Date(MEET_DATE).getTime() - Date.now()) / MS_PER_DAY);
    if (days > 0) {
      const meet = $('meet');
      meet.textContent = `${days} days until I get to hug you ♡`;
      meet.hidden = false;
    }
  }

  /* ======================================================================
     Confetti
     ====================================================================== */
  function confetti(count = 120) {
    for (let i = 0; i < count; i++) {
      const piece = document.createElement('i');
      piece.className = 'confetti';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
      piece.style.animationDuration = (2.2 + Math.random() * 2.4) + 's';
      piece.style.animationDelay = Math.random() * .6 + 's';
      document.body.appendChild(piece);
      setTimeout(() => piece.remove(), 5500);
    }
  }

  /* ======================================================================
     Letter & navigation
     ====================================================================== */
  const envelope = $('env');
  const paper    = $('paper');

  function openLetter() {
    envelope.style.display = 'none';
    paper.classList.add('open');
    confetti(70);
  }

  function scrollToLetterAndOpen() {
    $('letter').scrollIntoView();
    openLetter();
  }

  envelope.addEventListener('click', openLetter);
  envelope.addEventListener('keydown', e => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      openLetter();
    }
  });

  $('toLetter').addEventListener('click', scrollToLetterAndOpen);
  $('toGame').addEventListener('click', () => $('game').scrollIntoView());

  /* ======================================================================
     Balloon game
     ====================================================================== */
  const GOAL = 19;
  const BEST_KEY = 'gannah-best';

  // Spawn odds: <18% grumpy, next 10% golden, the rest normal
  const GRUMPY_CHANCE = .18;
  const GOLDEN_CHANCE = .28;

  const GRUMPY_COLOR = '#9a8aa3';
  const GOLDEN_COLOR = '#ffd23f';
  const GOOD_COLORS  = ['#ff5fa2', '#ff9fc7', '#ff7eb6', '#b98cff'];

  const box = $('box');

  let score = 0;
  let running = false;
  let balloons = [];
  let lastFrame = 0;
  let spawnTimer = 0;
  let startTime = 0;
  let bestTime = null;

  try { bestTime = JSON.parse(localStorage.getItem(BEST_KEY)); } catch (e) {}

  function showBest() {
    $('best').textContent = 'best ⏱ ' + (bestTime ? bestTime.toFixed(1) + 's' : '–');
  }
  showBest();

  function setScore() {
    $('score').textContent = Math.max(0, score) + ' / ' + GOAL;
    $('bar').style.width = Math.min(100, Math.max(0, score) / GOAL * 100) + '%';
  }

  /** Balloon SVG with a face: grumpy (frown) or happy (smile). */
  function balloonSVG(color, grumpy) {
    const face = grumpy
      ? '<path d="M28 36h6M46 36h6M30 56q10-8 20 0" stroke="#4a3b52" stroke-width="4" stroke-linecap="round" fill="none"/>'
      : '<path d="M30 36v2M50 36v2M30 50q10 10 20 0" stroke="#fff" stroke-width="4" stroke-linecap="round" fill="none"/>';
    return `<svg viewBox="0 0 80 130"><use href="#balloon" style="color:${color}"/>${face}</svg>`;
  }

  function pickType() {
    const r = Math.random();
    if (r < GRUMPY_CHANCE) return 'bad';
    if (r < GOLDEN_CHANCE) return 'gold';
    return 'good';
  }

  function pickColor(type) {
    if (type === 'bad')  return GRUMPY_COLOR;
    if (type === 'gold') return GOLDEN_COLOR;
    return GOOD_COLORS[Math.floor(Math.random() * GOOD_COLORS.length)];
  }

  function spawn() {
    const type = pickType();

    const el = document.createElement('button');
    el.className = 'bal';
    el.type = 'button';
    el.setAttribute('aria-label', type === 'bad' ? 'grumpy balloon' : 'balloon');
    el.innerHTML = balloonSVG(pickColor(type), type === 'bad');

    const width  = box.clientWidth;
    const height = box.clientHeight;

    const balloon = {
      el,
      type,
      x: 16 + Math.random() * (width - 96),
      y: height + 10,                                  // start just below the box
      speed: 60 + Math.random() * 70 + score * 3,      // gets faster as score rises
      sway: Math.random() * Math.PI * 2,
    };

    el.style.left = balloon.x + 'px';
    el.style.top  = balloon.y + 'px';
    el.addEventListener('pointerdown', e => {
      e.preventDefault();
      pop(balloon);
    });

    box.appendChild(el);
    balloons.push(balloon);
  }

  /** Points a balloon is worth: grumpy -1, golden +2, normal +1. */
  function pointsFor(type) {
    if (type === 'bad')  return -1;
    if (type === 'gold') return 2;
    return 1;
  }

  function pop(balloon) {
    if (!running || balloon.dead) return;

    balloon.dead = true;
    balloon.el.remove();

    const points = pointsFor(balloon.type);

    // Floating "+1 pop!" / "-1 hmph" label
    const label = document.createElement('span');
    label.className = 'pop' + (balloon.type === 'bad' ? ' bad' : '');
    label.textContent = (points > 0 ? '+' : '') + points + (balloon.type === 'bad' ? ' hmph' : ' pop!');
    label.style.left = balloon.x + 'px';
    label.style.top  = balloon.y + 'px';
    box.appendChild(label);
    setTimeout(() => label.remove(), 800);

    score = Math.max(0, score + points);
    setScore();
    if (score >= GOAL) win();
  }

  /** Main animation loop: spawn balloons and move them up. */
  function loop(timestamp) {
    if (!running) return;

    const dt = Math.min(.05, (timestamp - (lastFrame || timestamp)) / 1000);
    lastFrame = timestamp;
    spawnTimer -= dt;

    if (spawnTimer <= 0) {
      spawn();
      spawnTimer = .45 + Math.random() * .45;
    }

    for (const b of balloons) {
      if (b.dead) continue;

      b.y -= b.speed * dt;
      b.sway += dt * 2;
      b.el.style.transform =
        `translate(${Math.sin(b.sway) * 10}px, ${b.y - parseFloat(b.el.style.top)}px)`;

      // Floated off the top: remove it
      if (b.y < -100) {
        b.dead = true;
        b.el.remove();
      }
    }

    balloons = balloons.filter(b => !b.dead);
    requestAnimationFrame(loop);
  }

  function start() {
    balloons.forEach(b => b.el.remove());
    balloons = [];
    score = 0;
    setScore();

    $('start').hidden = true;
    $('win').hidden = true;
    $('prizeOverlay').hidden = true;

    running = true;
    lastFrame = 0;
    spawnTimer = 0;
    startTime = performance.now();
    requestAnimationFrame(loop);
  }

  function win() {
    running = false;
    const seconds = (performance.now() - startTime) / 1000;

    if (!bestTime || seconds < bestTime) {
      bestTime = seconds;
      try { localStorage.setItem(BEST_KEY, JSON.stringify(bestTime)); } catch (e) {}
      showBest();
    }

    $('winText').textContent =
      `19 balloons in ${seconds.toFixed(1)} seconds. Fast, cute, and 19. Your prize is waiting.`;
    $('win').hidden = false;
    confetti(150);
  }

  $('play').addEventListener('click', start);
  $('again').addEventListener('click', start);
  $('prize').addEventListener('click', () => {
    $('win').hidden = true;
    $('prizeText').textContent = PRIZE_TEXT;
    $('prizeOverlay').hidden = false;
    confetti(80);
  });
  $('prizeToLetter').addEventListener('click', scrollToLetterAndOpen);

  /* ======================================================================
     Photo gallery: tap the polaroid to flip through photos of Gannah
     ====================================================================== */
  function initGallery() {
    if (PHOTOS.length === 0) return;   // keep the placeholder drawing

    const pic = $('pic');
    const polaroid = pic.parentElement;
    const caption = $('caption');
    const img = document.createElement('img');
    let index = 0;

    PHOTOS.forEach(p => { new Image().src = p.src; });   // preload

    function show(i) {
      img.src = PHOTOS[i].src;
      img.alt = PHOTOS[i].alt || 'Photo of Gannah';
      caption.textContent = PHOTOS[i].caption;
    }

    show(0);
    pic.replaceChildren(img);

    polaroid.setAttribute('role', 'button');
    polaroid.setAttribute('tabindex', '0');
    polaroid.setAttribute('aria-label', 'Next photo');
    polaroid.style.cursor = 'pointer';
    $('photoHint').hidden = PHOTOS.length < 2;

    function next() {
      if (PHOTOS.length < 2) return;
      index = (index + 1) % PHOTOS.length;
      polaroid.classList.remove('swap');
      void polaroid.offsetWidth;          // restart the animation
      polaroid.classList.add('swap');
      show(index);
      $('photoHint').hidden = true;
    }

    polaroid.addEventListener('click', next);
    polaroid.addEventListener('keydown', e => {
      if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); }
    });
  }
  initGallery();

  /* ======================================================================
     19 reasons I love you
     ====================================================================== */
  function initReasons() {
    const hearts = $('hearts');
    const card = $('reasonCard');
    const opened = new Set();

    REASONS.forEach((reason, i) => {
      const heart = document.createElement('button');
      heart.type = 'button';
      heart.className = 'heart-btn';
      heart.textContent = i + 1;
      heart.setAttribute('aria-label', `Reason ${i + 1}`);

      heart.addEventListener('click', () => {
        card.textContent = `${i + 1}. ${reason}`;
        heart.classList.add('opened');
        opened.add(i);
        $('reasonCount').textContent = `${opened.size} / ${REASONS.length} opened`;
        if (opened.size === REASONS.length) confetti(100);
      });

      hearts.appendChild(heart);
    });
  }
  initReasons();

  /* ======================================================================
     "Distance between us" map (illustrated SVG, real coordinates)
     ====================================================================== */
  /** Great-circle distance in km between two lat/lon points. */
  function haversineKm(a, b) {
    const rad = d => d * Math.PI / 180;
    const h = Math.sin(rad(b.lat - a.lat) / 2) ** 2 +
              Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.sin(rad(b.lon - a.lon) / 2) ** 2;
    return 2 * 6371 * Math.asin(Math.sqrt(h));
  }

  function initMap() {
    const svg = $('mapSvg');
    const { me, her } = LOCATIONS;
    const W = 800, H = 440, PAD = 90;
    const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Project lat/lon to SVG x/y, fitted to the two points and centred.
    // Longitude is scaled by cos(latitude) so shapes and angles look right.
    const midLat = (me.lat + her.lat) / 2 * Math.PI / 180;
    const wx = p => p.lon * Math.cos(midLat);
    const spanX = Math.abs(wx(me) - wx(her)) || 1;
    const spanY = Math.abs(me.lat - her.lat) || 1;
    const scale = Math.min((W - 2 * PAD) / spanX, (H - 2 * PAD) / spanY);
    const cx = (wx(me) + wx(her)) / 2;
    const cy = (me.lat + her.lat) / 2;
    const project = p => ({
      x: W / 2 + (wx(p) - cx) * scale,
      y: H / 2 - (p.lat - cy) * scale,
    });

    const a = project(her), b = project(me);
    const ctrl = { x: (a.x + b.x) / 2, y: Math.max(24, Math.min(a.y, b.y) - 110) };
    const route = `M${a.x} ${a.y} Q${ctrl.x} ${ctrl.y} ${b.x} ${b.y}`;

    const heartPath = 'M0 6C-3-4-14-1-10 6c2 5 10 10 10 10s8-5 10-10C14-1 3-4 0 6z';
    const pin = (p, loc, color) => {
      const label = `${loc.name} · ${loc.place}`;
      const w = label.length * 10 + 28;
      return `
        <g class="map-pin" data-who="${loc.name}" tabindex="0" role="button" aria-label="${label}">
          <circle class="ring" cx="${p.x}" cy="${p.y}" r="16" fill="${color}"/>
          <path d="${heartPath}" fill="${color}" stroke="#fff" stroke-width="3" paint-order="stroke"
                transform="translate(${p.x} ${p.y - 8}) scale(1.5)"/>
          <rect x="${p.x - w / 2}" y="${p.y + 34}" width="${w}" height="30" rx="15" fill="#fff"/>
          <text x="${p.x}" y="${p.y + 55}" text-anchor="middle">${label}</text>
        </g>`;
    };

    svg.innerHTML = `
      <defs>
        <linearGradient id="sea" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stop-color="#ffd0e4"/><stop offset="1" stop-color="#ffeaf3"/>
        </linearGradient>
        <pattern id="dots" width="28" height="28" patternUnits="userSpaceOnUse">
          <circle cx="14" cy="14" r="2" fill="#ff9fc7" opacity=".45"/>
        </pattern>
      </defs>
      <rect width="${W}" height="${H}" fill="url(#sea)"/>
      <rect width="${W}" height="${H}" fill="url(#dots)"/>
      <ellipse cx="${a.x - 10}" cy="${a.y + 10}" rx="190" ry="105" fill="#fff4f9" opacity=".85"/>
      <ellipse cx="${b.x + 10}" cy="${b.y - 4}"  rx="150" ry="85"  fill="#fff4f9" opacity=".85"/>
      <path d="M40 70q30-26 62 0q26-18 52 4q-4 18-50 18q-52 4-64-22z" fill="#fff" opacity=".8"/>
      <path d="M640 360q26-22 56 0q24-14 46 4q-2 14-44 14q-46 4-58-18z" fill="#fff" opacity=".8"/>
      <path id="route" d="${route}" fill="none" stroke="#d6337a" stroke-width="4"
            stroke-linecap="round" stroke-dasharray="2 12"/>
      ${pin(a, her, '#ff5fa2')}
      ${pin(b, me, '#b98cff')}
      ${reduceMotion ? '' : `<path d="${heartPath}" fill="#ffd23f" stroke="#d6337a" stroke-width="2">
        <animateMotion dur="6s" repeatCount="indefinite" rotate="0"><mpath href="#route"/></animateMotion>
      </path>`}`;

    svg.querySelectorAll('.map-pin').forEach(el => {
      const go = () => confetti(40);
      el.addEventListener('click', go);
      el.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); }
      });
    });

    // Distance: count up when scrolled into view
    const km = haversineKm(me, her);
    const text = n => `${Math.round(n).toLocaleString()} km · ${Math.round(n * 0.621371).toLocaleString()} miles apart`;
    const label = $('distanceText');
    label.textContent = text(km);

    if (!reduceMotion && 'IntersectionObserver' in window) {
      label.textContent = text(0);
      new IntersectionObserver((entries, obs) => {
        if (!entries[0].isIntersecting) return;
        obs.disconnect();
        const t0 = performance.now();
        (function step(now) {
          const t = Math.min(1, (now - t0) / 1600);
          label.textContent = text(km * (1 - (1 - t) ** 3));
          if (t < 1) requestAnimationFrame(step);
        })(t0);
      }, { threshold: .4 }).observe(label);
    }
  }
  initMap();
}
