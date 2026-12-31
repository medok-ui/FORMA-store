import { clearCartProducts, getCartProducts } from '../helpers/cartStorage.js';
import { renderEmpty } from '../helpers/renderEmpty.js';
import { confirmModal } from '../helpers/renderModal.js';
import { updateHeaderCounts } from '../helpers/updateHeaderCounts.js';
import { Cart } from '../sections/Cart.js';

export class CartPage {
  #cartProducts = getCartProducts() ?? [];
  init() {
    if (this.#cartProducts.length === 0) {
      this.#renderEmpty();
      return;
    }
    this.#initCartProducts();
    this.#updateCount();
    this.#bindActions();
  }

  #updateCount() {
    const count = document.querySelector('[data-cart="count"]');
    const currentCount = getCartProducts().length;
    count.textContent = currentCount;
  }

  #initCartProducts() {
    const container = document.querySelector('[data-cart="list"]');
    const cartTpl = document.querySelector('[data-template="cart-item"]');
    const isSubscribed = window.localStorage.getItem('isSubscribed') === 'true';
    console.log(isSubscribed);

    const cart = new Cart({ container, cartTpl, cartProducts: this.#cartProducts, isSubscribed });
    cart.init();
  }

  #renderEmpty() {
    renderEmpty({
      container: document.querySelector('[data-cart="cart-main"]'),
      icon: '☹',
      title: 'В корзине пока пусто',
      text: 'Добавьте товары из каталога, чтобы оформить заказ.',
      tag: 'div',
    });
  }

  #bindActions() {
    const clearListBtn = document.querySelector('[data-cart="clear"]');

    clearListBtn.addEventListener('click', async () => {
      const ok = await confirmModal('Вы точно хотите очистить список корзины?', 'Очистить список?');
      if (!ok) return;
      clearCartProducts();
      this.#renderEmpty();
      updateHeaderCounts();
    });
  }
}
