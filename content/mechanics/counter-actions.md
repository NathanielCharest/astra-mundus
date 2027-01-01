---
title: Counter Actions
subtitle: Ending a spell, a trap or a poison
order: 6.5
group: Combat
related:
  - taking-a-turn
  - magic
  - knowledge-bases
---

A **Counter Action** ends an effect that is already in place. Anyone can try one, even without magic.

## The Roll

A Counter Action takes one action. The character has to be within reach of the effect, or of the creature or object it affects. They choose the [Knowledge Base](/mechanics/knowledge-bases/) that fits the effect.

**d20 + 8 + Knowledge Base level ≥ the effect's DC**

| Effect | Knowledge Base |
| --- | --- |
| A spell | Arcane |
| A trap or a machine | Industrial |
| A poison or a disease | Anatomical |

A character without the Knowledge Base rolls d20 + 8. No skill or proficiency bonus is added.

On a success, the effect ends. On a failure, it continues, and that character cannot try to counter the same effect again until they finish a [Short Rest](/mechanics/short-rest/). Another character can still try. The action is spent either way.

## The Effect's DC

| Effect | DC |
| --- | --- |
| A spell | The spell's [Spontaneous DC](/mechanics/magic/#spontaneous-casting) + the caster's Imagination modifier |
| A cantrip | 13 + the caster's Imagination modifier |
| Anything else with a save DC | That save DC + 5 |

An upcast spell uses the Spontaneous DC of its higher rank.

For example, a caster with an Imagination modifier of +3 puts [Small Warnings](/mechanics/spells/#small-warnings) on an ally. It is a rank 1 spell, so its DC is 15 + 3 = 18. A character with Arcane at level 1 adds 9 to the roll, and ends the spell 60% of the time.

## Nullify

The Force spell [Nullify](/mechanics/spells/#nullify) is a stronger Counter Action against spells. It works from a distance, and the caster adds their Force level. It counts as the caster's one try against that spell.

**d20 + 13 + Arcane level + Force level ≥ the spell's DC**

Against the same Small Warnings, a caster with Arcane at level 1 and Force at level 2 adds 16. They end the spell 95% of the time.

## What Cannot Be Countered

- **Anything that is already over.** A Counter Action cannot undo damage, or a push. To stop a spell while it is being cast, use [Overruled](/mechanics/spells/#overruled).
- **Feats.** A Barrier or an Overmind is not a spell.
- **The magic stored in an enchanted weapon or a crystal.** A spell cast from one can be countered once it is in place. Its DC is the Spontaneous DC alone.
