/** What a potion is called, from the names of its Cores. */
export function potionName(kinds: string[]) {
  if (kinds.length === 1 && ['Antidote', 'Poison'].includes(kinds[0])) return kinds[0];
  if (kinds.length === 1 && kinds[0] === 'Volatile') return 'Volatile Potion';
  return `Potion of ${kinds.join(' and ')}`;
}
