---
title: Health
subtitle: HP, falling and bleeding out
order: 11
group: Health and Rest
related:
  - attributes-and-skills
  - master-levels
---

Health is measured in hit points (HP). A character's base HP comes from Constitution.

| When | Base HP |
| --- | --- |
| At character creation | 3 + Xd4 |
| At each Master Level gained | Xd4 + 1 |

X is the character's current Constitution [reserve](/mechanics/attributes-and-skills/), with a minimum of 1.

A character created with a Constitution reserve of 4 starts with 3 + 4d4 base HP, for an average of 13. Each later Master Level gives them 4d4 + 1, for an average of 11. A character with a reserve of 1 or lower starts with 3 + 1d4 and gains 1d4 + 1 each Master Level.

A [Long Rest](/mechanics/long-rest/) restores a character to full HP. A [Short Rest](/mechanics/short-rest/) restores some. An [Injury or a Trauma](/mechanics/injury-and-trauma/) takes longer.

## Falling

A fall deals 1d6 Impact damage for every full 10 feet.

## Bleeding Out

HP can go below 0. Keep track of the number; it matters for healing.

A character at 0 HP or lower is unconscious and bleeding out. At the start of each of their turns, they make a **death check**. This is an Abstain roll against the base DC of 11.

**d20 + Abstain ≥ 11**

A natural 1 always fails.

| What happens | Result |
| --- | --- |
| Three successes in a row | The bleeding stops. The character is still unconscious |
| Three failures in total | The character dies |
| Taking damage | Counts as a failed check, and HP drops as usual |

A failure resets the count of successes. A success does not remove a failure.

## Being Brought Back

Any healing stops the bleeding at once. Add it to the character's HP, even if that is below 0. If the total is above 0, they wake up.

A character at -6 HP who is healed for 10 wakes up with 4 HP. If they are healed for 5, they are at -1; they are no longer dying, but they stay unconscious until they are healed again.

If they take damage while at 0 HP or lower, they start bleeding out again. That damage counts as the first failure.
