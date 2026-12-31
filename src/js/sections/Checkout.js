import { STORAGE_CONFIG } from '../config';
import { createSummaryRow } from '../helpers/createSummaryRow';
import { alertModal } from '../helpers/renderModal';

export class Checkout {
  #currentOrder;

  #customerInfo;

  constructor(currentOrder) {
    this.#currentOrder = currentOrder;
  }

  init() {
    console.log(this.#currentOrder);

    this.#renderOrderInfo();
    this.#initCheckoutForm();
  }

  #initCheckoutForm() {
    const form = document.querySelector('[data-checkout-form="form"]');

    const inputFirstName = form.querySelector('[data-checkout-form="first-name"]');
    const inputPhone = form.querySelector('[data-checkout-form="phone"]');
    const inputAddress = form.querySelector('[data-checkout-form="address"]');

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!inputFirstName.value.trim() || !inputPhone.value.trim() || !inputAddress.value.trim()) {
        alertModal('Пожалуйста, заполните имя, телефон и адрес доставки.', 'Не все поля заполнены');
        return;
      }

      const paymentOption = form.querySelector('[data-checkout-form="payment"]:checked');

      this.#customerInfo = {
        firstName: inputFirstName.value,
        phone: inputPhone.value,
        address: inputAddress.value,
        paymentMethod: paymentOption.value,
      };

      window.localStorage.setItem('customerInfo', JSON.stringify(this.#customerInfo));
    });
  }

  #renderOrderInfo() {
    const containerRow = document.querySelector('[data-order-summary="list"]');
    const totalEl = document.querySelector('[data-order-summary="total"]');

    const rows = this.#currentOrder.rows.map((row) => createSummaryRow(row));
    totalEl.textContent = `${STORAGE_CONFIG.currency}${this.#currentOrder.total.toFixed(2)}`;
    containerRow.replaceChildren(...rows);
  }
}
