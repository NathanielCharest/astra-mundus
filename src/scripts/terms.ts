// Words that explain themselves: point at one, tap it or move to it with the keyboard.
import type { Term } from '../terms';
import { el, type Child } from './element';

export const terms: Record<string, Term> = JSON.parse(document.querySelector('#terms')!.textContent!);
const box = document.querySelector<HTMLElement>('#explain')!;
const names = new WeakMap<Element, string>();
/** The word whose explanation is open, and whether it was clicked, which keeps it open. */
let open: HTMLElement | undefined;
let pinned = false;
let timer = 0;

/** A word with its explanation, or just the word if there is none. */
export function term(text: string, about = text): Child {
  if (!terms[about]) return text;
  const word = el('button', { type: 'button', className: 'term' }, text);
  names.set(word, about);
  return word;
}

/** Text in which [words] and [other words|a term] are explained. */
export const explained = (text: string): Child[] =>
  text.split(/(\[[^\]]+\])/).filter(Boolean).map((part) => {
    if (!part.startsWith('[')) return part;
    const [shown, about] = part.slice(1, -1).split('|');
    return term(shown, about);
  });

export function hideTerm() {
  clearTimeout(timer);
  close();
}

/** Closes the box, and leaves any word that is about to open alone. */
function close() {
  open?.removeAttribute('aria-describedby');
  open = undefined;
  pinned = false;
  box.hidden = true;
}

/** Puts the box under the word, or over it if there is more room there. */
function place() {
  if (!open) return;
  const word = open.getBoundingClientRect();
  if (!open.isConnected || word.bottom < 0 || word.top > innerHeight) return close();
  const gap = 6;
  const { offsetWidth: width, offsetHeight: height } = box;
  const under = word.bottom + gap;
  const fits = under + height <= innerHeight - gap || word.top < innerHeight - word.bottom;
  box.style.top = `${Math.max(gap, fits ? Math.min(under, innerHeight - gap - height) : word.top - gap - height)}px`;
  box.style.left = `${Math.max(12, Math.min(word.left, document.documentElement.clientWidth - width - 12))}px`;
}

function showTerm(word: HTMLElement) {
  clearTimeout(timer);
  if (open === word) return;
  hideTerm();
  const { title, text, lines = [], href } = terms[names.get(word)!];
  box.replaceChildren(
    el('strong', {}, title),
    el('p', {}, text),
    ...(lines.length ? [el('dl', {}, ...lines.map(([name, line]) => el('div', {}, el('dt', {}, name), el('dd', {}, line))))] : []),
    el('a', { href }, 'Full rules'),
  );
  open = word;
  word.setAttribute('aria-describedby', box.id);
  box.hidden = false;
  box.scrollTop = 0;
  place();
}

export function watchTerms(root: HTMLElement) {
  const wordAt = (target: EventTarget | null) => (target instanceof Element ? target.closest<HTMLElement>('.term') : null);
  const later = (act: () => void, wait: number) => {
    clearTimeout(timer);
    timer = window.setTimeout(act, wait);
  };
  root.addEventListener('pointerover', (event) => {
    if (event.pointerType !== 'mouse') return;
    const word = wordAt(event.target);
    if (word === open || box.contains(event.target as Node)) clearTimeout(timer);
    else if (word && !pinned) later(() => word.isConnected && showTerm(word), 150);
  });
  root.addEventListener('pointerout', (event) => {
    if (event.pointerType !== 'mouse' || pinned) return;
    // Leaves time to reach the box, for its link.
    if (wordAt(event.target) || box.contains(event.target as Node)) later(hideTerm, 250);
  });
  root.addEventListener('click', (event) => {
    const word = wordAt(event.target);
    if (!word) return;
    if (open === word && pinned) return hideTerm();
    showTerm(word);
    pinned = true;
  });
  root.addEventListener('focusin', (event) => {
    const word = wordAt(event.target);
    if (word?.matches(':focus-visible')) showTerm(word);
    else if (!word && !box.contains(event.target as Node)) hideTerm();
  });
  document.addEventListener('pointerdown', (event) => {
    if (open && !wordAt(event.target) && !box.contains(event.target as Node)) hideTerm();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') hideTerm();
  });
  window.addEventListener('scroll', place, { passive: true });
  window.addEventListener('resize', place);
}
