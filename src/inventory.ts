// The inventories in content/inventory: one small file for each weapon, spell, Feat and so on.
// A chapter shows a part of one with a line such as {{ weapons: Ranged }}, which is replaced
// by the table or the cards before the chapter is read.
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import type { Loader } from 'astro/loaders';
import { z } from 'astro/zod';
import { parse } from 'yaml';

const styles = ['Grace', 'Poise', 'Aggression', 'Defense', 'Studious'] as const;
const domains = ['Force', 'Primal', 'Divination', 'Transformation', 'Thermal'] as const;
const knowledge = ['Kinesthetic', 'Natural', 'Cultural', 'Arcane', 'Anatomical', 'Industrial', 'Psychological'] as const;
const rarities = ['Ubiquitous', 'Common', 'Uncommon', 'Rare', 'Very Rare', 'Exquisite', 'Legendary'] as const;
const potionRarities = ['Ubiquitous', 'Common', 'Rare', 'Very Rare', 'Exquisite', 'Legendary'] as const;
const feats = [...styles, 'More Than One Style', ...domains, ...knowledge, 'General'] as const;

const words = z.coerce.string().trim();
const some = words.default('');
const number = z.coerce.number();
const several = <T extends readonly [string, ...string[]]>(names: T) => z.array(z.enum(names));
const dice = words.regex(/^\d+d\d+$/, 'must be dice, such as 1d6');
const named = z.object({ name: words });
const score = number.int().min(1);
/** Lines such as "Grace 2". */
const counted = z.array(words.regex(/^[A-Z][a-z]+( [A-Z][a-z]+)? \d+$/, 'must be a name and a number, such as "Grace 2"')).default([]);
const names = z.array(words).default([]);

const schemas = {
  weapons: named.extend({
    group: z.enum(['One-Handed', 'Two-Handed', 'Ranged', 'Exotic']),
    twoHanded: z.boolean().default(false),
    damage: dice,
    type: z.enum(['Piercing', 'Slashing', 'Impact']),
    /** In feet. Melee weapons leave it out. */
    range: number.optional(),
    criticalOn: words,
    styles: several(styles).min(1),
    rarity: z.enum(rarities),
  }),
  firearms: named.extend({
    title: words,
    what: words,
    extends: words,
    kind: z.enum(['Power', 'Burst']),
    rarity: z.enum(rarities),
  }),
  'enchanted-weapons': named.extend({
    weapon: words,
    feat: some,
    style: z.enum(styles).optional(),
    spell: some,
    rarity: z.enum(rarities),
  }),
  armor: named.extend({
    baseAC: number,
    strengthRating: number,
    hardening: words.default('0'),
    rarity: z.enum(rarities),
  }),
  items: named.extend({
    kind: some,
    rarity: z.enum(rarities),
    license: z.boolean().default(false),
    /** Left out of the Armory and the search. Only the enemies that carry it show it. */
    secret: z.boolean().default(false),
    effect: words,
  }),
  ingredients: named.extend({
    rarity: z.enum(potionRarities),
    knowledge: z.enum(['Natural', 'Arcane', 'Industrial']),
    use: z.enum(['Solvation', 'Augmentation', 'Attenuation', 'Combination']),
    core: words,
    biomes: z.array(words).min(1),
    flavor: some,
  }),
  spells: named.extend({
    domain: z.enum(domains),
    /** 0 for a cantrip. */
    rank: number.int().min(0).max(5),
    uses: several(['Damage', 'Healing', 'Control', 'Protection', 'Boost', 'Utility']).min(1).max(2),
    elements: several(['Incantation', 'Sigil', 'Material', 'Channeling']).min(1),
    /** Whether the caster needs every element, or any one of them. */
    allElements: z.boolean().default(false),
    material: some,
    /** Cast as a reaction: a Smite to a melee hit, a Shield to being attacked. */
    reaction: z.enum(['Smite', 'Shield']).optional(),
    range: words.regex(/^(\d+ feet|Touch|Self|Any distance|Within .* of the caster)$/, 'must be a distance such as "30 feet", or Touch or Self').optional(),
    target: some,
    againstAC: z.boolean().default(false),
    save: words.regex(/^\w+ save\b/, 'must start with a skill and the word save, such as "Brace save, half"').optional(),
    rules: words,
    upcast: some,
    flavor: some,
  }),
  feats: named.extend({
    section: z.enum(feats),
    requires: words
      .regex(
        /^(level \d in \w+( or \w+)*|\w+ level \d( and (\w+ level \d|an? \w+))*)$/,
        'must be written like "Grace level 1", "Grace level 1 and Primal level 2" or "level 2 in Poise or Defense"',
      )
      .optional(),
    worksIn: some,
    uses: several(['Damage', 'Accuracy', 'Protection', 'Healing', 'Control', 'Movement', 'Teamwork', 'Utility']).min(1).max(2),
    when: some,
    suits: z.array(words).default([]),
    rules: words,
    flavor: some,
  }),
  enemies: named.extend({
    faction: words,
    /** Its place in the faction, from the lowest. */
    rank: number.default(1),
    /** Master Level. */
    level: number.int().min(1).max(20),
    role: words,
    /** For an enemy that faces a whole party alone: its HP is this many times as high. */
    boss: number.int().min(1).max(10).default(1),
    description: words,
    scores: z.object({
      strength: score,
      dexterity: score,
      constitution: score,
      abstraction: score,
      memory: score,
      willpower: score,
    }),
    /** Skill points, on top of the attribute. */
    skills: counted,
    /** Levels in Styles, affinities and Knowledge Bases. */
    training: counted,
    proficient: names,
    armor: some,
    main: some,
    off: some,
    spare: some,
    feats: names,
    spells: names,
    carries: z.array(z.object({ name: words, strength: some, count: number.int().min(1).default(1) })).default([]),
    /** What only this enemy can do. */
    powers: z
      .array(
        z.object({
          name: words,
          when: some,
          rules: words,
          /** Goes beyond the rules, and waits for a decision. */
          proposed: z.boolean().default(false),
        }),
      )
      .default([]),
    tactics: names,
  }),
};

type Kind = keyof typeof schemas;
type Item<K extends Kind> = z.infer<(typeof schemas)[K]>;

const folder = join(process.cwd(), 'content/inventory');

/** Leaves out whatever a form saved as empty. */
export function filled(value: unknown): unknown {
  if (Array.isArray(value)) return value.map(filled).filter((item) => item !== undefined);
  if (value && typeof value === 'object' && !(value instanceof Date)) {
    const kept = Object.entries(value).map(([key, item]) => [key, filled(item)] as const);
    const full = kept.filter(([, item]) => item !== undefined);
    return full.length ? Object.fromEntries(full) : undefined;
  }
  return value === null || value === '' ? undefined : value;
}

/** Everything in one inventory, by name. */
export function inventory<K extends Kind>(kind: K): Item<K>[] {
  const place = join(folder, kind);
  const files = existsSync(place) ? readdirSync(place).filter((file) => /\.ya?ml$/.test(file)) : [];
  const names = new Map<string, string>();
  const items = files.map((file) => {
    const where = `content/inventory/${kind}/${file}`;
    let data;
    try {
      data = filled(parse(readFileSync(join(place, file), 'utf8'))) ?? {};
    } catch (error) {
      throw new Error(`${where} cannot be read: ${(error as Error).message}`);
    }
    const read = schemas[kind].safeParse(data);
    if (!read.success) {
      const problems = read.error.issues.map(({ path, message }) => `  ${path.join('.') || 'the file'}: ${message}`);
      throw new Error(`${where} has a mistake.\n${problems.join('\n')}`);
    }
    const { name } = read.data;
    if (names.has(name)) throw new Error(`${where} and ${names.get(name)} are both called "${name}".`);
    names.set(name, where);
    return read.data as Item<K>;
  });
  return items.sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }));
}

const average = (text: string) => {
  const [count, sides] = text.split('d').map(Number);
  return (count * (sides + 1)) / 2;
};
const place = (names: readonly string[], name: string) => names.indexOf(name);
const list = (names: string[]) => names.join(', ').replace(/, ([^,]*)$/, ' and $1');
const flavored = (flavor: string) => (flavor ? `*(${flavor})*` : '');
const blocks = (...parts: string[]) => parts.filter(Boolean).join('\n\n');

function table(rows: Record<string, string | number | undefined>[]) {
  if (!rows.length) return '';
  const row = (cells: (string | number | undefined)[]) => `| ${cells.map((cell) => String(cell).replaceAll('|', '\\|')).join(' | ')} |`;
  const names = Object.keys(rows[0]);
  return [row(names), row(names.map(() => '---')), ...rows.map((cells) => row(Object.values(cells)))].join('\n');
}

const styleList = (names: readonly string[]) =>
  names.length === styles.length ? 'All five' : styles.filter((style) => names.includes(style)).join(', ');

function weaponTable(group: string) {
  const weapons = inventory('weapons')
    .filter((weapon) => weapon.group === group)
    .sort((a, b) => average(a.damage) - average(b.damage));
  return table(
    weapons.map(({ name, twoHanded, damage, type, range, criticalOn, styles, rarity }) => {
      if (group === 'Ranged' && !range) throw new Error(`The weapon "${name}" is ranged, so it needs a range.`);
      return {
        Weapon: twoHanded && group !== 'Two-Handed' ? `${name} (two-handed)` : name,
        ...(group === 'Ranged' && { Range: `${range} feet` }),
        Damage: damage,
        Type: type,
        'Critical on': criticalOn,
        Styles: styleList(styles),
        Rarity: rarity,
      };
    }),
  );
}

function baseWeapon(model: string, name: string) {
  const found = inventory('weapons').find((weapon) => weapon.name === name);
  if (!found) throw new Error(`"${model}" is made from "${name}", which is not in the weapons inventory.`);
  return found;
}

/** The number at the end of a model such as HW-22. */
function modelNumber(model: string) {
  const digits = model.match(/^[A-Z]{2}-(\d+)$/)?.[1];
  if (!digits) throw new Error(`"${model}" is not a model number. It needs two capital letters, a dash and a number.`);
  return Number(digits);
}

const byRarity = (a: { rarity: string }, b: { rarity: string }) => place(rarities, a.rarity) - place(rarities, b.rarity);

function firearmTable() {
  const ranks = [4, 6, 8, 10, 12];
  return table(
    inventory('firearms')
      .sort(byRarity)
      .map(({ name, title, what, extends: from, kind, rarity }) => {
        const bow = baseWeapon(name, from);
        if (!bow.range) throw new Error(`The firearm "${name}" extends "${from}", which is not a ranged weapon.`);
        const number = modelNumber(name);
        const [count, sides] = bow.damage.split('d').map(Number);
        const die = kind === 'Power' ? ranks[ranks.indexOf(sides) + 1] : sides;
        const coded = (number - (number % 2)) % 8 || 8;
        if ((number % 2 === 1) !== (kind === 'Power') || coded !== die) {
          throw new Error(
            `The model number "${name}" does not fit. A ${kind.toLowerCase()} weapon made from a ${from} rolls a d${die}, so its number is a multiple of 8, plus ${(die % 8) + (kind === 'Power' ? 1 : 0)}.`,
          );
        }
        return {
          Model: name,
          Title: `${title}, ${what}`,
          Extends: from,
          Kind: kind,
          Damage: `${count}d${die}`,
          Range: `${bow.range} feet`,
          Styles: styleList(bow.styles),
          Rarity: rarity,
        };
      }),
  );
}

const anchor = (title: string) => title.toLowerCase().replace(/[^\p{L}\p{N}\s_-]/gu, '').replaceAll(' ', '-');

function featChapter(section: string) {
  if (section === 'General') return 'general-feats';
  if (place(domains, section) >= 0) return 'mage-feats';
  return place(knowledge, section) >= 0 ? 'knowledge-feats' : 'fighter-feats';
}

function enchantedTable(which: string) {
  const all = inventory('enchanted-weapons');
  const wrong = all.find(({ feat, spell }) => !feat === !spell);
  if (wrong) throw new Error(`The enchanted weapon "${wrong.name}" needs either a Feat or a spell, and only one of them.`);
  const drilled = which === 'Drilled';
  const [allFeats, allSpells] = [inventory('feats'), inventory('spells')];
  return table(
    all
      .filter(({ feat }) => !!feat === drilled)
      .sort(byRarity)
      .map(({ name, weapon, feat, style, spell, rarity }) => {
        const number = modelNumber(name);
        const Nomenclature = `${baseWeapon(name, weapon).name}, ${which}, Model ${number}`;
        if (drilled) {
          const found = allFeats.find((other) => other.name === feat);
          if (!found) throw new Error(`"${name}" has the Feat "${feat}", which is not in the Feats inventory.`);
          const coded = styles[(number + 4) % 5];
          if (style !== coded) throw new Error(`The model number "${name}" stands for ${coded}, but its Style is ${style ?? 'missing'}.`);
          const href = `/mechanics/${featChapter(found.section)}/#${anchor(feat)}`;
          return { Model: name, Nomenclature, Feat: `[${feat}](${href})`, Style: style, Rarity: rarity };
        }
        const found = allSpells.find((other) => other.name === spell);
        if (!found) throw new Error(`"${name}" holds the spell "${spell}", which is not in the spells inventory.`);
        const { rank } = found;
        if (rank < 1 || rank > 3) throw new Error(`"${name}" holds "${spell}", but a capacitor only holds spells of rank 1 to 3.`);
        if (number % 4 !== rank) throw new Error(`The model number "${name}" stands for rank ${number % 4}, but "${spell}" is rank ${rank}.`);
        const Spell = `[${spell}](/mechanics/spells/#${anchor(spell)}), rank ${rank}`;
        return { Model: name, Nomenclature, Spell, Charges: 4 - rank, Rarity: rarity };
      }),
  );
}

const armorTable = () =>
  table([
    { Armor: 'None', 'Base AC': 8, 'Strength rating': 'None', Hardening: 0, Rarity: 'None' },
    ...inventory('armor')
      .sort((a, b) => a.baseAC - b.baseAC)
      .map(({ name, baseAC, strengthRating, hardening, rarity }) => ({
        Armor: name,
        'Base AC': baseAC,
        'Strength rating': strengthRating,
        Hardening: hardening,
        Rarity: rarity,
      })),
  ]);

const details = (parts: string[]) => `*${parts.filter(Boolean).join('. ')}.*`;
const both = (names: string[]) => names.join(' and ');

function ingredientCards(rarity: string, heading: string) {
  return inventory('ingredients')
    .filter((item) => item.rarity === rarity)
    .map(({ name, knowledge, use, core, biomes, flavor }) =>
      blocks(`${heading} ${name}`, details([knowledge, use, `Core: ${core}`, list(biomes)]), flavored(flavor)),
    );
}

function spellCards(domain: string, heading: string) {
  return inventory('spells')
    .filter((spell) => spell.domain === domain)
    .sort((a, b) => a.rank - b.rank)
    .map((spell) => {
      const { name, rank, uses, elements, allElements, material, reaction = '', range = '', target, againstAC, save = '', rules, upcast, flavor } = spell;
      const hasMaterial = elements.includes('Material');
      if (hasMaterial !== !!material) throw new Error(`The spell "${name}" needs both the Material element and the name of its material, or neither.`);
      const others = elements.filter((element) => element !== 'Material');
      const casting = allElements
        ? list([...others, ...(hasMaterial ? ['Material'] : [])])
        : [others.join(' or '), hasMaterial && 'Material'].filter(Boolean).join(', or ');
      const line = details([
        rank ? `Rank ${rank}` : 'Cantrip',
        both(uses),
        hasMaterial ? `${casting}: ${material}` : casting,
        reaction,
        againstAC ? 'Against AC' : '',
        range,
        target,
        save,
      ]);
      return blocks(`${heading} ${name}`, line, rules, upcast && `**Upcast:** ${upcast}`, flavored(flavor));
    });
}

function featCards(section: string, heading: string) {
  const level = ({ requires = '' }: Item<'feats'>) => Math.max(0, ...[...requires.matchAll(/level (\d)/g)].map(([, found]) => Number(found)));
  return inventory('feats')
    .filter((feat) => feat.section === section)
    .sort((a, b) => level(a) - level(b))
    .map(({ name, requires, worksIn, uses, when, suits, rules, flavor }) => {
      const line = details([
        requires ? `Requires ${requires}` : '',
        worksIn && `Works in ${worksIn}`,
        both(uses),
        when,
        suits.length ? `For ${both(suits)}` : '',
      ]);
      return blocks(`${heading} ${name}`, line, rules, flavored(flavor));
    });
}

/** Replaces each {{ line }} of a chapter with the part of an inventory it names. */
function fillIn(text: string, depth: number) {
  const heading = '#'.repeat(depth);
  return text.replace(/^\{\{ *([\w-]+)(?:: *(.*?))? *\}\}$/gm, (line, kind: string, part = '') => {
    const one = <T extends string>(names: readonly T[]) => {
      if (place(names, part) < 0) throw new Error(`"${line}" needs one of these after the colon: ${names.join(', ')}.`);
      return part as T;
    };
    if (kind === 'weapons') return weaponTable(one(schemas.weapons.shape.group.options));
    if (kind === 'firearms') return firearmTable();
    if (kind === 'enchanted-weapons') return enchantedTable(one(['Drilled', 'Capacitor']));
    if (kind === 'armor') return armorTable();
    if (kind === 'ingredients') return ingredientCards(one(potionRarities), heading).join('\n\n');
    if (kind === 'spells') return spellCards(one(domains), heading).join('\n\n');
    if (kind === 'feats') return featCards(one(feats), heading).join('\n\n');
    throw new Error(`"${line}" names an inventory that does not exist.`);
  });
}

/** Reads the rules chapters, with the inventories filled in. */
export function chapters(): Loader {
  const base = resolve('content/mechanics');
  return {
    name: 'chapters',
    async load({ store, parseData, renderMarkdown, generateDigest, watcher, logger }) {
      const read = async () => {
        const files = readdirSync(base).filter((file) => file.endsWith('.md'));
        const entries = [];
        for (const file of files) {
          const id = file.slice(0, -3);
          const filePath = `content/mechanics/${file}`;
          const [, head, text] = readFileSync(join(base, file), 'utf8').match(/^---\r?\n(.*?)\r?\n---\r?\n(.*)$/s) ?? [];
          if (!head) throw new Error(`${filePath} needs its settings between two lines of three dashes.`);
          const settings = parse(head);
          const body = fillIn(text, settings.featHeading ?? settings.spellHeading ?? settings.ingredientHeading ?? 3);
          const data = await parseData({ id, data: settings, filePath });
          entries.push({ id, data, body, filePath, digest: generateDigest(head + body), rendered: await renderMarkdown(body) });
        }
        store.clear();
        for (const entry of entries) store.set(entry);
      };
      await read();
      // While previewing, a change to an inventory changes the chapters that show it.
      watcher?.add(folder);
      const update = async (path: string) => {
        if (!path.startsWith(folder) && !path.startsWith(base)) return;
        await read().catch((error: Error) => logger.error(error.message));
      };
      for (const event of ['add', 'change', 'unlink'] as const) watcher?.on(event, update);
    },
  };
}
