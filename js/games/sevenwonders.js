// 7 Wonders : calculateur de fin de partie (militaire, trésor, merveille, bâtiments, sciences) avec Leaders, Cities, Armada, Edifice.
import { h } from '../dom.js';
import { calcGrid, hasExpansion, playerTabs, sum, winnersBy } from '../components.js';

// Points de science : carré de chaque symbole + 7 par série de 3 ; les jokers (guilde des scientifiques, Babylone…)
// sont affectés au meilleur symbole.
export function science(compass, gear, tablet, wild = 0) {
  let best = 0;
  for (let a = 0; a <= wild; a++) {
    for (let b = 0; a + b <= wild; b++) {
      const x = compass + a;
      const y = gear + b;
      const z = tablet + wild - a - b;
      best = Math.max(best, x * x + y * y + z * z + 7 * Math.min(x, y, z));
    }
  }
  return best;
}

const MILITARY = [
  { key: 'm1', label: '⚔️ Victoires âge I', hint: '+1 chacune', max: 6 },
  { key: 'm2', label: '⚔️ Victoires âge II', hint: '+3 chacune', max: 6 },
  { key: 'm3', label: '⚔️ Victoires âge III', hint: '+5 chacune', max: 6 },
  { key: 'defeats', label: '🏳️ Défaites', hint: '−1 chacune', max: 18 },
];
const SCIENCE = [
  { key: 'compass', label: '🧭 Compas', max: 15 },
  { key: 'gear', label: '⚙️ Roues', max: 15 },
  { key: 'tablet', label: '📜 Tablettes', max: 15 },
  { key: 'wild', label: '✳️ Jokers', hint: 'Guilde des scientifiques, Babylone…', max: 4 },
];
const CARDS = [
  { key: 'coins', label: '🪙 Pièces', hint: '1 point par 3 pièces', input: 'num' },
  { key: 'wonder', label: '🏛️ Merveille', hint: 'Étapes construites', input: 'num' },
  { key: 'civil', label: '🟦 Bâtiments civils', input: 'num' },
  { key: 'commerce', label: '🟨 Bâtiments commerciaux', input: 'num' },
  { key: 'guilds', label: '🟪 Guildes', input: 'num' },
  { key: 'leaders', label: '⬜ Leaders', input: 'num', requires: 'leaders' },
  { key: 'cities', label: '⬛ Cartes Cities', input: 'num', requires: 'cities' },
  { key: 'debts', label: '💸 Jetons de dette', hint: '−1 chacun', max: 30, requires: 'cities' },
  { key: 'armada', label: '⛵ Armada', hint: 'Victoires navales, îles…', input: 'num', requires: 'armada' },
  { key: 'edifice', label: '🏗️ Édifices', hint: 'Récompenses et pénalités', input: 'num', requires: 'edifice' },
];

const military = (s) => (s.m1 ?? 0) + 3 * (s.m2 ?? 0) + 5 * (s.m3 ?? 0) - (s.defeats ?? 0);
const sciencePts = (s) => science(s.compass ?? 0, s.gear ?? 0, s.tablet ?? 0, s.wild ?? 0);
const cards = (options) => CARDS.filter((c) => !c.requires || hasExpansion(options, c.requires));

function parts(s, options) {
  const n = (k) => Number(s[k]) || 0;
  return [
    ['⚔️', military(s)],
    ['🪙', Math.floor(Math.max(0, n('coins')) / 3)],
    ['🏛️', n('wonder')],
    ['🟦', n('civil')],
    ['🟩', sciencePts(s)],
    ['🟨', n('commerce')],
    ['🟪', n('guilds')],
    hasExpansion(options, 'leaders') && ['⬜', n('leaders')],
    hasExpansion(options, 'cities') && ['⬛', n('cities') - n('debts')],
    hasExpansion(options, 'armada') && ['⛵', n('armada')],
    hasExpansion(options, 'edifice') && ['🏗️', n('edifice')],
  ].filter(Boolean);
}
const score = (s, options) => sum(parts(s, options).map(([, v]) => v));

export default {
  id: 'sevenwonders',
  name: '7 Wonders',
  icon: '🏛️',
  color: '#b45309',
  tagline: 'Militaire, sciences, merveilles et guildes',
  minPlayers: 3,
  maxPlayers: 7,
  maxPlayersFor: (options) => (hasExpansion(options, 'cities') ? 8 : 7),
  expansions: [
    { key: 'leaders', name: 'Leaders', description: 'Points des leaders (cartes blanches)' },
    { key: 'cities', name: 'Cities', description: 'Cartes noires et jetons de dette, jusqu’à 8 joueurs' },
    { key: 'armada', name: 'Armada', description: 'Conflits navals et îles' },
    { key: 'edifice', name: 'Edifice', description: 'Récompenses et pénalités des édifices (2e édition)' },
  ],

  init: (players) => players.map(() => ({})),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const tabs = playerTabs(players, {
      label: (i) => [h('span', null, players[i]), h('strong', null, score(data[i], options))],
      renderPanel,
    });

    function renderPanel(i) {
      const s = data[i];
      const milOut = h('strong', null, military(s));
      const sciOut = h('strong', null, sciencePts(s));
      const totalEl = h('strong', null, score(s, options));
      const changed = () => {
        milOut.textContent = military(s);
        sciOut.textContent = sciencePts(s);
        totalEl.textContent = score(s, options);
        ctx.save();
        tabs.refresh();
      };
      return h('div', { class: 'stack' },
        h('h3', { class: 'section-title' }, 'Conflits militaires ', milOut),
        calcGrid(MILITARY, s, changed),
        h('h3', { class: 'section-title' }, 'Bâtiments scientifiques ', sciOut),
        calcGrid(SCIENCE, s, changed),
        h('p', { class: 'muted small' }, 'Chaque symbole rapporte son nombre au carré, plus 7 par série de 3 symboles différents. Les jokers sont placés au mieux.'),
        h('h3', { class: 'section-title' }, 'Autres points'),
        calcGrid(cards(options), s, changed),
        h('div', { class: 'total-line' }, 'Total ', totalEl));
    }

    root.append(tabs.el);
  },

  results({ data, options }) {
    const scores = data.map((s) => score(s, options));
    const tied = winnersBy(scores);
    const coins = (i) => Number(data[i].coins) || 0;
    const most = Math.max(...tied.map(coins));
    return {
      scores,
      winners: tied.filter((i) => coins(i) === most),
      details: data.map((s) => parts(s, options).map(([icon, v]) => `${icon} ${v}`).join(' · ')),
    };
  },
};
