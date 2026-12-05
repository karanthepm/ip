import { FIXED, SHEET_CSV_URL } from './settings.js';
import { loadConfig } from './sheet.js';
import { applyRecentSave, readRecentSave } from './wizard.js';

const MESSAGE_FIELDS = ['season_title', 'area', 'teachers', 'dates', 'message_time', 'venue', 'phone_1'];

export function buildMessage(config) {
  const contact = config.phone_2 ? `${config.phone_1} , ${config.phone_2}` : config.phone_1;
  return [
    `🎉 Art Of Living 🎉 ${config.season_title}`,
    `Intuition process at ${config.area} with ${config.teachers}`,
    '',
    'Kids : 5 to 8 Years',
    'Children: 8+ to 13 Years',
    'Teens - 13+ to 18 Years',
    '',
    `📆 Date : ${config.dates}`,
    '',
    `⏰ Time : ${config.message_time}`,
    '',
    'Includes 7 days online sessions post the program.',
    '',
    `🔗 Registration Link : ${FIXED.registrationLinkText}`,
    '',
    `🏡 Venue : ${config.venue}`,
    `✍ Contact: ${contact}`,
    '',
    `Watch the video : ${FIXED.videoUrl}`,
  ].join('\n');
}

export function missingForMessage(config) {
  return MESSAGE_FIELDS.filter((key) => config[key] === '');
}

export function whatsappUrl(text) {
  return 'https://wa.me/?text=' + encodeURIComponent(text);
}

const LABELS = {
  season_title: 'Season title',
  area: 'Area',
  teachers: 'Teachers',
  dates: 'Dates',
  message_time: 'Message time',
  venue: 'Venue',
  phone_1: 'Phone 1',
};

// Browser entry for share.html. ?data=sample reads sample-data.csv.
export async function startShare(root) {
  const params = new URLSearchParams(location.search);
  const url = params.get('data') === 'sample' ? 'sample-data.csv' : SHEET_CSV_URL;
  const config = url ? applyRecentSave(await loadConfig(url), readRecentSave(), Date.now()) : null;
  root.replaceChildren();

  if (!config) {
    const p = document.createElement('p');
    p.className = 'status error';
    p.textContent = 'Could not load the Sheet. Check your internet and reload.';
    root.append(p);
    return;
  }
  document.body.dataset.season = config.season.toLowerCase();

  const text = buildMessage(config);
  const missing = missingForMessage(config);
  if (missing.length) {
    const list = document.createElement('ul');
    list.className = 'warnings';
    for (const key of missing) {
      const li = document.createElement('li');
      li.textContent = `${LABELS[key]} is empty in the Sheet`;
      list.append(li);
    }
    root.append(list);
  }

  const panel = document.createElement('div');
  panel.className = 'panel';
  const pre = document.createElement('pre');
  pre.className = 'message-text';
  pre.textContent = text;
  panel.append(pre);
  root.append(panel);

  const actions = document.createElement('div');
  actions.className = 'actions';
  const copy = document.createElement('button');
  copy.type = 'button';
  copy.className = 'btn outline';
  copy.textContent = 'Copy';
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(text);
      copy.textContent = 'Copied ✓';
    } catch {
      const range = document.createRange();
      range.selectNodeContents(pre);
      const selection = getSelection();
      selection.removeAllRanges();
      selection.addRange(range);
      copy.textContent = 'Selected — tap Copy';
    }
  });
  const send = document.createElement('a');
  send.className = 'btn primary';
  send.textContent = 'Send on WhatsApp';
  send.href = whatsappUrl(text);
  actions.append(copy, send);
  root.append(actions);
}
