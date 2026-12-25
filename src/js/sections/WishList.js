import { STORAGE_CONFIG } from '../config';
import { renderStarsFn } from '../helpers/renderStars';
import { addToCard, getCartProducts, removeCartProduct } from '../helpers/cartStorage';
import { getWishProducts, removeWishProduct, toggleWishProduct } from '../helpers/wishlistStorage';
import { updateHeaderCounts } from '../helpers/updateHeaderCounts';
import { renderEmpty } from '../helpers/renderEmpty';
import { confirmModal } from '../helpers/renderModal';

export class WishList {
  #wishProducts;
  #container;
  #tplCard;

  constructor(wishProducts, container, tplCard) {
    this.#wishProducts = wishProducts;
    this.#container = container;
    this.#tplCard = tplCard;
  }

  init() {
    this.#renderWishCards();
    this.#bindEvents();
  }

  #renderWishCards() {
    if (!this.#wishProducts || !this.#container || !this.#tplCard) return;
    const carts = getCartProducts();

    const cards = this.#wishProducts.map((product) => {
      const clone = this.#tplCard.content.cloneNode(true);

      const currentCard = carts.find((card) => card.id === Number(product.id));
      let currentQuantity = currentCard?.quantity ?? 1;

      const cardEl = clone.querySelector('.product-card');
      const imgLinkEl = clone.querySelector('.product-card__img-link');
      const imgEl = clone.querySelector('.product-card__img');
      const addToCartEl = clone.querySelector('[data-product="add"]');
      const btnDelete = clone.querySelector('[data-product="qty-delete"]');
      const btnMinus = clone.querySelector('[data-product="qty-decrease"]');
      const quantityEl = clone.querySelector('[data-product="qty-value"]');
      const qty = clone.querySelector('[data-product="qty"]');
      const stockEl = clone.querySelector('[data-product="stock"]');
      const ratingEl = clone.querySelector('[data-product="rating-stars"]');
      const titleEl = clone.querySelector('.product-card__title');
      const variantEl = clone.querySelector('[data-product="variant"]');
      const priceEl = clone.querySelector('.product-card__price');
      const saleBadgeEl = clone.querySelector('.badge--sale');
      const oldPriceEl = clone.querySelector('[data-product="old-price"]');

      const productUrl = `product.html?id=${product.id}`;

      cardEl.dataset.id = product.id;

      imgLinkEl.href = productUrl;
      imgEl.src = product.thumbnail;
      imgEl.alt = product.title;

      stockEl.textContent = product.stock > 0 ? 'В наличии' : 'Нет в наличии';

      renderStarsFn(ratingEl, product.rating, '');

      titleEl.textContent = product.title;
      titleEl.href = productUrl;

      variantEl.textContent = product.brand ? `Бренд: ${product.brand}` : product.category;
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

      if (currentCard) {
        addToCartEl.hidden = true;
        qty.hidden = false;
      }

      btnDelete.hidden = currentQuantity > 1;
      btnMinus.hidden = currentQuantity <= 1;
      quantityEl.textContent = String(currentQuantity);

      return clone;
    });

    this.#container.replaceChildren(...cards);
  }

  #bindEvents() {
    // при удалений карточки по кнопки и попытки добавить все в корзину та карточка добовляется тоже в корзину #f00
    this.#container.addEventListener('click', async (e) => {
      const btn = e.target.closest('.product-card__wish');
      if (!btn) return;

      const ok = await confirmModal(
        'Вы точно хотите удалить товар из избранного?',
        'Удалить товар?',
      );
      if (!ok) return;

      const cardId = Number(e.target.closest('[data-id]').dataset.id);
      console.log(cardId);

      removeWishProduct(cardId);

      this.#wishProducts = this.#wishProducts.filter((p) => p.id !== cardId);

      this.#renderWishCards();

      if (this.#wishProducts.length === 0) {
        renderEmpty({
          container: document.querySelector('[data-wishlist="wishlist-main"]'),
          icon: '♡',
          title: 'В избранном пока пусто',
          text: 'Сохраняйте понравившиеся товары, чтобы вернуться к ним позже.',
          tag: 'div',
        });
      }
      updateHeaderCounts();
    });

    this.#container.addEventListener('click', (e) => {
      const btn = e.target.closest('.product-card__add');
      if (!btn) return;

      const card = e.target.closest('[data-id]');

      const qty = card.querySelector('[data-product="qty"]');
      const btnDelete = qty.querySelector('[data-product="qty-delete"]');
      const btnMinus = qty.querySelector('[data-product="qty-decrease"]');

      const cardId = e.target.closest('[data-id]').dataset.id;
      const currentCard = this.#wishProducts.find((card) => card.id === Number(cardId));
      addToCard(currentCard);
      updateHeaderCounts();

      btn.hidden = true;
      qty.hidden = false;
      btnDelete.hidden = false;
      btnMinus.hidden = true;
    });

    this.#container.addEventListener('click', async (e) => {
      const btnDelete = e.target.closest('[data-product="qty-delete"]');
      const qty = e.target.closest('[data-product="qty"]');
      if (!btnDelete || !qty) return;

      const ok = await confirmModal('Вы точно хотите удалить товар из корзины?', 'Удалить товар?');
      if (!ok) return;

      const WishProduct = e.target.closest('[data-id]');
      const WishProductId = WishProduct.dataset.id;
      const btnAdd = WishProduct.querySelector('[data-product="add"]');

      removeCartProduct(WishProductId);
      updateHeaderCounts();

      btnAdd.hidden = false;
      qty.hidden = true;
    });

    this.#container.addEventListener('click', (e) => {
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

    this.#container.addEventListener('click', (e) => {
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
}
