// Text normalization + matching for the students list search.
// Mobile keyboards produce input that a plain `includes` misses: double spaces,
// non-breaking spaces, invisible direction marks (common with Hebrew keyboards),
// or last name typed before first name. Stored names may contain the same noise.

// Bidi/format marks and zero-width characters that are invisible to the user
const INVISIBLE_CHARS = /[\u200b-\u200f\u202a-\u202e\u2060-\u2064\u2066-\u2069\ufeff]/g;

/**
 * Lowercase, drop invisible characters, collapse any whitespace (incl. NBSP) to a single space, trim.
 * @param {unknown} value
 * @returns {string}
 */
export function normalizeSearchText(value) {
  return String(value ?? '')
    .replace(INVISIBLE_CHARS, '')
    .replace(/\s+/g, ' ')
    .trim()
    .toLowerCase();
}

/**
 * Split a query into normalized words.
 * @param {unknown} query
 * @returns {string[]}
 */
export function toSearchTokens(query) {
  const normalized = normalizeSearchText(query);
  return normalized ? normalized.split(' ') : [];
}

/**
 * True when every query word appears in the text (any order).
 * An empty query matches everything.
 * @param {unknown} text
 * @param {string[]} tokens - from toSearchTokens()
 * @returns {boolean}
 */
export function textMatchesTokens(text, tokens) {
  if (!tokens.length) return true;
  const haystack = normalizeSearchText(text);
  if (!haystack) return false;
  return tokens.every((token) => haystack.includes(token));
}

/**
 * Match a number-like field (phone / national ID) ignoring spaces, dashes and other separators.
 * @param {unknown} value
 * @param {unknown} query
 * @returns {boolean}
 */
export function digitsMatch(value, query) {
  const raw = normalizeSearchText(query);
  // Only for number-like queries (digits with common separators), at least 3 digits
  if (!/^[\d\s\-+().]+$/.test(raw)) return false;
  const queryDigits = raw.replace(/\D/g, '');
  if (queryDigits.length < 3) return false;
  return String(value ?? '').replace(/\D/g, '').includes(queryDigits);
}
