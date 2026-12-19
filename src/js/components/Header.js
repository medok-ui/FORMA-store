import { renderNavListFn } from '../helpers/renderNavList.js';
import { STORAGE_CONFIG } from '../config.js';
import { getWishProducts } from '../helpers/wishlistStorage.js';
import { getCartProducts } from '../helpers/cartStorage.js';

export class Header {
  #headerEl;
  #navItems;
  #promoDiscountEl;
  #promoMinOrderEl;
  #navContainer;
  #storageConfig;
  #scrollMark;
  #btnScroll;

  #countWish;
  #countCart;
  
  constructor(options) {
    this.#scrollMark = options.scrollMark;

    this.#navContainer = options.navContainer;
    this.#storageConfig = options.storageConfig;
    this.#headerEl = options.headerEl;

    this.#promoDiscountEl = options.promoDiscountEl;
    this.#promoMinOrderEl = options.promoMinOrderEl;
    this.#navItems = options.navItems;

    this.#btnScroll = options.btnScroll;

    this.#countWish = options.countWish;
    this.#countCart = options.countCart;
  }

  init() {
    this.#renderOfferInfo();
    this.#renderNavLinks();
    this.#scrollHeader();
    this.#scrollTop();
    this.#initCountHeader();
  }

  #renderOfferInfo() {
    if (!this.#promoDiscountEl || !this.#promoMinOrderEl) return;

    this.#promoDiscountEl.textContent = this.#storageConfig.promo.firstOrderDiscountPercent;

    this.#promoMinOrderEl.textContent = `${STORAGE_CONFIG.currency}${this.#storageConfig.promo.freeShippingThreshold.toFixed(2)}`;
  }

  #renderNavLinks() {
    if (!this.#navContainer) return;
    renderNavListFn(this.#navContainer, this.#navItems, 'dark');
  }

  #scrollHeader() {
    if (!this.#scrollMark) return;

    // BAG #F00 (дергается страница при плавном скролле)
    const observer = new IntersectionObserver(
      ([entry]) => {
        this.#headerEl.classList.toggle('header--scrolled', !entry.isIntersecting);
        this.#btnScroll.classList.toggle('is-visible', !entry.isIntersecting);
      },
      {
        threshold: 0,
      },
    );
    observer.observe(this.#scrollMark);
  }

  #scrollTop() {
    if (!this.#btnScroll) return;
    this.#btnScroll.addEventListener('click', () => {
      window.scrollTo({
        top: 0,
        behavior: 'smooth',
      });
    });
  }

  #initCountHeader() {
    this.#countWish.textContent = getWishProducts().length;
    this.#countCart.textContent = getCartProducts().length;
  }
}
