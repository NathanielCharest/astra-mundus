// Reads the ingredients and the potion rules out of their chapters, for the cards and the Alchemy Lab.
import { sorted } from './entries';
import { rowsOf, type Row } from './gear';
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
  /** What each Use adds, and how it changes the DC. */
  uses: Record<string, { adds: string; dc: number }>;
  /** The lowest Forage roll for each number of finds, from 1. */
  finds: number[];
  /** The lowest d100 total for each rarity. */
  rarities: number[];
}

async function chapter(id: string) {
  const found = (await sorted('mechanics')).find((entry) => entry.id === id);
  if (!found) throw new Error(`The Alchemy Lab needs the chapter "${id}".`);
  return sectionsOf(found);
}

/** The lowest number in a range such as "11 to 15" or "26 or more". */
const lowest = (range: string) => (/or less/.test(range) ? -Infinity : Number(range.match(/\d+/)?.[0]));

export async function alchemy(): Promise<Alchemy> {
  const rows = (await chapter('potions')).flatMap(({ html }) => rowsOf(html));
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
  for (const { Core, 'What it does': text } of having('Core', 'What it does')) {
    if (Core !== 'Attribute') cores[Core] = text;
    else for (const name of attributes) cores[name] = text.replace('the skills of that attribute', `${name} skills`);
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

  return {
    ingredients,
    strengths,
    cores,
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
