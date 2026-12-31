// The originals in public/ are several megabytes each, so pages show smaller copies.
import { existsSync } from 'node:fs';
import { join } from 'node:path';
import { getCollection } from 'astro:content';

const widths = [160, 480, 960] as const;
export type Width = (typeof widths)[number];

/** Where a picture in public/ is on disk. */
export const original = (path: string) => join(process.cwd(), 'public', path);

/** The address of a smaller copy, or undefined if the picture has not been added yet. */
export function picture(path: string | undefined, width: Width) {
  if (!path || !existsSync(original(path))) return undefined;
  return `/pictures/${width}${path.replace(/\.\w+$/, '')}.jpg`;
}

/** Every picture the entries use, at every width. */
export async function allPictures() {
  const [characters, factions, lore, locations] = await Promise.all([
    getCollection('characters'),
    getCollection('factions'),
    getCollection('lore'),
    getCollection('locations'),
  ]);
  const paths = [
    ...characters.map(({ data }) => data.portrait),
    ...factions.map(({ data }) => data.emblem),
    ...lore.map(({ data }) => data.image),
    ...locations.map(({ data }) => data.map?.full),
  ].filter((path): path is string => Boolean(path) && existsSync(original(path!)));
  return [...new Set(paths)].flatMap((path) =>
    widths.map((width) => ({
      params: { width: String(width), file: path.slice(1).replace(/\.\w+$/, '') },
      props: { path, width },
    })),
  );
}
