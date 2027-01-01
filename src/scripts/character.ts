// The character maker: the choices, the finished sheet, and saving, sharing and printing it.
// Characters are kept in this browser, and nothing is sent anywhere.
import {
  attributes, backgrounds, blank, castingRolls, clean, cost, featSlots, giftSlots, maxLevel, modifier, reward, skills,
  skillsOf, work, type Book, type BookFeat, type Character, type Sheet,
} from '../character';
import { el, type Child } from './element';
import { explained, hideTerm, term, terms, watchTerms } from './terms';

const book: Book = JSON.parse(document.querySelector('#book')!.textContent!);
const at = (id: string) => document.getElementById(id)!;
const signed = (value: number) => (value < 0 ? `\u2212${-value}` : `+${value}`);
const die = (sides: number) => 1 + Math.floor(Math.random() * sides);
/** One score: 4d6, without the lowest die. */
const rollScore = () => {
  const dice = [die(6), die(6), die(6), die(6)];
  return dice.reduce((sum, roll) => sum + roll) - Math.min(...dice);
};
const newId = () => Math.random().toString(36).slice(2, 10);

// Keeping characters

const key = 'astra-mundus-characters';
let party: Character[] = [];
let mine: Character;
/** A character from somebody's link, which is only kept if the reader asks. */
let guest = false;
let view: 'make' | 'sheet' = 'make';

function load() {
  try {
    const kept = JSON.parse(localStorage.getItem(key) ?? '{}');
    party = (Array.isArray(kept.party) ? kept.party : []).map((one: unknown) => clean(one, newId()));
    mine = party.find(({ id }) => id === kept.current) ?? party[0];
  } catch {
    // Nothing kept, or nothing that can be read.
  }
  if (!mine) party = [(mine = blank(newId()))];
}

function save() {
  if (guest) return;
  try {
    localStorage.setItem(key, JSON.stringify({ current: mine.id, party }));
  } catch {
    say('This browser cannot save the character. Copy the link before you leave.');
  }
}

const say = (text: string) => (at('said').textContent = text);

// A link holds the whole character, after the #, so it never reaches a server.

async function squeeze(bytes: Uint8Array<ArrayBuffer>, through: 'CompressionStream' | 'DecompressionStream') {
  const stream = new Blob([bytes]).stream().pipeThrough(new window[through]('deflate-raw'));
  return new Uint8Array(await new Response(stream).arrayBuffer());
}
async function pack(character: Character) {
  const bytes = await squeeze(new TextEncoder().encode(JSON.stringify(character)), 'CompressionStream');
  return btoa(String.fromCharCode(...bytes)).replaceAll('+', '-').replaceAll('/', '_').replaceAll('=', '');
}
async function unpack(text: string) {
  const bytes = Uint8Array.from(atob(text.replaceAll('-', '+').replaceAll('_', '/')), (letter) => letter.charCodeAt(0));
  return clean(JSON.parse(new TextDecoder().decode(await squeeze(bytes, 'DecompressionStream'))), newId());
}

// Changing things

/** Makes a change, then shows what follows from it. */
function change(edit: () => void) {
  edit();
  tidy();
  save();
  show();
}

/** Drops choices that the character can no longer make. */
function tidy() {
  const slots = giftSlots(mine, book);
  mine.gifts = slots.map(({ from }, index) => (from.includes(mine.gifts[index]) ? mine.gifts[index] : ''));
  const { gift, known } = work(mine, book);
  for (const [name, bought] of Object.entries(mine.bought)) mine.bought[name] = Math.min(bought, 3 - (gift[name] ?? 0));
  const titles = known.map(({ title }) => title);
  mine.cantrips = mine.cantrips.filter((title) => titles.includes(title));
  mine.ready = mine.ready.filter((title) => titles.includes(title) && !mine.memorized.includes(title));
  mine.memorized = mine.memorized.filter((title) => titles.includes(title));
}

interface Choice {
  value: string;
  label?: string;
  group?: string;
}
function pick(name: string, value: string, choices: (Choice | string)[], set: (value: string) => void, none?: string) {
  const select = el('select', { name });
  if (none !== undefined) select.append(new Option(none, ''));
  let group: HTMLOptGroupElement | undefined;
  for (const choice of choices.map((one) => (typeof one === 'string' ? { value: one } : one) as Choice)) {
    if (choice.group && choice.group !== group?.label) select.append((group = el('optgroup', { label: choice.group })));
    (choice.group ? group! : select).append(new Option(choice.label ?? choice.value, choice.value));
  }
  select.value = value;
  if (select.selectedIndex < 0) select.selectedIndex = 0;
  select.addEventListener('change', () => change(() => set(select.value)));
  return select;
}
/** A choice and its name. A name that has an explanation opens it, so it is a button beside the choice and not its label. */
function labeled(text: string, control: HTMLElement, about = text) {
  if (!terms[about]) return el('label', {}, text, control);
  control.setAttribute('aria-label', text);
  return el('div', { className: 'field' }, term(text, about), control);
}
const button = (text: string, act: () => void, set: Record<string, unknown> = {}) => {
  const made = el('button', { type: 'button', ...set }, text);
  made.addEventListener('click', act);
  return made;
};
function write(name: 'name' | 'concept' | 'carrying' | 'notes', most: number, hint: string, long = false) {
  const box = long ? el('textarea', { rows: 4 }) : el('input', { type: 'text' });
  Object.assign(box, { name, value: mine[name], maxLength: most, placeholder: hint });
  // Typing only touches the sheet, so the box keeps its place.
  box.addEventListener('input', () => {
    mine[name] = box.value;
    save();
    if (name === 'name') showShelf();
    showSheet(work(mine, book));
  });
  return box;
}
const step = (title: string, href: string, help: string, ...parts: Child[]) =>
  el('section', { className: 'step' }, el('h2', {}, title), el('p', { className: 'hint' }, ...explained(help), ' ', el('a', { href }, 'The rules')), ...parts);
const grid = (...parts: Child[]) => el('div', { className: 'fields' }, ...parts);
const upTo = (most: number, least = 0) => Array.from({ length: Math.max(0, most - least + 1) }, (_, index) => String(least + index));

// The form

function scoresStep(sheet: Sheet) {
  const totals = grid(
    ...mine.rolls.map((roll, index) => {
      const box = el('input', { type: 'number', name: `roll-${index}`, min: '3', max: '18', inputMode: 'numeric', value: String(roll) });
      box.addEventListener('change', () =>
        change(() => (mine.rolls[index] = Math.min(18, Math.max(3, Math.trunc(box.valueAsNumber) || roll)))),
      );
      const again = mine.rolled && !mine.rerolled;
      return el('div', {},
        labeled(`Total ${index + 1}`, box, 'Total'),
        again && button('Reroll', () => change(() => {
          mine.rolls[index] = rollScore();
          mine.rerolled = true;
          say(`The new roll is ${mine.rolls[index]}, and you must keep it.`);
        }), { 'aria-label': `Reroll total ${index + 1}` }),
      );
    }),
  );
  const places = grid(
    ...attributes.map((name, index) => {
      const choices = mine.rolls.map((roll, other) => ({ value: String(other), label: String(roll) }));
      return labeled(`${name} (${signed(modifier(sheet.start[name]))})`,
        pick(`place-${name}`, String(mine.place[index]), choices, (value) => {
          // Trade places with whichever attribute had it.
          const other = mine.place.indexOf(Number(value));
          mine.place[other] = mine.place[index];
          mine.place[index] = Number(value);
        }), name);
    }),
  );
  return step('1. Scores', '/mechanics/character-creation/#1-roll-your-scores',
    'Roll 4d6 six times, here or at the table, and add up the highest three each time. You may reroll one total, but you must keep the new one. The totals below are typical scores.',
    button('Roll for me', () => change(() => {
      mine.rolls = mine.rolls.map(() => rollScore());
      mine.rolled = true;
      mine.rerolled = false;
      say(`Rolled ${mine.rolls.join(', ')}. You may reroll one.`);
    })),
    totals, el('h3', {}, 'Which goes where'),
    el('p', { className: 'hint' }, ...explained('The number in parentheses is the [modifier|Modifier]. Each point above 10 also gives [points|Points] to spend in step 3.')), places);
}

function backgroundStep() {
  const all = [...book.styles, ...book.domains, ...book.knowledge];
  const groupOf = (name: string) => (book.styles.includes(name) ? 'Weapon Styles' : book.domains.includes(name) ? 'Affinities' : 'Knowledge Bases');
  return step('2. Background', '/mechanics/character-creation/#2-choose-a-socioeconomic-background',
    'Your background gives you free levels, a [Feat] or [proficiencies|Proficiency].',
    el('p', { className: 'hint' }, ...explained('[Poor], [Middle Class] or [Upper Class].')),
    grid(
      labeled('Background', pick('background', mine.background, backgrounds, (value) => {
        mine.background = value;
        mine.gifts = [];
      })),
      mine.background === 'Upper Class' && labeled('It gives', pick('spread', mine.spread, [
        { value: 'three', label: 'Three at level 1' },
        { value: 'two', label: 'Levels 2 and 1' },
      ], (value) => (mine.spread = value as Character['spread']))),
      ...giftSlots(mine, book).map(({ label, from }, index) =>
        labeled(label, pick(`gift-${index}`, mine.gifts[index] ?? '',
          all.filter((name) => from.includes(name)).map((value) => ({ value, ...(from.length > 7 && { group: groupOf(value) }) })),
          (value) => (mine.gifts[index] = value), 'Choose one'), label === 'Magic affinity' ? 'Affinity' : label)),
    ),
    mine.background === 'Upper Class' && el('p', { className: 'hint' }, ...explained('Choose from any [Weapon Style], [affinity|Affinity] or [Knowledge Base].')),
    mine.background === 'Poor' && el('p', { className: 'hint' }, 'A Poor character also gets a second Feat in step 5.'),
    mine.background === 'Middle Class' && el('p', { className: 'hint' }, 'A Middle Class character also gets three more skill proficiencies in step 4.'),
  );
}

const pool = (sheet: Sheet, name: string) => {
  const { has, spent } = sheet.pools.find(({ attribute }) => attribute === name)!;
  return el('p', { className: spent > has ? 'pool over' : 'pool' }, term(name), `: ${spent} of ${has} spent`);
};

function pointsStep(sheet: Sheet) {
  return step('3. Points', '/mechanics/character-creation/#3-spend-what-your-attributes-give-you',
    'Each attribute gives [points|Points] to buy levels in a [Weapon Style], an [affinity|Affinity] or a [Knowledge Base]. Level 1 costs 1 point, level 2 costs 2 more, and level 3 costs 3 more. Levels from your background are free and already counted.',
    ...sheet.pools.filter(({ attribute }) => attribute !== 'Willpower').flatMap(({ attribute, buys }) => [
      pool(sheet, attribute),
      grid(...buys.map((name) => {
        const free = sheet.gift[name];
        return labeled(name, pick(`bought-${name}`, String(sheet.starting[name]),
          upTo(3, free).map((value) => {
            const price = cost(Number(value)) - cost(free);
            return { value, label: Number(value) ? `Level ${value}${price ? ` (${price})` : ' (free)'}` : 'None' };
          }),
          (value) => (mine.bought[name] = Number(value) - free)));
      })),
    ]),
  );
}

function skillsStep(sheet: Sheet) {
  const check = (name: string) => {
    const box = el('input', { type: 'checkbox', name: `proficient-${name}`, checked: mine.proficient.includes(name), 'aria-label': `Proficient in ${name}` });
    box.addEventListener('change', () => change(() => {
      mine.proficient = box.checked ? [...mine.proficient, name] : mine.proficient.filter((other) => other !== name);
    }));
    return box;
  };
  const rows = attributes.flatMap((attribute) =>
    skillsOf[attribute].map((name) =>
      el('tr', {},
        el('td', {}, term(name)),
        el('td', {}, signed(sheet.totals[name])),
        el('td', {}, (() => {
          const select = pick(`training-${name}`, String(mine.training[name] ?? 0),
            upTo(5).map((value) => ({ value, label: Number(value) ? `+${value} (${cost(Number(value))})` : '0' })),
            (value) => (mine.training[name] = Number(value)));
          select.setAttribute('aria-label', `Training in ${name}`);
          return select;
        })()),
        el('td', {}, check(name)),
      )));
  return step('4. Training and proficiencies', '/mechanics/character-creation/#4-pick-three-proficiencies',
    `[Willpower] pays for [training|Training] in any skill. The [proficiency bonus|Proficiency] is ${signed(sheet.proficiency)} at this level.`,
    pool(sheet, 'Willpower'),
    el('p', { className: sheet.proficient.length > sheet.most ? 'pool over' : 'pool' }, `Proficiencies: ${sheet.proficient.length} of ${sheet.most} chosen`),
    el('div', { className: 'checks' }, ...[castingRolls, ...book.styles].map((name) => el('span', { className: 'check' }, check(name), term(name)))),
    el('table', { className: 'plain' },
      el('thead', {}, el('tr', {}, ...['Skill', '[Total|Skill total]', '[Training]', '[Proficient|Proficiency]'].map((text) => el('th', {}, ...explained(text))))),
      el('tbody', {}, ...rows)),
  );
}

function featPicker(sheet: Sheet, slot: { key: string; label: string }) {
  const chosen = mine.feats[slot.key] ?? '';
  const taken = Object.entries(mine.feats).filter(([key]) => key !== slot.key).map(([, title]) => title);
  const open = book.feats.filter((feat) => feat.title === chosen || (sheet.meets(feat) && !taken.includes(feat.title)));
  const feat = book.feats.find(({ title }) => title === chosen);
  return el('div', { className: 'feat-pick' },
    labeled(slot.label, pick(`feat-${slot.key}`, chosen,
      open.map(({ title, label, group }) => ({ value: title, label: `${title} (${label})`, group })),
      (value) => (mine.feats[slot.key] = value), 'Choose a Feat'), 'Feat'),
    feat && el('div', { className: 'rules-text', innerHTML: feat.html }),
  );
}

function featsStep(sheet: Sheet) {
  return step('5. Feats', '/mechanics/feats/',
    'This lists only the [Feats|Feat] this character can take. Levels in [Styles|Weapon Style], [affinities|Affinity] and [Knowledge Bases|Knowledge Base] unlock more.',
    ...featSlots(mine).filter(({ key }) => key === '1' || key === 'poor').map((slot) => featPicker(sheet, slot)));
}

let earnedOpen = false;
function levelsStep(sheet: Sheet) {
  const grown = (level: number) => (mine.growth[level] ??= { attribute: '', skills: [], expertise: '' });
  const tracks = [
    ...book.styles.map((value) => ({ value, group: 'Weapon Styles' })),
    ...book.domains.map((value) => ({ value, group: 'Affinities' })),
    ...book.knowledge.map((value) => ({ value, group: 'Knowledge Bases' })),
  ];
  const parts = Array.from({ length: mine.level - 1 }, (_, index) => index + 2).map((level) => {
    const growth = grown(level);
    const kind = reward(level);
    return el('div', { className: 'level' },
      el('h3', {}, `Level ${level}`),
      grid(
        labeled('Attribute point', pick(`grow-${level}`, growth.attribute, [...attributes], (value) => (growth.attribute = value), 'Choose one')),
        ...(kind === 'skills'
          ? [0, 1].map((index) =>
              labeled(`Skill point ${index + 1}`, pick(`skill-${level}-${index}`, growth.skills[index] ?? '',
                attributes.flatMap((group) => skillsOf[group].map((value) => ({ value, group }))),
                (value) => (growth.skills = [0, 1].map((other) => (other === index ? value : (growth.skills[other] ?? '')))), 'Choose one'), 'Skill point'))
          : []),
        kind === 'expertise' &&
          labeled('Expertise', pick(`expertise-${level}`, growth.expertise, tracks, (value) => (growth.expertise = value), 'Choose one')),
      ),
      kind === 'feat' && featPicker(sheet, { key: String(level), label: 'Feat' }));
  });
  const earned = el('details', { open: earnedOpen },
    el('summary', {}, 'Levels earned by use and study'),
    el('p', { className: 'hint' }, ...explained('Add levels gained from [experience|Experience] here.')),
    grid(...tracks.map(({ value: name }) =>
      labeled(name, pick(`earned-${name}`, String(mine.earned[name] ?? 0), upTo(6), (value) => (mine.earned[name] = Number(value)))))));
  earned.addEventListener('toggle', () => (earnedOpen = earned.open));
  return step('6. Master Levels', '/mechanics/master-levels/',
    'Every level gives an [attribute point|Attribute point]. It also gives a [Feat], two [skill points|Skill point] or an [expertise|Expertise].',
    grid(labeled('Master Level', pick('level', String(mine.level), upTo(maxLevel, 1), (value) => (mine.level = Number(value))))),
    ...parts, earned);
}

function cantripList({ domain, most, all, open, taken }: Sheet['cantrips'][number]) {
  return el('fieldset', { className: 'cantrips' },
    el('legend', { className: taken.length > most ? 'pool over' : 'pool' }, `${domain} cantrips: ${taken.length} of ${open ? most : all.length}`),
    ...all.map((spell) => {
      const { title } = spell;
      const box = el('input', { type: 'checkbox', name: `cantrip-${title}`, checked: taken.includes(spell), disabled: !open, 'aria-label': `Take ${title}` });
      box.addEventListener('change', () =>
        change(() => (mine.cantrips = box.checked ? [...mine.cantrips, title] : mine.cantrips.filter((other) => other !== title))));
      return el('div', {}, box, ' ', term(title, `spell ${title}`));
    }),
    !open && el('p', { className: 'hint' }, `${domain} ${most} allows all of them.`));
}

function spellsStep(sheet: Sheet) {
  const ranked = sheet.known.filter(({ rank }) => rank > 0);
  if (!sheet.casting.length) return null;
  return step('7. Spells', '/mechanics/magic/#readied-spells',
    `There is room for ${sheet.readiedLimit} [Readied] and ${sheet.memorizedLimit} [Memorized]. [Cantrips|Cantrip] do not count toward either. Each affinity level allows one cantrip from that domain.`,
    el('div', { className: 'cantrip-lists' }, ...sheet.cantrips.map(cantripList)),
    el('p', { className: sheet.ready.length > sheet.readiedLimit ? 'pool over' : 'pool' }, term('Readied'), `: ${sheet.ready.length} of ${sheet.readiedLimit}`),
    el('p', { className: sheet.memorized.length > sheet.memorizedLimit ? 'pool over' : 'pool' }, term('Memorized'), `: ${sheet.memorized.length} of ${sheet.memorizedLimit}`),
    el('table', { className: 'plain' },
      el('thead', {}, el('tr', {}, ...['Spell', '[Mana]', 'Keep it'].map((text) => el('th', {}, ...explained(text))))),
      el('tbody', {}, ...ranked.map(({ title, domain, rank, mana }) => {
        const now = mine.memorized.includes(title) ? 'Memorized' : mine.ready.includes(title) ? 'Readied' : '';
        const select = pick(`spell-${title}`, now, ['Readied', 'Memorized'], (value) => {
          mine.ready = mine.ready.filter((other) => other !== title);
          mine.memorized = mine.memorized.filter((other) => other !== title);
          if (value === 'Readied') mine.ready.push(title);
          if (value === 'Memorized') mine.memorized.push(title);
        }, 'No');
        select.setAttribute('aria-label', `Keep ${title}`);
        return el('tr', {}, el('td', {}, term(title, `spell ${title}`), el('small', {}, `${domain}, rank ${rank}`)), el('td', {}, String(mana)), el('td', {}, select));
      }))));
}

function gearStep(sheet: Sheet) {
  const weapons = (only: (weapon: Book['weapons'][number]) => boolean) =>
    book.weapons.filter(only).map(({ title, group, damage }) => ({ value: title, label: `${title} (${damage})`, group }));
  const main = book.weapons.find(({ title }) => title === mine.main);
  const hp = el('input', { type: 'number', name: 'hp', min: '1', inputMode: 'numeric', value: mine.hp ? String(mine.hp) : '', placeholder: `${sheet.averageHp} on average` });
  hp.addEventListener('change', () => change(() => (mine.hp = Math.max(0, Math.trunc(hp.valueAsNumber) || 0))));
  return step(sheet.casting.length ? '8. Gear and HP' : '7. Gear and HP', '/mechanics/armory/',
    'The DM decides what a new character can afford. Firearms and enchanted weapons need a [license|License].',
    grid(
      labeled('Armor', pick('armor', mine.armor, book.armor.map(({ title }) => title), (value) => (mine.armor = value), 'None')),
      labeled('Main hand', pick('main', mine.main, weapons(() => true), (value) => {
        mine.main = value;
        if (book.weapons.find(({ title }) => title === value)?.twoHanded) mine.off = '';
      }, 'Nothing')),
      main?.twoHanded
        ? false
        : labeled('Off hand', pick('off', mine.off, [{ value: 'Shield', group: 'Shields' }, ...weapons(({ twoHanded }) => !twoHanded)], (value) => (mine.off = value), 'Nothing')),
      labeled('Also carrying', pick('spare', mine.spare, weapons(() => true), (value) => (mine.spare = value), 'Nothing')),
      labeled('HP', hp),
    ),
    button('Roll HP', () => change(() => {
      mine.hp = sheet.hpDice.reduce((sum, { count, plus }) => sum + plus + Array.from({ length: count }, () => die(4)).reduce((a, b) => a + b), 0);
      say(`Rolled ${mine.hp} HP.`);
    })),
    labeled('Everything else', write('carrying', 1500, 'Rope, two potions, a letter', true)),
    labeled('Notes', write('notes', 1500, 'Backstory, allies, enemies', true)),
  );
}

function showForm(sheet: Sheet) {
  // Rebuilding the form should not lose the reader's place in it.
  const active = document.activeElement?.closest('#form') ? (document.activeElement as HTMLInputElement).name : '';
  at('form').replaceChildren(
    grid(labeled('Name', write('name', 60, 'Unnamed')), labeled('Who they are', write('concept', 120, 'A retired ferry guard'))),
    scoresStep(sheet), backgroundStep(), pointsStep(sheet), skillsStep(sheet), featsStep(sheet), levelsStep(sheet),
    ...[spellsStep(sheet)].filter((part) => !!part), gearStep(sheet),
    button('See the finished sheet', () => look('sheet'), { className: 'go' }),
  );
  if (active) (at('form').querySelector(`[name="${CSS.escape(active)}"]`) as HTMLElement | null)?.focus({ preventScroll: true });
}

// The sheet

const table = (heads: string[], rows: Child[][]) =>
  el('table', { className: 'plain' },
    el('thead', {}, el('tr', {}, ...heads.map((text) => el('th', {}, ...explained(text))))),
    el('tbody', {}, ...rows.map((row) => el('tr', {}, ...row.map((cell) => el('td', {}, cell))))));

function showSheet(sheet: Sheet) {
  const notices = [...sheet.wrong.map((text) => el('li', { className: 'over' }, text)), ...sheet.todo.map((text) => el('li', {}, text))];
  const caster = sheet.casting.length > 0;
  // One With Nature gives Primal a save DC of its own, which is the only one a pure Primal mage needs.
  const primal = sheet.casting.find(({ saveDc }) => saveDc !== sheet.saveDc);
  const alone = primal && sheet.casting.length === 1;
  const boxes: [string, string][] = [
    ['HP', String(sheet.hp)],
    ['AC', String(sheet.ac)],
    ['Speed', `${sheet.speed} ft`],
    ['Proficiency', signed(sheet.proficiency)],
    ...(caster ? ([['Mana', String(sheet.mana)], ['Save DC', String(alone ? primal.saveDc : sheet.saveDc)]] as [string, string][]) : []),
  ];
  const levelsOf = (names: string[]): Child[] => {
    const learned = names.filter((name) => sheet.trained[name] > 0);
    if (!learned.length) return ['None'];
    return learned.flatMap((name, index) => [
      index > 0 && ', ', term(name), ` ${sheet.trained[name]}${sheet.proficient.includes(name) ? ' \u2022' : ''}`,
    ]);
  };
  const spells = [
    ...sheet.cantrips.flatMap(({ taken }) => taken).map((spell) => ({ spell, kept: 'Cantrip' })),
    ...sheet.memorized.map((spell) => ({ spell, kept: 'Memorized' })),
    ...sheet.ready.map((spell) => ({ spell, kept: 'Readied' })),
  ];
  at('sheet').replaceChildren(
    ...(notices.length
      ? [el('details', { className: 'notices', open: sheet.wrong.length > 0 },
          el('summary', {}, sheet.wrong.length ? `${sheet.wrong.length} to fix, ${sheet.todo.length} to look at` : `${sheet.todo.length} left to look at`),
          el('ul', {}, ...notices))]
      : []),
    el('h2', { className: 'who' }, mine.name || 'Unnamed'),
    el('p', { className: 'card-line' }, [`Master Level ${mine.level}`, mine.background, mine.concept].filter(Boolean).join(' \u00b7 ')),
    el('div', { className: 'boxes' }, ...boxes.map(([name, value]) => el('div', {}, el('span', {}, term(name)), el('strong', {}, value)))),
    el('div', { className: 'scores' }, ...attributes.map((name) =>
      el('div', {},
        el('h3', {}, el('span', {}, term(name), ` ${sheet.worn[name]}`), el('span', {}, signed(modifier(sheet.worn[name])))),
        el('ul', {}, ...skillsOf[name].map((skill) =>
          el('li', {}, el('span', {}, term(skill), sheet.proficient.includes(skill) && ' \u2022'), el('span', {}, signed(sheet.totals[skill])))))))),
    el('p', { className: 'hint' }, `A dot marks a proficiency. The bonus is already counted. Spotting does not use it; roll ${signed(sheet.modifiers.Perception)} to spot.`),
    el('p', { className: 'hint' }, sheet.modifiers.Insouciance > 0
      ? `A Short Rest heals ${sheet.modifiers.Insouciance}d8 HP, twice between Long Rests.`
      : 'A Short Rest does not heal, because the Insouciance modifier is not above 0.'),
    el('dl', { className: 'learned' },
      ...([['[Weapon Styles|Weapon Style]', book.styles], ['[Affinities|Affinity]', book.domains], ['[Knowledge Bases|Knowledge Base]', book.knowledge]] as [string, string[]][]).map(
        ([name, tracks]) => el('div', {}, el('dt', {}, ...explained(name)), el('dd', {}, ...levelsOf(tracks)))),
      el('div', {}, el('dt', {}, 'Wearing'), el('dd', {}, [mine.armor || 'No armor', sheet.shield && 'a shield'].filter(Boolean).join(' and ')))),
    ...(sheet.attacks.length
      ? [el('h3', {}, 'Attacks'),
          table(['Weapon', '[Attack|Attack bonus]', '[Combo]', '[Damage]'], sheet.attacks.map(({ weapon, style, bonus, combo, comboBonus, damageBonus }) => [
            el('span', {}, weapon.title, el('small', {}, [style || 'No Style', weapon.ranged && weapon.range].filter(Boolean).join(', '))),
            signed(bonus),
            `${combo} at ${signed(comboBonus)}`,
            el('span', {}, `${weapon.damage}${damageBonus ? ` ${damageBonus < 0 ? '\u2212' : '+'} ${Math.abs(damageBonus)}` : ''}`, el('small', {}, `${weapon.type}, critical on ${weapon.critical}`)),
          ])),
          ...(mine.off && mine.off !== 'Shield' ? [el('p', { className: 'hint' }, 'The damage includes your attribute modifier. Off-hand attacks do not add it.')] : [])]
      : []),
    ...(caster
      ? [el('h3', {}, term('Casting rolls')),
          table(['[Affinity]', '[Incantation]', '[Sigil]', '[Material]', '[Channeling]'], sheet.casting.map(({ domain, level, rolls }) => [el('span', {}, term(domain), ` ${level}`), ...rolls.map(({ bonus }) => signed(bonus))])),
          primal && !alone && el('p', { className: 'hint' }, `One With Nature makes the save DC of Primal spells ${primal.saveDc}.`),
          el('p', { className: 'hint' }, ...explained(`Room for ${sheet.readiedLimit} [Readied] and ${sheet.memorizedLimit} [Memorized]. Any other spell takes an Imagination check at ${signed(sheet.totals.Imagination)}.`)),
          el('h3', {}, 'Spells'),
          table(['Spell', '[Mana]', '[Casting|Casting Element]'], spells.map(({ spell, kept }) => [
            el('span', {}, term(spell.title, `spell ${spell.title}`), el('small', {}, [kept, spell.domain, spell.rank && `rank ${spell.rank}`].filter(Boolean).join(', '))),
            String(spell.mana),
            el('span', {}, spell.casting, el('small', {}, [spell.range, spell.attack && 'against AC', spell.save].filter(Boolean).join(', '))),
          ]))].filter((part) => !!part)
      : []),
    ...(sheet.feats.length
      ? [el('h3', {}, 'Feats'),
          ...sheet.feats.map(({ feat }) =>
            el('div', { className: 'feat-line' },
              el('h4', {}, el('a', { href: feat.href }, feat.title), el('small', {}, [feat.label, feat.when].filter(Boolean).join(' \u00b7 '))),
              el('div', { className: 'rules-text', innerHTML: featText(feat, sheet) }),
              feat.save && el('p', {}, `Save DC = ${feat.save}`)))]
      : []),
    ...(['carrying', 'notes'] as const).flatMap((name) =>
      mine[name].trim() ? [el('h3', {}, name === 'carrying' ? 'Carrying' : 'Notes'), el('p', { className: 'written' }, mine[name])] : []),
  );
}

/** The text of a Feat, with what its levels add up to the one the character has. */
const featText = (feat: BookFeat, sheet: Sheet) =>
  feat.html + feat.more.split(/(?=<h4>)/).filter((part) => {
    const [, name, level] = part.match(/^<h4>(\w+) Level (\d)<\/h4>/) ?? [];
    return !name || sheet.trained[name] >= Number(level);
  }).join('');

// The PDF sheet. What draws it is large, so it only loads when somebody asks for it.

let drawing = false;
async function pdf(kind: 'download' | 'print' | 'blank') {
  if (drawing) return;
  drawing = true;
  // A browser only opens a tab for a click, so the tab opens before the sheet is ready.
  const tab = kind === 'print' ? window.open('', '_blank') : null;
  say('Drawing the sheet.');
  try {
    const { makePdf } = await import('./sheet-pdf');
    const sheet = work(mine, book);
    const made = kind === 'blank' ? undefined : { character: mine, sheet };
    const bytes = await makePdf(made, book, (feat) => featText(feat, sheet), ({ title }) => terms[`spell ${title}`]?.text ?? '', kind === 'print');
    const url = URL.createObjectURL(new Blob([bytes as Uint8Array<ArrayBuffer>], { type: 'application/pdf' }));
    if (tab) tab.location.href = url;
    else {
      const name = kind === 'blank' ? 'Blank character sheet' : (mine.name || 'Unnamed').replace(/[\\/:*?"<>|]/g, '');
      el('a', { href: url, download: `${name}.pdf` }).click();
    }
    setTimeout(() => URL.revokeObjectURL(url), 600000);
    say(tab ? 'The sheet is in a new tab.' : 'Saved the sheet. Its buttons work in Chrome, Firefox and Adobe Acrobat Reader on a computer.');
  } catch (error) {
    console.error(error);
    tab?.close();
    say('The sheet could not be drawn. Reload the page and try again.');
  }
  drawing = false;
}
const pdfButtons = () => [button('Get the PDF sheet', () => pdf('download')), button('Print', () => pdf('print'))];

// The top of the page

function showShelf() {
  if (guest) {
    at('shelf').replaceChildren(
      el('p', { className: 'tip' }, 'This character came from a link. Keep a copy to change it.'),
      button('Keep a copy', () => {
        guest = false;
        mine = { ...mine, id: newId() };
        party.push(mine);
        history.replaceState(null, '', location.pathname);
        save();
        say('Kept in this browser.');
        look('make');
      }, { className: 'go' }),
      ...pdfButtons(),
    );
    return;
  }
  const chosen = el('select', { name: 'character', 'aria-label': 'Character' },
    ...party.map(({ id, name }) => new Option(name || 'Unnamed', id)));
  chosen.value = mine.id;
  chosen.addEventListener('change', () => {
    mine = party.find(({ id }) => id === chosen.value)!;
    save();
    show();
  });
  at('shelf').replaceChildren(
    chosen,
    button('New', () => {
      party.push((mine = blank(newId())));
      save();
      say('Started a new character. The others are still in the list.');
      look('make');
    }),
    button('Copy link', async () => {
      try {
        await navigator.clipboard.writeText(`${location.origin}${location.pathname}#c=${await pack(mine)}`);
        say('Copied. The link holds the character as it is now.');
      } catch {
        say('This browser could not copy the link.');
      }
    }),
    ...pdfButtons(),
    button('Blank sheet', () => pdf('blank')),
    removing
      ? button(`Really delete ${mine.name || 'Unnamed'}?`, () => {
          removing = false;
          party = party.filter((other) => other !== mine);
          if (!party.length) party.push(blank(newId()));
          mine = party[0];
          save();
          say('Deleted.');
          show();
        }, { className: 'danger' })
      : button('Delete', () => {
          removing = true;
          showShelf();
          setTimeout(() => {
            if (removing) {
              removing = false;
              showShelf();
            }
          }, 5000);
        }),
    el('p', { className: 'hint' }, 'Characters are saved only in this browser. Copy a link to move one or to show the DM.'),
  );
}
let removing = false;

function look(next: typeof view) {
  view = next;
  show();
  at('views').scrollIntoView();
}

function show() {
  hideTerm();
  const sheet = work(mine, book);
  showShelf();
  at('maker').dataset.view = view;
  at('views').replaceChildren(
    ...(guest ? [] : (['make', 'sheet'] as const).map((name) =>
      button(name === 'make' ? 'Choices' : sheet.wrong.length ? `Sheet (${sheet.wrong.length} to fix)` : 'Sheet', () => look(name), { 'aria-pressed': String(view === name) }))),
  );
  if (guest) at('form').replaceChildren();
  else showForm(sheet);
  showSheet(sheet);
}

async function open() {
  const packed = location.hash.match(/^#c=(.+)$/)?.[1];
  if (packed) {
    try {
      mine = await unpack(packed);
      guest = true;
      view = 'sheet';
    } catch {
      say('That link is broken, or part of it is missing.');
    }
  }
  show();
}
load();
watchTerms(at('maker'));
window.addEventListener('hashchange', open);
open();
