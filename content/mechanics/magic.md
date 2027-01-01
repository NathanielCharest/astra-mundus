---
title: Magic
subtitle: Domains, mana and casting
order: 14
group: Magic
related:
  - spells
  - force-magic
  - master-levels
  - attributes-and-skills
---

Magic has five domains. A character can have an affinity for any of them. An affinity lets you cast spells from its domain. Each domain also has its own [Domain Feat](/mechanics/domain-feats/), which grows stronger with every level of the affinity.

| Domain | Feat |
| --- | --- |
| Force | Barrier |
| Primal | One With Nature |
| Divination | Foresight |
| Transformation | Alchemy |
| Thermal | Entropy Manipulation |

## The Domains

**Force** magic is the creation of the Emperor of Mankind. With the Barrier Feat, each level of the affinity adds to your Barrier, which is temporary HP.

**Primal** magic was created and refined by the shamans of the continent. Each level adds to the effects of One With Nature.

**Divination** magic is practiced by the clergy. Each level adds to the effects of Foresight.

**Transformation** magic changes matter. Each level adds to the effects of Alchemy.

**Thermal** magic controls heat and energy. Each level adds to the effects of Entropy Manipulation.

## Affinity Levels

Affinities follow the same rules as [Knowledge Bases](/mechanics/knowledge-bases/), but use Abstraction instead of Memory. At character creation, you get points for affinities equal to your Abstraction [reserve](/mechanics/attributes-and-skills/). A reserve of zero or lower gives none. The same points also pay for the Studious [Weapon Style](/mechanics/weapon-styles/).

| Starting level | Total cost |
| --- | --- |
| 1 | 1 point |
| 2 | 3 points |
| 3 | 6 points |

A new character cannot go above level 3. An affinity stops at level 5 until Master Level 10; after that there is no limit. An affinity gains experience through use, and through Practice during a [Long Rest](/mechanics/long-rest/). It does not unlock Research or Invention; only Knowledge Bases do that. An [expertise](/mechanics/master-levels/) can also add a level.

## Spell Ranks

Spells come in five ranks. To cast a spell, you need enough mana and an affinity level in its domain at least as high as its rank.

| Rank | Affinity level needed | Mana cost |
| --- | --- | --- |
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |
| 4 | 4 | 10 |
| 5 | 5 | 15 |

Some Feats lower the cost of a spell. No discount can lower it below 1 mana.

A caster can attempt any spell that meets these requirements. A spell that is not [Readied](#readied-spells) or [Memorized](#memorized-spells) takes an extra check.

Cantrips have no rank and cost no mana. A caster chooses [a number of them](/mechanics/spells/#cantrips) from each domain, up to their affinity level in it. A ranked spell can be **upcast**, which means casting it at a higher rank for a stronger effect. [Spells](/mechanics/spells/) covers both and lists the spells of each domain.

## Readied Spells

At each [Long Rest](/mechanics/long-rest/), a caster chooses their **Readied** spells. They can cast these without a check until the next Long Rest.

**Readied spells = Master Level + Working Recall modifier**

Cantrips never need a check and do not count toward this number. A caster can ready any spell they have the affinity level for, from any domain. Choosing them does not take an activity. Casting a Readied spell does not use it up. If the total is zero or lower, the caster cannot ready any spells.

## Memorized Spells

A **Memorized** spell never needs a check. It does not count as a Readied spell.

Each level in a domain lets a caster memorize one spell from that domain that they can cast. Starting levels count.

**Most spells Memorized = Long Recall modifier**

If there is no room when the caster gains the level, they can choose the spell later, once there is.

A caster can swap one Memorized spell whenever they gain a [Master Level](/mechanics/master-levels/). They can also do it at any time as an easy [Long Term Project](/mechanics/knowledge-bases/#long-term-projects).

## Spontaneous Casting

A caster can still cast a ranked spell that is not Readied or Memorized, if they have the affinity level and the mana. This takes an Imagination check.

**Spontaneous DC = 13 + 2 × spell rank**

| Spell | Spontaneous DC |
| --- | --- |
| Rank 1 | 15 |
| Rank 2 | 17 |
| Rank 3 | 19 |
| Rank 4 | 21 |
| Rank 5 | 23 |

A spell that is [upcast](/mechanics/spells/#upcasting) uses the DC of the rank it is cast at.

The check is d20 + Imagination modifier, plus the proficiency bonus if the caster is proficient in Imagination. It is not a casting roll, so bonuses to casting rolls do not apply. If the spell also needs a [casting roll](#casting-rolls), make that roll afterward.

On a failure, the spell does not happen. The caster loses the actions but keeps the mana and any materials.

A [crystalized spell](/mechanics/domain-feats/#alchemy) never needs the check.

## Casting Elements

Every spell lists its Casting Elements. There are four kinds.

| Casting Element | What the caster does |
| --- | --- |
| Incantation | Speaks the words of the spell |
| Sigil | Makes a sign with the hands |
| Material | Uses up a material specific to the spell |
| Channeling | Holds their focus on the casting |

The spell says whether it needs one of its listed elements or all of them. Casting with one element takes one action. Casting with more than one takes both actions of a [turn](/mechanics/taking-a-turn/). A [smite](/mechanics/spells/#smites) or a [Shield spell](/mechanics/spells/#shields) takes a reaction instead.

## Casting Rolls

Some spells need a casting roll. A spell that needs one lists the DC.

The Casting Element decides which skill the caster rolls.

| Casting Element | Skill |
| --- | --- |
| Incantation | Working Recall (MEM) |
| Sigil | Precision (DEX) |
| Material | Deconstruction (ABS) |
| Channeling | Focus (WIL) |

If a spell needs all of its elements, use the caster's best skill among them.

**d20 + skill modifier + affinity level + proficiency bonus**

Use the affinity for the spell's domain. Add the proficiency bonus if the caster is proficient in casting rolls.

## Save DC

Some spells can be resisted with a saving throw. The target must meet or beat the caster's **save DC**. This is separate from the DC of a casting roll, and the Casting Element does not change it.

**Save DC = 8 + Imagination modifier + proficiency bonus**

Add the proficiency bonus only if the caster is [proficient](/mechanics/proficiency/) in casting rolls. A few Feats list their own save DC.

A caster at Master Level 1 with an Imagination modifier of +3 has a save DC of 12 if they are proficient, and 11 if they are not. At Master Level 5, the proficient one has 13.

## Mana

Every character has a mana pool. At base, it equals their Master Level times their Abstraction reserve.

**Mana = Master Level × Abstraction reserve**

A character at Master Level 3 with an Abstraction reserve of 4 has 12 mana. An Abstraction reserve of zero or lower gives no mana at any level. Some people really are just hopeless.

A [Long Rest](/mechanics/long-rest/) restores all mana.

## Channeling

A caster can channel only one spell at a time. An expert diviner's [Overmind](/mechanics/domain-feats/) can channel a second.

Damage can interrupt a channeled spell. So can certain special actions and spells. The caster resists with a Focus or Insouciance roll. For damage, the DC is 10 plus the damage taken.
