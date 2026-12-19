import { ProductsApi } from '../api/ProductsApi';
import { renderCardFn } from '../helpers/renderCard.js';
import { loaderSection } from '../helpers/loaderSection';

export class NewProducts {
  #container;
  #tplCard;
  constructor(container, tplCard) {
    this.#container = container;
    this.#tplCard = tplCard;
  }

  init() {
    this.#renderNewProducts();
  }

  async #renderNewProducts() {
    loaderSection(this.#container, 'Загружаем новые поступления...', true);

    try {
      const productsApi = new ProductsApi();
      const newProducts = await productsApi.getProductsByLimit(8);

      renderCardFn(newProducts, this.#tplCard, this.#container);
    } catch (err) {
      console.error('Не удалось загрузить новинки:', err);
    }
  }
}
