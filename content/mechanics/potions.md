---
title: Potions
subtitle: Finding things, and putting them in water
order: 15.5
group: Crafting
related:
  - ingredients
  - long-rest
  - domain-feats
  - knowledge-bases
---

A potion is one ingredient that knows what it wants to be, and up to four others that help. This chapter covers finding them and brewing them. The [Alchemy Lab](/mechanics/alchemy-lab/) does the arithmetic, and can go foraging for you. The [Apothecary](/mechanics/apothecary/) has every potion on its shelves, and what each one is brewed from.

## Ingredients

Every [ingredient](/mechanics/ingredients/) has five things worth knowing.

- **Rarity.** Ubiquitous, Common, Rare, Very Rare, Exquisite or Legendary.
- **Core.** What a potion does, if this is what it is built on.
- **Use.** What the ingredient does when it is added to a potion built on something else: Solvation, Augmentation, Attenuation or Combination.
- **Biome.** Where it is found.
- **Knowledge.** The [Knowledge Base](/mechanics/knowledge-bases/) that covers it: Natural for things that live, Arcane for things that have been near magic, and Industrial for things that are dug up, refined or swept off a workshop floor.

There are three ways to get one.

**Forage.** Go out and look, during a Long Rest.

**Buy.** Ubiquitous and Common ingredients are in any market. Rare ones take a proper apothecary, in a proper city. Very Rare ones have to be ordered, through somebody who knows somebody. Exquisite and Legendary ones are not for sale, whatever the person selling them says. Prices are up to the DM.

**Acquire.** Take it from something that was using it, be given it, or find it in a place that has been shut for a long time. This is how most people come by the last two rarities.

## Foraging

Forage is an activity for a [Long Rest](/mechanics/long-rest/). The character chooses one of the three kinds of Knowledge to look with, and searches the biome they are resting in. They do not need any levels in it, though it helps.

**Forage roll = d20 + Perception + Knowledge Base level + proficiency bonus**

The proficiency bonus counts for a character who is proficient in Perception. The total decides how many ingredients they find.

| Forage roll | Ingredients found |
| --- | --- |
| 10 or less | 1 |
| 11 to 15 | 2 |
| 16 to 20 | 3 |
| 21 to 25 | 4 |
| 26 or more | 5 |

Then roll a d100 for each one, and add the Forage roll to it. That is how rare it is.

| d100 + Forage roll | Rarity |
| --- | --- |
| 60 or less | Ubiquitous |
| 61 to 90 | Common |
| 91 to 110 | Rare |
| 111 to 122 | Very Rare |
| 123 to 129 | Exquisite |
| 130 or more | Legendary |

Nobody finds a Legendary ingredient with a Forage roll below 30. It takes somebody who has spent a career looking at the ground.

The biome, the Knowledge and the rarity narrow it down to a short list, and the DM chooses from that, or rolls. If nothing on the list is that rare in that place, take the next rarity down.

## The Recipe

Every potion starts with one ingredient as its **Core**. That ingredient's rarity is the potion's **strength**, and its Core is what the potion does. Its own Use does not matter this time.

Then add **Reagents**. Each one does what its Use says, and its own Core does not matter, unless it is there for Combination.

| Use | What it adds | Brewing DC |
| --- | --- | --- |
| Solvation | The potion makes 4 doses instead of 2 | +2 |
| Augmentation | The potion is one strength higher, up to Legendary | +2 |
| Attenuation | It takes the edge off, and the brewing is easier | -4 |
| Combination | The Reagent's own Core is in the potion too, at the potion's strength | +2 |

There are three limits.

- **One of each.** A potion can have one Reagent for each Use, so four at the most.
- **Nothing cheaper than the Core.** A Reagent has to be at least as rare as the ingredient the potion is built on. Sea salt does not do anything for a dragon scale.
- **Something new.** A Reagent used for Combination has to have a different Core from the potion's own.

Reagents do not have to match the Knowledge or the biome of the Core.

## Brewing

Potion synthesis is Crafting, which is an activity for a [Long Rest](/mechanics/long-rest/). One activity brews one recipe.

**Brewing roll = d20 + Deconstruction + Knowledge Base level + proficiency bonus**

The Knowledge Base is the one that covers the Core. The proficiency bonus counts for a character who is proficient in Deconstruction. A mage with the [Alchemy](/mechanics/domain-feats/#alchemy) Feat adds their Imagination modifier as well, from Transformation level 2.

The DC comes from the ingredient the potion is built on, before any Augmentation, and each Reagent changes it.

| Built on | Brewing DC |
| --- | --- |
| Ubiquitous | 9 |
| Common | 11 |
| Rare | 14 |
| Very Rare | 17 |
| Exquisite | 20 |
| Legendary | 23 |

If the roll fails, there is no potion, and the Reagents are gone. The Core can be saved and tried again, unless the roll missed by 5 or more. Then everything is gone, and so is the pot.

A finished potion keeps until somebody uses it.

## What a Potion Does

The strength of the potion fills in the numbers.

| Strength | Dice | Bonus | Time | Save DC |
| --- | --- | --- | --- | --- |
| Ubiquitous | 1d4 | 1 | five turns | 11 |
| Common | 2d4 | 1 | ten turns | 12 |
| Rare | 4d4 | 2 | an hour | 13 |
| Very Rare | 6d4 | 2 | three hours | 14 |
| Exquisite | 9d4 | 3 | a day | 15 |
| Legendary | 12d4 | 4 | a week | 16 |

The words in italics are the ones to look up.

| Core | What it does | Shelf |
| --- | --- | --- |
| Healing | The drinker regains *dice* HP | Remedies |
| Mana | The drinker regains *dice* mana, up to their usual maximum | Remedies |
| Antidote | It ends one poison or disease in the drinker, if that is no stronger than the potion | Remedies |
| Attribute | The drinker adds *bonus* to every roll with the skills of that attribute, for *time* | Boosts |
| Swiftness | The drinker's move speed is 10 feet higher, for *time* | Getting Around |
| Stoneskin | The drinker has a hardening of *bonus* against Piercing, Slashing and Impact damage, for *time* | Boosts |
| Quiet | The drinker makes no sound, and has advantage on rolls to enter stealth, for *time* | Getting Around |
| Climbing | The drinker can walk on walls and ceilings at their usual speed, for *time* | Getting Around |
| Flight | The drinker gains Flight, at their usual move speed, for a number of turns equal to *dice* | Getting Around |
| Night Sight | The drinker sees in the dark as though it were day, for *time* | Getting Around |
| Water Breathing | The drinker can breathe water as well as air, for *time* | Getting Around |
| Poison | Whoever takes it is dealt *dice* poison damage, or half on a Conditioning save against DC *save* | Under the Counter |
| Volatile | It can be thrown up to 30 feet as an action, and deals *dice* heat damage to every creature within 5 feet of where it lands, or half on a Reaction save against DC *save* | Under the Counter |
| Loose Tongue | For *time*, the drinker has to make a Focus save against DC *save* each time they want to tell a lie | Under the Counter |
| Sleep | Whoever drinks it makes a Conditioning save against DC *save*, or sleeps for *time*. Any damage wakes them | Under the Counter |

Nothing below Very Rare has a Core of Mana. If it were easy to pick up off the ground, somebody would have paved it.

The attribute Cores are named for their attribute: Strength, Dexterity, Constitution, Abstraction, Memory and Willpower.

## Using One

Drinking a potion takes [one action](/mechanics/taking-a-turn/), and so does pouring one into somebody who cannot drink it themselves.

A character can have one potion of each Core working at a time. Another of the same kind takes the place of the first. Healing, Mana and Antidote are over at once, so they never get in the way.

**Poison** does not have to be drunk. It takes an action to put a dose on a weapon, and the next hit with that weapon delivers it.

## An Example

A healer has Moonwort, which is Rare, with a Core of Healing. On its own it makes 2 doses of a Rare potion, at DC 14, and each one restores 4d4 HP.

They add Glass Frog Slime for Solvation, and Widow Cap for Attenuation. Both of those are Rare too, so both of them work. Now there are 4 doses, and the DC is 14 + 2 - 4, which is 12.

Widow Cap is a poison when a potion is built on it. In this one it is only there to keep things calm. It is important to be clear about which is which, and to label the jar.
