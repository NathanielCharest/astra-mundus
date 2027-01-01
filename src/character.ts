// The rules of a character sheet: what a character may choose, and what it adds up to.
// It runs in the reader's browser, so everything it needs from the chapters comes in as a Book.

export interface Book {
  styles: string[];
  domains: string[];
  knowledge: string[];
  feats: BookFeat[];
  spells: BookSpell[];
  weapons: BookWeapon[];
  armor: { title: string; base: number; rating: number }[];
}
export interface BookSpell {
  title: string;
  domain: string;
  rank: number;
  mana: number;
  elements: string[];
  casting: string;
  reaction: string;
  range: string;
  target: string;
  save: string;
  attack: boolean;
  href: string;
  upcast: string;
  /** The dice it rolls at its own rank, what each higher rank adds, and the Master Levels that add as much for free. */
  dice: string;
  add: string;
  growsAt: number[];
}
export interface BookFeat {
  title: string;
  group: string;
  label: string;
  when: string;
  save: string;
  /** Each of these has to be met, by any one of the names in it. */
  needs: { any: string[]; level: number }[];
  href: string;
  html: string;
  /** What its higher levels add, each under a heading such as Force Level 2. */
  more: string;
}
export interface BookWeapon {
  title: string;
  group: string;
  styles: string[];
  damage: string;
  type: string;
  critical: string;
  range: string;
  twoHanded: boolean;
  ranged: boolean;
  /** Firearms of the Burst kind have 1 more attack in a combo. */
  burst: boolean;
}

export const attributes = ['Strength', 'Dexterity', 'Constitution', 'Abstraction', 'Memory', 'Willpower'] as const;
export type Attribute = (typeof attributes)[number];
export const skillsOf: Record<Attribute, string[]> = {
  Strength: ['Exertion', 'Brace', 'Stability'],
  Dexterity: ['Nimbleness', 'Reaction', 'Precision'],
  Constitution: ['Insouciance', 'Conditioning'],
  Abstraction: ['Deconstruction', 'Imagination'],
  Memory: ['Working Recall', 'Long Recall'],
  Willpower: ['Focus', 'Abstain', 'Perception'],
};
export const skills = attributes.flatMap((attribute) => skillsOf[attribute]);
export const backgrounds = ['Poor', 'Middle Class', 'Upper Class'];
export const castingRolls = 'Casting rolls';
export const maxLevel = 20;

export interface Growth {
  attribute: string;
  skills: string[];
  expertise: string;
}
export interface Character {
  id: string;
  name: string;
  concept: string;
  level: number;
  /** The six totals, and which of them each attribute has. */
  rolls: number[];
  place: number[];
  /** Whether the page rolled the dice, and whether the one reroll is used. */
  rolled: boolean;
  rerolled: boolean;
  background: string;
  /** For Upper Class: three things at level 1, or one at level 2 and one at level 1. */
  spread: 'three' | 'two';
  gifts: string[];
  /** Levels bought at creation on top of the background, and levels earned by use and study. */
  bought: Record<string, number>;
  earned: Record<string, number>;
  training: Record<string, number>;
  proficient: string[];
  feats: Record<string, string>;
  /** What was chosen at each Master Level, from 2. */
  growth: Record<string, Growth>;
  /** Cantrips chosen in domains that have more of them than the affinity level allows. */
  cantrips: string[];
  ready: string[];
  memorized: string[];
  armor: string;
  main: string;
  off: string;
  spare: string;
  /** The HP that was rolled, or 0 to use the average. */
  hp: number;
  carrying: string;
  notes: string;
}

export const blank = (id: string): Character => ({
  id,
  name: '',
  concept: '',
  level: 1,
  rolls: [16, 15, 13, 12, 11, 10],
  place: [0, 1, 2, 3, 4, 5],
  rolled: false,
  rerolled: false,
  background: 'Poor',
  spread: 'three',
  gifts: [],
  bought: {},
  earned: {},
  training: {},
  proficient: [],
  feats: {},
  growth: {},
  cantrips: [],
  ready: [],
  memorized: [],
  armor: '',
  main: '',
  off: '',
  spare: '',
  hp: 0,
  carrying: '',
  notes: '',
});

/** Spells that were renamed, so a saved character keeps them. */
const renamed: Record<string, string> = {
  Garnish: 'Reclaim',
  'Give It Here': 'Disarm',
  'Strike It From the Record': 'Nullify',
  'Thus Far': 'Barricade',
};

/** Makes a character out of anything, such as a link somebody else made, and drops whatever does not belong. */
export function clean(raw: unknown, id: string): Character {
  const from = (raw && typeof raw === 'object' ? raw : {}) as Record<string, unknown>;
  const text = (value: unknown, most = 60) => (typeof value === 'string' ? value.slice(0, most) : '');
  const whole = (value: unknown, least: number, most: number, other: number) =>
    typeof value === 'number' && Number.isFinite(value) ? Math.min(most, Math.max(least, Math.trunc(value))) : other;
  const list = (value: unknown, most = 40) => (Array.isArray(value) ? value.slice(0, most).map((item) => text(item)) : []);
  const spells = (value: unknown) => [...new Set(list(value).map((title) => renamed[title] ?? title))];
  const entries = (value: unknown) =>
    value && typeof value === 'object' && !Array.isArray(value) ? Object.entries(value).slice(0, 60) : [];
  const counts = (value: unknown, most: number) =>
    Object.fromEntries(
      entries(value)
        .map(([key, count]) => [text(key), whole(count, 0, most, 0)] as const)
        .filter(([, count]) => count),
    );
  const base = blank(text(from.id) || id);
  const place = Array.isArray(from.place) ? from.place : [];
  return {
    ...base,
    name: text(from.name),
    concept: text(from.concept, 120),
    level: whole(from.level, 1, maxLevel, 1),
    rolls: base.rolls.map((roll, index) => whole(Array.isArray(from.rolls) ? from.rolls[index] : 0, 3, 18, roll)),
    // Every total is used once.
    place: [...place].sort().join() === base.place.join() ? place : base.place,
    rolled: from.rolled === true,
    rerolled: from.rerolled === true,
    background: backgrounds.includes(text(from.background)) ? text(from.background) : base.background,
    spread: from.spread === 'two' ? 'two' : 'three',
    gifts: list(from.gifts, 3),
    bought: counts(from.bought, 3),
    earned: counts(from.earned, 20),
    training: counts(from.training, 5),
    proficient: [...new Set(list(from.proficient))],
    feats: Object.fromEntries(entries(from.feats).map(([key, feat]) => [text(key), text(feat)])),
    growth: Object.fromEntries(
      entries(from.growth).map(([key, growth]) => {
        const given = (growth ?? {}) as Record<string, unknown>;
        return [text(key), { attribute: text(given.attribute), skills: list(given.skills, 2), expertise: text(given.expertise) }];
      }),
    ),
    cantrips: spells(from.cantrips),
    ready: spells(from.ready),
    memorized: spells(from.memorized),
    armor: text(from.armor),
    main: text(from.main),
    off: text(from.off),
    spare: text(from.spare),
    hp: whole(from.hp, 0, 9999, 0),
    carrying: text(from.carrying, 1500),
    notes: text(from.notes, 1500),
  };
}

export const modifier = (score: number) => Math.floor((score - 10) / 2);
/** What a level costs at creation: 1, 3, 6, 10, 15. */
export const cost = (level: number) => (level * (level + 1)) / 2;
export const proficiencyAt = (level: number) => 1 + Math.floor((level - 1) / 4);
/** What each Master Level brings, besides an attribute point. */
export const reward = (level: number) => (level % 2 ? 'feat' : level % 4 ? 'skills' : 'expertise');

/** The things a background lets the player choose. */
export function giftSlots(character: Character, book: Book) {
  const { styles, domains, knowledge } = book;
  const everything = [...styles, ...domains, ...knowledge];
  if (character.background === 'Poor') {
    return [
      { label: 'Knowledge Base', from: knowledge, level: 1 },
      { label: 'Weapon Style', from: styles, level: 1 },
    ];
  }
  if (character.background === 'Middle Class') {
    return [
      { label: 'Magic affinity', from: domains, level: 1 },
      { label: 'Knowledge Base', from: knowledge, level: 1 },
    ];
  }
  return character.spread === 'two'
    ? [
        { label: 'At level 2', from: everything, level: 2 },
        { label: 'At level 1', from: everything, level: 1 },
      ]
    : ['First', 'Second', 'Third'].map((label) => ({ label: `${label}, at level 1`, from: everything, level: 1 }));
}

export function featSlots(character: Character) {
  const slots = [{ key: '1', label: 'Level 1' }];
  if (character.background === 'Poor') slots.push({ key: 'poor', label: 'Level 1, for being Poor' });
  for (let level = 3; level <= character.level; level += 2) slots.push({ key: String(level), label: `Level ${level}` });
  return slots;
}

export interface Attack {
  weapon: BookWeapon;
  style: string;
  bonus: number;
  combo: number;
  comboBonus: number;
  /** What a hit adds to the weapon's dice. The off hand adds nothing. */
  damageBonus: number;
}

/** Everything that follows from the choices, and what is wrong or missing. */
export function work(character: Character, book: Book) {
  const { level } = character;
  const { styles, domains, knowledge } = book;
  const tracks = [...styles, ...domains, ...knowledge];
  /** Things that are over a limit, and things still to choose. */
  const wrong: string[] = [];
  const todo: string[] = [];
  const points = (count: number) => `${count} ${count === 1 ? 'point' : 'points'}`;
  const each = <T extends string>(names: readonly T[], value: (name: T) => number) =>
    Object.fromEntries(names.map((name) => [name, value(name)])) as Record<T, number>;
  const levels = Array.from({ length: level - 1 }, (_, index) => index + 2);
  const grown = (at: number) => character.growth[at];

  // Scores
  const start = each(attributes, (name) => character.rolls[character.place[attributes.indexOf(name)]]);
  const scoreAt = (name: Attribute, at: number) =>
    start[name] + levels.filter((other) => other <= at && grown(other)?.attribute === name).length;
  const scores = each(attributes, (name) => scoreAt(name, level));
  for (const name of attributes) {
    if (level < 10 && scores[name] > 20) wrong.push(`${name} is ${scores[name]}, and the most before Master Level 10 is 20.`);
  }
  for (const at of levels) {
    if (!attributes.some((name) => name === grown(at)?.attribute)) todo.push(`Choose an attribute point for level ${at}.`);
  }

  // Levels in Styles, affinities and Knowledge Bases
  const gift = each(tracks, () => 0);
  giftSlots(character, book).forEach(({ label, from, level: given }, index) => {
    const name = character.gifts[index];
    if (!from.includes(name)) todo.push(`Choose what the background gives: ${label.toLowerCase()}.`);
    else if (gift[name]) wrong.push(`The background gives ${name} twice.`);
    else gift[name] = given;
  });
  const starting = each(tracks, (name) => Math.min(3, gift[name] + (character.bought[name] ?? 0)));
  const expertises = levels.filter((at) => reward(at) === 'expertise');
  const trained = each(tracks, (name) => starting[name] + (character.earned[name] ?? 0));
  for (const at of expertises) {
    const name = grown(at)?.expertise;
    if (!name || !tracks.includes(name)) {
      todo.push(`Choose an expertise for level ${at}.`);
      continue;
    }
    trained[name]++;
    if (at < 10 && knowledge.includes(name) && trained[name] > 3) {
      wrong.push(`Before Master Level 10, an expertise cannot take ${name} above level 3.`);
    }
  }
  for (const name of tracks) {
    const most = knowledge.includes(name) ? 5 : styles.includes(name) || level >= 10 ? 6 : 5;
    if (trained[name] > most) wrong.push(`${name} is at level ${trained[name]}, and stops at ${most}${most === 5 && level < 10 && domains.includes(name) ? ' until Master Level 10' : ''}.`);
  }

  // Points at creation
  const pools = (
    [
      ['Strength', ['Aggression', 'Defense']],
      ['Dexterity', ['Grace', 'Poise']],
      ['Abstraction', [...domains, 'Studious']],
      ['Memory', knowledge],
    ] as [Attribute, string[]][]
  ).map(([attribute, buys]) => ({
    attribute,
    buys,
    has: Math.max(0, start[attribute] - 10),
    spent: buys.reduce((sum, name) => sum + cost(starting[name]) - cost(gift[name]), 0),
  }));
  pools.push({
    attribute: 'Willpower',
    buys: skills,
    has: Math.max(0, start.Willpower - 10),
    spent: skills.reduce((sum, name) => sum + cost(character.training[name] ?? 0), 0),
  });
  for (const { attribute, has, spent, buys } of pools) {
    if (spent > has) wrong.push(`${attribute} gives ${points(has)} to spend, and ${spent} ${spent === 1 ? 'is' : 'are'} spent.`);
    // A point can be left over with nothing it would pay for.
    const cheapest = Math.min(
      ...buys.map((name) => {
        const now = attribute === 'Willpower' ? (character.training[name] ?? 0) : starting[name];
        return now < (attribute === 'Willpower' ? 5 : 3) ? now + 1 : Infinity;
      }),
    );
    if (has - spent >= cheapest) todo.push(`${attribute} has ${points(has - spent)} left to spend.`);
  }

  // Skills
  const skillPoints = each(skills, (name) => character.training[name] ?? 0);
  for (const at of levels.filter((other) => reward(other) === 'skills')) {
    const chosen = (grown(at)?.skills ?? []).filter((name) => skills.includes(name));
    for (const name of chosen) skillPoints[name]++;
    if (chosen.length < 2) todo.push(`Choose ${chosen.length ? 'another skill point' : '2 skill points'} for level ${at}.`);
  }
  for (const name of skills) {
    if (level < 10 && skillPoints[name] > 5) wrong.push(`${name} has ${skillPoints[name]} skill points, and the most before Master Level 10 is 5.`);
  }

  // Armor comes before the skills, because armor that is too heavy costs Dexterity.
  const armor = book.armor.find(({ title }) => title === character.armor);
  const spare = armor ? scores.Strength - armor.rating : 0;
  const worn = { ...scores, Dexterity: scores.Dexterity + 2 * Math.min(0, spare) };
  const attributeOf = (skill: string) => attributes.find((name) => skillsOf[name].includes(skill))!;
  const modifiers = each(skills, (name) => modifier(worn[attributeOf(name)]) + skillPoints[name]);

  // Proficiency
  const proficiency = proficiencyAt(level);
  const canBe = [...styles, castingRolls, ...skills];
  const proficient = character.proficient.filter((name) => canBe.includes(name));
  const others = proficient.filter((name) => !skills.includes(name)).length;
  const middle = character.background === 'Middle Class';
  const most = middle ? 6 : 3;
  if (proficient.length > most) wrong.push(`${proficient.length} proficiencies are chosen, and this background has ${most}.`);
  else if (proficient.length < most) todo.push(`Choose ${most - proficient.length} more ${most - proficient.length === 1 ? 'proficiency' : 'proficiencies'}.`);
  if (middle && others > 3) wrong.push('Three of the six proficiencies must be skills.');
  const extra = (name: string) => (proficient.includes(name) ? proficiency : 0);
  const totals = each(skills, (name) => modifiers[name] + extra(name));

  // Feats
  const meets = (feat: BookFeat) => feat.needs.every(({ any, level: least }) => any.some((name) => trained[name] >= least));
  const feats: { label: string; feat: BookFeat }[] = [];
  for (const { key, label } of featSlots(character)) {
    const feat = book.feats.find(({ title }) => title === character.feats[key]);
    if (!feat) {
      todo.push(`Choose a Feat: ${label}.`);
      continue;
    }
    if (feats.some((other) => other.feat === feat)) wrong.push(`${feat.title} is chosen twice.`);
    if (!meets(feat)) wrong.push(`${feat.title} needs ${feat.needs.map(({ any, level }) => `${any.join(' or ')} ${level}`).join(' and ')}.`);
    feats.push({ label, feat });
  }
  const has = (title: string) => feats.some(({ feat }) => feat.title === title);

  // Health, mana and spells
  const averageHp = Math.floor(
    levels.reduce((sum, at) => sum + 2.5 * Math.max(1, scoreAt('Constitution', at) - 10) + 1, 3 + 2.5 * Math.max(1, start.Constitution - 10)),
  );
  const hpDice = [
    { count: Math.max(1, start.Constitution - 10), plus: 3 },
    ...levels.map((at) => ({ count: Math.max(1, scoreAt('Constitution', at) - 10), plus: 1 })),
  ];
  // With One With Nature, Focus can stand in for Imagination, and Willpower can set the mana.
  const natural = has('One With Nature') && trained.Primal > 0;
  // Oath adds the Master Level to the mana, and from Primal 2 it holds one smite of any domain, at the Primal level.
  const oath = has('Oath') ? trained.Primal : 0;
  const mana = level * Math.max(0, scores.Abstraction - 10, natural ? scores.Willpower - 10 : 0) + (oath ? level : 0);
  const saveDc = 8 + modifiers.Imagination + extra(castingRolls);
  const primalDc = natural ? Math.max(saveDc, 8 + modifiers.Focus + extra(castingRolls)) : saveDc;
  const elements = { Incantation: 'Working Recall', Sigil: 'Precision', Material: 'Deconstruction', Channeling: 'Focus' };
  const casting = domains
    .filter((domain) => trained[domain] > 0)
    .map((domain) => ({
      domain,
      level: trained[domain],
      rolls: Object.entries(elements).map(([element, skill]) => ({
        element,
        bonus:
          (domain === 'Primal' && natural ? Math.max(modifiers[skill], modifiers.Focus) : modifiers[skill]) +
          trained[domain] +
          extra(castingRolls),
      })),
      saveDc: domain === 'Primal' ? primalDc : saveDc,
    }));
  const usual = ({ domain, rank }: { domain: string; rank: number }) => trained[domain] > 0 && rank <= trained[domain];
  const known = book.spells.filter((spell) => usual(spell) || (oath >= 2 && spell.reaction === 'Smite' && spell.rank <= oath));
  // The affinity level is the most cantrips from a domain. If they all fit, there is nothing to choose.
  const cantrips = casting.map(({ domain, level: most }) => {
    const all = known.filter((spell) => !spell.rank && spell.domain === domain);
    const open = all.length > most;
    const taken = open ? all.filter(({ title }) => character.cantrips.includes(title)) : all;
    if (taken.length > most) wrong.push(`${taken.length} ${domain} cantrips are chosen, and ${domain} ${most} allows ${most}.`);
    if (open && taken.length < most) todo.push(`There is room for ${most - taken.length} more ${domain} ${most - taken.length === 1 ? 'cantrip' : 'cantrips'}.`);
    return { domain, most, all, open, taken };
  });
  const ranked = known.filter(({ rank }) => rank > 0);
  const readiedLimit = casting.length ? Math.max(0, level + modifiers['Working Recall']) : 0;
  const affinityLevels = domains.reduce((sum, domain) => sum + trained[domain], 0);
  const recalled = Math.max(0, Math.min(modifiers['Long Recall'], affinityLevels));
  const memorizedLimit = recalled + (oath >= 2 ? 1 : 0);
  const memorized = ranked.filter(({ title }) => character.memorized.includes(title));
  const ready = ranked.filter(({ title }) => character.ready.includes(title) && !character.memorized.includes(title));
  const smites = oath >= 2 ? memorized.filter(({ reaction }) => reaction === 'Smite') : [];
  const sworn = smites.find((spell) => !usual(spell)) ?? smites[0];
  for (const spell of [...memorized, ...ready]) {
    if (!usual(spell) && spell !== sworn) wrong.push(`${spell.title} needs ${spell.domain} ${spell.rank}. Oath allows one smite without it, and that one has to be Memorized.`);
  }
  if (ready.length > readiedLimit) wrong.push(`${ready.length} spells are Readied, and there is room for ${readiedLimit}.`);
  if (memorized.length > memorizedLimit) wrong.push(`${memorized.length} spells are Memorized, and there is room for ${memorizedLimit}.`);
  else if (memorized.length - (sworn ? 1 : 0) > recalled) wrong.push('One of the Memorized spells has to be a smite, for Oath.');
  for (const domain of domains) {
    const count = memorized.filter((spell) => spell !== sworn && spell.domain === domain).length;
    if (count > trained[domain]) wrong.push(`${count} ${domain} spells are Memorized, and ${domain} ${trained[domain]} allows ${trained[domain]}.`);
  }
  if (mana > 0) {
    const free = Math.min(readiedLimit, ranked.length - memorized.length) - ready.length;
    if (free > 0) todo.push(`There is room to Ready ${free} more ${free === 1 ? 'spell' : 'spells'}.`);
    if (memorized.length < Math.min(memorizedLimit, ranked.length)) todo.push('There is room to Memorize another spell.');
  }

  // Weapons
  const weapon = (title: string) => book.weapons.find((other) => other.title === title);
  const main = weapon(character.main);
  const shield = character.off === 'Shield';
  const off = weapon(character.off);
  if (main?.twoHanded && character.off) wrong.push(`${main.title} takes both hands, so there is nothing to hold in the other one.`);
  if (off?.twoHanded) wrong.push(`${off.title} takes both hands, so it cannot go in the off hand.`);
  const attacksWith = (item: BookWeapon, offHand: boolean, held = false): Attack[] => {
    const known = item.styles.filter((style) => trained[style] > 0);
    return (known.length ? known : ['']).map((style) => {
      const skill =
        style === 'Studious' ? 'Deconstruction' : item.ranged || style === 'Grace' || style === 'Poise' ? 'Precision' : 'Stability';
      const bonus = modifiers[skill] + (style ? extra(style) : 0);
      const at = trained[style] ?? 0;
      return {
        weapon: item,
        style,
        bonus,
        combo: 2 + (offHand ? 1 : 0) + (at >= 3 ? 1 : 0) + (at >= 6 ? 1 : 0) + (style === 'Grace' && at >= 2 ? 1 : 0) + (item.burst ? 1 : 0),
        comboBonus: bonus + (style === 'Studious' && at >= 2 ? modifiers.Perception : 0),
        damageBonus: held ? 0 : modifier(worn[attributeOf(skill)]),
      };
    });
  };
  const carried = weapon(character.spare);
  const attacks = [
    ...(main ? attacksWith(main, !main.twoHanded && !!off) : []),
    ...(off && off !== main ? attacksWith(off, !!main && !main.twoHanded, !!main && !main.twoHanded) : []),
    ...(carried && carried !== main && carried !== off ? attacksWith(carried, false) : []),
  ];

  const nimbleness = modifiers.Nimbleness;
  const ac = (armor ? armor.base + Math.max(0, Math.min(nimbleness, spare)) : 8 + nimbleness) + (shield ? 2 : 0);
  if (spare < 0) {
    todo.push(`${character.armor} asks for a Strength of ${armor!.rating}. Wearing it costs ${-2 * spare} points of Dexterity.`);
  }
  return {
    start, scores, worn, gift, starting, trained, pools, skillPoints, modifiers, totals, proficiency, proficient, most,
    meets, feats, hp: character.hp || averageHp, averageHp, hpDice, mana, saveDc, casting, known, cantrips, ready, memorized,
    readiedLimit, memorizedLimit, attacks, ac, shield, speed: 30 + 5 * Math.max(0, nimbleness), wrong, todo,
  };
}
export type Sheet = ReturnType<typeof work>;
