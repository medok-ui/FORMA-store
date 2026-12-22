export function toggleWishProduct(product) {
  const products = getWishProducts();
  console.log(products);

  const isAddWish = products.some((p) => p.id === product.id);
  console.log(isAddWish);

  if (!isAddWish) {
    console.log('save!');
    addWishProduct(product);
    return true;
  } else {
    console.log('remove!');
    removeWishProduct(product.id);
    return false;
  }
}
export function addWishProduct(product) {
  console.log(product);
  const products = getWishProducts();
  products.push(product);

  localStorage.setItem('wishlist', JSON.stringify(products));
}
export function removeWishProduct(productId) {
  const wishProducts = getWishProducts();
  console.log(wishProducts);

  const updatedWishProducts = wishProducts.filter((p) => p.id !== productId);

  console.log(updatedWishProducts);
  localStorage.setItem('wishlist', JSON.stringify(updatedWishProducts));
}

export function clearWishProducts() {
  localStorage.removeItem('wishlist');
}
export function getWishProducts() {
  return JSON.parse(localStorage.getItem('wishlist')) ?? [];
}
