---
title: Spells
subtitle: Cantrips and ranked spells for each domain
spellHeading: 3
order: 15
group: Magic
related:
  - magic
  - domain-feats
  - attack-rolls
---

This chapter lists the spells of the five domains. [Magic](/mechanics/magic/) explains ranks, mana, Readied spells, Casting Elements and casting rolls.

## Damage by Domain

Each domain deals its own types of damage.

| Domain | Damage types |
| --- | --- |
| Force | Piercing, Slashing, Impact |
| Primal | Lightning, cold, necrotic |
| Divination | Psychic |
| Transformation | Necrotic, heat |
| Thermal | Cold, heat, lightning |

## Reading a Spell

Every spell has a card. The top line gives its rank and purpose: damage, healing, control, protection, boost or utility. The line in brackets at the bottom is flavor text and has no effect on the rules.

- **Elements.** "Or" means the caster needs one of them; the spell takes one action. "And" means the caster needs all of them; the spell takes both actions.
- **Spontaneous.** The DC of the Imagination check to cast a ranked spell that is not [Readied or Memorized](/mechanics/magic/#readied-spells). Upcasting adds 2 to the DC for each rank.
- **Against AC.** The caster makes a casting roll against the target's [AC](/mechanics/armor/). The spell hits if the roll meets or beats the AC. A natural 20 is a [critical hit](/mechanics/attack-rolls/) and doubles the spell's damage dice.
- **Saves.** The target makes the listed saving throw. The [save DC](/mechanics/magic/#save-dc) is 8 + the caster's Imagination modifier, plus their proficiency bonus if they are proficient in casting rolls. "Half" means a successful save halves the damage, rounded down; otherwise a successful save avoids the spell entirely.
- **Range.** A spell reaches 60 feet unless it says otherwise. "Touch" means the caster must be able to touch the target.
- **Healing.** A spell cannot raise a creature above its full HP. Healing also stops a creature from [bleeding out](/mechanics/health/).
- **Stacking.** Two spells that add to the same number, such as AC or damage, do not stack. Use the higher bonus.
- **Smite.** The spell is cast as a reaction to a melee hit. See [Smites](#smites).

## Smites

A smite is a ranked spell that the caster adds to a melee attack. Each domain has one at rank 1.

| Domain | Smite |
| --- | --- |
| Force | [Kinetic Strike](#kinetic-strike) |
| Primal | [Vampirism](#vampirism) |
| Divination | [Twisting Smite](#twisting-smite) |
| Transformation | [Corrosive Touch](#corrosive-touch) |
| Thermal | [Burning Smite](#burning-smite) |

When the caster hits a creature with a melee weapon, they can use their [reaction](/mechanics/taking-a-turn/#reactions) to cast a smite on it. They decide after they see that the attack hit, and before they roll damage. A smite can be cast during the caster's own turn, even in the middle of a full attack combo.

- **It always lands.** The attack has already hit, so the smite needs no casting roll. Only Kinetic Strike allows a saving throw, against the launch.
- **It is separate from the weapon's damage.** A critical hit does not double the smite's dice, and the [attribute modifier](/mechanics/attack-rolls/#damage) is not added to them.
- **It follows the usual rules for spells.** It costs mana, can be upcast, and grows with Master Level. If it is not [Readied or Memorized](/mechanics/magic/#readied-spells), it takes the Spontaneous check. On a failure, the caster loses the reaction but keeps the mana.
- **In a weapon.** A smite held in a [spell capacitor](/mechanics/elite-weaponry/#weapons-with-a-spell-capacitor) can only be released on a hit.

A caster who smites on their own turn has no reaction left to parry or dodge with until their next turn.

## Cantrips

A cantrip costs no mana and has no rank. It needs an affinity level of 1 in its domain. It never needs a check and does not have to be [Readied](/mechanics/magic/#readied-spells). It cannot be upcast. Instead, its damage dice grow with the caster's [Master Level](/mechanics/master-levels/).

| Master Level | Cantrip dice |
| --- | --- |
| 1 to 4 | 1d4 |
| 5 to 8 | 2d4 |
| 9 to 12 | 3d4 |
| 13 to 16 | 4d4 |
| 17 and up | 5d4 |

## Upcasting

A caster can cast a spell at a higher rank. They pay the mana cost of the higher rank and need the affinity level for it. Every ranked spell lists what it gains for each rank above its own. An upcast spell counts as a spell of the higher rank.

For example, Spike of Will is rank 1 and deals 2d6. Cast at rank 3, it costs 6 mana and deals 4d6.

## Growing with the Caster

Ranked spells also grow with Master Level, so low ranks stay useful. At Master Levels 5, 9, 13 and 17, a ranked spell that rolls damage or healing dice gains the extra dice that one rank of upcasting would give it. This costs no mana, and it stacks with upcasting. Only the dice grow; pushes, ranges and numbers of targets do not.

A channeled spell rolls its dice every turn, so it grows only at Master Levels 9 and 17.

| Master Level | Most ranked spells | Channeled spells |
| --- | --- | --- |
| 5 | +1 rank's dice | |
| 9 | +2 ranks' dice | +1 rank's dice |
| 13 | +3 ranks' dice | +1 rank's dice |
| 17 | +4 ranks' dice | +2 ranks' dice |

At Master Level 9, Spike of Will costs 1 mana and deals 4d6. Cast at rank 3, it costs 6 mana and deals 6d6. Each spell's card lists its own dice.

## Force

*Piercing, Slashing, Impact*

Force magic uses telekinesis to strike, push and hold.

{{ spells: Force }}

## Primal

*Lightning, cold, necrotic*

Primal magic calls on weather, winter, growth and rot.

{{ spells: Primal }}

## Divination

*Psychic*

Divination magic reads minds, damages them and controls them.

{{ spells: Divination }}

## Transformation

*Necrotic, heat*

Transformation magic changes one material into another. It works like chemistry.

{{ spells: Transformation }}

## Thermal

*Cold, heat, lightning*

Thermal magic moves heat and energy from one place to another.

{{ spells: Thermal }}
