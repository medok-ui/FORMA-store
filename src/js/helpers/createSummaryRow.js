export function createSummaryRow({ label, value, isDiscount = false }) {
  const rowEl = document.createElement('li');
  rowEl.className = 'order-summary__row';

  const labelEl = document.createElement('span');
  labelEl.className = 'order-summary__label';
  labelEl.textContent = label;

  const valueEl = document.createElement('strong');
  valueEl.className = isDiscount
    ? 'order-summary__value order-summary__value--discount'
    : 'order-summary__value';
  valueEl.textContent = value;

  rowEl.append(labelEl, valueEl);
  return rowEl;
}
