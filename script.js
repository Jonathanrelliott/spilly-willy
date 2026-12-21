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
  title: 'Warning',
  main: 'Mop Not Found.',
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

// One image per ingredient (images/ingredients/<file>). If a file isn't there
// yet, the emoji is used instead, so the page always works.
//   n = how many copies get dropped, w = width as % of the photo
const ITEMS = {
  marshmallow: { img: 'marshmallows.png',  emoji: '🍡', n: 9,  w: 7,  line: 'Scattered like confetti. Floor coverage: 40%.' },
  cream:       { img: 'whipped-cream.png', emoji: '🍦', n: 1,  w: 20, line: 'Structural integrity compromised. Looking expensive.' },
  sprinkles:   { img: 'sprinkles.png',     emoji: '✨', n: 10, w: 5,  line: 'Deployed strictly for morale.' },
  cinnamon:    { img: 'cinnamon.png',      emoji: '🟤', n: 10, w: 3,  line: 'Honestly, Michelin star behavior.' },
  cherry:      { img: 'cherry.png',        emoji: '🍒', n: 1,  w: 9,  line: 'Placed with great ceremony. Masterpiece complete.' },
};
const deployed = new Set();

// shake an element; amp = how violent (px)
function rattle(el, amp) {
  el.style.setProperty('--amp', amp + 'px');
  el.classList.remove('rattle'); void el.offsetWidth; el.classList.add('rattle');
}
function showLayer(layers, i) { layers.forEach((l, k) => l.classList.toggle('show', k === i)); }
const layers3 = $$('.layer', $('#scene3'));

function makeSprite(item, x, y, delay) {
  const img = document.createElement('img');
  img.className = 'sprite';
  img.alt = '';
  img.src = 'images/ingredients/' + item.img;
  img.style.cssText = `--w:${item.w}; --r:${rand(-30, 30)}deg; --d:${delay}s; left:${x}%; top:${y}%`;
  img.addEventListener('error', () => {                    // no image yet: use the emoji
    const e = document.createElement('span');
    e.className = img.className;
    e.style.cssText = img.style.cssText;
    e.textContent = item.emoji;
    img.replaceWith(e);
  });
  return img;
}

function deploy(key) {
  const item = ITEMS[key];
  const single = item.n === 1;
  for (let i = 0; i < item.n; i++) {
    // keep everything on the puddle; the cream and cherry sit in the middle
    const x = key === 'cream' ? 46 : key === 'cherry' ? 47 : rand(28, 62);
    const y = key === 'cream' ? 58 : key === 'cherry' ? 49 : rand(44, 72);
    scene2.appendChild(makeSprite(item, x, y, single ? 0 : i * 0.1));
  }
}

$$('[data-item]').forEach(btn => {
  btn.addEventListener('click', () => {
    const key = btn.dataset.item, item = ITEMS[key];
    if (deployed.has(key)) return;
    deployed.add(key);
    btn.disabled = true;
    const n = deployed.size;
    deploy(key);
    setTimeout(() => rattle(scene2, 4 + n * 3), 450);   // shake when it lands, harder each time
    const li = document.createElement('li');
    li.textContent = item.line;
    log2.appendChild(li);
    $('#p2Fill').style.width = n / 5 * 100 + '%';
    $('#p2Count').textContent = n + ' / 5 deployed';
    if (key === 'cherry') party();
    if (n === 5) setTimeout(() => { $('#next2').hidden = false; $('#next2 .btn').focus(); }, 1400);
  });
});

function party() {
  ['🎉', '🎊', '✨', '🎉', '🎊'].forEach((c, i) => setTimeout(() => {
    const s = document.createElement('span');
    s.className = 'confetti';
    s.textContent = c;
    s.style.left = rand(25, 70) + '%';
    s.style.top = '40%';
    scene2.appendChild(s);
    setTimeout(() => s.remove(), 1400);
  }, 900 + i * 150));
}

// =====================================================================
//  PAGE 3: Enter The Dog
// =====================================================================
const scene3 = $('#scene3');
const sprites3 = $('#sprites3');
const dog3 = $('#dog3');
const line3 = $('#line3');
const btnStop = $('#btnStop');
const STOP_LINES = [
  "Too slow. He's already locked in.",
  'Every marshmallow. Gone.',
  'Even the cherry. Honestly, the floor has never been cleaner.',
];
let watching = false;

function sayLine(text) {
  line3.textContent = text;
  line3.classList.remove('pop'); void line3.offsetWidth; line3.classList.add('pop');
}

// Carry the dessert you built on page 2 over to the dog's scene (once).
function setupDogScene() {
  if (sprites3.dataset.ready) return;
  sprites3.dataset.ready = '1';
  $$('.sprite', scene2).forEach(sp => {
    const c = sp.cloneNode(true);
    c.classList.add('static');
    sprites3.appendChild(c);
  });
}

// No stopping him: sit back and watch the whole thing play out.
btnStop.addEventListener('click', async () => {
  if (watching) return;
  watching = true;
  btnStop.hidden = true;

  sayLine(STOP_LINES[0]);                  // the dog runs in
  dog3.classList.add('in');
  await wait(2800);

  sayLine(STOP_LINES[1]);                  // the feast begins
  dog3.classList.add('chomp');
  rattle(scene3, 10);
  await wait(300);
  sprites3.classList.add('fade');
  showLayer(layers3, 1);
  dog3.classList.add('gone');
  await wait(2800);

  sayLine(STOP_LINES[2]);                  // even the cherry
  rattle(scene3, 18);
  const h = document.createElement('span');
  h.className = 'confetti'; h.textContent = '❤️';
  h.style.left = '50%'; h.style.top = '45%';
  scene3.appendChild(h);
  setTimeout(() => h.remove(), 1400);
  await wait(1800);

  $('#next3').hidden = false;
  $('#next3 .btn').focus();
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
