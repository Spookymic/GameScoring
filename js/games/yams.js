// Yams / Yahtzee : feuille de score complète (13 cases, bonus de 35 à 63 points, prime Yams).
import { h } from '../dom.js';
import { banner, PLAYER_COLORS, sum, winnersBy } from '../components.js';

const UPPER_BONUS = 35;
const UPPER_TARGET = 63;
const YAMS_PRIME = 100;
const range = (a, b) => Array.from({ length: b - a + 1 }, (_, k) => a + k);
const SUMS = [0, ...range(5, 30)];

const UPPER = range(1, 6).map((f) => ({ key: `n${f}`, label: ['As', 'Deux', 'Trois', 'Quatre', 'Cinq', 'Six'][f - 1], hint: `Somme des ${f}`, values: range(0, 5).map((k) => k * f) }));
const LOWER = [
  { key: 'brelan', label: 'Brelan', hint: 'Somme des 5 dés', values: SUMS },
  { key: 'carre', label: 'Carré', hint: 'Somme des 5 dés', values: SUMS },
  { key: 'full', label: 'Full', hint: '25', values: [0, 25] },
  { key: 'small', label: 'Petite suite', hint: '4 dés qui se suivent : 30', values: [0, 30] },
  { key: 'large', label: 'Grande suite', hint: '5 dés qui se suivent : 40', values: [0, 40] },
  { key: 'yams', label: 'Yams', hint: '5 dés identiques : 50', values: [0, 50] },
  { key: 'chance', label: 'Chance', hint: 'Somme des 5 dés', values: SUMS },
];
const BOXES = [...UPPER, ...LOWER];

const val = (s, key) => (s[key] == null || s[key] === '' ? null : Number(s[key]));
const upperSum = (s) => sum(UPPER.map((b) => val(s, b.key)));
const upperBonus = (s) => (upperSum(s) >= UPPER_TARGET ? UPPER_BONUS : 0);
const prime = (s, options) => (options.prime !== false && val(s, 'yams') === 50 ? (s.extra ?? 0) * YAMS_PRIME : 0);
const score = (s, options) => upperSum(s) + upperBonus(s) + sum(LOWER.map((b) => val(s, b.key))) + prime(s, options);
const filled = (s) => BOXES.filter((b) => val(s, b.key) != null).length;

export default {
  id: 'yams',
  name: 'Yams / Yahtzee',
  icon: '🎲',
  color: '#4f46e5',
  tagline: 'Feuille de score à 13 cases',
  minPlayers: 1,
  maxPlayers: 8,
  options: [
    { key: 'prime', type: 'checkbox', label: `Prime Yams : +${YAMS_PRIME} par Yams supplémentaire (si la case Yams vaut 50)`, default: true },
  ],

  init: (players) => players.map(() => ({})),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const head = h('div');
    const upperCells = players.map(() => h('td', { class: 'total' }));
    const bonusCells = players.map(() => h('td', { class: 'total' }));
    const totalCells = players.map(() => h('td', { class: 'total' }));

    const refresh = () => {
      data.forEach((s, i) => {
        upperCells[i].textContent = `${upperSum(s)}/${UPPER_TARGET}`;
        bonusCells[i].textContent = upperBonus(s);
        totalCells[i].textContent = score(s, options);
      });
      const done = data.every((s) => filled(s) === BOXES.length);
      const scores = data.map((s) => score(s, options));
      head.replaceChildren(...[
        done && banner(`🏆 ${winnersBy(scores).map((i) => players[i]).join(', ')} ${winnersBy(scores).length > 1 ? 'gagnent' : 'gagne'} avec ${Math.max(...scores)} points.`,
          h('button', { type: 'button', class: 'btn small primary', onclick: () => ctx.finish() }, 'Terminer')),
        h('div', { class: 'tabs' }, players.map((p, i) => h('div', { class: 'tab' }, h('span', null, p), h('strong', null, scores[i]), h('small', { class: 'muted' }, `${filled(data[i])}/${BOXES.length}`)))),
      ].filter(Boolean));
      ctx.save();
    };

    const cell = (b, i) => h('td', null, h('select', {
      class: `cell-select${val(data[i], b.key) === 0 ? ' scratched' : ''}`,
      'aria-label': `${b.label} ${players[i]}`,
      onchange: (e) => {
        data[i][b.key] = e.target.value === '' ? null : Number(e.target.value);
        e.target.classList.toggle('scratched', data[i][b.key] === 0);
        refresh();
      },
    }, h('option', { value: '' }, '—'), b.values.map((v) => h('option', { value: String(v), selected: val(data[i], b.key) === v }, v === 0 ? '✗ 0' : v))));
    const row = (b) => h('tr', null, h('th', { scope: 'row' }, b.label, h('small', null, b.hint)), players.map((_, i) => cell(b, i)));
    const sub = (label, cells) => h('tr', { class: 'subtotal' }, h('th', { scope: 'row' }, label), cells);

    root.append(
      head,
      h('p', { class: 'muted small' }, `Chaque joueur remplit une case par tour (✗ 0 pour barrer). Bonus de ${UPPER_BONUS} si le haut atteint ${UPPER_TARGET}.`),
      h('div', { class: 'grid-wrap' }, h('table', { class: 'grid yams' },
        h('thead', null, h('tr', null, h('th', null), players.map((p, i) => h('th', { scope: 'col', style: `--accent:${PLAYER_COLORS[i % PLAYER_COLORS.length]}` }, p)))),
        h('tbody', null,
          UPPER.map(row),
          sub('Sous-total', upperCells),
          sub(`Bonus (${UPPER_BONUS})`, bonusCells),
          LOWER.map(row),
          options.prime !== false && h('tr', null, h('th', { scope: 'row' }, 'Prime Yams', h('small', null, `+${YAMS_PRIME} par Yams en plus`)),
            players.map((p, i) => h('td', null, h('select', { class: 'cell-select', 'aria-label': `Yams en plus ${p}`, onchange: (e) => { data[i].extra = Number(e.target.value); refresh(); } },
              range(0, 5).map((k) => h('option', { value: String(k), selected: (data[i].extra ?? 0) === k }, k ? `${k} × ${YAMS_PRIME}` : '0'))))))),
        h('tfoot', null, h('tr', null, h('th', null, 'Total'), totalCells)))));
    refresh();
  },

  results({ data, options }) {
    const scores = data.map((s) => score(s, options));
    return {
      scores,
      winners: winnersBy(scores),
      details: data.map((s) => `Haut ${upperSum(s)}${upperBonus(s) ? ` +${UPPER_BONUS}` : ''} · ${filled(s)}/${BOXES.length} cases`),
    };
  },
};
