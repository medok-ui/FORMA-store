import { STORAGE_CONFIG } from '../config';
import { renderStarsFn } from '../helpers/renderStars';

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
  }

  #renderWishCards() {
    if (!this.#wishProducts || !this.#container || !this.#tplCard) return;

    const cards = this.#wishProducts.map((product) => {
      const clone = this.#tplCard.content.cloneNode(true);

      const cardEl = clone.querySelector('.product-card');
      const imgLinkEl = clone.querySelector('.product-card__img-link');
      const imgEl = clone.querySelector('.product-card__img');
      const stockEl = clone.querySelector('[data-product="stock"]');
      const ratingEl = clone.querySelector('[data-product="rating-stars"]');
      const titleEl = clone.querySelector('.product-card__title');
      const variantEl = clone.querySelector('[data-product="variant"]');
      const priceEl = clone.querySelector('.product-card__price');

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

      return clone;
    });

    this.#container.replaceChildren(...cards);
  }
}
