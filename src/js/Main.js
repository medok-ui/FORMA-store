import { NAV_ITEMS, STORAGE_CONFIG } from './config.js';

import { Header } from './components/Header.js';
import { Footer } from './components/Footer.js';
import { Search } from './components/Search.js';
import { syncCardsState } from './helpers/syncCardsState.js';
import { loaderSection } from './helpers/loaderSection.js';

class Main {
  #header;
  #root = document.querySelector('.main') ?? null;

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

  async initPage(page) {
    try {
      const pages = {
        // так подсказал ИИ. идею я понял и логику as well
        home: () => import('./pages/HomePage.js').then((m) => new m.HomePage().init()),
        catalog: () => import('./pages/CatalogPage.js').then((m) => new m.CatalogPage().init()),
        product: () => import('./pages/ProductPage.js').then((m) => new m.ProductPage().init()),
        wishlist: () => import('./pages/WishlistPage.js').then((m) => new m.WishlistPage().init()),
        cart: () => import('./pages/CartPage.js').then((m) => new m.CartPage().init()),
        checkout: () => import('./pages/CheckoutPage.js').then((m) => new m.CheckoutPage().init()),
      };
      // this.#header.updateNav();

      await pages[page]?.();
    } catch (err) {
      console.error('Не удалось загрузить страницу:', err);
    } finally {
      this.#root.hidden = false;
    }
  }

  #initFooter() {
    const navContainer = document.querySelector('[data-footer="nav"]');
    const footer = new Footer(navContainer, NAV_ITEMS);

    footer.init();
  }
}

const main = new Main();
main.init();
// initBarba((namespace) => main.initPage(namespace));
