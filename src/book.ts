// Gathers what a character sheet needs from the chapters: Feats, spells, weapons and armor.
import type { Book } from './character';
import { allGear } from './gear';
import { allFeats, allSpells, domains, knowledge, styles } from './rules';

export async function readBook(): Promise<Book> {
  const gear = await allGear();
  return {
    styles,
    domains,
    knowledge,
    feats: (await allFeats()).map(({ title, group, label, when, save, requires, growsWith, href, html }) => {
      const either = requires.match(/^level (\d) in (.*)$/);
      const needs = either
        ? [{ any: either[2].split(' or '), level: Number(either[1]) }]
        : [...requires.matchAll(/(\w+) level (\d)/g)].map(([, name, level]) => ({ any: [name], level: Number(level) }));
      // A Domain Feat grows with its affinity, so it takes at least one level to have any of it.
      if (growsWith) needs.push({ any: [growsWith], level: 1 });
      return { title, group, label, when, save, needs, href, html };
    }),
    spells: (await allSpells()).map(({ title, domain, rank, mana, casting, reaction, range, save, attack, href }) => {
      return { title, domain, rank, mana, casting, reaction, range, save, attack, href };
    }),
    weapons: gear.flatMap(({ title, group, styles, type, weapon }) => (weapon ? { title, group, styles, type, ...weapon } : [])),
    armor: gear.flatMap(({ title, armor }) => (armor ? { title, ...armor } : [])),
  };
}
