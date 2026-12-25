import { Subscription } from '../sections/Subscription.js';
import { BENTO_CATEGORIES, FEATURES, SUBSCRIBE_CONFIG } from '../config.js';
import { Categories } from '../sections/Categories.js';
import { NewProducts } from '../sections/NewProducts.js';
import { Service } from '../sections/Service.js';

export class HomePage {
  init() {
    this.#initCategories();
    this.#initSubscription();
    this.#initNewProduct();
    this.#initService();
  }

  #initCategories() {
    const container = document.querySelector("[data-categories='categories-list']");
    if (!container) return;

    const categories = new Categories({ categories: BENTO_CATEGORIES, container });
    categories.init();
  }

  #initNewProduct() {
    const container = document.querySelector('[data-new-products="new-products-container"]');
    if (!container) return;

    const tplCard = document.querySelector('[data-template="product-card"]');
    const newProducts = new NewProducts(container, tplCard);

    newProducts.init();
  }

  #initSubscription() {
    const containerBenefits = document.querySelector('.subscribe__box-list');
    if (!containerBenefits) return;

    const subConfig = SUBSCRIBE_CONFIG;
    const subscriptionInput = document.querySelector('.subscribe__box-input');
    const subscriptionBtn = document.querySelector('.subscribe__box-btn');
    const subscriptionForm = document.querySelector('.subscribe__box-form');

    const subscription = new Subscription({
      containerBenefits,
      subConfig,
      subscriptionInput,
      subscriptionBtn,
      subscriptionForm,
    });
    subscription.init();
  }

  #initService() {
    const container = document.querySelector('[data-service="service-list"]');
    if (!container) return;

    const service = new Service(FEATURES, container);
    service.init();
  }
}
