// The filters on the Feat and spell finders.
// Each entry lists what it is under the name of a field, as data-<name>="one|two".
import { fold } from './fold';

const form = document.querySelector<HTMLFormElement>('#filters')!;
let entries = [...document.querySelectorAll<HTMLElement>('[data-entry]')];
let groups = [...document.querySelectorAll<HTMLElement>('[data-group]')];
const count = document.querySelector<HTMLElement>('#count')!;
const none = document.querySelector<HTMLElement>('#none')!;
const clear = form.querySelector('button')!;
const text = form.querySelector('input')!;
const selects = [...form.querySelectorAll('select')];
const noun = form.dataset.noun!;
const nouns = form.dataset.nouns ?? `${noun}s`;

const texts = new Map<HTMLElement, string>();
function textOf(entry: HTMLElement) {
  if (!texts.has(entry)) texts.set(entry, fold(entry.dataset.text!));
  return texts.get(entry)!;
}

function filter() {
  const words = fold(text.value).split(/\s+/).filter(Boolean);
  let shown = 0;
  for (const entry of entries) {
    const data = entry.dataset;
    const match =
      words.every((word) => textOf(entry).includes(word)) &&
      selects.every(({ name, value, dataset }) => {
        if (!value) return true;
        // data-most: the choice is a limit, not an exact match.
        if ('most' in dataset) return Number(data[name]) <= Number(value);
        return (data[name] ?? '').split('|').includes(value);
      });
    entry.hidden = !match;
    if (match) shown++;
    // Open a folded part when that is where the words were found.
    const more = entry.querySelector('details');
    if (more) {
      const inside = fold(more.textContent!);
      more.open = words.some((word) => inside.includes(word));
    }
  }
  // Leave out a heading, and the link to it, when nothing under it matches.
  for (const group of groups) {
    group.hidden = !group.querySelector('[data-entry]:not([hidden])');
    const link = document.querySelector<HTMLElement>(`.jumps a[href="#${group.querySelector('h2')!.id}"]`);
    if (link) link.hidden = group.hidden;
  }
  count.textContent = `${shown} ${shown === 1 ? noun : nouns}`;
  none.hidden = shown > 0;
  // Keep the filters in the address, so a list can be shared or returned to.
  const params = new URLSearchParams();
  for (const { name, value } of [text, ...selects]) if (value.trim()) params.set(name, value.trim());
  clear.hidden = !params.size;
  history.replaceState(null, '', (params.size ? `?${params}` : location.pathname) + location.hash);
}

const params = new URLSearchParams(location.search);
function fromAddress() {
  for (const field of [text, ...selects]) field.value = params.get(field.name) ?? '';
  // A choice that does not exist leaves a menu blank, so go back to showing everything.
  for (const select of selects) if (select.selectedIndex < 0) select.value = '';
}
fromAddress();
form.addEventListener('input', filter);
form.addEventListener('submit', (event) => event.preventDefault());
form.addEventListener('reset', () => setTimeout(filter));
// A locked page has nothing to filter until it is opened, and then says so.
if (entries.length) filter();
document.addEventListener('entries', () => {
  if (!entries.length) fromAddress();
  entries = [...document.querySelectorAll<HTMLElement>('[data-entry]')];
  groups = [...document.querySelectorAll<HTMLElement>('[data-group]')];
  filter();
});
