// Les Aventuriers du Rail : trajets par longueur, billets réussis ou ratés, plus long chemin, gares (Europe).
import { h } from '../dom.js';
import { calcGrid, hasExpansion, playerTabs, sum, winnersBy } from '../components.js';

const ROUTE_POINTS = { 1: 1, 2: 2, 3: 4, 4: 7, 5: 10, 6: 15, 7: 18, 8: 21 };
const MAPS = {
  usa: { lengths: [1, 2, 3, 4, 5, 6], bonus: 'Plus long chemin', stations: false },
  europe: { lengths: [1, 2, 3, 4, 5, 6, 8], bonus: 'Européen Express', stations: true },
};
const LONGEST = 10;
const GLOBETROTTER = 15;
const STATION = 4;

// Valeurs de billets séparées par des espaces ou des virgules.
const parseTickets = (text) => String(text ?? '').split(/[^0-9]+/).filter(Boolean).map(Number);
const map = (options) => MAPS[options.map] ?? MAPS.usa;

function parts(s, options) {
  const m = map(options);
  const done = parseTickets(s.done);
  const failed = parseTickets(s.failed);
  return [
    ['🚃', sum(m.lengths.map((l) => (s[`r${l}`] ?? 0) * ROUTE_POINTS[l]))],
    ['🎫', sum(done) - sum(failed)],
    m.stations && ['🏠', (s.stations ?? 0) * STATION],
    s.longest && ['🛤️', LONGEST],
    hasExpansion(options, 'usa1910') && s.globetrotter && ['🌎', GLOBETROTTER],
  ].filter(Boolean);
}
const score = (s, options) => sum(parts(s, options).map(([, v]) => v));
const doneCount = (s) => parseTickets(s.done).length;

export default {
  id: 'ticket',
  name: 'Les Aventuriers du Rail',
  icon: '🚂',
  color: '#b91c1c',
  tagline: 'Trajets, billets et plus long chemin',
  minPlayers: 2,
  maxPlayers: 5,
  titleFor: (options) => (options.map === 'europe' ? 'Les Aventuriers du Rail – Europe' : 'Les Aventuriers du Rail'),
  options: [
    { key: 'map', type: 'choice', label: 'Carte', default: 'usa', choices: [
      { value: 'usa', label: '🇺🇸 USA' },
      { value: 'europe', label: '🇪🇺 Europe' },
    ] },
  ],
  expansions: [
    { key: 'usa1910', name: 'USA 1910', description: 'Bonus Globe-trotter (+15) pour le plus de billets réussis' },
  ],

  init: (players) => players.map(() => ({ done: '', failed: '' })),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const m = map(options);
    const tabs = playerTabs(players, {
      label: (i) => [h('span', null, players[i]), h('strong', null, score(data[i], options))],
      renderPanel,
    });

    function renderPanel(i) {
      const s = data[i];
      const totalEl = h('strong', null, score(s, options));
      const routesOut = h('strong');
      const ticketsOut = h('small', { class: 'muted' });
      const update = () => {
        const p = Object.fromEntries(parts(s, options));
        routesOut.textContent = p['🚃'];
        ticketsOut.textContent = `${doneCount(s)} réussi(s), ${parseTickets(s.failed).length} raté(s) : ${p['🎫']} points`;
        totalEl.textContent = score(s, options);
      };
      const changed = () => { update(); ctx.save(); tabs.refresh(); };
      const ticketField = (key, label, placeholder) => h('label', { class: 'stack small' }, label,
        h('input', { type: 'text', class: 'text', inputMode: 'decimal', placeholder, value: s[key] ?? '', 'aria-label': `${label} ${players[i]}`, oninput: (e) => { s[key] = e.target.value; changed(); } }));
      const check = (key, label, hint) => h('label', { class: 'counter-line' },
        h('span', { class: 'counter-label' }, label, h('small', null, hint)),
        h('input', { type: 'checkbox', class: 'big-check', checked: Boolean(s[key]), onchange: (e) => { s[key] = e.target.checked; changed(); } }));
      const panel = h('div', { class: 'stack' },
        h('h3', { class: 'section-title' }, 'Trajets posés ', routesOut),
        calcGrid(m.lengths.map((l) => ({ key: `r${l}`, label: `${'▮'.repeat(Math.min(l, 8))} ${l} wagon${l > 1 ? 's' : ''}`, hint: `${ROUTE_POINTS[l]} pt${l > 1 ? 's' : ''}`, max: 30 })), s, changed),
        h('h3', { class: 'section-title' }, 'Billets Destination'),
        ticketField('done', '✅ Valeurs des billets réussis', 'Ex. : 8 12 21'),
        ticketField('failed', '❌ Valeurs des billets ratés', 'Ex. : 5'),
        ticketsOut,
        h('h3', { class: 'section-title' }, 'Bonus'),
        check('longest', `🛤️ ${m.bonus}`, `+${LONGEST} ; plusieurs joueurs en cas d’égalité`),
        hasExpansion(options, 'usa1910') && check('globetrotter', '🌎 Globe-trotter', `+${GLOBETROTTER} pour le plus de billets réussis`),
        m.stations && calcGrid([{ key: 'stations', label: '🏠 Gares non posées', hint: `+${STATION} chacune`, max: 3 }], s, changed),
        h('div', { class: 'total-line' }, 'Total ', totalEl));
      update();
      return panel;
    }

    root.append(
      h('p', { class: 'muted small' }, 'Trajets : 1 = 1, 2 = 2, 3 = 4, 4 = 7, 5 = 10, 6 = 15, 8 = 21 points.'),
      tabs.el);
  },

  results({ data, options }) {
    const scores = data.map((s) => score(s, options));
    // Égalité : le plus de billets réussis, puis le plus long chemin.
    let tied = winnersBy(scores);
    const most = Math.max(...tied.map((i) => doneCount(data[i])));
    tied = tied.filter((i) => doneCount(data[i]) === most);
    if (tied.length > 1 && tied.some((i) => data[i].longest)) tied = tied.filter((i) => data[i].longest);
    return {
      scores,
      winners: tied,
      details: data.map((s) => `${parts(s, options).map(([icon, v]) => `${icon} ${v}`).join(' · ')} · ${doneCount(s)} billet(s)`),
    };
  },
};
