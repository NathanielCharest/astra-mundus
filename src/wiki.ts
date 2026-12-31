// How the wiki's entries hang together: the menu, the trail above a page, and what mentions what.
import type { CollectionEntry } from 'astro:content';
import { sorted, type Section } from './entries';
import { mentions } from './links';

export interface Link {
  title: string;
  href: string;
}
export interface Branch extends Link {
  children: Branch[];
}

/** The sections of the wiki. The menus, the search, Explore and the links in the text all go through this list. */
export const kinds = [
  { section: 'locations', name: 'Locations', one: 'Location', href: '/world/' },
  { section: 'factions', name: 'Factions', one: 'Faction', href: '/factions/' },
  { section: 'characters', name: 'Characters', one: 'Character', href: '/characters/' },
  { section: 'events', name: 'Events', one: 'Event', href: '/events/' },
  { section: 'lore', name: 'Lore', one: 'Lore', href: '/lore/' },
] as const;
export type WikiSection = (typeof kinds)[number]['section'];
export type WikiEntry = CollectionEntry<WikiSection>;

/** Every entry of the wiki, in the order of the menu. */
export async function allEntries(): Promise<WikiEntry[]> {
  return (await Promise.all(kinds.map(({ section }) => sorted(section) as Promise<WikiEntry[]>))).flat();
}

/** What a section's menu and index page list: its own entries, and the ones of other sections that belong there too. */
export async function listed(section: WikiSection): Promise<WikiEntry[]> {
  const own = (await sorted(section)) as WikiEntry[];
  return [...own, ...(await allEntries()).filter(({ data }) => (data.alsoIn as string[]).includes(section))];
}

/** The picture that stands for an entry, if it names one. */
export function imageOf({ data }: WikiEntry) {
  if ('portrait' in data) return data.portrait;
  if ('emblem' in data) return data.emblem;
  if ('image' in data) return data.image;
  if ('map' in data) return data.map?.full;
}

type Place = CollectionEntry<'locations'>;

/** The location this one is inside, if either of them says so. */
function parentOf(place: Place, places: Place[]) {
  return places.find(
    (other) =>
      other.id !== place.id &&
      (place.data.containedBy.includes(other.id) || other.data.contains.includes(place.id)),
  );
}

/** The locations as a tree, continents first. */
export async function locationTree(): Promise<Branch[]> {
  const places = await sorted('locations');
  const under = (parent?: Place): Branch[] =>
    places
      .filter((place) => parentOf(place, places)?.id === parent?.id)
      .map((place) => ({ title: place.data.title, href: `/locations/${place.id}/`, children: under(place) }));
  return under();
}

/** The locations around this one, from the largest down. */
export async function locationTrail(place: Place): Promise<Link[]> {
  const places = await sorted('locations');
  const trail: Link[] = [];
  const seen = new Set([place.id]);
  for (let up = parentOf(place, places); up && !seen.has(up.id); up = parentOf(up, places)) {
    seen.add(up.id);
    trail.unshift({ title: up.data.title, href: `/locations/${up.id}/` });
  }
  return trail;
}

/** Characters are listed by faction once there are more than this. */
const most = 14;
/** Events are a list in order, which stays easy to follow for longer. Past this, they are listed by century. */
const mostEvents = 24;

function groupOf({ data }: WikiEntry, count: number) {
  if ('faction' in data && count > most) return data.faction;
  if ('date' in data && count > mostEvents) {
    const century = Math.floor(-parseInt(data.date) / 100) * 100;
    return century > 0 ? `${century} years ago` : 'The last 100 years';
  }
  return '';
}

export interface Group {
  /** Empty for a section short enough to be one list. */
  name: string;
  entries: Branch[];
}

/** The wiki's own menu: every entry, under its section. */
export async function wikiMenu() {
  const menu: { name: string; href: string; count: number; groups: Group[] }[] = [];
  for (const { section, name, href } of kinds) {
    const entries = await listed(section);
    const branch = ({ id, collection, data }: WikiEntry): Branch => ({ title: data.title, href: `/${collection}/${id}/`, children: [] });
    const groups = new Map<string, Branch[]>();
    if (section === 'locations') groups.set('', await locationTree());
    else {
      for (const entry of entries) {
        const group = groupOf(entry, entries.length);
        groups.set(group, [...(groups.get(group) ?? []), branch(entry)]);
      }
    }
    menu.push({ name, href, count: entries.length, groups: [...groups].map(([name, entries]) => ({ name, entries })) });
  }
  // Its entries are locked, so the menu does not name them.
  menu.push({ name: 'Bestiary', href: '/bestiary/', count: 0, groups: [] });
  return menu;
}

/** The names of other entries that an entry lists. */
export function named(entry: CollectionEntry<Section>): string[] {
  const { data } = entry;
  return [
    ...('affiliations' in data ? data.affiliations : []),
    ...('members' in data ? data.members : []),
    ...('locations' in data ? data.locations : []),
    ...('containedBy' in data ? data.containedBy : []),
    ...('contains' in data ? data.contains : []),
    ...('related' in data ? data.related : []),
  ];
}

/** Pages that list this entry or name it in their text, other than the ones it lists itself. */
export async function mentionedBy(entry: CollectionEntry<Section>): Promise<Link[]> {
  const own = named(entry);
  const inText = await mentions();
  const others = [...(await allEntries()), ...(await sorted('mechanics'))];
  return others
    .filter((other) => other.id !== entry.id && !own.includes(other.id))
    .filter((other) => named(other).includes(entry.id) || inText.get(other.id)?.has(entry.id))
    .map(({ id, collection, data }) => ({ title: data.title, href: `/${collection}/${id}/` }));
}
