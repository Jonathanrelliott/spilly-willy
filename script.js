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
  window.scrollTo(0, 0);
}
document.addEventListener('click', e => {
  const t = e.target.closest('[data-go]');
  if (t && !t.disabled) { closePopup(); go(+t.dataset.go); }
});

// ---------- Pop-up window ----------
const popup = $('#popup');
function closePopup() { popup.hidden = true; }
function showPopup({ title, main, sub = '', subHtml = '', error = false, actions }) {
  $('.popup', popup).className = 'popup' + (error ? ' error shakeit' : '');
  $('#popTitle').textContent = title;
  $('#popMain').textContent = main;
  if (subHtml) $('#popSub').innerHTML = subHtml; else $('#popSub').textContent = sub;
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
  // "Womp Womp" is a blue, clickable word that explains itself (for anyone who hasn't heard it)
  subHtml: 'The "W" on your hat officially stands for <span class="nw">\'<button type="button" class="womp" aria-expanded="false">Womp Womp</button>\'.</span>' +
    '<span class="hint-tap">Not sure what that means? Tap the blue words.</span>' +
    '<span class="womp-def" hidden>' +
    '<b>Womp womp</b> <i>(rhymes with "romp romp")</i><br>' +
    'It is what people say, usually in a sad little voice, when something goes wrong in a silly or disappointing way. ' +
    'It copies the sound of a sad trombone: <i>wah, wah, waaah.</i> ' +
    'It means "oh well, too bad."' +
    '<span class="slang"><b>In current internet slang,</b> it is used as a sarcastic, dismissive way to say "too bad, so sad" or "that\'s tough" when someone experiences a minor fail or complains about something.</span>' +
    '<u>Example:</u> Willy drops his hot chocolate. Everyone says, "Womp womp."' +
    '</span>',
  actions: [{ label: 'Proceed to Page 2 →', onClick: () => go(1) }],
}));

// "Womp Womp" explainer (click to show / hide) with a short sad-trombone sound
function sadTrombone() {
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    const ctx = new AC();
    [[233, 0, .35], [220, .4, .35], [208, .8, .35], [196, 1.2, .9]].forEach(([f, at, len]) => {
      const o = ctx.createOscillator(), g = ctx.createGain();
      o.type = 'sawtooth';
      o.frequency.setValueAtTime(f, ctx.currentTime + at);
      if (at > 1) o.frequency.linearRampToValueAtTime(f * 0.82, ctx.currentTime + at + len);   // the sad slide
      g.gain.setValueAtTime(0.0001, ctx.currentTime + at);
      g.gain.exponentialRampToValueAtTime(0.12, ctx.currentTime + at + 0.05);
      g.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + at + len);
      o.connect(g).connect(ctx.destination);
      o.start(ctx.currentTime + at); o.stop(ctx.currentTime + at + len + 0.05);
    });
  } catch (e) { /* no audio available: that's fine */ }
}
$('#popSub').addEventListener('click', e => {
  const w = e.target.closest('.womp');
  if (!w) return;
  const def = $('.womp-def', popup);
  const open = def.hidden;
  def.hidden = !open;
  w.setAttribute('aria-expanded', String(open));
  if (open) sadTrombone();
});

// =====================================================================
//  PAGE 2: The Glow-Up
// =====================================================================
const scene2 = $('#scene2');
const log2 = $('#log2');

// The photo after each step. The order is fixed:
//   spill -> marshmallows -> whipped cream -> sprinkles -> cinnamon -> cherry
// Each step lists the files to try, best first. A step with no image yet keeps
// showing the previous step's photo, so the page works while you add them.
const STEPS = [
  { key: 'marshmallow', files: ['images/ingredients/marshmallows.png', 'images/toppings.jpg'],    line: 'Scattered like confetti. Floor coverage: 40%.' },
  { key: 'cream',       files: ['images/ingredients/whipped-cream.png'],                          line: 'Structural integrity compromised. Looking expensive.' },
  { key: 'sprinkles',   files: ['images/ingredients/sprinkles.png'],                              line: 'Deployed strictly for morale.' },
  { key: 'cinnamon',    files: ['images/ingredients/cinnamon.png'],                               line: 'Honestly, Michelin star behavior.' },
  { key: 'cherry',      files: ['images/ingredients/cherry.png', 'images/masterpiece.jpg'], line: 'Placed with great ceremony. Masterpiece complete.' },
];
const stepLayers = [];        // stepLayers[i] = <img> for step i, or null if no photo yet
let stepsDone = 0;

function tryLoad(src) {
  return new Promise(res => {
    const im = new Image();
    im.onload = () => res(im);
    im.onerror = () => res(null);
    im.src = src;
  });
}
const stepsReady = (async () => {
  const found = await Promise.all(STEPS.map(async step => {
    for (const f of step.files) { if (await tryLoad(f)) return f; }
    return null;
  }));
  found.forEach((f, i) => {
    if (!f) { stepLayers[i] = null; return; }
    const img = document.createElement('img');
    img.className = 'layer';
    img.src = f;
    img.alt = 'Step ' + (i + 1) + ': ' + STEPS[i].key;
    scene2.appendChild(img);
    stepLayers[i] = img;
  });
})();

// shake an element; amp = how violent (px)
function rattle(el, amp) {
  el.style.setProperty('--amp', amp + 'px');
  el.classList.remove('rattle'); void el.offsetWidth; el.classList.add('rattle');
}
function showLayer(layers, i) { layers.forEach((l, k) => l.classList.toggle('show', k === i)); }

// show the newest photo available up to this step (0 = the plain spill)
function showStage(step) {
  const base = $('.layer', scene2);                       // spill.jpg
  let target = base;
  for (let i = step - 1; i >= 0; i--) { if (stepLayers[i]) { target = stepLayers[i]; break; } }
  $$('.layer', scene2).forEach(l => l.classList.toggle('show', l === target));
}

// ONE button: each click deploys the next ingredient, in order
const LABELS = ['+ Mini Marshmallows', '+ Whipped Cream', '+ Rainbow Sprinkles', '+ Dusting of Cinnamon', '+ One (1) Cherry'];
const deployBtn = $('#deployBtn');

deployBtn.addEventListener('click', async () => {
  if (stepsDone >= STEPS.length || deployBtn.dataset.busy) return;
  deployBtn.dataset.busy = '1';
  await stepsReady;
  const step = STEPS[stepsDone];
  stepsDone++;
  rattle(scene2, 4 + stepsDone * 3);                    // shakes harder every step
  setTimeout(() => showStage(stepsDone), 250);          // swap to the next version of the photo
  const li = document.createElement('li');
  li.textContent = step.line;
  log2.appendChild(li);
  $('#p2Fill').style.width = stepsDone / 5 * 100 + '%';
  $('#p2Count').textContent = stepsDone + ' / 5 deployed';
  if (step.key === 'cherry') party();
  if (stepsDone < STEPS.length) {
    deployBtn.textContent = LABELS[stepsDone];
  } else {
    deployBtn.hidden = true;
    setTimeout(() => { $('#next2').hidden = false; $('#next2 .btn').focus(); }, 1400);
  }
  setTimeout(() => { delete deployBtn.dataset.busy; }, 500);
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
  }, 500 + i * 150));
}

// =====================================================================
//  PAGE 3: Enter The Dog
// =====================================================================
const scene3 = $('#scene3');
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

// The dog's scene starts on the finished dessert from page 2.
function setupDogScene() {
  const last = [...stepLayers].reverse().find(Boolean);
  if (last) $('#finalLayer').src = last.src;
}

// The dog's three photos, one per line. Missing ones fall back gracefully:
//   looking -> (no photo) the cartoon dog runs in over the dessert photo
//   eating  -> images/dog.jpg
//   done    -> (no photo) stays on the eating photo
const DOG_STEPS = [
  { files: ['images/dog/1-looking.jpg'] },
  { files: ['images/dog/2-eating.jpg', 'images/dog.jpg'] },
  { files: ['images/dog/3-done.jpg'] },
];
const dogLayers = [];                      // <img> per step, or null
const dogReady = (async () => {
  const found = await Promise.all(DOG_STEPS.map(async st => {
    for (const f of st.files) { if (await tryLoad(f)) return f; }
    return null;
  }));
  found.forEach((f, i) => {
    if (!f) { dogLayers[i] = null; return; }
    const img = document.createElement('img');
    img.className = 'layer';
    img.src = f;
    img.alt = ['The dog looking at the dessert', 'The dog eating the dessert', 'The dog, finished: the floor is clean'][i];
    scene3.insertBefore(img, dog3);
    dogLayers[i] = img;
  });
})();

function showDog(i) {                      // show dog photo i (or keep the previous one)
  const img = dogLayers[i];
  if (!img) return false;
  $$('.layer', scene3).forEach(l => l.classList.toggle('show', l === img));
  return true;
}

// No stopping him: sit back and watch the whole thing play out.
btnStop.addEventListener('click', async () => {
  if (watching) return;
  watching = true;
  btnStop.hidden = true;
  await dogReady;

  // 1. the dog notices the dessert
  sayLine(STOP_LINES[0]);
  if (showDog(0)) {
    rattle(scene3, 6);
  } else {
    dog3.classList.add('in');              // no photo yet: cartoon dog runs in
  }
  await wait(2800);

  // 2. the feast begins
  sayLine(STOP_LINES[1]);
  rattle(scene3, 10);
  await wait(300);
  showDog(1);
  dog3.classList.add('gone');
  await wait(2800);

  // 3. nothing left
  sayLine(STOP_LINES[2]);
  rattle(scene3, 18);
  showDog(2);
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
    $('#rmText').innerHTML = '\u201C' + f.innerHTML + '\u201D';   // keeps <strong> emphasis in the review text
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
