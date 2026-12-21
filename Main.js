import { NAV_ITEMS, STORAGE_CONFIG } from './src/js/config.js';

import { Header } from './src/js/components/Header.js';
import { Footer } from './src/js/components/Footer.js';
import { Search } from './src/js/components/Search.js';
import { syncCardsState } from './src/js/helpers/syncCardsState.js';

class Main {
  #header;

  async init() {
    window.addEventListener('pageshow', (e) => {
      if (!e.persisted) return;
      syncCardsState();
    });

    this.#initHeader();
    this.#initSearch();
    this.#initFooter();

    const container = document.querySelector('[data-barba="container"]');
    await this.initPage(container?.dataset.barbaNamespace);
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
    });

    header.init();
    this.#header = header;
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

  async initPage(page) {
    // так подсказал ИИ. идею я понял и логику as well
    const pages = {
      home: () => import('./src/js/pages/HomePage.js').then((m) => new m.HomePage().init()),
      catalog: () =>
        import('./src/js/pages/CatalogPage.js').then((m) => new m.CatalogPage().init()),
      product: () =>
        import('./src/js/pages/ProductPage.js').then((m) => new m.ProductPage().init()),
      wishlist: () =>
        import('./src/js/pages/WishlistPage.js').then((m) => new m.WishlistPage().init()),
      cart: () => import('./src/js/pages/CartPage.js').then((m) => new m.CartPage().init()),
    };
    this.#header.updateNav();
    await pages[page]?.();
  }
}

const main = new Main();
main.init();
// initBarba((namespace) => main.initPage(namespace));
