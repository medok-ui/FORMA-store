import { debounceTime, distinctUntilChanged, fromEvent, map, of, switchMap } from 'rxjs';
import { ProductsApi } from '../api/ProductsApi';
import { STORAGE_CONFIG } from '../config';

export class Search {
  #root;
  constructor(root) {
    this.#root = root;
  }

  init() {
    const clearBtn = this.#root.querySelector('[data-search="clear"]');
    const input = this.#root.querySelector('.header__search-input');

    this.#searchProducts();

    clearBtn.addEventListener('click', () => {
      input.value = '';
      input.dispatchEvent(new Event('input'));
    });
  }

  #searchProducts() {
    const modal = this.#root.querySelector('[data-search="modal"]');
    const empty = this.#root.querySelector('[data-search="empty"]');
    const status = this.#root.querySelector('[data-search="status"]');
    console.log(status);

    const input = this.#root.querySelector('.header__search-input');
    const productsApi = new ProductsApi();
    // rxjs забыл к херам. по сути подсказал ИИ все, но я то помню что все тут делает +-
    fromEvent(input, 'input')
      .pipe(
        map((e) => e.target.value.trim()),
        debounceTime(300),
        distinctUntilChanged(),
        switchMap(async (query) => {
          if (query.length < 2) return { query, products: [] };
          const products = await productsApi.searchProducts(query, 6);
          return { query, products };
        }),
      )
      .subscribe({
        next: ({ query, products }) => {
          this.#renderResultSearch(query, products);
        },
        error: () => {
          console.error(err);
        },
      });
  }

  #renderResultSearch(query, products = []) {
    const list = this.#root.querySelector('[data-search="list"]');
    const empty = this.#root.querySelector('[data-search="empty"]');
    const status = this.#root.querySelector('[data-search="status"]');
    const tplItem = document.querySelector('[data-template="search-item"]');

    if (query.length < 2) {
      status.textContent = 'Введите минимум 2 символа для поиска';
      empty.hidden = true;
      list.replaceChildren();
      return;
    }

    if (products.length === 0) {
      status.textContent = `По запросу «${query}» ничего не найдено`;
      empty.hidden = false;
      list.replaceChildren();
      return;
    }

    status.textContent = `Найдено: ${products.length}`;
    empty.hidden = true;

    const cards = products.map((p) => {
      const clone = tplItem.content.cloneNode(true);

      const linkEl = clone.querySelector('.search-item');
      const thumbEl = clone.querySelector('.search-item__thumb');
      const titleEl = clone.querySelector('.search-item__title');
      const metaEl = clone.querySelector('.search-item__meta');
      const priceEl = clone.querySelector('.search-item__price');

      linkEl.href = `product.html?id=${p.id}`;

      thumbEl.src = p.thumbnail;
      thumbEl.alt = p.title;

      titleEl.textContent = p.title;
      metaEl.textContent = `${p.category} · ★ ${p.rating}`;
      priceEl.textContent = `${STORAGE_CONFIG.currency}${p.price.toFixed(2)}`;

      return clone;
    });
    list.replaceChildren(...cards);
  }
}
