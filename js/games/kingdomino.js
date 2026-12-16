// Kingdomino : chaque domaine rapporte cases × couronnes ; bonus Harmonie et Empire du milieu ; Age of Giants.
import { h } from '../dom.js';
import { hasExpansion, numInput, playerTabs, stepper, sum, winnersBy } from '../components.js';

const HARMONY = 5;
const MIDDLE = 10;

const domains = (s) => s.domains ?? [];
const largest = (s) => Math.max(Number(s.largest) || 0, ...domains(s).map((d) => d.squares ?? 0));
const crowns = (s) => sum(domains(s).map((d) => d.crowns ?? 0));
function parts(s, options) {
  return [
    ['👑', sum(domains(s).map((d) => (d.squares ?? 0) * (d.crowns ?? 0)))],
    options.harmony && s.harmony && ['☯️', HARMONY],
    options.middle && s.middle && ['🏰', MIDDLE],
    hasExpansion(options, 'giants') && ['🗿', Number(s.challenges) || 0],
  ].filter(Boolean);
}
const score = (s, options) => sum(parts(s, options).map(([, v]) => v));

export default {
  id: 'kingdomino',
  name: 'Kingdomino',
  icon: '👑',
  color: '#0d9488',
  tagline: 'Cases × couronnes par domaine',
  minPlayers: 2,
  maxPlayers: 4,
  maxPlayersFor: (options) => (hasExpansion(options, 'giants') ? 5 : 4),
  options: [
    { key: 'harmony', type: 'checkbox', label: `Harmonie : +${HARMONY} si le royaume est complet (aucun domino défaussé)`, default: false },
    { key: 'middle', type: 'checkbox', label: `Empire du milieu : +${MIDDLE} si le château est au centre`, default: false },
  ],
  expansions: [
    { key: 'giants', name: 'Age of Giants', description: 'Tuiles Défi et géants (ils cachent des couronnes), jusqu’à 5 joueurs' },
    { key: 'tresors', name: 'Les Trésors Perdus', description: 'Gemmes à couronnes ; 5 types de gemmes réunis = victoire immédiate' },
  ],

  init: (players) => players.map(() => ({ domains: [] })),

  render(root, ctx) {
    const { players, data, options } = ctx;
    const tabs = playerTabs(players, {
      label: (i) => [h('span', null, players[i]), h('strong', null, score(data[i], options))],
      renderPanel,
    });

    function renderPanel(i) {
      const s = data[i];
      s.domains ??= [];
      const totalEl = h('strong', null, score(s, options));
      const list = h('div', { class: 'stack' });
      const changed = () => { totalEl.textContent = score(s, options); ctx.save(); tabs.refresh(); };
      const drawList = () => list.replaceChildren(...s.domains.map((d, k) => {
        const out = h('strong', { class: 'district-value' }, (d.squares ?? 0) * (d.crowns ?? 0));
        const set = (key) => (v) => { d[key] = v; out.textContent = (d.squares ?? 0) * (d.crowns ?? 0); changed(); };
        return h('div', { class: 'calc-item' },
          h('div', { class: 'counter-line' },
            h('span', { class: 'counter-label' }, `Domaine ${k + 1}`),
            h('button', { type: 'button', class: 'btn ghost small', 'aria-label': `Supprimer le domaine ${k + 1}`, onclick: () => { s.domains.splice(k, 1); drawList(); changed(); } }, '✕')),
          h('div', { class: 'zone-input' },
            h('div', { class: 'stack', style: 'gap:2px' }, h('small', { class: 'muted' }, 'Cases'), stepper(d.squares ?? 1, set('squares'), { min: 1, max: 49, label: 'Cases' })),
            h('span', null, '×'),
            h('div', { class: 'stack', style: 'gap:2px' }, h('small', { class: 'muted' }, 'Couronnes'), stepper(d.crowns ?? 1, set('crowns'), { min: 0, max: 30, label: 'Couronnes' })),
            out));
      }));
      drawList();
      const check = (key, label) => h('label', { class: 'counter-line' },
        h('span', { class: 'counter-label' }, label),
        h('input', { type: 'checkbox', class: 'big-check', checked: Boolean(s[key]), onchange: (e) => { s[key] = e.target.checked; changed(); } }));
      return h('div', { class: 'stack' },
        h('p', { class: 'muted small' }, hasExpansion(options, 'tresors')
          ? 'Ajoutez chaque domaine qui contient au moins une couronne, en comptant celles des gemmes posées dessus.'
          : 'Ajoutez chaque domaine qui contient au moins une couronne.'),
        list,
        h('button', { type: 'button', class: 'btn block', onclick: () => { s.domains.push({ squares: 1, crowns: 1 }); drawList(); changed(); } }, '＋ Ajouter un domaine'),
        hasExpansion(options, 'tresors') && check('gems5', '💎 5 types de gemmes réunis (victoire immédiate)'),
        options.harmony && check('harmony', `☯️ Harmonie (+${HARMONY})`),
        options.middle && check('middle', `🏰 Empire du milieu (+${MIDDLE})`),
        hasExpansion(options, 'giants') && h('div', { class: 'counter-line' },
          h('span', { class: 'counter-label' }, '🗿 Tuiles Défi', h('small', null, 'Points gagnés')),
          h('div', { style: 'width:110px' }, numInput(s.challenges, (v) => { s.challenges = v; changed(); }, { label: 'Points des défis' }))),
        h('div', { class: 'counter-line' },
          h('span', { class: 'counter-label' }, 'Plus grand domaine (cases)', h('small', null, 'Départage, même sans couronne')),
          stepper(s.largest ?? 0, (v) => { s.largest = v; ctx.save(); }, { min: 0, max: 49, label: 'Plus grand domaine' })),
        h('div', { class: 'total-line' }, 'Total ', totalEl));
    }

    root.append(tabs.el);
  },

  results({ data, options }) {
    const scores = data.map((s) => score(s, options));
    const detail = (s) => `${parts(s, options).map(([icon, v]) => `${icon} ${v}`).join(' · ')} · ${domains(s).length} domaine(s)`;
    // Les Trésors Perdus : réunir les 5 types de gemmes fait gagner tout de suite, sans décompte.
    const gems = hasExpansion(options, 'tresors') ? data.flatMap((s, i) => (s.gems5 ? [i] : [])) : [];
    if (gems.length) return { scores, winners: gems, details: data.map((s) => (s.gems5 ? '💎 5 gemmes : victoire immédiate' : detail(s))) };
    // Égalité : le plus grand domaine, puis le plus de couronnes.
    let tied = winnersBy(scores);
    const big = Math.max(...tied.map((i) => largest(data[i])));
    tied = tied.filter((i) => largest(data[i]) === big);
    const most = Math.max(...tied.map((i) => crowns(data[i])));
    return {
      scores,
      winners: tied.filter((i) => crowns(data[i]) === most),
      details: data.map(detail),
    };
  },
};
