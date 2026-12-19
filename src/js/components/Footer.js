import { renderNavListFn } from '../helpers/renderNavList.js';

export class Footer {
  #navContainer;
  #navItems;

  constructor(navContainer, navItems) {
    this.#navContainer = navContainer;
    this.#navItems = navItems;
  }

  init() {
    this.#renderNavLink();
  }

  #renderNavLink() {
    if (!this.#navContainer) return;

    renderNavListFn(this.#navContainer, this.#navItems, 'light');
  }
}
