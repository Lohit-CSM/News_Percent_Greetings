import test from 'node:test';
import assert from 'node:assert/strict';
import { nameToSlugPrefix, buildCandidateSlug, isValidSlug } from '../src/utils/slug.js';
import { stripDangerousKeys, escapeRegex } from '../src/middleware/sanitize.js';
import { hasValidImageMagicBytes } from '../src/middleware/upload.js';
import {
  buildTemplateCsv,
  buildTemplateXlsx,
  parseRecipientSpreadsheet
} from '../src/utils/csvExcel.js';
import { injectMetaTags, escapeHtml } from '../src/utils/ogHtml.js';

test('nameToSlugPrefix strips honorifics and punctuation safely', () => {
  assert.equal(nameToSlugPrefix('Dr. Ramesh Kumar'), 'ramesh');
  assert.equal(nameToSlugPrefix('Ms. Priya'), 'priya');
  assert.equal(nameToSlugPrefix('Rahul'), 'rahul');
  assert.equal(nameToSlugPrefix('   '), 'guest');
});

test('buildCandidateSlug generates valid non-sequential slugs', () => {
  const s1 = buildCandidateSlug('Rahul Sharma', 5);
  const s2 = buildCandidateSlug('Rahul Sharma', 5);
  assert.match(s1, /^rahul-[a-z2-9]{5}$/);
  assert.ok(isValidSlug(s1));
  assert.notEqual(s1, s2);
});

test('stripDangerousKeys removes MongoDB operators and prototype keys', () => {
  const dirty = {
    fullName: 'Rahul',
    $where: 'malicious()',
    nested: { 'a.b': 1, $gt: 0, safe: 'ok' },
    __proto__: { polluted: true }
  };
  const clean = stripDangerousKeys(dirty);
  assert.deepEqual(clean, { fullName: 'Rahul', nested: { safe: 'ok' } });
});

test('escapeRegex neutralizes regex metacharacters', () => {
  assert.equal(escapeRegex('a.b*c(d)+?'), 'a\\.b\\*c\\(d\\)\\+\\?');
});

test('hasValidImageMagicBytes accepts JPEG/PNG/WebP and rejects plain text', () => {
  const jpeg = Buffer.from([0xff, 0xd8, 0xff, 0xe0, 0x00, 0x10, 0x4a, 0x46, 0x49, 0x46, 0x00, 0x01]);
  const png = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00, 0x00, 0x00, 0x0d]);
  const webp = Buffer.from('RIFF\x00\x00\x00\x00WEBP', 'binary');
  const fake = Buffer.from('not-actually-an-image', 'utf8');

  assert.equal(hasValidImageMagicBytes(jpeg), true);
  assert.equal(hasValidImageMagicBytes(png), true);
  assert.equal(hasValidImageMagicBytes(webp), true);
  assert.equal(hasValidImageMagicBytes(fake), false);
});

test('CSV and XLSX templates round-trip through parseRecipientSpreadsheet', () => {
  const csvBuf = buildTemplateCsv();
  const csvRows = parseRecipientSpreadsheet(csvBuf);
  assert.equal(csvRows.length, 3);
  assert.equal(csvRows[0].fullName, 'Dr. Ramesh Kumar');
  assert.equal(csvRows[0].designation, 'Professor');
  assert.equal(csvRows[0].organisation, 'VIET');

  const xlsxBuf = buildTemplateXlsx();
  const xlsxRows = parseRecipientSpreadsheet(xlsxBuf);
  assert.equal(xlsxRows.length, 3);
  assert.equal(xlsxRows[1].fullName, 'Mr. Suresh');
});

test('injectMetaTags escapes dynamic recipient names safely', () => {
  const html = '<html><head><title>Old</title><!-- OG_META_PLACEHOLDER --></head><body></body></html>';
  const result = injectMetaTags(html, {
    title: 'Happy New Year 2027, <Script> & Co',
    description: 'For "VIP" Guest',
    image: 'https://newspercent.com/og.png',
    url: 'https://newspercent.com/greetings/rahul-x7k92'
  });
  assert.ok(result.includes(escapeHtml('Happy New Year 2027, <Script> & Co')));
  assert.ok(!result.includes('<Script>'));
  assert.ok(result.includes('property="og:url"'));
  assert.ok(!result.includes('<title>Old</title>'));
});
