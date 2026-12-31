// The menu on small screens, the search box, and links to closed sections.
import { fold } from './fold';

interface Item {
  title: string;
  where: string;
  href: string;
  text: string;
  page?: boolean;
  image?: string;
  also?: string[];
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

let items: Promise<Item[]> | undefined;
function load() {
  items ??= fetch('/search.json').then((response) => {
    if (!response.ok) throw new Error(String(response.status));
    return response.json();
  });
  items.catch(() => (items = undefined));
  return items;
}

/** Whether a word starts with this. "force" is in "enforce", but that is seldom what somebody meant. */
const starts = (text: string, word: string) => {
  for (let at = text.indexOf(word); at >= 0; at = text.indexOf(word, at + 1)) if (!/[\p{L}\p{N}]/u.test(text[at - 1] ?? ' ')) return true;
  return false;
};

function score(item: Item, query: string, words: string[]) {
  const titles = [item.title, ...(item.also ?? [])].map(fold);
  const names = titles.map((name) => name.replace(/^the /, ''));
  const wanted = query.replace(/^the (?=.)/, '');
  const text = `${fold(item.where)} ${fold(item.text)}`;
  const all = `${titles.join(' ')} ${text}`;
  if (!words.every((word) => all.includes(word))) return 0;
  const page = item.page ? 10 : 0;
  if (names.includes(wanted)) return 100 + page;
  if (names.some((name) => name.startsWith(wanted))) return 75 + page;
  if (titles.some((name) => words.every((word) => starts(name, word)))) return 60 + page;
  const whole = words.every((word) => starts(all, word));
  return (whole ? 20 : 5) + (text.includes(query) ? 10 : 0) + words.filter((word) => titles.some((name) => starts(name, word))).length * 8;
}

/** Holds back a third result from the same page while other pages still have something to show. */
function spread<T extends { item: Item }>(found: T[]) {
  const seen = new Map<string, number>();
  const late: T[] = [];
  const first = found.filter((one) => {
    const page = one.item.href.split('#')[0];
    seen.set(page, (seen.get(page) ?? 0) + 1);
    return seen.get(page)! <= 2 || (late.push(one), false);
  });
  return [...first, ...late];
}

/** Whether two words are one or two letters apart, counting swapped neighbors as one. */
function near(a: string, b: string) {
  const most = Math.min(a.length, b.length) > 6 ? 2 : 1;
  if (Math.abs(a.length - b.length) > most) return false;
  const rows = [[...Array(b.length + 1).keys()]];
  for (let i = 1; i <= a.length; i++) {
    rows.push([i]);
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1];
      rows[i][j] = Math.min(rows[i - 1][j] + 1, rows[i][j - 1] + 1, rows[i - 1][j - 1] + (same ? 0 : 1));
      if (!same && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) rows[i][j] = Math.min(rows[i][j], rows[i - 2][j - 2] + 1);
    }
  }
  return rows[a.length][b.length] <= most;
}

/** For a search that finds nothing: titles that hold a word like each of the ones typed. */
function similar(item: Item, words: string[]) {
  const title = fold([item.title, ...(item.also ?? [])].join(' ')).split(/[^\p{L}\p{N}']+/u);
  return words.every((word) => title.some((other) => other.startsWith(word) || (word.length > 3 && near(word, other))));
}

/** Text with the searched words marked, built from text nodes only. */
function marked(tag: string, text: string, words: string[]) {
  const element = document.createElement(tag);
  const pattern = words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')).join('|');
  let from = 0;
  for (const { 0: found, index } of fold(text).matchAll(new RegExp(pattern, 'g'))) {
    const mark = document.createElement('mark');
    mark.textContent = text.slice(index, index + found.length);
    element.append(text.slice(from, index), mark);
    from = index + found.length;
  }
  element.append(text.slice(from));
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
  let found = list
    .map((item) => ({ item, points: score(item, query, words) }))
    .filter(({ points }) => points > 0)
    .sort((a, b) => b.points - a.points);
  let note = '';
  if (!found.length) {
    found = list.filter((item) => similar(item, words)).map((item) => ({ item, points: item.page ? 2 : 1 })).sort((a, b) => b.points - a.points);
    note = `Nothing here matches “${input.value.trim()}”.`;
    if (!found.length) {
      message(note);
      return;
    }
    note += ' Did you mean one of these?';
  }
  // The lore and the rules each get a list. This half of the site comes first, unless the other has a much better match.
  const isRule = ({ item }: { item: Item }) => item.href.startsWith('/mechanics/');
  const halves = [
    { name: 'Lore', found: found.filter((one) => !isRule(one)), here: !inRules },
    { name: 'Rules', found: found.filter(isRule), here: inRules },
  ]
    .filter((half) => half.found.length)
    .sort((a, b) => b.found[0].points + (b.here ? 25 : 0) - a.found[0].points - (a.here ? 25 : 0));
  const most = halves.length > 1 ? 6 : 12;
  const parts: HTMLElement[] = [];
  if (note) {
    const line = document.createElement('p');
    line.textContent = note;
    parts.push(line);
  }
  for (const { name, found } of halves) {
    const heading = document.createElement('h2');
    heading.textContent = name;
    const many = document.createElement('small');
    many.textContent = found.length > most ? `first ${most} of ${found.length}` : String(found.length);
    heading.append(many);
    parts.push(heading, ...spread(found).slice(0, most).map(({ item }) => result(item, words)));
    if (name === 'Lore' && !note) {
      const all = document.createElement('a');
      all.className = 'browse';
      all.href = `/explore/?q=${encodeURIComponent(input.value.trim())}`;
      all.textContent = `Browse the lore for “${input.value.trim()}”`;
      parts.push(all);
    }
  }
  results.replaceChildren(...parts);
  results.hidden = false;
  results.scrollTop = 0;
  status.textContent = `${note} ${halves.map(({ name, found }) => `${name}: ${found.length}`).join('. ')}.`.trim();
}

function result(item: Item, words: string[]) {
  const link = document.createElement('a');
  link.href = item.href;
  if (item.image) {
    const image = document.createElement('img');
    image.src = item.image;
    image.alt = '';
    link.append(image);
  }
  const where = document.createElement('small');
  where.textContent = item.where;
  link.append(marked('strong', item.title, words), where, marked('span', snippet(item.text, words), words));
  return link;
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

// Keeps browsers from showing old copies of pages; see public/sw.js.
if (import.meta.env.PROD) navigator.serviceWorker?.register('/sw.js').catch(() => {});
