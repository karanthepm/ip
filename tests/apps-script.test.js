// Runs apps-script/Code.gs in a Node sandbox with small in-memory stand-ins for the
// Google services it uses (Sheet, Script properties, lock, text output, date formatting).
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
import { BATCH_COLUMNS } from '../js/settings.js';

const CODE = readFileSync(new URL('../apps-script/Code.gs', import.meta.url), 'utf8');
const PASSCODE = 'test-passcode';

function fakeSheet(grid) {
  const writes = [];
  const formats = [];
  const width = () => Math.max(0, ...grid.map((r) => r.length));
  return {
    grid, writes, formats,
    getLastRow: () => grid.length,
    getLastColumn: () => width(),
    getRange(row, col, rows, cols) {
      if (rows < 1 || cols < 1) throw new Error('The number of rows/columns in the range must be at least 1.');
      const range = {
        getValues: () => Array.from({ length: rows }, (_, r) =>
          Array.from({ length: cols }, (_, c) => grid[row - 1 + r]?.[col - 1 + c] ?? '')),
        setValues(values) {
          assert.equal(values.length, rows, 'setValues row count matches range');
          writes.push({ row, col, rows, cols });
          values.forEach((line, r) => {
            assert.equal(line.length, cols, 'setValues column count matches range');
            grid[row - 1 + r] ??= [];
            line.forEach((v, c) => { grid[row - 1 + r][col - 1 + c] = v; });
          });
          return range;
        },
        setNumberFormat(format) { formats.push({ row, col, rows, cols, format }); return range; },
      };
      return range;
    },
  };
}

// grid: Sheet contents (row 1 = headers). now: fake clock (ms). props: extra Script properties.
function makeScript({ grid, now = Date.parse('2026-12-07T06:00:00Z'), props = {} }) {
  const clock = { now };
  const store = new Map(Object.entries({ PASSCODE, ...props }));
  const sheet = fakeSheet(grid);
  class FakeDate extends Date {
    constructor(...args) { if (args.length === 0) super(clock.now); else super(...args); }
    static now() { return clock.now; }
  }
  const sandbox = {
    Date: FakeDate,
    PropertiesService: { getScriptProperties: () => ({
      getProperty: (k) => (store.has(k) ? store.get(k) : null),
      setProperty: (k, v) => { store.set(k, String(v)); },
    }) },
    LockService: { getScriptLock: () => ({ tryLock: () => true, releaseLock() {} }) },
    SpreadsheetApp: { getActiveSpreadsheet: () => ({ getSheets: () => [sheet] }), flush() {} },
    ContentService: {
      MimeType: { JSON: 'json' },
      createTextOutput: (text) => ({ text, setMimeType() { return this; } }),
    },
    Utilities: {
      formatDate(date, timeZone, pattern) {
        assert.equal(pattern, 'yyyy-MM-dd');
        const parts = new Intl.DateTimeFormat('en-GB', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit' })
          .formatToParts(new Date(date.getTime()));
        const part = (t) => parts.find((p) => p.type === t).value;
        return `${part('year')}-${part('month')}-${part('day')}`;
      },
    },
  };
  vm.createContext(sandbox);
  vm.runInContext(CODE, sandbox);
  const post = (body) => {
    const contents = typeof body === 'string' ? body : JSON.stringify({ passcode: PASSCODE, ...body });
    return JSON.parse(sandbox.doPost({ postData: { contents } }).text);
  };
  return { post, sheet, store, clock, doPost: sandbox.doPost };
}

// A row in BATCH_COLUMNS order from a few named values.
function row(values) {
  return BATCH_COLUMNS.map((k) => values[k] ?? '');
}
const H = BATCH_COLUMNS;
const col = (name) => H.indexOf(name);
function baseGrid() {
  return [
    [...H],
    row({ batch: 'winter-rohini', show_on_main: 'TRUE', last_day: '2027-01-03', area: 'North Delhi', phone_1: '97160 30423', season_look: 'Winter' }),
    row({ batch: 'winter-rohini-2', last_day: '2027-01-10', created_at: '2026-12-06T10:00:00.000Z', area: 'North Delhi', season_look: 'Christmas' }),
    row({ batch: 'summer-old', ended: '2026-06-30', last_day: '2026-06-21', created_at: '2026-04-01T00:00:00.000Z', season_look: 'Summer' }),
  ];
}

test('null body → Bad request', () => {
  const { doPost } = makeScript({ grid: baseGrid() });
  assert.deepEqual(JSON.parse(doPost({ postData: { contents: 'null' } }).text), { ok: false, error: 'Bad request.' });
  assert.deepEqual(JSON.parse(doPost({}).text), { ok: false, error: 'Bad request.' });
  assert.deepEqual(JSON.parse(doPost({ postData: { contents: '{not json' } }).text), { ok: false, error: 'Bad request.' });
});

test('wrong passcode refused and counted; 10th locks for 5 minutes; a try after 5 minutes is accepted again', () => {
  const { post, store, clock } = makeScript({ grid: baseGrid() });
  const wrong = () => post(JSON.stringify({ passcode: 'nope', action: 'list' }));
  for (let i = 1; i <= 9; i++) assert.deepEqual(wrong(), { ok: false, error: 'Wrong passcode.' });
  assert.equal(store.get('WRONG_COUNT'), '9');
  wrong(); // 10th
  assert.deepEqual(post({ action: 'list' }), { ok: false, error: 'Too many wrong passcodes. Try again in 5 minutes.' });
  clock.now += 4 * 60 * 1000 + 59 * 1000;
  assert.equal(post({ action: 'list' }).ok, false, 'still locked at 4:59');
  clock.now += 2 * 1000;
  assert.equal(post({ action: 'list' }).ok, true, 'open again after 5 minutes');
  assert.equal(store.get('WRONG_COUNT'), '0');
});

test('list returns all rows as objects', () => {
  const { post } = makeScript({ grid: baseGrid() });
  const result = post({ action: 'list' });
  assert.equal(result.ok, true);
  assert.deepEqual(result.rows.map((r) => r.batch), ['winter-rohini', 'winter-rohini-2', 'summer-old']);
  assert.equal(result.rows[0].show_on_main, 'TRUE');
  assert.equal(result.rows[2].ended, '2026-06-30');
  assert.deepEqual(Object.keys(result.rows[0]), H);
});

test('list reads date and checkbox cells as text', () => {
  const grid = baseGrid();
  grid[1][col('last_day')] = new Date(Date.UTC(2027, 0, 2, 20, 0)); // 3 Jan 2027 01:30 in India
  grid[1][col('show_on_main')] = true;
  grid[2][col('show_on_main')] = false;
  const { post } = makeScript({ grid });
  const [first, second] = post({ action: 'list' }).rows;
  assert.equal(first.last_day, '2027-01-03');
  assert.equal(first.show_on_main, 'TRUE');
  assert.equal(second.show_on_main, '');
});

test('the old one-batch Sheet layout is refused with a clear message', () => {
  const { post, sheet } = makeScript({ grid: [['Key', 'What to fill', 'Value'], ['area', 'Area', 'North Delhi']] });
  const result = post({ action: 'list' });
  assert.equal(result.ok, false);
  assert.match(result.error, /old layout/);
  assert.equal(sheet.writes.length, 0);
});

test('unknown action is refused', () => {
  const { post } = makeScript({ grid: baseGrid() });
  assert.deepEqual(post({ action: 'drop' }), { ok: false, error: 'Unknown action.' });
});

test('create appends a row with created_at; refuses reserved, invalid and running-duplicate names; allows reusing an ended name', () => {
  const { post, sheet } = makeScript({ grid: baseGrid() });
  const values = { batch: 'christmas-pitampura', last_day: '2026-12-28', area: 'Pitampura', phone_1: '+91 98100 00000', notes: 'ignored', ended: '2026-01-01', created_at: 'x' };
  const made = post({ action: 'create', values });
  assert.deepEqual(made, { ok: true, batch: 'christmas-pitampura' });
  const added = sheet.grid[4];
  assert.equal(added[col('batch')], 'christmas-pitampura');
  assert.equal(added[col('area')], 'Pitampura');
  assert.equal(added[col('phone_1')], '+91 98100 00000');
  assert.equal(added[col('ended')], '', 'cannot create an ended batch');
  assert.equal(added[col('created_at')], '2026-12-07T06:00:00.000Z');
  assert.equal(added.length, H.length);
  assert.equal(sheet.writes.length, 1, 'one write per action');
  assert.ok(sheet.formats.some((f) => f.format === '@'), 'written as plain text');

  assert.match(post({ action: 'create', values: { batch: 'share', last_day: '2027-01-01' } }).error, /website/);
  assert.match(post({ action: 'create', values: { batch: 'Winter Rohini', last_day: '2027-01-01' } }).error, /small letters/);
  assert.match(post({ action: 'create', values: { batch: 'winter-rohini', last_day: '2027-01-01' } }).error, /already used/);
  assert.match(post({ action: 'create', values: { batch: 'new-one' } }).error, /last day/i);
  assert.match(post({ action: 'create', values: { batch: 'new-one', last_day: '3rd Jan' } }).error, /last day/i);
  assert.equal(post({ action: 'create' }).ok, false, 'no values');

  assert.equal(post({ action: 'create', values: { batch: 'summer-old', last_day: '2027-06-21' } }).ok, true);
  assert.equal(sheet.grid.length, 6);
});

test('create with show on main moves the main link to the new batch', () => {
  const { post, sheet } = makeScript({ grid: baseGrid() });
  post({ action: 'create', values: { batch: 'new-one', last_day: '2027-01-20', show_on_main: 'TRUE' } });
  const featured = sheet.grid.slice(1).filter((r) => r[col('show_on_main')] === 'TRUE').map((r) => r[col('batch')]);
  assert.deepEqual(featured, ['new-one']);
});

test('update changes only known fields of the running row; cannot rename; refuses ended row', () => {
  const { post, sheet } = makeScript({ grid: baseGrid() });
  const result = post({ action: 'update', batch: 'winter-rohini-2', values: { area: 'Rohini', batch: 'renamed', ended: '2026-12-01', created_at: 'x', notes: 'y', last_day: '2027-01-11' } });
  assert.deepEqual(result, { ok: true, written: 2 });
  const r = sheet.grid[2];
  assert.equal(r[col('batch')], 'winter-rohini-2');
  assert.equal(r[col('area')], 'Rohini');
  assert.equal(r[col('last_day')], '2027-01-11');
  assert.equal(r[col('ended')], '');
  assert.equal(r[col('created_at')], '2026-12-06T10:00:00.000Z');
  assert.equal(sheet.writes.length, 1);

  assert.match(post({ action: 'update', batch: 'summer-old', values: { area: 'x' } }).error, /ended/);
  assert.match(post({ action: 'update', batch: 'nope', values: { area: 'x' } }).error, /No running batch/);
  assert.match(post({ action: 'update', batch: 'winter-rohini', values: { last_day: 'soon' } }).error, /last day/i);
});

test('update with show on main keeps exactly one batch on the main link', () => {
  const { post, sheet } = makeScript({ grid: baseGrid() });
  post({ action: 'update', batch: 'winter-rohini-2', values: { show_on_main: 'TRUE' } });
  const featured = sheet.grid.slice(1).filter((r) => r[col('show_on_main')] === 'TRUE').map((r) => r[col('batch')]);
  assert.deepEqual(featured, ['winter-rohini-2']);
  post({ action: 'update', batch: 'winter-rohini-2', values: { show_on_main: '' } });
  assert.equal(sheet.grid[2][col('show_on_main')], '');
});

test('end sets today and clears show_on_main', () => {
  const { post, sheet } = makeScript({ grid: baseGrid(), now: Date.parse('2026-12-07T20:00:00Z') }); // 8 Dec in India
  assert.deepEqual(post({ action: 'end', batch: 'winter-rohini' }), { ok: true });
  assert.equal(sheet.grid[1][col('ended')], '2026-12-08');
  assert.equal(sheet.grid[1][col('show_on_main')], '');
  assert.match(post({ action: 'end', batch: 'winter-rohini' }).error, /has ended/);
  assert.match(post({ action: 'end', batch: 'nope' }).error, /No running batch/);
});

test('reopen allowed when last day not passed and name free; refused otherwise', () => {
  const grid = baseGrid();
  grid[1][col('ended')] = '2026-12-06'; // winter-rohini ended by mistake
  const { post, sheet, clock } = makeScript({ grid });
  assert.deepEqual(post({ action: 'reopen', batch: 'winter-rohini' }), { ok: true });
  assert.equal(sheet.grid[1][col('ended')], '');

  assert.match(post({ action: 'reopen', batch: 'summer-old' }).error, /last day has passed/);
  assert.match(post({ action: 'reopen', batch: 'nope' }).error, /No ended batch/);

  post({ action: 'end', batch: 'winter-rohini' });
  post({ action: 'create', values: { batch: 'winter-rohini', last_day: '2027-02-01' } });
  assert.match(post({ action: 'reopen', batch: 'winter-rohini' }).error, /running batch already uses/);

  clock.now = Date.parse('2027-01-04T06:00:00Z');
  const late = makeScript({ grid: (() => { const g = baseGrid(); g[1][col('ended')] = '2026-12-06'; return g; })(), now: clock.now });
  assert.match(late.post({ action: 'reopen', batch: 'winter-rohini' }).error, /last day has passed/);
});

test('feature sets one TRUE and clears the rest', () => {
  const grid = baseGrid();
  grid[3][col('show_on_main')] = 'TRUE'; // stray flag on an ended row
  const { post, sheet } = makeScript({ grid });
  assert.deepEqual(post({ action: 'feature', batch: 'winter-rohini-2' }), { ok: true });
  assert.deepEqual(sheet.grid.slice(1).map((r) => r[col('show_on_main')]), ['', 'TRUE', '']);
  assert.equal(sheet.writes.length, 1);
  assert.match(post({ action: 'feature', batch: 'summer-old' }).error, /has ended/);
});

test('a running batch past 15 days after its last day counts as ended on the server too', () => {
  const { post } = makeScript({ grid: baseGrid(), now: Date.parse('2027-01-19T06:00:00Z') });
  assert.match(post({ action: 'update', batch: 'winter-rohini', values: { area: 'x' } }).error, /ended/);
  assert.equal(post({ action: 'create', values: { batch: 'winter-rohini', last_day: '2027-06-01' } }).ok, true);
});

test('an empty row in the middle of the Sheet stays put and is not listed', () => {
  const grid = baseGrid();
  grid.splice(2, 0, H.map(() => ''));
  const { post, sheet } = makeScript({ grid });
  assert.deepEqual(post({ action: 'list' }).rows.map((r) => r.batch), ['winter-rohini', 'winter-rohini-2', 'summer-old']);
  post({ action: 'update', batch: 'winter-rohini', values: { area: 'Rohini' } });
  assert.deepEqual(sheet.grid.map((r) => r[col('batch')]), ['batch', 'winter-rohini', '', 'winter-rohini-2', 'summer-old']);
});

test('create refuses a last day that has already passed', () => {
  const { post, sheet } = makeScript({ grid: baseGrid() });
  assert.match(post({ action: 'create', values: { batch: 'summer-new', last_day: '2026-06-21' } }).error, /already passed/);
  assert.equal(sheet.writes.length, 0);
  assert.equal(post({ action: 'create', values: { batch: 'today-one', last_day: '2026-12-07' } }).ok, true);
});
