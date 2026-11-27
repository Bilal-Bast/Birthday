{
  /* ======================================================================
     Helpers & constants
     ====================================================================== */
  const $ = id => document.getElementById(id);

  const CONFETTI_COLORS = ['#ff5fa2', '#ffd23f', '#b98cff', '#ff9fc7', '#7fd6ff', '#fff'];

  // Birthday moment: midnight, 2 Dec 2026, Beirut time (UTC+2)
  const BIRTHDAY = new Date('2026-12-02T00:00:00+02:00').getTime();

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
      `19 balloons in ${seconds.toFixed(1)} seconds. Fast, cute, and 19. Your prize is waiting below.`;
    $('win').hidden = false;
    confetti(150);
  }

  $('play').addEventListener('click', start);
  $('again').addEventListener('click', start);
  $('prize').addEventListener('click', scrollToLetterAndOpen);
}
