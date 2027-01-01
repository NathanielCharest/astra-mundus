// Reads the ingredients and the potion rules out of their chapters, for the cards and the Alchemy Lab.
import { sorted } from './entries';
import { rowsOf, type Row } from './gear';
import { potionName } from './potion-name';
import { plain, sectionsOf } from './rules';

export const uses = ['Solvation', 'Augmentation', 'Attenuation', 'Combination'];
export const fields = ['Natural', 'Arcane', 'Industrial'];
export const biomes = ['City', 'Coast', 'Desert', 'Forest', 'Jungle', 'Mountains', 'Ruins', 'Tundra', 'Wetland'];
const attributes = ['Strength', 'Dexterity', 'Constitution', 'Abstraction', 'Memory', 'Willpower'];

export interface Ingredient {
  id: string;
  title: string;
  /** Its place in the list of strengths, from 0 for Ubiquitous. */
  rarity: number;
  field: string;
  use: string;
  core: string;
  biomes: string[];
  flavor: string;
}

/** One strength of potion: the numbers that fill in what a Core does. */
export interface Strength {
  name: string;
  dice: string;
  bonus: string;
  time: string;
  save: string;
  /** The brewing DC of a potion built on an ingredient of this rarity. */
  dc: number;
}

export interface Alchemy {
  ingredients: Ingredient[];
  strengths: Strength[];
  /** What each Core does, with the words to fill in marked by <em>. */
  cores: Record<string, string>;
  /** The shelf that each Core's potion is on in the Apothecary. */
  shelves: Record<string, string>;
  /** What each Use adds, and how it changes the DC. */
  uses: Record<string, { adds: string; dc: number }>;
  /** The lowest Forage roll for each number of finds, from 1. */
  finds: number[];
  /** The lowest d100 total for each rarity, except Legendary. */
  rarities: number[];
  /** With no bonus, foraging finds something Legendary once in this many tries. */
  legendary: number;
}

async function chapter(id: string) {
  const found = (await sorted('mechanics')).find((entry) => entry.id === id);
  if (!found) throw new Error(`The Alchemy Lab needs the chapter "${id}".`);
  return sectionsOf(found);
}

/** The lowest number in a range such as "11 to 15" or "26 or more". */
const lowest = (range: string) => (/or less/.test(range) ? -Infinity : Number(range.match(/\d+/)?.[0]));

export async function alchemy(): Promise<Alchemy> {
  const sections = await chapter('potions');
  const rows = sections.flatMap(({ html }) => rowsOf(html));
  const legendary = Number(sections.find(({ title }) => title === 'Legendary Finds')?.html.match(/1 in ([\d,]+)/)?.[1].replaceAll(',', ''));
  if (!legendary) throw new Error('The Potions chapter needs a section called Legendary Finds, with a chance such as "1 in 10,000".');
  const having = (...names: string[]) => {
    const found = rows.filter((row) => names.every((name) => name in row));
    if (!found.length) throw new Error(`The Potions chapter needs a table with the columns ${names.join(' and ')}.`);
    return found;
  };
  const dcs = having('Built on', 'Brewing DC');
  const strengths = having('Strength', 'Dice').map((row: Row) => ({
    name: row.Strength,
    dice: row.Dice,
    bonus: row.Bonus,
    time: row.Time,
    save: row['Save DC'],
    dc: Number(dcs.find((other) => other['Built on'] === row.Strength)?.['Brewing DC']),
  }));

  const cores: Record<string, string> = {};
  const shelves: Record<string, string> = {};
  for (const { Core, 'What it does': text, Shelf } of having('Core', 'What it does')) {
    if (!Shelf) throw new Error(`The Core "${Core}" needs a Shelf, for the Apothecary.`);
    for (const name of Core === 'Attribute' ? attributes : [Core]) {
      cores[name] = text.replace('the skills of that attribute', `${name} skills`);
      shelves[name] = Shelf;
    }
  }

  const ingredients: Ingredient[] = [];
  let rarity = -1;
  for (const { title, depth, href, html } of await chapter('ingredients')) {
    if (depth === 2) rarity = strengths.findIndex(({ name }) => name === title);
    if (depth !== 3) continue;
    const problem = (what: string) => new Error(`The ingredient "${title}" ${what}.`);
    const line = html.match(/^<p><em>(.*?)<\/em><\/p>/s);
    if (!line) throw problem('needs its line of details in italics under the name');
    if (rarity < 0) throw problem('needs to be under the heading of its rarity');
    const parts = plain(line[1]).replace(/\.$/, '').split('. ');
    const ingredient: Ingredient = {
      id: href.split('#')[1],
      title,
      rarity,
      field: parts.find((part) => fields.includes(part)) ?? '',
      use: parts.find((part) => uses.includes(part)) ?? '',
      core: parts.find((part) => part.startsWith('Core: '))?.slice(6) ?? '',
      biomes: parts.at(-1)!.split(/, | and /),
      flavor: html.match(/<p><em>\((.*?)\)<\/em><\/p>\s*$/s)?.[1] ?? '',
    };
    if (!ingredient.field) throw problem(`needs a kind of Knowledge: ${fields.join(', ')}`);
    if (!ingredient.use) throw problem(`needs a Use: ${uses.join(', ')}`);
    if (!cores[ingredient.core]) throw problem(`has a Core of "${ingredient.core}", which the Potions chapter does not describe`);
    const lost = ingredient.biomes.find((biome) => !biomes.includes(biome));
    if (lost) throw problem(`is found in "${lost}", which is not one of the biomes: ${biomes.join(', ')}`);
    ingredients.push(ingredient);
  }
  // Foraging takes the next rarity down when it finds nothing, so there has to be a bottom to reach.
  for (const { title, field, biomes } of ingredients) {
    const bare = biomes.find(
      (biome) => !ingredients.some((other) => !other.rarity && other.field === field && other.biomes.includes(biome)),
    );
    if (bare) throw new Error(`"${title}" is ${field} and found in ${bare}, which has no Ubiquitous ${field} ingredient yet.`);
  }

  const without = fields.find((field) => !ingredients.some((item) => item.field === field && item.rarity === strengths.length - 1));
  if (without) throw new Error(`Foraging can find a Legendary ingredient with ${without}, but there is none yet.`);

  return {
    ingredients,
    strengths,
    legendary,
    cores,
    shelves,
    uses: Object.fromEntries(
      having('Use', 'What it adds').map((row) => [row.Use, { adds: row['What it adds'], dc: Number(row['Brewing DC']) }]),
    ),
    finds: having('Forage roll', 'Ingredients found').map((row) => lowest(row['Forage roll'])),
    rarities: having('d100 + Forage roll').map((row) => lowest(row['d100 + Forage roll'])),
  };
}

/** What a Core does at one strength, with the numbers filled in. */
export function fill(effect: string, strength: Strength) {
  return effect.replace(/<em>(dice|bonus|time|save)<\/em>/g, (_, name: 'dice' | 'bonus' | 'time' | 'save') => {
    return `<strong>${strength[name]}</strong>`;
  });
}

export interface Potion {
  id: string;
  core: string;
  title: string;
  shelf: string;
  /** What it does, from the weakest that can be brewed to the strongest. HTML. */
  effect: string;
  /** Each strength it can be brewed at. */
  brews: { strength: Strength; numbers: string; from: { title: string; href: string }[] }[];
}

type Word = 'dice' | 'bonus' | 'time' | 'save';

/** Every potion with one Core, for the Apothecary. */
export function potions({ ingredients, strengths, cores, shelves }: Alchemy): Potion[] {
  return Object.entries(cores).map(([core, text]) => {
    const words = [...text.matchAll(/<em>(dice|bonus|time|save)<\/em>/g)].map(([, word]) => word as Word);
    const built = (rarity: number) => ingredients.filter((item) => item.core === core && item.rarity === rarity);
    const brews = strengths.flatMap((strength, rarity) => {
      const lab = '/mechanics/alchemy-lab/?core=';
      let from = built(rarity).map(({ id, title }) => ({ title, href: `${lab}${id}#bench` }));
      if (!from.length) {
        // Nothing is this rare, but Augmentation can bring something weaker up to it. It cannot make a potion Legendary.
        if (rarity === strengths.length - 1) return [];
        from = built(rarity - 1).flatMap(({ id, title, rarity: lowest }) => {
          const reagent = ingredients.find((item) => item.use === 'Augmentation' && item.rarity >= lowest && item.id !== id);
          return reagent ? [{ title: `${title}, augmented`, href: `${lab}${id}&augmentation=${reagent.id}#bench` }] : [];
        });
      }
      const show = { dice: strength.dice, bonus: `+${strength.bonus}`, time: strength.time, save: `DC ${strength.save}` };
      return from.length ? [{ strength, numbers: words.map((word) => show[word]).join(', '), from }] : [];
    });
    if (!brews.length) throw new Error(`No ingredient has a Core of "${core}", so the Apothecary has nothing to put on the shelf.`);
    const [weakest, strongest] = [brews[0].strength, brews.at(-1)!.strength];
    return {
      id: core.toLowerCase().replaceAll(' ', '-'),
      core,
      title: potionName([core]),
      shelf: shelves[core],
      effect: text.replace(/<em>(dice|bonus|time|save)<\/em>/g, (_, word: Word) =>
        weakest[word] === strongest[word] ? weakest[word] : `${weakest[word]} to ${strongest[word]}`,
      ),
      brews,
    };
  });
}
