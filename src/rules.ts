// Breaks the rules chapters into sections, for the menu, the search and the Feat finder.
import type { CollectionEntry } from 'astro:content';
import { sorted } from './entries';

export interface RuleSection {
  title: string;
  /** 1 for the chapter itself, then 2 or 3 for its headings. */
  depth: number;
  href: string;
  html: string;
}

export interface Feat {
  title: string;
  kind: string;
  /** The requirement as written in the chapter, or an empty string. */
  requirement: string;
  /** Styles, domains and Knowledge Bases the Feat belongs to. */
  tags: string[];
  /** The level it asks for, or 0 if it names none. */
  level: number;
  href: string;
  html: string;
  /** What higher levels add, for Feats that grow. */
  more: string;
}

export const styles = ['Grace', 'Poise', 'Aggression', 'Defense', 'Studious'];
export const domains = ['Force', 'Primal', 'Divination', 'Transformation', 'Thermal'];
export const knowledge = [
  'Kinesthetic',
  'Natural',
  'Cultural',
  'Arcane',
  'Anatomical',
  'Industrial',
  'Psychological',
];

const entities: Record<string, string> = { amp: '&', lt: '<', gt: '>', quot: '"', '#39': "'", '#x27': "'" };

/** The words of a piece of HTML, without tags. */
export const plain = (html: string) =>
  html
    .replace(/<[^>]+>/g, ' ')
    .replace(/&(amp|lt|gt|quot|#39|#x27);/g, (_, name) => entities[name])
    .replace(/\s+/g, ' ')
    .replace(/ ([.,;:)])/g, '$1')
    .trim();

export function sectionsOf(chapter: CollectionEntry<'mechanics'>): RuleSection[] {
  const page = `/mechanics/${chapter.id}/`;
  const [intro, ...rest] = (chapter.rendered?.html ?? '').split(/(?=<h[23] id=)/);
  return [
    { title: chapter.data.title, depth: 1, href: page, html: intro },
    ...rest.map((part) => {
      const [heading, depth, id, title] = part.match(/^<h([23]) id="([^"]+)"[^>]*>(.*?)<\/h\1>/s)!;
      return {
        title: plain(title),
        depth: Number(depth),
        href: `${page}#${id}`,
        html: part.slice(heading.length).trim(),
      };
    }),
  ];
}

/** The chapters under their menu headings, in reading order. */
export async function chapterGroups() {
  const groups = new Map<string, CollectionEntry<'mechanics'>[]>();
  for (const chapter of await sorted('mechanics')) {
    const { group } = chapter.data;
    groups.set(group, [...(groups.get(group) ?? []), chapter]);
  }
  return [...groups].map(([name, chapters]) => ({ name, chapters }));
}

export async function allFeats(): Promise<Feat[]> {
  const feats: Feat[] = [];
  for (const chapter of await sorted('mechanics')) {
    const depth = chapter.data.featHeading;
    if (!depth) continue;
    const kind = chapter.data.title.replace(/ Feats$/, '');
    let current: Feat | undefined;
    for (const section of sectionsOf(chapter)) {
      if (section.depth > depth && current) {
        // A deeper heading belongs to the Feat above it.
        current.more += `<h3>${section.title}</h3>${section.html}`;
      } else if (section.depth === depth) {
        // The line in italics under the name says what the Feat requires.
        const line = section.html.match(/^<p><em>(.*?)<\/em><\/p>/s);
        const requirement = line ? plain(line[1]) : '';
        const tags = /any style/i.test(requirement)
          ? styles
          : [...styles, ...domains, ...knowledge].filter((tag) =>
              new RegExp(`\\b${tag}\\b`).test(requirement),
            );
        current = {
          title: section.title,
          kind,
          requirement,
          tags,
          level: Number(requirement.match(/level (\d)/)?.[1] ?? 0),
          href: section.href,
          html: line ? section.html.slice(line[0].length) : section.html,
          more: '',
        };
        feats.push(current);
      } else {
        current = undefined;
      }
    }
  }
  return feats;
}
