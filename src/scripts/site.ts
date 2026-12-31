// The menu on small screens, the search box, and links to closed sections.
export {};

interface Item {
  title: string;
  where: string;
  href: string;
  text: string;
  page?: boolean;
}

const root = document.documentElement;
const inRules = document.body.classList.contains('rules');
const button = document.querySelector<HTMLButtonElement>('.menu-button')!;
const menu = document.querySelector<HTMLElement>('.menu')!;
const box = document.querySelector<HTMLElement>('.search')!;
const input = box.querySelector('input')!;
const results = box.querySelector<HTMLElement>('.results')!;
const status = document.querySelector<HTMLElement>('#search-status')!;

/** Bring the current chapter into view in the menu, without moving the page. */
function showCurrent() {
  const here = menu.querySelector<HTMLElement>('[aria-current]');
  if (!here) return;
  const top = here.getBoundingClientRect().top - menu.getBoundingClientRect().top;
  if (top < 0 || top > menu.clientHeight - 96) menu.scrollTop += top - 48;
}

function openMenu(open: boolean) {
  root.classList.toggle('menu-open', open);
  button.setAttribute('aria-expanded', String(open));
  if (open) showCurrent();
}
button.addEventListener('click', () => openMenu(!root.classList.contains('menu-open')));
menu.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) openMenu(false);
});
showCurrent();

// Curly quotes and capitals should not get in the way of a match.
const fold = (text: string) => text.toLowerCase().replace(/[\u2018\u2019]/g, "'");

let items: Promise<Item[]> | undefined;
function load() {
  items ??= fetch('/search.json').then((response) => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  });
  items.catch(() => (items = undefined));
  return items;
}

function score(item: Item, query: string, words: string[]) {
  const title = fold(item.title);
  const all = `${title} ${fold(item.where)} ${fold(item.text)}`;
  if (!words.every((word) => all.includes(word))) return 0;
  if (title === query) return item.page ? 110 : 100;
  if (title.startsWith(query)) return 80;
  if (words.every((word) => title.includes(word))) return 60;
  const text = fold(item.text);
  return (text.includes(query) ? 20 : 10) + words.filter((word) => title.includes(word)).length * 10;
}

/** Text with the searched words marked, built from text nodes only. */
function marked(tag: string, text: string, words: string[]) {
  const element = document.createElement(tag);
  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  text.split(new RegExp(`(${pattern})`, 'i')).forEach((part, index) => {
    if (index % 2) {
      const mark = document.createElement('mark');
      mark.textContent = part;
      element.append(mark);
    } else element.append(part);
  });
  return element;
}

function snippet(text: string, words: string[]) {
  const at = Math.max(0, Math.min(...words.map((w) => fold(text).indexOf(w)).filter((i) => i >= 0), text.length));
  const start = at > 60 && at < text.length ? text.indexOf(' ', at - 50) + 1 : 0;
  const end = text.length > start + 130 ? text.lastIndexOf(' ', start + 130) : text.length;
  return (start ? '… ' : '') + text.slice(start, end).trim() + (end < text.length ? ' …' : '');
}

function message(text: string) {
  const note = document.createElement('p');
  note.textContent = text;
  results.replaceChildren(note);
  results.hidden = false;
  status.textContent = text;
}

async function search() {
  const query = fold(input.value).trim().replace(/\s+/g, ' ');
  if (query.length < 2) {
    results.hidden = true;
    status.textContent = '';
    return;
  }
  let list: Item[];
  try {
    list = await load();
  } catch {
    message('The search could not load. Check your connection and try again.');
    return;
  }
  // A newer search may have started while the list was loading.
  if (query !== fold(input.value).trim().replace(/\s+/g, ' ')) return;
  const words = [...new Set(query.split(' '))];
  const found = list
    .map((item) => ({ item, points: score(item, query, words) }))
    .filter(({ points }) => points > 0)
    // Of two equal matches, the one from this half of the site comes first.
    .map(({ item, points }) => ({ item, points: points + (item.href.startsWith('/mechanics/') === inRules ? 5 : 0) }))
    .sort((a, b) => b.points - a.points);
  if (!found.length) {
    message(`Nothing here matches “${input.value.trim()}”.`);
    return;
  }
  const shown = found.slice(0, 12);
  results.replaceChildren(
    ...shown.map(({ item }) => {
      const link = document.createElement('a');
      link.href = item.href;
      const where = document.createElement('small');
      where.textContent = item.where;
      link.append(marked('strong', item.title, words), where, marked('span', snippet(item.text, words), words));
      return link;
    }),
  );
  results.hidden = false;
  results.scrollTop = 0;
  status.textContent =
    found.length > shown.length
      ? `Showing the first ${shown.length} of ${found.length} results.`
      : `${found.length} ${found.length === 1 ? 'result' : 'results'}.`;
}

input.addEventListener('focus', () => {
  openMenu(false);
  load().catch(() => {});
  if (input.value) search();
});
input.addEventListener('input', search);
results.addEventListener('click', (event) => {
  if ((event.target as Element).closest('a')) results.hidden = true;
});
box.addEventListener('keydown', (event) => {
  const links = [...results.querySelectorAll('a')];
  if (results.hidden || !links.length) return;
  const at = links.indexOf(document.activeElement as HTMLAnchorElement);
  if (event.key === 'ArrowDown') links[Math.min(at + 1, links.length - 1)].focus();
  else if (event.key === 'ArrowUp') (at > 0 ? links[at - 1] : input).focus();
  else if (event.key === 'Enter' && at < 0) links[0].click();
  else return;
  event.preventDefault();
});
document.addEventListener('pointerdown', (event) => {
  if (!box.contains(event.target as Node)) results.hidden = true;
});
box.addEventListener('focusout', (event) => {
  if (event.relatedTarget && !box.contains(event.relatedTarget as Node)) results.hidden = true;
});
document.addEventListener('keydown', (event) => {
  if (event.key === 'Escape') {
    if (!results.hidden) {
      results.hidden = true;
      input.focus();
      results.hidden = true;
    }
    if (root.classList.contains('menu-open')) {
      openMenu(false);
      button.focus();
    }
  }
  const typing = (event.target as Element).closest('input, select, textarea');
  if (event.key === '/' && !typing && !event.ctrlKey && !event.metaKey && !event.altKey) {
    event.preventDefault();
    input.focus();
  }
});

/** A link to a closed section opens it. */
function openSection() {
  const target = location.hash && document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target instanceof HTMLDetailsElement) target.open = true;
}
addEventListener('hashchange', openSection);
openSection();
