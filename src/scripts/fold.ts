/** Text as the searches compare it: no capitals, accents or curly quotes. It keeps its length, so places in it still fit the original. */
export const fold = (text: string) =>
  text.replace(/[^\x00-\x7f]/g, (letter) => {
    const plain = { '\u2018': "'", '\u2019': "'", '\u201c': '"', '\u201d': '"' }[letter] ?? letter.normalize('NFD')[0];
    return plain.length === letter.length ? plain : letter;
  }).toLowerCase();
