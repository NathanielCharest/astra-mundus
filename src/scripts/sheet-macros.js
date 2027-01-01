// What the buttons on the PDF character sheet do. This text goes into the PDF as it is and runs in the PDF reader,
// so it is old, plain JavaScript that uses only what every reader has: getField and value.
// Everything is read from the fields, so the buttons follow whatever the player types over.

var before = null;

function str(doc, name) {
  var field = doc.getField(name);
  return field ? String(field.value) : '';
}
/** The first number in a field, or 0. */
function num(doc, name) {
  var found = str(doc, name).replace(/\u2212/g, '-').match(/[+-]?\d+/);
  return found ? parseInt(found[0], 10) : 0;
}
function put(doc, name, value) {
  var field = doc.getField(name);
  if (field) field.value = String(value);
}
function ticked(doc, name) {
  return str(doc, name) === 'Yes';
}
function tick(doc, name, on) {
  put(doc, name, on ? 'Yes' : 'Off');
}
function signed(value) {
  return (value < 0 ? '- ' : '+ ') + Math.abs(value);
}

/** Shows a result, and moves the last one down into the list. */
function say(doc, text) {
  var last = str(doc, 'result');
  if (last) put(doc, 'log', (last.replace(/[\r\n]+/g, ' / ') + '\n' + str(doc, 'log')).split(/[\r\n]+/).slice(0, 8).join('\n'));
  put(doc, 'result', text);
}

// Dice

function die(sides) {
  return 1 + Math.floor(Math.random() * sides);
}
/** Rolls a d20 with the advantage and bonus that are set. */
function d20(doc, bonus) {
  var good = ticked(doc, 'advantage');
  var bad = ticked(doc, 'disadvantage');
  var one = die(20);
  var two = die(20);
  var kept = good === bad ? one : good ? Math.max(one, two) : Math.min(one, two);
  var all = bonus + num(doc, 'bonus');
  return {
    kept: kept,
    total: kept + all,
    shown: 'd20: ' + (good === bad ? one : one + ' and ' + two + ', keep ' + kept) + ' ' + signed(all)
  };
}
/** Advantage and the bonus are for one roll, or one combo. */
function spent(doc) {
  tick(doc, 'advantage', false);
  tick(doc, 'disadvantage', false);
  put(doc, 'bonus', '');
}
/** Rolls dice written like 2d6+1d4+3. A critical hit multiplies the dice, and not the number added. */
function dice(text, times) {
  var parts = String(text).replace(/\u2212/g, '-').replace(/\s/g, '').match(/[+-]?(\d*d\d+|\d+)/gi) || [];
  var total = 0;
  var shown = [];
  var rolled = false;
  for (var i = 0; i < parts.length; i++) {
    var less = parts[i].charAt(0) === '-';
    var part = parts[i].replace(/^[+-]/, '').toLowerCase().split('d');
    var sum = 0;
    if (part.length > 1) {
      var count = Math.min(200, (part[0] === '' ? 1 : parseInt(part[0], 10)) * times);
      var rolls = [];
      for (var j = 0; j < count; j++) {
        rolls.push(die(Math.max(1, parseInt(part[1], 10))));
        sum += rolls[j];
      }
      rolled = true;
      shown.push((less ? '- ' : shown.length ? '+ ' : '') + count + 'd' + part[1] + ' (' + rolls.join(', ') + ')');
    } else {
      sum = parseInt(part[0], 10);
      shown.push((less ? '- ' : shown.length ? '+ ' : '') + sum);
    }
    total += less ? -sum : sum;
  }
  return { total: total, shown: shown.join(' '), rolled: rolled };
}

/** Any roll of a d20 plus the number in a field. */
function check(doc, title, name) {
  var roll = d20(doc, num(doc, name));
  spent(doc);
  say(doc, title + ': ' + roll.total + '\n' + roll.shown + (roll.kept === 20 ? '. Natural 20' : roll.kept === 1 ? '. Natural 1' : ''));
}
function rollDice(doc) {
  var roll = dice(str(doc, 'dice'), 1);
  say(doc, roll.rolled ? str(doc, 'dice') + ': ' + roll.total + '\n' + roll.shown : 'Write some dice first, such as 2d6+3.');
}
/** Puts the level of a Knowledge Base into the bonus for the next roll. */
function lend(doc, title, name) {
  put(doc, 'bonus', num(doc, name));
  say(doc, title + ' adds ' + num(doc, name) + ' to your next d20 roll.\nNow roll the skill.');
}

// Attacks

/** The lowest d20 that is a critical hit: "19 / 17" is 19, and 17 in a combo. */
function criticalOn(doc, row, combo) {
  var found = str(doc, 'atk' + row + '_crit').match(/\d+/g) || ['20'];
  return parseInt(combo && found.length > 1 ? found[found.length - 1] : found[0], 10);
}
function attack(doc, row) {
  var roll = d20(doc, num(doc, 'atk' + row + '_bonus'));
  var critical = roll.kept >= criticalOn(doc, row, false);
  spent(doc);
  tick(doc, 'critical', critical);
  say(doc, (str(doc, 'atk' + row + '_name') || 'Attack') + ': ' + roll.total + ' to hit' + (critical ? ', CRITICAL' : '') + '\n' + roll.shown);
}
function combo(doc, row) {
  var written = str(doc, 'atk' + row + '_combo').replace(/\u2212/g, '-').match(/[+-]?\d+/g) || [];
  var count = Math.min(20, Math.max(1, written.length ? parseInt(written[0], 10) : 1));
  var bonus = written.length > 1 ? parseInt(written[1], 10) : num(doc, 'atk' + row + '_bonus');
  var from = criticalOn(doc, row, true);
  var shown = [];
  for (var i = 0; i < count; i++) {
    var roll = d20(doc, bonus);
    shown.push(roll.total + (roll.kept >= from ? ' CRITICAL' : roll.kept === 1 ? ' (natural 1)' : ''));
  }
  spent(doc);
  tick(doc, 'critical', false);
  say(doc, (str(doc, 'atk' + row + '_name') || 'Combo') + ', ' + count + ' attacks: ' + shown.join(', ') + '\nRoll damage once for each hit. Tick Critical for a critical hit.');
}
function damage(doc, row) {
  var critical = ticked(doc, 'critical');
  // Aggression 5 triples the dice.
  var times = critical ? (/Aggression/i.test(str(doc, 'atk' + row + '_style')) && num(doc, 'lvl_Aggression') >= 5 ? 3 : 2) : 1;
  var roll = dice(str(doc, 'atk' + row + '_damage'), times);
  tick(doc, 'critical', false);
  say(doc, (str(doc, 'atk' + row + '_name') || 'Weapon') + ' damage: ' + roll.total + (critical ? ', critical' : '') + '\n' + roll.shown);
}

// Spells

function cast(doc, row) {
  var at = 'sp' + row + '_';
  var title = str(doc, at + 'name');
  if (!title) return say(doc, 'There is no spell on that line.');
  var least = num(doc, at + 'base');
  var rank = Math.max(least, Math.min(5, num(doc, at + 'rank')));
  put(doc, at + 'rank', rank);
  var cost = rank ? [0, 1, 3, 6, 10, 15][rank] : 0;
  if (cost) cost = Math.max(1, cost - Math.max(0, num(doc, 'discount')));
  if (cost > num(doc, 'mana')) return say(doc, 'Not enough mana for ' + title + '.\nIt costs ' + cost + ', and you have ' + num(doc, 'mana') + '.');
  keep(doc);
  put(doc, 'mana', num(doc, 'mana') - cost);
  var text = title + (rank > least ? ', upcast to rank ' + rank : '') + (cost ? ' (-' + cost + ' mana)' : '');
  var lines = [];
  var critical = ticked(doc, 'critical');
  var hit = str(doc, at + 'hit');
  if (/\d/.test(hit)) {
    var roll = d20(doc, num(doc, at + 'hit'));
    critical = roll.kept === 20;
    text += ': ' + roll.total + ' to hit' + (critical ? ', CRITICAL' : '');
    lines.push(roll.shown);
    spent(doc);
  }
  var rolled = str(doc, at + 'dice');
  for (var i = least; i < rank; i++) if (str(doc, at + 'up')) rolled += '+' + str(doc, at + 'up').replace(/^\s*\+/, '');
  if (/\dd\d/.test(rolled)) {
    var result = dice(rolled, critical ? 2 : 1);
    lines.push('Roll ' + result.total + ': ' + result.shown);
    tick(doc, 'critical', false);
  }
  if (/save/i.test(str(doc, at + 'about'))) lines.push('Save DC ' + str(doc, at + 'dc'));
  if (/Channeling/i.test(str(doc, at + 'casting'))) put(doc, 'channeling', title);
  say(doc, text + (lines.length ? '\n' + lines.join('. ') : ''));
}

// HP, Barrier and mana

/** Remembers the numbers, for Undo. */
var tracked = ['hp', 'mana', 'barrier', 'channeling', 'good1', 'good2', 'good3', 'bad1', 'bad2', 'bad3', 'act1', 'act2', 'react', 'spotting', 'short1', 'short2'];
function keep(doc) {
  before = {};
  for (var i = 0; i < tracked.length; i++) before[tracked[i]] = str(doc, tracked[i]);
}
function undo(doc) {
  if (!before) return say(doc, 'There is nothing to undo.');
  for (var name in before) put(doc, name, before[name]);
  before = null;
  say(doc, 'Undone. HP ' + str(doc, 'hp') + ', mana ' + str(doc, 'mana') + '.');
}
function amount(doc, name) {
  return Math.max(0, num(doc, name));
}
function hurt(doc) {
  var all = amount(doc, 'hp_by');
  if (!all) return say(doc, 'Write how much damage first.');
  keep(doc);
  var was = num(doc, 'hp');
  var held = Math.min(all, Math.max(0, num(doc, 'barrier')));
  if (held) put(doc, 'barrier', num(doc, 'barrier') - held);
  var now = was - (all - held);
  put(doc, 'hp', now);
  put(doc, 'hp_by', '');
  var text = 'Took ' + all + ' damage. HP ' + now + (held ? '\nThe temporary HP took ' + held + '.' : '\n');
  if (was <= 0 && now < was) {
    mark(doc, 'bad');
    text += ' That counts as a failed death check.';
  } else if (now <= 0 && was > 0) text += ' You are down and bleeding out.';
  else if (str(doc, 'channeling')) text += ' To keep channeling: Focus or Insouciance, DC ' + (10 + all) + '.';
  say(doc, text);
}
function heal(doc) {
  var all = amount(doc, 'hp_by');
  if (!all) return say(doc, 'Write how much healing first.');
  keep(doc);
  var was = num(doc, 'hp');
  var now = Math.max(was, Math.min(num(doc, 'hp_max') || was + all, was + all));
  put(doc, 'hp', now);
  put(doc, 'hp_by', '');
  clearChecks(doc);
  say(doc, 'Healed ' + (now - was) + '. HP ' + now + (was <= 0 ? (now > 0 ? '\nYou wake up.' : '\nThe bleeding stops. You are still unconscious.') : ''));
}
function mana(doc, way) {
  var all = amount(doc, 'mana_by');
  if (!all) return say(doc, 'Write how much mana first.');
  var was = num(doc, 'mana');
  if (way < 0 && all > was) return say(doc, 'You only have ' + was + ' mana.');
  keep(doc);
  var now = way < 0 ? was - all : Math.max(was, Math.min(num(doc, 'mana_max') || was + all, was + all));
  put(doc, 'mana', now);
  put(doc, 'mana_by', '');
  say(doc, (way < 0 ? 'Spent ' : 'Regained ') + Math.abs(now - was) + ' mana. ' + now + ' left.');
}
/** One recharge spends up to the Force level in mana, with no limit from level 6, at 5 HP each. */
function recharge(doc) {
  var room = Math.ceil((num(doc, 'barrier_max') - num(doc, 'barrier')) / 5);
  var force = num(doc, 'lvl_Force');
  var most = Math.min(num(doc, 'mana'), force >= 6 ? room : force, Math.max(0, room));
  var paid = Math.min(most, amount(doc, 'barrier_by') || most);
  if (paid <= 0) return say(doc, room > 0 ? 'There is no mana to recharge the Barrier with.' : 'The Barrier is already full.');
  keep(doc);
  put(doc, 'mana', num(doc, 'mana') - paid);
  put(doc, 'barrier', Math.min(num(doc, 'barrier_max'), num(doc, 'barrier') + 5 * paid));
  put(doc, 'barrier_by', '');
  say(doc, 'Spent ' + paid + ' mana on the Barrier. It holds ' + num(doc, 'barrier') + '.\nThis takes 1 action.');
}

// Turns, death checks and rest

function newTurn(doc) {
  keep(doc);
  tick(doc, 'act1', false);
  tick(doc, 'act2', false);
  tick(doc, 'react', false);
  tick(doc, 'spotting', false);
  say(doc, num(doc, 'hp') <= 0 && str(doc, 'hp') !== '' ? 'New turn. You are at ' + num(doc, 'hp') + ' HP: roll a death check, if you are still bleeding.' : 'New turn: 2 actions and a reaction.');
}
function clearChecks(doc) {
  for (var i = 1; i <= 3; i++) {
    tick(doc, 'good' + i, false);
    tick(doc, 'bad' + i, false);
  }
}
/** Ticks the next box of a kind, and says how many are ticked. */
function mark(doc, kind) {
  for (var i = 1; i <= 3; i++) {
    if (!ticked(doc, kind + i)) {
      tick(doc, kind + i, true);
      break;
    }
  }
  return Math.min(i, 3);
}
function deathCheck(doc) {
  keep(doc);
  var roll = d20(doc, num(doc, 'death'));
  spent(doc);
  var good = roll.kept > 1 && roll.total >= 11;
  var count = mark(doc, good ? 'good' : 'bad');
  var text = 'Death check: ' + roll.total + (good ? ', success ' : ', failure ') + count + ' of 3\n' + roll.shown + '.';
  if (good && count === 3) {
    clearChecks(doc);
    text += ' The bleeding stops. You are still unconscious.';
  } else if (!good) {
    for (var i = 1; i <= 3; i++) tick(doc, 'good' + i, false);
    if (count === 3) text += ' The character dies.';
  }
  say(doc, text);
}
/** Heals at most twice between Long Rests. From Force 6, it also fills the Barrier. */
function shortRest(doc) {
  keep(doc);
  put(doc, 'channeling', '');
  tick(doc, 'act1', false);
  tick(doc, 'act2', false);
  tick(doc, 'react', false);
  tick(doc, 'spotting', false);
  var text = 'Short Rest. ';
  if (ticked(doc, 'short1') && ticked(doc, 'short2')) text += 'The healing is used up until a Long Rest.';
  else {
    var roll = dice(str(doc, 'short_dice'), 1);
    if (!roll.rolled || roll.total <= 0) text += 'No dice to heal with.';
    else {
      tick(doc, ticked(doc, 'short1') ? 'short2' : 'short1', true);
      var was = num(doc, 'hp');
      var now = Math.max(was, Math.min(num(doc, 'hp_max') || was + roll.total, was + roll.total));
      put(doc, 'hp', now);
      clearChecks(doc);
      text += 'Healed ' + (now - was) + '. HP ' + now + '\n' + roll.shown;
    }
  }
  if (num(doc, 'lvl_Force') >= 6 && num(doc, 'barrier_max') > num(doc, 'barrier')) {
    put(doc, 'barrier', num(doc, 'barrier_max'));
    text += '\nThe Barrier is full.';
  }
  say(doc, text);
}
function longRest(doc) {
  keep(doc);
  put(doc, 'hp', str(doc, 'hp_max'));
  put(doc, 'mana', str(doc, 'mana_max'));
  put(doc, 'barrier', str(doc, 'barrier_max'));
  put(doc, 'channeling', '');
  clearChecks(doc);
  tick(doc, 'act1', false);
  tick(doc, 'act2', false);
  tick(doc, 'react', false);
  tick(doc, 'spotting', false);
  tick(doc, 'short1', false);
  tick(doc, 'short2', false);
  say(doc, 'Long Rest. HP, mana and Barrier are full.\nChoose two activities, and your Readied spells.');
}
