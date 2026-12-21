// Cabanga! : à la fin de chaque manche, chacun marque les points de pénalité (1 à 3) des cartes restées en main.
// La partie s'arrête dès qu'un joueur atteint 18 points ; le plus petit total gagne.
import { h } from '../dom.js';
import { banner, cumulate, numInput, PLAYER_COLORS, stepper, winnersBy } from '../components.js';

const END_SCORE = 18;
const VALUES = [1, 2, 3];

const totals = (data, n) => Array.from({ length: n }, (_, i) => data.rounds.reduce((acc, r) => acc + r.scores[i], 0));
const newDraft = (players) => ({ cards: players.map(() => [0, 0, 0]), direct: players.map(() => 0), finisher: null });
const handScore = (cards) => VALUES.reduce((acc, v, k) => acc + v * (cards[k] ?? 0), 0);
// Saisie directe : la pénalité de chaque main est tapée telle quelle.
const byScore = (options) => options.input === 'score';
const draftScores = (d, options) => d.cards.map((c, i) => {
  if (i === d.finisher) return 0;
  return byScore(options) ? Number(d.direct?.[i]) || 0 : handScore(c);
});

export default {
  id: 'cabanga',
  name: 'Cabanga!',
  icon: '🌋',
  color: '#ea580c',
  tagline: 'Pénalités des cartes en main, fin à 18',
  minPlayers: 3,
  maxPlayers: 6,
  options: [
    { key: 'input', type: 'choice', label: 'Saisie', default: 'cards', choices: [
      { value: 'cards', label: 'Cartes par valeur (1, 2, 3)' },
      { value: 'score', label: 'Pénalité de chaque main' },
    ] },
  ],

  init: (players) => ({ rounds: [], draft: newDraft(players) }),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const n = players.length;
    draw();

    function draw() {
      const d = data.draft;
      d.direct ??= players.map(() => 0);
      const scores = totals(data, n);
      const ended = data.rounds.length > 0 && scores.some((s) => s >= END_SCORE);
      const roundOuts = players.map((_, i) => h('strong', { class: 'district-value' }, draftScores(d, options)[i]));
      const refresh = () => {
        draftScores(d, options).forEach((s, i) => { roundOuts[i].textContent = s; });
        ctx.save();
      };

      root.replaceChildren(...[
        ended && banner(`Un joueur a atteint ${END_SCORE} points : fin de partie.`,
          h('button', { type: 'button', class: 'btn small primary', onclick: () => ctx.finish() }, 'Terminer')),
        h('div', { class: 'tabs' }, players.map((p, i) => h('div', { class: 'tab' }, h('span', null, p), h('strong', null, scores[i])))),
        h('section', { class: 'card stack' },
          h('h2', { class: 'turn-title', style: '--accent:var(--primary)' }, `Manche ${data.rounds.length + 1}`),
          h('span', { class: 'small muted' }, 'Qui a vidé sa main ? (0 point)'),
          h('div', { class: 'chips' }, players.map((p, i) => h('button', {
            type: 'button',
            class: `chip${d.finisher === i ? ' on' : ''}`,
            onclick: () => { d.finisher = d.finisher === i ? null : i; ctx.save(); draw(); },
          }, p))),
          h('p', { class: 'muted small' }, byScore(options)
            ? 'Pour les autres, saisissez le total des symboles de pénalité des cartes restées en main.'
            : 'Pour les autres, comptez les cartes restées en main selon leurs symboles de pénalité.'),
          players.map((p, i) => h('div', { class: 'counter-line', style: `--accent:${PLAYER_COLORS[i % PLAYER_COLORS.length]}` },
            h('span', { class: 'counter-label' }, p, i === d.finisher && h('small', null, 'Main vide')),
            i === d.finisher
              ? h('span')
              : byScore(options)
                ? h('div', { style: 'width:110px' }, numInput(d.direct[i], (v) => { d.direct[i] = v; refresh(); }, { label: `Pénalité de ${p}` }))
                : h('div', { class: 'zone-input' }, VALUES.map((v, k) => h('div', { class: 'stack', style: 'gap:2px;align-items:center' },
                h('small', { class: 'muted' }, `${v} pt${v > 1 ? 's' : ''}`),
                stepper(d.cards[i][k], (val) => { d.cards[i][k] = val; refresh(); }, { min: 0, max: 20, label: `${p} cartes à ${v}` })))),
            roundOuts[i])),
          h('button', { type: 'button', class: 'btn primary block', onclick: () => {
            if (!confirm('Valider la manche ?')) return;
            data.rounds.push({ finisher: d.finisher, scores: draftScores(d, options) });
            data.draft = newDraft(players);
            ctx.save();
            draw();
          } }, 'Valider la manche')),
        data.rounds.length > 0 && h('div', { class: 'grid-wrap' }, h('table', { class: 'grid' },
          h('thead', null, h('tr', null, h('th', null), players.map((p, i) => h('th', { style: `--accent:${PLAYER_COLORS[i % PLAYER_COLORS.length]}` }, p)))),
          h('tbody', null, data.rounds.map((r, k) => h('tr', null,
            h('th', { scope: 'row' }, `M${k + 1}`, r.finisher != null && h('small', null, `fin : ${players[r.finisher]}`)),
            r.scores.map((s) => h('td', { class: 'total' }, s))))),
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

  timeline: ({ data }) => ({ points: cumulate(data.rounds.map((r) => r.scores)) }),

  results({ data, players }) {
    const scores = totals(data, players.length);
    return { scores, winners: winnersBy(scores, true), lowerWins: true };
  },
};
