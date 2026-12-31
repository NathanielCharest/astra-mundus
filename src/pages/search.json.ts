// Everything the search looks through: one item for each wiki entry, and one for each heading.
import { alchemy, potions } from '../alchemy';
import { sorted } from '../entries';
import { allGear } from '../gear';
import { picture } from '../pictures';
import { plain, sectionsOf } from '../rules';

interface Item {
  title: string;
  /** Where it is: a section of the wiki, or the page it belongs to. */
  where: string;
  href: string;
  text: string;
  /** True for a whole page. */
  page?: boolean;
  /** A small picture to show beside it. */
  image?: string;
}

export async function GET() {
  const items: Item[] = [];
  const sections = { locations: 'Location', factions: 'Faction', characters: 'Character', lore: 'Lore', events: 'Event' } as const;
  for (const section of ['locations', 'factions', 'characters', 'lore', 'events'] as const) {
    for (const { id, data, rendered } of await sorted(section)) {
      const image = 'portrait' in data ? data.portrait : 'emblem' in data ? data.emblem : 'image' in data ? data.image : undefined;
      const href = `/${section}/${id}/`;
      const text = [
        data.subtitle,
        data.aliases.join(', '),
        'summary' in data ? data.summary : '',
        plain(rendered?.html ?? ''),
        'notes' in data ? data.notes : '',
      ];
      items.push({ title: data.title, where: sections[section], href, text: text.filter(Boolean).join(' '), page: true, image: picture(image, 160) });
      if ('history' in data) {
        data.history.forEach(({ title, text }, index) =>
          items.push({ title, where: data.title, href: `${href}#event-${index + 1}`, text }),
        );
      }
      if ('eras' in data) {
        data.eras.forEach(({ title, text, moments }, index) =>
          items.push({
            title,
            where: data.title,
            href: `${href}#era-${index + 1}`,
            text: [text, ...moments.flatMap((moment) => [moment.title, moment.text])].join(' '),
          }),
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
  items.push(
    { title: 'Browse all the lore', where: 'Wiki', href: '/explore/', text: 'Every place, faction, person and piece of lore, with filters.', page: true },
    { title: 'Every Recorded Event', where: 'Wiki', href: '/timeline/', text: 'A timeline of all the dated events in the wiki, with filters.', page: true },
  );
  // The Bestiary is locked, so the search only knows that it exists.
  items.push({ title: 'The Bestiary', where: 'Wiki', href: '/bestiary/', text: 'Every enemy, one card each. Locked.', page: true });
  return new Response(JSON.stringify(items), { headers: { 'Content-Type': 'application/json' } });
}
