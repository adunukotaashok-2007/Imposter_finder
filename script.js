/* =====================================================================
   IMPOSTER ARENA — GAME ENGINE & UI
   Vanilla JS. No backend, no login, no API. Scores live in localStorage.
   ===================================================================== */
import { CATEGORIES, DIFFICULTIES, GAME_MODES } from './data.js';

/* ---------------------------------------------------------------------
   CONFIG
   --------------------------------------------------------------------- */
const MIN_PLAYERS = 3;
const MAX_PLAYERS = 15;
const MAX_IMPOSTERS = 3;
const MAX_NAME_LEN = 16;
const TIMERS = [
  { v: 0, l: 'Off' },
  { v: 60, l: '1 min' },
  { v: 120, l: '2 min' },
  { v: 180, l: '3 min' },
  { v: 300, l: '5 min' },
];
const POINTS = { correctVote: 100, crewWin: 50, escape: 150, finalGuess: 100 };
const KEYS = {
  settings: 'ia.settings',
  board: 'ia.board',
  stats: 'ia.stats',
  history: 'ia.history',
  recent: 'ia.recent',
};
const CAT_IDS = Object.keys(CATEGORIES);
const CAT_CHIPS = [...CAT_IDS, 'random'];
const MODE_BY_ID = Object.fromEntries(GAME_MODES.map((m) => [m.id, m]));
const DIFF_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));
const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'];

/* ---------------------------------------------------------------------
   HELPERS
   --------------------------------------------------------------------- */
const $ = (s, r = document) => r.querySelector(s);
const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
const rand = (n) => Math.floor(Math.random() * n);
const shuffle = (arr) => {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = rand(i + 1);
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
};
const esc = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) =>
  String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const allNames = (catId) => {
  const t = CATEGORIES[catId].tiers;
  return [...t.easy, ...t.medium, ...t.hard, ...t.expert];
};
const maxImposters = (n) => Math.min(MAX_IMPOSTERS, Math.floor((n - 1) / 2));

/* ---------------------------------------------------------------------
   STORAGE (localStorage)
   --------------------------------------------------------------------- */
const store = {
  read(key, fallback) {
    try {
      const raw = localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  },
  write(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
    } catch (e) {
      /* storage full or disabled — game still works */
    }
  },
};

const DEFAULTS = {
  names: [...DEFAULT_NAMES],
  mode: 'classic',
  category: 'naruto',
  multi: [...CAT_IDS],
  difficulty: 'medium',
  imposters: 1,
  timer: 120,
  hints: true,
  sound: true,
};
const settings = { ...DEFAULTS, ...store.read(KEYS.settings, {}) };
if (!Array.isArray(settings.names) || settings.names.length < MIN_PLAYERS) settings.names = [...DEFAULT_NAMES];
settings.names = settings.names.slice(0, MAX_PLAYERS).map((n) => String(n).slice(0, MAX_NAME_LEN));
if (!MODE_BY_ID[settings.mode]) settings.mode = 'classic';
if (!DIFF_BY_ID[settings.difficulty]) settings.difficulty = 'medium';
if (!Array.isArray(settings.multi) || !settings.multi.length) settings.multi = [...CAT_IDS];
const saveSettings = () => store.write(KEYS.settings, settings);

let board = store.read(KEYS.board, {});
let stats = store.read(KEYS.stats, { games: 0, crewWins: 0, imposterWins: 0, rounds: 0 });
let history = store.read(KEYS.history, []);
let recent = store.read(KEYS.recent, []);
const saveBoard = () => store.write(KEYS.board, board);
const saveStats = () => store.write(KEYS.stats, stats);
const saveHistory = () => store.write(KEYS.history, history);

/* ---------------------------------------------------------------------
   SOUND (Web Audio — no files needed)
   --------------------------------------------------------------------- */
const Sound = {
  ctx: null,
  ensure() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return null;
      this.ctx = new AC();
    }
    if (this.ctx.state === 'suspended') this.ctx.resume();
    return this.ctx;
  },
  tone(freq, dur = 0.15, type = 'sine', vol = 0.12, delay = 0, slideTo = null) {
    if (!settings.sound) return;
    const ctx = this.ensure();
    if (!ctx) return;
    const t = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
    gain.gain.setValueAtTime(0.0001, t);
    gain.gain.exponentialRampToValueAtTime(vol, t + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(t);
    osc.stop(t + dur + 0.05);
  },
  play(name) {
    const fx = {
      click: () => this.tone(640, 0.07, 'triangle', 0.08),
      vote: () => this.tone(520, 0.1, 'sine', 0.12, 0, 780),
      reveal: () => {
        this.tone(523, 0.12, 'sine', 0.14);
        this.tone(784, 0.22, 'sine', 0.14, 0.09);
      },
      tick: () => this.tone(1000, 0.035, 'square', 0.03),
      alarm: () => {
        this.tone(440, 0.25, 'sawtooth', 0.08);
        this.tone(330, 0.35, 'sawtooth', 0.08, 0.27);
      },
      caught: () => {
        this.tone(220, 0.45, 'sawtooth', 0.14, 0, 70);
        this.tone(880, 0.22, 'square', 0.07, 0.4);
      },
      win: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.14, i * 0.12)),
      lose: () => [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.07, i * 0.2)),
    };
    if (fx[name]) fx[name]();
  },
};

/* ---------------------------------------------------------------------
   UI BASICS: toast, theme, screens, navigation
   --------------------------------------------------------------------- */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}

function setTheme(t) {
  document.body.dataset.theme = t || 'default';
}

function show(name) {
  $$('.screen').forEach((s) => s.classList.toggle('active', s.dataset.screen === name));
  $$('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === name));
  if (name !== 'game') setTheme('default');
  if (name === 'home') renderHome();
  if (name === 'setup') renderSetup();
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function leaveGame() {
  clearTimer();
  G = null;
  setTheme('default');
}

function goto(name) {
  if (G && G.phase !== 'end' && !confirm('Leave this game? The current round will be lost.')) return;
  leaveGame();
  show(name);
}

function openHowTo() {
  $('#modal-howto').classList.add('open');
}
function closeHowTo() {
  $('#modal-howto').classList.remove('open');
}

function toggleSound() {
  settings.sound = !settings.sound;
  saveSettings();
  renderSoundBtn();
  if (settings.sound) Sound.play('click');
  toast(settings.sound ? '🔊 Sound on' : '🔇 Sound off');
}
function renderSoundBtn() {
  const b = $('#btn-sound');
  b.textContent = settings.sound ? '🔊' : '🔇';
  b.classList.toggle('off', !settings.sound);
}

/* ---------------------------------------------------------------------
   LOADING SCREEN
   --------------------------------------------------------------------- */
function runLoader() {
  const bar = $('#loader-bar');
  const pct = $('#loader-pct');
  let p = 0;
  const id = setInterval(() => {
    p = Math.min(100, p + 3 + Math.random() * 9);
    bar.style.width = `${p}%`;
    pct.textContent = `${Math.floor(p)}%`;
    if (p >= 100) {
      clearInterval(id);
      setTimeout(() => $('#loader').classList.add('hide'), 300);
    }
  }, 80);
}

/* ---------------------------------------------------------------------
   HOME: category cards, leaderboard, stats, history
   --------------------------------------------------------------------- */
function renderHome() {
  const total = CAT_IDS.reduce((s, id) => s + allNames(id).length, 0);
  $('#hero-meta').textContent = `${total} names · 3 arenas · ${GAME_MODES.length} game modes · 100% free`;
  $('#category-cards').innerHTML = CAT_IDS.map((id) => {
    const c = CATEGORIES[id];
    return `
      <button class="cat-card theme-${id}" data-play="${id}">
        <span class="cat-glow"></span>
        <span class="cat-icon">${c.icon}</span>
        <h3>${c.name}</h3>
        <p class="cat-tag">${esc(c.tagline)} · ${esc(c.hint)}</p>
        <div class="cat-meta"><span>${allNames(id).length} names</span><span>4 difficulty tiers</span></div>
        <span class="cat-play">Play ${c.name} →</span>
      </button>`;
  }).join('');
  renderLeaderboard();
  renderStats();
  renderHistory();
}

function sortedBoard() {
  return Object.values(board).sort(
    (a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name)
  );
}

function renderLeaderboard() {
  const rows = sortedBoard().slice(0, 10);
  $('#leaderboard').innerHTML = rows.length
    ? `<div class="table-wrap"><table class="leader-table">
        <thead><tr><th>#</th><th>Player</th><th>Points</th><th>W / L</th><th>Imp. wins</th></tr></thead>
        <tbody>${rows
          .map(
            (r, i) => `<tr>
              <td><span class="rank r${i + 1}">${i + 1}</span></td>
              <td>${esc(r.name)}</td>
              <td class="pts">${r.points}</td>
              <td>${r.wins} / ${r.losses}</td>
              <td>${r.impWins}</td>
            </tr>`
          )
          .join('')}</tbody>
      </table></div>`
    : `<p class="empty">No games yet. Play your first round and claim the top spot! 🕵️</p>`;
}

function renderStats() {
  const recs = Object.values(board);
  const totalWins = recs.reduce((s, r) => s + r.wins, 0);
  const totalLosses = recs.reduce((s, r) => s + r.losses, 0);
  const top = sortedBoard()[0];
  const best = top && top.points > 0 ? `${esc(top.name)} · ${top.points} pts` : '—';
  const crewRate = stats.games ? Math.round((stats.crewWins / stats.games) * 100) : 0;
  $('#stats-grid').innerHTML = `
    <div class="stat"><small>Games played</small><b>${stats.games}</b></div>
    <div class="stat"><small>Players tracked</small><b>${recs.length}</b></div>
    <div class="stat"><small>Normal team wins</small><b>${stats.crewWins}</b></div>
    <div class="stat"><small>Imposter wins</small><b>${stats.imposterWins}</b></div>
    <div class="stat"><small>Total victories</small><b>${totalWins}</b></div>
    <div class="stat"><small>Total defeats</small><b>${totalLosses}</b></div>
    <div class="stat wide"><small>Best player</small><b class="tiny">🏆 ${best}</b></div>
    <div class="stat wide"><small>Crew win rate</small><b>${crewRate}%</b></div>`;
}

function renderHistory() {
  $('#history').innerHTML = history.length
    ? history
        .slice(0, 8)
        .map(
          (h) => `<div class="hist-item ${h.winner === 'crew' ? 'crew' : 'imp'}">
            <b>${esc(h.category)} · ${esc(h.mode)}</b> — ${h.winner === 'crew' ? '🛡️ Crew won' : '🕵️ Imposters won'}
            <small>${esc(h.date)} · Secret: ${esc(h.secret)} · Imposters: ${esc(h.imposters.join(', '))}</small>
          </div>`
        )
        .join('')
    : `<p class="empty">Finished games will appear here.</p>`;
}

function resetScores() {
  if (!confirm('Reset all leaderboard scores, statistics and game history?')) return;
  board = {};
  stats = { games: 0, crewWins: 0, imposterWins: 0, rounds: 0 };
  history = [];
  saveBoard();
  saveStats();
  saveHistory();
  renderHome();
  toast('🧹 Scores reset');
}

/* ---------------------------------------------------------------------
   SETUP: players, modes, categories, difficulty, imposters, timer
   --------------------------------------------------------------------- */
function renderSetup() {
  refreshSetup();
}

function refreshSetup() {
  renderPlayers();
  renderOptions();
}

function renderPlayers() {
  const names = settings.names;
  $('#player-list').innerHTML = names
    .map(
      (n, i) => `
      <div class="player-row">
        <span class="pnum">${i + 1}</span>
        <input type="text" data-idx="${i}" value="${esc(n)}" maxlength="${MAX_NAME_LEN}"
               placeholder="Player ${i + 1}" autocomplete="off" spellcheck="false" aria-label="Player ${i + 1} name" />
        <button class="icon-btn danger" data-remove="${i}" title="Remove player"
                ${names.length <= MIN_PLAYERS ? 'disabled' : ''}>✕</button>
      </div>`
    )
    .join('');
  $('#player-count').textContent = `${names.length}/${MAX_PLAYERS}`;
  renderStatus();
}

function renderOptions() {
  const mode = MODE_BY_ID[settings.mode];

  $('#mode-grid').innerHTML = GAME_MODES.map(
    (m) => `
    <button class="mode-card ${m.id === mode.id ? 'active' : ''}" data-mode="${m.id}">
      <span class="mode-icon">${m.icon}</span>
      <b>${m.name}</b>
      <small>${esc(m.desc)}</small>
    </button>`
  ).join('');

  const catBox = $('#cat-section');
  if (mode.categories === 'fixed') {
    const c = CATEGORIES[mode.fixed];
    catBox.innerHTML = `<div class="lock-note">🔒 Locked to ${c.icon} ${c.name} by this mode</div>`;
  } else if (mode.categories === 'random') {
    catBox.innerHTML = `<div class="lock-note">🎲 A random arena is rolled for every game</div>`;
  } else {
    const multi = mode.categories === 'multi';
    const ids = multi ? CAT_IDS : CAT_CHIPS;
    catBox.innerHTML = `
      <div class="chip-row">${ids
        .map((id) => {
          const on = multi ? settings.multi.includes(id) : settings.category === id;
          const label = id === 'random' ? '🎲 Random' : `${CATEGORIES[id].icon} ${CATEGORIES[id].name}`;
          return `<button class="chip big ${on ? 'active' : ''}" data-cat="${id}">${label}</button>`;
        })
        .join('')}</div>
      <p class="hint-text">${
        multi
          ? 'Select one or more arenas. Each game picks one of them at random.'
          : 'Pick one arena, or 🎲 Random to roll one for every game.'
      }</p>`;
  }

  const diffLocked = !!mode.difficulty;
  const diff = mode.difficulty || settings.difficulty;
  $('#diff-section').innerHTML = `
    <div class="chip-row">${DIFFICULTIES.map(
      (d) => `<button class="chip big ${diff === d.id ? 'active' : ''}" data-diff="${d.id}" ${diffLocked ? 'disabled' : ''}>${d.label}</button>`
    ).join('')}</div>
    <p class="hint-text">${diffLocked ? `🔒 Locked to ${DIFF_BY_ID[diff].label} by ${mode.name}.` : esc(DIFF_BY_ID[diff].desc)}</p>`;

  const impLocked = !!mode.imposters;
  const imp = mode.imposters || settings.imposters;
  const n = settings.names.length;
  $('#imp-section').innerHTML = `
    <div class="chip-row">${[1, 2, 3]
      .map(
        (k) => `<button class="chip big ${imp === k ? 'active' : ''}" data-imp="${k}" ${impLocked ? 'disabled' : ''}>${k} ${k === 1 ? 'Imposter' : 'Imposters'}</button>`
      )
      .join('')}</div>
    <p class="hint-text">${impLocked ? `🔒 Set to ${mode.imposters} by ${mode.name}. ` : ''}Crew must outnumber imposters. With ${n} players you can have up to <b>${maxImposters(n)}</b>.</p>`;

  $('#timer-section').innerHTML = `
    <div class="chip-row">${TIMERS.map(
      (t) => `<button class="chip ${settings.timer === t.v ? 'active' : ''}" data-timer="${t.v}">${t.l}</button>`
    ).join('')}</div>
    <p class="hint-text">The discussion countdown. When it hits zero, the vote starts automatically.</p>`;

  const hintLocked = mode.hints === false;
  const hintOn = mode.hints === false ? false : settings.hints;
  $('#hints-section').innerHTML = `
    <label class="switch">
      <input type="checkbox" id="opt-hints" ${hintOn ? 'checked' : ''} ${hintLocked ? 'disabled' : ''} />
      <span class="slider"></span>
      <span>Imposter gets a category hint ${hintLocked ? '<span class="muted">(off in this mode)</span>' : ''}</span>
    </label>
    <p class="hint-text">Hints show the arena. Easy and Medium also reveal the secret's first letter.</p>`;

  renderStatus();
}

function validateSetup() {
  const errors = [];
  const names = settings.names.map((n) => n.trim());
  const mode = MODE_BY_ID[settings.mode];
  const imposters = mode.imposters || settings.imposters;

  if (names.length < MIN_PLAYERS) errors.push(`Add at least ${MIN_PLAYERS} players (you have ${names.length}).`);
  if (names.length > MAX_PLAYERS) errors.push(`The maximum is ${MAX_PLAYERS} players.`);
  if (names.some((n) => !n)) errors.push('Every player needs a name.');
  const lower = names.filter(Boolean).map((n) => n.toLowerCase());
  if (new Set(lower).size !== lower.length) errors.push('Duplicate names. Every player needs a unique name.');
  const maxImp = maxImposters(names.length);
  if (imposters > maxImp) {
    errors.push(`${names.length} players can have at most ${plural(maxImp, 'imposter')}. Crew must outnumber imposters.`);
  }
  if (mode.categories === 'multi' && !settings.multi.length) errors.push('Select at least one category.');
  return { errors, names, imposters, mode };
}

function renderStatus() {
  const el = $('#setup-status');
  if (!el) return;
  const { errors, names, imposters, mode } = validateSetup();
  const diff = mode.difficulty || settings.difficulty;
  const timerLabel = TIMERS.find((x) => x.v === settings.timer)?.l || 'Off';
  if (errors.length) {
    el.className = 'setup-status bad';
    el.textContent = `⚠️ ${errors[0]}`;
  } else {
    el.className = 'setup-status good';
    el.textContent = `✅ ${names.length} players · ${plural(imposters, 'imposter')} · ${mode.name} · ${DIFF_BY_ID[diff].label} · Timer ${timerLabel}`;
  }
}

function pickMode(id) {
  settings.mode = id;
  saveSettings();
  renderOptions();
}

function pickCat(id) {
  const mode = MODE_BY_ID[settings.mode];
  if (mode.categories === 'multi') {
    const set = new Set(settings.multi);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    if (!set.size) return toast('Keep at least one arena selected');
    settings.multi = [...set];
  } else {
    settings.category = id;
  }
  saveSettings();
  renderOptions();
}

function addPlayer() {
  if (settings.names.length >= MAX_PLAYERS) return toast(`Maximum ${MAX_PLAYERS} players`);
  let n = settings.names.length + 1;
  let name = `Player ${n}`;
  while (settings.names.some((x) => x.trim().toLowerCase() === name.toLowerCase())) {
    n++;
    name = `Player ${n}`;
  }
  settings.names.push(name);
  saveSettings();
  refreshSetup();
  const inputs = $$('#player-list input');
  const last = inputs[inputs.length - 1];
  if (last) {
    last.focus();
    last.select();
  }
}

function removePlayer(i) {
  if (settings.names.length <= MIN_PLAYERS) return toast(`Minimum ${MIN_PLAYERS} players`);
  settings.names.splice(i, 1);
  saveSettings();
  refreshSetup();
}

function shuffleNames() {
  settings.names = shuffle(settings.names);
  saveSettings();
  refreshSetup();
  toast('🔀 Player list shuffled');
}

function buildConfig(names) {
  const mode = MODE_BY_ID[settings.mode];
  let pool;
  if (mode.categories === 'fixed') pool = [mode.fixed];
  else if (mode.categories === 'random') pool = [...CAT_IDS];
  else if (mode.categories === 'multi') pool = [...settings.multi];
  else pool = settings.category === 'random' ? [...CAT_IDS] : [settings.category];
  return {
    mode: mode.id,
    modeName: mode.name,
    names,
    pool,
    imposters: mode.imposters || settings.imposters,
    difficulty: mode.difficulty || settings.difficulty,
    hints: mode.hints === false ? false : settings.hints,
    reverse: !!mode.reverse,
    timer: settings.timer,
  };
}

function startFromSetup() {
  const { errors, names } = validateSetup();
  if (errors.length) {
    toast(errors[0]);
    renderStatus();
    return;
  }
  startGame(buildConfig(names));
}

/* ---------------------------------------------------------------------
   GAME STATE & ENGINE
   --------------------------------------------------------------------- */
let G = null;
let timerId = null;

function clearTimer() {
  clearTimeout(timerId);
  clearInterval(timerId);
  timerId = null;
}

function pickSecret(pool, difficulty) {
  const catId = pool[rand(pool.length)];
  let list = CATEGORIES[catId].tiers[difficulty] || [];
  if (!list.length) list = allNames(catId);
  const fresh = list.filter((n) => !recent.includes(n));
  const source = fresh.length ? fresh : list;
  const name = source[rand(source.length)];
  recent = [name, ...recent].slice(0, 12);
  store.write(KEYS.recent, recent);
  return { name, category: catId };
}

function startGame(cfg) {
  clearTimer();
  const roster = cfg.names.map((name, id) => ({
    id,
    name,
    role: 'crew',
    alive: true,
    points: 0,
    correct: 0,
    status: 'alive',
    guessed: false,
  }));
  shuffle(roster.map((p) => p.id))
    .slice(0, cfg.imposters)
    .forEach((id) => {
      roster[id].role = 'imposter';
    });
  const secret = pickSecret(cfg.pool, cfg.difficulty);

  G = {
    cfg,
    roster,
    secret,
    order: shuffle(roster.map((p) => p.id)),
    round: 1,
    phase: 'roll',
    revealIdx: 0,
    revealStep: 'pass',
    seen: false,
    clueOrder: [],
    clueIdx: 0,
    discEnd: 0,
    lastTick: -1,
    voters: [],
    voteIdx: 0,
    voteStep: 'pass',
    ballots: {},
    tied: null,
    isRevote: false,
    leaders: [],
    busy: false,
    lastEjected: null,
    lastGuess: '',
    winner: null,
    reason: '',
    recorded: false,
  };
  setTheme(secret.category);
  show('game');
  renderGame();
}

function renderGame() {
  if (!G) return;
  clearTimer();
  renderHud();
  const renderers = {
    roll: renderRoll,
    reveal: renderReveal,
    clue: renderClue,
    discussion: renderDiscussion,
    vote: renderVote,
    tally: renderTally,
    caught: renderCaught,
    innocent: renderInnocent,
    guess: renderGuess,
    guessResult: renderGuessResult,
    end: renderEnd,
  };
  if (renderers[G.phase]) renderers[G.phase]();
}

function stage(html) {
  $('#game-stage').innerHTML = `<div class="stage-inner">${html}</div>`;
}

function renderHud() {
  const c = CATEGORIES[G.secret.category];
  const alive = G.roster.filter((p) => p.alive).length;
  const imps = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  $('#hud').innerHTML = `
    <div class="hud-item"><span>Arena</span><b>${c.icon} ${c.name}</b></div>
    <div class="hud-item"><span>Round</span><b>${G.round}</b></div>
    <div class="hud-item"><span>Alive</span><b>${alive}/${G.roster.length}</b></div>
    <div class="hud-item"><span>Imposters hidden</span><b>${imps}</b></div>
    <div class="hud-item"><span>Mode</span><b>${esc(G.cfg.modeName)}</b></div>
    <button class="btn btn-ghost small" data-action="quit">✕ Quit</button>`;
}

function rollText(el, pool, finalText, done) {
  const g = G;
  if (!el || !pool.length) {
    if (done) done();
    return;
  }
  g.busy = true;
  let i = 0;
  const steps = 14;
  const step = () => {
    if (G !== g) return;
    i++;
    if (i < steps) {
      el.textContent = pool[rand(pool.length)];
      Sound.play('tick');
      setTimeout(step, 45 + i * 18);
    } else {
      el.textContent = finalText;
      g.busy = false;
      if (done) done();
    }
  };
  step();
}

/* ---- Phase: roll (safe public roll — never shows the real secret) ---- */
function renderRoll() {
  const c = CATEGORIES[G.secret.category];
  const diffLabel = DIFF_BY_ID[G.cfg.difficulty].label;

  // Decoys ONLY — the real secret is excluded so it can never flash or appear publicly
  let decoys = allNames(G.secret.category).filter((n) => n !== G.secret.name);
  if (!decoys.length) decoys = ['???', '🎲', '🔒'];

  stage(`
    <div class="panel center pop roll-box">
      <span class="big-emoji">🎲</span>
      <p class="kicker">Random secret generator</p>
      <h2>Selecting the secret person…</h2>
      <div id="roll-name" class="roll-name">???</div>
      <p class="muted">${c.icon} ${c.name} · ${diffLabel} tier</p>
      <p class="muted small" style="margin-top:10px">The secret stays hidden until each player's private reveal.</p>
    </div>`);

  const g = G;
  rollText($('#roll-name'), decoys, '🔒 SECRET LOCKED', () => {
    if (G !== g) return;
    Sound.play('reveal');
    setTimeout(() => {
      if (G === g && G.phase === 'roll') {
        G.phase = 'reveal';
        renderGame();
      }
    }, 900);
  });
}

/* ---- Phase: private reveal (one player at a time) ---- */
function roleHTML(p) {
  const c = CATEGORIES[G.secret.category];
  const diff = G.cfg.difficulty;
  if (p.role === 'imposter') {
    if (G.cfg.reverse) {
      return `
        <span class="role-tag imposter">🎯 INSIDER IMPOSTER</span>
        <p>Only YOU know the secret person:</p>
        <h2 class="secret-name">${esc(G.secret.name)}</h2>
        <p class="muted">The crew only know the arena. Blend in and bluff!</p>`;
    }
    const letter = ['easy', 'medium'].includes(diff) ? ` · starts with <b>${esc(G.secret.name[0])}</b>` : '';
    const hint = G.cfg.hints
      ? `<div class="hint-box">💡 Category hint: <b>${c.icon} ${c.name}</b> — ${esc(c.hint)}${letter}</div>`
      : `<div class="hint-box muted">No hints in this mode. Trust your instincts.</div>`;
    return `
      <span class="role-tag imposter">🚨 IMPOSTER</span>
      <p>You do NOT know the secret person.</p>
      ${hint}
      <p class="muted">Bluff through the clues and survive the vote!</p>`;
  }
  if (G.cfg.reverse) {
    return `
      <span class="role-tag crew">🛡️ CREW MEMBER</span>
      <p>Your arena is:</p>
      <h2 class="secret-name">${c.icon} ${c.name}</h2>
      <p class="muted">You do NOT know the person. Listen closely and spot the insider!</p>`;
  }
  return `
    <span class="role-tag crew">🛡️ CREW MEMBER</span>
    <p>Your secret person is</p>
    <h2 class="secret-name">${esc(G.secret.name)}</h2>
    <p class="muted">Arena: ${c.icon} ${c.name}. Give a clue WITHOUT saying the name.</p>`;
}

function renderReveal() {
  if (G.revealIdx >= G.order.length) {
    stage(`
      <div class="panel center pop">
        <span class="big-emoji">🎭</span>
        <h2 class="glow-text">Everyone knows their role</h2>
        <p class="muted">Clue round next. Give ONE clue about the secret person. Never say the name!</p>
        <div class="btn-row"><button class="btn btn-primary btn-xl glow" data-action="start-clues">🎤 Start Clue Round</button></div>
      </div>`);
    return;
  }
  const p = G.roster[G.order[G.revealIdx]];
  const progress = `${G.revealIdx + 1} / ${G.roster.length}`;

  if (G.revealStep === 'pass') {
    stage(`
      <div class="panel center pop">
        <p class="kicker">Private reveal · ${progress}</p>
        <span class="big-emoji">📱</span>
        <h2>Pass the phone to</h2>
        <div class="player-name-big">${esc(p.name)}</div>
        <p class="muted">Everyone else, look away! Only ${esc(p.name)} should continue.</p>
        <div class="btn-row"><button class="btn btn-primary glow" data-action="reveal-ready">👀 I'm ${esc(p.name)}, show my role</button></div>
      </div>`);
    return;
  }

  stage(`
    <div class="panel center pop">
      <p class="kicker">${esc(p.name)} · ${progress}</p>
      <p class="muted">Press and HOLD the card to peek. Release to hide it.</p>
      <div class="role-card" id="role-card">
        <div class="face front"><span class="big-emoji">🔒</span><b>HOLD TO REVEAL</b></div>
        <div class="face back ${p.role}">${roleHTML(p)}</div>
      </div>
      <div class="btn-row"><button class="btn btn-primary" id="btn-role-next" data-action="reveal-next" disabled>✅ Got it. Hide & pass on</button></div>
    </div>`);

  const card = $('#role-card');
  const btnNext = $('#btn-role-next');
  const open = () => {
    if (card.classList.contains('open')) return;
    card.classList.add('open');
    if (!G.seen) {
      G.seen = true;
      btnNext.disabled = false;
    }
    Sound.play('reveal');
  };
  const close = () => card.classList.remove('open');
  card.addEventListener('pointerdown', (e) => {
    e.preventDefault();
    open();
  });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => card.addEventListener(ev, close));
  card.addEventListener('contextmenu', (e) => e.preventDefault());
}

/* ---- Phase: clue round ---- */
function renderClue() {
  const order = G.clueOrder;
  if (G.clueIdx >= order.length) {
    G.phase = 'discussion';
    G.discEnd = 0;
    renderGame();
    return;
  }
  const speaker = G.roster[order[G.clueIdx]];
  const done = order
    .slice(0, G.clueIdx)
    .map((id) => `<span class="chip done">${esc(G.roster[id].name)}</span>`)
    .join('');
  const todo = order
    .slice(G.clueIdx + 1)
    .map((id) => `<span class="chip">${esc(G.roster[id].name)}</span>`)
    .join('');
  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Clue round · ${G.clueIdx + 1}/${order.length}</p>
      <h2>🎤 Clue time</h2>
      <div class="speaker-card">
        <span>Speaking now</span>
        <div class="speaker-name">${esc(speaker.name)}</div>
      </div>
      <p class="muted">Give ONE clue about the secret person. Never say the name!</p>
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="spotlight-clue">🎯 Random speaker</button>
        <button class="btn btn-primary glow" data-action="clue-done">✅ Clue given</button>
      </div>
      <div class="chip-row" style="justify-content:center;margin-top:20px">${done}<span class="chip active">${esc(speaker.name)}</span>${todo}</div>
    </div>`);
}

function spotlightClue() {
  if (G.busy) return;
  const remaining = G.clueOrder.length - G.clueIdx;
  if (remaining < 2) return toast('Only one speaker left!');
  const pickIdx = G.clueIdx + rand(remaining);
  const finalName = G.roster[G.clueOrder[pickIdx]].name;
  const pool = G.clueOrder.slice(G.clueIdx).map((id) => G.roster[id].name);
  const g = G;
  rollText($('#speaker-name-live') || $('.speaker-name'), pool, finalName, () => {
    if (G !== g) return;
    if (pickIdx !== g.clueIdx) {
      const arr = g.clueOrder;
      [arr[g.clueIdx], arr[pickIdx]] = [arr[pickIdx], arr[g.clueIdx]];
    }
    renderGame();
  });
}

/* ---- Phase: discussion + countdown ---- */
function renderDiscussion() {
  const cfg = G.cfg;
  const timerOn = cfg.timer > 0;
  if (timerOn && !G.discEnd) G.discEnd = Date.now() + cfg.timer * 1000;
  G.lastTick = -1;
  const alive = G.roster.filter((p) => p.alive);
  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Discussion</p>
      <h2>💬 Argue it out!</h2>
      ${
        timerOn
          ? `<div class="timer-ring" id="ring"><div class="timer-inner"><span id="timer-text">${fmtTime(cfg.timer)}</span><small>remaining</small></div></div>`
          : `<p class="muted" style="margin:14px 0">No timer this round. Discuss until someone calls the vote.</p>`
      }
      <div id="spot" class="spotlight-box">🔎 Who's acting suspicious?</div>
      <div class="chip-row" style="justify-content:center">${alive.map((p) => `<span class="chip">${esc(p.name)}</span>`).join('')}</div>
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="spotlight-disc">🎯 Random spotlight</button>
        <button class="btn btn-primary glow" data-action="start-vote">🗳️ Start Voting</button>
      </div>
    </div>`);
  if (timerOn) startCountdown();
}

function spotlightDisc() {
  if (G.busy) return;
  const alive = G.roster.filter((p) => p.alive);
  const pick = alive[rand(alive.length)];
  const spot = $('#spot');
  rollText(spot, alive.map((p) => p.name), pick.name, () => {
    if (spot && spot.isConnected) {
      spot.innerHTML = `🔦 <b>${esc(pick.name)}</b> is under the spotlight. Defend yourself!`;
    }
  });
}

function startCountdown() {
  const g = G;
  const total = G.cfg.timer;
  const tick = () => {
    if (G !== g || G.phase !== 'discussion') return clearTimer();
    const txt = $('#timer-text');
    const ring = $('#ring');
    if (!txt || !ring) return clearTimer();
    const left = Math.max(0, Math.ceil((G.discEnd - Date.now()) / 1000));
    txt.textContent = fmtTime(left);
    ring.style.setProperty('--p', (left / total) * 100);
    if (left > 0 && left <= 10 && G.lastTick !== left) {
      G.lastTick = left;
      Sound.play('tick');
    }
    if (left === 0) {
      clearTimer();
      ring.classList.add('done');
      Sound.play('alarm');
      toast("⏰ Time's up! Voting starts in 3 seconds");
      timerId = setTimeout(() => {
        if (G === g && G.phase === 'discussion') startVoting(null);
      }, 3000);
    }
  };
  tick();
  if (!timerId) timerId = setInterval(tick, 250);
}

/* ---- Phase: secret voting ---- */
function startVoting(tied) {
  clearTimer();
  G.phase = 'vote';
  G.tied = tied ? [...tied] : null;
  G.isRevote = !!tied;
  G.ballots = {};
  G.voters = shuffle(G.roster.filter((p) => p.alive).map((p) => p.id));
  G.voteIdx = 0;
  G.voteStep = 'pass';
  renderGame();
}

function renderVote() {
  if (G.voteIdx >= G.voters.length) {
    G.phase = 'tally';
    renderGame();
    return;
  }
  const voter = G.roster[G.voters[G.voteIdx]];
  const prog = `${G.voteIdx + 1}/${G.voters.length}`;
  const tag = G.isRevote ? '<span class="tag warn">REVOTE</span>' : '';

  if (G.voteStep === 'pass') {
    stage(`
      <div class="panel center pop">
        <p class="kicker">Secret ballot · ${prog} ${tag}</p>
        <span class="big-emoji">🗳️</span>
        <h2>Pass the phone to</h2>
        <div class="player-name-big">${esc(voter.name)}</div>
        <p class="muted">Everyone else look away. Your vote is private.</p>
        <div class="btn-row"><button class="btn btn-primary glow" data-action="vote-ready">🔒 I'm ${esc(voter.name)}, open my ballot</button></div>
      </div>`);
    return;
  }
  if (G.voteStep === 'locked') {
    stage(`
      <div class="panel center pop">
        <span class="big-emoji">🔒</span>
        <h2>Vote locked in</h2>
        <p class="muted">Pass the phone to the next player when you are ready.</p>
        <div class="btn-row"><button class="btn btn-primary" data-action="next-voter">Next voter →</button></div>
      </div>`);
    return;
  }
  const candidates = G.roster.filter(
    (p) => p.alive && p.id !== voter.id && (!G.tied || G.tied.includes(p.id))
  );
  stage(`
    <div class="panel pop">
      <p class="kicker">${esc(voter.name)} · ${prog} ${tag}</p>
      <h2 class="center">Who is the imposter?</h2>
      <div class="vote-grid">${candidates
        .map(
          (p) => `<button class="vote-btn" data-action="cast" data-id="${p.id}">
            <span class="avatar">${esc(p.name.charAt(0))}</span><span>${esc(p.name)}</span></button>`
        )
        .join('')}</div>
    </div>`);
}

/* ---- Phase: tally + tie handling ---- */
function renderTally() {
  const counts = {};
  G.roster.filter((p) => p.alive).forEach((p) => {
    counts[p.id] = 0;
  });
  Object.values(G.ballots).forEach((t) => {
    counts[t] = (counts[t] || 0) + 1;
  });
  const entries = Object.entries(counts)
    .map(([id, n]) => ({ id: Number(id), n }))
    .sort((a, b) => b.n - a.n);
  const max = entries.length ? entries[0].n : 0;
  G.leaders = entries.filter((e) => e.n === max).map((e) => e.id);
  const total = Object.keys(G.ballots).length || 1;

  const bars = entries
    .map(
      (e) => `<div class="bar-row">
        <span class="bar-name">${esc(G.roster[e.id].name)}</span>
        <div class="bar"><div class="bar-fill" style="width:${(e.n / total) * 100}%"></div></div>
        <b>${e.n}</b></div>`
    )
    .join('');

  let action;
  if (G.leaders.length === 1) {
    action = `<button class="btn btn-primary glow" data-action="reveal-verdict">⚖️ Reveal the verdict</button>`;
  } else if (!G.isRevote) {
    action = `<button class="btn btn-primary glow" data-action="revote">🤝 Tie! Revote between ${G.leaders
      .map((id) => esc(G.roster[id].name))
      .join(' & ')}</button>`;
  } else {
    action = `<button class="btn btn-danger glow" data-action="tiebreak">🎲 Still tied. Let fate decide</button>`;
  }

  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Vote results ${G.isRevote ? '<span class="tag warn">REVOTE</span>' : ''}</p>
      <h2>🗳️ Votes are in</h2>
      <p class="muted">Only the totals are shown. Individual ballots stay secret.</p>
      <div class="bars" style="text-align:left;margin-top:14px">${bars}</div>
      ${G.leaders.length > 1 ? '<p class="glow-text" style="margin-top:10px">It is a tie!</p>' : ''}
      <div class="btn-row">${action}</div>
    </div>`);
}

/* ---- Verdict: resolve a vote ---- */
function resolveVote(targetId) {
  const target = G.roster[targetId];
  Object.entries(G.ballots).forEach(([vid, tid]) => {
    const voter = G.roster[vid];
    if (voter.role === 'crew' && G.roster[tid].role === 'imposter') {
      voter.points += POINTS.correctVote;
      voter.correct++;
    }
  });
  target.alive = false;
  target.status = target.role === 'imposter' ? 'caught' : 'ejected';
  G.lastEjected = targetId;
  if (target.role === 'imposter') {
    G.phase = 'caught';
    Sound.play('caught');
  } else {
    G.phase = 'innocent';
    Sound.play('alarm');
  }
  renderGame();
}

function renderCaught() {
  const t = G.roster[G.lastEjected];
  const left = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  stage(`
    <div class="panel center pop caught">
      <span class="big-emoji">🚨</span>
      <p class="kicker">Verdict</p>
      <h2 class="danger-text">${esc(t.name)} WAS AN IMPOSTER!</h2>
      <p class="muted">${left ? `${plural(left, 'imposter')} still hiding in the crowd.` : 'Every imposter is exposed.'}</p>
      <p class="muted">Final chance: ${esc(t.name)} can guess the secret person and steal the win.</p>
      <div class="btn-row"><button class="btn btn-danger glow" data-action="to-guess">🎯 Take the final guess</button></div>
    </div>`);
}

function renderInnocent() {
  const t = G.roster[G.lastEjected];
  const imps = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  const crew = G.roster.filter((p) => p.alive && p.role === 'crew').length;
  stage(`
    <div class="panel center pop">
      <span class="big-emoji">😬</span>
      <p class="kicker">Verdict</p>
      <h2>${esc(t.name)} was innocent</h2>
      <p class="muted">A crew member is out. ${plural(imps, 'imposter')} still hiding among ${plural(crew, 'crew member')}.</p>
      <div class="btn-row"><button class="btn btn-primary glow" data-action="after-verdict">Continue →</button></div>
    </div>`);
}

/* ---- Final chance: the ejected imposter guesses the secret person ---- */
function renderGuess() {
  const t = G.roster[G.lastEjected];
  const c = CATEGORIES[G.secret.category];
  stage(`
    <div class="panel center pop">
      <p class="kicker">Final chance · private</p>
      <span class="big-emoji">🎯</span>
      <h2>Guess the secret person</h2>
      <p class="muted">Pass the phone to <b>${esc(t.name)}</b> only. Arena: ${c.icon} ${c.name}.</p>
      <p class="muted small">Type the full name or the surname (4+ letters). One guess only.</p>
      <input id="guess-input" class="input big" maxlength="40" autocomplete="off" placeholder="Type the secret person…" />
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="guess-skip">Skip</button>
        <button class="btn btn-primary glow" data-action="guess-lock">🔒 Lock my guess</button>
      </div>
    </div>`);
  setTimeout(() => {
    const input = $('#guess-input');
    if (input) input.focus();
  }, 60);
}

function matchesSecret(guess, secret) {
  const g = norm(guess);
  if (!g) return false;
  if (g === norm(secret)) return true;
  const parts = secret.trim().split(/\s+/);
  const last = parts[parts.length - 1];
  return parts.length > 1 && norm(last).length >= 4 && g === norm(last);
}

function submitGuess(raw) {
  const t = G.roster[G.lastEjected];
  const guess = String(raw || '').trim();
  G.lastGuess = guess || '(no guess)';
  if (guess && matchesSecret(guess, G.secret.name)) {
    t.points += POINTS.finalGuess;
    t.guessed = true;
    endGame('imposters', `${t.name} was exposed, but guessed the secret person correctly!`);
    return;
  }
  G.phase = 'guessResult';
  Sound.play('alarm');
  renderGame();
}

function renderGuessResult() {
  const t = G.roster[G.lastEjected];
  stage(`
    <div class="panel center pop">
      <span class="big-emoji">❌</span>
      <h2>Wrong guess!</h2>
      <p class="muted">${esc(t.name)} guessed "<b>${esc(G.lastGuess)}</b>". That is not the secret person. The hunt goes on!</p>
      <div class="btn-row"><button class="btn btn-primary glow" data-action="after-verdict">Continue →</button></div>
    </div>`);
}

/* ---- After every verdict: check win conditions or start next round ---- */
function afterVerdict() {
  const impAlive = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  const crewAlive = G.roster.filter((p) => p.alive && p.role === 'crew').length;
  if (impAlive === 0) {
    endGame('crew', 'Every imposter has been exposed. Brilliant detective work!');
    return;
  }
  if (impAlive >= crewAlive) {
    endGame('imposters', 'The imposters now equal or outnumber the crew. The arena is theirs!');
    return;
  }
  nextRound();
}

function nextRound() {
  G.round++;
  G.clueOrder = G.order.filter((id) => G.roster[id].alive);
  G.clueIdx = 0;
  G.discEnd = 0;
  G.phase = 'clue';
  renderGame();
}

/* ---- Game end: scoring, persistence, winner screen ---- */
function endGame(winner, reason) {
  clearTimer();
  G.phase = 'end';
  G.winner = winner;
  G.reason = reason;
  G.roster.forEach((p) => {
    if (winner === 'crew' && p.role === 'crew') p.points += POINTS.crewWin;
    if (winner === 'imposters' && p.role === 'imposter' && p.alive) {
      p.points += POINTS.escape;
      p.status = 'escaped';
    }
  });
  recordGame();
  if (winner === 'crew') {
    Sound.play('win');
    confetti(190);
  } else {
    Sound.play('lose');
    confetti(120);
  }
  renderGame();
}

function recordGame() {
  if (G.recorded) return;
  G.recorded = true;
  const impWon = G.winner === 'imposters';
  G.roster.forEach((p) => {
    const key = p.name.trim().toLowerCase();
    const rec = board[key] || { name: p.name, points: 0, games: 0, wins: 0, losses: 0, impWins: 0, asImposter: 0 };
    rec.name = p.name;
    rec.points += p.points;
    rec.games++;
    const isImp = p.role === 'imposter';
    const won = isImp === impWon;
    if (won) rec.wins++;
    else rec.losses++;
    if (isImp) {
      rec.asImposter++;
      if (won) rec.impWins++;
    }
    board[key] = rec;
  });
  stats.games++;
  stats.rounds += G.round;
  if (impWon) stats.imposterWins++;
  else stats.crewWins++;
  history.unshift({
    date: new Date().toLocaleString(),
    mode: G.cfg.modeName,
    category: CATEGORIES[G.secret.category].name,
    secret: G.secret.name,
    winner: G.winner,
    reason: G.reason,
    imposters: G.roster.filter((p) => p.role === 'imposter').map((p) => p.name),
    players: G.roster.length,
  });
  history = history.slice(0, 25);
  saveBoard();
  saveStats();
  saveHistory();
}

function statusLabel(p) {
  if (p.role === 'imposter') {
    if (p.status === 'escaped') return '🕶️ Escaped';
    if (p.guessed) return '🎯 Guessed it';
    return '🚨 Caught';
  }
  return p.alive ? '🛡️ Survived' : '❌ Voted out';
}

function renderEnd() {
  const crewWin = G.winner === 'crew';
  const c = CATEGORIES[G.secret.category];
  const imps = G.roster.filter((p) => p.role === 'imposter');
  const rows = [...G.roster]
    .sort((a, b) => b.points - a.points || a.name.localeCompare(b.name))
    .map(
      (p) => `<tr>
        <td>${esc(p.name)}</td>
        <td><span class="tag ${p.role === 'imposter' ? 'imp' : 'crew'}">${p.role === 'imposter' ? 'IMPOSTER' : 'CREW'}</span></td>
        <td>${statusLabel(p)}</td>
        <td>${p.correct}</td>
        <td class="pts">+${p.points}</td>
      </tr>`
    )
    .join('');
  stage(`
    <div class="end-wrap">
      <div class="winner-banner ${crewWin ? 'crew' : 'imp'}">
        <span class="big-emoji">${crewWin ? '🏆' : '🕵️'}</span>
        <p class="kicker">${crewWin ? 'Normal team wins' : 'Imposter team wins'}</p>
        <h2>${crewWin ? 'Imposters exposed!' : 'The imposters escaped!'}</h2>
        <p class="muted">${esc(G.reason)}</p>
      </div>
      <div class="reveal-grid">
        <div class="panel">
          <p class="kicker">Secret person</p>
          <h3 class="secret-name">${esc(G.secret.name)}</h3>
          <p class="muted">${c.icon} ${c.name} · ${DIFF_BY_ID[G.cfg.difficulty].label}</p>
        </div>
        <div class="panel">
          <p class="kicker">${plural(imps.length, 'imposter')}</p>
          <div class="chip-row" style="justify-content:center">${imps.map((p) => `<span class="chip imp">${esc(p.name)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="panel">
        <h3 class="sub-title">📋 Game scoreboard</h3>
        <div class="table-wrap">
          <table class="score-table">
            <thead><tr><th>Player</th><th>Role</th><th>Result</th><th>Correct votes</th><th>Points</th></tr></thead>
            <tbody>${rows}</tbody>
          </table>
        </div>
      </div>
      <div class="btn-row sticky-actions">
        <button class="btn btn-primary glow" data-action="rematch">🔁 Rematch</button>
        <button class="btn btn-ghost" data-action="to-setup">↺ Restart / New setup</button>
        <button class="btn btn-ghost" data-action="to-home">🏠 Home</button>
      </div>
    </div>`);
}

/* ---------------------------------------------------------------------
   CONFETTI (canvas)
   --------------------------------------------------------------------- */
const cv = $('#confetti');
const cx = cv.getContext('2d');
let confettiParts = [];
let confettiRAF = null;

function sizeCanvas() {
  cv.width = window.innerWidth;
  cv.height = window.innerHeight;
}

function confetti(count = 150) {
  const colors = ['#a855f7', '#3b82f6', '#f97316', '#facc15', '#22d3ee', '#ffffff', '#ef4444'];
  for (let i = 0; i < count; i++) {
    confettiParts.push({
      x: Math.random() * cv.width,
      y: -20 - Math.random() * cv.height * 0.4,
      vx: (Math.random() - 0.5) * 5,
      vy: 2 + Math.random() * 4,
      s: 7 + Math.random() * 9,
      r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3,
      c: colors[rand(colors.length)],
    });
  }
  if (!confettiRAF) confettiRAF = requestAnimationFrame(drawConfetti);
}

function drawConfetti() {
  cx.clearRect(0, 0, cv.width, cv.height);
  confettiParts.forEach((p) => {
    p.vy += 0.07;
    p.vx *= 0.995;
    p.x += p.vx;
    p.y += p.vy;
    p.r += p.vr;
    cx.save();
    cx.translate(p.x, p.y);
    cx.rotate(p.r);
    cx.fillStyle = p.c;
    cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    cx.restore();
  });
  confettiParts = confettiParts.filter((p) => p.y < cv.height + 30);
  if (confettiParts.length) {
    confettiRAF = requestAnimationFrame(drawConfetti);
  } else {
    confettiRAF = null;
    cx.clearRect(0, 0, cv.width, cv.height);
  }
}

/* ---------------------------------------------------------------------
   ACTIONS (all data-action buttons)
   --------------------------------------------------------------------- */
const actions = {
  'toggle-sound': toggleSound,
  'open-howto': openHowTo,
  'close-howto': closeHowTo,
  'reset-scores': resetScores,
  'add-player': addPlayer,
  'shuffle-names': shuffleNames,
  'start-setup': startFromSetup,
  quit: () => {
    if (confirm('Quit this game? Progress will be lost.')) {
      leaveGame();
      show('setup');
    }
  },
  'reveal-ready': () => {
    G.revealStep = 'card';
    G.seen = false;
    renderGame();
  },
  'reveal-next': () => {
    G.revealIdx++;
    G.revealStep = 'pass';
    renderGame();
  },
  'start-clues': () => {
    G.clueOrder = G.order.filter((id) => G.roster[id].alive);
    G.clueIdx = 0;
    G.phase = 'clue';
    renderGame();
  },
  'spotlight-clue': spotlightClue,
  'clue-done': () => {
    if (G.busy) return;
    G.clueIdx++;
    Sound.play('click');
    renderGame();
  },
  'spotlight-disc': spotlightDisc,
  'start-vote': () => startVoting(null),
  'vote-ready': () => {
    G.voteStep = 'ballot';
    renderGame();
  },
  cast: (el) => {
    G.ballots[G.voters[G.voteIdx]] = Number(el.dataset.id);
    G.voteStep = 'locked';
    Sound.play('vote');
    renderGame();
  },
  'next-voter': () => {
    G.voteIdx++;
    G.voteStep = 'pass';
    renderGame();
  },
  'reveal-verdict': () => resolveVote(G.leaders[0]),
  revote: () => startVoting(G.leaders),
  tiebreak: () => {
    const pick = G.leaders[rand(G.leaders.length)];
    toast(`🎲 Fate picks ${G.roster[pick].name}!`);
    resolveVote(pick);
  },
  'to-guess': () => {
    G.phase = 'guess';
    renderGame();
  },
  'guess-lock': () => submitGuess($('#guess-input') ? $('#guess-input').value : ''),
  'guess-skip': () => submitGuess(''),
  'after-verdict': afterVerdict,
  rematch: () => startGame(G.cfg),
  'to-setup': () => {
    leaveGame();
    show('setup');
  },
  'to-home': () => {
    leaveGame();
    show('home');
  },
};

/* ---------------------------------------------------------------------
   GLOBAL EVENTS (event delegation — works after re-renders)
   --------------------------------------------------------------------- */
function onClick(e) {
  const t = e.target;
  if (t.classList && t.classList.contains('modal-backdrop')) return closeHowTo();

  const go = t.closest('[data-go]');
  if (go) return goto(go.dataset.go);

  const play = t.closest('[data-play]');
  if (play) {
    settings.mode = play.dataset.play;
    settings.category = play.dataset.play;
    saveSettings();
    return goto('setup');
  }

  const mode = t.closest('[data-mode]');
  if (mode) return pickMode(mode.dataset.mode);

  const cat = t.closest('[data-cat]');
  if (cat) return pickCat(cat.dataset.cat);

  const diff = t.closest('[data-diff]');
  if (diff) {
    settings.difficulty = diff.dataset.diff;
    saveSettings();
    return renderOptions();
  }

  const imp = t.closest('[data-imp]');
  if (imp) {
    settings.imposters = Number(imp.dataset.imp);
    saveSettings();
    return renderOptions();
  }

  const tm = t.closest('[data-timer]');
  if (tm) {
    settings.timer = Number(tm.dataset.timer);
    saveSettings();
    return renderOptions();
  }

  const rm = t.closest('[data-remove]');
  if (rm) return removePlayer(Number(rm.dataset.remove));

  const act = t.closest('[data-action]');
  if (act && actions[act.dataset.action]) return actions[act.dataset.action](act);
}

function onInput(e) {
  const idx = e.target.dataset ? e.target.dataset.idx : undefined;
  if (idx !== undefined) {
    settings.names[Number(idx)] = e.target.value;
    saveSettings();
    renderOptions();
  }
}

function onChange(e) {
  if (e.target.id === 'opt-hints') {
    settings.hints = e.target.checked;
    saveSettings();
    renderStatus();
  }
}

function onKey(e) {
  if (e.key === 'Escape') closeHowTo();
  if (e.key === 'Enter' && e.target.id === 'guess-input') actions['guess-lock']();
  if (e.key === 'Enter' && e.target.closest && e.target.closest('#player-list')) {
    e.preventDefault();
    addPlayer();
  }
}

/* ---------------------------------------------------------------------
   INIT
   --------------------------------------------------------------------- */
function init() {
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  renderSoundBtn();
  show('home');
  runLoader();
}

init();
