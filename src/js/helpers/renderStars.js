export function renderStarsFn(container, rating = 0, itemClass = '') {
  const fragment = document.createDocumentFragment();

  const filledCount = Math.min(5, Math.max(0, Math.round(Number(rating))));

  for (let i = 1; i <= 5; i += 1) {
    const li = document.createElement('li');
    if (itemClass) li.className = itemClass;
    li.textContent = i <= filledCount ? '★' : '☆';
    fragment.appendChild(li);
  }

  container.replaceChildren(fragment);
}
