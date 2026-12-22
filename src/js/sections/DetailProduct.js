import { ProductsApi } from '../api/ProductsApi';
import { STORAGE_CONFIG } from '../config.js';
import {
  addToCard,
  getCartProducts,
  removeCartProduct,
  toggleCartProduct,
} from '../helpers/cartStorage.js';
import { confirmModal } from '../helpers/renderModal.js';

import { renderStarsFn } from '../helpers/renderStars.js';
import { updateHeaderCounts } from '../helpers/updateHeaderCounts.js';
import { getWishProducts, toggleWishProduct } from '../helpers/wishlistStorage.js';

export class DetailProduct {
  #root;
  #detail;

  constructor({ detail, root }) {
    this.#detail = detail;
    this.#root = root;
  }

  init() {
    this.#renderDetailCard();
    this.#renderReviews();
    console.log(this.#detail);
  }

  #renderDetailCard() {
    const carts = getCartProducts();
    const currentCart = carts.find((cart) => cart.id === this.#detail.id);

    let currentQuantity = currentCart?.quantity ?? 1;
    let selectedColor = this.#detail.colors[0].name;

    let isWished = getWishProducts().some((p) => p.id === this.#detail.id);
    console.log(isWished);

    const navCategory = this.#root.querySelector('[data-nav="category"]');
    const navCurrent = this.#root.querySelector('[data-nav="current"]');

    const mainImg = this.#root.querySelector('[data-product="main-img"]');
    const thumbnails = this.#root.querySelector('[data-product="thumbnails"]');

    const ratingStars = this.#root.querySelector('[data-product="rating-stars"]');
    const ratingText = this.#root.querySelector('[data-product="rating-text"]');
    const title = this.#root.querySelector('[data-product="title"]');
    const desc = this.#root.querySelector('[data-product="desc"]');
    const price = this.#root.querySelector('[data-product="price"]');
    const oldPrice = this.#root.querySelector('[data-product="old-price"]');
    const discount = this.#root.querySelector('[data-product="discount"]');

    const colorName = this.#root.querySelector('[data-product="color-name"]');
    const colorsList = this.#root.querySelector('[data-product="colors"]');

    const qty = this.#root.querySelector('.product-details__quantity');

    const qtyDelete = this.#root.querySelector('[data-product="qty-delete"]');
    const qtyMinus = this.#root.querySelector('[data-product="qty-minus"]');
    const quantity = this.#root.querySelector('[data-product="quantity"]');
    const qtyPlus = this.#root.querySelector('[data-product="qty-plus"]');
    const wishBtn = this.#root.querySelector('[data-product="wish-btn"]');
    const cartBtn = this.#root.querySelector('[data-product="cart-btn"]');

    const sku = this.#root.querySelector('[data-product="sku"]');
    const category = this.#root.querySelector('[data-product="category"]');
    const stock = this.#root.querySelector('[data-product="stock"]');
    const specsList = this.#root.querySelector('[data-product="specs"]');

    navCategory.textContent = this.#detail.category;
    navCategory.href = `catalog.html?category=${this.#detail.category}`;
    navCurrent.textContent = this.#detail.title;

    if (currentCart) {
      cartBtn.hidden = true;
      qty.hidden = false;
    }

    mainImg.src = this.#detail.thumbnail;
    mainImg.alt = this.#detail.title;

    quantity.textContent = currentQuantity;

    if (currentQuantity === 1) {
      qtyMinus.hidden = true;
      qtyDelete.hidden = false;
    }

    console.log(qtyMinus.hidden);
    console.log(qtyDelete.hidden);

    const thumbsFragment = document.createDocumentFragment();

    this.#detail.images.forEach((imgUrl, index) => {
      const li = document.createElement('li');
      li.className = 'product-details__thumbnail';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'product-details__thumbnail-btn';
      if (index === 0) btn.classList.add('active');

      const img = document.createElement('img');
      img.className = 'product-details__thumbnail-img';
      img.src = imgUrl;
      img.alt = `${this.#detail.title} — фото ${index + 1}`;
      img.width = 134;
      img.height = 134;
      img.loading = 'lazy';

      btn.appendChild(img);
      li.appendChild(btn);

      thumbsFragment.appendChild(li);
    });
    thumbnails.replaceChildren(thumbsFragment);
    console.log(thumbnails);

    thumbnails.addEventListener('click', (e) => {
      if (
        !e.target.classList.contains('product-details__thumbnail-img') ||
        mainImg.src === e.target.src
      )
        return;

      const activeBtn = thumbnails.querySelector('.active');
      activeBtn?.classList.remove('active');

      const btn = e.target.closest('.product-details__thumbnail-btn');
      btn.classList.add('active');

      mainImg.src = e.target.src;
    });

    renderStarsFn(ratingStars, this.#detail.rating, 'rating__stars-item');

    wishBtn.addEventListener('click', () => {
      const isAdded = toggleWishProduct(this.#detail);
      updateHeaderCounts();

      wishBtn.classList.toggle('active', isAdded);
      wishBtn.textContent = isAdded ? '♥' : '♡';

      isWished = isAdded;
    });

    wishBtn.textContent = isWished ? '♥' : '♡';
    wishBtn.classList.toggle('active', isWished);

    ratingText.textContent = `${this.#detail.rating.toFixed(1)} · ${this.#detail.reviews.length} отзыва`;

    title.textContent = this.#detail.title;
    desc.textContent = this.#detail.description;

    const calcDiscount = Math.round(this.#detail.discountPercentage);

    if (calcDiscount > 0) {
      const calcOldPrice = this.#detail.price / (1 - this.#detail.discountPercentage / 100);
      oldPrice.textContent = `${STORAGE_CONFIG.currency}${calcOldPrice.toFixed(2)}`;
      discount.textContent = `-${calcDiscount}%`;
    } else {
      oldPrice.remove();
      discount.remove();
    }

    price.textContent = `${STORAGE_CONFIG.currency}${this.#detail.price.toFixed(2)}`;

    if (!colorsList || !this.#detail.colors?.length) return;
    colorName.textContent = selectedColor;

    const colorsFragment = document.createDocumentFragment();

    this.#detail.colors.forEach((color, index) => {
      const li = document.createElement('li');
      li.className = 'product-details__colors-item';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'product-details__colors-btn';
      if (index === 0) btn.classList.add('active');
      btn.style.backgroundColor = color.hex;
      btn.dataset.colorName = color.name;
      btn.setAttribute('aria-label', `Выбрать цвет: ${color.name}`);

      li.appendChild(btn);
      colorsFragment.appendChild(li);
    });
    colorsList.replaceChildren(colorsFragment);

    colorsList.addEventListener('click', (e) => {
      if (!e.target.classList.contains('product-details__colors-btn')) return;
      const active = colorsList.querySelector('.active');
      active?.classList.remove('active');
      console.log(active);

      selectedColor = e.target.dataset.colorName;

      colorName.textContent = selectedColor;

      e.target.classList.add('active');
      console.log(e.target);
    });

    cartBtn.addEventListener('click', () => {
      const carts = getCartProducts();
      const currentCart = carts.find((cart) => cart.id === this.#detail.id);

      if (!currentCart) {
        const colorObj =
          this.#detail.colors.find((c) => c.name === selectedColor) ?? this.#detail.colors[0];

        const cartProduct = {
          ...this.#detail,
          selectedColor: colorObj,
          quantity: currentQuantity,
        };
        addToCard(cartProduct);
        updateHeaderCounts();
      }

      cartBtn.hidden = true;
      qty.hidden = false;
    });

    qtyDelete.addEventListener('click', async () => {
      const ok = await confirmModal ('Вы точно хотите удалить товар из корзины?', 'Удалить товар?');
      if (!ok) return;
      removeCartProduct(this.#detail.id);
      updateHeaderCounts();

      qtyMinus.hidden = false;
      qtyDelete.hidden = true;
      qty.hidden = true;
      cartBtn.hidden = false;
    });

    qtyMinus.addEventListener('click', () => {
      currentQuantity > 1 ? (currentQuantity -= 1) : currentQuantity;
      currentCart.quantity -= 1;
      if (currentQuantity <= 1) {
        qtyDelete.hidden = false;
        qtyMinus.hidden = true;
      }

      quantity.textContent = String(currentQuantity);
      localStorage.setItem('cartList', JSON.stringify(carts));
    });

    qtyPlus.addEventListener('click', () => {
      currentQuantity >= 1 ? (currentQuantity += 1) : currentQuantity;
      if (currentQuantity >= 2) {
        qtyMinus.hidden = false;
        qtyDelete.hidden = true;
      }
      currentCart.quantity += 1;
      if (currentQuantity >= this.#detail.stock + 1) return;

      quantity.textContent = String(currentQuantity);
      localStorage.setItem('cartList', JSON.stringify(carts));
    });

    if (!specsList || !this.#detail.specs?.length) return;
    const faqFragment = document.createDocumentFragment();

    this.#detail.specs.forEach((spec) => {
      const div = document.createElement('div');
      div.className = 'product-details__specs-item';

      const dt = document.createElement('dt');
      dt.className = 'product-details__specs-title';

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'product-details__specs-toggle';
      btn.setAttribute('aria-label', 'Свернуть/развернуть');

      const titleSpan = document.createElement('span');
      titleSpan.textContent = spec.title;

      const iconSpan = document.createElement('span');
      iconSpan.textContent = '+';

      btn.append(titleSpan, iconSpan);
      dt.appendChild(btn);

      const dd = document.createElement('dd');
      dd.className = 'product-details__specs-desc';
      dd.textContent = spec.description;
      dd.hidden = true;

      btn.addEventListener('click', () => {
        div.classList.toggle('open');

        if (div.classList.contains('open')) {
          iconSpan.textContent = '-';
          dd.hidden = false;
        } else {
          iconSpan.textContent = '+';
          dd.hidden = true;
        }
      });

      div.append(dt, dd);
      faqFragment.appendChild(div);
    });

    specsList.replaceChildren(faqFragment);

    sku.textContent = this.#detail.sku;
    category.textContent = this.#detail.category;
    stock.textContent = `В наличии (${this.#detail.stock} шт.)`;
  }

  #renderReviews() {
    const subtitle = this.#root.querySelector('[data-reviews="subtitle"]');
    const writeBtn = this.#root.querySelector('[data-reviews="write-btn"]');
    const reviewsList = this.#root.querySelector('[data-reviews="reviews-list"]');
    const reviewTpl = document.querySelector('[data-template="review-card"]');

    const cards = this.#detail.reviews.map((review) => {
      const clone = reviewTpl.content.cloneNode(true);
      const author = clone.querySelector('[data-review="author"]');
      const date = clone.querySelector('[data-review="date"]');
      const rating = clone.querySelector('[data-review="rating"]');
      const text = clone.querySelector('[data-review="text"]');

      author.textContent = review.reviewerName;
      renderStarsFn(rating, review.rating, 'reviews__rating-item');

      text.textContent = review.comment;
      date.textContent = new Intl.DateTimeFormat('ru-RU', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
      }).format(new Date(review.date));

      return clone;
    });
    reviewsList.replaceChildren(...cards);
  }
}
