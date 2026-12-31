// The links at the top of each page that open its form in Pages CMS. The forms are in .pages.yml.
import { existsSync, readFileSync } from 'node:fs';

const editor = 'https://app.pagescms.org/github/NathanielCharest/astra-mundus/main';

export interface EditLink {
  label: string;
  href: string;
}

/** The name of a list's form in .pages.yml, and what its link says. */
const lists: Record<string, string> = {
  characters: 'Add or edit characters',
  factions: 'Add or edit factions',
  events: 'Add or edit events',
  lore: 'Add or edit lore',
  locations: 'Add or edit locations',
  chapters: 'Edit the chapters',
  weapons: 'Edit weapons',
  firearms: 'Edit firearms',
  'enchanted-weapons': 'Edit enchanted weapons',
  armor: 'Edit armor',
  items: 'Edit items',
  ingredients: 'Edit ingredients',
  spells: 'Edit spells',
  feats: 'Edit Feats',
  enemies: 'Edit enemies',
};
const list = (name: string): EditLink => ({ label: lists[name], href: `${editor}/collection/${name}` });
const entry = (form: string, file: string): EditLink => ({
  label: 'Edit this page',
  href: `${editor}/collection/${form}/entry/${file}`,
});

/** Pages that gather many things. The locked Bestiary only links to the whole list, so that it names nobody. */
const gathered: Record<string, EditLink[]> = {
  '/characters/': [list('characters')],
  '/factions/': [list('factions')],
  '/events/': [list('events')],
  '/lore/': [list('lore')],
  '/world/': [{ label: 'Edit this page', href: `${editor}/file/world` }, list('locations')],
  '/bestiary/': [list('enemies')],
  '/mechanics/': [list('chapters')],
  '/mechanics/feats/': [list('feats')],
  '/mechanics/find-a-spell/': [list('spells')],
  '/mechanics/armory/': ['weapons', 'firearms', 'enchanted-weapons', 'armor', 'items'].map(list),
  '/mechanics/alchemy-lab/': [list('ingredients')],
  '/mechanics/apothecary/': [list('ingredients')],
};

/** Where to edit the page at this path. Empty for pages that the build works out from others. */
export function editLinks(path: string): EditLink[] {
  if (gathered[path]) return gathered[path];
  const [, section, id] = path.split('/');
  const file = `content/${section}/${id}.md`;
  if (!id || !existsSync(file)) return [];
  if (section !== 'mechanics') return [entry(section, file)];
  // A chapter shows parts of the inventories with lines such as {{ weapons: Ranged }}. Those are edited in their own forms.
  const shown = [...readFileSync(file, 'utf8').matchAll(/^\{\{ *([\w-]+)/gm)].map(([, name]) => name);
  return [entry('chapters', file), ...[...new Set(shown)].filter((name) => lists[name]).map(list)];
}
