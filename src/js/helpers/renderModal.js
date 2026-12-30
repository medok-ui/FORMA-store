function createBaseModal(message, title) {
  document.querySelector('.modal')?.remove();

  const overlay = document.createElement('div');
  overlay.className = 'modal';

  const box = document.createElement('div');
  box.className = 'modal__box';

  const closeBtn = document.createElement('button');
  closeBtn.type = 'button';
  closeBtn.className = 'modal__close';
  closeBtn.textContent = '✕';

  const titleEl = document.createElement('h3');
  titleEl.className = 'modal__title';
  titleEl.textContent = title;

  const textEl = document.createElement('p');
  textEl.className = 'modal__text';
  textEl.textContent = message;

  const actions = document.createElement('div');
  actions.className = 'modal__actions';

  box.append(closeBtn, titleEl, textEl, actions);
  overlay.append(box);
  document.body.append(overlay);

  return { actions, closeBtn, overlay };
}

export function alertModal(message, title = 'Уведомление', btnText = 'Понятно') {
  const { actions, closeBtn, overlay } = createBaseModal(message, title);
  closeBtn.focus();
  closeBtn.addEventListener('click', () => overlay.remove());

  overlay.addEventListener('click', (e) => {
    if (e.target.closest('.modal__box')) return;
    overlay.remove();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    overlay.remove();
  });

  const okBtn = document.createElement('button');
  okBtn.type = 'button';
  okBtn.className = 'btn btn--primary';
  okBtn.textContent = btnText;

  okBtn.addEventListener('click', () => overlay.remove());

  actions.append(okBtn);
}

export function confirmModal(
  message,
  title = 'Подтверждение',
  btnText = 'Удалить',
  cancelText = 'Отмена',
) {
  return new Promise((res) => {
    const { actions, closeBtn, overlay } = createBaseModal(message, title);
    closeBtn.focus();

    const cancelBtn = document.createElement('button');
    cancelBtn.type = 'button';
    cancelBtn.className = 'btn btn--outline';
    cancelBtn.textContent = cancelText;
    cancelBtn.addEventListener('click', () => res(false));

    const confirmBtn = document.createElement('button');
    confirmBtn.type = 'button';
    confirmBtn.className = 'btn btn--primary';
    confirmBtn.textContent = btnText;
    confirmBtn.addEventListener('click', () => res(true));

    actions.append(cancelBtn, confirmBtn);

    closeBtn.addEventListener('click', () => res(false));
    overlay.addEventListener('click', (e) => {
      if (e.target.closest('.modal__box')) return;
      return res(false);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key !== 'Escape') return;
      overlay.remove();
    });
  }).then((e) => {
    const modal = document.querySelector('.modal');
    modal.remove();
    return e;
  });
}
