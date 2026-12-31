import { Checkout } from '../sections/Checkout';

export class CheckoutPage {
  init() {
    this.#initCheckout();
  }

  #initCheckout() {
    const currentOrder = JSON.parse(localStorage.getItem('currentOrder'));

    const checkout = new Checkout(currentOrder);
    checkout.init();
  }
}
