// Persistance locale (localStorage) : joueurs connus et leurs profils, jeux favoris, historique et partie en cours.
const KEY = 'gamescoring:v1';
const empty = () => ({ players: [], profiles: dict(), favorites: [], history: [], current: null });

function read() {
  try {
    const saved = { ...empty(), ...JSON.parse(localStorage.getItem(KEY)) };
    return { ...saved, profiles: cleanProfiles(saved.profiles) };
  } catch {
    return empty();
  }
}

// ---- validation des données importées (et des profils relus)
const MAX_NAME = 40;
const isObj = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
const str = (v, max) => (typeof v === 'string' && v.trim() !== '' && v.length <= max ? v : null);
const num = (v) => (typeof v === 'number' && Number.isFinite(v) ? v : null);
const strings = (v, max) => (Array.isArray(v) ? v.filter((s) => str(s, max)) : []);

// Dictionnaire sans prototype : un joueur nommé « __proto__ » ou « constructor » reste un nom comme un autre.
const dict = () => Object.create(null);

function cleanProfiles(raw) {
  const out = dict();
  if (!isObj(raw)) return out;
  for (const name of Object.keys(raw)) {
    const p = raw[name];
    if (!str(name, MAX_NAME) || !isObj(p)) continue;
    const profile = {};
    if (Number.isInteger(p.color) && p.color >= 0 && p.color < 8) profile.color = p.color;
    if (str(p.avatar, 16)) profile.avatar = p.avatar;
    out[name] = profile;
  }
  return out;
}

// Options : valeurs simples seulement, extensions en liste de textes.
function cleanOptions(raw) {
  const out = {};
  if (!isObj(raw)) return out;
  for (const key of Object.keys(raw)) {
    const v = raw[key];
    if (key === 'expansions') out.expansions = strings(v, MAX_NAME);
    else if (['string', 'number', 'boolean'].includes(typeof v) && key !== '__proto__') out[key] = v;
  }
  return out;
}

// Une partie terminée telle que l'historique l'affiche ; null si elle est inutilisable.
function cleanEntry(e) {
  if (!isObj(e)) return null;
  const id = str(e.id, 64);
  const gameId = str(e.gameId, MAX_NAME);
  const players = Array.isArray(e.players) && e.players.length > 0 && e.players.length <= 20 && e.players.every((p) => str(p, MAX_NAME)) ? e.players : null;
  const endedAt = num(e.endedAt);
  if (!id || !gameId || !players || endedAt === null) return null;
  const n = players.length;
  if (!Array.isArray(e.scores) || e.scores.length !== n || e.scores.some((s) => num(s) === null)) return null;
  if (!Array.isArray(e.winners) || e.winners.some((w) => !Number.isInteger(w) || w < 0 || w >= n)) return null;
  const details = Array.isArray(e.details) && e.details.length === n && e.details.every((d) => typeof d === 'string') ? [...e.details] : undefined;
  return {
    id,
    gameId,
    startedAt: num(e.startedAt) ?? endedAt,
    endedAt,
    editedAt: num(e.editedAt) ?? undefined,
    players: [...players],
    options: cleanOptions(e.options),
    scores: [...e.scores],
    winners: [...new Set(e.winners)],
    lowerWins: e.lowerWins === true,
    unit: str(e.unit, 20) ?? 'pts',
    details,
    data: e.data ?? null, // propre à chaque jeu : son affichage est protégé dans app.js
  };
}

function write() {
  try {
    localStorage.setItem(KEY, JSON.stringify(state));
  } catch (err) {
    console.error('Sauvegarde impossible', err);
  }
}

// Après les fonctions de validation, que read() utilise.
let state = read();

const renameIn = (names, from, to) => names.map((n) => (n === from ? to : n));

export const store = {
  get current() { return state.current; },
  get history() { return state.history; },
  get knownPlayers() { return state.players; },
  get favorites() { return state.favorites; },

  saveCurrent(game) {
    state.current = game;
    write();
  },
  clearCurrent() {
    state.current = null;
    write();
  },
  // Une partie modifiée garde son identifiant : elle remplace l'ancienne version au même endroit.
  addHistory(entry) {
    const k = state.history.findIndex((e) => e.id === entry.id);
    if (k >= 0) state.history[k] = entry; else state.history.unshift(entry);
    write();
  },
  removeHistory(id) {
    state.history = state.history.filter((e) => e.id !== id);
    write();
  },
  rememberPlayers(names) {
    state.players = [...names, ...state.players.filter((n) => !names.includes(n))].slice(0, 60);
    write();
  },

  // ---- joueurs
  // Tous les noms connus : liste rapide, profils et historique.
  allPlayers() {
    const names = new Set([...state.players, ...Object.keys(state.profiles), ...state.history.flatMap((e) => e.players)]);
    return [...names].sort((a, b) => a.localeCompare(b, 'fr'));
  },
  profile(name) {
    return Object.hasOwn(state.profiles, name) ? state.profiles[name] : {};
  },
  setProfile(name, patch) {
    state.profiles[name] = { ...state.profiles[name], ...patch };
    write();
  },
  // Renomme partout (historique, partie en cours, profils). Si le nouveau nom existe déjà, les deux joueurs fusionnent.
  // Refusé si les deux noms apparaissent dans une même partie.
  renamePlayer(from, to) {
    to = to.trim();
    if (!to || to === from) return { ok: true };
    const clash = [...state.history, state.current].some((e) => e && e.players.includes(from) && e.players.includes(to));
    if (clash) return { ok: false, reason: `« ${from} » et « ${to} » ont joué une même partie : impossible de les fusionner.` };
    for (const e of state.history) e.players = renameIn(e.players, from, to);
    if (state.current) state.current.players = renameIn(state.current.players, from, to);
    state.players = [...new Set(renameIn(state.players, from, to))];
    if (state.profiles[from]) {
      state.profiles[to] = { ...state.profiles[from], ...state.profiles[to] };
      delete state.profiles[from];
    }
    write();
    return { ok: true };
  },
  // Retire un joueur de la liste rapide et oublie son profil ; l'historique n'est pas touché.
  forgetPlayer(name) {
    state.players = state.players.filter((n) => n !== name);
    delete state.profiles[name];
    write();
  },

  // ---- jeux favoris
  isFavorite(gameId) {
    return state.favorites.includes(gameId);
  },
  toggleFavorite(gameId) {
    state.favorites = state.favorites.includes(gameId) ? state.favorites.filter((g) => g !== gameId) : [...state.favorites, gameId];
    write();
  },

  // ---- sauvegarde
  exportData() {
    return {
      app: 'gamescoring',
      version: 2,
      exportedAt: new Date().toISOString(),
      players: state.players,
      profiles: state.profiles,
      favorites: state.favorites,
      history: state.history,
    };
  },
  // Fusionne une sauvegarde : seules les parties valides et nouvelles sont ajoutées ; les profils locaux restent prioritaires.
  importData(data) {
    if (!isObj(data) || !Array.isArray(data.history)) throw new Error('ce n’est pas une sauvegarde GameScoring');
    const known = new Set(state.history.map((e) => e.id));
    const valid = data.history.map(cleanEntry).filter(Boolean);
    const added = [...new Map(valid.filter((e) => !known.has(e.id)).map((e) => [e.id, e])).values()];
    state.history = [...state.history, ...added].sort((a, b) => b.endedAt - a.endedAt);
    state.players = [...new Set([...state.players, ...strings(data.players, MAX_NAME)])].slice(0, 60);
    state.profiles = Object.assign(dict(), cleanProfiles(data.profiles), state.profiles);
    state.favorites = [...new Set([...state.favorites, ...strings(data.favorites, MAX_NAME)])];
    write();
    return { added: added.length, skipped: data.history.length - valid.length };
  },
};
