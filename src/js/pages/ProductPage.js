import { Recommendation } from '../sections/Recommendation.js';
import { DetailProduct } from '../sections/DetailProduct.js';
import { ProductsApi } from '../api/ProductsApi.js';
import { loaderSection } from '../helpers/loaderSection';

export class ProductPage {
  // #f00 Мелькает не полная страница!!!
  #productId = new URLSearchParams(window.location.search).get('id');
  #detail;

  #root = document.querySelector('.main');

  async init() {
    const savedChildren = [...this.#root.children];

    loaderSection(this.#root, 'Загружаем товар...', true);

    try {
      const productsApi = new ProductsApi();
      const detail = await productsApi.getDetailProductById(this.#productId);
      console.log(detail);

      this.#detail = detail;

      this.#root.replaceChildren(...savedChildren);

      this.#initRecommendationsCard();
      this.#initDetailCard();
    } catch (err) {
      console.error(err);
    }
  }

  async #initDetailCard() {
    const detailProduct = new DetailProduct({
      productId: this.#productId,
      detail: this.#detail,
      root: this.#root,
    });
    detailProduct.init();
  }

  async #initRecommendationsCard() {
    const container = document.querySelector("[data-products='recommendation']");
    const tplCard = document.querySelector('[data-template="product-card"]');

    const recommendation = new Recommendation(container, tplCard, this.#detail);
    recommendation.init();
  }
}
