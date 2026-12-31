// Everything the search looks through: one item for each wiki entry, and one for each heading.
import { alchemy, potions } from '../alchemy';
import { allEnemies } from '../enemies';
import { sorted } from '../entries';
import { allGear } from '../gear';
import { plain, sectionsOf } from '../rules';

interface Item {
  title: string;
  /** Where it is: a section of the wiki, or the page it belongs to. */
  where: string;
  href: string;
  text: string;
  /** True for a whole page. */
  page?: boolean;
}

export async function GET() {
  const items: Item[] = [];
  const sections = { locations: 'Location', factions: 'Faction', characters: 'Character', lore: 'Lore' } as const;
  for (const section of ['locations', 'factions', 'characters', 'lore'] as const) {
    for (const { id, data, rendered } of await sorted(section)) {
      const href = `/${section}/${id}/`;
      const text = [
        data.subtitle,
        'summary' in data ? data.summary : '',
        plain(rendered?.html ?? ''),
        'notes' in data ? data.notes : '',
      ];
      items.push({ title: data.title, where: sections[section], href, text: text.filter(Boolean).join(' '), page: true });
      if ('history' in data) {
        data.history.forEach(({ title, text }, index) =>
          items.push({ title, where: data.title, href: `${href}#event-${index + 1}`, text }),
        );
      }
      // Secrets stay behind their DC: the search finds the heading, and never shows the text.
      if ('sections' in data) {
        data.sections.forEach(({ title, dc }, index) =>
          items.push({ title, where: data.title, href: `${href}#section-${index + 1}`, text: `Behind a DC ${dc}.` }),
        );
      }
    }
  }
  for (const chapter of await sorted('mechanics')) {
    for (const { title, depth, href, html } of sectionsOf(chapter)) {
      items.push({
        title,
        where: depth === 1 ? 'Rules' : `Rules: ${chapter.data.title}`,
        href,
        text: plain(html),
        ...(depth === 1 && { page: true }),
      });
    }
  }
  // Weapons, armor and materials are rows in tables, so they need results of their own.
  for (const { id, title, line, facts } of await allGear()) {
    items.push({
      title,
      where: 'The Armory',
      href: `/mechanics/armory/#${id}`,
      text: plain(`${line}. ${facts.filter(([, value]) => value).map(([name, value]) => `${name}: ${value}`).join('. ')}.`),
    });
  }
  for (const { id, title, effect, brews } of potions(await alchemy())) {
    const from = brews.flatMap(({ from }) => from.map(({ title }) => title)).join(', ');
    items.push({ title, where: 'The Apothecary', href: `/mechanics/apothecary/#${id}`, text: plain(`${effect}. Brewed on ${from}.`) });
  }
  for (const { id, title, faction, role, level, description, names } of await allEnemies()) {
    const text = `${faction}. ${role}, Master Level ${level}. ${description} ${names.join(', ')}.`;
    items.push({ title, where: 'The Bestiary', href: `/mechanics/bestiary/#${id}`, text });
  }
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
