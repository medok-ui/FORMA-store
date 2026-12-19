import { BENTO_CATEGORIES, FEATURES } from '../config.js';
import { Categories } from '../sections/Categories.js';
import { NewProducts } from '../sections/NewProducts.js';
import { Service } from '../sections/Service.js';

export class HomePage {
  init() {
    this.#initCategories();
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
    const tplCard = document.querySelector('[data-template="product-card"]');
    const newProducts = new NewProducts(container, tplCard);

    newProducts.init();
  }

  #initService() {
    const container = document.querySelector('[data-service="service-list"]');
    if (!container) return;

    const service = new Service(FEATURES, container);
    service.init();
  }
}
