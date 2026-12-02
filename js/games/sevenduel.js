// 7 Wonders Duel : décompte civil ou victoire immédiate (militaire, scientifique, politique avec Agora).
import { h } from '../dom.js';
import { calcGrid, hasExpansion, playerTabs, sum, winnersBy } from '../components.js';

const MILITARY = [0, 2, 5, 10]; // zone du pion Conflit côté du joueur
const ITEMS = [
  { key: 'civil', label: '🟦 Bâtiments civils', input: 'num' },
  { key: 'science', label: '🟩 Bâtiments scientifiques', input: 'num' },
  { key: 'commerce', label: '🟨 Bâtiments commerciaux', input: 'num' },
  { key: 'guilds', label: '🟪 Guildes', input: 'num' },
  { key: 'wonders', label: '🏛️ Merveilles', input: 'num' },
  { key: 'progress', label: '🟢 Jetons Progrès', hint: 'Agriculture, Mathématiques, Philosophie…', input: 'num' },
  { key: 'coins', label: '🪙 Pièces', hint: '1 point par 3 pièces', input: 'num' },
  { key: 'pantheon', label: '⚡ Pantheon', hint: 'Divinités et Grand temple', input: 'num', requires: 'pantheon' },
  { key: 'agora', label: '🏺 Agora', hint: 'Sénat, conspirations, décrets', input: 'num', requires: 'agora' },
];
const INSTANT = [
  { key: 'military', label: '⚔️ Suprématie militaire' },
  { key: 'science', label: '🔬 Suprématie scientifique' },
  { key: 'politics', label: '🏺 Suprématie politique', requires: 'agora' },
];

const n = (s, k) => Number(s[k]) || 0;
const items = (options) => ITEMS.filter((it) => !it.requires || hasExpansion(options, it.requires));
const score = (s, options) => MILITARY[s.military ?? 0] + Math.floor(Math.max(0, n(s, 'coins')) / 3)
  + sum(items(options).filter((it) => it.key !== 'coins').map((it) => n(s, it.key)));

export default {
  id: 'sevenduel',
  name: '7 Wonders Duel',
  icon: '⚔️',
  color: '#92400e',
  tagline: 'Décompte civil ou victoire immédiate',
  minPlayers: 2,
  maxPlayers: 2,
  expansions: [
    { key: 'pantheon', name: 'Pantheon', description: 'Divinités et Grand temple' },
    { key: 'agora', name: 'Agora', description: 'Sénat, conspirations et suprématie politique' },
  ],

  init: (players) => ({ sheets: players.map(() => ({})), instant: null }),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const instantBox = h('section', { class: 'card stack' });
    const tabs = playerTabs(players, {
      label: (i) => [h('span', null, players[i]), h('strong', null, score(data.sheets[i], options))],
      renderPanel,
    });

    function drawInstant() {
      const cur = data.instant;
      instantBox.replaceChildren(
        h('h3', { class: 'section-title' }, 'Victoire immédiate ?'),
        h('div', { class: 'chips' },
          h('button', { type: 'button', class: `chip${cur ? '' : ' on'}`, onclick: () => { data.instant = null; ctx.save(); drawInstant(); } }, 'Non, décompte civil'),
          INSTANT.filter((x) => !x.requires || hasExpansion(options, x.requires)).flatMap((x) => players.map((p, i) => h('button', {
            type: 'button',
            class: `chip${cur?.type === x.key && cur.player === i ? ' on' : ''}`,
            onclick: () => { data.instant = { type: x.key, player: i }; ctx.save(); drawInstant(); },
          }, `${x.label} : ${p}`)))),
        h('p', { class: 'muted small' }, cur
          ? `${players[cur.player]} gagne immédiatement. Les points ci-dessous sont gardés pour l’historique.`
          : 'Sinon, le plus de points gagne ; en cas d’égalité, le plus de points de bâtiments civils (bleus).'));
    }

    function renderPanel(i) {
      const s = data.sheets[i];
      const totalEl = h('strong', null, score(s, options));
      const changed = () => { totalEl.textContent = score(s, options); ctx.save(); tabs.refresh(); };
      return h('div', { class: 'stack' },
        h('span', { class: 'counter-label' }, '⚔️ Pion Conflit de mon côté', h('small', null, 'Zone atteinte en fin de partie')),
        h('div', { class: 'segmented' }, MILITARY.map((pts, k) => h('label', null,
          h('input', { type: 'radio', name: `mil-${i}`, checked: (s.military ?? 0) === k, onchange: () => { s.military = k; changed(); } }),
          h('span', null, `${pts} pt${pts > 1 ? 's' : ''}`)))),
        calcGrid(items(options), s, changed),
        h('div', { class: 'total-line' }, 'Total ', totalEl));
    }

    drawInstant();
    root.append(instantBox, tabs.el);
  },

  results({ data, options }) {
    const scores = data.sheets.map((s) => score(s, options));
    const label = (s) => `🟦 ${n(s, 'civil')} · ⚔️ ${MILITARY[s.military ?? 0]} · 🪙 ${n(s, 'coins')}`;
    if (data.instant) {
      const x = INSTANT.find((t) => t.key === data.instant.type);
      return {
        scores,
        winners: [data.instant.player],
        details: data.sheets.map((s, i) => (i === data.instant.player ? `${x.label}` : label(s))),
      };
    }
    const tied = winnersBy(scores);
    const best = Math.max(...tied.map((i) => n(data.sheets[i], 'civil')));
    return { scores, winners: tied.filter((i) => n(data.sheets[i], 'civil') === best), details: data.sheets.map(label) };
  },
};
