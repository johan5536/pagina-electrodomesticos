// Modal controls
function openModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.add('active');
}

function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('active');
}

// Close modals on overlay click
document.addEventListener('click', function (e) {
  if (e.target.classList.contains('modal-overlay')) {
    e.target.classList.remove('active');
  }
});

// Scroll to section helper
function scrollToSection(id) {
  const el = document.getElementById(id);
  if (el) el.scrollIntoView({ behavior: 'smooth' });
}

// --- Explorar ---
function goToCatalog() {
  scrollToSection('catalog');
}

function goToOffers() {
  scrollToSection('offers');
}

function showTechnology() {
  openModal('modal-tecnologia');
}

function showNovedades() {
  openModal('modal-novedades');
}

// --- Compañía ---
function showSobreNosotros() {
  scrollToSection('sobre-nosotros');
}

function showSostenibilidad() {
  openModal('modal-sostenibilidad');
}

function showCarreras() {
  openModal('modal-carreras');
}

// --- Soporte ---
function showAyuda() {
  openModal('modal-ayuda');
  // Reset form
  const form = document.getElementById('ayuda-form');
  if (form) form.reset();
  const descGroup = document.getElementById('descripcion-group');
  if (descGroup) descGroup.style.display = 'none';
}

function showGarantia() {
  scrollToSection('garantia');
}

function showContacto() {
  openModal('modal-contacto');
}

// Help form logic
function toggleDescription() {
  const select = document.getElementById('problema-select');
  const descGroup = document.getElementById('descripcion-group');
  if (select && descGroup) {
    descGroup.style.display = select.value === 'otro' ? 'block' : 'none';
  }
}

function submitAyuda(event) {
  event.preventDefault();

  const problema = document.getElementById('problema-select').value;
  const descripcion = document.getElementById('descripcion').value;
  const nombre = document.getElementById('ayuda-nombre').value.trim();
  const email = document.getElementById('ayuda-email').value.trim();
  const telefono = document.getElementById('ayuda-telefono').value.trim();

  if (!nombre || !email || !telefono) {
    alert('Por favor completa todos los datos personales.');
    return;
  }

  if (problema === 'otro' && !descripcion) {
    alert('Por describe tu problema en el campo de descripción.');
    return;
  }

  const data = {
    tipo: problema,
    descripcion: problema === 'otro' ? descripcion : '',
    nombre,
    email,
    telefono,
    fecha: new Date().toLocaleString('es-ES')
  };

  const stored = JSON.parse(localStorage.getItem('electrohub-ayuda') || '[]');
  stored.push(data);
  localStorage.setItem('electrohub-ayuda', JSON.stringify(stored));

  alert('¡Solicitud registrada! Nos pondremos en contacto contigo pronto.');
  closeModal('modal-ayuda');
}

document.addEventListener('DOMContentLoaded', function () {
  const select = document.getElementById('problema-select');
  if (select) {
    select.addEventListener('change', toggleDescription);
    toggleDescription();
  }

  const form = document.getElementById('ayuda-form');
  if (form) form.addEventListener('submit', submitAyuda);

  document.getElementById('auth-form-login')?.addEventListener('submit', loginUser);
  document.getElementById('auth-form-register')?.addEventListener('submit', registerUser);
  document.getElementById('search-input')?.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') searchProducts();
  });

  updateCartCount();
  updateUserUI();
});

// ========== USER / AUTH UI ==========
function updateUserUI() {
  const user = JSON.parse(localStorage.getItem('electrohub-user'));
  const area = document.getElementById('user-area');
  const nameEl = document.getElementById('user-name');
  if (user && area && nameEl) {
    area.style.display = 'flex';
    nameEl.textContent = user.name || user.email.split('@')[0];
  } else if (area) {
    area.style.display = 'none';
  }
}

function logoutUser() {
  localStorage.removeItem('electrohub-user');
  updateUserUI();
}

// ========== CART ==========
let cart = JSON.parse(localStorage.getItem('electrohub-cart') || '[]');

function addToCart(name, price) {
  cart.push({ name, price, id: Date.now() });
  localStorage.setItem('electrohub-cart', JSON.stringify(cart));
  updateCartCount();
  openModal('modal-cart');
  renderCart();
}

function removeFromCart(id) {
  cart = cart.filter(function (item) { return item.id !== id; });
  localStorage.setItem('electrohub-cart', JSON.stringify(cart));
  updateCartCount();
  renderCart();
}

function updateCartCount() {
  const badge = document.getElementById('cart-badge');
  if (badge) {
    const count = cart.length;
    badge.textContent = count;
    badge.style.display = count > 0 ? 'flex' : 'none';
  }
}

function renderCart() {
  const list = document.getElementById('cart-list');
  const totalEl = document.getElementById('cart-total');
  if (!list) return;

  if (cart.length === 0) {
    list.innerHTML =
      '<div class="cart-empty"><div class="icon material-symbols-outlined">shopping_cart</div><p>Tu carrito está vacío</p></div>';
    if (totalEl) totalEl.textContent = '';
    return;
  }

  let html = '';
  var total = 0;
  cart.forEach(function (item) {
    total += item.price;
    html +=
      '<div class="cart-item">' +
      '<span class="ci-name">' + item.name + '</span>' +
      '<div style="display:flex;align-items:center;gap:12px">' +
      '<span class="ci-price">$' + item.price.toFixed(2) + '</span>' +
      '<button class="ci-remove" onclick="removeFromCart(' + item.id + ')">&times;</button>' +
      '</div></div>';
  });
  list.innerHTML = html;
  if (totalEl) totalEl.innerHTML = '<span>Total</span><span>$' + total.toFixed(2) + '</span>';
}

function openCart() {
  openModal('modal-cart');
  renderCart();
}

function checkout() {
  if (cart.length === 0) {
    alert('Tu carrito está vacío.');
    return;
  }
  const user = JSON.parse(localStorage.getItem('electrohub-user'));
  if (user) {
    // Logged in → confirm order
    cart = [];
    localStorage.setItem('electrohub-cart', JSON.stringify(cart));
    updateCartCount();
    closeModal('modal-cart');
    openModal('modal-pedido-exitoso');
  } else {
    // Not logged in → show login/register
    closeModal('modal-cart');
    openModal('modal-login');
  }
}

// ========== AUTH ==========
function switchAuthTab(tab) {
  var tabs = document.querySelectorAll('.auth-tab');
  var forms = document.querySelectorAll('.auth-form');
  tabs.forEach(function (t) { t.classList.remove('active'); });
  forms.forEach(function (f) { f.classList.remove('active'); });
  if (tab === 'login') {
    document.getElementById('auth-tab-login').classList.add('active');
    document.getElementById('auth-form-login').classList.add('active');
  } else {
    document.getElementById('auth-tab-register').classList.add('active');
    document.getElementById('auth-form-register').classList.add('active');
  }
}

function loginUser(event) {
  event.preventDefault();
  const email = document.getElementById('login-email').value.trim();
  const password = document.getElementById('login-password').value.trim();
  if (!email || !password) {
    alert('Completa todos los campos.');
    return;
  }
  // Simple login: store user
  localStorage.setItem('electrohub-user', JSON.stringify({ email: email }));
  updateUserUI();
  closeModal('modal-login');
  // Proceed to checkout
  cart = [];
  localStorage.setItem('electrohub-cart', JSON.stringify(cart));
  updateCartCount();
  openModal('modal-pedido-exitoso');
}

function registerUser(event) {
  event.preventDefault();
  const name = document.getElementById('reg-name').value.trim();
  const email = document.getElementById('reg-email').value.trim();
  const password = document.getElementById('reg-password').value.trim();
  if (!name || !email || !password) {
    alert('Completa todos los campos.');
    return;
  }
  localStorage.setItem('electrohub-user', JSON.stringify({ name: name, email: email }));
  updateUserUI();
  closeModal('modal-login');
  cart = [];
  localStorage.setItem('electrohub-cart', JSON.stringify(cart));
  updateCartCount();
  openModal('modal-pedido-exitoso');
}

// ========== SEARCH ==========
function openSearch() {
  openModal('modal-search');
  document.getElementById('search-input').focus();
}

function searchProducts() {
  const query = document.getElementById('search-input').value.trim().toLowerCase();
  if (!query) return;
  // Simple search: scroll to catalog and try to find matching product
  scrollToSection('catalog');
  closeModal('modal-search');
  // Highlight the catalog section
  document.getElementById('search-input').value = '';
}

function searchHintClick(hint) {
  document.getElementById('search-input').value = hint;
  searchProducts();
}

// ========== INTERACTIVE EXPERIENCE ==========
function showIluminacion() {
  openModal('modal-feature');
  document.getElementById('feature-icon').textContent = 'light_mode';
  document.getElementById('feature-title').textContent = 'Iluminación Adaptativa';
  document.getElementById('feature-desc').innerHTML =
    'Sensores bio-rítmicos que ajustan la temperatura de color basándose en tu ciclo circadiano para maximizar el descanso y la productividad. ' +
    'La iluminación se adapta automáticamente a cada actividad: luz fría para concentración, luz cálida para relajación, y modo atardecer para conciliar el sueño.';
}

function showClima() {
  openModal('modal-feature');
  document.getElementById('feature-icon').textContent = 'thermostat';
  document.getElementById('feature-title').textContent = 'Clima Predictivo';
  document.getElementById('feature-desc').innerHTML =
    'IA integrada que aprende tus preferencias de temperatura y humedad, anticipándose a los cambios climáticos exteriores. ' +
    'El sistema ajusta la calefacción, el aire acondicionado y la ventilación de forma autónoma, ahorrando hasta un 35% de energía mientras mantiene el confort ideal.';
}

function showSeguridad() {
  openModal('modal-feature');
  document.getElementById('feature-icon').textContent = 'security';
  document.getElementById('feature-title').textContent = 'Seguridad Neural';
  document.getElementById('feature-desc').innerHTML =
    'Red neuronal de vigilancia que distingue entre residentes, visitantes y amenazas en tiempo real. ' +
    'Cámaras con reconocimiento facial, sensores de movimiento inteligentes y alertas predictivas que actúan antes de que ocurra un incidente. Control total desde tu móvil.';
}



