// Shared theme, responsive navigation and dynamic footer.
const root = document.documentElement;
const themeButton = document.querySelector('#theme-toggle');
const menuButton = document.querySelector('#menu-toggle');
const navigation = document.querySelector('#navigation');

function setTheme(theme) {
  root.dataset.theme = theme;
  themeButton.setAttribute('aria-label', theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme');
  try { localStorage.setItem('cozy-theme', theme); } catch (error) { /* Storage may be disabled. */ }
}
setTheme(root.dataset.theme === 'dark' ? 'dark' : 'light');
themeButton.addEventListener('click', () => setTheme(root.dataset.theme === 'dark' ? 'light' : 'dark'));

function closeMenu() {
  navigation.classList.remove('open');
  menuButton.setAttribute('aria-expanded', 'false');
  menuButton.setAttribute('aria-label', 'Open menu');
}
menuButton.addEventListener('click', () => {
  const open = navigation.classList.toggle('open');
  menuButton.setAttribute('aria-expanded', String(open));
  menuButton.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
});
navigation.addEventListener('click', closeMenu);
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && navigation.classList.contains('open')) {
    closeMenu(); menuButton.focus();
  }
});
document.querySelector('#year').textContent = new Date().getFullYear();

function createProductCard(item) {
  const card = document.createElement('article');
  card.className = 'product-card';
  const img = document.createElement('img');
  img.src = item.image;
  img.alt = item.name + ' crochet product photo';
  if (item.name === 'Bunny Keychain' || item.name === 'Leaf Coaster Set') img.className = 'contain-photo';
  img.loading = 'lazy';
  const info = document.createElement('div');
  info.className = 'product-info';
  const group = document.createElement('div');
  group.className = 'product-category';
  group.textContent = item.category;
  const name = document.createElement('h3');
  name.textContent = item.name;
  const bottom = document.createElement('div');
  bottom.className = 'product-bottom';
  const price = document.createElement('span');
  price.className = 'price';
  price.textContent = 'Rs. ' + item.price.toLocaleString('en-PK');
  const link = document.createElement('a');
  link.className = 'button button-outline';
  link.textContent = 'Enquire';
  link.href = 'contact.html?' + new URLSearchParams({category: item.category, product: item.name});
  link.setAttribute('aria-label', 'Enquire about ' + item.name);
  bottom.append(price, link);
  info.append(group, name, bottom);
  card.append(img, info);
  return card;
}

// Home: show three highlights from the same product data file.
const featured = document.querySelector('#featured-grid');
if (featured) {
  const status = document.querySelector('#featured-status');
  const picks = ['Berry Shoulder Bag', 'Tulip Hair Clip', 'Leaf Coaster Set'];
  fetch('data/items.json')
    .then(response => {
      if (!response.ok) throw new Error('Unable to load products');
      return response.json();
    })
    .then(items => {
      picks.forEach(name => {
        const item = items.find(product => product.name === name);
        if (item) featured.append(createProductCard(item));
      });
      status.hidden = true;
    })
    .catch(() => {
      status.textContent = 'Featured products could not be loaded. Visit the gallery to try again.';
    });
}

// Gallery: read separate JSON data and apply both filters together.
const grid = document.querySelector('#product-grid');
if (grid) {
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const count = document.querySelector('#result-count');
  const empty = document.querySelector('#empty-state');
  const reset = document.querySelector('#reset-filters');
  const queryCategory = new URLSearchParams(location.search).get('category');
  if ([...category.options].some(option => option.value === queryCategory)) category.value = queryCategory;
  let items = [];
  let loaded = false;
  function renderProducts() {
    if (!loaded) return;
    const query = search.value.trim().toLowerCase();
    const filtered = items.filter(item =>
      item.name.toLowerCase().includes(query) &&
      (category.value === 'All' || item.category === category.value)
    );
    grid.replaceChildren();
    count.textContent = filtered.length + ' of ' + items.length + ' products';
    empty.hidden = filtered.length !== 0;
    empty.textContent = 'No products match your search. Try a different keyword or category.';
    reset.hidden = !query && category.value === 'All';
    filtered.forEach(item => grid.append(createProductCard(item)));
  }
  search.addEventListener('input', renderProducts);
  category.addEventListener('change', renderProducts);
  reset.addEventListener('click', () => {
    search.value = ''; category.value = 'All'; renderProducts(); search.focus();
  });
  fetch('data/items.json')
    .then(response => {
      if (!response.ok) throw new Error('Unable to load catalogue');
      return response.json();
    })
    .then(data => { items = data; loaded = true; renderProducts(); })
    .catch(() => {
      count.textContent = 'Catalogue unavailable';
      empty.textContent = 'Sorry, the products could not be loaded. Please refresh or try again later. If running locally, open the website through a local server.';
      empty.hidden = false;
    });
}

// Contact form: front-end validation only, matching the project specification.
const form = document.querySelector('#enquiry-form');
if (form) {
  const params = new URLSearchParams(location.search);
  const category = form.elements.product;
  const message = form.elements.message;
  if ([...category.options].some(option => option.value === params.get('category'))) category.value = params.get('category');
  if (params.get('product')) message.value = 'I would like to enquire about the ' + params.get('product') + '.';
  const feedback = document.querySelector('#form-feedback');
  form.addEventListener('submit', event => {
    event.preventDefault();
    feedback.hidden = false;
    const fields = [form.elements.name, form.elements.email, category, message];
    fields.forEach(field => field.removeAttribute('aria-invalid'));
    const missing = fields.find(field => !field.value.trim());
    if (missing || !form.elements.email.validity.valid) {
      const invalidField = missing || form.elements.email;
      invalidField.setAttribute('aria-invalid', 'true');
      feedback.className = 'form-feedback error';
      feedback.textContent = missing ? 'Please complete all required fields.' : 'Please enter a valid email address.';
      invalidField.focus();
      return;
    }
    feedback.className = 'form-feedback success';
    feedback.textContent = 'Thank you, ' + form.elements.name.value.trim() + '! Your enquiry has passed validation. This is a demo, so no message was sent or saved.';
    form.reset();
  });
  form.addEventListener('input', event => {
    event.target.removeAttribute('aria-invalid');
    feedback.hidden = true;
  });
}
