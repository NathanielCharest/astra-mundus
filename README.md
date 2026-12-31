# Astra Mundus Wiki

The source of the Astra Mundus wiki. The writing lives in `content/`, and [Astro](https://astro.build) turns it into the finished pages.

| To change | Edit |
| --- | --- |
| A character, location, faction, lore or game mechanics entry | its file in `content/characters`, `content/locations`, `content/factions`, `content/lore` or `content/mechanics` |
| The Locations overview page | `content/world.yaml` |
| The menu, site name or footer | `src/site.ts` |
| Colors, fonts and spacing | `src/styles/global.css`, or `src/styles/rules.css` for the game mechanics pages |
| Pictures and maps | the matching folder in `public/` |

## Adding an entry

Copy an existing file in the same folder and change its contents. The file name becomes the page address, so `content/characters/bann-lothe.md` is `/characters/bann-lothe/`.

The details go between the `---` lines, and the main text goes below them, with a blank line between paragraphs. The entry appears on its section's index page by itself, except for locations, which you also list in `content/world.yaml`.

- **Links to other entries:** in lists such as `affiliations`, `contains` and `members`, write the other entry's file name without `.md`. It becomes a link with that entry's title. A name with no entry yet shows as plain text.
- **Pictures:** put the file in `public/characters`, for example, and refer to it as `/characters/name.png`.
- **Order:** `order` sets the position on index pages. Entries without it come last, alphabetically.
- **Long text:** after `>-`, keep the text on the next line, indented as in the existing files.

### Game mechanics

Each file in `content/mechanics` is one chapter of the rules. It needs a title and subtitle, and `order` sets its place in the reading order. The rules go below the second `---` in [Markdown](https://www.markdownguide.org/basic-syntax/), so they can use headings, lists and tables. The `##` and `###` headings show in the menu while the chapter is open, and the search finds each one by itself. `related` is optional and lists other entries by file name.

```md
---
title: Name of the mechanic
subtitle: A short description for the index
order: 1
group: Combat
related:
  - force-magic
---

The rules, in plain paragraphs.

## A heading

| Column | Column |
| --- | --- |
| Cell | Cell |
```

`group` is the menu heading the chapter goes under: `Characters`, `Combat`, `Health and Rest`, `Magic` or `Feats`.

**Feats.** The Feat finder at `/mechanics/feats/` is built from the Feat chapters, so a new Feat appears there by itself. In those chapters, `featHeading` says which heading level starts a Feat (2 for `##`, 3 for `###`). Write what the Feat requires in italics right under its name, such as `*Requires Poise level 1.*`; the filters read the Style, domain or Knowledge Base and the level from that line.

## Building

With [Node.js](https://nodejs.org) 22.23.4 or later:

```sh
npm install
npm run dev     # preview while you edit
npm run build   # write the finished site to dist/
```

## Publishing

Every change to the `main` branch is built and published to Neocities by `.github/workflows/publish.yml`. It needs the site's Neocities API key, saved in the repository settings as an Actions secret named `NEOCITIES_API_TOKEN`. To see whether a change was published, or to publish again, open **Publish to Neocities** on the repository's Actions tab.

Publishing adds and updates files but never deletes any. If you remove or rename an entry, delete its old page in the Neocities dashboard.
