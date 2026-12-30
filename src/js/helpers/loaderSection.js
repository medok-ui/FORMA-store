export function loaderSection(area, message = 'Загрузка...', isLoading = false) {
  if (!isLoading || !area) return;

  const loader = document.createElement('div');
  loader.className = 'loader';

  const spinner = document.createElement('span');
  spinner.className = 'loader__spinner';

  const text = document.createElement('span');
  text.className = 'loader__text';
  text.textContent = message;

  loader.appendChild(spinner);
  loader.appendChild(text);

  area.replaceChildren(loader);
  area.hidden = false;
}
