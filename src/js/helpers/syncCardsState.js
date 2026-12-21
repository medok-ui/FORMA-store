import { getCartProducts } from './cartStorage';
import { updateHeaderCounts } from './updateHeaderCounts';
import { getWishProducts } from './wishlistStorage';

export function syncCardsState() {
  updateHeaderCounts();

  const cards = document.querySelectorAll('.product-card[data-id]');
  const carts = getCartProducts();
  const wishIds = new Set(getWishProducts().map((p) => p.id));

  cards.forEach((card) => {
    const id = Number(card.dataset.id);

    const wishBtn = card.querySelector('.product-card__wish');
    if (wishBtn) {
      const isWish = wishIds.has(id);
      wishBtn.classList.toggle('active', isWish);
      wishBtn.textContent = isWish ? '♥' : '♡';
    }

    const addBtn = card.querySelector('[data-product="add"]');
    const qty = card.querySelector('[data-product="qty"]');
    if (!addBtn || !qty) return;

    const cartItem = carts.find((c) => c.id === id);

    if (cartItem) {
      const qtyValue = qty.querySelector('[data-product="qty-value"]');
      const btnDelete = qty.querySelector('[data-product="qty-delete"]');
      const btnMinus = qty.querySelector('[data-product="qty-decrease"]');

      addBtn.hidden = true;
      qty.hidden = false;

      qtyValue.textContent = String(cartItem.quantity);
      btnDelete.hidden = cartItem.quantity > 1;
      btnMinus.hidden = cartItem.quantity <= 1;
    } else {
      addBtn.hidden = false;
      qty.hidden = true;
    }
  });
}
