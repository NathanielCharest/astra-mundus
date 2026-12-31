// Scrambles parts of a page, so that only somebody with the password can read them.
// The passwords come from WIKI_PASSWORDS, one "Name: password" on each line, and are never in the repository.
// The line called DM opens everything. src/scripts/unlock.ts does the reverse in the reader's browser.
import { createCipheriv, pbkdf2Sync, randomBytes } from 'node:crypto';

export const master = 'DM';
/** Shown on the page while previewing without any passwords. */
export const previewPassword = 'preview only';
export const rounds = 600_000;
const shortest = 12;

/** Capitals and extra spaces make no difference. The browser does the same. */
const tidy = (password: string) => password.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');

/** The passwords by name, or nothing if none are set. Errors never repeat what a line says, because build logs can be read. */
export function passwords(names: string[]): Map<string, string> {
  const text = process.env.WIKI_PASSWORDS?.trim() || (import.meta.env.DEV ? `${master}: ${previewPassword}` : '');
  const found = new Map<string, string>();
  for (const [index, line] of text.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    const problem = (what: string) => new Error(`Line ${index + 1} of the WIKI_PASSWORDS secret ${what}.`);
    const [, name, password] = line.match(/^([^:]+):(.+)$/) ?? [];
    if (!name) throw problem('must be a name, a colon and a password');
    const known = [master, ...names].find((other) => other.toLowerCase() === name.trim().toLowerCase());
    if (!known) throw problem(`does not start with ${master} or the exact name of a faction in the Bestiary`);
    if (found.has(known)) throw problem('has a name that is already on another line');
    if (tidy(password).length < shortest) throw problem(`has a password shorter than ${shortest} characters`);
    found.set(known, tidy(password));
  }
  if (found.size && !found.has(master)) throw new Error(`The WIKI_PASSWORDS secret needs a line that starts with "${master}:".`);
  return found;
}

function encrypt(key: Buffer, data: Buffer) {
  const iv = randomBytes(12);
  const cipher = createCipheriv('aes-256-gcm', key, iv);
  return Buffer.concat([iv, cipher.update(data), cipher.final(), cipher.getAuthTag()]).toString('base64');
}

export interface Lock {
  /** The key of the text, scrambled once with each password that opens it. */
  keys: string[];
  text: string;
}

/** Makes something that locks HTML, for one page. */
export function locksmith(names: string[]) {
  const all = passwords(names);
  const salt = randomBytes(16);
  const derived = new Map([...all].map(([name, password]) => [name, pbkdf2Sync(password, salt, rounds, 32, 'sha256')]));
  return {
    ready: all.size > 0,
    salt: salt.toString('base64'),
    lock(name: string, html: string): Lock {
      const key = randomBytes(32);
      // Padding hides how long the text is.
      const text = Buffer.from(html.padEnd(Math.ceil(html.length / 8192) * 8192));
      return {
        keys: [master, name].flatMap((other) => derived.get(other) ?? []).map((other) => encrypt(other, key)),
        text: encrypt(key, text),
      };
    },
  };
}
