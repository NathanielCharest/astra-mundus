// Turns the names of other entries into links, so nobody has to type the links.
import { sorted } from './entries';
import { fold } from './scripts/fold';

/** Names the text uses that are not the title of the page. */
const alsoCalled: Record<string, string[]> = {
  'emperor-of-mankind': ['Emperor'],
  edicts: ['Edict of the Sun', 'Edict of Slumber', 'Edict of Absolution', 'Edict'],
};

interface Name {
  name: string;
  id: string;
  href: string;
}

async function allNames(): Promise<Name[]> {
  const names: Name[] = [];
  for (const section of ['locations', 'factions', 'characters', 'lore', 'events'] as const) {
    for (const { id, data } of await sorted(section)) {
      const short = data.title.replace(/^The /, '');
      // The common spelling of a name like Zhǐyuán zhī Jìng is the name of its file.
      const common = !id.includes('-') && id !== fold(data.title) ? [id[0].toUpperCase() + id.slice(1)] : [];
      for (const name of [short, ...common, ...data.aliases, ...(alsoCalled[id] ?? [])]) names.push({ name, id, href: `/${section}/${id}/` });
    }
  }
  // Longer names first, so "Emperor of Mankind" wins over "Emperor".
  return names.sort((a, b) => b.name.length - a.name.length);
}

// Pages write an apostrophe in one of three ways.
const pattern = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "(?:'|’|&#39;)");
const plainName = (text: string) => text.replace(/’|&#39;/g, "'");

/** Links the first mention of each entry in some HTML. `done` holds the ids that need no link, and gains the ones that got one. */
export async function linkNames(html: string, done: Set<string>) {
  const names = await allNames();
  const find = new RegExp(`(?<![\\p{L}\\p{N}-])(?:${names.map(({ name }) => pattern(name)).join('|')})(?![\\p{L}\\p{N}-])`, 'gu');
  let closed = 0;
  return html
    .split(/(<[^>]+>)/)
    .map((part) => {
      if (part.startsWith('<')) {
        // Nothing inside a link, a heading or the title of a closed section becomes a link.
        const tag = part.match(/^<(\/?)(?:a|h[1-6]|summary)\b/);
        if (tag) closed += tag[1] ? -1 : 1;
        return part;
      }
      if (closed) return part;
      return part.replace(find, (text) => {
        const match = names.find(({ name }) => plainName(name) === plainName(text));
        if (!match || done.has(match.id)) return text;
        done.add(match.id);
        return `<a href="${match.href}">${text}</a>`;
      });
    })
    .join('');
}
