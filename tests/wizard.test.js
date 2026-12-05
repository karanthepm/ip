import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, toConfig } from '../js/sheet.js';
import { FIELDS } from '../js/settings.js';
import { WIZARD_STEPS, warningsFor, toPayload, saveBatch } from '../js/wizard.js';

const sampleText = readFileSync(new URL('../sample-data.csv', import.meta.url), 'utf8');

function valuesWith(overrides = {}) {
  const config = toConfig(parseCsv(sampleText));
  const values = Object.fromEntries(FIELDS.map((f) => [f.key, config[f.key]]));
  return { ...values, ...overrides };
}

test('every FIELDS key appears in exactly one wizard step', () => {
  const keys = WIZARD_STEPS.flatMap((s) => s.keys);
  assert.deepEqual([...keys].sort(), FIELDS.map((f) => f.key).sort());
  assert.equal(new Set(keys).size, keys.length);
  assert.deepEqual(WIZARD_STEPS.map((s) => s.title), ['Batch details', 'Timings', 'Registration links', 'Contacts']);
});

test('warningsFor is empty for complete sample data', () => {
  assert.deepEqual(warningsFor(valuesWith()), []);
});

test('warningsFor lists blank required fields but not blank phone_2', () => {
  const warnings = warningsFor(valuesWith({ link_teens_repeat: '', dates: '', phone_2: '' }));
  assert.equal(warnings.length, 2);
  assert.ok(warnings.some((w) => w.startsWith('IP Teens repeater link is empty')));
  assert.ok(warnings.some((w) => w.startsWith('Dates is empty')));
});

test('warningsFor flags "coming soon" in a link field', () => {
  const warnings = warningsFor(valuesWith({ link_juniors_new: 'coming soon' }));
  assert.equal(warnings.length, 1);
  assert.match(warnings[0], /IP Juniors new student link is not a web link/);
});

test('toPayload drops unknown keys and trims values', () => {
  const payload = JSON.parse(toPayload('pass', { area: '  North Delhi ', hacker: 'x' }));
  assert.equal(payload.passcode, 'pass');
  assert.equal(payload.values.area, 'North Delhi');
  assert.equal(payload.values.hacker, undefined);
});

test('saveBatch sends text/plain POST and returns ok on {"ok":true}', async () => {
  let seen;
  const result = await saveBatch('https://save', '{"a":1}', async (url, options) => {
    seen = { url, options };
    return { ok: true, text: async () => '{"ok":true}' };
  });
  assert.deepEqual(result, { ok: true });
  assert.equal(seen.url, 'https://save');
  assert.equal(seen.options.method, 'POST');
  assert.equal(seen.options.headers['Content-Type'], 'text/plain;charset=utf-8');
  assert.equal(seen.options.body, '{"a":1}');
});

test('saveBatch returns friendly error when fetch rejects', async () => {
  const result = await saveBatch('https://save', '{}', async () => {
    throw new Error('offline');
  });
  assert.deepEqual(result, { ok: false, error: 'Could not reach Google. Check your internet and try again.' });
});

test('saveBatch passes through server error text', async () => {
  const result = await saveBatch('https://save', '{}', async () => ({
    ok: true,
    text: async () => '{"ok":false,"error":"Wrong passcode"}',
  }));
  assert.deepEqual(result, { ok: false, error: 'Wrong passcode' });
});

test('saveBatch reports an unreadable reply', async () => {
  const result = await saveBatch('https://save', '{}', async () => ({ ok: true, text: async () => '<html>' }));
  assert.equal(result.ok, false);
  assert.match(result.error, /unexpected reply/i);
});

import { changedValues, applyRecentSave } from '../js/wizard.js';

test('changedValues keeps only fields that differ from what was loaded, trimmed', () => {
  const loaded = valuesWith();
  const edited = { ...loaded, message_time: ' 9 AM onwards ', dates: loaded.dates };
  assert.deepEqual(changedValues(loaded, edited), { message_time: '9 AM onwards' });
});

test('changedValues returns nothing when nothing changed', () => {
  assert.deepEqual(changedValues(valuesWith(), valuesWith()), {});
});

test('applyRecentSave overlays a save from the last 10 minutes', () => {
  const config = toConfig(parseCsv(sampleText));
  const now = 1_000_000;
  const merged = applyRecentSave(config, { at: now - 60_000, values: { message_time: 'NEW' } }, now);
  assert.equal(merged.message_time, 'NEW');
  assert.equal(merged.area, 'North Delhi');
});

test('applyRecentSave ignores a save older than 10 minutes or missing', () => {
  const config = toConfig(parseCsv(sampleText));
  const now = 1_000_000;
  assert.equal(applyRecentSave(config, { at: now - 11 * 60_000, values: { message_time: 'OLD' } }, now).message_time, '10 AM onwards');
  assert.equal(applyRecentSave(config, null, now).message_time, '10 AM onwards');
});

test('applyRecentSave recomputes season and missing after overlay', () => {
  const config = toConfig(parseCsv(sampleText));
  const merged = applyRecentSave(config, { at: 10, values: { season_look: 'Summer', dates: '' } }, 20);
  assert.equal(merged.season, 'Summer');
  assert.ok(merged.missing.includes('dates'));
});
