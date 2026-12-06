import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { parseCsv, toConfig } from '../js/sheet.js';
import { FIELDS } from '../js/settings.js';
import { BATCH_COLUMNS } from '../js/settings.js';
import { toBatches } from '../js/batches.js';
import {
  WIZARD_STEPS, warningsFor, cleanValues, callScript, changedValues, applyRecentSave,
  rowsToBatches, draftFrom, sourceChoices, canLeaveLookStep, suggestLastDay, saveBlocker, stepsFor,
} from '../js/wizard.js';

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

test('cleanValues keeps only fields a batch has, trimmed', () => {
  const values = cleanValues({ area: '  North Delhi ', last_day: '2027-01-03 ', batch: 'w', show_on_main: 'TRUE', hacker: 'x', ended: '2026-01-01' });
  assert.deepEqual(values, { area: 'North Delhi', last_day: '2027-01-03', batch: 'w', show_on_main: 'TRUE' });
});

test('callScript sends text/plain JSON with action and returns the reply', async () => {
  let seen;
  const result = await callScript('https://save', { passcode: 'p', action: 'list' }, async (url, options) => {
    seen = { url, options };
    return { ok: true, text: async () => '{"ok":true,"rows":[]}' };
  });
  assert.deepEqual(result, { ok: true, rows: [] });
  assert.equal(seen.url, 'https://save');
  assert.equal(seen.options.method, 'POST');
  assert.equal(seen.options.headers['Content-Type'], 'text/plain;charset=utf-8');
  assert.deepEqual(JSON.parse(seen.options.body), { passcode: 'p', action: 'list' });
});

test('callScript returns friendly error when fetch rejects', async () => {
  const result = await callScript('https://save', {}, async () => { throw new Error('offline'); });
  assert.deepEqual(result, { ok: false, error: 'Could not reach Google. Check your internet and try again.' });
});

test('callScript passes through server error text', async () => {
  const result = await callScript('https://save', {}, async () => ({ ok: true, text: async () => '{"ok":false,"error":"Wrong passcode."}' }));
  assert.deepEqual(result, { ok: false, error: 'Wrong passcode.' });
});

test('callScript reports an unreadable reply', async () => {
  const result = await callScript('https://save', {}, async () => ({ ok: true, text: async () => '<html>' }));
  assert.equal(result.ok, false);
  assert.match(result.error, /unexpected reply/i);
});

test('changedValues keeps only fields that differ from what was loaded, trimmed', () => {
  const loaded = valuesWith({ last_day: '2027-01-03', show_on_main: 'TRUE' });
  const edited = { ...loaded, message_time: ' 9 AM onwards ', last_day: '2027-01-04', show_on_main: '' };
  assert.deepEqual(changedValues(loaded, edited), { message_time: '9 AM onwards', last_day: '2027-01-04', show_on_main: '' });
});

test('changedValues returns nothing when nothing changed', () => {
  assert.deepEqual(changedValues(valuesWith(), valuesWith()), {});
});

const legacyBatch = () => toBatches(parseCsv(sampleText))[0];

test('applyRecentSave overlays a save for the same batch from the last 10 minutes and keeps its name', () => {
  const now = 1_000_000;
  const merged = applyRecentSave(legacyBatch(), { at: now - 60_000, batch: 'winter-rohini', values: { message_time: 'NEW' } }, now);
  assert.equal(merged.message_time, 'NEW');
  assert.equal(merged.area, 'North Delhi');
  assert.equal(merged.batch, 'winter-rohini');
  assert.equal(merged.showOnMain, true);
});

test('applyRecentSave ignores a save for another batch', () => {
  const merged = applyRecentSave(legacyBatch(), { at: 10, batch: 'winter-rohini-2', values: { message_time: 'OTHER' } }, 20);
  assert.equal(merged.message_time, '10 AM onwards');
});

test('applyRecentSave ignores a save older than 10 minutes or missing', () => {
  const now = 1_000_000;
  assert.equal(applyRecentSave(legacyBatch(), { at: now - 11 * 60_000, batch: 'winter-rohini', values: { message_time: 'OLD' } }, now).message_time, '10 AM onwards');
  assert.equal(applyRecentSave(legacyBatch(), null, now).message_time, '10 AM onwards');
  assert.equal(applyRecentSave(null, null, now), null);
});

test('applyRecentSave recomputes season and missing after overlay', () => {
  const merged = applyRecentSave(legacyBatch(), { at: 10, batch: 'winter-rohini', values: { season_look: 'Summer', dates: '' } }, 20);
  assert.equal(merged.season, 'Summer');
  assert.ok(merged.missing.includes('dates'));
});

// ---- Version 1.1: batches in the wizard ----

const v11Rows = () => {
  const [headers, ...rows] = parseCsv(readFileSync(new URL('../sample-data-v1.1.csv', import.meta.url), 'utf8'));
  return rows.map((r) => Object.fromEntries(headers.map((h, i) => [h, r[i]])));
};

test('rowsToBatches turns the script list into batches', () => {
  const batches = rowsToBatches(v11Rows());
  assert.deepEqual(batches.map((b) => b.batch), ['winter-rohini', 'winter-rohini-2', 'summer-old']);
  assert.equal(batches[1].season, 'Christmas');
  assert.equal(batches[0].showOnMain, true);
  assert.deepEqual(rowsToBatches([]), []);
});

test('draftFrom copies the source (running or ended) but blanks name/last day/flags/created_at/look', () => {
  for (const source of rowsToBatches(v11Rows())) {
    const draft = draftFrom(source);
    assert.equal(draft.batch, '');
    assert.equal(draft.last_day, '');
    assert.equal(draft.show_on_main, '');
    assert.equal(draft.season_look, '');
    assert.equal(draft.ended, undefined);
    assert.equal(draft.created_at, undefined);
    assert.equal(draft.season_title, source.season_title, 'season title is copied');
    assert.equal(draft.phone_1, source.phone_1);
    assert.equal(draft.link_medha_repeat, source.link_medha_repeat);
  }
});

test('draftFrom(null) is all blank', () => {
  const draft = draftFrom(null);
  assert.ok(Object.values(draft).every((v) => v === ''));
  assert.deepEqual(Object.keys(draft).sort(), [...FIELDS.map((f) => f.key), 'batch', 'last_day', 'show_on_main'].sort());
});

test('sourceChoices lists running and ended, newest first', () => {
  const names = sourceChoices(rowsToBatches(v11Rows())).map((b) => b.batch);
  assert.deepEqual(names, ['winter-rohini-2', 'summer-old', 'winter-rohini']);
});

test('canLeaveLookStep false for empty/unknown look, true for each of SEASONS', () => {
  assert.equal(canLeaveLookStep({ season_look: '' }), false);
  assert.equal(canLeaveLookStep({ season_look: 'Autumn' }), false);
  for (const season of ['Winter', 'Christmas', 'Spring', 'Summer']) assert.equal(canLeaveLookStep({ season_look: season }), true);
});

test('suggestLastDay reads the last date in the dates text', () => {
  const today = '2026-12-07';
  assert.equal(suggestLastDay('31st Dec 2026 to 3rd Jan 2027', today), '2027-01-03');
  assert.equal(suggestLastDay('18th to 21st June 2026', today), '2026-06-21');
  assert.equal(suggestLastDay('Dec 31 – Jan 3', today), '2027-01-03');
  assert.equal(suggestLastDay('31st Dec 2026 to 3rd Jan', today), '2027-01-03', 'year carried over the new year');
  assert.equal(suggestLastDay('7th Jan to 10th Jan 2027', today), '2027-01-10');
  assert.equal(suggestLastDay('26 - 29 December', today), '2026-12-29');
  assert.equal(suggestLastDay('next week', today), '');
  assert.equal(suggestLastDay('', today), '');
  assert.equal(suggestLastDay('30th Feb 2027', today), '', 'impossible date');
});

test('saveBlocker needs a valid name for a new batch and a last day', () => {
  const batches = rowsToBatches(v11Rows());
  const today = '2026-12-07';
  const ok = { ...draftFrom(batches[0]), batch: 'new-one', last_day: '2027-02-01', season_look: 'Winter' };
  assert.equal(saveBlocker(ok, { isNew: true, batches, today }), null);
  assert.match(saveBlocker({ ...ok, last_day: '' }, { isNew: true, batches, today }), /last day/i);
  assert.match(saveBlocker({ ...ok, batch: 'winter-rohini' }, { isNew: true, batches, today }), /already used/);
  assert.equal(saveBlocker({ ...ok, batch: 'winter-rohini' }, { isNew: false, batches, today }), null);
});

test('stepsFor leaves the look out of the first step for a new batch and adds the last day after the dates', () => {
  const edit = stepsFor({ isNew: false });
  const add = stepsFor({ isNew: true });
  assert.ok(edit[0].keys.includes('season_look'));
  assert.ok(!add[0].keys.includes('season_look'));
  for (const steps of [edit, add]) {
    const keys = steps[0].keys;
    assert.equal(keys.indexOf('last_day'), keys.indexOf('dates') + 1);
  }
});
