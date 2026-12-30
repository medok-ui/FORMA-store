import { addToCard, getCartProducts } from '../helpers/cartStorage';
import { renderEmpty } from '../helpers/renderEmpty';
import { confirmModal } from '../helpers/renderModal';
import { updateHeaderCounts } from '../helpers/updateHeaderCounts';
import { clearWishProducts, getWishProducts } from '../helpers/wishlistStorage';
import { WishList } from '../sections/WishList';

export class WishlistPage {

  #wishProducts = getWishProducts() ?? [];

  init() {

    if (this.#wishProducts.length === 0) {
      this.#renderEmpty();
      return;
    }
    this.#initWishCards();
    this.#bindActions();
    this.#updateCount();
  }

  #initWishCards() {
    if (!this.#wishProducts) return;

    const container = document.querySelector('[data-wishlist="list"]');
    const tplCard = document.querySelector('[data-template="wishlist-card"]');
    const wishList = new WishList(this.#wishProducts, container, tplCard);
    wishList.init();
  }

  #renderEmpty() {
    renderEmpty({
      container: document.querySelector('[data-wishlist="wishlist-main"]'),
      icon: '♡',
      title: 'В избранном пока пусто',
      text: 'Сохраняйте понравившиеся товары, чтобы вернуться к ним позже.',
      tag: 'li',
    });
  }

  #updateCount() {
    const count = document.querySelector('[data-wishlist="count"]');
    const currentCount = getWishProducts().length;
    count.textContent = currentCount;
  }

  #bindActions() {
    const clearListBtn = document.querySelector('[data-wishlist="clear"]');
    const addToCartBtn = document.querySelector('[data-wishlist="add-all"]');

    clearListBtn.addEventListener('click', async () => {
      const ok = await confirmModal(
        'Вы точно хотите очистить список избранного?',
        'Очистить список?',
      );
      if (!ok) return;
      clearWishProducts();
      this.#renderEmpty();
      updateHeaderCounts();
    });

    // при удалений карточки по кнопки и попытки добавить все в корзину та карточка добовляется тоже в корзину #f00
    addToCartBtn.addEventListener('click', async () => {
      const ok = await confirmModal(
        'Вы точно хотите переместить все товары избранного в корзину?',
        'Перенести товары',
        'Перенести',
      );
      if (!ok) return;
      const cartIds = new Set(getCartProducts().map((c) => c.id));

      this.#wishProducts = getWishProducts();

      this.#wishProducts.forEach((wishProduct) => {
        if (cartIds.has(wishProduct.id)) return;
        addToCard(wishProduct);
      });
      updateHeaderCounts();
    });
  }
}
