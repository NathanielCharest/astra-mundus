// The short explanations that open on words in the character maker. Skills, attributes, backgrounds, Styles,
// domains, Knowledge Bases and spells are read from the chapters. The rest are written out here.
import { attributes, backgrounds, skillsOf } from './character';
import { sorted } from './entries';
import { allSpells, domains, knowledge, plain, sectionsOf, styles } from './rules';

export interface Term {
  title: string;
  text: string;
  /** Lines under the text, each with a name in front. */
  lines?: [string, string][];
  href: string;
}

const rules = '/mechanics/';
/** What a skill is used for, where the chapters give it a fixed job. */
const jobs: Record<string, string> = {
  Stability: 'Melee attacks with Aggression, Defense or no Style',
  Nimbleness: 'AC, move speed and stealth',
  Reaction: 'Dodging',
  Precision: 'Ranged attacks, melee attacks with Grace or Poise, and casting with a Sigil',
  Insouciance: 'Keeping hold of a channeled spell',
  Deconstruction: 'Attacks with the Studious Style, and casting with a Material',
  Imagination: 'The save DC of your spells, and casting spells that are not Readied or Memorized',
  'Working Recall': 'The number of Readied spells, and casting with an Incantation',
  'Long Recall': 'The number of Memorized spells',
  Focus: 'Casting with Channeling, and keeping hold of a channeled spell',
  Abstain: 'Death checks at 0 HP or lower',
  Perception: 'Spotting attacks, and reactive attacks',
};

const written: Record<string, Omit<Term, 'title'>> = {
  Total: { text: 'One of your six rolls. Roll 4d6 and add up the highest three. Each total goes to one attribute.', href: 'character-creation/#1-roll-your-scores' },
  Modifier: { text: 'Half of the score minus 10, rounded down. You add it to rolls. A score of 14 gives +2.', href: 'attributes-and-skills/#scores-and-modifiers' },
  Background: { text: 'The life your character had before the game starts. It gives free levels, a Feat or proficiencies.', href: 'character-creation/#2-choose-a-socioeconomic-background' },
  Points: { text: 'Each point of an attribute above 10 gives 1 point to spend. A score of 10 or lower gives none.', href: 'character-creation/#3-spend-what-your-attributes-give-you' },
  'Skill total': { text: 'What you add to a d20 when you roll this skill: the attribute modifier, plus training and skill points, plus the proficiency bonus if you are proficient.', href: 'attributes-and-skills/#skill-points' },
  Training: { text: 'Each +1 is added to every roll of the skill. Willpower pays for it at creation. The number in parentheses is the total cost.', href: 'attributes-and-skills/#skill-points' },
  Proficiency: { text: 'You add your proficiency bonus when you roll for something you are proficient in. The bonus starts at +1 and goes up by 1 at levels 5, 9, 13 and 17.', href: 'proficiency/' },
  'Casting rolls': { text: 'The rolls some spells need. Proficiency adds your bonus to these rolls and to the save DC of your spells.', href: 'magic/#casting-rolls' },
  Feat: { text: 'A special ability. You get one at level 1 and another at every odd level. Some Feats need a level in a Style, an affinity or a Knowledge Base.', href: 'feats/' },
  'Master Level': { text: 'Your character\u2019s level. The DM decides when it goes up. Each one gives HP, an attribute point, and a Feat, 2 skill points or an expertise.', href: 'master-levels/' },
  'Attribute point': { text: 'Adds 1 to one attribute. No attribute can go above 20 before Master Level 10.', href: 'master-levels/#what-every-level-gives' },
  'Skill point': { text: 'Adds +1 to one skill. A skill can hold up to 5 points before Master Level 10, counting training from creation.', href: 'attributes-and-skills/#skill-points' },
  Expertise: { text: 'Adds one level to a Weapon Style, an affinity or a Knowledge Base. Before Master Level 10, it cannot take a Knowledge Base above level 3.', href: 'master-levels/#expertises' },
  Experience: { text: 'Styles, affinities and Knowledge Bases also gain levels from experience. You earn it by using them and from activities during a Long Rest.', href: 'long-rest/' },
  Readied: { text: 'A spell you chose at your last Long Rest. You can cast it without a check, as often as your mana allows. You can ready as many as your Master Level plus your Working Recall modifier.', href: 'magic/#readied-spells' },
  Memorized: { text: 'A spell you never need a check to cast. It does not count as Readied. Each affinity level lets you memorize one spell from that domain, up to your Long Recall modifier.', href: 'magic/#memorized-spells' },
  Cantrip: { text: 'A spell with no rank. It costs no mana and never needs a check. You can have as many from each domain as your affinity level in it, and swap them at a Long Rest.', href: 'spells/#cantrips' },
  Mana: { text: 'What you pay to cast ranked spells. You have your Master Level times each point of Abstraction above 10. A Long Rest restores it.', href: 'magic/#mana' },
  'Save DC': { text: 'The number a target must meet or beat to resist your spell. It is 8 plus your Imagination modifier, plus your proficiency bonus if you are proficient in casting rolls.', href: 'magic/#save-dc' },
  HP: { text: 'Hit points: how much damage you can take. At creation you have 3 plus 1d4 for each point of Constitution above 10, and at least 1d4. Each level adds the same dice plus 1.', href: 'health/' },
  AC: { text: 'The number an attack must meet or beat to hit you. Without armor, it is 8 plus your Nimbleness modifier. A shield adds 2.', href: 'attack-rolls/#ac' },
  Speed: { text: 'How far you can move with one action. It is 30 feet, plus 5 feet for each point of your Nimbleness modifier. It never goes below 30.', href: 'taking-a-turn/#move-speed' },
  Armor: { text: 'Armor replaces the 8 in your AC with a higher number. If your Strength is below its rating, you lose 2 points of Dexterity for every point you are short.', href: 'armor/' },
  'Main hand': { text: 'The weapon you attack with. A two-handed weapon leaves no room for an off-hand weapon or a shield.', href: 'weapons/' },
  'Off hand': { text: 'A second weapon adds 1 attack to your combo, but that attack does not add your attribute modifier to its damage. A shield adds 2 to your AC.', href: 'taking-a-turn/#full-attack-combo' },
  'Attack bonus': { text: 'What you add to a d20 to hit. It is the modifier of the skill your Style uses, plus your proficiency bonus if you are proficient in the Style.', href: 'attack-rolls/' },
  Combo: { text: 'A full attack combo takes both actions of your turn. This is the number of attacks in it and the bonus on each.', href: 'taking-a-turn/#full-attack-combo' },
  Damage: { text: 'What a hit deals: the weapon\u2019s dice plus the modifier of the attribute your Style uses. A critical hit doubles the dice.', href: 'attack-rolls/#damage' },
  License: { text: 'Firearms and enchanted weapons can only be carried legally with a license.', href: 'elite-weaponry/#the-license' },
  'Casting Element': { text: 'What you do to cast a spell. Each spell lists the elements it can use.', href: 'magic/#casting-elements' },
  Incantation: { text: 'You speak the words of the spell. The casting roll uses Working Recall.', href: 'magic/#casting-elements' },
  Sigil: { text: 'You make a sign with your hands. The casting roll uses Precision.', href: 'magic/#casting-elements' },
  Material: { text: 'You use up a material specific to the spell. The casting roll uses Deconstruction.', href: 'magic/#casting-elements' },
  Channeling: { text: 'You hold your focus on the casting. The casting roll uses Focus. Damage can interrupt it.', href: 'magic/#casting-elements' },
};

/** Every explanation by name. A word whose text is no longer in its chapter is left out, so it shows as plain text. */
export async function readTerms(): Promise<Record<string, Term>> {
  const chapters = await sorted('mechanics');
  const sections = new Map(chapters.map((chapter) => [chapter.id, sectionsOf(chapter)]));
  const html = (chapter: string) => (sections.get(chapter) ?? []).map((section) => section.html).join('\n');
  const paragraphs = (chapter: string) => [...html(chapter).matchAll(/<p>(.*?)<\/p>/gs)].map(([, text]) => text);
  /** The paragraph that opens with a word in bold. */
  const paragraph = (chapter: string, name: string) => {
    const found = paragraphs(chapter).find((text) => text.startsWith(`<strong>${name}`));
    return found && plain(found);
  };
  /** The second cell of the table row that starts with a name, in the table with this heading. */
  const row = (chapter: string, heading: string, name: string) => {
    const tables = [...html(chapter).matchAll(/<table>.*?<\/table>/gs)].map(([table]) => table);
    const table = tables.find((one) => plain(one.match(/<thead>.*?<\/thead>/s)?.[0] ?? '').endsWith(heading));
    const cells = [...(table ?? '').matchAll(/<tr>(.*?)<\/tr>/gs)].map(([, line]) =>
      [...line.matchAll(/<td[^>]*>(.*?)<\/td>/gs)].map(([, cell]) => plain(cell)));
    return cells.find(([first]) => first === name || first?.startsWith(`${name} (`))?.[1];
  };
  const headed = (chapter: string, title: string) => sections.get(chapter)?.find((section) => section.title === title);

  const terms: Record<string, Term> = {};
  const add = (title: string, text: string | undefined, href: string | undefined, lines: [string, string | undefined][] = [], key = title) => {
    if (!text || !href) {
      console.warn(`The character maker has no explanation for "${title}": its chapter does not have the text it looks for.`);
      return;
    }
    terms[key] = { title, text, href, lines: lines.filter((line): line is [string, string] => !!line[1]) };
  };

  for (const [title, term] of Object.entries(written)) terms[title] = { title, ...term, href: rules + term.href };

  for (const attribute of attributes) {
    const href = headed('attributes-and-skills', attribute)?.href;
    const good = row('character-creation', 'Good for', attribute);
    add(attribute, good && `${good}.`, href, [
      ['Skills', skillsOf[attribute].join(', ')],
      ['Points buy', row('character-creation', 'What its points buy', attribute)],
    ]);
    for (const skill of skillsOf[attribute]) {
      add(skill, paragraph('attributes-and-skills', skill), href, [['Attribute', attribute], ['Used for', jobs[skill]]]);
    }
  }

  for (const name of backgrounds) {
    add(name, paragraph('character-creation', name)?.slice(name.length + 1).trim(), headed('character-creation', '2. Choose a Socioeconomic Background')?.href, [
      ['Gives', row('character-creation', 'What it gives', name)],
    ]);
  }
  terms.Background.lines = backgrounds.flatMap((name) => (terms[name]?.lines ?? []).map(([, gives]): [string, string] => [name, gives]));

  const everyStyle = row('weapon-styles', 'Benefit', '3');
  for (const style of styles) {
    const section = headed('weapon-styles', style);
    const levels = [...(section?.html ?? '').matchAll(/<li>(.*?)<\/li>/gs)].map(([, item]) => plain(item).match(/^(Level \d): ?(.*)$/s));
    const attribute = row('weapon-styles', 'Attribute', style);
    add(style, attribute && `A Weapon Style of ${attribute.replace(/ \(.*/, '')}.`, section?.href, [
      ['Level 1', row('weapon-styles', 'Benefit', '1')],
      ...levels.flatMap((level): [string, string][] => (level ? [[level[1], level[2]]] : [])),
      ['Level 3', everyStyle],
      ['Level 6', row('weapon-styles', 'Benefit', '6')],
    ]);
    terms[style]?.lines?.sort(([a], [b]) => a.localeCompare(b));
  }
  for (const domain of domains) {
    add(domain, paragraph('magic', domain), headed('magic', 'The Domains')?.href, [['Domain Feat', row('magic', 'Feat', domain)]]);
  }
  for (const name of knowledge) {
    const covers = row('knowledge-bases', 'What it covers', name);
    add(name, covers && `${covers}.`, `${rules}knowledge-bases/`, [
      ['Each level', 'Adds 1 to rolls where this knowledge applies'],
    ]);
  }

  const list = (names: string[], text: (name: string) => string | undefined) =>
    names.map((name): [string, string | undefined] => [name, text(name)]);
  add('Weapon Style', 'A way of fighting. Every weapon lists the Styles it can be used with. Levels in a Style improve your attacks and defenses.', `${rules}weapon-styles/`,
    list(styles, (name) => row('weapon-styles', 'Attribute', name)));
  add('Affinity', 'Lets you cast spells from one domain of magic. Your level decides the highest rank you can cast.', `${rules}magic/`,
    list(domains, (name) => terms[name]?.text.replace(/^\w+ magic (?:is |was )?(\w)/, (_, letter) => letter.toUpperCase()).match(/^.*?\./)?.[0]));
  add('Knowledge Base', 'What your character has learned. Add its level to a roll when the knowledge applies.', `${rules}knowledge-bases/`,
    list(knowledge, (name) => row('knowledge-bases', 'What it covers', name)));

  for (const spell of await allSpells()) {
    add(spell.title, plain(spell.html), spell.href, [
      ['Cost', spell.rank ? `${spell.mana} mana` : 'None'],
      ['Casting', spell.casting],
      ['Range', spell.range],
      ['Target', spell.target],
      ['Save', spell.save],
    ], `spell ${spell.title}`);
  }
  return terms;
}
