---
title: Spells
subtitle: Something to throw
spellHeading: 3
order: 15
group: Magic
related:
  - magic
  - domain-feats
  - attack-rolls
---

These are the plain working spells of the five domains, the ones a mage learns because sooner or later somebody will be trying to kill them, or a friend, or will need a pot boiled. [Magic](/mechanics/magic/) explains ranks, mana, which spells a caster has ready, Casting Elements and casting rolls.

## Damage by Domain

Each domain hurts people in its own way.

| Domain | Damage types |
| --- | --- |
| Force | Piercing, Slashing, Impact |
| Primal | Lightning, cold, necrotic |
| Divination | Psychic |
| Transformation | Necrotic, heat |
| Thermal | Cold, heat, lightning |

## Reading a Spell

Every spell has a card. The top line gives its rank and what it is for: damage, healing, control, protection, a boost to somebody, or plain utility. The line in brackets at the bottom is only there for the flavor, and has no effect on the rules.

- **Elements.** "Or" means any one of them will do, and the spell takes one action. "And" means all of them, and the spell takes both actions.
- **Spontaneous.** The DC of the Imagination check to cast a ranked spell when it is neither [Readied nor Memorized](/mechanics/magic/#readied-spells). A spell that is one or the other needs no check. Upcasting adds 2 to the DC for each rank.
- **Against AC.** The caster makes a casting roll against the target's [AC](/mechanics/armor/). If it meets or beats the AC, the spell hits. A natural 20 is a [critical hit](/mechanics/attack-rolls/), and doubles the spell's damage dice.
- **Saves.** The target makes the saving throw named. The [save DC](/mechanics/magic/#save-dc) is 8 + the caster's Imagination modifier, plus their proficiency bonus if they are proficient in casting rolls. "Half" means a successful save halves the damage, rounded down; otherwise a successful save avoids the spell entirely.
- **Range.** A spell reaches 60 feet unless it says otherwise. "Touch" means the caster has to be able to put a hand on the target.
- **Healing.** A spell cannot take a creature above its full HP. Healing also stops a creature from [bleeding out](/mechanics/health/).
- **Stacking.** Two spells that add to the same number, such as AC or damage, do not add together. Use whichever bonus is higher.

## Cantrips

A cantrip is a spell small enough to cost nothing. It needs an affinity level of 1 in its domain and no mana, and it has no rank. It never needs to be [Readied](/mechanics/magic/#readied-spells), and is always cast without a check. It cannot be upcast. Instead, its damage dice grow with the caster's [Master Level](/mechanics/master-levels/).

| Master Level | Cantrip dice |
| --- | --- |
| 1 to 4 | 1d4 |
| 5 to 8 | 2d4 |
| 9 to 12 | 3d4 |
| 13 to 16 | 4d4 |
| 17 and up | 5d4 |

## Upcasting

A spell can be cast at a higher rank than its own. The caster pays the mana cost of the higher rank, and needs the affinity level for it. Every ranked spell lists what it gains for each rank above its own. A spell that is upcast counts as a spell of the higher rank.

A Spike of Will is rank 1 and deals 2d6. Cast at rank 3, it costs 6 mana and deals 4d6.

## Growing with the Caster

Ranked spells grow too, so that the first ones a mage learns are still worth casting years later. At Master Levels 5, 9, 13 and 17, a ranked spell that rolls damage or healing dice gains the extra dice that one rank of upcasting would give it. This costs no mana, and it adds to any upcasting the caster does pay for. Only the dice grow; pushes, ranges and numbers of targets do not.

A channeled spell rolls its dice again and again, so it grows only at Master Levels 9 and 17.

| Master Level | Most ranked spells | Channeled spells |
| --- | --- | --- |
| 5 | +1 rank's dice | |
| 9 | +2 ranks' dice | +1 rank's dice |
| 13 | +3 ranks' dice | +1 rank's dice |
| 17 | +4 ranks' dice | +2 ranks' dice |

At Master Level 9, a Spike of Will still costs 1 mana and deals 4d6. Cast at rank 3 by the same mage, it costs 6 mana and deals 6d6. Each spell's card lists its own dice.

## Force

*Piercing, Slashing, Impact*

Force is the will given weight. It has no fire or frost in it, only the plain fact of being struck.

### Rebuke

*Cantrip. Damage. Incantation. Against AC.*

The target takes 1d4 Impact damage.

*("You will speak when the court addresses you, and not before." Judge Galbraith)*

### Step Back

*Cantrip. Control. Sigil. 30 feet. Brace save.*

The target is pushed 10 feet away from the caster. The distance becomes 15 feet at Force level 3 and 20 feet at level 5.

*("The accused will keep their distance from the bench." Standing order of the Imperial courts)*

### Spike of Will

*Rank 1. Damage. Incantation or Sigil. Against AC.*

The target takes 2d6 Piercing damage.

**Upcast:** +1d6 for each rank.

*("A sentence should be short, and it should arrive." Judge Moran)*

### Hollow Bullet

*Rank 1. Damage and control. Incantation or Sigil. Against AC. Brace save against the push.*

The target takes 1d10 Impact damage and makes a Brace save. On a failure, it is pushed 10 feet away from the caster.

**Upcast:** +1d6 damage, and 5 feet farther, for each rank.

*("You say you saw nothing. There was nothing to see. You were struck all the same." Judge Galbraith)*

### Stay

*Rank 1. Control. Incantation. Brace save.*

The target's move speed is 0 until the end of its next turn.

**Upcast:** one more target for each rank.

*("The accused will remain." Judge Moran)*

### Telekinesis

*Rank 1. Control. Channeling. Brace save.*

The caster takes hold of something from a distance. They choose one creature, or one loose object no bigger than a person. While they channel the spell, for up to ten of their turns, they can spend an action to move it 10 feet for each rank of the spell, in any direction, as long as it stays in range.

An unwilling creature makes a Brace save each time, and a success means it escapes and does not move.

Lifting is harder than dragging. If a move would raise an unwilling creature more than 10 feet, it also makes an Exertion save when it reaches 10 feet. On a success it escapes, and drops from there.

Whenever a creature escapes, the caster makes a Focus or Insouciance save against DC 15 to keep channeling. If they fail, the spell ends. If they succeed, they can spend another action to try again.

A creature is let go at the end of each move, and [falls](/mechanics/health/) if there is nothing under it. An object can be left hanging in the air.

If the target has been moved more than 20 feet in a single turn when it strikes a solid object or another creature, it takes 1d6 Impact damage for each rank of the spell. A creature it strikes takes the same, unless it gets out of the way with a Reaction save.

**Upcast:** 10 feet farther for each action, and +1d6 damage, for each rank.

*("All things beneath Heaven are His to move. We move them in His name." Oath of the Judicial Academy)*

### Shear

*Rank 2. Damage. Incantation and Sigil. A line 30 feet long and 5 feet wide, starting at the caster. Reaction save, half.*

Every creature in the line takes 3d6 Slashing damage.

**Upcast:** +1d6 for each rank.

*("Draw the line once, and draw it cleanly." Judge Galbraith, on sentencing)*

### Give It Here

*Rank 2. Control. Sigil. 30 feet. Brace save.*

One object the target is holding flies 10 feet in a direction of the caster's choice. If that brings it to the caster, they can catch it in a free hand.

**Upcast:** 10 feet farther for each rank.

*("Contraband is forfeit on sight. No receipt is owed." Imperial Code, on seizure)*

### Thus Far

*Rank 2. Protection. Incantation and Sigil.*

A clear wall appears, up to 30 feet long and 10 feet high, in a straight line that does not pass through any creature. Nothing solid can cross it from either side. It has 15 HP, attacks against it always hit, and it lasts for ten of the caster's turns or until it breaks.

**Upcast:** +10 HP for each rank.

*("The law is a border. You are standing at it." Judge Celeste)*

### Kneel

*Rank 3. Damage and control. Incantation and Sigil. Brace save, half.*

The target takes 6d6 Impact damage and cannot move from where it is until the end of its next turn. On a successful save it takes half the damage and can still move.

**Upcast:** +2d6 for each rank.

*("Before His Holiness every knee bends. I am here for the ones that are late." Justice Brandt)*

### Grip

*Rank 3. Control. Channeling. 30 feet. Brace save.*

While the spell is channeled, the target cannot move by itself and has one action on its turn instead of two. At the start of each of their turns, the caster can push it up to 10 feet in any direction, without spending an action. The target makes a new save at the end of each of its own turns, and a success ends the spell. It lasts for up to ten of the caster's turns.

**Upcast:** the caster can push it 5 feet farther for each rank.

*("You are in custody. You have been since I entered the room." Judge Moran)*

## Primal

*Lightning, cold, necrotic*

Primal spells ask for things the land already does; weather, winter and rot need very little persuading.

### Stormspark

*Cantrip. Damage. Sigil. Against AC.*

The target takes 1d4 lightning damage.

*(The sky spirit likes you. It wants to hear the noise you make.)*

### Rimefoot

*Cantrip. Control. Incantation. Conditioning save.*

The target's move speed is halved until the end of its next turn.

*(Run, little rabbit. The frost loves a chase it has already won.)*

### Rot Bloom

*Rank 1. Damage. Material: a pinch of grave soil. Conditioning save.*

The target takes 2d4 necrotic damage, and another 1d4 at the start of its next turn.

**Upcast:** +1d4 to the first damage for each rank.

*(Hold still. The roots are hungry, and you are so very warm.)*

### Poultice

*Rank 1. Healing. Material: a handful of fresh herbs. Touch.*

The target regains 2d4 HP.

**Upcast:** +1d4 for each rank.

*(The moss knows how to mend. Breathe, little one, and let it.)*

### Winter's Breath

*Rank 2. Damage. Incantation and Sigil. A 15-foot cone in front of the caster. Conditioning save, half.*

Every creature in the cone takes 3d6 cold damage.

**Upcast:** +1d6 for each rank.

*(Repent, and be cold. Do not repent, and be cold.)*

### Green Rain

*Rank 2. Healing. Incantation and Sigil.*

Each creature of the caster's choice within 10 feet of a point they can see regains 2d4 HP.

**Upcast:** +1d4 for each rank.

*(Come in under the rain, all of you. Nobody is turned away.)*

### Draw It Out

*Rank 2. Healing. Incantation or Sigil. Touch.*

The spell ends one poison or one disease in the target, or one harmful spell effect on it of this spell's rank or lower. The target also regains 1d4 HP.

**Upcast:** +1d4 for each rank, and it can end a spell effect of the higher rank.

*(Come out, poor lost thing. You are frightened too, and this is not your home.)*

### Call the Storm

*Rank 3. Damage. Channeling. Reaction save, half.*

When the spell is cast, and again at the start of each of the caster's turns while they channel it, a bolt falls on one creature of their choice in range for 2d6 lightning damage. The later bolts take no action. The storm lasts for up to ten of the caster's turns.

**Upcast:** +1d6 to each bolt for each rank.

*(Heaven knows your name, sinner. Count with me, from the thunder to the scream.)*

### Vigil

*Rank 3. Healing. Channeling. 30 feet.*

When the spell is cast, and again at the start of each of the caster's turns while they channel it, one creature of their choice in range regains 2d4 HP. The later healing takes no action. The vigil lasts for up to five of the caster's turns.

**Upcast:** +1d4 each turn for each rank.

*(Sleep now. I will keep the lamp lit, and I will be here when you wake.)*

### Not Yet

*Rank 3. Protection. Incantation and Material: a lock of the target's hair. Touch.*

The next time the target would drop to 0 HP or lower, within ten of the caster's turns, it drops to 1 HP instead, and the spell ends. A creature can be spared this way only once between Long Rests.

**Upcast:** the target also regains 2d4 HP, when it is spared, for each rank.

*(Go home, old friend. This one is still loved, and you can wait.)*

## Divination

*Psychic*

A diviner does not strike the body. They show the mind something, and leave the mind to do the rest.

### Whisper of Doubt

*Cantrip. Damage. Incantation. Focus save.*

The target takes 1d4 psychic damage.

*(It is using your mother's voice. It has been practicing.)*

### Read the Blow

*Cantrip. Protection. Sigil. One creature the caster can see.*

The caster's next [spotting](/mechanics/taking-a-turn/) check against that creature, before the start of their next turn, has advantage.

*(You have already swung. I watched it happen yesterday.)*

### Ill Omen

*Rank 1. Damage. Incantation or Sigil. Focus save.*

The target takes 2d6 psychic damage.

**Upcast:** +1d6 for each rank.

*(I have seen the room you die in. You are standing in it.)*

### Small Warnings

*Rank 1. Protection. Channeling. 30 feet.*

One creature of the caster's choice, or the caster, has +2 AC while the spell is channeled, for up to ten of the caster's turns.

**Upcast:** one more creature for each rank.

*(Something behind your eyes says duck. Do not ask how it got there.)*

### Such a Good Idea

*Rank 1. Control. Incantation. Focus save.*

The caster suggests one thing to a creature that can hear and understand them. It has to be something the creature could do with one action, and it cannot be an attack or anything that would plainly hurt it. On a failed save, the creature spends the first action of its next turn doing it, and thinks it was its own idea.

**Upcast:** one more target for each rank, with the same suggestion.

*(You were already thinking it. I only said it first. I always say it first.)*

### Shared Nightmare

*Rank 2. Damage. Incantation and Sigil. Every creature within 10 feet of a point the caster can see. Focus save, half.*

Each creature takes 3d6 psychic damage.

**Upcast:** +1d6 for each rank.

*(You will all wake up. Something in the dream will wake up with you.)*

### You Know Me

*Rank 2. Control. Incantation and Sigil. 30 feet. Focus save.*

For an hour, the target takes the caster for somebody it knows and likes. It will not attack them, and the caster has advantage on rolls to talk it into things. The spell ends early if the caster or their allies do it any harm. Afterward, it remembers all of it.

A creature that is already fighting the caster has advantage on the save.

**Upcast:** one more target for each rank.

*(You have always known me. I am in all of the pictures.)*

### The Choir Below

*Rank 2. Boost. Channeling. 30 feet.*

While the caster channels the spell, for up to ten of their turns, up to three creatures of their choice have +2 on the first attack roll they make on each of their turns. The caster can be one of them.

**Upcast:** one more creature for each rank.

*(They are singing for you. Do not look for where it is coming from.)*

### Eyes in the Back

*Rank 2. Protection. Channeling. 30 feet.*

Up to two creatures of the caster's choice, which can include the caster, can make spotting checks without having entered spotting. The usual limit of one check for each enemy in a round still holds. It lasts while the spell is channeled, for up to ten of the caster's turns.

**Upcast:** one more creature for each rank.

*(They open one at a time. Try not to blink them all at once.)*

### Move With Grace

*Rank 2. Boost and protection. Channeling. Self.*

While the caster channels the spell, for up to ten of their turns, they have +2 AC and +1 to attack rolls whenever they are using the Grace [Style](/mechanics/weapon-styles/).

**Upcast:** at rank 4 or higher, the bonuses are +3 AC and +2 to attack rolls.

*(Your shadow already knows the steps. Follow it, and do not let it get ahead.)*

### Unravel the Mind

*Rank 3. Damage and control. Channeling. One creature. Focus save, half.*

When the spell is cast, and again at the start of each of the caster's turns while they channel it, the target takes 2d6 psychic damage and cannot use reactions until the caster's next turn. On a successful save it takes half the damage and keeps its reactions. The later saves take no action from the caster. The spell lasts for up to ten of the caster's turns.

**Upcast:** +1d6 each turn for each rank.

*(There is a thread hanging out of your thoughts. Something is pulling the other end.)*

### Wrong Enemy

*Rank 3. Control. Incantation and Sigil. Focus save.*

The caster chooses another creature that the target can see. On a failed save, the target believes, until the end of its next turn, that this is the one it came here to fight. It spends that turn attacking it, and moves toward it if it has to.

**Upcast:** one more target for each rank, with the same creature to attack.

*(It has been wearing your friend all day. You are the only one who noticed.)*

### The Quiet Room

*Rank 3. Protection. Channeling. Within 10 feet of the caster.*

The caster and their allies within range have advantage on saving throws while the spell is channeled, for up to ten of the caster's turns.

**Upcast:** 5 feet more range for each rank.

*(Nothing can hurt you in this room. It does not like to share.)*

## Transformation

*Necrotic, heat*

Everything is made of something, and what is made can be unmade in the right order. A transmuter works from the recipe; there is no asking nicely, only quantities and heat.

### Exotherm

*Cantrip. Damage. Sigil. Against AC.*

The target takes 1d4 heat damage.

*(Reaction self-sustaining. Net heat positive. Subject confirms.)*

### Thermite

*Cantrip. Boost. Material: a pinch of iron filings. Touch.*

The caster rubs the filings along a weapon. The next hit made with it before the caster's next turn deals an extra 1d4 heat damage.

*(Apply filings evenly along the edge. Ignites on impact. Do not test indoors again.)*

### Corrode

*Rank 1. Damage. Sigil, or Material: a pinch of lye. Conditioning save.*

The target takes 3d4 necrotic damage.

**Upcast:** +1d4 for each rank.

*(Tissue loss begins at the point of contact. Observed rate: ten years of rust in one second.)*

### Carbide Edge

*Rank 1. Boost. Material: a stick of charcoal. Touch.*

For ten of the caster's turns, a weapon deals +1 damage on every hit.

**Upcast:** the bonus is +2 at rank 3 and +3 at rank 5.

*(Add carbon until the edge scratches glass. Record the hardness. Then begin.)*

### Quickset

*Rank 1. Control. Sigil, or Material: a handful of quicklime. Every creature on a patch of ground 10 feet square. Reaction save.*

The ground turns to mud, and then to stone. A creature that fails the save is set in it, and its move speed is 0 until it spends an action to break loose. The patch is rough for an hour afterward, and every foot of movement across it costs two.

**Upcast:** 5 feet more on each side for each rank.

*(Initial set, four seconds. Full cure, eleven. Do not be standing in it for either.)*

### Slag

*Rank 2. Damage. Incantation and Material: a lump of lead. Reaction save, half.*

The target takes 3d6 heat damage, and its AC is 2 lower until the start of the caster's next turn. On a successful save it takes half the damage and its AC does not change.

**Upcast:** +1d6 for each rank.

*(Steel loses half its strength long before it melts. Melting is not required.)*

### Passivation

*Rank 2. Protection. Material: a pinch of zinc. Touch.*

For ten of the caster's turns, a suit of armor or a set of clothes has a hardening of 2 against one damage type of the caster's choice. If it already has some against that type, use whichever is higher.

**Upcast:** +1 hardening for each rank.

*(Oxide layer thinner than a hair. Coverage must be complete; inspect every seam twice.)*

### Quicksilver

*Rank 2. Boost. Incantation and Material: a bead of mercury. Touch.*

For ten of the caster's turns, the target's move speed is doubled.

**Upcast:** one more target for each rank.

*(Dose: one bead, applied to the skin. Not by mouth. This has come up.)*

### Aerosol

*Rank 2. Boost and control. Incantation and Material: one dose of a potion. 30 feet.*

The potion becomes a mist, 10 feet around a point the caster can see, and is gone a moment later. Every creature in it, friend or not, is affected as though it had drunk the potion, at one strength lower than it was. A Ubiquitous potion is too weak to use. A Core of Mana does not survive the process, and does nothing.

**Upcast:** 5 feet more in every direction for each rank.

*(Droplets finer than flour. Wind direction noted. Wind direction noted again.)*

### Total Dissolution

*Rank 3. Damage. Incantation, Sigil and Material: a sealed vial of acid. Conditioning save, half.*

The target takes 8d4 necrotic damage. If this kills it, what is left is a fine gray sediment.

**Upcast:** +2d4 for each rank.

*(Step one, tissue. Step two, bone. Step three, label the residue and date it.)*

### Accelerant

*Rank 3. Boost. Incantation and Material: a vial of something bitter. Touch.*

On each of the target's next two turns, a full attack combo it makes has 1 more attack. On the turn after that, the target has one action instead of two. It cannot be given another dose until that turn is over.

**Upcast:** it lasts one more turn for each rank.

*(Output rises for two turns, then drops below baseline. Inform the subject beforehand.)*

## Thermal

*Cold, heat, lightning*

Thermal magic makes nothing. It moves what is already in the room from one place to another, and somebody is standing in one of the places.

### Flicker

*Cantrip. Damage. Incantation. Against AC.*

The target takes 1d4 cold or 1d4 heat damage, whichever the caster chooses.

*(A flash of temper, no bigger than a fingertip. Aim it.)*

### Draw the Heat

*Cantrip. Control. Sigil. 30 feet. Conditioning save.*

The target's attack rolls are 2 lower until the start of the caster's next turn.

*(Breathe in. Pull the warmth out of their hands, and do not let yourself shake.)*

### Hearth

*Cantrip. Utility. Sigil. 30 feet.*

The caster lights or puts out a small flame, brings a pot to the boil, chills a drink, or dries a pair of socks. It does no damage.

*(The same fire, on a quiet day. It took years to learn to hold it this gently.)*

### Arc

*Rank 1. Damage. Incantation or Sigil. Against AC.*

The target takes 2d6 lightning damage.

**Upcast:** +1d6 for each rank.

*(Let the anger build on one side only. Then give it somewhere to go.)*

### Thin Ice

*Rank 1. Utility and control. Incantation or Sigil.*

The caster freezes the surface of a stretch of water up to 20 feet square, thick enough to walk on, for an hour. On dry ground it leaves a slick instead, and every foot of movement across it costs two.

**Upcast:** 10 feet more on each side for each rank.

*(Go cold. Go still. Spread it flat, and feel for the cracks.)*

### Flashfire

*Rank 2. Damage. Incantation and Sigil. Every creature within 10 feet of a point the caster can see. Reaction save, half.*

Each creature takes 3d6 heat damage.

**Upcast:** +1d6 for each rank.

*(Everything I have been holding in, all at once, and exactly there.)*

### Fogbank

*Rank 2. Control. Incantation and Sigil.*

Fog fills a space 15 feet around a point the caster can see, for ten of their turns. An attack roll made into it, out of it or through it has -4, and so does a casting roll against AC.

**Upcast:** 5 feet more in every direction for each rank.

*(Grief and fury in the same breath. Keep them level, and the whole world blurs.)*

### Heat Death

*Rank 3. Damage. Incantation and Sigil. Conditioning save, half.*

The target takes 3d6 heat damage and 3d6 cold damage.

**Upcast:** +1d6 heat and +1d6 cold for each rank.

*(One hand burning, one hand numb. Hold both steady until there is nothing left to feel.)*

### Bolt of Blue

*Rank 3. Damage. Incantation and Sigil. A line 60 feet long and 5 feet wide, starting at the caster. Reaction save, half.*

Every creature in the line takes 5d6 lightning damage.

**Upcast:** +1d6 for each rank.

*(My heart slams once. I measure the line, clear my friends from it, and let go.)*

### Updraft

*Rank 3. Utility. Incantation and Sigil. 30 feet.*

One willing creature gains Flight, at its usual move speed, for three of the caster's turns. At the end it is set down gently.

**Upcast:** one more creature for each rank.

*(Joy is the hardest one to control. Keep it under them, and keep it even.)*
