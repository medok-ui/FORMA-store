import { getCartProducts } from './cartStorage';
import { getWishProducts } from './wishlistStorage';

export function updateHeaderCounts() {
  const countWish = document.querySelector('[data-header="wishlist-count"]');
  const countCart = document.querySelector('[data-header="cart-count"]');
  countWish.textContent = getWishProducts().length;
  countCart.textContent = getCartProducts().length;
}
