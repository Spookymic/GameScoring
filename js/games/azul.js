// Azul : score de la piste + bonus de fin calculés à partir du mur (lignes +2, colonnes +7, couleurs +10).
import { h } from '../dom.js';
import { numInput, playerTabs, stepper, sum, winnersBy } from '../components.js';

const COLORS = [
  { key: 'blue', label: 'bleu', css: '#2563eb' },
  { key: 'yellow', label: 'jaune', css: '#eab308' },
  { key: 'red', label: 'rouge', css: '#dc2626' },
  { key: 'black', label: 'noir', css: '#1f2937' },
  { key: 'white', label: 'turquoise', css: '#5eead4' },
];
const ROW = 2;
const COLUMN = 7;
const COLOR = 10;

// Face colorée : la couleur de la case (ligne r, colonne c) décale d'un cran à chaque ligne.
const colorAt = (r, c) => (c - r + 5) % 5;
const wall = (s) => s.wall ?? Array(25).fill(false);
const grey = (options) => options.side === 'grey';

function bonuses(s, options) {
  const w = wall(s);
  const at = (r, c) => w[r * 5 + c];
  const range = [0, 1, 2, 3, 4];
  const rows = range.filter((r) => range.every((c) => at(r, c))).length;
  const cols = range.filter((c) => range.every((r) => at(r, c))).length;
  const colors = grey(options)
    ? Number(s.colors) || 0
    : range.filter((k) => range.every((r) => at(r, range.find((c) => colorAt(r, c) === k)))).length;
  return { rows, cols, colors };
}
function parts(s, options) {
  const b = bonuses(s, options);
  return [['🛤️', Number(s.track) || 0], ['➖', b.rows * ROW], ['⏸️', b.cols * COLUMN], ['🎨', b.colors * COLOR]];
}
const score = (s, options) => sum(parts(s, options).map(([, v]) => v));

export default {
  id: 'azul',
  name: 'Azul',
  icon: '🟦',
  color: '#0369a1',
  tagline: 'Piste de score et bonus du mur',
  minPlayers: 2,
  maxPlayers: 4,
  options: [
    { key: 'side', type: 'choice', label: 'Face du plateau', default: 'color', choices: [
      { value: 'color', label: '🎨 Mur coloré' },
      { value: 'grey', label: '⬜ Mur gris' },
    ] },
  ],

  init: (players) => players.map(() => ({ wall: Array(25).fill(false) })),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const tabs = playerTabs(players, {
      label: (i) => [h('span', null, players[i]), h('strong', null, score(data[i], options))],
      renderPanel,
    });

    function renderPanel(i) {
      const s = data[i];
      s.wall ??= Array(25).fill(false);
      const totalEl = h('strong', null, score(s, options));
      const summary = h('p', { class: 'small' });
      const update = () => {
        const b = bonuses(s, options);
        summary.textContent = `${b.rows} ligne(s) × ${ROW} + ${b.cols} colonne(s) × ${COLUMN} + ${b.colors} couleur(s) × ${COLOR} = ${b.rows * ROW + b.cols * COLUMN + b.colors * COLOR}`;
        totalEl.textContent = score(s, options);
      };
      const changed = () => { update(); ctx.save(); tabs.refresh(); };
      const cells = s.wall.map((on, k) => {
        const r = Math.floor(k / 5);
        const c = k % 5;
        const color = grey(options) ? null : COLORS[colorAt(r, c)];
        const cell = h('button', {
          type: 'button',
          class: `azul-cell${on ? ' on' : ''}`,
          style: color ? `--tile:${color.css}` : null,
          'aria-label': `Ligne ${r + 1}, colonne ${c + 1}${color ? `, ${color.label}` : ''}`,
          'aria-pressed': String(on),
          onclick: () => {
            s.wall[k] = !s.wall[k];
            cell.classList.toggle('on', s.wall[k]);
            cell.setAttribute('aria-pressed', String(s.wall[k]));
            changed();
          },
        });
        return cell;
      });
      update();
      return h('div', { class: 'stack' },
        h('div', { class: 'counter-line' },
          h('span', { class: 'counter-label' }, '🛤️ Score sur la piste', h('small', null, 'Pénalités du plancher déjà déduites')),
          h('div', { style: 'width:110px' }, numInput(s.track, (v) => { s.track = v; changed(); }, { label: 'Score sur la piste' }))),
        h('span', { class: 'counter-label' }, 'Mur en fin de partie', h('small', null, 'Touchez les cases posées')),
        h('div', { class: `azul-wall${grey(options) ? ' grey' : ''}` }, cells),
        grey(options) && h('div', { class: 'counter-line' },
          h('span', { class: 'counter-label' }, '🎨 Couleurs complètes', h('small', null, `5 tuiles d’une couleur, +${COLOR} chacune`)),
          stepper(s.colors ?? 0, (v) => { s.colors = v; changed(); }, { min: 0, max: 5, label: 'Couleurs complètes' })),
        summary,
        h('div', { class: 'total-line' }, 'Total ', totalEl));
    }

    root.append(tabs.el);
  },

  results({ data, options }) {
    const scores = data.map((s) => score(s, options));
    const tied = winnersBy(scores);
    const most = Math.max(...tied.map((i) => bonuses(data[i], options).rows));
    return {
      scores,
      winners: tied.filter((i) => bonuses(data[i], options).rows === most),
      details: data.map((s) => parts(s, options).map(([icon, v]) => `${icon} ${v}`).join(' · ')),
    };
  },
};
