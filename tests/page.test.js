import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, toConfig } from '../js/sheet.js';
import { buildPageModel, toTel, isLink } from '../js/page.js';

const sampleText = readFileSync(new URL('../sample-data.csv', import.meta.url), 'utf8');

function configWith(overrides = {}) {
  const rows = parseCsv(sampleText).map((r) => (r[0] in overrides ? [r[0], r[1], overrides[r[0]]] : r));
  return toConfig(rows);
}

test('three cards in fixed order with fixed titles', () => {
  const model = buildPageModel(configWith());
  assert.deepEqual(
    model.cards.map((c) => c.title),
    ['IP Juniors · Ages 5–8', 'IP Kids & Utkarsh Yoga · Ages 8–13', 'IP Teens & Medha Yoga · Ages 13–18'],
  );
  assert.deepEqual(
    model.cards.map((c) => c.timing),
    ['7:00 – 9:00 PM', '10:00 AM – 3:30 PM', '1:00 – 6:15 PM'],
  );
});

test('button counts are 2, 3, 3 with exact labels', () => {
  const model = buildPageModel(configWith());
  assert.deepEqual(
    model.cards.map((c) => c.buttons.map((b) => b.label)),
    [
      ['New student', 'Repeater'],
      ['New student', 'IP Kids repeater', 'Utkarsh Yoga repeater'],
      ['New student', 'IP Teens repeater', 'Medha Yoga repeater'],
    ],
  );
  const config = configWith();
  assert.equal(model.cards[2].buttons[2].href, config.link_medha_repeat);
  assert.equal(model.cards[0].buttons[0].isContact, false);
});

test('heading is "{season_title} Intuition Program for Kids and Teens"', () => {
  assert.equal(buildPageModel(configWith()).heading, 'Winter Vacations Special Intuition Program for Kids and Teens');
});

test('model carries season, venue, dates, teachers and phones', () => {
  const model = buildPageModel(configWith({ season_look: 'Summer' }));
  assert.equal(model.fallback, false);
  assert.equal(model.season, 'Summer');
  assert.equal(model.venue, 'Mandir Hall, Dharam Kunj Appt., Sector 9, Rohini Delhi');
  assert.equal(model.dates, '31st Dec 2026 to 3rd Jan 2027');
  assert.equal(model.teachers, 'Karan Rohera');
  assert.deepEqual(model.phones, [
    { display: '97160 30423', tel: 'tel:9716030423' },
    { display: '9818734540', tel: 'tel:9818734540' },
  ]);
});

test('blank phone 2 is left out of phones', () => {
  assert.equal(buildPageModel(configWith({ phone_2: '' })).phones.length, 1);
});

test('missing link becomes Contact the teacher with tel of phone 1', () => {
  const button = buildPageModel(configWith({ link_medha_repeat: '' })).cards[2].buttons[2];
  assert.deepEqual(button, { label: 'Contact the teacher', href: 'tel:9716030423', isContact: true });
});

test('non-URL text in a link cell is treated as missing', () => {
  const button = buildPageModel(configWith({ link_juniors_new: 'coming soon' })).cards[0].buttons[0];
  assert.equal(button.isContact, true);
});

test('a link with stray spaces is kept trimmed', () => {
  const button = buildPageModel(configWith({ link_juniors_new: '  https://x.y  ' })).cards[0].buttons[0];
  assert.equal(button.href, 'https://x.y');
});

test('isLink accepts only http(s) URLs', () => {
  assert.equal(isLink('https://a.b'), true);
  assert.equal(isLink(' http://a.b '), true);
  assert.equal(isLink('www.a.b'), false);
  assert.equal(isLink('javascript:alert(1)'), false);
  assert.equal(isLink(''), false);
});

test('toTel strips spaces/dashes and keeps leading +', () => {
  assert.equal(toTel('97160 30423'), 'tel:9716030423');
  assert.equal(toTel('+91 97160-30423'), 'tel:+919716030423');
});

test('null config gives fallback model', () => {
  assert.deepEqual(buildPageModel(null), {
    fallback: true,
    message: 'Program details are being updated. Please call the teacher.',
  });
});

test('config without phone 1 or season title falls back so parents still get the numbers', () => {
  assert.equal(buildPageModel(configWith({ phone_1: '' })).fallback, true);
  assert.equal(buildPageModel(configWith({ season_title: '' })).fallback, true);
});
