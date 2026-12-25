import { SORT_OPTIONS } from '../config';
import { renderCardFn } from '../helpers/renderCard';

export class Catalog {
  #catalogContainer;
  #tplCard;
  #catalog;
  #mainContainer;

  #onChange;

  constructor(catalogContainer, tplCard, catalog, mainContainer, onChange) {
    this.#catalogContainer = catalogContainer;
    this.#tplCard = tplCard;
    this.#catalog = catalog;
    this.#mainContainer = mainContainer;

    this.#onChange = onChange;
  }

  init() {
    this.#renderHeader();
    this.#renderCatalog();
    this.#selectSort();
  }

  #renderHeader() {
    if (!this.#mainContainer || !this.#catalog) return;
    const count = this.#mainContainer.querySelector('[data-catalog="count"]');
    // #f00 БАГ !!!
    count.textContent = this.#catalog.length;

    const controls = this.#mainContainer.querySelector('[data-catalog="controls"]');

    const select = document.createElement('select');
    select.className = 'catalog__header-select select';
    select.name = 'sort';
    select.dataset.select = 'sort';

    SORT_OPTIONS.forEach(({ value, label }) => {
      const option = document.createElement('option');
      option.className = 'catalog__header-option option';
      option.value = value;
      option.textContent = label;

      select.append(option);
    });

    controls.replaceChildren(select);
  }

  #selectSort() {
    const select = this.#mainContainer.querySelector('[data-select="sort"]');

    select.addEventListener('change', () => {
      const url = new URL(window.location.href);
      url.searchParams.set('sort', select.value);
      this.sort = select.value;

      history.pushState(null, '', url);
      this.#onChange?.();
      console.log('ну И блять?');
    });
  }

  #renderCatalog() {
    // #f00 СДЕЛАТЬ ПОДГРУЗКУ ТАВАРОВ
    renderCardFn(this.#catalog, this.#tplCard, this.#catalogContainer);
  }

  updateProducts(products) {
    this.#catalog = products;
    this.#renderCatalog();
  }
}
