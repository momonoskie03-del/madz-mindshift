/* ═══════════════════════════════════════
   LOADER
═══════════════════════════════════════ */
window.addEventListener('load', () => {
  setTimeout(() => {
    document.getElementById('loader').classList.add('hide');
  }, 2000);
});

/* ═══════════════════════════════════════
   NAV — SCROLL EFFECT
═══════════════════════════════════════ */
window.addEventListener('scroll', () => {
  document.getElementById('navbar').classList.toggle('scrolled', window.scrollY > 60);
});

/* ═══════════════════════════════════════
   HAMBURGER MENU
═══════════════════════════════════════ */
const hamburger  = document.getElementById('hamburger');
const mobileNav  = document.getElementById('mobileNav');

hamburger.addEventListener('click', () => {
  hamburger.classList.toggle('open');
  mobileNav.classList.toggle('open');
  document.body.style.overflow = mobileNav.classList.contains('open') ? 'hidden' : '';
});

function closeMobile() {
  hamburger.classList.remove('open');
  mobileNav.classList.remove('open');
  document.body.style.overflow = '';
}

/* ═══════════════════════════════════════
   SCROLL REVEAL
═══════════════════════════════════════ */
const revealEls = document.querySelectorAll('.reveal, .reveal-left, .reveal-right');
const revealObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting) e.target.classList.add('visible');
  });
}, { threshold: 0.12 });

revealEls.forEach(el => revealObserver.observe(el));

/* ═══════════════════════════════════════
   COUNTER ANIMATION
═══════════════════════════════════════ */
function animateCounter(el) {
  const target   = parseInt(el.dataset.target);
  const duration = 2000;
  const step     = 50;
  const inc      = Math.ceil(target / (duration / step));
  let current    = 0;

  const timer = setInterval(() => {
    current = Math.min(current + inc, target);
    el.textContent = current.toLocaleString() + '+';
    if (current >= target) clearInterval(timer);
  }, step);
}

const counterObserver = new IntersectionObserver(entries => {
  entries.forEach(e => {
    if (e.isIntersecting && e.target.dataset.target) {
      animateCounter(e.target);
      counterObserver.unobserve(e.target);
    }
  });
}, { threshold: 0.5 });

document.querySelectorAll('[data-target]').forEach(el => counterObserver.observe(el));

/* ═══════════════════════════════════════
   MENU TABS FILTER
═══════════════════════════════════════ */
document.getElementById('menuTabs').addEventListener('click', e => {
  if (!e.target.classList.contains('tab')) return;

  document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
  e.target.classList.add('active');

  const cat = e.target.dataset.cat;
  document.querySelectorAll('.menu-card').forEach(card => {
    const match = cat === 'all' || card.dataset.cat === cat;
    card.classList.toggle('visible-card', match);
  });
});

/* ═══════════════════════════════════════
   GALLERY LIGHTBOX
═══════════════════════════════════════ */
function openLightbox(emoji) {
  document.getElementById('lightboxImg').textContent = emoji;
  document.getElementById('lightbox').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeLightbox() {
  document.getElementById('lightbox').classList.remove('open');
  document.body.style.overflow = '';
}

document.getElementById('lightbox').addEventListener('click', e => {
  if (e.target === e.currentTarget) closeLightbox();
});

/* ═══════════════════════════════════════
   CART SYSTEM
═══════════════════════════════════════ */
let cart = {};

function addToCart(name) {
  cart[name] = (cart[name] || 0) + 1;
  updateCartUI();
  showToast(name);
}

function changeQty(name, delta) {
  cart[name] = (cart[name] || 0) + delta;
  if (cart[name] <= 0) delete cart[name];
  updateCartUI();
}

function updateCartUI() {
  const keys      = Object.keys(cart);
  const totalQty  = keys.reduce((sum, k) => sum + cart[k], 0);
  const cartBar   = document.getElementById('cartBar');

  document.getElementById('cartCount').textContent   = totalQty;
  document.getElementById('cartTotalBar').textContent = '₱ —';
  document.getElementById('cartPreview').textContent  =
    keys.length
      ? keys.slice(0, 2).join(', ') + (keys.length > 2 ? '…' : '')
      : 'No items yet';

  cartBar.classList.toggle('visible', totalQty > 0);

  // Update drawer list
  const list = document.getElementById('cartList');
  if (!keys.length) {
    list.innerHTML = '<div class="empty-cart"><span>🛒</span>Your cart is empty</div>';
    return;
  }

  list.innerHTML = keys.map(k => `
    <div class="cart-row">
      <div class="cr-name">${k}</div>
      <div class="qty-ctrl">
        <button class="qty-btn" onclick="changeQty('${k}', -1)">−</button>
        <span class="qty-n">${cart[k]}</span>
        <button class="qty-btn" onclick="changeQty('${k}', 1)">+</button>
      </div>
      <div class="cr-price">x${cart[k]}</div>
    </div>
  `).join('');
}

function openCart() {
  document.getElementById('cartModal').classList.add('open');
  document.body.style.overflow = 'hidden';
}

function closeCart() {
  document.getElementById('cartModal').classList.remove('open');
  document.body.style.overflow = '';
}

function checkout() {
  const keys = Object.keys(cart);
  if (!keys.length) return;

  const msg = encodeURIComponent(
    'Hello Jershza Snack Place! I want to order:\n' +
    keys.map(k => `• ${k} x${cart[k]}`).join('\n')
  );
  window.open('https://wa.me/639155905014?text=' + msg, '_blank');
}

// Init cart UI
updateCartUI();

/* ═══════════════════════════════════════
   TOAST NOTIFICATION
═══════════════════════════════════════ */
const toastEl  = document.getElementById('toast');
const toastMsg = document.getElementById('toastMsg');
let toastTimer;

function showToast(name) {
  toastMsg.textContent = name + ' added!';
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2500);
}

/* ═══════════════════════════════════════
   ORDER FORM
═══════════════════════════════════════ */
function toggleDelivery() {
  const val   = document.getElementById('orderType').value;
  const group = document.getElementById('deliveryGroup');
  group.style.display = val === 'Delivery' ? 'block' : 'none';
}

function submitOrder(e) {
  e.preventDefault();

  const name  = document.getElementById('fname').value.trim();
  const phone = document.getElementById('phone').value.trim();
  const type  = document.getElementById('orderType').value;
  const food  = document.getElementById('foodSel').value;
  const qty   = document.getElementById('qty').value;
  const date  = document.getElementById('odate').value;
  const time  = document.getElementById('otime').value;
  const notes = document.getElementById('notes').value.trim();
  const addr  = document.getElementById('deliveryAddr')?.value.trim() || '';
  const msg   = document.getElementById('formMsg');

  // Validation
  if (!name || !phone || !type || !food || !qty || !date || !time) {
    msg.style.display    = 'block';
    msg.style.background = 'rgba(220,50,50,.15)';
    msg.style.border     = '1px solid rgba(220,50,50,.3)';
    msg.style.color      = '#f87171';
    msg.textContent      = '⚠️ Please fill in all required fields.';
    return;
  }

  // Build WhatsApp message
  const waText = encodeURIComponent(
    `🍽️ New Order — Jershza Snack Place Website\n\n` +
    `Name: ${name}\n` +
    `Phone: ${phone}\n` +
    `Order Type: ${type}\n` +
    (type === 'Delivery' && addr ? `Address: ${addr}\n` : '') +
    `Food: ${food} x${qty}\n` +
    `Date & Time: ${date} at ${time}\n` +
    `Notes: ${notes || 'None'}`
  );

  window.open('https://wa.me/639155905014?text=' + waText, '_blank');

  // Success message
  msg.style.display    = 'block';
  msg.style.background = 'rgba(50,200,100,.1)';
  msg.style.border     = '1px solid rgba(50,200,100,.3)';
  msg.style.color      = '#4ade80';
  msg.textContent      = '✅ Order submitted! Opening WhatsApp...';

  document.getElementById('orderForm').reset();
  toggleDelivery();
}

/* ═══════════════════════════════════════
   MESSENGER BUTTON
═══════════════════════════════════════ */
function openMessenger() {
  window.open('https://m.me/JershzaSnackPlace', '_blank');
}

/* ═══════════════════════════════════════
   SET MIN DATE ON FORM
═══════════════════════════════════════ */
(function setMinDate() {
  const today = new Date().toISOString().split('T')[0];
  const dateInput = document.getElementById('odate');
  if (dateInput) {
    dateInput.min   = today;
    dateInput.value = today;
  }
})();