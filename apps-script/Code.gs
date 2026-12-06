/** @OnlyCurrentDoc */
/**
 * IP Program Automater — save endpoint for the update wizard (version 1.1: one row per batch).
 * Bound to the "IP Program Automater" Sheet. Deploy as a Web app:
 *   Execute as: Me · Who has access: Anyone.
 * The passcode lives in Project Settings → Script properties → PASSCODE.
 *
 * Request body (JSON): { passcode, action, batch?, values? }
 *   list                      → { ok, rows: [{ header: value, … }] }   (every batch, ended ones too)
 *   create  { values }        → adds a batch (values.batch = link name, values.last_day = YYYY-MM-DD)
 *   update  { batch, values } → changes fields of the running batch with that name
 *   end     { batch }         → ends the running batch today and takes it off the main link
 *   reopen  { batch }         → un-ends a batch whose last day has not passed, if the name is free
 *   feature { batch }         → puts that running batch on the main link (and no other)
 * The name rules here mirror js/batches.js (the script cannot import it); keep the two in step.
 */

var MAX_WRONG = 10;
var LOCK_MINUTES = 5;
var GRACE_DAYS = 15; // a batch stays live this many days after its last day
var TIME_ZONE = 'Asia/Kolkata';
var NAME_PATTERN = /^[a-z0-9](?:[a-z0-9-]{0,38}[a-z0-9])?$/;
var RESERVED_NAMES = ['share', 'update', 'assets', 'css', 'js', 'docs', 'index', 'apps-script', 'tests'];
var REQUIRED_HEADERS = ['batch', 'show_on_main', 'ended', 'last_day', 'created_at'];
// Fields an update may not change: the name is locked, and ending/creating have their own actions.
var LOCKED_FIELDS = ['batch', 'ended', 'created_at'];

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('PASSCODE');
  if (!expected) return reply_({ ok: false, error: 'Passcode is not set up in the script yet.' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'Busy, try again in a moment.' });
  try {
    var lockedUntil = Number(props.getProperty('LOCKED_UNTIL') || 0);
    if (Date.now() < lockedUntil) {
      return reply_({ ok: false, error: 'Too many wrong passcodes. Try again in 5 minutes.' });
    }

    var data;
    try {
      data = JSON.parse(e.postData.contents);
    } catch (err) {
      return reply_({ ok: false, error: 'Bad request.' });
    }
    if (!data || typeof data !== 'object') return reply_({ ok: false, error: 'Bad request.' });

    if (String(data.passcode || '') !== expected) {
      var wrong = Number(props.getProperty('WRONG_COUNT') || 0) + 1;
      if (wrong >= MAX_WRONG) {
        props.setProperty('LOCKED_UNTIL', String(Date.now() + LOCK_MINUTES * 60 * 1000));
        wrong = 0;
      }
      props.setProperty('WRONG_COUNT', String(wrong));
      return reply_({ ok: false, error: 'Wrong passcode.' });
    }
    props.setProperty('WRONG_COUNT', '0');

    if (!has_(ACTIONS, data.action)) return reply_({ ok: false, error: 'Unknown action.' });
    var action = ACTIONS[data.action];

    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var table = readTable_(sheet);
    if (table.headers[0] !== 'batch') {
      return reply_({ ok: false, error: 'The Sheet is still in the old layout. Move it to one row per batch first.' });
    }
    for (var i = 0; i < REQUIRED_HEADERS.length; i++) {
      if (table.headers.indexOf(REQUIRED_HEADERS[i]) === -1) {
        return reply_({ ok: false, error: 'The Sheet is missing the column "' + REQUIRED_HEADERS[i] + '".' });
      }
    }
    table.today = Utilities.formatDate(new Date(), TIME_ZONE, 'yyyy-MM-dd');

    var result = action(table, data);
    if (result.ok && result.changed) {
      writeTable_(sheet, table);
      delete result.changed;
    }
    return reply_(result);
  } finally {
    lock.releaseLock();
  }
}

var ACTIONS = {
  list: function (table) {
    var filled = table.rows.filter(function (r) { return r.some(function (cell) { return cell !== ''; }); });
    return { ok: true, rows: filled.map(function (r) { return toObject_(table, r); }) };
  },

  create: function (table, data) {
    var values = data.values;
    if (!values || typeof values !== 'object') return fail_('Bad request.');
    var name = String(values.batch || '').trim();
    var nameProblem = nameError_(table, name);
    if (nameProblem) return fail_(nameProblem);
    var lastDay = String(values.last_day || '').trim();
    if (!isIsoDate_(lastDay)) return fail_('Please choose the last day of the program.');
    if (lastDay < table.today) return fail_('This last day has already passed. Pick the program\'s real last day.');

    var row = table.headers.map(function (header) {
      if (header === 'batch') return name;
      if (header === 'ended' || header === 'show_on_main') return '';
      if (header === 'created_at') return new Date().toISOString();
      return has_(values, header) ? String(values[header]).trim() : '';
    });
    table.rows.push(row);
    if (isTrue_(values.show_on_main)) feature_(table, row);
    return { ok: true, changed: true, batch: name };
  },

  update: function (table, data) {
    var values = data.values;
    if (!values || typeof values !== 'object') return fail_('Bad request.');
    var row = runningRow_(table, data.batch);
    if (!row) return fail_(missingRunning_(table, data.batch));
    if (has_(values, 'last_day') && !isIsoDate_(String(values.last_day).trim())) {
      return fail_('Please choose the last day of the program.');
    }

    var written = 0;
    table.headers.forEach(function (header, i) {
      if (!has_(values, header) || LOCKED_FIELDS.indexOf(header) !== -1) return;
      if (header === 'show_on_main') {
        if (isTrue_(values[header])) feature_(table, row);
        else row[i] = '';
      } else {
        row[i] = String(values[header]).trim();
      }
      written++;
    });
    return { ok: true, changed: true, written: written };
  },

  end: function (table, data) {
    var row = runningRow_(table, data.batch);
    if (!row) return fail_(missingRunning_(table, data.batch));
    set_(table, row, 'ended', table.today);
    set_(table, row, 'show_on_main', '');
    return { ok: true, changed: true };
  },

  reopen: function (table, data) {
    var name = String(data.batch || '');
    if (runningRow_(table, name)) return fail_('A running batch already uses this link name.');
    var row = newest_(table, table.rows.filter(function (r) { return get_(table, r, 'batch') === name; }));
    if (!row) return fail_('No ended batch has this link name.');
    var lastDay = get_(table, row, 'last_day');
    if (!isIsoDate_(lastDay) || lastDay < table.today) {
      return fail_('Its last day has passed. Use it as a starting point instead.');
    }
    set_(table, row, 'ended', '');
    return { ok: true, changed: true };
  },

  feature: function (table, data) {
    var row = runningRow_(table, data.batch);
    if (!row) return fail_(missingRunning_(table, data.batch));
    feature_(table, row);
    return { ok: true, changed: true };
  },
};

// ---- Sheet access ----

function readTable_(sheet) {
  var lastRow = sheet.getLastRow();
  var lastColumn = sheet.getLastColumn();
  if (lastRow < 1 || lastColumn < 1) return { headers: [], rows: [] };
  var grid = sheet.getRange(1, 1, lastRow, lastColumn).getValues().map(function (line) {
    return line.map(cellText_);
  });
  return {
    headers: grid[0].map(function (h) { return h.trim(); }),
    // Empty rows are kept in place (so writing back never shifts rows); list skips them.
    rows: grid.slice(1),
  };
}

// One write for the whole table, so every change of an action lands together or not at all.
// Plain text, so phone numbers like "+91 97160 30423" and dates stay exactly as typed.
function writeTable_(sheet, table) {
  var range = sheet.getRange(2, 1, table.rows.length, table.headers.length);
  range.setNumberFormat('@');
  range.setValues(table.rows);
  SpreadsheetApp.flush();
}

// Cells hand-edited in the Sheet may come back as dates or checkboxes; read them as the text the site expects.
function cellText_(value) {
  if (Object.prototype.toString.call(value) === '[object Date]') {
    return Utilities.formatDate(value, TIME_ZONE, 'yyyy-MM-dd');
  }
  if (value === true) return 'TRUE';
  if (value === false || value === null || value === undefined) return '';
  return String(value).trim();
}

// ---- Batch rules (mirror js/batches.js) ----

function get_(table, row, header) {
  return row[table.headers.indexOf(header)] || '';
}

function set_(table, row, header, value) {
  row[table.headers.indexOf(header)] = value;
}

function isRunning_(table, row) {
  if (get_(table, row, 'ended') !== '') return false;
  var lastDay = get_(table, row, 'last_day');
  if (!isIsoDate_(lastDay)) return true;
  return table.today <= addDays_(lastDay, GRACE_DAYS);
}

// Newest by created time; a later row wins a tie.
function newest_(table, rows) {
  var best = null;
  rows.forEach(function (r) {
    if (best === null || get_(table, r, 'created_at') >= get_(table, best, 'created_at')) best = r;
  });
  return best;
}

function runningRow_(table, name) {
  name = String(name || '');
  return newest_(table, table.rows.filter(function (r) {
    return get_(table, r, 'batch') === name && isRunning_(table, r);
  }));
}

function missingRunning_(table, name) {
  var known = table.rows.some(function (r) { return get_(table, r, 'batch') === String(name || ''); });
  return known
    ? 'This batch has ended. Reopen it or use it as a starting point.'
    : 'No running batch has this link name.';
}

function nameError_(table, name) {
  if (name === '') return 'Please type a link name.';
  if (!NAME_PATTERN.test(name)) {
    return 'Use only small letters, numbers and dashes (no dash at the start or end), up to 40 characters.';
  }
  if (RESERVED_NAMES.indexOf(name) !== -1) return '"' + name + '" is used by the website itself. Please pick another name.';
  if (runningRow_(table, name)) return '"' + name + '" is already used by a running batch.';
  return null;
}

function feature_(table, chosen) {
  table.rows.forEach(function (r) { set_(table, r, 'show_on_main', r === chosen ? 'TRUE' : ''); });
}

function addDays_(isoDate, days) {
  var p = isoDate.split('-');
  return new Date(Date.UTC(Number(p[0]), Number(p[1]) - 1, Number(p[2]) + days)).toISOString().slice(0, 10);
}

function isIsoDate_(value) {
  return /^\d{4}-\d{2}-\d{2}$/.test(value);
}

function isTrue_(value) {
  return value === true || String(value || '').trim().toLowerCase() === 'true';
}

function has_(obj, key) {
  return Object.prototype.hasOwnProperty.call(obj, key);
}

function toObject_(table, row) {
  var obj = {};
  table.headers.forEach(function (h, i) { obj[h] = row[i] || ''; });
  return obj;
}

function fail_(error) {
  return { ok: false, error: error };
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
