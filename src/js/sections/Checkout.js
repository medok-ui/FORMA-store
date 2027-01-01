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
    if (!form) return;
    const pasteBtn = form.querySelector('[data-checkout-form="paste"]');

    const isHaveCustomerInfo = window.localStorage.getItem('customerInfo');
    if (isHaveCustomerInfo) {
      this.#customerInfo = JSON.parse(isHaveCustomerInfo);
      pasteBtn.hidden = false;
    }

    const inputFirstName = form.querySelector('[data-checkout-form="first-name"]');
    const inputPhone = form.querySelector('[data-checkout-form="phone"]');
    const inputAddress = form.querySelector('[data-checkout-form="address"]');
    const paymentOption = form.querySelectorAll('[data-checkout-form="payment"]'); // эх не люблю я querySelectorAll, но пока так

    pasteBtn.addEventListener('click', () => {
      inputFirstName.value = this.#customerInfo?.firstName || '';
      inputPhone.value = this.#customerInfo?.phone || '';
      inputAddress.value = this.#customerInfo?.address || '';

      paymentOption.forEach((option) => {
        if (option.value === this.#customerInfo?.paymentMethod) {
          option.checked = true;
        }
      });
    });

    form.addEventListener('submit', (e) => {
      e.preventDefault();

      if (!inputFirstName.value.trim() || !inputPhone.value.trim() || !inputAddress.value.trim()) {
        alertModal('Пожалуйста, заполните имя, телефон и адрес доставки.', 'Не все поля заполнены');
        return;
      }

      const paymentActiveOption = form.querySelector('[data-checkout-form="payment"]:checked');

      this.#customerInfo = {
        firstName: inputFirstName.value,
        phone: inputPhone.value,
        address: inputAddress.value,
        paymentMethod: paymentActiveOption.value,
      };

      window.localStorage.setItem('customerInfo', JSON.stringify(this.#customerInfo));
    });
  }

  #renderOrderInfo() {
    const containerRow = document.querySelector('[data-order-summary="list"]');
    const totalEl = document.querySelector('[data-order-summary="total"]');
    if (!containerRow || !totalEl) return;

    const rows = this.#currentOrder.rows.map((row) => createSummaryRow(row));
    totalEl.textContent = `${STORAGE_CONFIG.currency}${this.#currentOrder.total.toFixed(2)}`;
    containerRow.replaceChildren(...rows);
  }
}
