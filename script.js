// ---------- 1. Placeholder for photos that aren't added yet ----------
document.querySelectorAll('.photo img').forEach(img => {
  img.addEventListener('error', () => {
    const box = document.createElement('div');
    box.className = 'placeholder';
    box.innerHTML = `<span>Photo coming soon<small>Add ${img.getAttribute('src')}</small></span>`;
    img.replaceWith(box);
  });
});

// ---------- 2. Fade chapters in as you scroll ----------
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('show');
      revealObserver.unobserve(entry.target);
    }
  });
}, { threshold: 0.12 });
document.querySelectorAll('.reveal').forEach(el => revealObserver.observe(el));

// ---------- 3. Click a photo to enlarge it ----------
const lightbox = document.getElementById('lightbox');
const lbImg = document.getElementById('lbImg');
const lbCap = document.getElementById('lbCap');

document.addEventListener('click', e => {
  const img = e.target.closest('.photo img');
  if (img) {
    lbImg.src = img.src;
    lbImg.alt = img.alt;
    lbCap.textContent = img.dataset.caption || img.alt;
    lightbox.hidden = false;
  } else if (e.target === lightbox || e.target.id === 'lbClose') {
    lightbox.hidden = true;
  }
});
const reviewModal = document.getElementById('reviewModal');
let lastReview = null;
document.querySelectorAll('.review').forEach(card => {
  card.addEventListener('click', () => {
    const f = card.querySelector('.full');
    document.getElementById('rmStars').textContent = f.dataset.stars;
    document.getElementById('rmName').textContent = f.dataset.name;
    document.getElementById('rmTag').textContent = f.dataset.tag;
    document.getElementById('rmText').innerHTML = '\u201C' + f.innerHTML + '\u201D';   // keeps <strong> emphasis
    lastReview = card;
    reviewModal.hidden = false;
    document.getElementById('rmClose').focus();
  });
});
function closeReview() { reviewModal.hidden = true; if (lastReview) lastReview.focus(); }
reviewModal.addEventListener('click', e => { if (e.target === reviewModal || e.target.id === 'rmClose') closeReview(); });
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') { lightbox.hidden = true; if (!reviewModal.hidden) closeReview(); }
});

// ---------- 4. "Reconstruct the Scene" mini game ----------
const MAX = 12;                       // topping limit before the dogs lose patience
const stage = document.getElementById('stage');
const puddle = document.getElementById('puddle');
const mug = document.getElementById('mug');
const dog = document.getElementById('gameDog');
const peek = document.getElementById('peek');
const statusEl = document.getElementById('status');
const meterFill = document.getElementById('meterFill');
const meterCount = document.getElementById('meterCount');
const buttons = document.querySelectorAll('.controls .chip');
let toppings = [];
let busy = false;
let hasSpill = true;                 // false once the puddle has been eaten or flattened

const say = msg => { statusEl.textContent = msg; };
const wait = ms => new Promise(r => setTimeout(r, ms));
const rand = (a, b) => a + Math.random() * (b - a);

function setBusy(v, keepReset = false) {
  busy = v;
  buttons.forEach(b => { b.disabled = v && !(keepReset && b.id === 'reset'); });
}

function updateMeter() {
  const n = toppings.length;
  meterFill.style.width = Math.min(100, n / MAX * 100) + '%';
  meterFill.className = 'meter-fill' + (n >= 10 ? ' danger' : n >= 7 ? ' warn' : '');
  meterCount.textContent = n + ' / ' + MAX + ' toppings';
  peek.classList.toggle('show', n >= 8 && n < MAX);
}

function addTopping(emoji) {
  const t = document.createElement('span');
  t.className = 'top';
  t.textContent = emoji;
  t.style.left = rand(24, 68) + '%';
  t.style.top = rand(52, 68) + '%';
  t.style.setProperty('--r', rand(-25, 25) + 'deg');
  stage.appendChild(t);
  // ripple where it lands
  const sp = document.createElement('span');
  sp.className = 'splash';
  sp.style.left = `calc(${t.style.left} + 10px)`;
  sp.style.top = `calc(${t.style.top} + 18px)`;
  stage.appendChild(sp);
  setTimeout(() => sp.remove(), 1200);
  setTimeout(() => { puddle.classList.remove('pulse'); void puddle.offsetWidth; puddle.classList.add('pulse'); }, 550);
  toppings.push(t);
  updateMeter();
}

async function stampede() {
  setBusy(true, false);
  say('Too many toppings. The dogs have been alerted.');
  const banner = document.createElement('div');
  banner.className = 'banner';
  banner.textContent = '🚨 TOO MANY TOPPINGS 🚨';
  stage.appendChild(banner);
  stage.classList.add('shake');
  for (let i = 0; i < 5; i++) {
    const d = document.createElement('div');
    d.className = 'stampede-dog';
    d.style.bottom = (10 + (i % 3) * 38) + 'px';
    d.style.animationDelay = (i * 0.25) + 's';
    d.innerHTML = '<span>🐕</span>';
    stage.appendChild(d);
    setTimeout(() => d.remove(), 3200);
    for (let k = 0; k < 4; k++) {          // dust trail
      setTimeout(() => {
        const du = document.createElement('span');
        du.className = 'dust'; du.textContent = '💨';
        du.style.left = (d.offsetLeft + 60) + 'px';
        du.style.bottom = (parseInt(d.style.bottom) + 10) + 'px';
        stage.appendChild(du);
        setTimeout(() => du.remove(), 1000);
      }, i * 250 + k * 380);
    }
  }
  await wait(900);
  toppings.forEach((t, i) => setTimeout(() => t.classList.add('squish'), i * 60));
  puddle.classList.add('smeared');
  hasSpill = false;
  await wait(2300);
  stage.classList.remove('shake');
  banner.remove();
  peek.classList.remove('show');
  say('Everything is flattened. Hit "Spill again" to start over.');
  setBusy(false);
  buttons.forEach(b => { b.disabled = b.id !== 'reset'; });
}

document.querySelectorAll('[data-topping]').forEach(btn => {
  btn.addEventListener('click', () => {
    if (busy) return;
    if (!hasSpill) return say('There is no spill. Hit "Spill again" first.');
    addTopping(btn.dataset.topping);
    const n = toppings.length;
    if (n >= MAX) return stampede();
    if (n < 3) say('Not bad. Keep going.');
    else if (n < 7) say('Now it looks fancy.');
    else if (n < 10) say('Something is watching from the doorway...');
    else say('Dogs are gathering. This is your last warning.');
  });
});

async function disapprove(reason) {
  dog.classList.remove('out');
  dog.classList.add('in');
  say('The witness approaches...');
  await wait(1400);
  const bub = document.createElement('div');
  bub.className = 'bubble';
  bub.textContent = '😒 👎';
  stage.appendChild(bub);
  dog.classList.add('shake');
  say(reason);
  await wait(2200);
  bub.remove();
  dog.classList.remove('shake', 'in');
  dog.classList.add('out');
  await wait(1400);
  dog.classList.remove('out');
}

document.getElementById('letDog').addEventListener('click', async () => {
  if (busy) return;
  setBusy(true);
  peek.classList.remove('show');
  if (!hasSpill) {
    await disapprove('The witness found no spill. Complaint filed. Hit "Spill again".');
    return setBusy(false);
  }
  if (toppings.length <= 2) {
    await disapprove(toppings.length
      ? 'The witness sniffs it and disapproves. That is not a masterpiece. Try at least 3 toppings.'
      : 'The witness stares at a plain puddle and disapproves. Add at least 3 toppings.');
    return setBusy(false);
  }
  dog.classList.remove('out');
  dog.classList.add('in');
  say('The witness approaches...');
  await wait(1300);
  for (const t of toppings) { t.classList.add('gone'); await wait(220); }   // one chomp at a time
  puddle.classList.add('eaten');
  await wait(900);
  say('Slurp. All gone. The floor has never been cleaner.');
  const h = document.createElement('span');
  h.className = 'heart'; h.textContent = '❤️';
  h.style.left = 'calc(50% + 10px)'; h.style.bottom = '110px';
  stage.appendChild(h);
  setTimeout(() => h.remove(), 1300);
  dog.classList.remove('in');
  dog.classList.add('out');
  await wait(1400);
  toppings.forEach(t => t.remove());
  toppings = [];
  hasSpill = false;
  dog.classList.remove('out');
  updateMeter();
  setBusy(false);
});

async function spillAgain() {
  setBusy(true, true);
  hasSpill = true;
  toppings.forEach(t => t.remove());
  toppings = [];
  dog.classList.remove('in', 'out');
  puddle.className = 'puddle';
  peek.classList.remove('show');
  updateMeter();
  say('Oops. Another spill. Perfect.');
  mug.classList.remove('pour'); void mug.offsetWidth; mug.classList.add('pour');
  puddle.style.opacity = 0;
  await wait(500);
  puddle.style.opacity = '';
  puddle.classList.add('grow');
  await wait(1100);
  puddle.classList.remove('grow');
  setBusy(false);
}
document.getElementById('reset').addEventListener('click', spillAgain);
