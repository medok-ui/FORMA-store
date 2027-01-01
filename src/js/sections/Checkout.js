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
    const paymentActiveOption = document.querySelector('[data-checkout-form="payment"]:checked');

    this.#updateSteps(paymentActiveOption?.value || 'card');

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

    pasteBtn.addEventListener('click', () => {
      inputFirstName.value = this.#customerInfo?.firstName || '';
      inputPhone.value = this.#customerInfo?.phone || '';
      inputAddress.value = this.#customerInfo?.address || '';

      this.#updateSteps(this.#customerInfo?.paymentMethod || 'card');
    });

    form.addEventListener('change', (e) => {
      if (!e.target.closest('[data-checkout-form="payment"]')) return;

      this.#updateSteps(e.target.value);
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

  #updateSteps(paymentMethod = 'card') {
    const paymentOption = document.querySelector(
      `[data-checkout-form="payment"][value='${paymentMethod}']`,
    );

    const isCard = paymentMethod === 'card';

    const stepCard = document.querySelector('[data-step="2"]');
    stepCard.hidden = !isCard;

    paymentOption.checked = true;

    const steps = [...document.querySelectorAll('[data-step]')];

    steps
      .filter((step) => !step.hidden)
      .forEach((step, index) => {
        const stepNumber = step.querySelector('.cart-steps__num');
        stepNumber.textContent = index + 1;
      });
  }

  #goToStep(stepNumber) {}
}
