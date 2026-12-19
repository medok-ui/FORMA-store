import { ProductsApi } from '../api/ProductsApi';
import { renderCardFn } from '../helpers/renderCard.js';
import { loaderSection } from '../helpers/loaderSection';

export class Recommendation {
  #container;
  #tplCard;
  #detail;
  
  constructor(container, tplCard, detail) {
    this.#container = container;
    this.#tplCard = tplCard;
    this.#detail = detail;
  }

  init() {
    this.#renderRecommendation();
  }

  async #renderRecommendation() {
    loaderSection(this.#container, 'Загружаем рекоммендации...', true);

    try {
      const productsApi = new ProductsApi();
      console.log(this.#detail);

      const recommendation = await productsApi.getRecommendations(
        this.#detail.category,
        this.#detail.id,
        4,
      );

      renderCardFn(recommendation, this.#tplCard, this.#container);
    } catch (err) {
      console.error('Не удалось загрузить рекоммендации:', err);
    }
  }
}
