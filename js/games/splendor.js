// Splendor : prestige des cartes + 3 par noble ; à égalité, le moins de cartes Développement gagne.
import { h } from '../dom.js';
import { scoreGrid } from '../components.js';

const NOBLE = 3;
const ROWS = [
  { key: 'cards', icon: '💎', label: 'Prestige des cartes', hint: 'Points imprimés sur les cartes achetées' },
  { key: 'nobles', icon: '🤴', label: 'Nobles', hint: `Nombre de tuiles, ${NOBLE} points chacune` },
];
const TIEBREAK = { key: 'count', icon: '🃏', label: 'Cartes achetées', hint: 'Départage (le moins gagne), non compté' };

const n = (s, k) => Number(s[k]) || 0;
const score = (s) => n(s, 'cards') + NOBLE * n(s, 'nobles');

export default {
  id: 'splendor',
  name: 'Splendor',
  icon: '💎',
  color: '#1d4ed8',
  tagline: 'Prestige et nobles, fin à 15',
  minPlayers: 2,
  maxPlayers: 4,

  init: (players) => players.map(() => ({})),

  render(root, ctx) {
    root.append(
      h('p', { class: 'muted small' }, 'Dès qu’un joueur atteint 15 points de prestige, on termine le tour pour que chacun ait joué autant de fois.'),
      scoreGrid({
        players: ctx.players,
        rows: [...ROWS, TIEBREAK].map((r) => ({
          ...r,
          get: (i) => ctx.data[i][r.key] ?? 0,
          set: (i, v) => { ctx.data[i][r.key] = v; ctx.save(); },
        })),
        total: (i) => score(ctx.data[i]),
      }));
  },

  results({ data }) {
    const scores = data.map(score);
    const best = Math.max(...scores);
    const tied = scores.flatMap((s, i) => (s === best ? [i] : []));
    const fewest = Math.min(...tied.map((i) => n(data[i], 'count') || Infinity));
    return {
      scores,
      winners: tied.filter((i) => (n(data[i], 'count') || Infinity) === fewest),
      details: data.map((s) => `🤴 ${n(s, 'nobles')} · 🃏 ${n(s, 'count')} carte(s)`),
    };
  },
};
