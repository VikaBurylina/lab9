import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeTitle, isStatus } from '../validation.js';

for (const n of [4, 81]) {
  test(`normalizeTitle rejects length ${n}`, () => {
    assert.equal(normalizeTitle('a'.repeat(n)), null);
  });
}

for (const n of [5, 6, 79, 80]) {
  test(`normalizeTitle accepts length ${n}`, () => {
    const title = 'a'.repeat(n);
    assert.equal(normalizeTitle(title), title);
  });
}

test('normalizeTitle trims whitespace', () => {
  assert.equal(normalizeTitle('  Сайт кафедри  '), 'Сайт кафедри');
});

test('normalizeTitle measures length after trim', () => {
  assert.equal(normalizeTitle('  abcd  '), null);
});

test('normalizeTitle keeps inner spaces', () => {
  assert.equal(normalizeTitle('Web  App'), 'Web  App');
});

test('normalizeTitle accepts Ukrainian text', () => {
  assert.equal(normalizeTitle('Телеграм-бот'), 'Телеграм-бот');
});

test('normalizeTitle rejects empty, spaces and non-strings', () => {
  for (const value of ['', '   ', null, undefined, 42, {}, []])
    assert.equal(normalizeTitle(value), null);
});

test('isStatus allows only planned, active and done', () => {
  for (const s of ['planned', 'active', 'done']) assert.equal(isStatus(s), true);
  for (const s of ['', 'Done', 'finished', null, undefined, 1])
    assert.equal(isStatus(s), false);
});
