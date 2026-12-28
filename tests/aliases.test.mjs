import test from 'node:test';
import assert from 'node:assert/strict';
import { COMPANY_ALIASES } from '../src/utils/aliases.ts';

test('COMPANY_ALIASES maps known company aliases to canonical slugs', () => {
  assert.equal(COMPANY_ALIASES['snapchat'], 'snap');
  assert.equal(COMPANY_ALIASES['twitter'], 'x');
  assert.equal(COMPANY_ALIASES['hrt'], 'hudson-river-trading');
  assert.equal(COMPANY_ALIASES['bookingcom'], 'booking-com');
  assert.equal(COMPANY_ALIASES['citi'], 'citigroup');
  assert.equal(
    COMPANY_ALIASES['national-payments-coorperation-india'],
    'national-payments-corporation-of-india'
  );
});

test('COMPANY_ALIASES returns undefined for unknown or empty slugs', () => {
  assert.equal(COMPANY_ALIASES[''], undefined);
  assert.equal(COMPANY_ALIASES['google'], undefined);
  assert.equal(COMPANY_ALIASES['nonexistent-company'], undefined);
  assert.equal(Object.hasOwn(COMPANY_ALIASES, 'toString'), false);
  assert.equal(Object.hasOwn(COMPANY_ALIASES, 'constructor'), false);
});

test('COMPANY_ALIASES uses lowercase keys and case-sensitive lookups', () => {
  assert.equal(COMPANY_ALIASES['Twitter'], undefined);
  assert.equal(COMPANY_ALIASES['SNAPCHAT'], undefined);
  assert.equal(COMPANY_ALIASES['Citi'], undefined);
  assert.equal(COMPANY_ALIASES['Twitter'.toLowerCase()], 'x');
  assert.equal(COMPANY_ALIASES['SNAPCHAT'.toLowerCase()], 'snap');

  for (const [alias, canonical] of Object.entries(COMPANY_ALIASES)) {
    assert.equal(alias, alias.toLowerCase(), `alias key should be lowercase: ${alias}`);
    assert.equal(
      canonical,
      canonical.toLowerCase(),
      `canonical slug should be lowercase: ${canonical}`
    );
  }
});

test('COMPANY_ALIASES has valid single-hop slug mappings with no self-loops', () => {
  const entries = Object.entries(COMPANY_ALIASES);
  assert.ok(entries.length > 0, 'COMPANY_ALIASES should not be empty');

  for (const [alias, canonical] of entries) {
    assert.match(alias, /^[a-z0-9-]+$/, `invalid alias slug: ${alias}`);
    assert.match(canonical, /^[a-z0-9-]+$/, `invalid canonical slug: ${canonical}`);
    assert.notEqual(alias, canonical, `self-loop alias: ${alias}`);
    assert.equal(
      Object.hasOwn(COMPANY_ALIASES, canonical),
      false,
      `chained alias detected: ${alias} -> ${canonical}`
    );
  }
});
