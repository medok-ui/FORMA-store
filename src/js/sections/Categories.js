export class Categories {
  #categories;
  #categoriesContainer;

  constructor(options) {
    this.#categories = options.categories;
    this.#categoriesContainer = options.container;
  }

  init() {
    this.#renderCategories();
  }

  #renderCategories() {
    if (!this.#categoriesContainer) return;
    const fragment = document.createDocumentFragment();

    this.#categories.forEach((category) => {
      const li = document.createElement('li');
      li.className = 'categories__item';

      const cardEl = document.createElement('a');
      cardEl.className = 'categories__card';
      if (category.id === 'audio') cardEl.classList.add('categories__card--big');

      cardEl.href = category.path;
      cardEl.style.backgroundImage = `url("${category.img}")`;

      const cardOverlayEl = document.createElement('div');
      cardOverlayEl.className = 'categories__card-overlay';

      const titleEl = document.createElement('h2');
      titleEl.className = 'categories__card-name';
      titleEl.textContent = category.title;

      const linkEl = document.createElement('span');
      linkEl.className = 'categories__card-link link';
      linkEl.textContent = category.linkText;

      li.appendChild(cardEl);
      cardEl.appendChild(cardOverlayEl);
      cardOverlayEl.appendChild(titleEl);
      cardOverlayEl.appendChild(linkEl);
      fragment.appendChild(li);
    });
    this.#categoriesContainer.replaceChildren(fragment);
  }
}
