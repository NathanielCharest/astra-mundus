import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const entries = (name: string) => glob({ pattern: '*.md', base: `./content/${name}` });

// Names of other entries, or plain text for things without a page yet.
const refs = z.array(z.string()).default([]);

const base = z.object({
  title: z.string(),
  subtitle: z.string(),
  // Position in index pages. Entries without one come last, alphabetically.
  order: z.number().default(Infinity),
});

const history = z
  .array(z.object({ title: z.string(), date: z.coerce.string(), text: z.string() }))
  .default([]);

export const collections = {
  characters: defineCollection({
    loader: entries('characters'),
    schema: base.extend({
      faction: z.string(),
      portrait: z.string(),
      affiliations: refs,
      summary: z.string(),
      notes: z.string().optional(),
    }),
  }),
  locations: defineCollection({
    loader: entries('locations'),
    schema: base.extend({
      map: z.object({ full: z.string(), thumb: z.string() }).optional(),
      containedBy: refs,
      contains: refs,
      notes: z.string().optional(),
      history,
    }),
  }),
  factions: defineCollection({
    loader: entries('factions'),
    schema: base.extend({
      emblem: z.string(),
      members: refs,
      locations: refs,
      notes: z.string().optional(),
      history,
    }),
  }),
  lore: defineCollection({
    loader: entries('lore'),
    schema: base.extend({
      image: z.string().optional(),
      caption: z.string().optional(),
      affiliations: refs,
      sections: z
        .array(z.object({ title: z.string(), dc: z.number(), text: z.string() }))
        .default([]),
    }),
  }),
  mechanics: defineCollection({
    loader: entries('mechanics'),
    schema: base.extend({
      // The heading this chapter sits under in the rules menu.
      group: z.enum(['Characters', 'Combat', 'Health and Rest', 'Magic', 'Crafting', 'Feats', 'Example Builds']),
      // For chapters of Feats: the heading level (2 or 3) that starts each Feat.
      featHeading: z.number().optional(),
      // For chapters of spells: the heading level that starts each spell.
      spellHeading: z.number().optional(),
      // For the chapter of ingredients: the heading level that starts each ingredient.
      ingredientHeading: z.number().optional(),
      related: refs,
    }),
  }),
};
