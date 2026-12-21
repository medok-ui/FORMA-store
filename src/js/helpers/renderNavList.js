export function renderNavListFn(container, NAV_ITEMS, theme) {
  if (!container || !NAV_ITEMS) return;

  const currentPage = window.location.pathname.split('/').pop() || 'index.html';

  const ul = document.createElement('ul');
  ul.className = 'nav-list';

  NAV_ITEMS.forEach(({ path, name }) => {
    path.split(['?']) === currentPage;

    const li = document.createElement('li');
    li.className = 'nav-item';
    const a = document.createElement('a');
    a.className = `${path === currentPage ? `nav-link nav-link--${theme} active  active--${theme}` : `nav-link nav-link--${theme}`}`;
    a.href = path;
    a.textContent = name;

    li.appendChild(a);
    ul.appendChild(li);
  });

  container.replaceChildren(ul);
}
