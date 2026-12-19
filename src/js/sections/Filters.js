export class Filters {
  #container;
  #categories;

  #onChange;

  constructor(container, categories, onChange) {
    this.#container = container;
    this.#categories = categories;

    this.#onChange = onChange;
  }

  init() {
    this.#renderCategories();
    this.#selectFilter();
  }

  #renderCategories() {
    if (!this.#container || !this.#categories?.length) return;

    const params = new URLSearchParams(window.location.search);
    const currentCategory = params.get('category');

    const header = document.createElement('header');
    header.className = 'filters__header';

    const title = document.createElement('span');
    title.className = 'filters__title';
    title.textContent = 'Категории';

    const count = document.createElement('span');
    count.className = 'filters__count';
    count.textContent = this.#categories.length;

    header.append(title, count);

    const ul = document.createElement('ul');
    ul.className = 'filters__list';

    this.#categories.forEach((category) => {
      const li = document.createElement('li');
      li.className = 'filters__item';

      const btn = document.createElement('button');
      btn.type = 'button';

      btn.className = category === 'all' ? 'filters__btn active' : 'filters__btn';

      btn.dataset.category = category;

      btn.textContent = category;

      li.appendChild(btn);
      ul.appendChild(li);
    });

    this.#container.replaceChildren(header, ul);
  }

  #selectFilter() {
    const container = this.#container.querySelector('.filters__list');
    container.addEventListener('click', (e) => {
      if (!e.target.dataset.category) return;

      const activeBtn = container.querySelector('.active');
      activeBtn?.classList.remove('active');

      const category = e.target.dataset.category;

      const url = new URL(window.location.href);
      console.log(url);
      url.searchParams.set('category', category);

      // ес честно слабо понял это, но в принцепе чуть понятно
      history.pushState(null, '', url);

      this.#onChange?.();

      const currentCategory = new URLSearchParams(window.location.search).get('category');
      console.log(currentCategory, e.target.dataset);

      e.target.className =
        e.target.dataset.category === currentCategory ? 'filters__btn active' : 'filters__btn';
    });
  }
}
