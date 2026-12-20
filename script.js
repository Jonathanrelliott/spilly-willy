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
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') lightbox.hidden = true;
});

// ---------- 4. "Make your own spill" mini game ----------
const puddle = document.getElementById('puddle');
const dog = document.getElementById('dog');
const status = document.getElementById('status');
let count = 0;

function say(msg) { status.textContent = msg; }

document.querySelectorAll('[data-topping]').forEach(btn => {
  btn.addEventListener('click', () => {
    const t = document.createElement('span');
    t.className = 'top';
    t.textContent = btn.dataset.topping;
    t.style.left = Math.random() * 85 + '%';
    t.style.top = Math.random() * 65 + '%';
    puddle.appendChild(t);
    count++;
    if (count < 3) say('Not bad. Keep going.');
    else if (count < 8) say('Now it looks fancy.');
    else say('A true masterpiece. The dog is getting suspicious.');
  });
});

document.getElementById('letDog').addEventListener('click', () => {
  dog.classList.add('in');
  say(count ? 'The dog approves.' : 'The dog finds an empty puddle and judges you.');
  setTimeout(() => {
    puddle.classList.add('gone');
    say(count ? 'Slurp. All gone. Spill boldly!' : 'Nothing to eat. Add some toppings first!');
  }, 1500);
});

document.getElementById('reset').addEventListener('click', () => {
  puddle.innerHTML = '';
  puddle.classList.remove('gone');
  dog.classList.remove('in');
  count = 0;
  say('Oops. Another spill. Perfect.');
});
