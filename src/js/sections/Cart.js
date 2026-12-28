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

    this.#promoAction();
    this.#initSteps();
  }

  #renderCartProducts() {
    //#f00 добавить старую цену и шильдик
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
        oldTotalEl.textContent = `${STORAGE_CONFIG.currency}${calcOldPrice.toFixed(2)}`;
        savingEl.textContent = `Эканомия: ${STORAGE_CONFIG.currency}${Math.abs(calcOldPrice - cartProduct.price).toFixed(2)}`;
      } else {
        discountWrapEl.remove();
        discountBadgeEl.remove();
        oldTotalEl.remove();
      }
      qtyEl.textContent = cartProduct.quantity;
      totalEl.textContent = `${STORAGE_CONFIG.currency}${(cartProduct.price * cartProduct.quantity).toFixed(2)}`;

      return clone;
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
      const increaseBtn = e.target.closest('[data-cart-item="increase"]');

      if (decreaseBtn) {
        currentQuantity > 1 ? (currentQuantity -= 1) : currentQuantity;
        qty.textContent = String(currentQuantity);

        cart.quantity = currentQuantity;
        totalEl.textContent = `${STORAGE_CONFIG.currency}${(cart.price * cart.quantity).toFixed(2)}`;

        localStorage.setItem('cartList', JSON.stringify(saveCarts));
        this.#renderOrderSummary();
      }
      if (increaseBtn) {
        if (currentQuantity >= cart.stock) return;
        currentQuantity >= 1 ? (currentQuantity += 1) : currentQuantity;
        qty.textContent = String(currentQuantity);

        cart.quantity = currentQuantity;
        totalEl.textContent = `${STORAGE_CONFIG.currency}${(cart.price * cart.quantity).toFixed(2)}`;

        localStorage.setItem('cartList', JSON.stringify(saveCarts));
        this.#renderOrderSummary();
      }
    });

    this.#container.replaceChildren(...cards);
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
      radio.checked = option.id === 'standard' ? true : false;
      radio.value = option.id;

      console.log(option);

      const title = document.createElement('span');
      title.className = 'order-summary__label';
      title.textContent = option.label;

      const price = document.createElement('strong');
      price.className = 'order-summary__price';
      price.textContent = `${STORAGE_CONFIG.currency}${option.price.toFixed(2)}`;

      item.append(optionEl);
      optionEl.append(inputWrap, price);
      inputWrap.append(radio, title);

      fragment.appendChild(item);
    });
    container.replaceChildren(fragment);
  }

  #renderOrderSummary() {
    const carts = getCartProducts();
    const isFirstOrder = window.localStorage.getItem('isFirstOrder') !== 'false';

    const totalCount = carts.reduce((sum, cart) => sum + cart.quantity, 0);
    const subtotal = carts.reduce((sum, cart) => sum + cart.price * cart.quantity, 0);

    const countEl = document.querySelector('[data-cart="count"]');
    const subtotalEl = document.querySelector('[data-cart="subtotal"]');

    const discountRowEl = document.querySelector('[data-cart="discount-row"]');
    const promoCodeEl = document.querySelector('[data-cart="promo-code"]');
    const discountEl = document.querySelector('[data-cart="discount"]');

    const subDiscountRowEl = document.querySelector('[data-cart="sub-discount-row"]');
    const subDiscountPercentEl = document.querySelector('[data-cart="sub-discount-percent"]');
    const subDiscountEl = document.querySelector('[data-cart="sub-discount"]');

    const deliveryNameEl = document.querySelector('[data-cart="delivery-name"]');
    const deliveryPriceEl = document.querySelector('[data-cart="delivery-price"]');

    const totalEl = document.querySelector('[data-cart="total"]');

    countEl.textContent = totalCount;
    subtotalEl.textContent = `${STORAGE_CONFIG.currency}${subtotal.toFixed(2)}`;
    console.log(this.#selectDeliveryOption);

    deliveryNameEl.textContent = this.#selectDeliveryOption.label;
    deliveryPriceEl.textContent = `${STORAGE_CONFIG.currency}${this.#selectDeliveryOption.price}`;

    console.log(this.#selectDeliveryOption.price);
    console.log(subtotal);

    let promoDiscount = 0;
    let subDiscount = 0;

    if (this.#activePromoCode) {
      discountRowEl.hidden = false;

      const discountPercent = this.#activePromoCode?.discount ?? 0;
      promoDiscount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;

      promoCodeEl.textContent = this.#activePromoCode?.promo;
      discountEl.textContent = `-${STORAGE_CONFIG.currency}${promoDiscount.toFixed(2)}`;
    }

    if (this.#isSubscribed && isFirstOrder) {
      subDiscountRowEl.hidden = false;

      const discountPercent = SUBSCRIBE_CONFIG.subscribeDiscountPercent ?? 0;
      subDiscount = Math.round(subtotal * (discountPercent / 100) * 100) / 100;

      subDiscountPercentEl.textContent = `${discountPercent}`;
      subDiscountEl.textContent = `−${STORAGE_CONFIG.currency}${subDiscount.toFixed(2)}`;
    }

    const finalTotal = subtotal - promoDiscount - subDiscount + this.#selectDeliveryOption.price;
    totalEl.textContent = `${STORAGE_CONFIG.currency}${finalTotal.toFixed(2)}`;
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
