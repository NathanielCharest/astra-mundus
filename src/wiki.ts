// How the wiki's entries hang together: the menu, the trail above a page, and what mentions what.
import type { CollectionEntry } from 'astro:content';
import { allEnemies } from './enemies';
import { sorted, type Section } from './entries';

export interface Link {
  title: string;
  href: string;
}
export interface Branch extends Link {
  children: Branch[];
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

/** The wiki's own menu: every entry, under its section. */
export async function wikiMenu() {
  const flat = async (section: Section): Promise<Branch[]> =>
    (await sorted(section)).map(({ id, data }) => ({ title: data.title, href: `/${section}/${id}/`, children: [] }));
  return [
    { name: 'Locations', href: '/world/', entries: await locationTree() },
    { name: 'Factions', href: '/factions/', entries: await flat('factions') },
    { name: 'Characters', href: '/characters/', entries: await flat('characters') },
    { name: 'Lore', href: '/lore/', entries: await flat('lore') },
    {
      name: 'Bestiary',
      href: '/bestiary/',
      entries: (await allEnemies()).map(({ id, title }) => ({ title, href: `/bestiary/#${id}`, children: [] })),
    },
  ];
}

/** The names of other entries that an entry lists. */
function named(entry: CollectionEntry<Section>): string[] {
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

/** Pages that list this entry, other than the ones it lists itself. */
export async function mentionedBy(entry: CollectionEntry<Section>): Promise<Link[]> {
  const own = named(entry);
  const found: Link[] = [];
  for (const section of ['characters', 'factions', 'locations', 'lore', 'mechanics'] as const) {
    for (const other of await sorted(section)) {
      if (other.id !== entry.id && named(other).includes(entry.id) && !own.includes(other.id)) {
        found.push({ title: other.data.title, href: `/${section}/${other.id}/` });
      }
    }
  }
  return found;
}
