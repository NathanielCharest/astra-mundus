// Reads the weapons, armor and items out of the rules, for the Armory.
// The tables in the Weapons, Armor and Elite Weaponry chapters are filled in from the inventories.
import { sorted } from './entries';
import { inventory } from './inventory';
import { allFeats, allSpells, plain, sectionsOf, styles } from './rules';

export interface Gear {
  id: string;
  title: string;
  /** The heading it goes under in the Armory. */
  group: string;
  /** One of `gearRarities`; spell materials have none. */
  rarity?: string;
  /** The line under the name. */
  line: string;
  /** Names and values, for the details on the card. Values are HTML. */
  facts: [string, string][];
  styles: string[];
  type: string;
  licensed: boolean;
  /** Only for the Bestiary. */
  secret?: boolean;
  /** What the Feat or spells on the card do, so that a search can find it by that. */
  effect?: string;
  /** Where the rules for it are. Items have no chapter. */
  href?: string;
  /** For armor: what it takes to work out somebody's AC in it. */
  armor?: { base: number; rating: number };
  /** For weapons: what a character sheet needs to know. */
  weapon?: { damage: string; critical: string; range: string; twoHanded: boolean; ranged: boolean; burst: boolean };
}

export const gearGroups = [
  'One-Handed',
  'Two-Handed',
  'Ranged',
  'Exotic',
  'Firearms',
  'Enchanted Weapons',
  'Armor',
  'Items',
  'Spell Materials',
];

export const gearRarities = ['Ubiquitous', 'Common', 'Uncommon', 'Rare', 'Very Rare', 'Exquisite', 'Legendary'];

export type Row = Record<string, string>;

/** The rows of every table in a section, by the names of their columns. */
export function rowsOf(html: string): Row[] {
  const cells = (row: string, tag: string) =>
    [...row.matchAll(new RegExp(`<${tag}[^>]*>(.*?)</${tag}>`, 'gs'))].map(([, cell]) => cell.trim());
  return [...html.matchAll(/<table>(.*?)<\/table>/gs)].flatMap(([, table]) => {
    const names = cells(table, 'th').map(plain);
    return [...table.matchAll(/<tr>(.*?)<\/tr>/gs)]
      .map(([, row]) => cells(row, 'td'))
      .filter((row) => row.length)
      .map((row) => Object.fromEntries(names.map((name, index) => [name, row[index] ?? ''])));
  });
}

export const slug = (text: string) =>
  text
    .toLowerCase()
    .replace(/['\u2019]/g, '')
    .replace(/[^a-z0-9]+/g, '-');

function withAverage(dice: string) {
  const [, count, sides] = dice.match(/^(\d+)d(\d+)$/) ?? [];
  if (!count) throw new Error(`The Armory cannot read "${dice}" as damage dice.`);
  return `${dice}, or ${(Number(count) * (Number(sides) + 1)) / 2} on average`;
}

const readStyles = (text: string) => (/all five/i.test(text) ? styles : styles.filter((style) => text.includes(style)));

/** Everything anybody may see. */
export const allGear = async () => (await allGearAndSecrets()).filter(({ secret }) => !secret);

export async function allGearAndSecrets(): Promise<Gear[]> {
  const chapters = await sorted('mechanics');
  const sections = (id: string) => sectionsOf(chapters.find((chapter) => chapter.id === id)!);
  const gear: Gear[] = [];
  const base = new Map<string, Row>();
  const handling = new Map<string, NonNullable<Gear['weapon']>>();
  const spells = await allSpells();
  const effects = [...(await allFeats()), ...spells];
  const effectOf = (link: string) => {
    const found = effects.find(({ title }) => `${plain(link)},`.startsWith(`${title},`));
    if (!found) throw new Error(`The Armory cannot find a Feat or a spell called "${plain(link)}".`);
    return `${found.uses.join(' ')} ${plain(found.html)}`;
  };

  for (const { title: group, href, html } of sections('weapons')) {
    for (const row of rowsOf(html)) {
      if (!row.Weapon || !row.Styles) continue;
      const title = row.Weapon.replace(/ \(.*\)/, '');
      const twoHanded = group === 'Two-Handed' || /two-handed/.test(row.Weapon);
      base.set(title, row);
      const weapon = {
        damage: row.Damage,
        critical: row['Critical on'],
        range: row.Range ?? '5 feet',
        twoHanded,
        ranged: !!row.Range,
        burst: false,
      };
      handling.set(title, weapon);
      gear.push({
        id: slug(title),
        title,
        group,
        rarity: row.Rarity,
        line: [group === 'Two-Handed' ? '' : group, twoHanded ? 'Two-handed' : '', row.Type].filter(Boolean).join(' · '),
        facts: [
          ['Damage', withAverage(row.Damage)],
          ['Critical on', row['Critical on']],
          ['Range', row.Range ?? '5 feet'],
          ['Styles', row.Styles],
        ],
        styles: readStyles(row.Styles),
        type: row.Type,
        weapon,
        licensed: false,
        href,
      });
    }
  }

  for (const { href, html } of sections('elite-weaponry')) {
    for (const row of rowsOf(html)) {
      if (row.Model && row.Title) {
        const [name, what] = row.Title.split(', ');
        const bow = [...base].find(([title]) => title === row.Extends)?.[1];
        if (!bow) throw new Error(`The firearm "${row.Model}" extends "${row.Extends}", which is not in the Weapons chapter.`);
        gear.push({
          id: slug(row.Model),
          title: row.Model,
          group: 'Firearms',
          rarity: row.Rarity,
          line: `${name} · ${what[0].toUpperCase()}${what.slice(1)}`,
          facts: [
            ['Damage', withAverage(row.Damage)],
            [row.Kind, row.Kind === 'Burst' ? '1 more attack in a full attack combo' : `Bigger dice than a ${row.Extends.toLowerCase()}`],
            ['Type', bow.Type],
            ['Critical on', bow['Critical on']],
            ['Range', row.Range],
            ['Hands', /two-handed/.test(bow.Weapon) ? 'Two' : 'One'],
            ['Styles', row.Styles],
            ['License', 'Required'],
          ],
          styles: readStyles(row.Styles),
          type: bow.Type,
          weapon: { ...handling.get(row.Extends)!, damage: row.Damage, range: row.Range, burst: row.Kind === 'Burst' },
          licensed: true,
          href,
        });
      } else if (row.Model && row.Nomenclature) {
        const made = row.Nomenclature.split(', ')[0];
        const from = base.get(made);
        if (!from) throw new Error(`"${row.Model}" is made from "${made}", which is not in the Weapons chapter.`);
        gear.push({
          id: slug(row.Model),
          title: row.Model,
          group: 'Enchanted Weapons',
          rarity: row.Rarity,
          line: row.Nomenclature,
          facts: [
            row.Feat ? ['Feat', `${row.Feat}, in ${row.Style}`] : ['Spell', row.Spell],
            ['Charges', row.Charges ?? ''],
            ['Damage', withAverage(from.Damage)],
            ['Type', from.Type],
            ['Critical on', from['Critical on']],
            ['Styles', from.Styles],
            ['License', 'Required'],
          ],
          effect: effectOf(row.Feat || row.Spell),
          styles: readStyles(from.Styles),
          type: from.Type,
          weapon: handling.get(made)!,
          licensed: true,
          href,
        });
      }
    }
  }

  for (const { href, html } of sections('armor')) {
    for (const row of rowsOf(html)) {
      const plainArmor = { group: 'Armor', styles: [], type: '', licensed: false, href };
      if (row.Armor && row.Armor !== 'None') {
        const title = `${row.Armor} armor`;
        gear.push({
          ...plainArmor,
          id: slug(title),
          title,
          rarity: row.Rarity,
          line: 'Armor',
          facts: [
            ['Base AC', row['Base AC']],
            ['Strength', `${row['Strength rating']} to wear it well`],
            ['Hardening', row.Hardening],
          ],
          armor: { base: Number(row['Base AC']), rating: Number(row['Strength rating']) },
        });
      } else if (row.Shield) {
        gear.push({
          ...plainArmor,
          id: 'shield',
          title: 'Shield',
          rarity: row.Rarity,
          line: 'Off hand',
          facts: [
            ['AC', `${row.AC}, with any armor or none`],
            ['Leaves out', 'Off-hand attacks and two-handed weapons'],
          ],
        });
      }
    }
  }

  for (const { name, kind, rarity, license, secret, effect } of inventory('items')) {
    const escaped = effect.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
    gear.push({
      id: slug(name),
      title: name,
      group: 'Items',
      rarity,
      line: kind,
      facts: [
        ['Effect', escaped],
        ['License', license ? 'Required' : ''],
      ],
      styles: [],
      type: '',
      licensed: license,
      secret,
    });
  }

  const materials = new Map<string, string[]>();
  const does = new Map<string, string>();
  for (const spell of spells) {
    const material = spell.casting.match(/Material: (.*)$/)?.[1];
    if (!material) continue;
    const use = `<a href="${spell.href}">${spell.title}</a> (${spell.domain}, ${spell.rank ? `rank ${spell.rank}` : 'cantrip'})`;
    does.set(material, `${does.get(material) ?? ''} ${effectOf(spell.title)}`);
    materials.set(material, [...(materials.get(material) ?? []), use]);
  }
  for (const [material, uses] of materials) {
    gear.push({
      id: slug(material),
      title: material[0].toUpperCase() + material.slice(1),
      group: 'Spell Materials',
      line: 'Used up in the casting',
      facts: [['Casts', uses.join(', ')]],
      effect: does.get(material),
      styles: [],
      type: '',
      licensed: false,
      href: '/mechanics/magic/#casting-elements',
    });
  }

  const wrong = gear.find(({ group }) => !gearGroups.includes(group));
  if (wrong) throw new Error(`"${wrong.title}" is under "${wrong.group}", which the Armory does not show.`);
  for (const { title, group, rarity, licensed } of gear) {
    if (group === 'Spell Materials') continue;
    const rank = gearRarities.indexOf(rarity ?? '');
    if (rank < 0) throw new Error(`"${title}" needs a rarity: ${gearRarities.join(', ')}.`);
    if (group === 'Items') continue;
    // Military issue is Rare or above, and everything else is Uncommon or below.
    if (licensed !== rank >= gearRarities.indexOf('Rare')) {
      throw new Error(`"${title}" is ${rarity}, but military issue is always Rare or above, and nothing else is.`);
    }
  }
  return gear;
}
