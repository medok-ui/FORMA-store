export const STORAGE_CONFIG = {
  currency: '$',
  weeklyProductId: 69,

  promo: {
    freeShippingThreshold: 174.99,
    firstOrderDiscountPercent: 5,
    code: 'FORMA15',
    codes: {
      FORMA15: 15,
      WHITEMAKS: 15,
      MEDOK: 20,
      BARYL: 10,
      FRONTEND: 15,
    },
  },
};

export const SUBSCRIBE_CONFIG = {
  subscribeDiscountPercent: 5,

  // i'm so smart ;) well a little
  get benefits() {
    return [
      `${this.subscribeDiscountPercent}% на первый заказ`,
      'Ранний доступ к дропам',
      'Отписка в 1 клик',
    ];
  },
};

export const NAV_ITEMS = [
  { path: 'index.html', name: 'Главная' },
  { path: 'catalog.html', name: 'Каталог' },
  { path: `product.html?id=${STORAGE_CONFIG.weeklyProductId}`, name: 'Товар недели' },
  { path: 'wishlist.html', name: 'Избранное' },
  { path: 'cart.html', name: 'Корзина' },
];

export const BENTO_CATEGORIES = [
  {
    id: 'audio',
    title: 'Аудио и техника',
    linkText: 'В раздел →',
    path: 'catalog.html?category=mobile-accessories',
    img: new URL('../../assets/images/prod-headphones.jpg', import.meta.url).href,
  },
  {
    id: 'lighting',
    title: 'Свет и интерьер',
    linkText: 'В раздел →',
    path: 'catalog.html?category=home-decoration',
    img: new URL('../../assets/images/prod-lamp.jpg', import.meta.url).href,
  },
  {
    id: 'accessories',
    title: 'Аксессуары',
    linkText: 'В раздел →',
    path: 'catalog.html?category=mens-watches',
    img: new URL('../../assets/images/prod-watch.jpg', import.meta.url).href,
  },
];

export const FEATURES = [
  {
    id: 'delivery',
    title: 'Быстрая доставка',
    description: `Отправляем в день заказа. Бесплатно при покупке от ${STORAGE_CONFIG.currency}${STORAGE_CONFIG.promo.freeShippingThreshold}.`,
    icon: new URL('../../assets/icons/delivery.svg', import.meta.url).href,
  },
  {
    id: 'warranty',
    title: 'Гарантия возврата',
    description: '30 дней на тест и обмен без лишних вопросов и комиссий.',
    icon: new URL('../../assets/icons/warranty.svg', import.meta.url).href,
  },
  {
    id: 'payment',
    title: 'Безопасная оплата',
    description: 'Оплата картой и через Pay с шифрованием всех транзакций.',
    icon: new URL('../../assets/icons/payment.svg', import.meta.url).href,
  },
  {
    id: 'support',
    title: 'Поддержка 24/7',
    description: 'Живые специалисты в чате и на почте без автоответчиков.',
    icon: new URL('../../assets/icons/support.svg', import.meta.url).href,
  },
];

export const SORT_OPTIONS = [
  { value: '', label: 'По умолчанию' },
  { value: 'price-asc', label: 'Сначала дешевле' },
  { value: 'price-desc', label: 'Сначала дороже' },
  { value: 'rating-desc', label: 'По рейтингу' },
  { value: 'discountPercentage-desc', label: 'По размеру скидки' },
  { value: 'title-asc', label: 'По названию (A–Z)' },
];

export const DELIVERY_OPTIONS = [
  { id: 'standard', label: 'Стандартная доставка', value: 'standard', price: 5 },
  { id: 'express', label: 'Экспресс-курьер (1 день)', value: 'standard', price: 15 },
  { id: 'pickup', label: 'Самовывоз из шоурума', value: 'standard', price: 0 },
];
