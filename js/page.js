import { SHEET_CSV_URL } from './settings.js';
import { loadConfig } from './sheet.js';
import { renderDecor } from './decor.js';

const FALLBACK_MESSAGE = 'Program details are being updated. Please call the teacher.';

const CARDS = [
  {
    title: 'IP Juniors · Ages 5–8',
    timingKey: 'juniors_timing',
    buttons: [
      ['New student', 'link_juniors_new'],
      ['Repeater', 'link_juniors_repeat'],
    ],
  },
  {
    title: 'IP Kids & Utkarsh Yoga · Ages 8–13',
    timingKey: 'kids_timing',
    buttons: [
      ['New student', 'link_kids_new'],
      ['IP Kids repeater', 'link_kids_repeat'],
      ['Utkarsh Yoga repeater', 'link_utkarsh_repeat'],
    ],
  },
  {
    title: 'IP Teens & Medha Yoga · Ages 13–18',
    timingKey: 'teens_timing',
    buttons: [
      ['New student', 'link_teens_new'],
      ['IP Teens repeater', 'link_teens_repeat'],
      ['Medha Yoga repeater', 'link_medha_repeat'],
    ],
  },
];

export function isLink(value) {
  return /^https?:\/\/\S+$/i.test((value ?? '').trim());
}

export function toTel(phone) {
  const trimmed = phone.trim();
  const digits = trimmed.replace(/\D/g, '');
  return `tel:${trimmed.startsWith('+') ? '+' : ''}${digits}`;
}

export function buildPageModel(config) {
  // No usable data (Sheet unreachable, unpublished, or emptied) → fallback with the hard-coded numbers.
  if (!config || !config.phone_1 || !config.season_title) return { fallback: true, message: FALLBACK_MESSAGE };

  const phones = [config.phone_1, config.phone_2]
    .filter((p) => p !== '')
    .map((p) => ({ display: p, tel: toTel(p) }));
  const contactHref = phones[0]?.tel ?? '#contact';

  return {
    fallback: false,
    season: config.season,
    heading: `${config.season_title} Intuition Program for Kids and Teens`,
    venue: config.venue,
    dates: config.dates,
    teachers: config.teachers,
    phones,
    cards: CARDS.map((card) => ({
      title: card.title,
      timing: config[card.timingKey],
      buttons: card.buttons.map(([label, key]) =>
        isLink(config[key])
          ? { label, href: config[key].trim(), isContact: false }
          : { label: 'Contact the teacher', href: contactHref, isContact: true },
      ),
    })),
  };
}

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text !== undefined) node.textContent = text;
  return node;
}

export function renderPage(model, root) {
  root.replaceChildren();
  if (model.fallback) {
    root.append(el('p', 'fallback', model.message));
    document.getElementById('fallback-contact')?.removeAttribute('hidden');
    return;
  }
  document.body.dataset.season = model.season.toLowerCase();
  const layer = document.getElementById('decor');
  if (layer) renderDecor(model.season, layer);

  root.append(el('h1', 'heading', model.heading));
  root.append(el('p', 'meta', model.venue));
  root.append(el('p', 'meta dates', model.dates));

  for (const card of model.cards) {
    const section = el('section', 'card');
    section.append(el('h2', 'card-title', card.title));
    if (card.timing) section.append(el('p', 'card-timing', card.timing));
    const row = el('div', 'buttons');
    card.buttons.forEach((button, index) => {
      const kind = button.isContact ? 'btn contact' : index === 0 ? 'btn primary' : 'btn outline';
      const link = el('a', kind, button.label);
      link.href = button.href;
      if (!button.isContact) link.rel = 'noopener';
      row.append(link);
    });
    section.append(row);
    root.append(section);
  }

  const contact = el('footer', 'contact');
  contact.id = 'contact';
  if (model.teachers) contact.append(el('p', 'teachers', model.teachers));
  const numbers = el('p', 'phones');
  model.phones.forEach((phone, index) => {
    if (index > 0) numbers.append(' | ');
    const link = el('a', '', phone.display);
    link.href = phone.tel;
    numbers.append(link);
  });
  contact.append(numbers);
  root.append(contact);
}

// Browser entry: ?data=sample reads sample-data.csv; ?season=<name> previews a look.
export async function startPage(root) {
  const params = new URLSearchParams(location.search);
  const url = params.get('data') === 'sample' ? 'sample-data.csv' : SHEET_CSV_URL;
  const config = url ? await loadConfig(url) : null;
  if (config && params.get('season')) {
    const { toConfig } = await import('./sheet.js');
    config.season = toConfig([['season_look', '', params.get('season')]]).season;
  }
  renderPage(buildPageModel(config), root);
}
