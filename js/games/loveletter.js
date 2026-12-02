// Love Letter : un pion Faveur par manche gagnée (+1 pour l'Espionne seule en jeu, édition 2019).
import { h } from '../dom.js';
import { banner, cumulate, PLAYER_COLORS, winnersBy } from '../components.js';

const TARGETS = {
  2019: { 2: 6, 3: 5, 4: 4, 5: 3, 6: 3 },
  classic: { 2: 7, 3: 5, 4: 4 },
};
const edition = (options) => (options.edition === 'classic' ? 'classic' : '2019');
const target = (options, n) => TARGETS[edition(options)][n] ?? 3;
const newDraft = () => ({ winners: [], spy: null });
const roundTokens = (r, n) => Array.from({ length: n }, (_, i) => (r.winners.includes(i) ? 1 : 0) + (r.spy === i ? 1 : 0));
const totals = (data, n) => Array.from({ length: n }, (_, i) => data.rounds.reduce((acc, r) => acc + roundTokens(r, n)[i], 0));

export default {
  id: 'loveletter',
  name: 'Love Letter',
  icon: '💌',
  color: '#be185d',
  tagline: 'Pions Faveur, manche après manche',
  minPlayers: 2,
  maxPlayers: 6,
  maxPlayersFor: (options) => (edition(options) === 'classic' ? 4 : 6),
  options: [
    { key: 'edition', type: 'choice', label: 'Édition', default: '2019', choices: [
      { value: '2019', label: '2019 (2 à 6, Espionne)' },
      { value: 'classic', label: 'Originale (2 à 4)' },
    ] },
  ],

  init: () => ({ rounds: [], draft: newDraft() }),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const n = players.length;
    const goal = target(options, n);
    const spy = edition(options) === '2019';
    draw();

    function draw() {
      const d = data.draft;
      const scores = totals(data, n);
      const done = scores.some((s) => s >= goal);
      const toggleWinner = (i) => {
        d.winners = d.winners.includes(i) ? d.winners.filter((x) => x !== i) : [...d.winners, i];
        ctx.save();
        draw();
      };
      root.replaceChildren(...[
        done && banner(`💌 ${winnersBy(scores).map((i) => players[i]).join(', ')} a gagné le cœur de la princesse !`,
          h('button', { type: 'button', class: 'btn small primary', onclick: () => ctx.finish() }, 'Terminer')),
        h('div', { class: 'tabs' }, players.map((p, i) => h('div', { class: 'tab' }, h('span', null, p), h('strong', null, `${'❤️'.repeat(Math.min(scores[i], goal))}${scores[i] > goal ? `+${scores[i] - goal}` : ''}` || '0')))),
        h('p', { class: 'muted small center' }, `Objectif : ${goal} pions Faveur · Manche ${data.rounds.length + 1}`),
        !done && h('section', { class: 'card stack' },
          h('h2', { class: 'turn-title', style: '--accent:var(--primary)' }, `Manche ${data.rounds.length + 1}`),
          h('span', { class: 'small muted' }, 'Qui gagne la manche ? (plusieurs en cas d’égalité)'),
          h('div', { class: 'chips' }, players.map((p, i) => h('button', {
            type: 'button',
            class: `chip${d.winners.includes(i) ? ' on' : ''}`,
            onclick: () => toggleWinner(i),
          }, p))),
          spy && h('span', { class: 'small muted' }, '🕵️ Seul joueur encore en jeu ayant joué ou défaussé l’Espionne (+1) :'),
          spy && h('div', { class: 'chips' },
            h('button', { type: 'button', class: `chip${d.spy == null ? ' on' : ''}`, onclick: () => { d.spy = null; ctx.save(); draw(); } }, 'Personne'),
            players.map((p, i) => h('button', { type: 'button', class: `chip${d.spy === i ? ' on' : ''}`, onclick: () => { d.spy = i; ctx.save(); draw(); } }, p))),
          h('button', { type: 'button', class: 'btn primary block', disabled: d.winners.length === 0, onclick: () => {
            data.rounds.push({ winners: [...d.winners], spy: d.spy });
            data.draft = newDraft();
            ctx.save();
            draw();
          } }, 'Valider la manche')),
        data.rounds.length > 0 && h('div', { class: 'grid-wrap' }, h('table', { class: 'grid' },
          h('thead', null, h('tr', null, h('th', null), players.map((p, i) => h('th', { style: `--accent:${PLAYER_COLORS[i % PLAYER_COLORS.length]}` }, p)))),
          h('tbody', null, data.rounds.map((r, k) => h('tr', null,
            h('th', { scope: 'row' }, `M${k + 1}`),
            roundTokens(r, n).map((t, i) => h('td', { class: 'total' }, `${r.winners.includes(i) ? '❤️' : ''}${r.spy === i ? '🕵️' : ''}` || '·'))))),
          h('tfoot', null, h('tr', null, h('th', null, 'Total'), scores.map((t) => h('td', { class: 'total' }, t)))))),
        data.rounds.length > 0 && h('button', { type: 'button', class: 'btn ghost', onclick: () => {
          if (!confirm('Annuler la dernière manche ?')) return;
          data.rounds.pop();
          ctx.save();
          draw();
        } }, '↶ Annuler la dernière manche'),
      ].filter(Boolean));
    }
  },

  timeline: ({ data, players }) => ({ points: cumulate(data.rounds.map((r) => roundTokens(r, players.length))), unit: 'pions' }),

  results({ data, players }) {
    const scores = totals(data, players.length);
    return { scores, winners: winnersBy(scores), unit: 'pions', details: players.map(() => `${data.rounds.length} manche(s)`) };
  },
};
