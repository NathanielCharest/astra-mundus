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
  /** The heading it goes under in the Feat finder. */
  group: string;
  /** What it requires, or an empty string. */
  requires: string;
  /** The Styles it works in, where that is not the same as what it requires. */
  worksIn: string;
  /** The domain whose level it grows with, for Domain Feats. */
  growsWith: string;
  /** Styles, domains and Knowledge Bases the Feat belongs to. */
  tags: string[];
  /** The same in short, with levels, such as "Poise 2". */
  label: string;
  /** The highest level it asks for, or 0 if it names none. */
  level: number;
  /** What it is for, such as Damage or Control. */
  uses: string[];
  /** When it can be used, such as "Once per turn". */
  when: string;
  /** The example builds it suits. */
  suits: string[];
  save: string;
  /** The heading level of its name in the chapter. */
  depth: number;
  href: string;
  html: string;
  flavor: string;
  /** What higher levels add, for Feats that grow. */
  more: string;
}

export const featUses = ['Damage', 'Accuracy', 'Protection', 'Healing', 'Control', 'Movement', 'Teamwork', 'Utility'];
export const builds = ['Rogues', 'Tacticians', 'Tanks', 'Berserkers', 'Snipers', 'Tinkerers', 'Healers', 'Black Mages', 'Concoctors', 'Bards', 'Paladins', 'Kinetic Soldiers'];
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
  /** Smite if it is cast as a reaction to a melee hit, or Shield if to being attacked. */
  reaction: string;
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
export const growthLevels = [5, 9, 13, 17];
export const channeledLevels = [9, 17];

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

/** Reads a Feat from its section. The README explains how a Feat is written. */
function readFeat(section: RuleSection, under: string): Feat {
  const problem = (what: string) => new Error(`The Feat "${section.title}" ${what}.`);
  const line = section.html.match(/^<p><em>(.*?)<\/em><\/p>/s);
  if (!line) throw problem('needs its line of details in italics under the name');
  const feat: Feat = {
    title: section.title,
    group: '',
    requires: '',
    worksIn: '',
    growsWith: '',
    tags: [],
    label: '',
    level: 0,
    uses: [],
    when: '',
    suits: [],
    save: '',
    depth: section.depth,
    href: section.href,
    html: '',
    flavor: '',
    more: '',
  };
  for (const part of plain(line[1]).replace(/\.$/, '').split('. ')) {
    const words = part.split(' and ');
    if (part.startsWith('Requires ')) feat.requires = part.slice(9);
    else if (part.startsWith('Works in ')) feat.worksIn = part.slice(9);
    else if (part.startsWith('Grows with ')) feat.growsWith = part.slice(11);
    else if (part.startsWith('For ')) {
      feat.suits = part.slice(4).split(' and ');
      const unknown = feat.suits.find((name) => !builds.includes(name));
      if (unknown) throw problem(`is for "${unknown}", which is not one of the builds: ${builds.join(', ')}`);
    } else if (words.every((word) => featUses.includes(word))) feat.uses = words;
    else if (feat.when) throw problem(`has a detail that is not understood: "${feat.when}" or "${part}"`);
    else feat.when = part;
  }
  if (!feat.uses.length) throw problem(`needs to say what it is good for: ${featUses.join(', ')}`);

  const needs = `${feat.requires} ${feat.worksIn} ${feat.growsWith}`;
  feat.tags = /any style/i.test(needs)
    ? styles
    : [...styles, ...domains, ...knowledge].filter((tag) => new RegExp(`\\b${tag}\\b`).test(needs));
  feat.level = Math.max(0, ...[...feat.requires.matchAll(/level (\d)/g)].map(([, level]) => Number(level)));
  feat.label =
    [...feat.requires.matchAll(/(\w+) level (\d)/g)].map(([, name, level]) => `${name} ${level}`).join(' + ') ||
    feat.requires.replace(/^level (\d) in (.*)$/, '$2 $1') ||
    feat.worksIn.replace(/^any/, 'Any') ||
    feat.growsWith ||
    'General';
  // "Works in" is only worth a line of its own when it is more than the one Style or domain.
  if (feat.tags.length === 1 && feat.requires) feat.worksIn = '';
  feat.group = under || (knowledge.includes(feat.tags[0]) ? 'Knowledge Bases' : (feat.tags[0] ?? 'General'));

  feat.html = section.html
    .slice(line[0].length)
    .replace(/<p><strong>Save DC = (.*?)<\/strong><\/p>/s, (all, text) => {
      // A Feat that grows has several parts, so its DC stays beside the part it is for.
      if (feat.growsWith) return all;
      feat.save = text;
      return '';
    })
    .replace(/<p><em>\((.*?)\)<\/em><\/p>\s*$/s, (_, text) => ((feat.flavor = text), ''))
    .trim();
  return feat;
}

/** A chapter's sections, with each Feat read into a card. */
export function featSections(chapter: CollectionEntry<'mechanics'>) {
  const depth = chapter.data.featHeading;
  let under = '';
  let current: Feat | undefined;
  return sectionsOf(chapter).map((section) => {
    let feat: Feat | undefined;
    if (depth && section.depth > depth && current) {
      // A deeper heading belongs to the Feat above it.
      current.more += `<h4>${section.title}</h4>${section.html}`;
    } else {
      if (section.depth === depth) feat = readFeat(section, knowledge.includes(under) ? '' : under);
      else if (section.depth === 2) under = section.title;
      current = feat;
    }
    return { section, feat };
  });
}

export async function allFeats(): Promise<Feat[]> {
  return (await sorted('mechanics'))
    .filter((chapter) => chapter.data.featHeading)
    .flatMap((chapter) => featSections(chapter).flatMap(({ feat }) => feat ?? []));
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
    reaction: '',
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
    else if (part === 'Smite' || part === 'Shield') spell.reaction = part;
    else if (part === 'Against AC') spell.attack = true;
    else if (/^\w+ save\b/.test(part)) spell.save = part;
    else if (/^(\d+ feet|Touch|Self|Any distance|Within .* of the caster)$/.test(part)) spell.range = part;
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
  if (spell.reaction === 'Smite') {
    spell.range = 'Melee';
    spell.target ||= 'The creature just hit';
  }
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
  if (die) spell.growth = growthLevels.map((level, index) => `${index + 2}${die}${spell.damage.includes(' and ') ? ' of each' : ''} at ${level}`).join(', ');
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
