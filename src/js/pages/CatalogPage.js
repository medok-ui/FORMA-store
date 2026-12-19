import { ProductsApi } from '../api/ProductsApi.js';
import { loaderSection } from '../helpers/loaderSection';
import { Catalog } from '../sections/Catalog.js';
import { Filters } from '../sections/Filters.js';

export class CatalogPage {
  #catalog;
  #categories;
  #catalogInstance;

  async init() {
    const main = document.querySelector('.main');
    const savedChildren = [...main.children];
    loaderSection(main, 'Загрузка каталога...', true);

    try {
      const productsApi = new ProductsApi();
      const params = new URLSearchParams(window.location.search);

      const category = params.get('category');
      const sort = params.get('sort');

      const catalog = await productsApi.getCatalogByCategories({
        category,
        limit: 20,
        skip: 0,
        sortBy: sort,
      });
      const categories = await productsApi.getCategories();

      this.#catalog = catalog;
      this.#categories = categories;

      main.replaceChildren(...savedChildren);
      this.#initCatalogCard();
      this.#initFilter();
    } catch (err) {
      console.error(err);
    }
  }

  #initFilter() {
    const containerFilters = document.querySelector('[data-filter="filter-sidebar"]');
    const filter = new Filters(containerFilters, this.#categories, () => this.#updateProducts());
    filter.init();
  }

  #initCatalogCard() {
    const containerCards = document.querySelector('[data-catalog="list"]');
    const tplCard = document.querySelector('[data-template="product-card"]');
    const catalogMain = document.querySelector('[data-catalog="catalog-main"]');

    this.#catalogInstance = new Catalog(containerCards, tplCard, this.#catalog, catalogMain, () =>
      this.#updateProducts(),
    );
    this.#catalogInstance.init();
  }

  async #updateProducts() {
    const productsApi = new ProductsApi();

    const params = new URLSearchParams(window.location.search);
    const category = params.get('category');
    const sort = params.get('sort');

    const catalogProducts = await productsApi.getCatalogByCategories({
      category,
      limit: 20,
      skip: 0,
      sortBy: sort,
    });

    this.#catalogInstance.updateProducts(catalogProducts);
  }
}
