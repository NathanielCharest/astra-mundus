// Draws the PDF character sheet: letter size, in grays to save ink, with fields to type in and buttons that roll dice.
// What the buttons do is in sheet-macros.js. The character's own words only ever go into fields, never into those scripts.
// Buttons, dice results and the running count of HP and mana do not print, so paper has empty boxes to write in.
import fontkit from '@pdf-lib/fontkit';
import {
  AnnotationFlags, grayscale, PDFDocument, PDFHexString, PDFName, StandardFonts, TextAlignment,
  type PDFButton, type PDFCheckBox, type PDFFont, type PDFPage, type PDFTextField,
} from 'pdf-lib';
import bodyUrl from '@fontsource/alegreya-sans/files/alegreya-sans-latin-400-normal.woff?url';
import boldUrl from '@fontsource/alegreya-sans/files/alegreya-sans-latin-700-normal.woff?url';
import titleUrl from '@fontsource/amarante/files/amarante-latin-400-normal.woff?url';
import { attributes, modifier, skillsOf, type Attack, type Book, type BookFeat, type BookSpell, type Character, type Sheet } from '../character';
import macros from './sheet-macros.js?raw';

const width = 612;
const height = 792;
const edge = 30;
const inner = width - 2 * edge;
const ink = grayscale(0.1);
const soft = grayscale(0.42);
const line = grayscale(0.62);
const faint = grayscale(0.82);

/** Attacks and spells on the first page for each. More go on a page of their own. */
const attackRows = 6;
const spellRows = 23;

const signed = (value: number) => (value < 0 ? `-${-value}` : `+${value}`);

interface FieldStyle {
  size?: number;
  center?: boolean;
  long?: boolean;
  /** False for what changes during play, which stays off the paper. */
  print?: boolean;
  tip?: string;
  /** A thin outline, for the empty boxes that are only on the screen. */
  outline?: boolean;
}

/** Makes the PDF. Without a character, it is a blank sheet. */
export async function makePdf(made: { character: Character; sheet: Sheet } | undefined, book: Book, feats: (feat: BookFeat) => string, spellText: (spell: BookSpell) => string, print = false) {
  const { character, sheet } = made ?? {};
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const load = async (url: string) => doc.embedFont(await (await fetch(url)).arrayBuffer(), { subset: true, features: { lnum: true } });
  const [body, bold, display] = await Promise.all([load(bodyUrl), load(boldUrl), load(titleUrl)]);
  // Readers redraw a field after each change, and every reader has Helvetica for that.
  const typed = await doc.embedFont(StandardFonts.Helvetica);
  const typedBold = await doc.embedFont(StandardFonts.HelveticaBold);
  const form = doc.getForm();
  doc.setTitle(character ? `${character.name || 'Unnamed'}, Astra Mundus character sheet` : 'Astra Mundus character sheet', { showInWindowTitleBar: true });
  doc.setLanguage('en');
  doc.addJavaScript('sheet', macros);
  if (print) doc.addJavaScript('zprint', 'this.print(true);');

  const able = new Map([body, bold, display, typed].map((font) => [font, new Set(font.getCharacterSet())]));
  /** Swaps letters the font lacks for plain ones, so that no name can stop the sheet. */
  const fit = (text: string, font: PDFFont) =>
    [...text.replace(/\r\n?/g, '\n').replace(/\t/g, ' ')]
      .map((letter) => {
        const has = (one: string) => one === '\n' || able.get(font)!.has(one.codePointAt(0)!);
        if (has(letter)) return letter;
        if (letter === '\u2212') return '-';
        return [...letter.normalize('NFD')].filter((part) => !/\p{M}/u.test(part) && has(part)).join('') || '?';
      })
      .join('');

  let page: PDFPage;
  const label = (text: string, x: number, y: number, size = 8, font = body, color = soft, align: 'left' | 'center' | 'right' = 'left') => {
    const shown = fit(text, font);
    const wide = font.widthOfTextAtSize(shown, size);
    page.drawText(shown, { x: align === 'left' ? x : align === 'center' ? x - wide / 2 : x - wide, y: height - y, size, font, color });
    return wide;
  };
  const heading = (text: string, x: number, y: number, right = width - edge) => {
    const wide = label(text, x, y, 13, display, ink);
    page.drawLine({ start: { x: x + wide + 6, y: height - y + 3.5 }, end: { x: right, y: height - y + 3.5 }, thickness: 0.5, color: line });
    return wide;
  };
  const frame = (x: number, y: number, w: number, h: number) =>
    page.drawRectangle({ x, y: height - y - h, width: w, height: h, borderColor: line, borderWidth: 0.7 });
  const rule = (x: number, y: number, w: number, color = faint) =>
    page.drawLine({ start: { x, y: height - y }, end: { x: x + w, y: height - y }, thickness: 0.5, color });

  const finish = (field: PDFTextField | PDFButton | PDFCheckBox, prints: boolean, tip?: string) => {
    if (tip) field.acroField.dict.set(PDFName.of('TU'), PDFHexString.fromText(tip));
    for (const widget of field.acroField.getWidgets()) widget.setFlagTo(AnnotationFlags.Print, prints);
  };
  /** A box to type in, filled in with a value. */
  const box = (name: string, value: string | number, x: number, y: number, w: number, h: number, { size = 9, center, long, print: prints = true, tip, outline }: FieldStyle = {}) => {
    const field = form.createTextField(name);
    if (long) field.enableMultiline();
    if (center) field.setAlignment(TextAlignment.Center);
    const shown = fit(String(value), typed);
    field.addToPage(page, { x, y: height - y - h, width: w, height: h, font: typed, textColor: ink, borderWidth: outline ? 0.5 : 0, borderColor: outline ? line : undefined, backgroundColor: undefined });
    // A value that is too wide for its box is set smaller.
    const wide = typed.widthOfTextAtSize(shown.replace(/\n/g, ' ') || ' ', size);
    field.setFontSize(long ? size : Math.max(4.5, Math.min(size, Math.floor(((w - 5) / wide) * size * 2) / 2)));
    if (shown) field.setText(shown);
    field.disableSpellChecking();
    finish(field, prints, tip ?? name.replace(/_/g, ' '));
    return field;
  };
  /** A button for the screen. */
  const button = (name: string, caption: string, script: string, x: number, y: number, w: number, h: number, tip: string, size = 7.5) => {
    const field = form.createButton(name);
    field.addToPage(caption, page, {
      x, y: height - y - h, width: w, height: h, font: typedBold, textColor: ink, backgroundColor: grayscale(0.9), borderColor: line, borderWidth: 0.5,
    });
    field.setFontSize(size);
    field.acroField.getWidgets()[0].dict.set(PDFName.of('A'), doc.context.obj({ S: 'JavaScript', JS: PDFHexString.fromText(script) }));
    finish(field, false, tip);
  };
  /** A box to tick on the screen, over a printed one to tick on paper. */
  const tick = (name: string, x: number, y: number, tip: string, prints = false, on = false) => {
    frame(x, y, 9, 9);
    const field = form.createCheckBox(name);
    field.addToPage(page, { x, y: height - y - 9, width: 9, height: 9, textColor: ink, borderWidth: 0, borderColor: undefined, backgroundColor: undefined });
    if (on) field.check();
    finish(field, prints, tip);
  };

  /** Shows fields from the first page again at the top of a page, so that a spell's result appears beside its button. */
  const mirror = (top: number) => {
    frame(edge, top, inner, 46);
    label('Rolls and scratch space', edge + 7, top + 11, 8.5);
    const style = { height: 30, font: typed, textColor: ink, borderWidth: 0, borderColor: undefined, backgroundColor: undefined };
    const words = (name: string, text: string, left: number) => box(name, text, left, top + 2, 56, 12, { size: 8, print: false }).enableReadOnly();
    const number = String(pages.length);
    form.getTextField('result').addToPage(page, { ...style, x: edge + 5, y: height - top - 44, width: 330 });
    form.getTextField('mana').addToPage(page, { ...style, x: edge + 342, y: height - top - 44, width: 62 });
    words(`mana_label${number}`, 'Mana', edge + 342);
    ([['advantage', 'Advantage', 412, 5], ['disadvantage', 'Disadvant.', 477, 5], ['critical', 'Critical', 412, 20]] as const).forEach(([name, title, left, down]) => {
      form.getCheckBox(name).addToPage(page, { x: edge + left, y: height - top - down - 9, width: 9, height: 9, textColor: ink, borderColor: line, borderWidth: 0.7, backgroundColor: grayscale(1) });
      box(`${name}_label${number}`, title, edge + left + 10, top + down - 2, 54, 13, { size: 8, print: false }).enableReadOnly();
    });
    button(`undo${number}`, 'Undo', 'undo(this);', edge + 477, top + 27, 65, 14, 'Undo the last change to HP, mana or the Barrier');
    for (const field of ['result', 'mana']) for (const widget of form.getTextField(field).acroField.getWidgets()) widget.setFlagTo(AnnotationFlags.Print, false);
    for (const field of ['advantage', 'disadvantage', 'critical']) for (const widget of form.getCheckBox(field).acroField.getWidgets()) widget.setFlagTo(AnnotationFlags.Print, false);
    return top + 46;
  };

  const pages: PDFPage[] = [];
  const turnPage = () => {
    page = doc.addPage([width, height]);
    pages.push(page);
    return edge + 10;
  };
  const feat = (title: string) => sheet?.feats.some((one) => one.feat.title === title) ?? false;
  const level = (name: string) => sheet?.trained[name] ?? 0;

  // Page 1: what a player needs in a fight

  let y = turnPage();
  box('name', character?.name ?? '', edge - 2, y - 14, 330, 24, { size: 18, tip: 'Name' });
  rule(edge, y + 11, 326, line);
  label('ASTRA MUNDUS', width - edge, y + 3, 15, display, ink, 'right');
  y += 26;
  const facts: [string, string, string | number, number][] = [
    ['level', 'Master Level', character?.level ?? '', 52],
    ['background', 'Background', character?.background ?? '', 96],
    ['concept', 'Who they are', character?.concept ?? '', 224],
    ['player', 'Player', '', 144],
  ];
  let x = edge;
  for (const [name, title, value, w] of facts) {
    box(name, value, x - 2, y - 10, w + 2, 14, { tip: title });
    rule(x, y + 4, w, line);
    label(title, x, y + 12, 7.5);
    x += w + 12;
  }

  // HP, Barrier and mana
  y += 20;
  const barrier = feat('Barrier');
  const force = level('Force');
  const barrierMost = barrier ? force * 5 + (force >= 2 ? sheet!.modifiers.Imagination : 0) : '';
  const third = (inner - 16) / 3;
  const pool = (at: number, title: string, name: string, most: string | number, acts: [string, string, string][]) => {
    const left = edge + at * (third + 8);
    frame(left, y, third, 74);
    label(title, left + 7, y + 13, 11, bold, ink);
    box(name, most, left + 7, y + 18, 86, 30, { size: 24, center: true, print: false, tip: `${title} now` });
    label('maximum', left + 101, y + 25, 7.5);
    box(`${name}_max`, most, left + 99, y + 28, 62, 19, { size: 14, tip: `Maximum ${title}` });
    rule(left + 101, y + 48, 58, line);
    if (!acts.length) return;
    box(`${name}_by`, '', left + 7, y + 54, 34, 15, { size: 10, center: true, print: false, tip: `How much ${title}`, outline: true });
    const wide = (third - 14 - 34 - 5 * acts.length) / acts.length;
    acts.forEach(([caption, script, tip], index) => button(`${name}_do${index}`, caption, script, left + 46 + index * (wide + 5), y + 54, wide, 15, tip));
  };
  pool(0, 'HP', 'hp', sheet?.hp ?? '', [
    ['Damage', 'hurt(this);', 'Take the amount on the left as damage. Temporary HP goes first.'],
    ['Heal', 'heal(this);', 'Heal the amount on the left.'],
  ]);
  pool(1, barrier ? 'Barrier' : 'Temporary HP', 'barrier', barrierMost, barrier || !made
    ? [['Recharge Barrier', 'recharge(this);', 'Spend the mana on the left, at 5 HP each. Leave it empty to spend as much as one action allows.']]
    : []);
  pool(2, 'Mana', 'mana', sheet?.mana ?? '', [
    ['Spend', 'mana(this, -1);', 'Spend the amount on the left.'],
    ['Regain', 'mana(this, 1);', 'Regain the amount on the left.'],
  ]);

  // Numbers that are used all the time
  y += 82;
  const primal = sheet?.casting.find(({ saveDc }) => saveDc !== sheet.saveDc);
  const saveDc = !sheet ? '' : !sheet.casting.length ? '' : primal ? (sheet.casting.length === 1 ? primal.saveDc : `${sheet.saveDc} (Primal ${primal.saveDc})`) : sheet.saveDc;
  const death = sheet ? signed(Math.max(sheet.totals.Abstain, feat('Walk It Off') ? sheet.totals.Insouciance : -99)) : '';
  const quick: [string, string, string | number, string?][] = [
    ['ac', 'AC', sheet?.ac ?? ''],
    ['speed', 'Speed', sheet ? `${sheet.speed} ft` : ''],
    ['proficiency', 'Proficiency', sheet ? signed(sheet.proficiency) : ''],
    ['save_dc', 'Save DC', saveDc],
    ['spot', 'Spot', sheet ? signed(sheet.modifiers.Perception) : '', "check(this, 'Spot', 'spot');"],
    ['dodge', 'Spot to dodge', sheet ? signed(sheet.modifiers.Perception + sheet.modifiers.Reaction) : '', "check(this, 'Spot to dodge', 'dodge');"],
  ];
  const cell = (inner - 5 * 6) / 6;
  quick.forEach(([name, title, value, script], index) => {
    const left = edge + index * (cell + 6);
    frame(left, y, cell, 36);
    label(title, left + cell / 2, y + 10, 8.5, body, soft, 'center');
    box(name, value, left + 3, y + 13, cell - 6, 20, { size: 15, center: true, tip: title });
    if (script) button(`${name}_roll`, 'd20', script, left + cell - 23, y + 16, 19, 13, `Roll: ${title}`, 7);
  });

  // Attributes and skills
  y += 44;
  const column = (inner - 12) / 3;
  attributes.forEach((name, index) => {
    const left = edge + (index % 3) * (column + 6);
    const top = y + Math.floor(index / 3) * 69;
    frame(left, top, column, 63);
    label(name, left + 7, top + 14, 11, bold, ink);
    box(`score_${name}`, sheet?.worn[name] ?? '', left + column - 58, top + 3, 26, 14, { size: 11, center: true, tip: `${name} score` });
    box(`mod_${name}`, sheet ? signed(modifier(sheet.worn[name])) : '', left + column - 31, top + 3, 26, 14, { size: 11, center: true, tip: `${name} modifier` });
    button(`roll_${name}`, 'd20', `check(this, '${name}', 'mod_${name}');`, left + column - 79, top + 4, 19, 12, `Roll ${name}`, 7);
    rule(left + 7, top + 18.5, column - 14);
    skillsOf[name].forEach((skill, row) => {
      const at = top + 21 + row * 13.5;
      const id = skill.replace(' ', '');
      tick(`prof_${id}`, left + 7, at + 1.5, `Proficient in ${skill}`, true, sheet?.proficient.includes(skill));
      label(skill, left + 21, at + 9.5, 10, body, ink);
      box(`skill_${id}`, sheet ? signed(sheet.totals[skill]) : '', left + column - 31, at - 0.5, 26, 13, { size: 10, center: true, tip: skill });
      button(`roll_${id}`, 'd20', `check(this, '${skill}', 'skill_${id}');`, left + column - 79, at, 19, 12, `Roll ${skill}`, 7);
    });
    // Short Rest healing uses Insouciance, and this panel has a row to spare.
    if (name === 'Constitution') {
      const at = top + 21 + 2 * 13.5;
      label('Short Rest', left + 7, at + 9.5, 10, body, ink);
      for (let count = 1; count <= 2; count++) tick(`short${count}`, left + 57 + (count - 1) * 13, at + 1.5, `Short Rest healing used: ${count}`);
      button('short_rest', 'Rest', 'shortRest(this);', left + column - 79, at, 24, 12, 'Roll the Short Rest healing. It works twice between Long Rests', 7);
      box('short_dice', sheet ? (sheet.modifiers.Insouciance > 0 ? `${sheet.modifiers.Insouciance}d8` : '0') : '', left + column - 41, at - 0.5, 36, 13, { size: 10, center: true, tip: 'Short Rest healing: a d8 for each point of Insouciance modifier' });
    }
  });

  // The dice tray, which is scratch space on paper
  y += 143;
  frame(edge, y, inner, 78);
  label('Rolls and scratch space', edge + 7, y + 11, 8.5);
  box('result', made ? 'Press a button to roll.' : '', edge + 5, y + 14, 250, 61, { size: 11, long: true, print: false, tip: 'The last result' }).enableReadOnly();
  box('log', '', edge + 259, y + 14, 158, 61, { size: 7, long: true, print: false, tip: 'Earlier results' }).enableReadOnly();
  const tray = edge + 423;
  const setting = (name: string, title: string, left: number, top: number, tip: string) => {
    const field = form.createCheckBox(name);
    field.addToPage(page, { x: left, y: height - top - 9, width: 9, height: 9, textColor: ink, borderColor: line, borderWidth: 0.7, backgroundColor: grayscale(1) });
    finish(field, false, tip);
    // The words are a field too, so that they stay off the paper.
    const words = box(`${name}_label`, title, left + 10, top - 2, 54, 13, { size: 8, print: false, tip: title });
    words.enableReadOnly();
  };
  setting('advantage', 'Advantage', tray, y + 5, 'Roll the next d20 twice and keep the higher');
  setting('disadvantage', 'Disadvant.', tray + 65, y + 5, 'Roll the next d20 twice and keep the lower');
  setting('critical', 'Critical', tray, y + 20, 'Multiply the dice of the next damage roll');
  box('bonus_label', 'Bonus', tray + 65, y + 18, 32, 13, { size: 8, print: false }).enableReadOnly();
  box('bonus', '', tray + 97, y + 18, 26, 13, { center: true, print: false, tip: 'Added to the next d20 roll, then cleared', outline: true });
  box('dice', '1d6', tray, y + 37, 74, 16, { size: 10, center: true, print: false, tip: 'Any dice, such as 2d6+3', outline: true });
  button('dice_roll', 'Roll dice', 'rollDice(this);', tray + 78, y + 37, 45, 16, 'Roll the dice on the left');
  button('undo', 'Undo', 'undo(this);', tray, y + 58, 59, 15, 'Undo the last change to HP, mana or the Barrier');
  button('rest', 'Long Rest', 'longRest(this);', tray + 63, y + 58, 60, 15, 'Fill HP, mana and the Barrier, and clear the rest');

  // Attacks
  const attacks = sheet?.attacks ?? [];
  const critical = ({ weapon, style }: Attack) => {
    const own = Number(weapon.critical.match(/\d+/)?.[0] ?? 20);
    const at = level(style);
    if (style === 'Grace' && at >= 5) return `${Math.min(own, 19)} / 17`;
    return (style === 'Grace' || style === 'Studious') && at >= 4 ? `${own} / ${own - 1}` : String(own);
  };
  const drawAttacks = (top: number, from: number, rows: number) => {
    heading('Attacks', edge, top);
    const columns: [string, string, number, number][] = [
      ['name', 'Weapon', 0, 112],
      ['style', 'Style and range', 116, 92],
      ['bonus', 'Attack', 212, 30],
      ['combo', 'Combo', 266, 50],
      ['damage', 'Damage', 340, 66],
      ['type', 'Type', 434, 62],
      ['crit', 'Critical on', 500, 52],
    ];
    for (const [, title, left] of columns) label(title, edge + left + 2, top + 11, 7.5);
    for (let row = 0; row < rows; row++) {
      const index = from + row;
      const one = attacks[index];
      const at = top + 14 + row * 17;
      const values: Record<string, string | number> = one
        ? {
            name: one.weapon.title,
            style: [one.style || 'No Style', one.weapon.ranged && one.weapon.range].filter(Boolean).join(', '),
            bonus: signed(one.bonus),
            combo: `${one.combo} at ${signed(one.comboBonus)}`,
            damage: `${one.weapon.damage}${one.damageBonus ? signed(one.damageBonus) : ''}`,
            type: one.weapon.type,
            crit: critical(one),
          }
        : {};
      for (const [name, title, left, w] of columns) box(`atk${index}_${name}`, values[name] ?? '', edge + left, at, w, 15, { tip: `${title}, line ${index + 1}` });
      button(`atk${index}_do1`, 'd20', `attack(this, ${index});`, edge + 243, at + 1.5, 19, 12, 'Roll one attack', 7);
      button(`atk${index}_do2`, 'All', `combo(this, ${index});`, edge + 317, at + 1.5, 19, 12, 'Roll every attack of a full attack combo', 7);
      button(`atk${index}_do3`, 'Roll', `damage(this, ${index});`, edge + 407, at + 1.5, 22, 12, 'Roll the damage of one hit', 7);
      rule(edge, at + 16, inner);
    }
    return top + 14 + rows * 17;
  };
  y = drawAttacks(y + 94, 0, attackRows) + 8;

  // The turn and death checks
  const half = (inner - 8) / 2;
  frame(edge, y, half, 46);
  label('This turn', edge + 7, y + 12, 10, bold, ink);
  ([['act1', 'Action', 7], ['act2', 'Action', 52], ['react', 'Reaction', 97], ['spotting', 'Spotting', 151]] as [string, string, number][]).forEach(([name, title, left]) => {
    tick(name, edge + left, y + 19, title);
    label(title, edge + left + 12, y + 26.5, 8.5, body, ink);
  });
  label('Channeling', edge + 7, y + 41, 8.5, body, ink);
  box('channeling', '', edge + 50, y + 32, half - 56, 12, { size: 8, print: false, tip: 'The spell you are channeling' });
  rule(edge + 52, y + 43, half - 60);
  button('turn', 'New turn', 'newTurn(this);', edge + half - 55, y + 4, 49, 13, 'Clear the boxes for a new turn');

  const right = edge + half + 8;
  frame(right, y, half, 46);
  label('Death checks', right + 7, y + 12, 10, bold, ink);
  label('at 0 HP or lower, against DC 11', right + 64, y + 12, 8);
  box('death', death, right + 7, y + 19, 32, 18, { size: 13, center: true, tip: 'Death check bonus' });
  rule(right + 9, y + 38, 28, line);
  button('death_roll', 'd20', 'deathCheck(this);', right + 42, y + 22, 22, 14, 'Roll a death check', 7);
  ([['good', 'Successes in a row', 18], ['bad', 'Failures', 32]] as [string, string, number][]).forEach(([name, title, down]) => {
    label(title, right + 176, y + down + 7.5, 8.5, body, ink, 'right');
    for (let count = 1; count <= 3; count++) tick(`${name}${count}`, right + 182 + (count - 1) * 14, y + down, `${title}: ${count}`);
  });

  // Levels that grow
  y += 60;
  const groups: [string, string[]][] = [['Weapon Styles', book.styles], ['Affinities', book.domains], ['Knowledge Bases', book.knowledge]];
  groups.forEach(([title, names], index) => {
    const left = edge + index * (column + 6);
    label(title, left, y, 10, bold, ink);
    label('Level', left + column - 62, y, 7.5, body, soft, 'center');
    label('Experience', left + column - 22, y, 7.5, body, soft, 'center');
    rule(left, y + 3, column, line);
    names.forEach((name, row) => {
      const at = y + 4 + row * 13.6;
      if (index === 0) tick(`prof_${name}`, left, at + 2.3, `Proficient in ${name}`, true, sheet?.proficient.includes(name));
      label(name, left + (index === 0 ? 13 : 0), at + 9.8, 9.5, body, ink);
      box(`lvl_${name}`, level(name) || '', left + column - 76, at + 0.8, 28, 12, { center: true, tip: `${name} level` });
      box(`exp_${name}`, '', left + column - 44, at + 0.8, 44, 12, { size: 8, center: true, tip: `${name} experience` });
      rule(left, at + 13.4, column);
      if (index === 2) button(`lend_${name}`, 'Use', `lend(this, '${name}', 'lvl_${name}');`, left + column - 97, at + 1.5, 20, 10.5, `Add the ${name} level to your next d20 roll`, 6.5);
    });
    if (index === 1) {
      const at = y + 4 + names.length * 13.6;
      tick('prof_Casting', left, at + 3, 'Proficient in casting rolls', true, sheet?.proficient.includes('Casting rolls'));
      label('Proficient in casting rolls', left + 13, at + 10.5, 9.5, body, ink);
    }
  });

  // Magic

  const caster = !made || sheet!.casting.length > 0;
  const spells = sheet
    ? [
        ...sheet.cantrips.flatMap(({ taken }) => taken).map((spell) => ({ spell, kept: 'Cantrip' })),
        ...sheet.memorized.map((spell) => ({ spell, kept: 'Memorized' })),
        ...sheet.ready.map((spell) => ({ spell, kept: 'Readied' })),
      ]
    : [];
  const drawSpells = (top: number, from: number, rows: number) => {
    const columns: [string, string, number, number][] = [
      ['name', 'Spell', 0, 108],
      ['kept', 'Kept as', 110, 50],
      ['rank', 'Rank', 162, 24],
      ['casting', 'Casting', 188, 92],
      ['about', 'Range and save', 282, 106],
      ['hit', 'To hit', 390, 26],
      ['dice', 'Dice', 418, 54],
      ['up', 'Per rank', 474, 42],
    ];
    for (const [, title, left] of columns) label(title, edge + left + 2, top, 7.5);
    rule(edge, top + 3, inner, line);
    for (let row = 0; row < rows; row++) {
      const index = from + row;
      const one = spells[index];
      const at = top + 4 + row * 17;
      const values: Record<string, string | number> = {};
      if (one) {
        const { spell, kept } = one;
        const casting = sheet!.casting.find(({ domain }) => domain === spell.domain);
        const grown = spell.growsAt.filter((least) => character!.level >= least).length;
        Object.assign(values, {
          name: spell.title,
          kept,
          rank: spell.rank,
          casting: spell.casting.replace(/:.*/, '') + (spell.reaction ? `, ${spell.reaction.toLowerCase()}` : ''),
          about: [spell.range, spell.save].filter(Boolean).join(', '),
          hit: spell.attack && casting ? signed(Math.max(...casting.rolls.filter(({ element }) => spell.elements.includes(element)).map(({ bonus }) => bonus))) : '',
          dice: addDice(spell.dice, spell.add, grown),
          up: spell.rank && spell.add ? `+${spell.add}` : '',
        });
      }
      for (const [name, title, left, w] of columns) {
        box(`sp${index}_${name}`, values[name] ?? '', edge + left, at, w, 15, { size: 8.5, center: ['rank', 'hit'].includes(name), tip: `${title}, line ${index + 1}` });
      }
      // What the buttons need and the player does not: the spell's own rank, and its save DC.
      for (const [name, value] of [['base', one?.spell.rank ?? ''], ['dc', one ? (sheet!.casting.find(({ domain }) => domain === one.spell.domain)?.saveDc ?? sheet!.saveDc) : '']] as const) {
        const field = box(`sp${index}_${name}`, value, edge, at, 1, 1, { print: false });
        for (const widget of field.acroField.getWidgets()) widget.setFlagTo(AnnotationFlags.Hidden, true);
      }
      button(`sp${index}_do`, 'Cast', `cast(this, ${index});`, edge + inner - 33, at + 1.5, 33, 12, 'Pay the mana and roll. Write a higher rank first to upcast.', 7);
      rule(edge, at + 16, inner);
    }
    return top + 4 + rows * 17;
  };
  if (caster) {
    y = mirror(turnPage() - 10) + 20;
    heading('Casting rolls', edge, y);
    y += 15;
    const shown = sheet ? sheet.casting : book.domains.map((domain) => ({ domain, level: 0, rolls: ['Incantation', 'Sigil', 'Material', 'Channeling'].map((element) => ({ element, bonus: 0 })), saveDc: 0 }));
    const wide = 94;
    shown[0]?.rolls.forEach(({ element }, index) => label(element, edge + 92 + index * wide, y, 8.5));
    label('Save DC', edge + 92 + 4 * wide, y, 8.5);
    shown.forEach(({ domain, level: at, rolls, saveDc: dc }, row) => {
      const top = y + 3 + row * 15;
      label(at ? `${domain} ${at}` : domain, edge, top + 10.5, 10.5, bold, ink);
      rolls.forEach(({ element, bonus }, index) => {
        box(`cast_${domain}_${element}`, sheet ? signed(bonus) : '', edge + 88 + index * wide, top, 30, 14, { size: 10, center: true, tip: `${domain}, ${element}` });
        button(`cast_${domain}_${element}_roll`, 'd20', `check(this, '${domain}, ${element}', 'cast_${domain}_${element}');`, edge + 120 + index * wide, top + 1, 19, 12, `Roll ${domain} with ${element}`, 7);
      });
      box(`cast_${domain}_dc`, sheet ? dc : '', edge + 88 + 4 * wide, top, 34, 14, { size: 10, center: true, tip: `${domain} save DC` });
      rule(edge, top + 14.5, inner);
    });
    y += 3 + shown.length * 15 + 22;
    heading('Spells', edge, y);
    y += 13;
    const room = sheet ? `Room for ${sheet.readiedLimit} Readied and ${sheet.memorizedLimit} Memorized. ` : '';
    label(`${room}${sheet ? 'Any other ranked spell' : 'A ranked spell that is not Readied or Memorized'} takes an Imagination check first${sheet ? ` (${signed(sheet.totals.Imagination)})` : ''}, against DC 13 + 2 for each rank.`, edge, y, 9, body, ink);
    y += 12;
    label('Mana by rank: 1, 3, 6, 10, 15. To upcast, write a higher rank. Each rank adds the Per rank dice.', edge, y, 9, body, ink);
    // Only for the buttons, so it stays off the paper.
    box('discount_label', 'Mana discount', width - edge - 88, y - 9.5, 62, 13, { size: 8, print: false }).enableReadOnly();
    box('discount', '', width - edge - 24, y - 9.5, 24, 13, { center: true, print: false, tip: 'Taken off the cost of each spell, to no less than 1, such as with a Totem', outline: true });
    y += 17;
    const rows = spellRows;
    y = drawSpells(y, 0, rows);
    if (y < height - 120) {
      // A few affinities leave room for the materials and crystals that casters carry.
      heading('Materials and crystals', edge, y + 22);
      box('materials', '', edge, y + 28, inner, height - edge - y - 34, { long: true, tip: 'Materials and crystals' });
      frame(edge, y + 28, inner, height - edge - y - 34);
    }
    for (let from = rows; from < spells.length; from += 36) {
      y = mirror(turnPage() - 10) + 20;
      heading('More spells', edge, y);
      drawSpells(y + 14, from, Math.min(36, spells.length - from + 4));
    }
  }

  // Belongings and the story so far

  y = turnPage();
  if (attacks.length > attackRows) y = drawAttacks(y, attackRows, Math.min(20, attacks.length - attackRows)) + 20;
  heading('Carrying', edge, y, edge + 264);
  heading('Wearing', edge + 276, y);
  const wearing = sheet ? [character!.armor || 'No armor', sheet.shield && 'a shield'].filter(Boolean).join(' and ') : '';
  box('wearing', wearing, edge + 274, y + 6, inner - 274, 16, { tip: 'Wearing' });
  rule(edge + 276, y + 23, inner - 276, line);
  label('Hardening', edge + 276, y + 37, 9, body, ink);
  box('hardening', '', edge + 318, y + 27, inner - 318, 14, { tip: 'Hardening, and against what' });
  rule(edge + 320, y + 41, inner - 320);
  label('Money', edge + 276, y + 54, 9, body, ink);
  box('money', '', edge + 318, y + 44, inner - 318, 14, { tip: 'Money' });
  rule(edge + 320, y + 58, inner - 320);
  const top = y + 80;
  heading('Injuries and Traumas', edge + 276, top);
  label('What it is, and how to act around it', edge + 278, top + 11, 7.5);
  label('Penalty', edge + 458, top + 11, 7.5);
  label('Treated', edge + 506, top + 11, 7.5);
  for (let row = 0; row < 5; row++) {
    const at = top + 14 + row * 17;
    box(`hurt${row}`, '', edge + 276, at, 178, 15, { tip: `Injury or Trauma ${row + 1}` });
    box(`hurt${row}_penalty`, '', edge + 456, at, 44, 15, { center: true, tip: 'Penalty' });
    box(`hurt${row}_gauge`, '', edge + 504, at, inner - 504, 15, { center: true, tip: 'Treatment so far' });
    rule(edge + 276, at + 16, inner - 276);
  }
  /** How tall some writing is in a box, and the size that makes it fit if it is taller than the box can be. */
  const written = (text: string, wide: number, size: number, most: number) => {
    const tall = (at: number) => {
      const lines = fit(text, typed).split('\n').reduce((sum, one) => {
        let used = 0;
        let count = 1;
        for (const word of one.split(' ')) {
          const next = typed.widthOfTextAtSize(`${word} `, at);
          if (used && used + next > wide - 8) {
            count++;
            used = 0;
          }
          used += next;
          count += Math.floor(next / wide);
        }
        return sum + count;
      }, 0);
      return lines * at * 1.2 + 12;
    };
    while (size > 4.5 && tall(size) > most) size -= 0.5;
    return { size, tall: tall(size) };
  };
  const carried = written(character?.carrying ?? '', 260, 9, 380);
  const low = Math.max(top + 14 + 5 * 17, y + 9 + carried.tall);
  frame(edge, y + 7, 264, low - y - 7);
  box('carrying', character?.carrying ?? '', edge + 2, y + 9, 260, low - y - 11, { size: carried.size, long: true, tip: 'Carrying' });
  // The text of the Feats and spells starts below the notes. The blank sheet has room to write them there instead.
  const noted = written(character?.notes ?? '', inner - 4, 9.5, height - edge - low - 40);
  const under = made ? Math.min(height - edge, low + 33 + Math.max(noted.tall, 190)) : low + (height - edge - low) * 0.45;
  heading('Notes', edge, low + 22);
  frame(edge, low + 29, inner, under - low - 29);
  box('notes', character?.notes ?? '', edge + 2, low + 31, inner - 4, under - low - 33, { size: noted.size, long: true, tip: 'Notes' });
  if (!made) {
    heading('Feats', edge, under + 22);
    frame(edge, under + 29, inner, height - edge - under - 29);
    box('feats', '', edge + 2, under + 31, inner - 4, height - edge - under - 33, { size: 9.5, long: true, tip: 'Feats' });
  }

  // The words of the Feats and spells, in two columns

  if (sheet && (sheet.feats.length || spells.length)) {
    const gap = 18;
    const narrow = (inner - gap) / 2;
    const bottom = height - edge;
    let side = 0;
    /** Where the columns start: below the notes, and then at the top of each page. */
    let start = under > height - edge - 110 ? turnPage() : under + 14;
    let down = start;
    const room = (need: number) => {
      if (down + need <= bottom) return;
      if (side) {
        side = 0;
        down = start = turnPage();
      } else {
        side = 1;
        down = start;
      }
    };
    const left = () => edge + side * (narrow + gap);
    type Word = { text: string; font: PDFFont };
    const layOut = (words: Word[], size: number, indent: number) => {
      const lines: Word[][] = [[]];
      let used = 0;
      for (const word of words) {
        const wide = word.font.widthOfTextAtSize(word.text, size);
        if (used && used + wide > narrow - indent) {
          lines.push([]);
          used = 0;
        }
        lines.at(-1)!.push(word);
        used += wide + word.font.widthOfTextAtSize(' ', size);
      }
      return lines;
    };
    const paragraph = (words: Word[], size = 9, indent = 0, after = 3.5, color = ink, mark = '') => {
      const leading = size * 1.22;
      const lines = layOut(words, size, indent);
      // Keep two lines together at the foot of a column.
      room(Math.min(2, lines.length) * leading);
      lines.forEach((one, index) => {
        room(leading);
        let at = left() + indent;
        if (mark && !index) label(mark, at - 8, down + size * 0.8, size, body, ink);
        for (const { text, font } of one) at += label(text, at, down + size * 0.8, size, font, color) + font.widthOfTextAtSize(' ', size);
        down += leading;
      });
      down += after;
    };
    const words = (text: string, font = body): Word[] => fit(text, font).split(/\s+/).filter(Boolean).map((part) => ({ text: part, font }));
    /** The words inside an element, with what is bold kept bold. Punctuation stays with the word before it. */
    const wordsOf = (node: Node, font = body): Word[] => {
      const found: Word[] = [];
      let joined = false;
      const walk = (one: Node, now: PDFFont) => {
        if (one instanceof Text) {
          const text = fit(one.data, now);
          const parts = text.split(/\s+/);
          parts.forEach((part, index) => {
            if (!part) return;
            if (!index && joined && found.length) found.at(-1)!.text += part;
            else found.push({ text: part, font: now });
          });
          joined = !/\s$/.test(text);
        } else one.childNodes.forEach((child) => walk(child, one instanceof Element && /^(STRONG|B|TH)$/.test(one.tagName) ? bold : now));
      };
      walk(node, font);
      return found;
    };
    const rich = (html: string) => {
      for (const block of new DOMParser().parseFromString(html, 'text/html').body.children) {
        if (block.tagName === 'UL' || block.tagName === 'OL') for (const item of block.children) paragraph(wordsOf(item), 9, 9, 1.5, ink, '\u2022');
        else if (block.tagName === 'TABLE') {
          const rows = [...block.querySelectorAll('tr')].map((row) => [...row.children]);
          const most = Math.max(...rows.map((row) => row.length));
          const share = narrow / most;
          room(36);
          for (const row of rows) {
            const cells = row.map((one) => breakUp(wordsOf(one), share - 6, 8));
            const tall = Math.max(...cells.map((lines) => lines.length)) * 10 + 2;
            room(tall);
            cells.forEach((lines, index) =>
              lines.forEach((text, at) => label(text, left() + index * share, down + 7 + at * 10, 8, row[index].tagName === 'TH' ? bold : body, ink)));
            down += tall;
            rule(left(), down - 1.5, narrow);
          }
          down += 4;
        } else if (/^H\d$/.test(block.tagName)) {
          room(30);
          paragraph(wordsOf(block, bold), 9.5, 0, 1);
        } else paragraph(wordsOf(block));
      }
    };
    const breakUp = (parts: Word[], wide: number, size: number) => {
      const lines = [''];
      for (const { text, font } of parts) {
        const longer = lines.at(-1) ? `${lines.at(-1)} ${text}` : text;
        if (lines.at(-1) && font.widthOfTextAtSize(longer, size) > wide) lines.push(text);
        else lines[lines.length - 1] = longer;
      }
      return lines;
    };
    const section = (title: string) => {
      room(60);
      heading(title, left(), down + 9, left() + narrow);
      down += 18;
    };
    const entry = (title: string, details: string) => {
      room(44);
      paragraph(words(title, bold), 11, 0, 0);
      if (details) paragraph(words(details), 8, 0, 2.5, soft);
    };
    if (sheet.feats.length) {
      section('Feats');
      for (const { feat: one } of sheet.feats) {
        entry(one.title, [one.label, one.when].filter(Boolean).join(' \u00b7 '));
        rich(feats(one));
        if (one.save) paragraph(words(`Save DC = ${one.save}`), 9);
        down += 5;
      }
    }
    if (spells.length) {
      section('Spells');
      for (const { spell, kept } of spells) {
        entry(spell.title, [kept, spell.rank ? `${spell.domain} ${spell.rank}` : spell.domain, spell.rank ? `${spell.mana} mana` : '', spell.casting, spell.range, spell.target, spell.attack ? 'Against AC' : '', spell.save].filter(Boolean).join(' \u00b7 '));
        paragraph(words(spellText(spell)), 9, 0, 1.5);
        if (spell.upcast) paragraph([...words('Upcast:', bold), ...words(spell.upcast)], 9);
        down += 4;
      }
    }
  }

  pages.forEach((one, index) => {
    page = one;
    label(`${index + 1} of ${pages.length}`, width - edge, height - 14, 7.5, body, soft, 'right');
    label('astra-mundus.neocities.org', edge, height - 14, 7.5, body, soft);
  });
  return doc.save();
}

/** Adds dice to dice a number of times: 2d6 and 1d6 twice is 4d6. */
export function addDice(dice: string, more: string, times: number) {
  const counts = new Map<string, number>();
  const count = (text: string, by: number) => {
    for (const [, many, die] of text.matchAll(/(\d+)(d\d+)/g)) counts.set(die, (counts.get(die) ?? 0) + Number(many) * by);
  };
  count(dice, 1);
  if (times) count(more, times);
  return [...counts].map(([die, many]) => `${many}${die}`).join('+');
}
