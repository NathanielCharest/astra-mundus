// The Alchemy Lab: foraging and brewing, by the numbers in the Potions chapter.
import type { Alchemy, Ingredient } from '../alchemy';
import { potionName } from '../potion-name';

const data: Alchemy = JSON.parse(document.querySelector('#alchemy')!.textContent!);
const { ingredients, strengths, cores, uses, finds, rarities, legendary } = data;
const top = strengths.length - 1;
const die = (sides: number) => 1 + Math.floor(Math.random() * sides);
/** The last step of a ladder that a total reaches. The first step has no lower limit. */
const step = (ladder: (number | null)[], total: number) => ladder.filter((lowest) => lowest === null || total >= lowest).length - 1;
const control = (form: HTMLFormElement, name: string) => form.elements.namedItem(name) as HTMLInputElement | HTMLSelectElement;
const number = (form: HTMLFormElement, name: string) => Math.trunc(Number(control(form, name).value)) || 0;
const signed = (value: number) => (value < 0 ? `- ${-value}` : `+ ${value}`);
const slug = (text: string) => text.toLowerCase().replaceAll(' ', '-');

function make<K extends keyof HTMLElementTagNameMap>(tag: K, text = '', className = '') {
  const element = document.createElement(tag);
  element.textContent = text;
  element.className = className;
  return element;
}

// Foraging

const forage = document.querySelector<HTMLFormElement>('#forage-form')!;
const found = document.querySelector<HTMLElement>('#found')!;
const copy = document.querySelector<HTMLButtonElement>('#copy')!;
let list = '';

const growing = (biome: string, field: string) =>
  ingredients.filter((item) => item.field === field && item.biomes.includes(biome));

/** Some kinds of Knowledge have nothing to look for in some places. */
function limitFields() {
  const field = control(forage, 'field') as HTMLSelectElement;
  for (const option of field.options) option.disabled = !growing(control(forage, 'biome').value, option.value).length;
  if (field.selectedOptions[0]?.disabled) field.value = [...field.options].find((option) => !option.disabled)!.value;
}

function goForaging() {
  const biome = control(forage, 'biome').value;
  const field = control(forage, 'field').value;
  const bonus = number(forage, 'bonus');
  const given = number(forage, 'roll');
  const roll = given >= 1 && given <= 20 ? given : die(20);
  const total = roll + bonus;
  const here = growing(biome, field);
  const haul = new Map<Ingredient, number>();
  const amount = step(finds, total) + 1;
  for (let find = 0; find < amount; find++) {
    // Where nothing that rare grows, take the next rarity down.
    const rarity = step(rarities, die(100) + total);
    const best = Math.max(...here.map((item) => item.rarity).filter((other) => other <= rarity));
    const choices = here.filter((item) => item.rarity === best);
    const item = choices[die(choices.length) - 1];
    haul.set(item, (haul.get(item) ?? 0) + 1);
  }
  // Something Legendary comes on top of the rest, whatever the biome. Each point of the bonus adds the base rate again.
  if (die(legendary) <= 1 + Math.max(0, bonus)) {
    const legends = ingredients.filter((item) => item.field === field && item.rarity === top);
    haul.set(legends[die(legends.length) - 1], 1);
  }
  const sorted = [...haul].sort(([a], [b]) => b.rarity - a.rarity);
  const cards = make('div', '', 'cards');
  for (const [item, count] of sorted) {
    const card = make('div', '', `card ${slug(strengths[item.rarity].name)}`);
    const title = make('h3');
    const link = make('a', item.title);
    link.href = `/mechanics/ingredients/#${item.id}`;
    title.append(link, count > 1 ? ` \u00d7 ${count}` : '');
    const use = make('button', 'Build a potion on it');
    use.type = 'button';
    use.addEventListener('click', () => {
      control(bench, 'core').value = item.id;
      brew();
      document.querySelector('#bench')!.scrollIntoView();
    });
    card.append(title, make('p', `${strengths[item.rarity].name} \u00b7 ${item.core} \u00b7 ${item.use}`, 'card-line'), use);
    cards.append(card);
  }
  const summary = `${roll} ${signed(bonus)} = ${total}. ${amount} ${amount === 1 ? 'find' : 'finds'}, ${biome}, ${field}.`;
  found.replaceChildren(make('p', summary, 'haul'), cards);
  list = [
    `Foraged: ${summary}`,
    ...sorted.map(([item, count]) => `${count} \u00d7 ${item.title} (${strengths[item.rarity].name}, ${item.core}, ${item.use})`),
  ].join('\n');
  copy.hidden = false;
  copy.textContent = 'Copy the list';
}
forage.addEventListener('input', limitFields);
forage.addEventListener('submit', (event) => {
  event.preventDefault();
  goForaging();
});
copy.addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText(list);
    copy.textContent = 'Copied';
  } catch {
    copy.textContent = 'Could not copy';
  }
});
limitFields();

// Brewing

const bench = document.querySelector<HTMLFormElement>('#bench-form')!;
const potion = document.querySelector<HTMLElement>('#potion')!;
const byId = (id: string) => ingredients.find((item) => item.id === id);

for (const [rarity, { name }] of strengths.entries()) {
  const group = make('optgroup');
  group.label = name;
  for (const item of ingredients.filter((other) => other.rarity === rarity)) {
    group.append(new Option(`${item.title} (${item.core})`, item.id));
  }
  control(bench, 'core').append(group);
}

/** Lists the Reagents that work with a Core, and keeps the one that was chosen if it still does. */
function shelve(core: Ingredient, use: string, wanted: string) {
  const select = control(bench, slug(use)) as HTMLSelectElement;
  const fits = ingredients.filter(
    (item) => item.use === use && item.rarity >= core.rarity && (use !== 'Combination' || item.core !== core.core),
  );
  select.replaceChildren(
    new Option('None', ''),
    ...fits.map((item) => new Option(use === 'Combination' ? `${item.title} (${item.core})` : item.title, item.id)),
  );
  select.value = fits.some((item) => item.id === wanted) ? wanted : '';
  return byId(select.value);
}

function brew(wanted?: URLSearchParams) {
  const core = byId(control(bench, 'core').value) ?? ingredients[0];
  const reagents = Object.keys(uses).flatMap(
    (use) => shelve(core, use, wanted ? (wanted.get(slug(use)) ?? '') : control(bench, slug(use)).value) ?? [],
  );
  const has = (use: string) => reagents.find((item) => item.use === use);
  const rank = Math.max(core.rarity, Math.min(core.rarity + (has('Augmentation') ? 1 : 0), top - 1));
  const strength = strengths[rank];
  const kinds = [core.core, has('Combination')?.core ?? []].flat();
  const dc = reagents.reduce((sum, item) => sum + uses[item.use].dc, strengths[core.rarity].dc);
  const bonus = number(bench, 'skill');
  const chance = Math.max(0, Math.min(20, 21 - (dc - bonus))) * 5;

  potion.className = `card potion ${slug(strength.name)}`;
  const details = make('dl');
  for (const [term, value] of [
    ['Doses', has('Solvation') ? '4' : '2'],
    ['Brewing DC', String(dc)],
    ['Your chance', `${chance}%`],
    ['Knowledge', core.field],
  ]) {
    const row = make('div');
    row.append(make('dt', term), make('dd', value));
    details.append(row);
  }
  const text = make('div', '', 'rules-text');
  for (const kind of kinds) {
    const line = make('p');
    line.innerHTML =
      cores[kind].replace(
        /<em>(dice|bonus|time|save)<\/em>/g,
        (_, word: 'dice' | 'bonus' | 'time' | 'save') => `<strong>${strength[word]}</strong>`,
      ) + '.';
    text.append(line);
  }
  if (has('Augmentation') && rank === core.rarity) {
    text.append(make('p', `This potion is already ${strength.name}. Augmentation only makes it harder to brew.`));
  }
  potion.replaceChildren(
    make('h3', `${strength.name} ${potionName(kinds)}`),
    make('p', [core, ...reagents].map((item) => item.title).join(' + '), 'card-line'),
    details,
    text,
  );
  // Keep the recipe in the address, so it can be shared.
  const params = new URLSearchParams({ core: core.id });
  for (const item of reagents) params.set(slug(item.use), item.id);
  if (bonus) params.set('skill', String(bonus));
  if (wanted === undefined) history.replaceState(null, '', `?${params}${location.hash}`);
}

const shared = new URLSearchParams(location.search);
control(bench, 'core').value = byId(shared.get('core') ?? '')?.id ?? 'fresh-herbs';
control(bench, 'skill').value = shared.get('skill') ?? '';
brew(shared);
bench.addEventListener('input', () => brew());
bench.addEventListener('submit', (event) => event.preventDefault());
