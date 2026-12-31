# Astra Mundus Wiki

The source of the Astra Mundus wiki. The writing lives in `content/`, and [Astro](https://astro.build) turns it into the finished pages.

| To change | Edit |
| --- | --- |
| A character, location, faction, lore or game mechanics entry | its file in `content/characters`, `content/locations`, `content/factions`, `content/lore` or `content/mechanics` |
| The Locations overview page | `content/world.yaml` |
| The top menu, site name, front page line or footer | `src/site.ts` |
| Colors, fonts and spacing | `src/styles/site.css` for the frame and the rules, `src/styles/wiki.css` for the entries and the front page |
| Pictures and maps | the matching folder in `public/` |

## Adding an entry

Copy an existing file in the same folder and change its contents. The file name becomes the page address, so `content/characters/bann-lothe.md` is `/characters/bann-lothe/`.

The details go between the `---` lines, and the main text goes below them, with a blank line between paragraphs. The entry appears by itself in the side menu, in the search, on the front page and on its section's index page. The one exception is the Locations page, which you list in `content/world.yaml`. In the menu, a location sits under the one named in its `containedBy`.

- **Links to other entries:** in lists such as `affiliations`, `contains` and `members`, write the other entry's file name without `.md`. It becomes a link with that entry's title. A name with no entry yet shows as plain text.
- **Pictures:** put the file in `public/characters`, for example, and refer to it as `/characters/name.png`. Full-size pictures are fine: the build makes smaller copies for the pages. Until the file is there, the page leaves the picture out.
- **Lore sections:** each one shows its DC and stays closed until somebody opens it. The search finds its heading, but never shows its text.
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

**Feats.** The cards in the Feat chapters and the finder at `/mechanics/feats/` are both built from those chapters, so a new Feat appears in both. Put it under the heading of its Style, domain or Knowledge Base, and write it like this:

```md
### Pinning Shot

*Requires Poise level 2. Control. Once per turn. For Rogues.*

Once per turn, when the rogue makes a ranged attack with advantage and hits, the target's move speed is halved until the end of its next turn.

*(A boot, a hem, the loose part of a sleeve.)*
```

The line under the name holds the details, with a period after each: what the Feat requires, what it is good for (`Damage`, `Accuracy`, `Protection`, `Healing`, `Control`, `Movement`, `Teamwork`, `Utility`, or two joined with "and"), when it can be used, and the builds it suits (`Rogues`, `Tacticians`, `Tanks`, `Berserkers`, `Snipers`, `Tinkerers`, `Healers`, `Black Mages`, `Concoctors`, `Bards`). Only what it is good for is always needed; the build stops and names the Feat if that is missing. Use `Works in Aggression or Grace` for a Feat that asks for a Style without a level. A line such as `**Save DC = 10 + Stability modifier**` moves up into the card's details, and the last line, in brackets, is the flavor text. `featHeading` in the chapter's settings says which heading level starts a Feat (2 for `##`, 3 for `###`). A Feat with smaller headings under it, such as Barrier, says `Grows with Force`: its chapter shows it as text, and the finder folds the higher levels away.

**Spells.** The cards in the Spells chapter and the finder at `/mechanics/find-a-spell/` are both built from `content/mechanics/spells.md`. Write a spell like this:

```md
### Shear

*Rank 2. Damage. Incantation and Sigil. A line 30 feet long and 5 feet wide, starting at the caster. Reaction save, half.*

Every creature in the line takes 3d6 Slashing damage.

**Upcast:** +1d6 for each rank.

*("Draw the line once, and draw it cleanly." Judge Galbraith, on sentencing)*
```

The line under the name holds the details, with a period after each. It needs a rank (or `Cantrip`), what the spell is for (`Damage`, `Healing`, `Control`, `Protection`, `Boost`, `Utility`, or two joined with "and") and its Casting Elements. The range, target, `Against AC` and saving throw are there when they apply; without a range, the card says 60 feet. The build stops and names the spell if something is missing. The last line, in brackets, is the flavor text. The cards work out by themselves the Spontaneous DC, from the rank (cantrips have none), and how the dice grow with Master Level, from the spell's own dice and its `**Upcast:**` line.

**Weapons, armor and items.** The Armory at `/mechanics/armory/` is built from the tables in the Weapons, Armor and Elite Weaponry chapters, and from the materials in the Spells chapter. Add a row to one of those tables, and it gets a card. A firearm's `Extends`, and the first word or words of an enchanted weapon's `Nomenclature`, have to name a weapon in the Weapons chapter. Everything needs a `Rarity`: Rare or above for anything in Elite Weaponry, and Uncommon or below for the rest. The build stops and says so if any of that is wrong.

**The character maker.** `/mechanics/character-sheet/` reads its Feats, spells, weapons and armor from the chapters, so new ones appear in it by themselves. The rules it adds up (costs, HP, mana, AC, attack rolls, what each level gives) are written out in `src/character.ts`. If one of those rules changes in a chapter, change it there too. Characters are kept in the player's own browser, and never on the site.

**Ingredients and potions.** The Ingredients page and the Alchemy Lab are built from `content/mechanics/ingredients.md` and the tables in `content/mechanics/potions.md`, so changing a number in a table changes the Lab. The Apothecary is built from the same two chapters: one card for each Core, on the `Shelf` its row names. Put an ingredient under the heading of its rarity, and write it like this:

```md
### Sea Salt

*Natural. Solvation. Core: Antidote. Coast and Desert.*

*(It keeps the fish, and it keeps the fisherman.)*
```

The line under the name holds its Knowledge (`Natural`, `Arcane`, `Industrial`), its Use (`Solvation`, `Augmentation`, `Attenuation`, `Combination`), its Core, and its biomes last. A new Core needs a row in the Potions chapter first, where the words in italics (*dice*, *bonus*, *time*, *save*) are filled in by the strength of the potion. The build stops and names the ingredient if something does not fit.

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
