
const menuToggle = document.getElementById('mobile-menu-toggle');
const navCloseBtn = document.getElementById('nav-close-btn');
const navOverlay = document.getElementById('nav-overlay');
const navbar = document.getElementById('navbar');

function openMobileNav() {
  if (navbar) navbar.classList.add('open');
  if (navOverlay) navOverlay.classList.add('open');
  document.body.classList.add('nav-locked');
}

function closeMobileNav() {
  if (navbar) navbar.classList.remove('open');
  if (navOverlay) navOverlay.classList.remove('open');
  document.body.classList.remove('nav-locked');
}

if (menuToggle) menuToggle.addEventListener('click', openMobileNav);
if (navCloseBtn) navCloseBtn.addEventListener('click', closeMobileNav);
if (navOverlay) navOverlay.addEventListener('click', closeMobileNav);

document.querySelectorAll('#navbar-buttons button, #navbar-buttons a').forEach(el => {
  el.addEventListener('click', () => {
    if (window.innerWidth <= 900) closeMobileNav();
  });
});

const guestBox = document.getElementById('guest-box');
const userBox = document.getElementById('user-box');
const usernameDisplay = document.getElementById('username-display');
const logoutBtn = document.getElementById('logout-btn');

function refreshAccountState() {
  let savedUsername = null;
  try {
    savedUsername = localStorage.getItem('username');
  } catch (e) {
    savedUsername = null;
  }

  if (savedUsername) {
    if (guestBox) guestBox.classList.add('hidden');
    if (userBox) userBox.classList.remove('hidden');
    if (usernameDisplay) usernameDisplay.textContent = savedUsername;
  } else {
    if (guestBox) guestBox.classList.remove('hidden');
    if (userBox) userBox.classList.add('hidden');
  }
}
refreshAccountState();

if (logoutBtn) {
  logoutBtn.addEventListener('click', () => {
    try {
      localStorage.removeItem('username');
      localStorage.removeItem('email');
      localStorage.removeItem('password');
    } catch (e) {}
    refreshAccountState();
  });
}

const discountsSection = document.getElementById('discounts-section');
const menSection = document.getElementById('men-section');
const womenSection = document.getElementById('women-section');
const discountsBtn = document.getElementById('discounts-btn');

const selectionSection = document.querySelector('.selectionSection');
const signatureSection = document.querySelector('.signatureSection');
const selectionGrid = selectionSection ? selectionSection.querySelector('.product-grid') : null;
const signatureGrid = signatureSection ? signatureSection.querySelector('.product-grid') : null;

const favBtn = document.getElementById('fav');
const signatureBtn = document.getElementById('signature-btn');
const selectionCount = document.getElementById('selection-count');
const signatureCount = document.getElementById('signature-count');

function clearGenderActive() {
  document.querySelectorAll('.btn-gender').forEach(b => b.classList.remove('active'));
}

function showRegularSections() {
  if (discountsSection) discountsSection.hidden = true;
  if (menSection) menSection.hidden = false;
  if (womenSection) womenSection.hidden = false;
  if (selectionSection) selectionSection.hidden = true;
  if (signatureSection) signatureSection.hidden = true;

  if (discountsBtn) discountsBtn.classList.remove('active');
  if (signatureBtn) signatureBtn.classList.remove('active');
  if (favBtn) favBtn.classList.remove('active');
}

if (discountsBtn) {
  discountsBtn.addEventListener('click', () => {
    if (!discountsSection) {
      window.location.href = 'index.html?section=discounts-section';
      return;
    }
    if (discountsSection.hidden) {
      discountsSection.hidden = false;
      if (menSection) menSection.hidden = true;
      if (womenSection) womenSection.hidden = true;
      if (selectionSection) selectionSection.hidden = true;
      if (signatureSection) signatureSection.hidden = true;

      discountsBtn.classList.add('active');
      if (signatureBtn) signatureBtn.classList.remove('active');
      if (favBtn) favBtn.classList.remove('active');
      clearGenderActive();

      requestAnimationFrame(() => {
        discountsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    } else {
      showRegularSections();
    }
  });
}

document.querySelectorAll('.btn-gender').forEach(btn => {
  btn.addEventListener('click', () => {
    const section = document.getElementById(btn.dataset.target);
    if (!section) {

      window.location.href = `index.html?section=${btn.dataset.target}`;
      return;
    }
    showRegularSections();
    clearGenderActive();
    btn.classList.add('active');
    section.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
});

if (favBtn) {
  favBtn.addEventListener('click', () => {
    if (!selectionSection) {
      window.location.href = 'index.html?section=selection';
      return;
    }
    if (discountsSection) discountsSection.hidden = true;
    if (menSection) menSection.hidden = true;
    if (womenSection) womenSection.hidden = true;
    if (signatureSection) signatureSection.hidden = true;
    if (selectionSection) selectionSection.hidden = false;

    if (discountsBtn) discountsBtn.classList.remove('active');
    if (signatureBtn) signatureBtn.classList.remove('active');
    favBtn.classList.add('active');
    clearGenderActive();

    if (selectionSection) {
      requestAnimationFrame(() => {
        selectionSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  });
}

if (signatureBtn) {
  signatureBtn.addEventListener('click', () => {
    if (!signatureSection) {
      window.location.href = 'index.html?section=signature';
      return;
    }
    if (discountsSection) discountsSection.hidden = true;
    if (menSection) menSection.hidden = true;
    if (womenSection) womenSection.hidden = true;
    if (selectionSection) selectionSection.hidden = true;
    if (signatureSection) signatureSection.hidden = false;

    if (discountsBtn) discountsBtn.classList.remove('active');
    if (favBtn) favBtn.classList.remove('active');
    signatureBtn.classList.add('active');
    clearGenderActive();

    if (signatureSection) {
      requestAnimationFrame(() => {
        signatureSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    }
  });
}

function wireShopBtn(btn) {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    if (!card) return;

    const name = card.querySelector('h3') ? card.querySelector('h3').textContent : 'Product';
    const priceEl = card.querySelector('.price-current');
    const priceText = priceEl ? priceEl.textContent : '$0.00';

    openOrderModal(name, priceText);
  });
}

function wireClonedCard(card) {
  const shopBtn = card.querySelector('.shop-btn');
  if (shopBtn) wireShopBtn(shopBtn);
}

const FAVORITES_KEY = 'essence-favorites';
const SIGNATURE_KEY = 'essence-signature';

function loadIds(key) {
  try {
    const raw = localStorage.getItem(key);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (e) {
    return [];
  }
}

function saveIds(key, ids) {
  try {
    localStorage.setItem(key, JSON.stringify(ids));
  } catch (e) {}
}

let favorites = loadIds(FAVORITES_KEY);
let signature = loadIds(SIGNATURE_KEY);

function getProductId(card) {
  const h3 = card.querySelector('h3');
  if (h3 && h3.textContent.trim()) return h3.textContent.trim();
  const img = card.querySelector('img');
  return img && img.getAttribute('src') ? img.getAttribute('src') : null;
}

function allProductCards() {
  return document.querySelectorAll('.product-grid .product-card');
}

function syncHeartIcon(id, isActive) {
  allProductCards().forEach(card => {
    if (getProductId(card) !== id) return;
    const btn = card.querySelector('.heart-btn');
    if (!btn) return;
    const icon = btn.querySelector('i');
    btn.classList.toggle('active', isActive);
    if (icon) {
      icon.classList.toggle('far', !isActive);
      icon.classList.toggle('fas', isActive);
    }
  });
}

function syncBagIcon(id, isActive) {
  allProductCards().forEach(card => {
    if (getProductId(card) !== id) return;
    const btn = card.querySelector('.bag-btn');
    if (!btn) return;
    const icon = btn.querySelector('i');
    btn.classList.toggle('active', isActive);
    if (icon) {
      icon.classList.toggle('fa-shopping-bag', !isActive);
      icon.classList.toggle('fa-check', isActive);
    }
  });
}

function addCardToGrid(grid, sourceCard, id) {
  if (!grid) return;
  const already = Array.from(grid.querySelectorAll('.product-card')).some(
    c => getProductId(c) === id
  );
  if (already) return;
  const copy = sourceCard.cloneNode(true);
  const cardActions = copy.querySelector('.card-actions');
  if (cardActions) cardActions.remove();
  grid.appendChild(copy);
  wireClonedCard(copy);
}

function removeCardFromGrid(grid, id) {
  if (!grid) return;
  grid.querySelectorAll('.product-card').forEach(card => {
    if (getProductId(card) === id) card.remove();
  });
}

function toggleFavorite(id, sourceCard) {
  const idx = favorites.indexOf(id);
  const isActive = idx === -1;
  if (isActive) {
    favorites.push(id);
    addCardToGrid(selectionGrid, sourceCard, id);
  } else {
    favorites.splice(idx, 1);
    removeCardFromGrid(selectionGrid, id);
  }
  saveIds(FAVORITES_KEY, favorites);
  syncHeartIcon(id, isActive);
  if (selectionCount) selectionCount.textContent = favorites.length;
}

function toggleSignature(id, sourceCard) {
  const idx = signature.indexOf(id);
  const isActive = idx === -1;
  if (isActive) {
    signature.push(id);
    addCardToGrid(signatureGrid, sourceCard, id);
  } else {
    signature.splice(idx, 1);
    removeCardFromGrid(signatureGrid, id);
  }
  saveIds(SIGNATURE_KEY, signature);
  syncBagIcon(id, isActive);
  if (signatureCount) signatureCount.textContent = signature.length;
}

document.querySelectorAll('.heart-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    if (!card) return;
    const id = getProductId(card);
    if (!id) return;
    toggleFavorite(id, card);
  });
});

document.querySelectorAll('.bag-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const card = btn.closest('.product-card');
    if (!card) return;
    const id = getProductId(card);
    if (!id) return;
    toggleSignature(id, card);
  });
});

document.querySelectorAll('.shop-btn').forEach(wireShopBtn);

(function restoreSavedState() {
  const seenFav = new Set();
  const seenSig = new Set();

  allProductCards().forEach(card => {
    const id = getProductId(card);
    if (!id) return;
    if (favorites.includes(id) && !seenFav.has(id)) {
      seenFav.add(id);
      addCardToGrid(selectionGrid, card, id);
    }
    if (signature.includes(id) && !seenSig.has(id)) {
      seenSig.add(id);
      addCardToGrid(signatureGrid, card, id);
    }
  });

  favorites.forEach(id => syncHeartIcon(id, true));
  signature.forEach(id => syncBagIcon(id, true));

  if (selectionCount) selectionCount.textContent = favorites.length;
  if (signatureCount) signatureCount.textContent = signature.length;
})();

const newsletterForm = document.getElementById('newsletter-form');
const newsletterEmail = document.getElementById('newsletter-email');

if (newsletterForm) {
  newsletterForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (!newsletterEmail) return;

    try {
      const response = await fetch('http://localhost:5274/api/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: newsletterEmail.value.trim() })
      });
      if (!response.ok) throw new Error('Subscribe failed');

      showToast('Thanks for subscribing, ' + newsletterEmail.value + '!');
      newsletterEmail.value = '';
    } catch (error) {
      console.error(error);
      showToast('Could not subscribe. Please try again.');
    }
  });
}

const orderModalOverlay = document.getElementById('order-modal-overlay');
const orderModalClose = document.getElementById('order-modal-close');
const orderFormView = document.getElementById('order-form-view');
const orderSuccessView = document.getElementById('order-success-view');
const orderProductName = document.getElementById('order-product-name');
const orderProductPrice = document.getElementById('order-product-price');
const orderForm = document.getElementById('order-form');
const orderNameInput = document.getElementById('order-name');
const orderEmailInput = document.getElementById('order-email');
const orderPhoneInput = document.getElementById('order-phone');
const orderAddressInput = document.getElementById('order-address');
const orderQtyInput = document.getElementById('order-qty');
const qtyDecreaseBtn = document.getElementById('qty-decrease');
const qtyIncreaseBtn = document.getElementById('qty-increase');
const orderTotalPrice = document.getElementById('order-total-price');
const orderFormError = document.getElementById('order-form-error');

const QTY_MIN = 1;
const QTY_MAX = 20;
let currentUnitPrice = 0;
let currentProductName = '';
const API_URL = 'http://localhost:5274/api';

function parsePrice(text) {
  const value = parseFloat(String(text).replace(/[^0-9.]/g, ''));
  return isNaN(value) ? 0 : value;
}

function formatPrice(value) {
  return '$' + value.toFixed(2);
}

function clampQty(value) {
  let qty = parseInt(value, 10);
  if (isNaN(qty)) qty = QTY_MIN;
  if (qty < QTY_MIN) qty = QTY_MIN;
  if (qty > QTY_MAX) qty = QTY_MAX;
  return qty;
}

function updateOrderTotal() {
  if (!orderQtyInput || !orderTotalPrice) return;
  const qty = clampQty(orderQtyInput.value);
  orderQtyInput.value = qty;
  orderTotalPrice.textContent = formatPrice(currentUnitPrice * qty);
}

function openOrderModal(name, priceText) {
  currentUnitPrice = parsePrice(priceText);
  currentProductName = name;

  if (orderProductName) orderProductName.textContent = name;
  if (orderProductPrice) orderProductPrice.textContent = formatPrice(currentUnitPrice);

  if (orderForm) orderForm.reset();
  if (orderQtyInput) orderQtyInput.value = 1;
  if (orderFormError) orderFormError.textContent = '';
  updateOrderTotal();

  if (orderFormView) orderFormView.classList.remove('hidden');
  if (orderSuccessView) orderSuccessView.classList.add('hidden');

  if (orderModalOverlay) orderModalOverlay.classList.add('open');
  document.body.classList.add('nav-locked');
}

function closeOrderModal() {
  if (orderModalOverlay) orderModalOverlay.classList.remove('open');
  document.body.classList.remove('nav-locked');
}

if (orderModalClose) orderModalClose.addEventListener('click', closeOrderModal);
if (orderModalOverlay) {
  orderModalOverlay.addEventListener('click', e => {
    if (e.target === orderModalOverlay) closeOrderModal();
  });
}

if (qtyDecreaseBtn) {
  qtyDecreaseBtn.addEventListener('click', () => {
    if (orderQtyInput) {
      orderQtyInput.value = clampQty(Number(orderQtyInput.value) - 1);
      updateOrderTotal();
    }
  });
}

if (qtyIncreaseBtn) {
  qtyIncreaseBtn.addEventListener('click', () => {
    if (orderQtyInput) {
      orderQtyInput.value = clampQty(Number(orderQtyInput.value) + 1);
      updateOrderTotal();
    }
  });
}

if (orderQtyInput) {
  orderQtyInput.addEventListener('input', updateOrderTotal);
  orderQtyInput.addEventListener('blur', updateOrderTotal);
}

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

if (orderForm) {
  orderForm.addEventListener('submit', async e => {
    e.preventDefault();
    if (orderFormError) orderFormError.textContent = '';

    const name = orderNameInput ? orderNameInput.value.trim() : '';
    const email = orderEmailInput ? orderEmailInput.value.trim() : '';
    const phone = orderPhoneInput ? orderPhoneInput.value.trim() : '';
    const address = orderAddressInput ? orderAddressInput.value.trim() : '';

    if (!name || !email || !phone || !address) {
      if (orderFormError) orderFormError.textContent = 'Please fill in all fields.';
      return;
    }

    if (!emailPattern.test(email)) {
      if (orderFormError) orderFormError.textContent = 'Please enter a valid email address.';
      return;
    }

    if (phone.replace(/\D/g, '').length < 8) {
      if (orderFormError) orderFormError.textContent = 'Please enter a valid phone number.';
      return;
    }

    const submitBtn = orderForm.querySelector('[type="submit"]');
    if (submitBtn) submitBtn.disabled = true;

    try {
      const productsResponse = await fetch(`${API_URL}/products`);
      if (!productsResponse.ok) throw new Error('Could not load products');

      const products = await productsResponse.json();
      const product = products.find(p => p.name === currentProductName.trim());
      if (!product) throw new Error('Product not found');

      const response = await fetch(`${API_URL}/orders`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          quantity: clampQty(orderQtyInput ? orderQtyInput.value : 1),
          customerName: name,
          email,
          phone,
          address
        })
      });
      if (!response.ok) throw new Error('Order failed');

      if (orderFormView) orderFormView.classList.add('hidden');
      if (orderSuccessView) orderSuccessView.classList.remove('hidden');

      setTimeout(() => {
        closeOrderModal();
      }, 2200);
    } catch (error) {
      console.error(error);
      if (orderFormError) orderFormError.textContent = 'Could not send your order. Please try again.';
    } finally {
      if (submitBtn) submitBtn.disabled = false;
    }
  });
}
const heroDiscountsBtn = document.getElementById('hero-discounts-btn');
if (heroDiscountsBtn && discountsBtn) {
  heroDiscountsBtn.addEventListener('click', () => {
    discountsBtn.click();
  });
}

(function openSectionFromQuery() {
  const params = new URLSearchParams(window.location.search);
  const target = params.get('section');
  if (!target) return;

  let btnToClick = null;
  if (target === 'discounts-section') btnToClick = discountsBtn;
  else if (target === 'selection') btnToClick = favBtn;
  else if (target === 'signature') btnToClick = signatureBtn;
  else btnToClick = document.querySelector(`.btn-gender[data-target="${target}"]`);

  if (btnToClick) {
    requestAnimationFrame(() => btnToClick.click());
  }

  window.history.replaceState({}, '', window.location.pathname);
})();

function showToast(message) {
  const old = document.getElementById('site-toast');
  if (old) old.remove();

  const toast = document.createElement('div');
  toast.id = 'site-toast';
  toast.setAttribute('role', 'status');
  toast.textContent = message;
  toast.style.cssText = `
    position: fixed; bottom: 30px; left: 50%; transform: translateX(-50%);
    z-index: 9999; max-width: 90%; padding: 16px 28px; text-align: center;
    background: var(--bg-card); color: var(--text-primary);
    border: 1px solid var(--accent-gold); font-size: 13px; letter-spacing: 1px;
    box-shadow: 0 10px 30px rgba(0, 0, 0, 0.35);
  `;

  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3500);
}

function createProductCard(product) {
  const card = document.createElement('div');
  card.className = 'product-card';
  card.innerHTML = `
    <div class="image-wrapper">
      <img loading="lazy" />
      <div class="card-actions">
        <button class="icon-btn heart-btn" aria-label="Add to wishlist"><i class="far fa-heart"></i></button>
        <button class="icon-btn bag-btn" aria-label="Add to bag"><i class="fas fa-shopping-bag"></i></button>
      </div>
    </div>
    <h3></h3>
    <div class="price-row"><span class="price-current"></span></div>
    <button class="shop-btn"><i class="fas fa-bag-shopping"></i> Shop Now</button>
  `;

  const img = card.querySelector('img');
  img.src = product.imageUrl;
  img.alt = product.name;
  card.querySelector('h3').textContent = product.name;
  card.querySelector('.price-current').textContent = formatPrice(product.price);

  if (product.oldPrice > product.price) {
    const old = document.createElement('span');
    old.className = 'price-old';
    old.textContent = formatPrice(product.oldPrice);
    card.querySelector('.price-row').prepend(old);

    const badge = document.createElement('span');
    badge.className = 'discount-badge';
    badge.textContent = `-${Math.round((1 - product.price / product.oldPrice) * 100)}%`;
    card.querySelector('.image-wrapper').prepend(badge);
  }

  wireShopBtn(card.querySelector('.shop-btn'));
  card.querySelector('.heart-btn').addEventListener('click', () => toggleFavorite(product.name, card));
  card.querySelector('.bag-btn').addEventListener('click', () => toggleSignature(product.name, card));
  return card;
}

function fillGrid(section, products) {
  const grid = section ? section.querySelector('.product-grid') : null;
  if (grid) grid.replaceChildren(...products.map(createProductCard));
}

async function loadProducts() {
  if (!menSection && !womenSection) return;

  try {
    const response = await fetch(`${API_URL}/products`);
    if (!response.ok) throw new Error('Could not load products');
    const products = await response.json();

    fillGrid(menSection, products.filter(p => p.category === 'Men'));
    fillGrid(womenSection, products.filter(p => p.category === 'Women'));
    fillGrid(discountsSection, products.filter(p => p.oldPrice > p.price));

    [
      [selectionGrid, favorites],
      [signatureGrid, signature]
    ].forEach(([grid, ids]) => {
      if (!grid) return;
      grid.querySelectorAll('.product-card').forEach(card => card.remove());
      ids.forEach(id => {
        const source = Array.from(allProductCards()).find(card => getProductId(card) === id);
        if (source) addCardToGrid(grid, source, id);
      });
    });

    favorites.forEach(id => syncHeartIcon(id, true));
    signature.forEach(id => syncBagIcon(id, true));
  } catch (error) {
    console.error(error);
  }
}

loadProducts();
