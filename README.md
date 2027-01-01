# Astra Mundus Wiki

The source of the Astra Mundus wiki. The writing lives in `content/`, and [Astro](https://astro.build) turns it into the finished pages.

## Editing without touching the files

[Pages CMS](https://app.pagescms.org) shows everything here as forms. Sign in with GitHub and open this repository. Pick an inventory, tap an entry, change it and save. Each save goes to the `main` branch, so it is published. The forms are described in `.pages.yml`.

Each wiki page has a link to its own form near the top, such as **Edit this page**. A page that gathers many things, such as Find a Feat, links to the list of them instead. Anybody can see the links, but the forms only open for somebody who has access to this repository. `src/edit.ts` decides where each link goes, so a new section or inventory needs a line there and a form in `.pages.yml`.

A form does not save if a value is of the wrong kind. When you edit by hand, put a single year in quotes, as in `date: '-104'`, because the forms expect text there.

## Where things are

| To change | Edit |
| --- | --- |
| A character, location, faction, lore, event or game mechanics entry | its file in `content/characters`, `content/locations`, `content/factions`, `content/lore`, `content/events` or `content/mechanics` |
| A weapon, firearm, enchanted weapon, suit of armor, item, ingredient, spell, Feat or enemy | its file in `content/inventory` |
| The Locations overview page | `content/world.yaml` |
| The top menu, site name, front page line or footer | `src/site.ts` |
| Colors, fonts and spacing | `src/styles/site.css` for the frame and the rules, `src/styles/wiki.css` for the entries and the front page |
| Which names in the lore become links | `src/links.ts`. Titles link by themselves; add other names to `alsoCalled` |
| The skyline, ferns and street lamps | `tools/draw-art.mjs`, which draws the files in `public/art/`. Run `node tools/draw-art.mjs` after a change |
| Pictures and maps | the matching folder in `public/` |

## Adding an entry

Copy an existing file in the same folder and change its contents. The file name becomes the page address, so `content/characters/bann-lothe.md` is `/characters/bann-lothe/`.

The details go between the `---` lines, and the main text goes below them, with a blank line between paragraphs. The entry appears by itself in the side menu, in the search, on the front page and on its section's index page. The one exception is the Locations page, which you list in `content/world.yaml`. In the menu, a location sits under the one named in its `containedBy`.

- **Links to other entries:** in lists such as `affiliations`, `contains` and `members`, write the other entry's file name without `.md`. It becomes a link with that entry's title. A name with no entry yet shows as plain text.
- **Pictures:** put the file in `public/characters`, for example, and refer to it as `/characters/name.png`. Full-size pictures are fine: the build makes smaller copies for the pages. Until the file is there, the page leaves the picture out.
- **Lore sections:** each one shows its DC and stays closed until somebody opens it. The search finds its heading, but never shows its text.
- **The Grand Timeline:** `content/lore/grand-timeline.md` holds the great movements under `eras`, each with its `moments`. An optional `mark`, such as `The Third Kingdom`, shows as a label. The Every Recorded Event page fills itself from the `history` of locations and factions, so keep the dates in both the same.
- **Events:** each file in `content/events` is one event, with a `date` written like the histories: `-104`, or `-300 to -250`. They are listed in the order they happened. An event does not add itself to the Grand Timeline; there, a moment links to its page with `page: file-name`.
- **Placeholders:** `stub: true` marks a page as unfinished, and `unwritten` lists what it still needs. The page shows both. When you have written it, delete the two of them.
- **Other names:** `aliases` lists other names the text uses, such as `King Luc`, so that those become links too, and the search finds them.
- **Two sections:** `alsoIn: [factions]` (or `[lore]`) also lists an entry in the menu and on the index page of that section. The Imperial Judiciary has its page under Lore and is listed with the factions.
- **Finding things:** a new entry appears in the menu, the search, Explore and the front page by itself. Long lists fold into groups. A new section needs a line in `kinds` in `src/wiki.ts`.
- **Portraits** are optional.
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

`group` is the menu heading the chapter goes under: `Characters`, `Combat`, `Health and Rest`, `Magic`, `Crafting`, `Feats` or `Example Builds`. A page in `Example Builds` starts with a note that it is only one way to do it.

### Inventories

Each folder in `content/inventory` is one inventory, and each file in it is one thing: `content/inventory/weapons/longbow.yaml` is the Longbow. To add one by hand, copy a file and change it. The file name does not matter, but two things in an inventory cannot share a `name`.

A chapter shows part of an inventory with a line of its own, such as `{{ weapons: Ranged }}` or `{{ feats: Grace }}`. The build replaces it with the table or the cards. The finders, the Armory, the Alchemy Lab, the Apothecary, the character maker and the search all follow.

The order is worked out: weapons by average damage, armor by Base AC, spells by rank, Feats by the level they require, and then by name.

The build checks every file. If something is wrong, it stops, says which file and what to fix, and leaves the live site as it was.

- **Weapons** go under their `group`. `range` is in feet, and only ranged weapons have one.
- **Firearms** name the bow they extend. The damage, range, Styles and number of hands are worked out from the bow and the `kind`. The model number has to fit the code in the Elite Weaponry chapter.
- **Enchanted weapons** name a weapon and either a Feat or a spell. The charges come from the spell's rank. The model number has to fit here too.
- **Items** are for anything else worth listing. They show in the Armory once there is one.
- **Rarity:** weapons and armor are Uncommon or below; firearms and enchanted weapons are Rare or above.
- **Ingredients** need a `core` that has a row in the Potions chapter. For a new Core, add the row first, then add the name to the list of Cores in `.pages.yml`. The words in italics in that row (*dice*, *bonus*, *time*, *save*) are filled in by the strength of the potion.
- **Spells:** `rank` is 0 for a cantrip. With `allElements`, the caster needs every element; without it, any one. `reaction` is for spells cast as one: `Smite` for a melee hit, `Shield` for being attacked. The card works out the mana, the Spontaneous DC and how the dice grow, so a damage spell has to name its dice and damage type together (`2d6 Slashing`), and a ranked spell with dice needs dice in its `upcast`.
- **Feats** go under the heading in `section`, which also decides their chapter. `requires` is written like `Grace level 1`, `Aggression level 1 and Primal level 2` or `level 2 in Poise or Defense`. A line such as `**Save DC = 10 + Stability modifier**` in the rules moves up into the card's details.

- **Enemies** are the cards in the Bestiary. Write only the scores, skill points, training, gear, Feats and spells; the card works out the rest with the same math as the character maker. `skills` and `training` are lines such as `Precision 1` or `Grace 2`. `feats`, `spells` and `carries` use names from the other inventories. A potion in `carries` uses its name in the Apothecary, such as `Potion of Healing`, and needs a `strength`. `Crystal of Fogbank`, or any other ranked spell, is a spell stored in a crystal. `rank` is the enemy's place in its faction, from 1. `powers` are for what no Feat, spell or item covers; `proposed: true` marks one that goes beyond the rules and is not decided yet. `boss: 4` gives an enemy four times its HP.

Links to a spell or a Feat use its name, so renaming one breaks the links that chapters have to it.

**Domain Feats** are too long for a card, so they stay in `content/mechanics/domain-feats.md`. `featHeading` in the chapter's settings says which heading level starts a Feat.

**The character maker.** `/mechanics/character-sheet/` and the Bestiary read their Feats, spells, weapons and armor from the inventories. The rules behind them (costs, HP, mana, AC, attack rolls, what each level gives) are written out in `src/character.ts`. If one of those rules changes in a chapter, change it there too. Characters are kept in the player's own browser, and never on the site.

**The PDF sheet.** `src/scripts/sheet-pdf.ts` draws it, and `src/scripts/sheet-macros.js` is what its buttons do. Everything is made in the player's browser. The buttons read the fields of the sheet, so they follow whatever the player types over. They know a few rules of their own, such as mana costs, recharging a Barrier and death checks, so a change to one of those rules goes there too. The buttons need a PDF reader that runs scripts: Chrome, Firefox or Adobe Acrobat Reader on a computer. Elsewhere, such as on a phone, the sheet can still be filled in and printed.

Underlined words in the character maker open a short explanation, by mouse, tap or keyboard. Skills, attributes, backgrounds, Styles, domains, Knowledge Bases and spells take theirs from the chapters, so editing the chapter changes the explanation. The others, such as HP or Expertise, are written in `src/terms.ts`.

## Passwords

The Bestiary is locked. The build scrambles each faction's cards, and the right password opens them in the reader's browser. The passwords are in an Actions secret named `WIKI_PASSWORDS`, one on each line:

```
DM: a long phrase only the DM knows
Name of a Faction: a long phrase the players can earn
```

- The `DM` line is required, and opens everything. A faction with no line opens only with the DM's password.
- A password needs at least 12 characters. A phrase of four or more unrelated words is much safer than a short one, because anybody can download the page and guess as often as they like. Capitals and extra spaces make no difference.
- After changing the secret, run **Publish to Neocities** again. Old passwords stop working on the new page, but nobody can be made to forget what they have read.
- Without the secret, the page shows no enemies at all.
- An item with `secret: true` stays out of the Armory and the search, and shows only on the cards that carry it. Feats, spells and weapons are always public.
- This only locks the website. Whoever can open this repository can read everything in it, so the repository has to be private for the lock to mean anything.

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
