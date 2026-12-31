import crypto from 'crypto';

const BASE36_CHARS = 'abcdefghjkmnpqrstuvwxyz23456789'; // excludes ambiguous 0/o/1/l/i

export function randomToken(length = 5) {
  const bytes = crypto.randomBytes(length);
  let out = '';
  for (let i = 0; i < length; i++) {
    out += BASE36_CHARS[bytes[i] % BASE36_CHARS.length];
  }
  return out;
}

/**
 * Turns a recipient name into a clean URL prefix:
 * e.g. "Dr. Ramesh Kumar" -> "ramesh"
 *      "Rahul" -> "rahul"
 */
export function nameToSlugPrefix(fullName) {
  const cleaned = String(fullName || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/\b(dr|mr|mrs|ms|prof|shri|smt|sir|madam)\b\.?/g, ' ')
    .replace(/[^a-z0-9\s-]/g, ' ')
    .trim();

  const words = cleaned.split(/\s+/).filter(Boolean);
  const base = words[0] || 'guest';
  return base.slice(0, 18).replace(/^-+|-+$/g, '') || 'guest';
}

export function buildCandidateSlug(fullName, tokenLength = 5) {
  return `${nameToSlugPrefix(fullName)}-${randomToken(tokenLength)}`;
}

/**
 * Generates a guaranteed unique slug against the provided Recipient model.
 */
export async function generateUniqueSlug(RecipientModel, fullName) {
  for (let attempt = 0; attempt < 10; attempt++) {
    const length = attempt < 5 ? 5 : 7;
    const candidate = buildCandidateSlug(fullName, length);
    const exists = await RecipientModel.exists({ slug: candidate });
    if (!exists) {
      return candidate;
    }
  }
  return `${nameToSlugPrefix(fullName)}-${randomToken(9)}`;
}

export function isValidSlug(slug) {
  return typeof slug === 'string' && /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 80;
}
