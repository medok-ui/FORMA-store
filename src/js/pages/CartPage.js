import { getCartProducts } from '../helpers/cartStorage.js';
import { renderEmpty } from '../helpers/renderEmpty.js';
import { Cart } from '../sections/Cart.js';

export class CartPage {
  #cartProducts = getCartProducts() ?? [];
  init() {
    if (this.#cartProducts.length === 0) {
      renderEmpty({
        container: document.querySelector('[data-cart="cart-main"]'),
        icon: '☹',
        title: 'В корзине пока пусто',
        text: 'Добавьте товары из каталога, чтобы оформить заказ.',
        tag: 'div',
      });
      return;
    }
    this.#initCartProducts();
  }

  #initCartProducts() {
    const container = document.querySelector('[data-cart="list"]');
    const cartTpl = document.querySelector('[data-template="cart-item"]');
    const isSubscribed = window.localStorage.getItem('isSubscribed') === 'true';
    console.log(isSubscribed);

    const cart = new Cart({ container, cartTpl, cartProducts: this.#cartProducts, isSubscribed });
    cart.init();
  }
}
