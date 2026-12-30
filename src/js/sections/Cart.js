import { DELIVERY_OPTIONS, STORAGE_CONFIG, SUBSCRIBE_CONFIG } from '../config';
import { clearCartProducts, getCartProducts, removeCartProduct } from '../helpers/cartStorage';
import { renderEmpty } from '../helpers/renderEmpty';
import { alertModal, confirmModal } from '../helpers/renderModal';
import { updateHeaderCounts } from '../helpers/updateHeaderCounts';

export class Cart {
  #container;
  #cartTpl;
  #cartProducts;
  #selectDeliveryOption;
  #activePromoCode;
  #isSubscribed;
  #carts = getCartProducts() ?? [];

  get #subtotal() {
    return this.#carts.reduce((sum, cart) => sum + cart.price * cart.quantity, 0);
  }

  get #isFreeShipping() {
    return this.#subtotal >= STORAGE_CONFIG.promo.freeShippingThreshold;
  }

  constructor(options) {
    this.#container = options.container;
    this.#cartTpl = options.cartTpl;
    this.#cartProducts = options.cartProducts;
    this.#isSubscribed = options.isSubscribed;
  }

  init() {
    this.#renderDeliveryOptions();

    const containerRadioOptions = document.querySelector('.order-summary__options');
    const defaultChecked = document.querySelector('input[name="delivery"]:checked');
    this.#selectDeliveryOption = defaultChecked
      ? DELIVERY_OPTIONS.find((option) => option.id === defaultChecked.value)
      : null;

    containerRadioOptions.addEventListener('change', (e) => {
      const option = e.target.closest('.order-summary__item');
      if (!option) return;

      const radio = option.querySelector('input[name="delivery"]');
      if (!radio) return;

      radio.checked = true;
      this.#selectDeliveryOption = DELIVERY_OPTIONS.find((option) => option.id === radio.value);
      this.#renderOrderSummary();
    });

    this.#renderOrderSummary();
    this.#renderCartProducts();

    this.#container.addEventListener('click', async (e) => {
      if (!e.target.closest('.cart-item__remove')) return;

      const ok = await confirmModal('Вы точно хотите удалить выбранный товар?', 'Удалить товар');
      if (!ok) return;

      const productId = e.target.closest('[data-id]').dataset.id;
      this.#cartProducts = this.#cartProducts.filter((c) => c.id !== Number(productId));

      removeCartProduct(productId);
      this.#renderOrderSummary();

      updateHeaderCounts();

      this.#renderCartProducts();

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
    });

    this.#container.addEventListener('click', (e) => {
      const qtyBox = e.target.closest('.cart-item__qty');
      const cartBox = e.target.closest('.cart-item');
      if (!qtyBox) return;

      const cartId = e.target.closest('[data-id]').dataset.id;
      const saveCarts = getCartProducts();
      const cart = saveCarts.find((c) => c.id === Number(cartId));

      let currentQuantity = cart.quantity;

      const decreaseBtn = e.target.closest('[data-cart-item="decrease"]');
      const qty = qtyBox.querySelector('.cart-item__qty-value');
      const totalEl = cartBox.querySelector('.cart-item__total');
      const oldTotalEl = cartBox.querySelector('[data-cart-item="old-total"]');
      const savingEl = cartBox.querySelector('[data-cart-item="saving"]');
      const increaseBtn = e.target.closest('[data-cart-item="increase"]');

      const oldPrice = cart.price / (1 - cart.discountPercentage / 100);

      if (decreaseBtn) {
        currentQuantity > 1 ? (currentQuantity -= 1) : currentQuantity;
        qty.textContent = String(currentQuantity);

        cart.quantity = currentQuantity;
        oldTotalEl.textContent = `${STORAGE_CONFIG.currency}${(oldPrice * cart.quantity).toFixed(2)}`;
        totalEl.textContent = `${STORAGE_CONFIG.currency}${(cart.price * cart.quantity).toFixed(2)}`;
        savingEl.textContent = `Экономия: ${STORAGE_CONFIG.currency}${Math.abs((oldPrice - cart.price) * cart.quantity).toFixed(2)}`;
        localStorage.setItem('cartList', JSON.stringify(saveCarts));

        this.#renderOrderSummary();
      }
      if (increaseBtn) {
        if (currentQuantity >= cart.stock) return;
        currentQuantity >= 1 ? (currentQuantity += 1) : currentQuantity;
        qty.textContent = String(currentQuantity);

        cart.quantity = currentQuantity;
        oldTotalEl.textContent = `${STORAGE_CONFIG.currency}${(oldPrice * cart.quantity).toFixed(2)}`;
        totalEl.textContent = `${STORAGE_CONFIG.currency}${(cart.price * cart.quantity).toFixed(2)}`;
        savingEl.textContent = `Экономия: ${STORAGE_CONFIG.currency}${Math.abs((oldPrice - cart.price) * cart.quantity).toFixed(2)}`;

        localStorage.setItem('cartList', JSON.stringify(saveCarts));

        this.#renderOrderSummary();
      }
    });

    this.#promoAction();
    this.#initSteps();

    console.log(this.#subtotal);
    console.log(this.#isFreeShipping);
  }

  #renderCartProducts() {
    const cards = this.#cartProducts.map((cartProduct) => {
      console.log(cartProduct);

      const clone = this.#cartTpl.content.cloneNode(true);

      const rowEl = clone.querySelector('.cart-item');
      const imgLinkEl = clone.querySelector('.cart-item__img-link');
      const imgEl = clone.querySelector('.cart-item__img');
      const titleEl = clone.querySelector('.cart-item__title');
      const metaEl = clone.querySelector('[data-cart-item="meta"]');
      const qtyEl = clone.querySelector('[data-cart-item="qty"]');
      const totalEl = clone.querySelector('[data-cart-item="total"]');

      const discountWrapEl = clone.querySelector('[data-cart-item="discount-wrap"]');
      const oldTotalEl = clone.querySelector('[data-cart-item="old-total"]');
      const discountBadgeEl = clone.querySelector('[data-cart-item="discount"]');
      const savingEl = clone.querySelector('[data-cart-item="saving"]');

      imgLinkEl.href = `product.html?id=${cartProduct.id}`;
      rowEl.dataset.id = cartProduct.id;

      imgEl.src = cartProduct?.images[0];
      imgEl.alt = cartProduct.title;

      metaEl.textContent = `Цвет: ${cartProduct.selectedColor.name} · ${STORAGE_CONFIG.currency}${cartProduct.price.toFixed(2)} / шт`;
      titleEl.textContent = cartProduct.title;

      const discount = Math.round(cartProduct.discountPercentage);

      if (discount > 0) {
        const calcOldPrice = cartProduct.price / (1 - cartProduct.discountPercentage / 100);

        discountBadgeEl.textContent = `-${discount}%`;
        oldTotalEl.textContent = `${STORAGE_CONFIG.currency}${(calcOldPrice * cartProduct.quantity).toFixed(2)}`;
        savingEl.textContent = `Экономия: ${STORAGE_CONFIG.currency}${Math.abs((calcOldPrice - cartProduct.price) * cartProduct.quantity).toFixed(2)}`;
      } else {
        discountWrapEl.remove();
        discountBadgeEl.remove();
        oldTotalEl.remove();
      }
      qtyEl.textContent = cartProduct.quantity;
      totalEl.textContent = `${STORAGE_CONFIG.currency}${(cartProduct.price * cartProduct.quantity).toFixed(2)}`;

      return clone;
    });

    this.#container.replaceChildren(...cards);
  }

  #createSummaryRow({ label, value, isDiscount = false }) {
    const rowEl = document.createElement('li');
    rowEl.className = 'order-summary__row';

    const labelEl = document.createElement('span');
    labelEl.className = 'order-summary__label';
    labelEl.textContent = label;

    const valueEl = document.createElement('strong');
    valueEl.className = isDiscount
      ? 'order-summary__value order-summary__value--discount'
      : 'order-summary__value';
    valueEl.textContent = value;

    rowEl.append(labelEl, valueEl);
    return rowEl;
  }

  #renderDeliveryOptions() {
    const container = document.querySelector('.order-summary__options');

    const fragment = document.createDocumentFragment();
    DELIVERY_OPTIONS.forEach((option) => {
      const item = document.createElement('li');
      item.className = 'order-summary__item';

      const optionEl = document.createElement('label');
      optionEl.className = 'order-summary__option';

      const inputWrap = document.createElement('span');
      inputWrap.className = 'order-summary__input';

      const radio = document.createElement('input');
      radio.className = 'order-summary__radio';
      radio.type = 'radio';
      radio.name = 'delivery';
      radio.checked = option.id === (this.#selectDeliveryOption?.id ?? 'standard');
      radio.value = option.id;

      console.log(option);

      const title = document.createElement('span');
      title.className = 'order-summary__label';
      title.textContent = option.label;

      const price = document.createElement('strong');
      price.className =
        option.price === 0 || this.#isFreeShipping
          ? 'order-summary__price--free'
          : 'order-summary__price';
      price.textContent =
        option.price === 0 || this.#isFreeShipping
          ? 'Бесплатно'
          : `${STORAGE_CONFIG.currency}${option.price.toFixed(2)}`;

      item.append(optionEl);
      optionEl.append(inputWrap, price);
      inputWrap.append(radio, title);

      fragment.appendChild(item);
    });
    container.replaceChildren(fragment);
  }

  #renderOrderSummary() {
    this.#carts = getCartProducts();
    this.#renderDeliveryOptions();
    const rows = [];
    const isFirstOrder = window.localStorage.getItem('isFirstOrder') !== 'false';

    const listEl = document.querySelector('[data-order-summary="list"]');

    const totalEl = document.querySelector('[data-order-summary="total"]');
    const totalCount = this.#carts.reduce((sum, cart) => sum + cart.quantity, 0);

    let promoDiscount = 0;
    let subDiscount = 0;
    let firstOrderDiscount = 0;

    rows.push(
      this.#createSummaryRow({
        label: `Товары (${totalCount})`,
        value: `${STORAGE_CONFIG.currency}${Number(this.#subtotal).toFixed(2)}`,
      }),
    );

    rows.push(
      this.#createSummaryRow({
        label: `${this.#isFreeShipping ? `Бесплатная доставка за заказ от ${STORAGE_CONFIG.currency}${STORAGE_CONFIG.promo.freeShippingThreshold} (${this.#selectDeliveryOption.label})` : `Доставка (${this.#selectDeliveryOption.label})`} `,
        value: `${this.#selectDeliveryOption.price === 0 || this.#isFreeShipping ? 'Бесплатно' : `${STORAGE_CONFIG.currency}${this.#selectDeliveryOption.price.toFixed(2)}`}`,
        isDiscount: this.#selectDeliveryOption.price === 0 || this.#isFreeShipping,
      }),
    );

    if (this.#activePromoCode) {
      const discountPercent = this.#activePromoCode?.discount ?? 0;
      promoDiscount = Math.round(this.#subtotal * (discountPercent / 100) * 100) / 100;

      rows.push(
        this.#createSummaryRow({
          label: `Скидка по промокоду (${this.#activePromoCode?.promo})`,
          value: `-${STORAGE_CONFIG.currency}${Number(promoDiscount).toFixed(2)}`,
          isDiscount: true,
        }),
      );
    }

    if (isFirstOrder) {
      const discountPercent = STORAGE_CONFIG.promo.firstOrderDiscountPercent ?? 0;
      firstOrderDiscount = Math.round(this.#subtotal * (discountPercent / 100) * 100) / 100;

      rows.push(
        this.#createSummaryRow({
          label: `Скидка за первый заказ (${discountPercent}%)`,
          value: `-${STORAGE_CONFIG.currency}${Number(firstOrderDiscount).toFixed(2)}`,
          isDiscount: true,
        }),
      );
    }

    if (this.#isSubscribed && isFirstOrder) {
      const discountPercent = SUBSCRIBE_CONFIG.subscribeDiscountPercent ?? 0;
      subDiscount = Math.round(this.#subtotal * (discountPercent / 100) * 100) / 100;

      rows.push(
        this.#createSummaryRow({
          label: `Скидка за подписку и первый заказ (${discountPercent}%)`,
          value: `-${STORAGE_CONFIG.currency}${Number(subDiscount).toFixed(2)}`,
          isDiscount: true,
        }),
      );
    }

    const deliveryPrice = this.#isFreeShipping ? 0 : this.#selectDeliveryOption.price;

    const finalTotal =
      this.#subtotal - promoDiscount - firstOrderDiscount - subDiscount + deliveryPrice;
    totalEl.textContent = `${STORAGE_CONFIG.currency}${finalTotal.toFixed(2)}`;

    console.log(this.#isFreeShipping);
    listEl.replaceChildren(...rows);
  }

  #promoAction() {
    const codesObj = STORAGE_CONFIG.promo.codes;
    const mainCode = STORAGE_CONFIG.promo.code;

    const promoRoot = document.querySelector('[data-promo="root"]');

    const promoCodeExample = promoRoot.querySelector('[data-promo="code"]');
    const promoDiscountExample = promoRoot.querySelector('[data-promo="discount"]');
    const promoForm = promoRoot.querySelector('[data-promo="form"]');
    const promoInput = promoRoot.querySelector('[data-promo="input"]');
    const promoBtn = promoRoot.querySelector('[data-promo="btn"]');
    const promoMessage = promoRoot.querySelector('[data-promo="message"]');

    promoCodeExample.textContent = mainCode;
    promoDiscountExample.textContent = `${codesObj[mainCode]}%`;

    promoForm.addEventListener('submit', (e) => {
      e.preventDefault();
      if (promoInput.readOnly) return;

      const codes = Object.keys(codesObj);

      const inputValue = promoInput.value.trim();
      const currentPromoCode = codes.find((code) => code === inputValue.toUpperCase()) ?? null;
      const usedPromos = JSON.parse(window.localStorage.getItem('usedPromos')) ?? [];
      console.log(usedPromos);

      if (usedPromos.includes(currentPromoCode)) {
        alertModal(
          `Промокод ${currentPromoCode} уже был использован.`,
          'Промокод уже использован',
          'Понятно',
        );
        return;
      }

      if (!currentPromoCode) {
        alertModal(`Промокод ${inputValue} не найден.`, 'Неверный промокод', 'Понятно');
        return;
      }
      promoMessage.className = 'cart__promo-message cart__promo-message--success';
      promoMessage.textContent = `✓ Промокод ${currentPromoCode} применён (−${codesObj[currentPromoCode]}%)`;

      promoInput.readOnly = true;
      this.#activePromoCode = { promo: currentPromoCode, discount: codesObj[currentPromoCode] };
      this.#renderOrderSummary();
    });
  }

  #initSteps() {
    document.addEventListener('click', (e) => {
      if (e.target.closest('.checkout-form__btn--back')) {
        this.#goToStep(1);
      }

      if (e.target.closest('.order-summary__btn')) {
        e.preventDefault();
        this.#goToStep(2);
      }

      if (e.target.closest('.checkout-form__btn--next')) {
        e.preventDefault();
        this.#goToStep(3);
        if (this.#activePromoCode) {
          const usedPromos = JSON.parse(window.localStorage.getItem('usedPromos')) ?? [];

          usedPromos.push(this.#activePromoCode.promo);
          window.localStorage.setItem('usedPromos', JSON.stringify(usedPromos));
        }

        window.localStorage.setItem('isFirstOrder', 'false');

        clearCartProducts();
        updateHeaderCounts();
      }
    });
  }

  #goToStep(step) {
    document.querySelectorAll('[data-step]').forEach((el) => {
      el.classList.toggle('active', Number(el.dataset.step) === step);
    });

    document.querySelectorAll('[data-step-panel]').forEach((panel) => {
      panel.hidden = Number(panel.dataset.stepPanel) !== step;
    });
  }
}
