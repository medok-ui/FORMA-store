import { NAV_ITEMS, STORAGE_CONFIG } from './config.js';

import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';
import { getWishProducts } from './helpers/wishlistStorage.js';
import { Search } from './components/Search.js';

class Main {
  async init() {
    this.#initHeader();
    this.#initSearch();
    this.#initFooter();
    await this.#initPage();
    // this.#initCountHeader();
  }

  #initHeader() {
    const header = new Header({
      navItems: NAV_ITEMS,
      storageConfig: STORAGE_CONFIG,
      headerEl: document.querySelector("[data-header='header']"),
      navContainer: document.querySelector("[data-header='nav']"),
      promoDiscountEl: document.querySelector("[data-top='promo-discount']"),
      promoMinOrderEl: document.querySelector("[data-top='promo-min-order']"),
      scrollMark: document.querySelector("[data-top='promo-bar']"),
      btnScroll: document.querySelector("[data-scroll='scroll-top']"),
      countWish: document.querySelector('[data-header="wishlist-count"]'),
      countCart: document.querySelector('[data-header="cart-count"]'),
    });

    header.init();
  }

  #initSearch() {
    const root = document.querySelector('[data-search="search"]');
    const search = new Search(root);
    search.init();
  }

  #initFooter() {
    const navContainer = document.querySelector('[data-footer="nav"]');
    const footer = new Footer(navContainer, NAV_ITEMS);

    footer.init();
  }

  async #initPage() {
    const page = document.body.dataset.page;
    console.log(page);

    // так подсказал ИИ. идею я понял и логику as well
    const pages = {
      home: () => import('./pages/HomePage.js').then((m) => new m.HomePage().init()),
      catalog: () => import('./pages/CatalogPage.js').then((m) => new m.CatalogPage().init()),
      product: () => import('./pages/ProductPage.js').then((m) => new m.ProductPage().init()),
      wishlist: () => import('./pages/WishlistPage.js').then((m) => new m.WishlistPage().init()),
      cart: () => import('./pages/CartPage.js').then((m) => new m.CartPage().init()),
    };

    await pages[page]?.();
  }
}

const main = new Main();
main.init();
