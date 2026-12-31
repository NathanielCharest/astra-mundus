// Draws the greenery and the skyline in public/art. Run it with: node tools/draw-art.mjs
import { mkdirSync, writeFileSync } from 'node:fs';

const out = new URL('../public/art/', import.meta.url);
mkdirSync(out, { recursive: true });

// The same "random" numbers on every run, so the pictures only change when this file does.
let seed = 1;
const random = (from = 0, to = 1) => {
  seed = (seed * 16807) % 2147483647;
  return from + (seed / 2147483647) * (to - from);
};
const n = (value) => Number(value.toFixed(1));

/** A leaf from a point, at an angle. */
function leaf(x, y, angle, length, width) {
  const at = (along, across) =>
    `${n(x + Math.cos(angle) * along - Math.sin(angle) * across)} ${n(y + Math.sin(angle) * along + Math.cos(angle) * across)}`;
  return `M${at(0, 0)}Q${at(length * 0.35, width)} ${at(length, 0)}Q${at(length * 0.35, -width)} ${at(0, 0)}Z`;
}

/** A fern frond that rises from (x, y) and bends over to one side. */
function frond(x, y, height, bend) {
  const point = (t) => {
    const u = 1 - t;
    return [x + 2 * u * t * bend * 0.1 + t * t * bend, y - 2 * u * t * height * 0.85 - t * t * height * 0.8];
  };
  let path = '';
  const steps = Math.round(height / 7) + 5;
  for (let i = 1; i <= steps; i++) {
    const t = i / steps;
    const [px, py] = point(t);
    const [qx, qy] = point(t - 0.02);
    const along = Math.atan2(py - qy, px - qx);
    const size = height * 0.36 * Math.sin(Math.PI * Math.min(1, 0.16 + t * 0.8)) + 3;
    path += leaf(px, py, along - 1, size, size * 0.17) + leaf(px, py, along + 1, size, size * 0.17);
  }
  const [mx, my] = [x + bend * 0.05, y - height * 0.85];
  const [ex, ey] = point(1);
  return `${path}M${n(x - 1.6)} ${n(y)}Q${n(mx)} ${n(my)} ${n(ex)} ${n(ey)}Q${n(mx + 2)} ${n(my + 2)} ${n(x + 1.6)} ${n(y)}Z`;
}

/** A clump of broad leaves. */
function clump(x, y, size) {
  let path = '';
  for (let i = 0; i < 6; i++) path += leaf(x, y, -Math.PI / 2 + (i - 2.5) * 0.42 + random(-0.1, 0.1), size * random(0.75, 1.1), size * 0.2);
  return path;
}

/** A strip of undergrowth that repeats without a seam. */
function undergrowth(width, height, count, tallest) {
  let path = '';
  for (let i = 0; i < count; i++) {
    const x = ((i + random(0.1, 0.9)) / count) * width;
    const draw =
      random() < 0.62
        ? ((tall, bend) => (at) => frond(at, height + 4, tall, bend))(tallest * random(0.55, 1), tallest * random(0.35, 0.8) * (random() < 0.5 ? -1 : 1))
        : ((size, from) => (at) => ((seed = from), clump(at, height + 4, size)))(tallest * random(0.35, 0.6), seed);
    const after = seed;
    path += draw(x);
    if (x < tallest * 1.3) path += draw(x + width);
    if (x > width - tallest * 1.3) path += draw(x - width);
    seed = after + 1;
  }
  return path;
}

const strip = (name, width, height, layers) =>
  writeFileSync(
    new URL(name, out),
    `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}" viewBox="0 0 ${width} ${height}">${layers
      .map(([fill, count, tallest]) => `<path fill="${fill}" d="${undergrowth(width, height, count, tallest)}"/>`)
      .join('')}</svg>\n`,
  );

seed = 11;
strip('undergrowth.svg', 1100, 90, [
  ['#1b5a3b', 15, 84],
  ['#0a2419', 17, 56],
]);
seed = 5;
strip('jungle.svg', 1300, 190, [
  ['#1f6b45', 13, 180],
  ['#124a30', 15, 128],
  ['#0a2419', 21, 74],
]);

/** One tower of the skyline, with its roof and its lit windows. */
function tower(x, base, width, height, roof, lights) {
  const top = base - height;
  const middle = x + width / 2;
  let path = `M${n(x)} ${base}V${n(top)}`;
  if (roof === 'dome') path += `C${n(x)} ${n(top - width * 0.62)} ${n(middle - 3)} ${n(top - width * 0.6)} ${n(middle)} ${n(top - width * 1.15)}C${n(middle + 3)} ${n(top - width * 0.6)} ${n(x + width)} ${n(top - width * 0.62)} ${n(x + width)} ${n(top)}`;
  else if (roof === 'spire') path += `Q${n(middle - 2)} ${n(top - width * 0.5)} ${n(middle)} ${n(top - width * 2.1)}Q${n(middle + 2)} ${n(top - width * 0.5)} ${n(x + width)} ${n(top)}`;
  else if (roof === 'arch') path += `A${n(width / 2)} ${n(width / 2)} 0 0 1 ${n(x + width)} ${n(top)}`;
  else path += `h${n(width * 0.3)}v-9h${n(width * 0.4)}v9h${n(width * 0.3)}`;
  path += `V${base}Z`;
  if (roof === 'flat') path += `M${n(middle - 1)} ${n(top)}v-${n(width * 0.9)}h2v${n(width * 0.9)}z`;
  let windows = '';
  if (lights) {
    const across = Math.max(1, Math.floor((width - 8) / 13));
    const gap = (width - across * 5) / (across + 1);
    for (let row = top + 12; row < base - 40; row += 19)
      for (let i = 0; i < across; i++)
        if (random() < lights) {
          const wx = x + gap + i * (5 + gap);
          windows += `M${n(wx)} ${n(row + 9)}v-6.5a2.5 2.5 0 0 1 5 0v6.5z`;
        }
  }
  return [path, windows];
}

function skyline(width, base, least, most, tall, lights) {
  let walls = '';
  let windows = '';
  for (let x = -20; x < width; ) {
    const w = random(least, most);
    // Lower in the middle, so the towers frame what stands there.
    const side = Math.abs(x + w / 2 - width / 2) / (width / 2);
    const roof = ['dome', 'spire', 'arch', 'flat'][Math.floor(random(0, 4))];
    const [a, b] = tower(x, base, w, tall * (0.45 + 0.55 * side) * random(0.6, 1), roof, lights);
    walls += a;
    windows += b;
    x += w + random(-6, 14);
  }
  return [walls, windows];
}

/** A street lamp like a flower bud on a bent stem. */
function lamp(x, y, height, way) {
  const top = y - height;
  const hang = x + way * 46;
  const stem = `M${x} ${y}C${x - way * 6} ${n(y - height * 0.5)} ${x - way * 10} ${n(top - 6)} ${n(x + way * 22)} ${n(top - 8)}S${hang} ${n(top + 6)} ${hang} ${n(top + 18)}M${x} ${n(y - height * 0.55)}c${way * 4} -26 ${way * 30} -26 ${way * 28} -8s-${20} ${10} -${16} -2`;
  return `<circle cx="${hang}" cy="${n(top + 40)}" r="85" fill="url(#glow)"/><path d="${stem}" fill="none" stroke="#071b12" stroke-width="7" stroke-linecap="round"/><path d="M${hang} ${n(top + 14)}c-17 12-17 30 0 50c17-20 17-38 0-50z" fill="#e9ffa8"/><path d="M${hang - 13} ${n(top + 29)}q0-17 13-19q13 2 13 19q-6-7-13-2q-7-5-13 2z" fill="#071b12"/>`;
}

seed = 21;
const [width, height] = [1600, 620];
const [far] = skyline(width, height, 26, 60, 430, 0);
const [middle, lit] = skyline(width, height, 44, 92, 400, 0.34);
writeFileSync(
  new URL('city.svg', out),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -240 ${width} ${height + 240}" preserveAspectRatio="xMidYMax slice"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="#0d3524"/><stop offset="1" stop-color="#4d9a63"/></linearGradient><radialGradient id="glow"><stop stop-color="#d9f77f" stop-opacity=".55"/><stop offset="1" stop-color="#d9f77f" stop-opacity="0"/></radialGradient></defs><path fill="url(#sky)" d="M0-240h${width}v${height + 240}H0z"/><path fill="#2c7a4e" d="${far}"/><path fill="#155037" d="${middle}"/><path fill="#cdea7a" d="${lit}"/>${lamp(60, height, 330, 1)}${lamp(width - 60, height, 330, -1)}</svg>\n`,
);
