// Turns the names of other entries into links, so nobody has to type the links.
import { fold } from './scripts/fold';
import { allEntries, type WikiEntry } from './wiki';

/** Names the text uses that are not the title of the page. An entry can also list its own, as `aliases`. */
const alsoCalled: Record<string, string[]> = {
  'emperor-of-mankind': ['Emperor'],
  edicts: ['Edict of the Sun', 'Edict of Slumber', 'Edict of Absolution', 'Edict'],
};

interface Name {
  name: string;
  id: string;
  href: string;
}

async function readNames(): Promise<Name[]> {
  const names = new Map<string, Name>();
  for (const { id, collection, data } of await allEntries()) {
    // The common spelling of a name like Zhǐyuán zhī Jìng is the name of its file.
    const common = !id.includes('-') && id !== fold(data.title) ? [id[0].toUpperCase() + id.slice(1)] : [];
    for (const name of new Set([data.title, ...common, ...data.aliases, ...(alsoCalled[id] ?? [])].map((name) => name.replace(/^The /, '')))) {
      const other = names.get(plainName(name));
      if (other) console.warn(`[links] Both ${other.id} and ${id} are called "${name}". It links to ${other.id}.`);
      else names.set(plainName(name), { name, id, href: `/${collection}/${id}/` });
    }
  }
  // Longer names first, so "Emperor of Mankind" wins over "Emperor".
  return [...names.values()].sort((a, b) => b.name.length - a.name.length);
}

// Pages write an apostrophe in one of three ways.
const pattern = (name: string) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/['’]/g, "(?:'|’|&#39;)");
const plainName = (text: string) => text.replace(/’|&#39;/g, "'");

async function prepare() {
  const names = await readNames();
  return {
    find: new RegExp(`(?<![\\p{L}\\p{N}-])(?:${names.map(({ name }) => pattern(name)).join('|')})(?![\\p{L}\\p{N}-])`, 'gu'),
    byName: new Map(names.map((name) => [plainName(name.name), name])),
  };
}
// The names are the same for every page of a build. While previewing, an edit can change them.
let kept: ReturnType<typeof prepare> | undefined;
const ready = () => (import.meta.env.DEV ? prepare() : (kept ??= prepare()));

/** Links the first mention of each entry in some HTML. `done` holds the ids that need no link, and gains the ones that got one. */
export async function linkNames(html: string, done: Set<string>) {
  const { find, byName } = await ready();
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
        const match = byName.get(plainName(text));
        if (!match || done.has(match.id)) return text;
        done.add(match.id);
        return `<a href="${match.href}">${text}</a>`;
      });
    })
    .join('');
}

/** What anybody can read on an entry's page. The sections behind a DC are not in it. */
export function openText({ data, rendered }: WikiEntry) {
  return [
    'summary' in data ? data.summary : '',
    rendered?.html ?? '',
    'notes' in data ? data.notes : '',
    ...('history' in data ? data.history.flatMap(({ title, text }) => [title, text]) : []),
    ...('eras' in data ? data.eras.flatMap(({ title, text, moments }) => [title, text, ...moments.flatMap((moment) => [moment.title, moment.text])]) : []),
  ]
    .filter(Boolean)
    .join(' \n');
}

async function readMentions() {
  const { find, byName } = await ready();
  return new Map(
    (await allEntries()).map((entry) => [
      entry.id,
      new Set([...openText(entry).matchAll(find)].map(([text]) => byName.get(plainName(text))!.id)),
    ]),
  );
}
let read: ReturnType<typeof readMentions> | undefined;
/** The entries that each entry names in its open text. */
export const mentions = () => (import.meta.env.DEV ? readMentions() : (read ??= readMentions()));

/** The entry that goes by this name, if there is one. */
export const whoIs = async (name: string) => (await ready()).byName.get(plainName(name).replace(/^The /, ''));
