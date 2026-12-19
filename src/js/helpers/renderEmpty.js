export function renderEmpty({
  container,
  icon = '♡',
  title = 'Пока пусто',
  text = '',
  linkText = 'Перейти в каталог',
  href = 'catalog.html',
  tag = 'div',
} = {}) {
  if (!container) return;

  const emptyEl = document.createElement(tag);
  emptyEl.className = 'empty-state';

  const iconEl = document.createElement('span');
  iconEl.className = 'empty-state__icon';
  iconEl.textContent = icon;

  const titleEl = document.createElement('h2');
  titleEl.className = 'empty-state__title';
  titleEl.textContent = title;

  const textEl = document.createElement('p');
  textEl.className = 'empty-state__text';
  textEl.textContent = text;

  const linkEl = document.createElement('a');
  linkEl.className = 'empty-state__btn';
  linkEl.href = href;
  linkEl.textContent = linkText;

  emptyEl.append(iconEl, titleEl, textEl, linkEl);
  container.replaceChildren(emptyEl);
}
