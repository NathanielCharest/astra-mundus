// Breaks the rules chapters into sections, for the menu, the search and the Feat finder.
import type { CollectionEntry } from 'astro:content';
import { sorted } from './entries';

export interface RuleSection {
  title: string;
  /** 1 for the chapter itself, then 2 or 3 for its headings. */
  depth: number;
  href: string;
  html: string;
}

export interface Feat {
  title: string;
  kind: string;
  /** The requirement as written in the chapter, or an empty string. */
  requirement: string;
  /** Styles, domains and Knowledge Bases the Feat belongs to. */
  tags: string[];
  /** The level it asks for, or 0 if it names none. */
  level: number;
  href: string;
  html: string;
  /** What higher levels add, for Feats that grow. */
  more: string;
}

export const styles = ['Grace', 'Poise', 'Aggression', 'Defense', 'Studious'];
export const domains = ['Force', 'Primal', 'Divination', 'Transformation', 'Thermal'];
export const knowledge = [
  'Kinesthetic',
  'Natural',
  'Cultural',
  'Arcane',
  'Anatomical',
  'Industrial',
  'Psychological',
];

export interface Spell {
  title: string;
  domain: string;
  /** 0 for a cantrip. */
  rank: number;
  mana: number;
  /** The DC to cast it when it is neither Readied nor Memorized, or 0 for a cantrip. */
  spontaneous: number;
  /** What it is for, such as Damage or Healing. */
  uses: string[];
  /** The Casting Elements it can use, and how the chapter words them. */
  elements: string[];
  casting: string;
  actions: number;
  range: string;
  target: string;
  /** Whether it is rolled against AC, and the saving throw it allows. */
  attack: boolean;
  save: string;
  damage: string;
  healing: string;
  href: string;
  html: string;
  upcast: string;
  /** How the spell's own dice grow with Master Level. */
  growth: string;
  flavor: string;
}

export const uses = ['Damage', 'Healing', 'Control', 'Protection', 'Boost', 'Utility'];
export const elements = ['Incantation', 'Sigil', 'Material', 'Channeling'];
const manaCosts = [0, 1, 3, 6, 10, 15];
// The Master Levels at which spells gain dice. Channeled spells roll every turn, so they gain fewer.
const growthLevels = [5, 9, 13, 17];
const channeledLevels = [9, 17];

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };

/** The words of a piece of HTML, without tags. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, name) => entities[name])
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:)])/g, '$1')
    .trim();

export function sectionsOf(chapter: CollectionEntry<'mechanics'>): RuleSection[] {
  const page = `/mechanics/${chapter.id}/`;
  const [intro, ...rest] = (chapter.rendered?.html ?? '').split(/(?=<h[23] id=)/);
  return [
    { title: chapter.data.title, depth: 1, href: page, html: intro },
    ...rest.map((part) => {
      const [heading, depth, id, title] = part.match(/^<h([23]) id="([^"]+)"[^>]*>(.*?)<\/h\1>/s)!;
      return {
        title: plain(title),
        depth: Number(depth),
        href: `${page}#${id}`,
        html: part.slice(heading.length).trim(),
      };
    }),
  ];
}

/** The chapters under their menu headings, in reading order. */
export async function chapterGroups() {
  const groups = new Map<string, CollectionEntry<'mechanics'>[]>();
  for (const chapter of await sorted('mechanics')) {
    const { group } = chapter.data;
    groups.set(group, [...(groups.get(group) ?? []), chapter]);
  }
  return [...groups].map(([name, chapters]) => ({ name, chapters }));
}

export async function allFeats(): Promise<Feat[]> {
  const feats: Feat[] = [];
  for (const chapter of await sorted('mechanics')) {
    const depth = chapter.data.featHeading;
    if (!depth) continue;
    const kind = chapter.data.title.replace(/ Feats$/, '');
    let current: Feat | undefined;
    for (const section of sectionsOf(chapter)) {
      if (section.depth > depth && current) {
        // A deeper heading belongs to the Feat above it.
        current.more += `<h3>${section.title}</h3>${section.html}`;
      } else if (section.depth === depth) {
        // The line in italics under the name says what the Feat requires.
        const line = section.html.match(/^<p><em>(.*?)<\/em><\/p>/s);
        const requirement = line ? plain(line[1]) : '';
        const tags = /any style/i.test(requirement)
          ? styles
          : [...styles, ...domains, ...knowledge].filter((tag) =>
              new RegExp(`\\b${tag}\\b`).test(requirement),
            );
        current = {
          title: section.title,
          kind,
          requirement,
          tags,
          level: Number(requirement.match(/level (\d)/)?.[1] ?? 0),
          href: section.href,
          html: line ? section.html.slice(line[0].length) : section.html,
          more: '',
        };
        feats.push(current);
      } else {
        current = undefined;
      }
    }
  }
  return feats;
}

/** Reads a spell from its section. The README explains how a spell is written. */
function readSpell(section: RuleSection, domain: string): Spell {
  const problem = (what: string) => new Error(`The spell "${section.title}" ${what}.`);
  const line = section.html.match(/^<p><em>(.*?)<\/em><\/p>/s);
  if (!line) throw problem('needs its line of details in italics under the name');
  const spell: Spell = {
    title: section.title,
    domain,
    rank: -1,
    mana: 0,
    spontaneous: 0,
    uses: [],
    elements: [],
    casting: '',
    actions: 1,
    range: '',
    target: '',
    attack: false,
    save: '',
    damage: '',
    healing: '',
    href: section.href,
    html: '',
    upcast: '',
    growth: '',
    flavor: '',
  };
  for (const part of plain(line[1]).replace(/\.$/, '').split('. ')) {
    const named = (names: string[]) => names.filter((name) => new RegExp(`\\b${name}\\b`, 'i').test(part));
    if (part === 'Cantrip') spell.rank = 0;
    else if (/^Rank \d$/.test(part)) spell.rank = Number(part.slice(5));
    else if (part === 'Against AC') spell.attack = true;
    else if (/^\w+ save\b/.test(part)) spell.save = part;
    else if (/^(\d+ feet|Touch|Self|Within .* of the caster)$/.test(part)) spell.range = part;
    else if (named(elements).length) {
      spell.elements = named(elements);
      spell.casting = part;
      // "And" asks for every element, which takes both actions.
      spell.actions = /\band\b/.test(part.replace(/:.*/, '')) ? 2 : 1;
    } else if (new RegExp(`^(${uses.join('|')})( and \\w+)?$`).test(part)) spell.uses = named(uses);
    else spell.target = part;
  }
  if (spell.rank < 0) throw problem('needs a rank, or Cantrip');
  if (!spell.uses.length) throw problem('needs to say what it is for, such as Damage');
  if (!spell.casting) throw problem('needs a Casting Element');
  spell.mana = manaCosts[spell.rank];
  spell.spontaneous = spell.rank ? 13 + 2 * spell.rank : 0;
  if (!spell.range) spell.range = /the caster$/.test(spell.target) ? 'From the caster' : '60 feet';

  spell.html = section.html
    .slice(line[0].length)
    .replace(/<p><strong>Upcast:<\/strong>(.*?)<\/p>/s, (_, text) => ((spell.upcast = text.trim()), ''))
    .replace(/<p><em>\((.*?)\)<\/em><\/p>\s*$/s, (_, text) => ((spell.flavor = text), ''))
    .trim();
  const words = plain(spell.html);
  if (spell.uses.includes('Damage')) {
    const types = 'Piercing|Slashing|Impact|lightning|cold|necrotic|psychic|heat';
    const dice = [...words.matchAll(new RegExp(`\\d+d\\d+ (?:${types})\\b`, 'g'))].map(([found]) => found);
    const later = words.match(/another (\d+d\d+) at/);
    spell.damage = dice.join(words.includes(`${dice[0]} or `) ? ' or ' : ' and ') + (later ? `, then ${later[1]}` : '');
    if (!dice.length) throw problem('is for Damage, but names no damage dice');
  }
  const die = spell.rank === 0 && words.match(/\b1(d\d+)\b.*\bdamage\b/)?.[1];
  if (die) spell.growth = growthLevels.map((level, index) => `${index + 2}${die} at ${level}`).join(', ');
  if (spell.uses.includes('Healing')) spell.healing = words.match(/(\d+d\d+) HP/)?.[0] ?? '';
  if (spell.rank > 0 && /\d+d\d+/.test(words)) spell.growth = rankedGrowth(spell);
  return spell;
}

/** A ranked spell gains the dice of one upcast at each of its levels. */
function rankedGrowth(spell: Spell) {
  const dice = (text: string) =>
    [...text.matchAll(/(\d+)(d\d+)( (?!for\b|to\b|each\b|damage\b|at\b)\w+)?/g)].map(([, count, die, type = '']) => ({
      count: Number(count),
      die,
      type,
    }));
  const added = dice(plain(spell.upcast));
  if (!added.length) throw new Error(`The spell "${spell.title}" rolls dice, but its Upcast adds none.`);
  const [first, later] = (spell.damage || spell.healing).split(', then ');
  const own = dice(first);
  // Show the new totals, or what is added when the dice do not match.
  const total = own.length === added.length && own.every(({ die }, index) => die === added[index].die);
  const levels = spell.elements.includes('Channeling') ? channeledLevels : growthLevels;
  const steps = levels.map((level, step) => {
    const now = added.map(({ count, die }, index) => {
      const more = count * (step + 1);
      return total ? `${own[index].count + more}${die}${added.length > 1 ? own[index].type : ''}` : `+${more}${die}`;
    });
    return `${now.join(' and ')} at ${level}`;
  });
  return (later ? 'the first damage is ' : '') + steps.join(added.length > 1 ? '; ' : ', ') + (first ? '' : ', to the damage');
}

/** A chapter's sections, with each spell read into a card. */
export function spellSections(chapter: CollectionEntry<'mechanics'>) {
  let domain = '';
  return sectionsOf(chapter).map((section) => {
    if (section.depth === 2) domain = section.title;
    const isSpell = section.depth === chapter.data.spellHeading && domains.includes(domain);
    return { section, spell: isSpell ? readSpell(section, domain) : undefined };
  });
}

export async function allSpells(): Promise<Spell[]> {
  return (await sorted('mechanics'))
    .filter((chapter) => chapter.data.spellHeading)
    .flatMap((chapter) => spellSections(chapter).flatMap(({ spell }) => spell ?? []));
}
