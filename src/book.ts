// Gathers what a character sheet needs from the chapters: Feats, spells, weapons and armor.
import type { Book } from './character';
import { allGear } from './gear';
import { allFeats, allSpells, channeledLevels, domains, growthLevels, knowledge, plain, styles, type Spell } from './rules';

const diceIn = (text: string) => (text.match(/\d+d\d+/g) ?? []).join('+');
/** The dice a spell rolls when it is cast, what a higher rank adds to them, and the Master Levels that do the same. */
function spellDice({ damage, healing, rank, upcast, growth, elements }: Spell) {
  const dice = diceIn((damage || healing).split(', then ')[0].split(' or ')[0]);
  const add = !dice ? '' : rank ? diceIn(plain(upcast)) : growth && dice;
  return { dice, add, growsAt: !add ? [] : rank && elements.includes('Channeling') ? channeledLevels : growthLevels };
}

export async function readBook(): Promise<Book> {
  const gear = await allGear();
  return {
    styles,
    domains,
    knowledge,
    feats: (await allFeats()).map(({ title, group, label, when, save, requires, growsWith, href, html, more }) => {
      const either = requires.match(/^level (\d) in (.*)$/);
      const needs = either
        ? [{ any: either[2].split(' or '), level: Number(either[1]) }]
        : [...requires.matchAll(/(\w+) level (\d)/g)].map(([, name, level]) => ({ any: [name], level: Number(level) }));
      // A Domain Feat grows with its affinity, so it takes at least one level to have any of it.
      if (growsWith) needs.push({ any: [growsWith], level: 1 });
      return { title, group, label, when, save, needs, href, html, more };
    }),
    spells: (await allSpells()).map((spell) => {
      const { title, domain, rank, mana, elements, casting, reaction, range, target, save, attack, href, upcast } = spell;
      return { title, domain, rank, mana, elements, casting, reaction, range, target, save, attack, href, upcast: plain(upcast), ...spellDice(spell) };
    }),
    weapons: gear.flatMap(({ title, group, styles, type, weapon }) => (weapon ? { title, group, styles, type, ...weapon } : [])),
    armor: gear.flatMap(({ title, armor }) => (armor ? { title, ...armor } : [])),
  };
}
