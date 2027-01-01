// Works out the enemies in content/inventory/enemies, with the same math as a character sheet.
import { alchemy, fill, potions } from './alchemy';
import { readBook } from './book';
import { attributes, blank, castingRolls, featSlots, skills, skillsOf, work, type Attribute } from './character';
import { sorted } from './entries';
import { allGearAndSecrets, slug } from './gear';
import { inventory } from './inventory';
import { allFeats, allSpells, plain } from './rules';

export interface Known {
  title: string;
  href?: string;
  /** Said beside the name, such as "2 charges". */
  note: string;
  /** What it does. HTML. */
  html: string;
}
export interface Enemy {
  id: string;
  title: string;
  faction: string;
  factionHref?: string;
  level: number;
  role: string;
  boss: boolean;
  description: string;
  /** Names and values, for the top of the card. */
  facts: [string, string][];
  attacks: { title: string; href?: string; bonus: string; inCombo: string; style: string; damage: string; range: string; critical: string }[];
  combo: string;
  scores: { name: string; score: number; skills: { name: string; total: string; proficient: boolean }[] }[];
  tactics: string[];
  /** What only this enemy can do, in paragraphs. */
  powers: { title: string; when: string; proposed: boolean; rules: string[] }[];
  feats: Known[];
  spells: Known[];
  gear: Known[];
  /** Everything it knows and carries, by name. */
  names: string[];
}

const signed = (value: number) => (value < 0 ? `−${-value}` : `+${value}`);
const manaNames = (rank: number, mana: number) => (rank ? `rank ${rank}, ${mana} mana` : 'cantrip');

export async function allEnemies(): Promise<Enemy[]> {
  const [book, feats, spells, gear, data] = await Promise.all([readBook(), allFeats(), allSpells(), allGearAndSecrets(), alchemy()]);
  const brews = potions(data);
  const pages = [
    ...(await sorted('factions')).map(({ id, data }) => ({ title: data.title, href: `/factions/${id}/` })),
    ...(await sorted('lore')).map(({ id, data }) => ({ title: data.title, href: `/lore/${id}/` })),
  ];
  const tracks = [...book.styles, ...book.domains, ...book.knowledge];

  return inventory('enemies')
    .map((enemy) => {
      const problem = (what: string) => new Error(`The enemy "${enemy.name}" ${what}.`);
      const pick = <T extends { title: string }>(from: T[], title: string, what: string) => {
        const found = from.find((item) => item.title === title);
        if (!found) throw problem(`has "${title}", which is not in the ${what}`);
        return found;
      };
      const counts = (lines: string[], allowed: string[], what: string) =>
        Object.fromEntries(
          lines.map((line) => {
            const [, name, count] = line.match(/^(.*) (\d+)$/)!;
            if (!allowed.includes(name)) throw problem(`has "${line}", but ${name} is not a ${what}`);
            return [name, Number(count)];
          }),
        );
      for (const name of enemy.proficient) {
        if (![...book.styles, castingRolls, ...skills].includes(name)) throw problem(`is proficient in "${name}", which is not a Style, a skill or "${castingRolls}"`);
      }

      // A character sheet does the rest.
      const base = { ...blank(''), level: enemy.level };
      const slots = featSlots(base);
      if (enemy.feats.length > slots.length) throw problem(`has ${enemy.feats.length} Feats, and there is room for ${slots.length} at Master Level ${enemy.level}`);
      const rolls = attributes.map((name) => enemy.scores[name.toLowerCase() as Lowercase<Attribute>]);
      const armor = enemy.armor && `${enemy.armor} armor`;
      if (armor) pick(book.armor, armor, 'armor inventory');
      for (const title of [enemy.main, enemy.off, enemy.spare]) if (title && title !== 'Shield') pick(book.weapons, title, 'weapon inventories');
      const known = enemy.feats.map((title) => pick(feats, title, 'Feats inventory'));
      const cast = enemy.spells.map((title) => pick(spells, title, 'spells inventory'));
      const trained = counts(enemy.training, tracks, 'Style, a domain or a Knowledge Base');
      const sheet = work(
        {
          ...base,
          rolls,
          earned: trained,
          training: counts(enemy.skills, skills, 'skill'),
          proficient: enemy.proficient,
          feats: Object.fromEntries(enemy.feats.map((feat, index) => [slots[index].key, feat])),
          armor,
          main: enemy.main,
          off: enemy.off,
          spare: enemy.spare,
        },
        book,
      );
      for (const { feat } of sheet.feats) if (!sheet.meets(feat)) throw problem(`does not meet what the Feat "${feat.title}" requires`);
      for (const { title, domain, rank } of cast) {
        if ((trained[domain] ?? 0) < Math.max(1, rank)) throw problem(`needs ${domain} ${Math.max(1, rank)} to cast "${title}"`);
      }
      for (const domain of new Set(cast.map(({ domain }) => domain))) {
        const count = cast.filter((spell) => !spell.rank && spell.domain === domain).length;
        if (count > trained[domain]) throw problem(`has ${count} ${domain} cantrips, and ${domain} ${trained[domain]} allows ${trained[domain]}`);
      }
      const ranked = cast.filter(({ rank }) => rank).length;
      const room = sheet.readiedLimit + sheet.memorizedLimit;
      if (ranked > room) throw problem(`has ${ranked} ranked spells, and there is room for ${room}`);

      const force = trained.Force ?? 0;
      const barrier = enemy.feats.includes('Barrier') ? force * 5 + (force >= 2 ? sheet.modifiers.Imagination : 0) : 0;
      const dice = sheet.hpDice.reduce((sum, { count }) => sum + count, 0);
      const plus = sheet.hpDice.reduce((sum, { plus }) => sum + plus, 0);
      const casting = sheet.casting
        .map(({ domain, rolls }) => {
          const used = rolls.filter(({ element }) => cast.some((spell) => spell.domain === domain && spell.attack && spell.elements.includes(element)));
          return used.length ? `${domain} ${signed(Math.max(...used.map(({ bonus }) => bonus)))}` : '';
        })
        .filter(Boolean)
        .join(', ');
      // One With Nature can give Primal its own save DC.
      const saves = [...new Set(sheet.casting.map(({ saveDc }) => saveDc))]
        .map((dc) => [dc, sheet.casting.filter(({ domain, saveDc }) => saveDc === dc && cast.some((spell) => spell.domain === domain)).map(({ domain }) => domain)] as const)
        .filter(([, domains]) => domains.length);
      const facts: [string, string][] = [
        ['HP', enemy.boss > 1 ? `${sheet.averageHp * enemy.boss}, or ${enemy.boss} × (${dice}d4 + ${plus})` : `${sheet.averageHp}, or ${dice}d4 + ${plus}`],
        ['Barrier', barrier ? `${barrier} temporary HP` : ''],
        ['AC', [`${sheet.ac}`, armor && `${enemy.armor.toLowerCase()} armor`, sheet.shield && 'a shield'].filter(Boolean).join(', ')],
        ['Move speed', `${sheet.speed} feet`],
        ['Mana', cast.length ? `${sheet.mana}` : ''],
        ['Spell save', saves.length > 1 ? saves.map(([dc, domains]) => `DC ${dc} for ${domains.join(' and ')}`).join(', ') : saves.map(([dc]) => `DC ${dc}`).join('')],
        ['Casting roll', casting],
        ['Training', enemy.training.join(', ')],
      ];

      // One line for each weapon, in the Style it is best at.
      const attacks = [...new Set(sheet.attacks.map(({ weapon }) => weapon))].map((weapon) =>
        sheet.attacks.filter((attack) => attack.weapon === weapon).reduce((best, next) => (next.combo * 100 + next.bonus > best.combo * 100 + best.bonus ? next : best)),
      );
      const item = (title: string) => gear.find((other) => other.title === title);
      const hrefOf = (title: string) => {
        const found = item(title);
        return found && !found.secret ? `/mechanics/armory/#${found.id}` : undefined;
      };
      const main = attacks.find(({ weapon }) => weapon.title === enemy.main);
      const off = !main?.weapon.twoHanded && attacks.find(({ weapon }) => weapon.title === enemy.off);
      const combo = !main ? '' : off ? `${main.combo - 1} with the ${main.weapon.title}, then 1 with the ${off === main ? 'other hand' : off.weapon.title}` : `${main.combo} with the ${main.weapon.title}`;

      const saveOf = (feat: { save: string }) => {
        const [, start, skill] = feat.save.match(/^(\d+) \+ (.+) modifier$/) ?? [];
        return start && skills.includes(skill) ? `save DC ${Number(start) + sheet.modifiers[skill]}` : '';
      };
      const spellNote = (rank: number) => `save DC ${11 + rank}`;
      const carried: Known[] = [enemy.main, enemy.off, enemy.spare]
        .map((title) => item(title))
        .flatMap((found) => {
          if (found?.group !== 'Enchanted Weapons') return [];
          const fact = (name: string) => found.facts.find(([other]) => other === name)?.[1] ?? '';
          const holds = plain(fact('Spell') || fact('Feat'));
          const spell = spells.find(({ title }) => `${holds},`.startsWith(`${title},`));
          const inside = spell ?? feats.find(({ title }) => `${holds},`.startsWith(`${title},`));
          return [
            {
              title: found.title,
              href: hrefOf(found.title),
              note: [holds, fact('Charges') && `${fact('Charges')} ${fact('Charges') === '1' ? 'charge' : 'charges'}`, spell && spellNote(spell.rank)].filter(Boolean).join(', '),
              html: inside ? [spell && `<p>${[spell.target, spell.save].filter(Boolean).join('. ')}.</p>`, inside.html].filter(Boolean).join('') : '',
            },
          ];
        });
      const packed: Known[] = enemy.carries.map(({ name, strength, count }) => {
        const times = count > 1 ? `×${count}` : '';
        const potion = brews.find(({ title }) => title === name);
        if (potion) {
          const brew = potion.brews.find((other) => other.strength.name === strength);
          if (!brew) throw problem(`carries a ${name} that needs one of these strengths: ${potion.brews.map((other) => other.strength.name).join(', ')}`);
          return {
            title: name,
            href: `/mechanics/apothecary/#${potion.id}`,
            note: [strength, times].filter(Boolean).join(' '),
            html: `<p>${fill(data.cores[potion.core], brew.strength)}.</p>`,
          };
        }
        // A spell stored with the Alchemy Feat, such as "Crystal of Fogbank".
        const [, stored] = name.match(/^Crystal of (.+)$/) ?? [];
        if (stored) {
          const spell = pick(spells, stored, 'spells inventory');
          return {
            title: name,
            href: spell.href,
            note: [`rank ${spell.rank}`, (spell.save || spell.attack) && spellNote(spell.rank), times].filter(Boolean).join(', '),
            html: `<p>${[spell.target, spell.save].filter(Boolean).join('. ')}</p>${spell.html}`,
          };
        }
        const found = pick(gear, name, 'inventories or the Apothecary');
        const effect = found.facts.find(([label]) => label === 'Effect')?.[1];
        return { title: name, href: hrefOf(name), note: times, html: effect ? `<p>${effect}</p>` : '' };
      });

      const result: Enemy = {
        id: slug(enemy.name),
        title: enemy.name,
        faction: enemy.faction,
        factionHref: pages.find(({ title }) => title.replace(/^The /, '') === enemy.faction)?.href,
        level: enemy.level,
        role: enemy.role,
        boss: enemy.boss > 1,
        description: enemy.description,
        facts: facts.filter(([, value]) => value),
        attacks: attacks.map(({ weapon, bonus, comboBonus, style, damageBonus }) => ({
          title: weapon.title,
          href: hrefOf(weapon.title),
          bonus: signed(bonus),
          inCombo: comboBonus === bonus ? '' : signed(comboBonus),
          style,
          damage: `${weapon.damage}${damageBonus ? ` ${damageBonus < 0 ? '−' : '+'} ${Math.abs(damageBonus)}` : ''} ${weapon.type}`,
          range: weapon.range,
          critical: weapon.critical === '20' ? '' : weapon.critical,
        })),
        combo,
        scores: attributes.map((name) => ({
          name: `${name.slice(0, 3).toUpperCase()}`,
          score: enemy.scores[name.toLowerCase() as Lowercase<Attribute>],
          skills: skillsOf[name].map((skill) => ({ name: skill, total: signed(sheet.totals[skill]), proficient: enemy.proficient.includes(skill) })),
        })),
        tactics: enemy.tactics,
        powers: enemy.powers.map(({ name, when, proposed, rules }) => ({ title: name, when, proposed, rules: rules.split(/\n\s*\n/) })),
        feats: known.map((feat) => ({ title: feat.title, href: feat.href, note: saveOf(feat), html: feat.growsWith ? grown(feat, trained) : feat.html })),
        spells: cast.map(({ title, href, rank, mana, target, range, save, attack, html }) => ({
          title,
          href,
          note: manaNames(rank, mana),
          html: `<p>${[target.endsWith('the caster') ? '' : range, target, attack && 'Against AC', save].filter(Boolean).join('. ')}.</p>${html}`,
        })),
        gear: [...carried, ...packed],
        names: [],
      };
      result.names = [...result.attacks, ...result.powers, ...result.feats, ...result.spells, ...result.gear].map(({ title }) => title);
      return { rank: enemy.rank, result };
    })
    .sort((a, b) => a.result.faction.localeCompare(b.result.faction) || a.rank - b.rank || a.result.level - b.result.level)
    .map(({ result }) => result);
}

/** A Domain Feat, up to the level the enemy has. */
function grown(feat: { html: string; more: string; growsWith: string }, trained: Record<string, number>) {
  const level = trained[feat.growsWith] ?? 0;
  const parts = feat.more.split(/(?=<h4>)/).filter((part) => Number(part.match(/^<h4>.*?(\d+)<\/h4>/)?.[1] ?? 0) <= level);
  return feat.html + parts.join('');
}
