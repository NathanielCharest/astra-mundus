import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';
import { chapters, filled } from './inventory';

const entries = (name: string) => glob({ pattern: '*.md', base: `./content/${name}` });

// Names of other entries, or plain text for things without a page yet.
const refs = z.array(z.string()).default([]);

// A form saves an empty field as an empty value, which counts as leaving it out.
const tidy = <T extends z.ZodType>(schema: T) => z.preprocess(filled, schema);

const base = z.object({
  title: z.string(),
  subtitle: z.string(),
  // Other names for it. The search finds them, and they become links in the text of other pages.
  aliases: refs,
  // Other sections whose menu and index page also list it, such as an order that has its page under Lore.
  alsoIn: z.array(z.enum(['locations', 'factions', 'characters', 'lore', 'events'])).default([]),
  // Position in index pages. Entries without one come last, alphabetically.
  order: z.number().default(Infinity),
  // A placeholder: the page says so, and lists what is still to be written.
  stub: z.boolean().default(false),
  unwritten: refs,
});

const history = z
  .array(z.object({ title: z.string(), date: z.coerce.string(), text: z.string() }))
  .default([]);

export const collections = {
  characters: defineCollection({
    loader: entries('characters'),
    schema: tidy(
      base.extend({
        faction: z.string(),
        portrait: z.string().optional(),
        affiliations: refs,
        summary: z.string(),
        notes: z.string().optional(),
      }),
    ),
  }),
  locations: defineCollection({
    loader: entries('locations'),
    schema: tidy(
      base.extend({
        map: z.object({ full: z.string() }).optional(),
        containedBy: refs,
        contains: refs,
        notes: z.string().optional(),
        history,
      }),
    ),
  }),
  events: defineCollection({
    loader: entries('events'),
    schema: tidy(
      base.extend({
        // One year or a span, such as -104 or -300 to -250. The present is 0.
        date: z.coerce.string().regex(/^-?\d+( to -?\d+)?$/),
        mark: z.string().optional(),
        affiliations: refs,
      }),
    ),
  }),
  factions: defineCollection({
    loader: entries('factions'),
    schema: tidy(
      base.extend({
        emblem: z.string(),
        members: refs,
        locations: refs,
        notes: z.string().optional(),
        history,
      }),
    ),
  }),
  lore: defineCollection({
    loader: entries('lore'),
    schema: tidy(
      base.extend({
        image: z.string().optional(),
        caption: z.string().optional(),
        affiliations: refs,
        // For a timeline: the great movements, each with its moments.
        eras: z
          .array(
            z.object({
              title: z.string(),
              date: z.coerce.string(),
              text: z.string(),
              moments: z
                .array(z.object({ title: z.string(), date: z.coerce.string(), text: z.string(), mark: z.string().optional(), page: z.string().optional() }))
                .default([]),
            }),
          )
          .default([]),
        sections: z
          .array(z.object({ title: z.string(), dc: z.number(), text: z.string() }))
          .default([]),
      }),
    ),
  }),
  mechanics: defineCollection({
    loader: chapters(),
    schema: tidy(
      base.extend({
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
    ),
  }),
};
