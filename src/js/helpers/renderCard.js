import { STORAGE_CONFIG } from '../config.js';
import { addToCard, getCartProducts, removeCartProduct } from './cartStorage.js';
import { confirmModal } from './renderModal.js';
import { renderStarsFn } from './renderStars.js';
import { updateHeaderCounts } from './updateHeaderCounts.js';
import { getWishProducts, toggleWishProduct } from './wishlistStorage.js';

const productsByContainer = new WeakMap();

export function renderCardFn(products, tplCard, container) {
  if (!products || !tplCard || !container) return;
  const isFirstRender = !productsByContainer.has(container);
  productsByContainer.set(container, products);

  const wishIds = new Set(getWishProducts().map((p) => p.id));
  const carts = getCartProducts();

  const cards = products.map((product) => {
    const currentCart = carts.find((cart) => cart.id === Number(product.id));
    let currentQuantity = currentCart?.quantity ?? 1;

    const clone = tplCard.content.cloneNode(true);

    const cardEl = clone.querySelector('.product-card');
    const wishBtn = clone.querySelector('.product-card__wish');
    const addToCartEl = clone.querySelector('.product-card__quick-add');
    const qty = clone.querySelector('[data-product="qty"]');
    const imgLinkEl = clone.querySelector('.product-card__img-link');
    const rating = clone.querySelector('[data-product="rating-stars"]');
    const btnDelete = clone.querySelector('[data-product="qty-delete"]');
    const btnMinus = clone.querySelector('[data-product="qty-decrease"]');
    const imgEl = clone.querySelector('.product-card__img');
    const saleBadgeEl = clone.querySelector('.badge--sale');
    const titleEl = clone.querySelector('.product-card__title');
    const priceEl = clone.querySelector('.product-card__price');
    const oldPriceEl = clone.querySelector('[data-product="old-price"]');
    const quantityEl = clone.querySelector('[data-product="qty-value"]');

    cardEl.dataset.id = product.id;
    const isWish = wishIds.has(product.id); // не думал что set реально где то пригодится)

    wishBtn.classList.toggle('active', isWish);
    wishBtn.textContent = isWish ? '♥' : '♡';

    imgEl.src = product.thumbnail;
    imgEl.alt = product.title;
    imgEl.loading = 'lazy';

    titleEl.textContent = product.title;
    titleEl.href = `product.html?id=${product.id}`;

    renderStarsFn(rating, product.rating, '');

    imgLinkEl.href = `product.html?id=${product.id}`;

    priceEl.textContent = `${STORAGE_CONFIG.currency}${product.price.toFixed(2)}`;

    const discount = Math.round(product.discountPercentage);

    if (discount > 0) {
      const calcOldPrice = product.price / (1 - product.discountPercentage / 100);
      oldPriceEl.textContent = `${STORAGE_CONFIG.currency}${calcOldPrice.toFixed(2)}`;
      saleBadgeEl.textContent = `-${discount}%`;
    } else {
      saleBadgeEl.remove();
      oldPriceEl.remove();
    }

    if (currentCart) {
      addToCartEl.hidden = true;
      qty.hidden = false;
    }

    btnDelete.hidden = currentQuantity > 1;
    btnMinus.hidden = currentQuantity <= 1;
    quantityEl.textContent = String(currentQuantity);

    return clone;
  });

  if (isFirstRender) {
    bindEvents(container);
  }

  container.replaceChildren(...cards);
}

function bindEvents(container) {
  container.addEventListener('click', (e) => {
    if (!e.target.closest('.product-card__wish')) return;
    const products = productsByContainer.get(container);

    const productId = e.target.closest('[data-id]').dataset.id;
    const product = products.find((p) => p.id === Number(productId));
    if (!product) return;

    const wishBtn = e.target.closest('.product-card__wish');
    if (!wishBtn) return;
    console.log('asdasd');

    const isAdded = toggleWishProduct(product);
    wishBtn.classList.toggle('active', isAdded);
    wishBtn.textContent = isAdded ? '♥' : '♡';
    updateHeaderCounts();
  });

  container.addEventListener('click', (e) => {
    const btn = e.target.closest('.product-card__quick-add');
    if (!btn) return;
    const products = productsByContainer.get(container);

    const card = e.target.closest('[data-id]');
    const qty = card.querySelector('[data-product="qty"]');

    const btnDelete = qty.querySelector('[data-product="qty-delete"]');
    const btnMinus = qty.querySelector('[data-product="qty-decrease"]');

    console.log(qty);

    const productId = e.target.closest('[data-id]').dataset.id;
    const product = products.find((p) => p.id === Number(productId));

    if (!product?.id) return;

    addToCard(product);
    updateHeaderCounts();

    btn.hidden = true;
    qty.hidden = false;
    btnDelete.hidden = false;
    btnMinus.hidden = true;
  });

  container.addEventListener('click', async (e) => {
    const btnDelete = e.target.closest('[data-product="qty-delete"]');
    const qty = e.target.closest('[data-product="qty"]');
    if (!btnDelete || !qty) return;

    const ok = await confirmModal('Вы точно хотите удалить товар из корзины?', 'Удалить товар?');
    console.log(ok);

    if (!ok) return;

    const card = e.target.closest('[data-id]');
    const btnAdd = card.querySelector('.product-card__quick-add');
    const productId = Number(card.dataset.id);

    removeCartProduct(productId);
    updateHeaderCounts();

    btnAdd.hidden = false;
    qty.hidden = true;
  });

  container.addEventListener('click', (e) => {
    const btnMinus = e.target.closest('[data-product="qty-decrease"]');
    const qty = e.target.closest('[data-product="qty"]');
    if (!btnMinus || !qty) return;
    console.log(qty);

    const card = e.target.closest('[data-id]');
    const productId = Number(card.dataset.id);

    const carts = getCartProducts();
    const currentCart = carts.find((cart) => cart.id === productId);
    if (!currentCart) return;

    const quantityEl = qty.querySelector('[data-product="qty-value"]');
    const btnDelete = qty.querySelector('[data-product="qty-delete"]');

    currentCart.quantity -= 1;
    quantityEl.textContent = String(currentCart.quantity);

    if (currentCart.quantity <= 1) {
      btnDelete.hidden = false;
      btnMinus.hidden = true;
    }

    localStorage.setItem('cartList', JSON.stringify(carts));
  });

  container.addEventListener('click', (e) => {
    const btnPlus = e.target.closest('[data-product="qty-increase"]');
    const qty = e.target.closest('[data-product="qty"]');
    if (!btnPlus || !qty) return;

    const card = e.target.closest('[data-id]');
    const productId = Number(card.dataset.id);

    const carts = getCartProducts();
    const currentCart = carts.find((cart) => cart.id === productId);
    if (!currentCart) return;

    const quantityEl = qty.querySelector('[data-product="qty-value"]');
    const btnDelete = qty.querySelector('[data-product="qty-delete"]');
    const btnMinus = qty.querySelector('[data-product="qty-decrease"]');

    if (currentCart.quantity >= currentCart.stock) return;

    currentCart.quantity += 1;

    if (currentCart.quantity > 1) {
      btnDelete.hidden = true;
      btnMinus.hidden = false;
    }

    quantityEl.textContent = String(currentCart.quantity);
    localStorage.setItem('cartList', JSON.stringify(carts));
  });
}
