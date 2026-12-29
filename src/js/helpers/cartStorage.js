export function addToCard(product) {
  if (!product) return;
  const products = getCartProducts();
  products.push(product);
  localStorage.setItem('cartList', JSON.stringify(products));
}

export function toggleCartProduct(product) {
  const products = getCartProducts();
  console.log(products);

  const isAddCart = products.some((p) => p.id === product.id);
  console.log(isAddCart);

  if (!isAddCart) {
    console.log('save!');
    addCartProduct(product);
    return true;
  } else {
    console.log('remove!');
    removeCartProduct(product.id);
    return false;
  }
}
export function addCartProduct(product) {
  console.log(product);
  const products = getCartProducts();
  products.push(product);

  localStorage.setItem('cartList', JSON.stringify(products));
}
export function removeCartProduct(productId) {
  console.log(productId);

  const cartProducts = getCartProducts();
  console.log(cartProducts);

  const updatedCartProducts = cartProducts.filter((p) => p.id !== Number(productId));

  console.log(updatedCartProducts);
  localStorage.setItem('cartList', JSON.stringify(updatedCartProducts));
}

export function clearCartProducts() {
  localStorage.removeItem('cartList');
}
export function getCartProducts() {
  return JSON.parse(localStorage.getItem('cartList')) ?? [];
}
