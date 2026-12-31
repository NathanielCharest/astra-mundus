// Opens the locked parts of the Bestiary with a password. See src/locks.ts.
const form = document.querySelector<HTMLFormElement>('#unlock')!;
const said = document.querySelector<HTMLElement>('#unlock-said')!;
const input = form.querySelector('input')!;
const forget = document.querySelector<HTMLButtonElement>('#forget')!;
const filters = document.querySelector<HTMLFormElement>('#filters')!;
const jumps = document.querySelector<HTMLElement>('.jumps')!;
const store = 'astra-mundus-passwords';

const tidy = (password: string) => password.normalize('NFKC').toLowerCase().trim().replace(/\s+/g, ' ');
const bytes = (text: string) => Uint8Array.from(atob(text), (letter) => letter.charCodeAt(0));

function saved(): string[] {
  try {
    const list = JSON.parse(localStorage.getItem(store) ?? '[]');
    return Array.isArray(list) ? list.filter((item) => typeof item === 'string') : [];
  } catch {
    return [];
  }
}
function save(list: string[]) {
  try {
    if (list.length) localStorage.setItem(store, JSON.stringify(list));
    else localStorage.removeItem(store);
  } catch {
    // Without storage, the password has to be typed again next time.
  }
}

async function open(key: CryptoKey, text: string) {
  const data = bytes(text);
  return crypto.subtle.decrypt({ name: 'AES-GCM', iv: data.slice(0, 12) }, key, data.slice(12));
}

/** Opens every part this password fits, and says how many that was. */
async function unlock(password: string) {
  const material = await crypto.subtle.importKey('raw', new TextEncoder().encode(tidy(password)), 'PBKDF2', false, ['deriveKey']);
  const key = await crypto.subtle.deriveKey(
    { name: 'PBKDF2', hash: 'SHA-256', salt: bytes(form.dataset.salt!), iterations: Number(form.dataset.rounds) },
    material,
    { name: 'AES-GCM', length: 256 },
    false,
    ['decrypt'],
  );
  let opened = 0;
  for (const part of document.querySelectorAll<HTMLElement>('[data-lock]')) {
    const { keys, text } = JSON.parse(part.dataset.lock!) as { keys: string[]; text: string };
    for (const wrapped of keys) {
      const inner = await open(key, wrapped).catch(() => undefined);
      if (!inner) continue;
      const own = await crypto.subtle.importKey('raw', inner, 'AES-GCM', false, ['decrypt']);
      part.innerHTML = new TextDecoder().decode(await open(own, text));
      part.removeAttribute('data-lock');
      part.hidden = false;
      opened++;
      break;
    }
  }
  return opened;
}

/** Fills the filters and the links with what is open now. */
function refresh() {
  const entries = [...document.querySelectorAll<HTMLElement>('[data-entry]')];
  if (!entries.length) return;
  for (const select of filters.querySelectorAll('select')) {
    const values = [...new Set(entries.map((entry) => entry.dataset[select.name]!))].sort((a, b) => a.localeCompare(b, 'en', { numeric: true }));
    const { value } = select;
    select.replaceChildren(
      select.options[0],
      ...values.map((name) => new Option('most' in select.dataset && name !== '1' ? `${name} or lower` : name, name)),
    );
    select.value = value;
  }
  jumps.replaceChildren(
    ...[...document.querySelectorAll<HTMLElement>('[data-group] > h2')].map((heading) => {
      const link = document.createElement('a');
      link.href = `#${heading.id}`;
      link.textContent = heading.textContent;
      return link;
    }),
  );
  filters.hidden = jumps.hidden = forget.hidden = false;
  form.hidden = !document.querySelector('[data-lock]');
  document.dispatchEvent(new Event('entries'));
  if (location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  if (!input.value.trim()) return;
  const button = form.querySelector('button')!;
  button.disabled = true;
  said.textContent = 'Checking…';
  try {
    const opened = await unlock(input.value);
    said.textContent = opened ? 'Unlocked.' : 'That password does not open anything here.';
    if (opened) {
      save([...new Set([...saved(), tidy(input.value)])]);
      input.value = '';
      refresh();
    }
  } catch {
    said.textContent = 'This browser cannot unlock the page.';
  }
  button.disabled = false;
});
forget.addEventListener('click', () => {
  save([]);
  location.reload();
});

// Open what this device already has the password for. A password that has been changed is dropped.
(async () => {
  const kept: string[] = [];
  for (const password of saved()) {
    const before = document.querySelectorAll('[data-lock]').length;
    if (!before) kept.push(password);
    else if (await unlock(password).catch(() => 0)) kept.push(password);
  }
  if (form.dataset.salt) save(kept);
  refresh();
})();
export {};
