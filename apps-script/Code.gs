/** @OnlyCurrentDoc */
/**
 * IP Program Automater — save endpoint for the update wizard.
 * Bound to the "IP Program Automater" Sheet. Deploy as a Web app:
 *   Execute as: Me · Who has access: Anyone.
 * The passcode lives in Project Settings → Script properties → PASSCODE.
 */

var MAX_WRONG = 10;
var LOCK_MINUTES = 60;

function doPost(e) {
  var props = PropertiesService.getScriptProperties();
  var expected = props.getProperty('PASSCODE');
  if (!expected) return reply_({ ok: false, error: 'Passcode is not set up in the script yet.' });

  var lock = LockService.getScriptLock();
  if (!lock.tryLock(10000)) return reply_({ ok: false, error: 'Busy, try again in a moment.' });
  try {
    var lockedUntil = Number(props.getProperty('LOCKED_UNTIL') || 0);
    if (Date.now() < lockedUntil) {
      return reply_({ ok: false, error: 'Too many wrong passcodes. Try again in an hour.' });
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

    var values = data.values || {};
    var sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    var lastRow = sheet.getLastRow();
    var keys = sheet.getRange(1, 1, lastRow, 1).getValues();
    var column = sheet.getRange(1, 3, lastRow, 1);
    var current = column.getValues();
    var written = 0;
    for (var row = 0; row < keys.length; row++) {
      var key = String(keys[row][0]).trim();
      if (key && key !== 'Key' && Object.prototype.hasOwnProperty.call(values, key)) {
        current[row][0] = String(values[key]);
        written++;
      }
    }
    // Plain text, so phone numbers like "+91 97160 30423" and dates stay exactly as typed.
    column.setNumberFormat('@');
    column.setValues(current); // one write: all changes land together or not at all
    SpreadsheetApp.flush();
    return reply_({ ok: true, written: written });
  } finally {
    lock.releaseLock();
  }
}

function reply_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
