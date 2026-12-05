import { FIELDS, SEASONS, SHEET_CSV_URL, SAVE_URL } from './settings.js';
import { loadConfig, parseCsv, toConfig } from './sheet.js';
import { isLink } from './page.js';

export const LABELS = {
  season_look: 'Season look',
  season_title: 'Season title (e.g. Winter Vacations Special)',
  area: 'Area (e.g. North Delhi)',
  teachers: 'Teacher name(s)',
  dates: 'Dates',
  message_time: 'Time line for WhatsApp (e.g. 10 AM onwards)',
  venue: 'Venue (full address)',
  juniors_timing: 'IP Juniors (5–8) timing',
  kids_timing: 'IP Kids & Utkarsh Yoga (8–13) timing',
  teens_timing: 'IP Teens & Medha Yoga (13–18) timing',
  link_juniors_new: 'IP Juniors new student link',
  link_juniors_repeat: 'IP Juniors repeater link',
  link_kids_new: 'IP Kids new student link',
  link_kids_repeat: 'IP Kids repeater link',
  link_utkarsh_repeat: 'Utkarsh Yoga repeater link',
  link_teens_new: 'IP Teens new student link',
  link_teens_repeat: 'IP Teens repeater link',
  link_medha_repeat: 'Medha Yoga repeater link',
  phone_1: 'Phone 1',
  phone_2: 'Phone 2 (optional)',
};

export const WIZARD_STEPS = [
  { title: 'Batch details', keys: ['season_look', 'season_title', 'area', 'teachers', 'dates', 'message_time', 'venue'] },
  { title: 'Timings', keys: ['juniors_timing', 'kids_timing', 'teens_timing'] },
  { title: 'Registration links', keys: FIELDS.map((f) => f.key).filter((k) => k.startsWith('link_')) },
  { title: 'Contacts', keys: ['phone_1', 'phone_2'] },
];

function shortLabel(key) {
  return LABELS[key].replace(/ \(.*\)$/, '');
}

export function warningsFor(values) {
  const warnings = [];
  for (const { key, required } of FIELDS) {
    const value = (values[key] ?? '').trim();
    const isLinkField = key.startsWith('link_');
    if (value === '' && required) {
      warnings.push(
        isLinkField
          ? `${shortLabel(key)} is empty — parents will see "Contact the teacher"`
          : `${shortLabel(key)} is empty`,
      );
    } else if (value !== '' && isLinkField && !isLink(value)) {
      warnings.push(`${shortLabel(key)} is not a web link — parents will see "Contact the teacher"`);
    }
  }
  return warnings;
}

export function toPayload(passcode, values) {
  const clean = {};
  for (const { key } of FIELDS) {
    if (key in values) clean[key] = String(values[key] ?? '').trim();
  }
  return JSON.stringify({ passcode, values: clean });
}

// Only the fields Karan actually changed are sent, so a stale pre-fill can't overwrite newer values.
export function changedValues(loaded, current) {
  const changed = {};
  for (const { key } of FIELDS) {
    const now = String(current[key] ?? '').trim();
    if (now !== String(loaded[key] ?? '').trim()) changed[key] = now;
  }
  return changed;
}

// Google caches the published CSV for ~5 minutes. A save from the last 10 minutes is overlaid
// on what the Sheet returns, so the wizard and WhatsApp page show the new values immediately.
const RECENT_MS = 10 * 60 * 1000;
export function applyRecentSave(config, saved, now) {
  if (!config || !saved || !saved.values || now - saved.at > RECENT_MS) return config;
  const rows = FIELDS.map(({ key }) => [key, '', key in saved.values ? saved.values[key] : config[key]]);
  return toConfig(rows);
}

const RECENT_KEY = 'ip-recent-save';
export function readRecentSave() {
  try {
    return JSON.parse(localStorage.getItem(RECENT_KEY) || 'null');
  } catch {
    return null;
  }
}
function writeRecentSave(values) {
  try {
    const previous = readRecentSave();
    const merged = previous && Date.now() - previous.at <= RECENT_MS ? { ...previous.values, ...values } : values;
    localStorage.setItem(RECENT_KEY, JSON.stringify({ at: Date.now(), values: merged }));
  } catch {
    /* storage unavailable: share page falls back to the Sheet */
  }
}

const NETWORK_ERROR = 'Could not reach Google. Check your internet and try again.';

export async function saveBatch(url, payload, fetchFn = fetch) {
  let text;
  try {
    const response = await fetchFn(url, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: payload,
    });
    text = await response.text();
  } catch {
    return { ok: false, error: NETWORK_ERROR };
  }
  try {
    const reply = JSON.parse(text);
    return reply.ok ? { ok: true } : { ok: false, error: reply.error || 'Save failed.' };
  } catch {
    return { ok: false, error: 'Google sent an unexpected reply. Try again in a minute.' };
  }
}

// ---------- Browser UI for update.html ----------

const PASSCODE_KEY = 'ip-wizard-passcode';

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

function inputFor(key, value, onChange) {
  const label = el('label', 'field', LABELS[key]);
  let input;
  if (key === 'season_look') {
    input = document.createElement('select');
    for (const season of SEASONS) {
      const option = el('option', '', season);
      option.value = season;
      input.append(option);
    }
    input.value = SEASONS.includes(value) ? value : 'Winter';
  } else {
    input = document.createElement('input');
    input.type = key.startsWith('link_') ? 'url' : 'text';
    if (key.startsWith('phone_')) input.inputMode = 'tel';
    input.value = value;
    input.autocomplete = 'off';
  }
  input.addEventListener('input', () => onChange(input.value));
  input.addEventListener('change', () => onChange(input.value));
  label.append(input);
  return label;
}

function readRemembered() {
  try {
    return localStorage.getItem(PASSCODE_KEY) || '';
  } catch {
    return '';
  }
}

function remember(passcode, keep) {
  try {
    if (keep) localStorage.setItem(PASSCODE_KEY, passcode);
    else localStorage.removeItem(PASSCODE_KEY);
  } catch {
    /* storage unavailable: nothing to remember */
  }
}

export async function startWizard(root) {
  const params = new URLSearchParams(location.search);
  let config;
  if (params.get('data') === 'sample') {
    config = toConfig(parseCsv(await (await fetch('sample-data.csv')).text()));
  } else {
    config = applyRecentSave(await loadConfig(SHEET_CSV_URL), readRecentSave(), Date.now());
  }
  const loaded = Object.fromEntries(FIELDS.map(({ key }) => [key, config ? config[key] : '']));
  const values = { ...loaded };
  let step = 0;

  function render() {
    root.replaceChildren();
    if (!config) {
      root.append(el('p', 'status error', 'Could not load the current batch. Check your internet and reload this page — saving is off until it loads, so nothing gets wiped.'));
      const reload = el('button', 'btn primary', 'Reload');
      reload.type = 'button';
      reload.addEventListener('click', () => location.reload());
      root.append(reload);
      return;
    }
    if (step < WIZARD_STEPS.length) renderStep();
    else renderReview();
  }

  function navButtons(onBack, nextLabel, onNext) {
    const actions = el('div', 'actions');
    if (onBack) {
      const back = el('button', 'btn outline', 'Back');
      back.type = 'button';
      back.addEventListener('click', onBack);
      actions.append(back);
    }
    const next = el('button', 'btn primary', nextLabel);
    next.type = 'button';
    next.addEventListener('click', onNext);
    actions.append(next);
    return actions;
  }

  function renderStep() {
    const current = WIZARD_STEPS[step];
    root.append(el('p', 'meta', `Step ${step + 1} of ${WIZARD_STEPS.length + 1} · ${current.title}`));
    const panel = el('div', 'panel');
    for (const key of current.keys) {
      panel.append(inputFor(key, values[key], (v) => { values[key] = v; }));
    }
    root.append(panel);
    root.append(
      navButtons(step > 0 ? () => { step--; render(); } : null, 'Next', () => { step++; render(); window.scrollTo(0, 0); }),
    );
  }

  function renderReview() {
    root.append(el('p', 'meta', `Step ${WIZARD_STEPS.length + 1} of ${WIZARD_STEPS.length + 1} · Review & save`));
    const warnings = warningsFor(values);
    if (warnings.length) {
      const list = el('ul', 'warnings');
      for (const w of warnings) list.append(el('li', '', w));
      root.append(list);
    }
    const panel = el('div', 'panel');
    for (const { key } of FIELDS) {
      const row = el('p', '');
      row.append(el('strong', '', `${shortLabel(key)}: `), document.createTextNode(values[key] || '—'));
      panel.append(row);
    }
    root.append(panel);

    const pass = el('div', 'panel');
    const label = el('label', 'field', 'Passcode');
    const input = document.createElement('input');
    input.type = 'password';
    input.autocomplete = 'current-password';
    input.value = readRemembered();
    label.append(input);
    const keepLabel = el('label', '');
    const keep = document.createElement('input');
    keep.type = 'checkbox';
    keep.checked = input.value !== '';
    keepLabel.append(keep, document.createTextNode(' Remember on this phone'));
    pass.append(label, keepLabel);
    root.append(pass);

    const status = el('p', 'status', '');
    const actions = navButtons(() => { step--; render(); }, 'Save', async () => {
      const saveButton = actions.lastElementChild;
      if (!SAVE_URL) {
        status.className = 'status error';
        status.textContent = 'Saving is not connected yet (SAVE_URL is empty).';
        return;
      }
      if (input.value.trim() === '') {
        status.className = 'status error';
        status.textContent = 'Enter your passcode.';
        return;
      }
      const changes = changedValues(loaded, values);
      if (Object.keys(changes).length === 0) {
        status.className = 'status';
        status.textContent = 'Nothing changed — nothing to save.';
        return;
      }
      saveButton.disabled = true;
      status.className = 'status';
      status.textContent = 'Saving…';
      const result = await saveBatch(SAVE_URL, toPayload(input.value, changes));
      saveButton.disabled = false;
      if (result.ok) {
        remember(input.value, keep.checked);
        writeRecentSave(changes);
        Object.assign(loaded, changes);
        status.className = 'status ok';
        status.textContent = 'Saved ✓ — the parents’ page updates within about 5 minutes.';
        if (!root.querySelector('.share-link')) {
          const share = el('a', 'btn outline share-link', 'Open the WhatsApp message');
          share.href = 'share.html';
          status.after(share);
        }
      } else {
        status.className = 'status error';
        status.textContent = result.error;
      }
    });
    root.append(actions, status);
  }

  render();
}
