// Store: product grid, product page and cart, all driven by
// /store/products.json. Products with "status": "draft" never show on
// tipolo.ca, only on previews. Set "checkoutUrl" to turn checkout on; the
// cart is passed to it as ?items=id:colour:quantity,...
const $ = (id) => document.getElementById(id);
const live = /(^|\.)tipolo\.ca$/.test(location.hostname);

const shop = await fetch('/store/products.json').then((r) => r.json()).catch(() => ({ products: [] }));
const products = shop.products.filter((p) => !live || p.status === 'active');
const money = (amount) => new Intl.NumberFormat('en-CA', { style: 'currency', currency: shop.currency || 'CAD' }).format(amount);
const link = (p) => `/store/product/?id=${encodeURIComponent(p.id)}`;

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

// Cart ---------------------------------------------------------------------
const KEY = 'tipolo-cart';
const find = (line) => {
  const product = products.find((p) => p.id === line.id);
  const variant = product?.variants.find((v) => v.colour === line.colour);
  return variant && { product, variant };
};
let cart = [];
try {
  cart = JSON.parse(localStorage.getItem(KEY) || '[]').filter(find);
} catch { /* unreadable or blocked storage: start empty */ }

function setQuantity(id, colour, change) {
  let line = cart.find((l) => l.id === id && l.colour === colour);
  if (!line) cart.push((line = { id, colour, quantity: 0 }));
  line.quantity = Math.min(20, line.quantity + change);
  cart = cart.filter((l) => l.quantity > 0);
  try { localStorage.setItem(KEY, JSON.stringify(cart)); } catch { /* keep it for this page only */ }
  drawCart();
}

function drawCart() {
  let count = 0;
  let total = 0;
  $('cart-lines').replaceChildren(...cart.map((line) => {
    const { product, variant } = find(line);
    count += line.quantity;
    total += line.quantity * product.price;
    const step = (text, label, change) => el('button', {
      type: 'button', textContent: text, ariaLabel: `${label} ${product.name}`,
      onclick: () => setQuantity(line.id, line.colour, change),
    });
    return el('li', {},
      el('img', { src: variant.image, alt: '' }),
      el('div', {}, el('b', { textContent: product.name }), variant.colour,
        el('div', { className: 'qty' }, step('−', 'One less', -1), el('span', { textContent: line.quantity }), step('+', 'One more', 1))),
      el('span', { textContent: money(line.quantity * product.price) }));
  }));
  $('cart-count').textContent = count;
  $('cart-total').textContent = money(total);
  $('cart-empty').hidden = count > 0;
  $('cart-foot').hidden = count === 0;
}

function add(id, colour, quantity) {
  setQuantity(id, colour, quantity);
  $('cart').showModal();
}

$('cart-open').onclick = () => $('cart').showModal();
$('cart-close').onclick = () => $('cart').close();
$('cart').onclick = (event) => { if (event.target === $('cart')) $('cart').close(); };
$('checkout').onclick = () => {
  const items = cart.map((l) => `${l.id}:${l.colour}:${l.quantity}`).join(',');
  location.href = `${shop.checkoutUrl}?items=${encodeURIComponent(items)}`;
};
$('checkout').disabled = !shop.checkoutUrl;
$('checkout-note').hidden = Boolean(shop.checkoutUrl);
$('draft-note').hidden = !products.some((p) => p.status !== 'active');
drawCart();

// Grid -----------------------------------------------------------------------
function card(product) {
  const [first] = product.variants;
  return el('li', { className: 'card' },
    el('a', { href: link(product) },
      el('span', { className: 'frame' }, el('img', { src: first.image, alt: `${product.name} in ${first.colour.toLowerCase()}`, width: 1000, height: 1000 })),
      el('span', { className: 'name' }, el('span', { textContent: product.name }), el('span', { textContent: money(product.price) }))),
    el('button', { type: 'button', className: 'add', textContent: 'Add to cart', ariaLabel: `Add ${product.name} to cart`, onclick: () => add(product.id, first.colour, 1) }));
}

if ($('grid')) {
  $('shop').hidden = products.length === 0;
  $('opening').hidden = products.length > 0;
  for (const type of new Set(products.map((p) => p.type))) $('filter').append(new Option(type, type));

  const order = {
    featured: () => 0,
    low: (a, b) => a.price - b.price,
    high: (a, b) => b.price - a.price,
    name: (a, b) => a.name.localeCompare(b.name),
  };
  const draw = () => {
    const type = $('filter').value;
    const shown = products.filter((p) => !type || p.type === type).sort(order[$('sort').value]);
    $('grid').replaceChildren(...shown.map(card));
    $('count').textContent = shown.length === 1 ? '1 product' : `${shown.length} products`;
  };
  $('filter').onchange = draw;
  $('sort').onchange = draw;
  draw();
}

// Product page ---------------------------------------------------------------
if ($('product')) {
  const product = products.find((p) => p.id === new URLSearchParams(location.search).get('id'));
  $('product').hidden = !product;
  $('missing').hidden = Boolean(product);
  if (product) {
    document.title = `${product.name} | Tipolo Design Studio`;
    $('name').textContent = product.name;
    $('price').textContent = money(product.price);
    $('description').textContent = product.description;
    $('shipping').textContent = shop.shipping;
    $('details').append(...product.details.map((text) => el('li', { textContent: text })));

    let chosen;
    const choose = (variant) => {
      chosen = variant;
      $('photo').src = variant.image;
      $('photo').alt = `${product.name} in ${variant.colour.toLowerCase()}`;
      $('colour-name').textContent = variant.colour;
    };
    $('swatches').append(...product.variants.map((variant, i) => {
      const dot = el('span');
      dot.style.background = variant.swatch;
      return el('label', { title: variant.colour },
        el('input', { type: 'radio', name: 'colour', ariaLabel: variant.colour, checked: i === 0, onchange: () => choose(variant) }), dot);
    }));
    choose(product.variants[0]);

    $('less').onclick = () => $('qty').stepDown();
    $('more').onclick = () => $('qty').stepUp();
    $('buy').onsubmit = (event) => {
      event.preventDefault();
      add(product.id, chosen.colour, $('qty').valueAsNumber);
    };

    const others = products.filter((p) => p !== product).slice(0, 4);
    $('related').append(...others.map(card));
    $('more-products').hidden = others.length === 0;
  }
}
