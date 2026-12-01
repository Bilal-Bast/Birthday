/* ==========================================================================
   Karuta (Hyakunin Isshu) — Gannah vs Bilal
   ========================================================================== */
{
  const $ = id => document.getElementById(id);

  /* ---------- Easy knobs ---------- */
  const CARDS_IN_PLAY   = 10;     // cards on the tatami = rounds played
  const BILAL_MIN_MS    = 8500;   // fastest Bilal can grab at the start
  const BILAL_MAX_MS    = 10500;   // slowest Bilal can grab at the start
  const BILAL_SPEEDUP   = 250;    // Bilal gets this much faster each round
  const BILAL_FLOOR_MS  = 4500;   // ...but never faster than this
  const WRONG_PENALTY   = 1;      // points lost for grabbing the wrong card

  /* ---------- Poems (Hyakunin Isshu, public domain) ----------
     up = first half (read aloud), low = second half (written on the card) */
  const POEMS = [
    { n: 1,  who: 'Emperor Tenji',
      up:  'あきのたの かりほのいほの とまをあらみ', upR: 'Aki no ta no kariho no io no toma wo arami',
      low: 'わがころもでは つゆにぬれつつ',         lowR: 'Waga koromo de wa tsuyu ni nuretsutsu',
      en:  'In the autumn field the thatch of the harvest hut is coarse, and my sleeves are wet with dew.' },
    { n: 2,  who: 'Empress Jitō',
      up:  'はるすぎて なつきにけらし しろたへの',   upR: 'Haru sugite natsu kinikerashi shirotae no',
      low: 'ころもほすてふ あまのかぐやま',         lowR: 'Koromo hosu chō Ama no Kaguyama',
      en:  'Spring has passed and summer has come: white robes are drying on Mount Kagu.' },
    { n: 3,  who: 'Kakinomoto no Hitomaro',
      up:  'あしひきの やまどりのをの しだりをの',   upR: 'Ashibiki no yamadori no o no shidario no',
      low: 'ながながしよを ひとりかもねむ',         lowR: 'Naganagashi yo wo hitori ka mo nemu',
      en:  'Long as the trailing tail of the mountain pheasant is this night. Must I sleep alone?' },
    { n: 4,  who: 'Yamabe no Akahito',
      up:  'たごのうらに うちいでてみれば しろたへの', upR: 'Tago no ura ni uchiidete mireba shirotae no',
      low: 'ふじのたかねに ゆきはふりつつ',         lowR: 'Fuji no takane ni yuki wa furitsutsu',
      en:  'Coming out at Tago Bay, I see pure white snow falling on the peak of Fuji.' },
    { n: 5,  who: 'Sarumaru',
      up:  'おくやまに もみぢふみわけ なくしかの',   upR: 'Okuyama ni momiji fumiwake naku shika no',
      low: 'こゑきくときぞ あきはかなしき',         lowR: 'Koe kiku toki zo aki wa kanashiki',
      en:  'Deep in the mountains, when I hear a deer crying through the red leaves, autumn is saddest.' },
    { n: 7,  who: 'Abe no Nakamaro',
      up:  'あまのはら ふりさけみれば かすがなる',   upR: 'Ama no hara furisakemireba Kasuga naru',
      low: 'みかさのやまに いでしつきかも',         lowR: 'Mikasa no yama ni ideshi tsuki kamo',
      en:  'Looking up at the sky, is that the same moon that rose over Mount Mikasa at Kasuga?' },
    { n: 9,  who: 'Ono no Komachi',
      up:  'はなのいろは うつりにけりな いたづらに', upR: 'Hana no iro wa utsurinikeri na itazura ni',
      low: 'わがみよにふる ながめせしまに',         lowR: 'Wa ga mi yo ni furu nagame seshi ma ni',
      en:  'The flowers have faded while I idly watched the long rains of my life go by.' },
    { n: 10, who: 'Semimaru',
      up:  'これやこの ゆくもかへるも わかれては',   upR: 'Kore ya kono yuku mo kaeru mo wakarete wa',
      low: 'しるもしらぬも あふさかのせき',         lowR: 'Shiru mo shiranu mo Ōsaka no seki',
      en:  'So this is it: those who leave and those who return, friends and strangers, all part and meet at Osaka Barrier.' },
    { n: 16, who: 'Ariwara no Yukihira',
      up:  'たちわかれ いなばのやまの みねにおふる', upR: 'Tachiwakare Inaba no yama no mine ni ouru',
      low: 'まつとしきかば いまかへりこむ',         lowR: 'Matsu to shi kikaba ima kaerikon',
      en:  'If I hear you are waiting for me like the pine on Mount Inaba, I will come back at once.' },
    { n: 17, who: 'Ariwara no Narihira',
      up:  'ちはやぶる かみよもきかず たつたがは',   upR: 'Chihayaburu kamiyo mo kikazu Tatsuta-gawa',
      low: 'からくれなゐに みづくくるとは',         lowR: 'Karakurenai ni mizu kukuru to wa',
      en:  'Even in the age of the mighty gods I never heard of Tatsuta River dyeing its water crimson.' },
    { n: 21, who: 'Sosei',
      up:  'いまこむと いひしばかりに ながつきの',   upR: 'Ima komu to iishi bakari ni nagatsuki no',
      low: 'ありあけのつきを まちいでつるかな',     lowR: 'Ariake no tsuki wo machiidetsuru kana',
      en:  'Only because you said "I will come soon," I waited until the dawn moon rose.' },
    { n: 33, who: 'Ki no Tomonori',
      up:  'ひさかたの ひかりのどけき はるのひに',   upR: 'Hisakata no hikari nodokeki haru no hi ni',
      low: 'しづこころなく はなのちるらむ',         lowR: 'Shizu kokoro naku hana no chiruramu',
      en:  'On this calm spring day full of soft light, why do the blossoms scatter so restlessly?' },
    { n: 35, who: 'Ki no Tsurayuki',
      up:  'ひとはいさ こころもしらず ふるさとは',   upR: 'Hito wa isa kokoro mo shirazu furusato wa',
      low: 'はなぞむかしの かににほひける',         lowR: 'Hana zo mukashi no ka ni nioikeru',
      en:  'Who knows what is in people\'s hearts? But in my old home the blossoms smell just as they did long ago.' },
    { n: 46, who: 'Sone no Yoshitada',
      up:  'ゆらのとを わたるふなびと かぢをたえ',   upR: 'Yura no to wo wataru funabito kaji wo tae',
      low: 'ゆくへもしらぬ こひのみちかな',         lowR: 'Yukue mo shiranu koi no michi kana',
      en:  'Like a boatman crossing Yura Strait who has lost his oar, my love drifts on, not knowing where it ends.' },
    { n: 53, who: 'Mother of Michitsuna',
      up:  'なげきつつ ひとりぬるよの あくるまは',   upR: 'Nagekitsutsu hitori nuru yo no akuru ma wa',
      low: 'いかにひさしき ものとかはしる',         lowR: 'Ika ni hisashiki mono to ka wa shiru',
      en:  'Do you know how long the night is, for one who sleeps alone, sighing, until dawn?' },
    { n: 57, who: 'Murasaki Shikibu',
      up:  'めぐりあひて みしやそれとも わかぬまに', upR: 'Meguriaite mishi ya sore to mo wakanu ma ni',
      low: 'くもがくれにし よはのつきかな',         lowR: 'Kumogakure ni shi yowa no tsuki kana',
      en:  'We met, but before I could be sure it was you, you vanished like the midnight moon behind clouds.' },
    { n: 62, who: 'Sei Shōnagon',
      up:  'よをこめて とりのそらねは はかるとも',   upR: 'Yo wo komete tori no sorane wa hakaru tomo',
      low: 'よにあふさかの せきはゆるさじ',         lowR: 'Yo ni Ōsaka no seki wa yurusaji',
      en:  'Even if you imitate the cock\'s crow to fool the guard, Osaka Barrier will never let you through.' },
    { n: 77, who: 'Emperor Sutoku',
      up:  'せをはやみ いはにせかるる たきがはの',   upR: 'Se wo hayami iwa ni sekaruru takigawa no',
      low: 'われてもすゑに あはむとぞおもふ',       lowR: 'Warete mo sue ni awan to zo omou',
      en:  'The rapids are swift and the rocks split the stream, but the waters join again downstream, and so will we.' },
    { n: 86, who: 'Saigyō',
      up:  'なげけとて つきやはものを おもはする',   upR: 'Nageke tote tsuki ya wa mono wo omowasuru',
      low: 'かこちがほなる わがなみだかな',         lowR: 'Kakochigao naru wa ga namida kana',
      en:  '"Grieve!" says the moon? No. Yet my tears run down as if to blame it.' }
  ];

  /* ---------- Elements ---------- */
  const field    = $('field');
  const readerUp = $('readerUp');
  const readerRo = $('readerRo');
  const readerEn = $('readerEn');
  const readerBy = $('readerBy');
  const msg      = $('msg');
  const gScore   = $('gScore');
  const bScore   = $('bScore');
  const roundEl  = $('round');
  const startBtn = $('startGame');
  const endBox   = $('endBox');
  const endTitle = $('endTitle');
  const endText  = $('endText');
  const againBtn = $('playAgain');
  const hintBox  = $('hintOn');
  const soundBox = $('soundOn');

  /* ---------- State ---------- */
  let deck = [];          // poems on the tatami
  let order = [];         // reading order
  let current = null;     // poem being read
  let round = 0;
  let gannah = 0;
  let bilal = 0;
  let open = false;       // can a card be taken right now?
  let bilalTimer = null;
  let nextTimer = null;

  const shuffle = arr => {
    const a = arr.slice();
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  };

  const CONFETTI_COLORS = ['#ff5fa2', '#ffd23f', '#fff', '#d6337a', '#7ed6a8'];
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

  function say(text) {
    if (!soundBox.checked || !('speechSynthesis' in window)) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'ja-JP';
    u.rate = .7;
    speechSynthesis.speak(u);
  }

  function updateScores() {
    gScore.textContent = gannah;
    bScore.textContent = bilal;
    roundEl.textContent = Math.min(round, CARDS_IN_PLAY) + ' / ' + CARDS_IN_PLAY;
  }

  /* ---------- Build the field ---------- */
  function buildField() {
    field.innerHTML = '';
    deck.forEach(p => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'card';
      b.dataset.n = p.n;
      b.innerHTML =
        '<span class="kana">' + p.low.split(' ').join('<br>') + '</span>' +
        '<span class="romaji">' + p.lowR + '</span>';
      b.addEventListener('click', () => take(b, 'gannah'));
      field.appendChild(b);
    });
  }

  function cardFor(n) {
    return field.querySelector('.card[data-n="' + n + '"]');
  }

  /* ---------- Round flow ---------- */
  function readNext() {
    if (round >= CARDS_IN_PLAY) return finish();
    current = order[round];
    round++;
    updateScores();

    readerUp.textContent = current.up;
    readerRo.textContent = current.upR;
    readerEn.textContent = hintBox.checked ? current.en : '';
    readerBy.textContent = '— ' + current.who + ' (#' + current.n + ')';
    msg.textContent = 'Find the card that finishes the poem!';
    say(current.up.replace(/ /g, ''));
    open = true;

    const base = Math.max(BILAL_FLOOR_MS, BILAL_MAX_MS - (round - 1) * BILAL_SPEEDUP);
    const low  = Math.max(BILAL_FLOOR_MS - 1000, BILAL_MIN_MS - (round - 1) * BILAL_SPEEDUP);
    const wait = low + Math.random() * (base - low);
    clearTimeout(bilalTimer);
    bilalTimer = setTimeout(() => take(cardFor(current.n), 'bilal'), wait);
  }

  function take(card, who) {
    if (!open || !card || card.classList.contains('taken')) return;
    const correct = Number(card.dataset.n) === current.n;

    if (who === 'gannah' && !correct) {
      gannah = Math.max(0, gannah - WRONG_PENALTY);
      card.classList.remove('oops');
      void card.offsetWidth;            // restart the shake animation
      card.classList.add('oops');
      msg.textContent = 'Oops, wrong card! −' + WRONG_PENALTY;
      updateScores();
      return;
    }

    open = false;
    clearTimeout(bilalTimer);
    card.classList.add('taken', who === 'gannah' ? 'by-gannah' : 'by-bilal');
    card.disabled = true;

    if (who === 'gannah') {
      gannah++;
      msg.textContent = 'You got it! ✿';
    } else {
      bilal++;
      msg.textContent = 'Bilal grabbed it first! 😏';
    }
    updateScores();
    readerEn.textContent = current.en;   // always show the meaning after a round
    clearTimeout(nextTimer);
    nextTimer = setTimeout(readNext, 2800);
  }

  function finish() {
    current = null;
    readerUp.textContent = '— end of the game —';
    readerRo.textContent = '';
    readerEn.textContent = '';
    readerBy.textContent = '';
    msg.textContent = '';
    endBox.hidden = false;

    if (gannah > bilal) {
      endTitle.textContent = 'You win, Gannah! 🎉';
      endText.textContent = gannah + ' to ' + bilal + '. Okay okay, I let you win. (I did not.)';
      confetti(150);
    } else if (gannah < bilal) {
      endTitle.textContent = 'Bilal wins this one 😌';
      endText.textContent = bilal + ' to ' + gannah + '. Rematch? I know you want one.';
    } else {
      endTitle.textContent = 'A tie!';
      endText.textContent = gannah + ' to ' + bilal + '. Dead even. Rematch is mandatory.';
    }
  }

  function start() {
    clearTimeout(bilalTimer);
    clearTimeout(nextTimer);
    if ('speechSynthesis' in window) speechSynthesis.cancel();

    deck   = shuffle(POEMS).slice(0, CARDS_IN_PLAY);
    order  = shuffle(deck);
    round  = 0;
    gannah = 0;
    bilal  = 0;
    open   = false;
    endBox.hidden = true;
    startBtn.textContent = 'Restart';
    buildField();
    updateScores();
    msg.textContent = 'Get ready…';
    readerUp.textContent = '…';
    readerRo.textContent = '';
    readerEn.textContent = '';
    readerBy.textContent = '';
    nextTimer = setTimeout(readNext, 1500);
  }

  startBtn.addEventListener('click', start);
  againBtn.addEventListener('click', start);

  hintBox.addEventListener('change', () => {
    if (current && open) readerEn.textContent = hintBox.checked ? current.en : '';
  });
}
