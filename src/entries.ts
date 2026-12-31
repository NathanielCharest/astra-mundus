import { getCollection, type CollectionEntry } from 'astro:content';

export type Section = 'characters' | 'locations' | 'factions' | 'lore' | 'events' | 'mechanics';

/** All entries of a section, in the order index pages list them. */
export async function sorted<S extends Section>(section: S): Promise<CollectionEntry<S>[]> {
  const entries = (await getCollection(section)) as CollectionEntry<S>[];
  // Events go in the order they happened.
  const start = (entry: CollectionEntry<S>) => ('date' in entry.data ? parseInt(entry.data.date) : 0);
  return entries.sort((a, b) =>
    start(a) - start(b) ||
    (a.data.order === b.data.order
      ? a.data.title.localeCompare(b.data.title)
      : a.data.order - b.data.order),
  );
}

/** Routes for a section's detail pages. */
export async function entryPaths<S extends Section>(section: S) {
  return (await sorted(section)).map((entry) => ({ params: { slug: entry.id }, props: { entry } }));
}

/** The page an entry name refers to, or undefined if no entry has that name. */
export async function findEntry(name: string) {
  for (const section of ['locations', 'characters', 'factions', 'lore', 'events', 'mechanics'] as const) {
    const entry = (await getCollection(section)).find((e) => e.id === name);
    if (entry) return { title: entry.data.title, href: `/${section}/${entry.id}/` };
  }
}
