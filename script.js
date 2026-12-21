// =====================================================================
//  Spilly Willy: Incident Report #SW-001 (interactive case file)
// =====================================================================
const $ = (sel, root = document) => root.querySelector(sel);
const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

// ---------- Photos: placeholder when an image isn't added yet ----------
$$('.photo img').forEach(img => {
  img.addEventListener('error', () => {
    const box = document.createElement('div');
    box.className = 'placeholder';
    box.innerHTML = `<span>Photo coming soon<small>Add ${img.getAttribute('src')}</small></span>`;
    img.replaceWith(box);
  });
});

// ---------- Click a photo to enlarge ----------
const lightbox = $('#lightbox'), lbImg = $('#lbImg'), lbCap = $('#lbCap');
document.addEventListener('click', e => {
  const img = e.target.closest('.photo img');
  if (img) {
    lbImg.src = img.src; lbImg.alt = img.alt;
    lbCap.textContent = img.dataset.caption || img.alt;
    lightbox.hidden = false;
  } else if (e.target === lightbox || e.target.id === 'lbClose') {
    lightbox.hidden = true;
  }
});

// ---------- Pages ----------
const pages = $$('.page');
const tabs = $$('.tab');
let current = 0;
let reached = 0;          // furthest page unlocked

function go(n) {
  if (n > reached) reached = n;
  current = n;
  pages.forEach((p, i) => { p.hidden = i !== n; });
  tabs.forEach((t, i) => {
    t.disabled = i > reached;
    t.classList.toggle('current', i === n);
    t.setAttribute('aria-current', i === n ? 'page' : 'false');
  });
  if (n === 2) setupDogScene();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]');
  if (t && !t.disabled) { closePopup(); go(+t.dataset.go); }
});

// ---------- Pop-up window ----------
const popup = $('#popup');
function closePopup() { popup.hidden = true; }
function showPopup({ title, main, sub = '', error = false, actions }) {
  $('.popup', popup).className = 'popup' + (error ? ' error shakeit' : '');
  $('#popTitle').textContent = title;
  $('#popMain').textContent = main;
  $('#popSub').textContent = sub;
  const box = $('#popActions');
  box.innerHTML = '';
  actions.forEach(a => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'btn';
    b.textContent = a.label;
    b.addEventListener('click', () => { closePopup(); a.onClick && a.onClick(); });
    box.appendChild(b);
  });
  popup.hidden = false;
  box.firstElementChild.focus();
}

// =====================================================================
//  PAGE 1: The Spill
// =====================================================================
$('#btnMop').addEventListener('click', () => showPopup({
  title: 'Error 404',
  main: 'Error 404: Mop Not Found.',
  sub: "(It's been sitting in the closet for three years and you're not about to ruin its streak now. Try again.)",
  error: true,
  actions: [{ label: 'Try again' }],
}));

$('#btnStare').addEventListener('click', () => showPopup({
  title: 'Case Update',
  main: 'Correct.',
  sub: 'Acceptance is the first step.',
  actions: [{ label: 'Proceed to Page 2 →', onClick: () => go(1) }],
}));

// =====================================================================
//  PAGE 2: The Glow-Up
// =====================================================================
const scene2 = $('#scene2');
const log2 = $('#log2');
const ITEMS = {
  marshmallow: { emoji: '🍡', n: 6, size: 1.7, line: 'Scattered like confetti. Floor coverage: 40%.' },
  cream:       { emoji: '🍦', n: 2, size: 2.4, line: 'Structural integrity compromised. Looking expensive.' },
  sprinkles:   { emoji: '✨', n: 8, size: 1.3, line: 'Deployed strictly for morale.' },
  cinnamon:    { emoji: '🟤', n: 10, size: .8, line: 'Honestly, Michelin star behavior.' },
  cherry:      { emoji: '🍒', n: 1, size: 2.6, line: 'Placed with great ceremony. Masterpiece complete.' },
};
const deployed = new Set();

function drop(item) {
  const puddle = $('.puddle', scene2);
  for (let i = 0; i < item.n; i++) {
    setTimeout(() => {
      const t = document.createElement('span');
      t.className = 'top';
      t.textContent = item.emoji;
      t.style.fontSize = item.size + 'rem';
      t.style.left = item.n === 1 ? '47%' : rand(24, 68) + '%';
      t.style.top = item.n === 1 ? '50%' : rand(50, 68) + '%';
      scene2.appendChild(t);
      puddle.classList.remove('pulse'); void puddle.offsetWidth;
      setTimeout(() => puddle.classList.add('pulse'), 500);
    }, i * 120);
  }
}

$$('[data-item]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.item, item = ITEMS[key];
    if (deployed.has(key)) return;
    deployed.add(key);
    btn.disabled = true;
    drop(item);
    const li = document.createElement('li');
    li.textContent = item.line;
    log2.appendChild(li);
    $('#p2Fill').style.width = deployed.size / 5 * 100 + '%';
    $('#p2Count').textContent = deployed.size + ' / 5 deployed';
    if (key === 'cherry') party();
    if (deployed.size === 5) {
      setTimeout(() => { $('#next2').hidden = false; $('#next2 .btn').focus(); }, 900);
    }
  });
});

function party() {
  ['🎉', '🎊', '✨', '🎉'].forEach((c, i) => setTimeout(() => {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.textContent = c;
    s.style.left = rand(30, 65) + '%';
    s.style.top = '40%';
    scene2.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }, 700 + i * 150));
}

// =====================================================================
//  PAGE 3: Enter The Dog
// =====================================================================
const scene3 = $('#scene3');
const dog3 = $('#dog3');
const line3 = $('#line3');
const btnStop = $('#btnStop');
const STOP_LINES = [
  'Too slow. He\'s already locked in.',
  'Every marshmallow. Gone.',
  'Even the cherry. Honestly, the floor has never been cleaner.',
];
let stops = 0, dogBusy = false;

function sayLine(text) {
  line3.textContent = text;
  line3.classList.remove('pop'); void line3.offsetWidth; line3.classList.add('pop');
}

function setupDogScene() {
  // copy whatever was built on page 2 into the dog's scene (only once)
  if (scene3.dataset.ready) return;
  scene3.dataset.ready = '1';
  $$('.top', scene2).forEach(t => {
    const c = t.cloneNode(true);
    c.classList.add('static');
    scene3.appendChild(c);
  });
}

btnStop.addEventListener('click', async () => {
  if (dogBusy || stops >= 3) return;
  dogBusy = true; btnStop.disabled = true;
  stops++;
  sayLine(STOP_LINES[stops - 1]);
  const tops = $$('.top', scene3);

  if (stops === 1) {
    dog3.classList.add('in');
    await wait(1300);
  } else if (stops === 2) {
    dog3.classList.add('chomp');
    const first = tops.filter(t => '🍡🍦'.includes(t.textContent));
    for (const t of first) { t.classList.add('gone'); await wait(200); }
    dog3.classList.remove('chomp');
  } else {
    dog3.classList.add('chomp');
    for (const t of tops.filter(t => !t.classList.contains('gone'))) { t.classList.add('gone'); await wait(120); }
    $('.puddle', scene3).classList.add('eaten');
    await wait(900);
    dog3.classList.remove('chomp');
    dog3.classList.add('happy');
    const h = document.createElement('span');
    h.className = 'confetti'; h.textContent = '❤️';
    h.style.left = 'calc(50% + 10px)'; h.style.top = '45%';
    scene3.appendChild(h);
    setTimeout(() => h.remove(), 1400);
    btnStop.hidden = true;
    $('#next3').hidden = false;
    $('#next3 .btn').focus();
  }
  dogBusy = false; btnStop.disabled = false;
});

// legal disclaimer toggle
const legalToggle = $('#legalToggle'), legalText = $('#legalText');
legalToggle.addEventListener('click', () => {
  const open = legalText.hidden;
  legalText.hidden = !open;
  legalToggle.setAttribute('aria-expanded', String(open));
  legalToggle.textContent = open ? 'Hide Legal Disclaimer' : 'View Legal Disclaimer';
});

// =====================================================================
//  PAGE 4: The Verdict
// =====================================================================
$('#btnClaim').addEventListener('click', async e => {
  const btn = e.currentTarget;
  btn.disabled = true;
  const stamp = $('#stamp'), card = $('#caseCard');
  stamp.classList.add('slam');
  card.classList.add('thud');
  await wait(900);
  const text = $('#claimText'); text.hidden = false;
  await wait(1100);
  const moral = $('#moral'); moral.hidden = false;
  moral.scrollIntoView({ behavior: 'smooth', block: 'center' });
});

// =====================================================================
//  PAGE 5: Reviews (click a card for the full review)
// =====================================================================
const reviewModal = $('#reviewModal');
let lastReview = null;
$$('.review').forEach(card => {
  card.addEventListener('click', () => {
    const f = $('.full', card);
    $('#rmStars').textContent = f.dataset.stars;
    $('#rmName').textContent = f.dataset.name;
    $('#rmTag').textContent = f.dataset.tag;
    $('#rmText').textContent = '\u201C' + f.textContent + '\u201D';
    lastReview = card;
    reviewModal.hidden = false;
    $('#rmClose').focus();
  });
});
function closeReview() { reviewModal.hidden = true; if (lastReview) lastReview.focus(); }
reviewModal.addEventListener('click', e => {
  if (e.target === reviewModal || e.target.id === 'rmClose') closeReview();
});
document.addEventListener('keydown', e => {
  if (e.key !== 'Escape') return;
  lightbox.hidden = true;
  if (!popup.hidden) closePopup();
  if (!reviewModal.hidden) closeReview();
});

// ---------- Start over ----------
$('#restart').addEventListener('click', () => location.reload());
$('#brandLink').addEventListener('click', e => { e.preventDefault(); go(current); });

go(0);
