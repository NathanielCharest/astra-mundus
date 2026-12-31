---
title: Magic
subtitle: Five domains, and an affinity for each
order: 14
group: Magic
related:
  - spells
  - force-magic
  - master-levels
  - attributes-and-skills
---

Magic has five domains, and a character can have an affinity for any of them. An affinity lets you cast spells from its domain. Each domain also has a Feat of its own; if you have chosen that Feat, every level of the affinity makes it stronger. [Domain Feats](/mechanics/domain-feats/) describes them.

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

**Transformation** magic adds to the effects of Alchemy with each level.

**Thermal** magic adds to the effects of Entropy Manipulation with each level.

## Affinity Levels

Affinities follow the same rules as [Knowledge Bases](/mechanics/knowledge-bases/), with Abstraction in the place of Memory. At character creation, you have points to spend on affinities equal to your Abstraction [reserve](/mechanics/attributes-and-skills/). If the reserve is zero or lower, Abstraction gives you none. The same points also pay for the Studious [Weapon Style](/mechanics/weapon-styles/).

| Starting level | Total cost |
| --- | --- |
| 1 | 1 point |
| 2 | 3 points |
| 3 | 6 points |

Level 3 is as high as a new character can go, and an affinity stops at level 5 until Master Level 10, when the limit comes off. After creation, an affinity gains experience by being used, and by Practice during a [Long Rest](/mechanics/long-rest/). What a Knowledge Base unlocks at each level, such as Research, belongs to Knowledge Bases alone. An [expertise](/mechanics/master-levels/) can also add a level.

## Spell Ranks

Spells come in five ranks. To cast a spell, you need an affinity level in its domain at least as high as its rank, and enough mana to pay for it.

| Rank | Affinity level needed | Mana cost |
| --- | --- | --- |
| 1 | 1 | 1 |
| 2 | 2 | 3 |
| 3 | 3 | 6 |
| 4 | 4 | 10 |
| 5 | 5 | 15 |

Some Feats lower what a spell costs. No discount can take a spell below 1 mana.

A caster can attempt any spell they meet these terms for. Whether it comes easily depends on whether they had it [ready](#readied-spells).

Below the ranks are cantrips, which cost no mana at all. A ranked spell can also be **upcast**, which means casting it at a higher rank for more effect. [Spells](/mechanics/spells/) covers both, and lists the first spells of each domain.

## Readied Spells

At each [Long Rest](/mechanics/long-rest/), a caster chooses the spells they will keep close at hand until the next one. These are their **Readied** spells, and they are cast without a check.

**Readied spells = Master Level + Working Recall modifier**

Cantrips never need a check, so they do not need a place here. The rest can be any spells the caster has the affinity level for, from any domain, and choosing them does not take an activity. A Readied spell is not used up by casting it. A total of zero or lower readies nothing.

## Memorized Spells

Some spells are never put down. A **Memorized** spell is always cast without a check, and does not take up a place among the Readied ones.

Each level a caster has in a domain lets them add one spell from that domain to their Memorized list, as long as they could cast it. The levels they start with count.

**Most spells Memorized = Long Recall modifier**

If there is no room when the level comes, the choice waits until there is.

A caster can change one Memorized spell for another whenever they gain a [Master Level](/mechanics/master-levels/), or at any other time as an easy [Long Term Project](/mechanics/knowledge-bases/#long-term-projects).

## Spontaneous Casting

A ranked spell that is neither Readied nor Memorized can still be cast, if the caster has the affinity level and the mana. They have to put it together on the spot, with an Imagination check.

**Spontaneous DC = 13 + 2 × spell rank**

| Spell | Spontaneous DC |
| --- | --- |
| Rank 1 | 15 |
| Rank 2 | 17 |
| Rank 3 | 19 |
| Rank 4 | 21 |
| Rank 5 | 23 |

A spell that is [upcast](/mechanics/spells/#upcasting) uses the DC of the rank it is cast at.

The check is d20 + Imagination modifier, plus the proficiency bonus for a caster proficient in Imagination. It is not a casting roll, so nothing that helps a casting roll helps here. If the spell also needs a [casting roll](#casting-rolls), that comes afterward.

On a failure there is no spell. The actions are spent, but the mana and any materials are not.

A [crystalized spell](/mechanics/domain-feats/#alchemy) never needs the check. Somebody has already done the hard part.

## Casting Elements

Every spell lists the Casting Elements it is made of. There are four kinds.

| Casting Element | What the caster does |
| --- | --- |
| Incantation | Utters the words of the spell |
| Sigil | Signs a shape with the hands |
| Material | Uses up a material specific to the spell |
| Channeling | Holds their focus on the casting |

The spell says whether it needs only one of its listed elements or all of them. Casting with one element takes one action. Casting with more than one takes both actions of a [turn](/mechanics/taking-a-turn/).

## Casting Rolls

Some spells need a casting roll, and some do not. A spell that needs one says what DC the roll is made against.

The Casting Element decides which skill the caster rolls.

| Casting Element | Skill |
| --- | --- |
| Incantation | Working Recall (MEM) |
| Sigil | Precision (DEX) |
| Material | Deconstruction (ABS) |
| Channeling | Focus (WIL) |

A spell that needs all of its elements uses whichever of their skills the caster is best at.

**d20 + skill modifier + affinity level + proficiency bonus**

The affinity is the one for the spell's domain. The proficiency bonus applies if the caster is proficient in casting rolls.

## Save DC

Some spells can be resisted. The number the target has to reach on their saving throw is the caster's **save DC**. It is separate from the DC of a casting roll, and it is the same whichever Casting Element the spell uses.

**Save DC = 8 + Imagination modifier + proficiency bonus**

The proficiency bonus counts only if the caster chose casting rolls as one of their [proficiencies](/mechanics/proficiency/). A few Feats have a save DC of their own, and say so.

A caster at Master Level 1 with an Imagination modifier of +3 has a save DC of 12 if they are proficient, and 11 if they are not. At Master Level 5, the proficient one has 13.

## Mana

Every character has a pool of mana. At base, it is their Master Level multiplied by their Abstraction reserve.

**Mana = Master Level × Abstraction reserve**

A character at Master Level 3 with an Abstraction reserve of 4 has 12 mana. The pool can be empty: an Abstraction reserve of zero or lower gives no mana at any level. Some people really are hopeless at it.

All of it comes back with a [Long Rest](/mechanics/long-rest/).

## Channeling

A caster can have only one channeled spell at a time. An expert diviner can go further: their [Overmind](/mechanics/domain-feats/) can channel a second.

Damage can interrupt a channeled spell, and so can certain special actions and spells. In general, the caster defends against the interruption with a Focus or an Insouciance roll. When the interruption is damage, the DC is 10 plus the damage taken.
