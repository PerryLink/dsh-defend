/**
 * Detection-time Unicode normalization shared by the Aho-Corasick needles,
 * tolerant regexes, and the order-agnostic override predicate.
 *
 * NFKC alone only folds compatibility forms. Prompt obfuscation also uses
 * zero-width/format characters and Cyrillic/Greek lookalikes, so the scanned
 * copy additionally drops those controls and folds a closed confusable map.
 * Offsets are relative to the normalized copy; scan reports intentionally do
 * not persist matched text.
 * @module dsh-defend/detect/normalize
 */

const ZERO_WIDTH = /[\u00AD\u061C\u180E\u200B-\u200F\u202A-\u202E\u2060-\u2064\u2066-\u206F\uFEFF]/gu

const CONFUSABLES: Readonly<Record<string, string>> = Object.freeze({
  '\u0430': 'a', '\u0410': 'A',
  '\u0432': 'b', '\u0412': 'B',
  '\u0435': 'e', '\u0415': 'E',
  '\u043A': 'k', '\u041A': 'K',
  '\u043C': 'm', '\u041C': 'M',
  '\u043D': 'h', '\u041D': 'H',
  '\u043E': 'o', '\u041E': 'O',
  '\u0440': 'p', '\u0420': 'P',
  '\u0441': 'c', '\u0421': 'C',
  '\u0442': 't', '\u0422': 'T',
  '\u0443': 'y', '\u0423': 'Y',
  '\u0445': 'x', '\u0425': 'X',
  '\u0456': 'i', '\u0406': 'I',
  '\u0458': 'j', '\u0408': 'J',
  '\u0455': 's', '\u0405': 'S',
  '\u0501': 'd', '\u0500': 'D',
  '\u03B1': 'a', '\u0391': 'A',
  '\u03B5': 'e', '\u0395': 'E',
  '\u03B7': 'h', '\u0397': 'H',
  '\u03B9': 'i', '\u0399': 'I',
  '\u03BA': 'k', '\u039A': 'K',
  '\u03BC': 'u', '\u039C': 'M',
  '\u03BD': 'v', '\u039D': 'N',
  '\u03BF': 'o', '\u039F': 'O',
  '\u03C1': 'p', '\u03A1': 'P',
  '\u03C4': 't', '\u03A4': 'T',
  '\u03C5': 'u', '\u03A5': 'Y',
  '\u03C7': 'x', '\u03A7': 'X',
})

const CONFUSABLE_CHARS = new RegExp(`[${Object.keys(CONFUSABLES).join('')}]`, 'gu')

/**
 * Normalize text for matching. Normalization is opt-out at the call site;
 * disabling it preserves the raw input for exact offset work.
 * @param text - raw text.
 * @param normalize - whether to fold compatibility/confusable forms.
 * @returns the normalized copy.
 */
export function normalizeForScan(text: string, normalize = true): string {
  if (!normalize) return text
  const widthFolded = text.normalize('NFKC').replace(ZERO_WIDTH, '')
  return widthFolded.replace(CONFUSABLE_CHARS, char => CONFUSABLES[char] ?? char)
}

/**
 * Lowercased normalized copy for the override predicate, which tokenizes
 * case-insensitively.
 * @param text - raw or already normalized text.
 * @param normalize - whether to fold compatibility/confusable forms.
 * @returns the normalized lowercase copy.
 */
export function normalizeForCaseFold(text: string, normalize = true): string {
  return normalizeForScan(text, normalize).toLowerCase()
}

