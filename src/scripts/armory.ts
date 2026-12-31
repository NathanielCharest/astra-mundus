// The two extras in the Armory: reading a model number, and trying armor on.
const search = document.querySelector<HTMLInputElement>('#filters [name=q]')!;
const filters = document.querySelector<HTMLFormElement>('#filters')!;
const decoded = document.querySelector<HTMLElement>('#decoded')!;
const none = document.querySelector<HTMLElement>('#none')!;

/** Explains a model number that is not in the Armory, by the rules in the Elite Weaponry chapter. */
function decode() {
  const [, letters, digits] = search.value.trim().match(/^(h[a-z])[\s-]?(\d{1,3})$/i) ?? [];
  const model = letters && `${letters.toUpperCase()}-${Number(digits)}`;
  decoded.hidden = !model || !!document.getElementById(model.toLowerCase());
  if (decoded.hidden) return;
  none.hidden = true;
  const number = Number(digits);
  const power = number % 2 === 1;
  const die = (number - (power ? 1 : 0)) % 8 || 8;
  const [title, line, text] = [...decoded.children] as HTMLElement[];
  title.textContent = model!;
  if (die === 2 || number < 4) {
    line.textContent = 'Forgery';
    text.textContent =
      'No die has two sides, so this is not a real model number. Somebody has paid a great deal of money for a very convincing pipe.';
  } else {
    line.textContent = `Not on the register · ${power ? 'Power' : 'Burst'}`;
    text.textContent =
      `The number is a real one: 1d${die} if it takes one hand and 2d${die} if it takes two, ` +
      (power ? 'with bigger dice than the bow it extends.' : 'with 1 more attack in a full attack combo.') +
      ' The Trade Union says it has never made one.';
  }
}
// The finder shows its own message first, so this has to come after it.
for (const event of ['input', 'reset']) filters.addEventListener(event, () => setTimeout(decode));
decode();

const fitting = document.querySelector<HTMLFormElement>('#fitting')!;
const unarmored = document.querySelector<HTMLElement>('#unarmored')!;
const suits = [...document.querySelectorAll<HTMLElement>('[data-base]')];
const field = (name: string) => fitting.elements.namedItem(name) as HTMLInputElement;

/** Shows the AC each suit gives, by the rules in the Armor chapter. */
function fit() {
  const strength = field('str').valueAsNumber;
  const dexterity = field('dex').valueAsNumber;
  const points = field('nim').valueAsNumber || 0;
  const ready = strength > 0 && dexterity > 0;
  const nimbleness = Math.floor((dexterity - 10) / 2) + points;
  const bare = 8 + nimbleness;
  const worn = suits.map(({ dataset }) => {
    const spare = strength - Number(dataset.rating);
    return { spare, ac: Number(dataset.base) + Math.max(0, Math.min(nimbleness, spare)) };
  });
  const best = Math.max(bare, ...worn.filter(({ spare }) => spare >= 0).map(({ ac }) => ac));
  unarmored.textContent = ready ? `Without armor: AC ${bare}${bare === best ? ', which is as good as it gets for you' : ''}` : '';
  suits.forEach((suit, index) => {
    const note = suit.querySelector<HTMLElement>('.on-you')!;
    const { spare, ac } = worn[index];
    note.hidden = !ready;
    note.classList.toggle('best', ac === best && spare >= 0);
    if (spare < 0) {
      note.textContent = `On you: AC ${ac}, but your Dexterity drops to ${dexterity + 2 * spare} while you wear it`;
    } else {
      note.textContent = `On you: AC ${ac}, or ${ac + 2} with a shield${ac === best ? '. Your best fit' : ''}`;
    }
  });
}
fitting.addEventListener('input', fit);
fitting.addEventListener('submit', (event) => event.preventDefault());
fit();
export {};
