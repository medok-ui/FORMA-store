export class Service {
  #features;
  #serviceContainer;

  constructor(FEATURES, container) {
    this.#features = FEATURES;
    this.#serviceContainer = container;
  }

  init() {
    this.#renderServicesCards();
  }

  #renderServicesCards() {
    if (!this.#serviceContainer) return;

    const fragment = document.createDocumentFragment();

    this.#features.forEach((service) => {
      const serviceItem = document.createElement('li');
      serviceItem.className = 'service__item';

      const serviceCard = document.createElement('article');
      serviceCard.className = 'service__card';

      const serviceCardIcon = document.createElement('img');
      serviceCardIcon.className = 'service__card-icon';
      serviceCardIcon.width = '35';
      serviceCardIcon.height = '29';
      serviceCardIcon.loading = 'lazy';
      serviceCardIcon.src = service.icon;

      const serviceCardTitle = document.createElement('h3');
      serviceCardTitle.className = 'service__card-title';
      serviceCardTitle.textContent = service.title;

      const serviceCardDesc = document.createElement('p');
      serviceCardDesc.className = 'service__card-desc';
      serviceCardDesc.textContent = service.description;

      serviceItem.appendChild(serviceCard);
      serviceCard.appendChild(serviceCardIcon);
      serviceCard.appendChild(serviceCardTitle);
      serviceCard.appendChild(serviceCardDesc);

      fragment.appendChild(serviceItem);
    });
    this.#serviceContainer.replaceChildren(fragment);
  }
}
