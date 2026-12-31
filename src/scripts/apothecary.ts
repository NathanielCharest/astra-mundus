// When a strength is chosen, each potion shows only that one.
const form = document.querySelector<HTMLFormElement>('#filters')!;
const strength = form.querySelector<HTMLSelectElement>('[name=strength]')!;
const rows = [...document.querySelectorAll<HTMLElement>('tr[data-strength]')];

function pick() {
  for (const row of rows) row.hidden = !!strength.value && row.dataset.strength !== strength.value;
}
form.addEventListener('input', pick);
form.addEventListener('reset', () => setTimeout(pick));
// The finder fills in the choices from the address first.
setTimeout(pick);
export {};
