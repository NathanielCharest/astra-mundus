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

A potion is made from one main ingredient and up to four others. This chapter covers how to find ingredients and brew them. The [Alchemy Lab](/mechanics/alchemy-lab/) does the math and can roll your foraging. The [Apothecary](/mechanics/apothecary/) lists every potion and what it is brewed from.

## Ingredients

Every [ingredient](/mechanics/ingredients/) has five traits.

- **Rarity.** Ubiquitous, Common, Uncommon, Rare, Very Rare, Exquisite or Legendary.
- **Core.** What the potion does if this is its main ingredient.
- **Use.** What the ingredient does when added to another potion: Solvation, Augmentation, Attenuation or Combination.
- **Biome.** Where it is found.
- **Knowledge.** The [Knowledge Base](/mechanics/knowledge-bases/) that covers it. Natural covers living things; Arcane covers magical things; Industrial covers mined and refined materials.

There are three ways to get ingredients.

**Forage.** Search for them during a Long Rest.

**Buy.** Any market sells Ubiquitous and Common ingredients. A city apothecary sells Uncommon ones. Rare and Very Rare ones must be ordered through the right contact. Exquisite and Legendary ones are not for sale. The DM sets the prices.

**Acquire.** Harvest them, receive them as a gift, or find them while exploring. Most Exquisite and Legendary ingredients come this way.

## Foraging

Forage is an activity for a [Long Rest](/mechanics/long-rest/). The character searches the biome they are resting in. They choose Natural, Arcane or Industrial. They do not need any levels in it.

**Forage roll = d20 + Perception + Knowledge Base level + proficiency bonus**

Add the proficiency bonus if the character is proficient in Perception. The total decides how many ingredients they find.

| Forage roll | Ingredients found |
| --- | --- |
| 10 or less | 1 |
| 11 to 15 | 2 |
| 16 to 20 | 3 |
| 21 to 25 | 4 |
| 26 or more | 5 |

Then roll a d100 for each ingredient and add the Forage roll. This decides its rarity.

| d100 + Forage roll | Rarity |
| --- | --- |
| 60 or less | Ubiquitous |
| 61 to 90 | Common |
| 91 to 110 | Uncommon |
| 111 to 122 | Rare |
| 123 to 129 | Very Rare |
| 130 or more | Exquisite |

An Exquisite ingredient takes a Forage roll of at least 30.

The biome, the Knowledge Base and the rarity give a short list of ingredients. The DM chooses from the list or rolls. If the list is empty, use the next rarity down.

### Legendary Finds

No Forage roll is high enough for a Legendary ingredient. Instead, each time a character forages, they make one more roll for it.

Roll a d100. On a 99 or 100, roll it again and add the Forage bonus: Perception, the Knowledge Base level and any proficiency bonus. If the total is 100 or more, they also find the Legendary ingredient of the Knowledge Base they chose. It can turn up in any biome. A second roll of 100 always succeeds.

The base rate is 1 in 5,000. Each +1 of the bonus adds the same chance again.

| Forage bonus | Chance on each trip |
| --- | --- |
| +0 or less | 1 in 5,000 |
| +4 | 1 in 1,000 |
| +8 | 1 in 556 |
| +12 | 1 in 385 |
| +15 | 1 in 313 |

## The Recipe

Every potion starts with one ingredient as its **Core**. That ingredient's rarity sets the potion's **strength**. Its Core decides what the potion does. Ignore its Use.

Then add **Reagents**. Each one does what its Use says. Ignore its Core, unless its Use is Combination.

| Use | What it adds | Brewing DC |
| --- | --- | --- |
| Solvation | The potion makes 4 doses instead of 2 | +2 |
| Augmentation | The potion is one strength higher, up to Exquisite | +2 |
| Attenuation | The potion is easier to brew | -4 |
| Combination | The potion also gains the Reagent's Core, at the potion's strength | +2 |

There are three limits.

- **One of each.** A potion can have one Reagent for each Use, for a maximum of four.
- **Nothing more common than the Core.** A Reagent must be at least as rare as the Core ingredient.
- **No repeated Core.** A Reagent used for Combination must have a different Core from the potion.

Reagents do not have to match the Knowledge Base or biome of the Core.

## Brewing

Potion synthesis is Crafting, which is an activity for a [Long Rest](/mechanics/long-rest/). One activity brews one recipe.

**Brewing roll = d20 + Deconstruction + Knowledge Base level + proficiency bonus**

Use the Knowledge Base that covers the Core. Add the proficiency bonus if the character is proficient in Deconstruction. From Transformation level 2, a mage with the [Alchemy](/mechanics/domain-feats/#alchemy) Feat also adds their Imagination modifier.

The rarity of the Core ingredient sets the DC, before any Augmentation. Each Reagent then changes it.

| Built on | Brewing DC |
| --- | --- |
| Ubiquitous | 9 |
| Common | 11 |
| Uncommon | 14 |
| Rare | 17 |
| Very Rare | 20 |
| Exquisite | 23 |
| Legendary | 30 |

If the roll fails, there is no potion and the Reagents are lost. The Core ingredient can be used again. If the roll misses by 5 or more, the Core ingredient and the pot are lost too.

A finished potion does not expire.

## What a Potion Does

The potion's strength sets its numbers.

| Strength | Dice | Bonus | Time | Save DC |
| --- | --- | --- | --- | --- |
| Ubiquitous | 1d4 | 1 | five turns | 11 |
| Common | 2d4 | 1 | ten turns | 12 |
| Uncommon | 4d4 | 2 | an hour | 13 |
| Rare | 6d4 | 2 | three hours | 14 |
| Very Rare | 9d4 | 3 | a day | 15 |
| Exquisite | 12d4 | 4 | a week | 16 |
| Legendary | 20d4 | 5 | a year | 18 |

Look up the words in italics in the table above.

| Core | What it does | Shelf |
| --- | --- | --- |
| Healing | The drinker regains *dice* HP | Remedies |
| Mana | The drinker regains *dice* mana, up to their usual maximum | Remedies |
| Antidote | Ends one poison or disease in the drinker, if it is no stronger than the potion | Remedies |
| Attribute | The drinker adds *bonus* to every roll with the skills of that attribute, for *time* | Boosts |
| Swiftness | The drinker's move speed is 10 feet higher, for *time* | Getting Around |
| Stoneskin | The drinker has a hardening of *bonus* against Piercing, Slashing and Impact damage, for *time* | Boosts |
| Quiet | The drinker makes no sound, and has advantage on rolls to enter stealth, for *time* | Getting Around |
| Climbing | The drinker can walk on walls and ceilings at their usual speed, for *time* | Getting Around |
| Flight | The drinker gains Flight, at their usual move speed, for a number of turns equal to *dice* | Getting Around |
| Night Sight | The drinker sees in the dark as if it were day, for *time* | Getting Around |
| Water Breathing | The drinker can breathe water as well as air, for *time* | Getting Around |
| Poison | The target takes *dice* poison damage, or half on a Conditioning save against DC *save* | Under the Counter |
| Volatile | It can be thrown up to 30 feet as an action, and deals *dice* heat damage to every creature within 5 feet of where it lands, or half on a Reaction save against DC *save* | Under the Counter |
| Loose Tongue | For *time*, the drinker must make a Focus save against DC *save* each time they try to lie | Under the Counter |
| Sleep | The drinker makes a Conditioning save against DC *save*. On a failure, they sleep for *time*. Any damage wakes them | Under the Counter |

Nothing below Very Rare has a Core of Mana. Only a Legendary Core makes a Legendary potion.

The attribute Cores are named for their attribute: Strength, Dexterity, Constitution, Abstraction, Memory and Willpower.

## Using One

Drinking a potion takes [one action](/mechanics/taking-a-turn/). So does giving one to someone who cannot drink it themselves.

A character can have one potion of each Core active at a time. A second one replaces the first. Healing, Mana and Antidote take effect at once, so this limit does not apply to them.

**Poison** can also go on a weapon. It takes an action to apply a dose. The next hit with that weapon delivers it.

## An Example

A healer has Moonwort, which is Uncommon and has a Core of Healing. On its own, it makes 2 doses of an Uncommon potion at DC 14. Each dose restores 4d4 HP.

They add Glass Frog Slime for Solvation, and Widow Cap for Attenuation. Both are Uncommon, so both work. The potion now makes 4 doses, and the DC is 14 + 2 - 4 = 12.

Widow Cap has a Core of Poison, but a Reagent's Core does not count here. The potion is safe to drink.
