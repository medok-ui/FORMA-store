import { alertModal } from '../helpers/renderModal';

export class Subscription {
  #containerBenefits;
  #subConfig;
  #subscriptionInput;
  #subscriptionForm;
  #subscriptionBtn;
  constructor(options) {
    this.#containerBenefits = options.containerBenefits;
    this.#subConfig = options.subConfig;

    this.#subscriptionInput = options.subscriptionInput;
    this.#subscriptionBtn = options.subscriptionBtn;
    this.#subscriptionForm = options.subscriptionForm;
  }

  init() {
    this.#renderBenefits();
    this.#initForm();
  }

  #renderBenefits() {
    const fragment = document.createDocumentFragment();
    this.#subConfig.benefits.forEach((benefit) => {
      console.log(benefit);

      const li = document.createElement('li');
      li.className = 'subscribe__box-item';
      li.textContent = benefit;
      fragment.appendChild(li);
    });
    this.#containerBenefits.replaceChildren(fragment);
  }

  #initForm() {
    this.#subscriptionForm.addEventListener('submit', (e) => {
      console.log(this.#subConfig);
      e.preventDefault();

      if (!this.#subscriptionInput.value.trim()) {
        alertModal(
          'Проверьте адрес электронной почты — например, name@example.com.',
          'Некорректный e-mail',
          'Понятно',
        );
        return;
      }

      const isSubscripted = window.localStorage.getItem('isSubscribed') === 'true';
      console.log(isSubscripted);

      if (isSubscripted) {
        alertModal('Вы уже подписаны на рассылку FORMA.', 'Вы уже с нами', 'Понятно');
        return;
      }

      this.#subscriptionInput.value = '';
      window.localStorage.setItem('isSubscribed', 'true');
      console.log(this.#subConfig);

      alertModal(
        `Скидка −${this.#subConfig.subscribeDiscountPercent}% на первый заказ активирована и применится автоматически в корзине.`,
        'Вы подписаны!',
        'Отлично',
      );
    });
  }
}
