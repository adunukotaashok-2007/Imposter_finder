/* =====================================================================
   IMPOSTER ARENA — GAME ENGINE & UI
   Offline 1-phone + Online multi-phone (PeerJS) + Custom Words
   + QR auto-join + full-screen + multi-round + voting fixes
   ===================================================================== */
import {
  CATEGORIES, DIFFICULTIES, GAME_MODES, GAME_DATABASE,
  CUSTOM_CATEGORY_ID, MAX_CUSTOM_WORDS,
} from './data.js';

const MIN_PLAYERS = 3;
const MAX_PLAYERS = 15;
const MAX_IMPOSTERS = 3;
const MAX_NAME_LEN = 16;
const TIMERS = [
  { v: 0, l: 'Off' }, { v: 60, l: '1 min' }, { v: 120, l: '2 min' },
  { v: 180, l: '3 min' }, { v: 300, l: '5 min' },
];
const POINTS = { correctVote: 100, crewWin: 50, escape: 150, finalGuess: 100 };
const KEYS = {
  settings: 'ia.settings', board: 'ia.board', stats: 'ia.stats',
  history: 'ia.history', recent: 'ia.recent', customWords: 'ia.customWords',
  onlineName: 'ia.onlineName',
};
const CAT_IDS = Object.keys(CATEGORIES);
const CAT_CHIPS = [...CAT_IDS, 'random'];
const MODE_BY_ID = Object.fromEntries(GAME_MODES.map((m) => [m.id, m]));
const DIFF_BY_ID = Object.fromEntries(DIFFICULTIES.map((d) => [d.id, d]));
const DEFAULT_NAMES = ['Player 1', 'Player 2', 'Player 3', 'Player 4', 'Player 5'];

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
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (s) => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]/g, '');
const fmtTime = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
const plural = (n, w) => `${n} ${w}${n === 1 ? '' : 's'}`;
const allNames = (catId) => {
  if (catId === CUSTOM_CATEGORY_ID) return [...customWords];
  const c = CATEGORIES[catId];
  if (!c) return [];
  const t = c.tiers;
  return [...t.easy, ...t.medium, ...t.hard, ...t.expert];
};
const maxImposters = (n) => Math.min(MAX_IMPOSTERS, Math.floor((n - 1) / 2));

/* Storage */
const store = {
  read(key, fallback) {
    try { const raw = localStorage.getItem(key); return raw ? JSON.parse(raw) : fallback; }
    catch (e) { return fallback; }
  },
  write(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch (e) {} },
};

let customWords = store.read(KEYS.customWords, []);
if (!Array.isArray(customWords)) customWords = [];
customWords = customWords.map((w) => String(w || '').trim()).filter(Boolean).slice(0, MAX_CUSTOM_WORDS);
const saveCustomWords = () => store.write(KEYS.customWords, customWords);

function parseCustomWords(text) {
  const parts = String(text || '').split(/[\n,;]+/g);
  const seen = new Set(); const out = [];
  for (const raw of parts) {
    const w = raw.trim().replace(/\s+/g, ' ');
    if (!w) continue;
    const key = w.toLowerCase();
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(w.slice(0, 40));
    if (out.length >= MAX_CUSTOM_WORDS) break;
  }
  return out;
}

const DEFAULTS = {
  names: [...DEFAULT_NAMES], mode: 'classic', category: 'naruto', multi: [...CAT_IDS],
  difficulty: 'medium', imposters: 1, timer: 120, hints: true, sound: true,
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

/* Sound */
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
      reveal: () => { this.tone(523, 0.12, 'sine', 0.14); this.tone(784, 0.22, 'sine', 0.14, 0.09); },
      tick: () => this.tone(1000, 0.035, 'square', 0.03),
      alarm: () => { this.tone(440, 0.25, 'sawtooth', 0.08); this.tone(330, 0.35, 'sawtooth', 0.08, 0.27); },
      caught: () => { this.tone(220, 0.45, 'sawtooth', 0.14, 0, 70); this.tone(880, 0.22, 'square', 0.07, 0.4); },
      win: () => [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.28, 'triangle', 0.14, i * 0.12)),
      lose: () => [392, 330, 262, 196].forEach((f, i) => this.tone(f, 0.3, 'sawtooth', 0.07, i * 0.2)),
    };
    if (fx[name]) fx[name]();
  },
};

/* Fullscreen + browser chrome hiding */
function requestFullscreen() {
  const el = document.documentElement;
  const fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
  if (!fn) return;
  if (document.fullscreenElement || document.webkitFullscreenElement) return;
  try {
    const res = fn.call(el, { navigationUI: 'hide' });
    if (res && res.catch) res.catch(() => {});
  } catch (e) {
    try { fn.call(el); } catch (e2) {}
  }
}
function exitFullscreen() {
  const fn = document.exitFullscreen || document.webkitExitFullscreen || document.msExitFullscreen;
  if (fn) try { fn.call(document); } catch (e) {}
}
function toggleFullscreen() {
  if (!document.fullscreenElement && !document.webkitFullscreenElement) requestFullscreen();
  else exitFullscreen();
}
let fsTried = false;
function tryAutoFullscreen(e) {
  if (fsTried) return;
  if (e && e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA')) return;
  fsTried = true;
  requestFullscreen();
  setTimeout(() => {
    try { if (screen.orientation && screen.orientation.lock) screen.orientation.lock('portrait').catch(() => {}); } catch (err) {}
  }, 80);
}

/* Toast/nav */
let toastTimer = null;
function toast(msg) {
  const el = $('#toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => el.classList.remove('show'), 2400);
}
function setTheme(t) { document.body.dataset.theme = t || 'default'; }
function show(name) {
  $$('.screen').forEach((s) => s.classList.toggle('active', s.dataset.screen === name));
  $$('[data-nav]').forEach((b) => b.classList.toggle('active', b.dataset.nav === name));
  if (name !== 'game' && name !== 'online') setTheme('default');
  if (name === 'home') renderHome();
  if (name === 'setup') renderSetup();
  if (name === 'online') renderOnlineEntry();
  const app = $('.app');
  if (app) app.scrollTop = 0;
}
function leaveGame() { clearTimer(); G = null; setTheme('default'); }
function goto(name) {
  if (G && G.phase !== 'end' && !G.online && !confirm('Leave this game? The current round will be lost.')) return;
  if (G && G.online && name !== 'game') { onlineLeave(); return; }
  if (name === 'online') { leaveGame(); show('online'); return; }
  leaveGame();
  show(name);
}
function openHowTo() { $('#modal-howto').classList.add('open'); }
function closeHowTo() { $('#modal-howto').classList.remove('open'); }
function toggleSound() {
  settings.sound = !settings.sound; saveSettings(); renderSoundBtn();
  if (settings.sound) Sound.play('click');
  toast(settings.sound ? '🔊 Sound on' : '🔇 Sound off');
}
function renderSoundBtn() {
  const b = $('#btn-sound'); if (!b) return;
  b.textContent = settings.sound ? '🔊' : '🔇';
}
function runLoader() {
  const bar = $('#loader-bar'); const pct = $('#loader-pct'); let p = 0;
  const id = setInterval(() => {
    p = Math.min(100, p + 6 + Math.random() * 12);
    if (bar) bar.style.width = `${p}%`;
    if (pct) pct.textContent = `${Math.floor(p)}%`;
    if (p >= 100) { clearInterval(id); setTimeout(() => { const l = $('#loader'); if (l) l.classList.add('hide'); }, 250); }
  }, 60);
}

/* ===================== HOME ===================== */
function renderHome() {
  const total = CAT_IDS.reduce((s, id) => s + allNames(id).length, 0) + customWords.length;
  const meta = $('#hero-meta');
  if (meta) meta.textContent = `${total} names · ${CAT_IDS.length} arenas + custom · ${GAME_MODES.length} modes · 100% free`;
  const cards = $('#category-cards');
  if (cards) {
    cards.innerHTML = CAT_IDS.map((id) => {
      const c = CATEGORIES[id];
      return `
        <button class="cat-card theme-${id}" data-play="${id}">
          <span class="cat-icon">${c.icon}</span>
          <h3>${esc(c.name)}</h3>
          <p class="cat-tag">${esc(c.tagline)} · ${esc(c.hint)}</p>
          <div class="cat-meta"><span>${allNames(id).length} names</span><span>4 tiers</span></div>
        </button>`;
    }).join('');
  }
  renderLeaderboard(); renderStats(); renderHistory();
}
function sortedBoard() {
  return Object.values(board).sort((a, b) => b.points - a.points || b.wins - a.wins || a.name.localeCompare(b.name));
}
function renderLeaderboard() {
  const el = $('#leaderboard'); if (!el) return;
  const rows = sortedBoard().slice(0, 10);
  el.innerHTML = rows.length
    ? `<div class="table-wrap"><table class="leader-table">
        <thead><tr><th>#</th><th>Player</th><th>Points</th><th>W/L</th><th>Imp</th></tr></thead>
        <tbody>${rows.map((r, i) => `<tr>
              <td><span class="rank r${i + 1}">${i + 1}</span></td>
              <td>${esc(r.name)}</td><td class="pts">${r.points}</td>
              <td>${r.wins}/${r.losses}</td><td>${r.impWins}</td>
            </tr>`).join('')}</tbody>
      </table></div>`
    : `<p class="empty">No games yet. Play a round! 🕵️</p>`;
}
function renderStats() {
  const el = $('#stats-grid'); if (!el) return;
  const recs = Object.values(board);
  const totalWins = recs.reduce((s, r) => s + r.wins, 0);
  const totalLosses = recs.reduce((s, r) => s + r.losses, 0);
  const top = sortedBoard()[0];
  const best = top && top.points > 0 ? `${esc(top.name)} · ${top.points} pts` : '—';
  const crewRate = stats.games ? Math.round((stats.crewWins / stats.games) * 100) : 0;
  el.innerHTML = `
    <div class="stat"><small>Games</small><b>${stats.games}</b></div>
    <div class="stat"><small>Players</small><b>${recs.length}</b></div>
    <div class="stat"><small>Crew wins</small><b>${stats.crewWins}</b></div>
    <div class="stat"><small>Imposter wins</small><b>${stats.imposterWins}</b></div>
    <div class="stat"><small>Total wins</small><b>${totalWins}</b></div>
    <div class="stat"><small>Total losses</small><b>${totalLosses}</b></div>
    <div class="stat wide"><small>Best player</small><b class="tiny">🏆 ${best}</b></div>
    <div class="stat wide"><small>Crew win rate</small><b>${crewRate}%</b></div>`;
}
function renderHistory() {
  const el = $('#history'); if (!el) return;
  el.innerHTML = history.length
    ? history.slice(0, 8).map((h) => `<div class="hist-item ${h.winner === 'crew' ? 'crew' : 'imp'}">
            <b>${esc(h.category)} · ${esc(h.mode)}</b> — ${h.winner === 'crew' ? '🛡️ Crew' : '🕵️ Imposters'}
            <small>${esc(h.date)} · ${esc(h.secret)} · ${esc(h.imposters.join(', '))}</small>
          </div>`).join('')
    : `<p class="empty">Finished games appear here.</p>`;
}
function resetScores() {
  if (!confirm('Reset all leaderboard scores, statistics and game history?')) return;
  board = {}; stats = { games: 0, crewWins: 0, imposterWins: 0, rounds: 0 }; history = [];
  saveBoard(); saveStats(); saveHistory(); renderHome();
  toast('🧹 Scores reset');
}

/* ===================== CUSTOM WORDS ===================== */
function renderCustomWordsUI() {
  const i1 = $('#custom-words-input'); const c1 = $('#custom-count');
  if (i1 && document.activeElement !== i1) i1.value = customWords.join('\n');
  if (c1) c1.textContent = `${customWords.length}/${MAX_CUSTOM_WORDS}`;
  const i2 = $('#online-custom-words'); const c2 = $('#online-custom-count');
  if (i2 && document.activeElement !== i2) i2.value = customWords.join('\n');
  if (c2) c2.textContent = `${customWords.length}/${MAX_CUSTOM_WORDS}`;
}
function saveCustomFromInput(inputSel) {
  const el = $(inputSel); if (!el) return;
  customWords = parseCustomWords(el.value);
  saveCustomWords(); renderCustomWordsUI();
  toast(`💾 Saved ${customWords.length} custom word${customWords.length === 1 ? '' : 's'}`);
  if ($('#screen-setup') && $('#screen-setup').classList.contains('active')) renderOptions();
  if (O && O.isHost) renderOnlineSettings();
}
function clearCustomWords() {
  customWords = []; saveCustomWords(); renderCustomWordsUI();
  toast('🧹 Custom words cleared');
  if ($('#screen-setup') && $('#screen-setup').classList.contains('active')) renderOptions();
  if (O && O.isHost) renderOnlineSettings();
}

/* ===================== OFFLINE SETUP ===================== */
function renderSetup() { refreshSetup(); renderCustomWordsUI(); }
function refreshSetup() { renderPlayers(); renderOptions(); }
function renderPlayers() {
  const list = $('#player-list'); if (!list) return;
  const names = settings.names;
  list.innerHTML = names.map((n, i) => `
      <div class="player-row">
        <span class="pnum">${i + 1}</span>
        <input type="text" data-idx="${i}" value="${esc(n)}" maxlength="${MAX_NAME_LEN}"
               placeholder="Player ${i + 1}" autocomplete="off" spellcheck="false" aria-label="Player ${i + 1} name" />
        <button class="icon-btn danger" data-remove="${i}" title="Remove player"
                ${names.length <= MIN_PLAYERS ? 'disabled' : ''}>✕</button>
      </div>`).join('');
  const pc = $('#player-count'); if (pc) pc.textContent = `${names.length}/${MAX_PLAYERS}`;
  renderStatus();
}
function renderOptions() {
  const mode = MODE_BY_ID[settings.mode];
  const mg = $('#mode-grid');
  if (mg) {
    mg.innerHTML = GAME_MODES.map((m) => `
      <button class="mode-card ${m.id === mode.id ? 'active' : ''}" data-mode="${m.id}">
        <span class="mode-icon">${m.icon}</span>
        <b>${m.name}</b>
        <small>${esc(m.desc)}</small>
      </button>`).join('');
  }

  const catBox = $('#cat-section');
  if (catBox) {
    if (mode.categories === 'fixed') {
      if (mode.fixed === CUSTOM_CATEGORY_ID) {
        catBox.innerHTML = `<div class="lock-note">✍️ Using your custom list — <b>${customWords.length}</b> word${customWords.length === 1 ? '' : 's'}${customWords.length ? '' : ' (add some below!)'}</div>`;
      } else {
        const c = CATEGORIES[mode.fixed];
        catBox.innerHTML = `<div class="lock-note">🔒 Locked to ${c.icon} ${c.name} by this mode</div>`;
      }
    } else if (mode.categories === 'random') {
      catBox.innerHTML = `<div class="lock-note">🎲 A random arena is rolled for every game</div>`;
    } else {
      const multi = mode.categories === 'multi';
      const ids = multi ? [...CAT_IDS, CUSTOM_CATEGORY_ID] : [...CAT_CHIPS, CUSTOM_CATEGORY_ID];
      catBox.innerHTML = `
        <div class="chip-row">${ids.map((id) => {
          const on = multi ? settings.multi.includes(id) : settings.category === id;
          const label = id === 'random' ? '🎲 Random'
            : id === CUSTOM_CATEGORY_ID ? `✍️ Custom (${customWords.length})`
            : `${CATEGORIES[id].icon} ${CATEGORIES[id].name}`;
          return `<button class="chip big ${on ? 'active' : ''}" data-cat="${id}">${label}</button>`;
        }).join('')}</div>
        <p class="hint-text">${multi
          ? 'Select one or more arenas. Each game picks one at random.'
          : 'Pick one arena, or 🎲 Random for every game.'}</p>`;
    }
  }

  const diffLocked = !!mode.difficulty;
  const diff = mode.difficulty || settings.difficulty;
  const ds = $('#diff-section');
  if (ds) {
    ds.innerHTML = `
      <div class="chip-row">${DIFFICULTIES.map(
        (d) => `<button class="chip big ${diff === d.id ? 'active' : ''}" data-diff="${d.id}" ${diffLocked ? 'disabled' : ''}>${d.label}</button>`
      ).join('')}</div>
      <p class="hint-text">${diffLocked ? `🔒 Locked to ${DIFF_BY_ID[diff].label} by ${mode.name}.` : esc(DIFF_BY_ID[diff].desc)}</p>`;
  }

  const impLocked = !!mode.imposters;
  const imp = mode.imposters || settings.imposters;
  const n = settings.names.length;
  const isec = $('#imp-section');
  if (isec) {
    isec.innerHTML = `
      <div class="chip-row">${[1, 2, 3].map(
        (k) => `<button class="chip big ${imp === k ? 'active' : ''}" data-imp="${k}" ${impLocked ? 'disabled' : ''}>${k} ${k === 1 ? 'Imposter' : 'Imposters'}</button>`
      ).join('')}</div>
      <p class="hint-text">${impLocked ? `🔒 Set to ${mode.imposters} by ${mode.name}. ` : ''}Crew must outnumber imposters. With ${n} players up to <b>${maxImposters(n)}</b>.</p>`;
  }

  const tsec = $('#timer-section');
  if (tsec) {
    tsec.innerHTML = `
      <div class="chip-row">${TIMERS.map(
        (t) => `<button class="chip ${settings.timer === t.v ? 'active' : ''}" data-timer="${t.v}">${t.l}</button>`
      ).join('')}</div>
      <p class="hint-text">Discussion countdown. At zero, vote starts automatically.</p>`;
  }

  const hintLocked = mode.hints === false;
  const hintOn = mode.hints === false ? false : settings.hints;
  const hsec = $('#hints-section');
  if (hsec) {
    hsec.innerHTML = `
      <label class="switch">
        <input type="checkbox" id="opt-hints" ${hintOn ? 'checked' : ''} ${hintLocked ? 'disabled' : ''} />
        <span class="slider"></span>
        <span>Imposter gets a category hint ${hintLocked ? '<span class="muted">(off)</span>' : ''}</span>
      </label>
      <p class="hint-text">Easy/Medium also reveal first letter.</p>`;
  }
  renderStatus();
  renderCustomWordsUI();
}
function validateSetup() {
  const errors = [];
  const names = settings.names.map((n) => n.trim());
  const mode = MODE_BY_ID[settings.mode];
  const imposters = mode.imposters || settings.imposters;
  if (names.length < MIN_PLAYERS) errors.push(`Add at least ${MIN_PLAYERS} players (you have ${names.length}).`);
  if (names.length > MAX_PLAYERS) errors.push(`Maximum is ${MAX_PLAYERS} players.`);
  if (names.some((n) => !n)) errors.push('Every player needs a name.');
  const lower = names.filter(Boolean).map((n) => n.toLowerCase());
  if (new Set(lower).size !== lower.length) errors.push('Duplicate names — every player needs a unique name.');
  const maxImp = maxImposters(names.length);
  if (imposters > maxImp) errors.push(`${names.length} players can have at most ${plural(maxImp, 'imposter')}.`);
  if (mode.categories === 'multi' && !settings.multi.length) errors.push('Select at least one category.');
  const needsCustom =
    (mode.categories === 'fixed' && mode.fixed === CUSTOM_CATEGORY_ID) ||
    settings.category === CUSTOM_CATEGORY_ID ||
    (mode.categories === 'multi' && settings.multi.includes(CUSTOM_CATEGORY_ID));
  if (needsCustom && customWords.length < 3) errors.push(`Add at least 3 custom words (you have ${customWords.length}).`);
  return { errors, names, imposters, mode };
}
function renderStatus() {
  const el = $('#setup-status'); if (!el) return;
  const { errors, names, imposters, mode } = validateSetup();
  const diff = mode.difficulty || settings.difficulty;
  const timerLabel = TIMERS.find((x) => x.v === settings.timer)?.l || 'Off';
  if (errors.length) { el.className = 'setup-status bad'; el.textContent = `⚠️ ${errors[0]}`; }
  else {
    el.className = 'setup-status good';
    el.textContent = `✅ ${names.length} players · ${plural(imposters, 'imposter')} · ${mode.name} · ${DIFF_BY_ID[diff].label} · ${timerLabel}`;
  }
}
function pickMode(id) { settings.mode = id; saveSettings(); renderOptions(); }
function pickCat(id) {
  const mode = MODE_BY_ID[settings.mode];
  if (mode.categories === 'multi') {
    const set = new Set(settings.multi);
    if (set.has(id)) set.delete(id); else set.add(id);
    if (!set.size) return toast('Keep at least one arena selected');
    settings.multi = [...set];
  } else settings.category = id;
  saveSettings(); renderOptions();
}
function addPlayer() {
  if (settings.names.length >= MAX_PLAYERS) return toast(`Maximum ${MAX_PLAYERS} players`);
  let n = settings.names.length + 1; let name = `Player ${n}`;
  while (settings.names.some((x) => x.trim().toLowerCase() === name.toLowerCase())) { n++; name = `Player ${n}`; }
  settings.names.push(name); saveSettings(); refreshSetup();
  const inputs = $$('#player-list input'); const last = inputs[inputs.length - 1];
  if (last) { last.focus(); last.select(); }
}
function removePlayer(i) {
  if (settings.names.length <= MIN_PLAYERS) return toast(`Minimum ${MIN_PLAYERS} players`);
  settings.names.splice(i, 1); saveSettings(); refreshSetup();
}
function shuffleNames() {
  settings.names = shuffle(settings.names); saveSettings(); refreshSetup();
  toast('🔀 Player list shuffled');
}
function buildConfig(names) {
  const mode = MODE_BY_ID[settings.mode];
  let pool;
  if (mode.categories === 'fixed') pool = [mode.fixed];
  else if (mode.categories === 'random') pool = [...CAT_IDS, CUSTOM_CATEGORY_ID].filter((id) => id !== CUSTOM_CATEGORY_ID || customWords.length >= 3);
  else if (mode.categories === 'multi') pool = [...settings.multi];
  else pool = settings.category === 'random'
    ? [...CAT_IDS, CUSTOM_CATEGORY_ID].filter((id) => id !== CUSTOM_CATEGORY_ID || customWords.length >= 3)
    : [settings.category];
  return {
    mode: mode.id, modeName: mode.name, names, pool,
    imposters: mode.imposters || settings.imposters,
    difficulty: mode.difficulty || settings.difficulty,
    hints: mode.hints === false ? false : settings.hints,
    reverse: !!mode.reverse, timer: settings.timer,
  };
}
function startFromSetup() {
  const { errors, names } = validateSetup();
  if (errors.length) { toast(errors[0]); renderStatus(); return; }
  startGame(buildConfig(names));
}

/* ===================== OFFLINE ENGINE ===================== */
let G = null;
let timerId = null;
function clearTimer() { clearTimeout(timerId); clearInterval(timerId); timerId = null; }
function pickSecret(pool, difficulty) {
  const catId = pool[rand(pool.length)];
  let list;
  if (catId === CUSTOM_CATEGORY_ID) list = [...customWords];
  else { list = CATEGORIES[catId].tiers[difficulty] || []; if (!list.length) list = allNames(catId); }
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
    id, name, role: 'crew', alive: true, points: 0, correct: 0, status: 'alive', guessed: false,
  }));
  shuffle(roster.map((p) => p.id)).slice(0, cfg.imposters).forEach((id) => { roster[id].role = 'imposter'; });
  const secret = pickSecret(cfg.pool, cfg.difficulty);
  G = {
    cfg, roster, secret, order: shuffle(roster.map((p) => p.id)),
    round: 1, phase: 'roll', revealIdx: 0, revealStep: 'pass', seen: false,
    clueOrder: [], clueIdx: 0, discEnd: 0, lastTick: -1,
    voters: [], voteIdx: 0, voteStep: 'pass', ballots: {}, tied: null,
    isRevote: false, leaders: [], busy: false, lastEjected: null, lastGuess: '',
    winner: null, reason: '', recorded: false, online: false,
  };
  setTheme(secret.category === CUSTOM_CATEGORY_ID ? 'default' : secret.category);
  show('game');
  renderGame();
}
function renderGame() {
  if (!G) return;
  clearTimer(); renderHud();
  const renderers = {
    roll: renderRoll, reveal: renderReveal, clue: renderClue, discussion: renderDiscussion,
    vote: renderVote, tally: renderTally, caught: renderCaught, innocent: renderInnocent,
    guess: renderGuess, guessResult: renderGuessResult, end: renderEnd,
  };
  if (renderers[G.phase]) renderers[G.phase]();
}
function stage(html) { const el = $('#game-stage'); if (el) el.innerHTML = `<div class="stage-inner">${html}</div>`; }
function catLabel(catId) {
  if (catId === CUSTOM_CATEGORY_ID) return '✍️ Custom';
  const c = CATEGORIES[catId]; return c ? `${c.icon} ${c.name}` : catId;
}
function renderHud() {
  const el = $('#hud'); if (!el) return;
  const alive = G.roster.filter((p) => p.alive).length;
  const imps = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  el.innerHTML = `
    <div class="hud-item"><span>Arena</span><b>${catLabel(G.secret.category)}</b></div>
    <div class="hud-item"><span>Round</span><b>${G.round}</b></div>
    <div class="hud-item"><span>Alive</span><b>${alive}/${G.roster.length}</b></div>
    <div class="hud-item"><span>Imposters</span><b>${imps}</b></div>
    <button class="btn btn-ghost small" data-action="quit">✕ Quit</button>`;
}
function rollText(el, pool, finalText, done) {
  const g = G; if (!el || !pool.length) { if (done) done(); return; }
  g.busy = true; let i = 0; const steps = 12;
  const step = () => {
    if (G !== g) return; i++;
    if (i < steps) { el.textContent = pool[rand(pool.length)]; setTimeout(step, 45); }
    else { el.textContent = finalText; g.busy = false; if (done) done(); }
  };
  step();
}
function renderRoll() {
  const diffLabel = DIFF_BY_ID[G.cfg.difficulty].label;
  let decoys;
  if (G.secret.category === CUSTOM_CATEGORY_ID) decoys = customWords.filter((n) => n !== G.secret.name);
  else decoys = allNames(G.secret.category).filter((n) => n !== G.secret.name);
  if (!decoys.length) decoys = ['???', '🎲', '🔒'];
  const pool = G.secret.category === CUSTOM_CATEGORY_ID ? [...customWords] : allNames(G.secret.category);
  const source = decoys.length >= 2 ? decoys : pool;
  stage(`
    <div class="panel center pop roll-box">
      <span class="big-emoji">🎲</span>
      <p class="kicker">Random secret generator</p>
      <h2>Selecting the secret person…</h2>
      <div id="roll-name" class="roll-name">???</div>
      <p class="muted">${catLabel(G.secret.category)} · ${diffLabel} tier</p>
      <p class="muted small">Secret stays hidden until each player's private reveal.</p>
    </div>`);
  const g = G;
  rollText($('#roll-name'), source, '🔒 SECRET LOCKED', () => {
    if (G !== g) return; Sound.play('reveal');
    setTimeout(() => { if (G === g && G.phase === 'roll') { G.phase = 'reveal'; renderGame(); } }, 700);
  });
}
function roleHTML(p) {
  const isCustom = G.secret.category === CUSTOM_CATEGORY_ID;
  const c = isCustom ? null : CATEGORIES[G.secret.category];
  const catName = isCustom ? '✍️ Custom' : `${c.icon} ${c.name}`;
  const catHint = isCustom ? 'Custom list' : c.hint;
  const diff = G.cfg.difficulty;
  if (p.role === 'imposter') {
    if (G.cfg.reverse) return `
        <span class="role-tag imposter">🎯 INSIDER IMPOSTER</span>
        <p>Only YOU know the secret person:</p>
        <h2 class="secret-name">${esc(G.secret.name)}</h2>
        <p class="muted">The crew only know the arena. Blend in!</p>`;
    const letter = ['easy', 'medium'].includes(diff) ? ` · starts with <b>${esc(G.secret.name[0])}</b>` : '';
    const hint = G.cfg.hints
      ? `<div class="hint-box">💡 Category: <b>${catName}</b> — ${esc(catHint)}${letter}</div>`
      : `<div class="hint-box muted">No hints in this mode.</div>`;
    return `
      <span class="role-tag imposter">🚨 IMPOSTER</span>
      <p>You do NOT know the secret person.</p>
      ${hint}
      <p class="muted">Bluff and survive!</p>`;
  }
  if (G.cfg.reverse) return `
      <span class="role-tag crew">🛡️ CREW MEMBER</span>
      <p>Your arena is:</p>
      <h2 class="secret-name">${catName}</h2>
      <p class="muted">You do NOT know the person. Spot the insider!</p>`;
  return `
    <span class="role-tag crew">🛡️ CREW MEMBER</span>
    <p>Your secret person is</p>
    <h2 class="secret-name">${esc(G.secret.name)}</h2>
    <p class="muted">Arena: ${catName}. Give a clue WITHOUT saying the name.</p>`;
}
function renderReveal() {
  if (G.revealIdx >= G.order.length) {
    stage(`
      <div class="panel center pop">
        <span class="big-emoji">🎭</span>
        <h2 class="glow-text">Everyone knows their role</h2>
        <p class="muted">Clue round next. Give ONE clue without saying the name!</p>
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
        <p class="muted">Everyone else look away! Only ${esc(p.name)} should continue.</p>
        <div class="btn-row"><button class="btn btn-primary glow" data-action="reveal-ready">👀 I'm ${esc(p.name)}, show my role</button></div>
      </div>`);
    return;
  }
  stage(`
    <div class="panel center pop">
      <p class="kicker">${esc(p.name)} · ${progress}</p>
      <p class="muted">Press and HOLD the card to peek. Release to hide.</p>
      <div class="role-card" id="role-card">
        <div class="face front"><span class="big-emoji">🔒</span><b>HOLD TO REVEAL</b></div>
        <div class="face back ${p.role}">${roleHTML(p)}</div>
      </div>
      <div class="btn-row"><button class="btn btn-primary" id="btn-role-next" data-action="reveal-next" disabled>✅ Hide & pass on</button></div>
    </div>`);
  const card = $('#role-card'); const btnNext = $('#btn-role-next');
  if (!card || !btnNext) return;
  const open = () => {
    if (card.classList.contains('open')) return;
    card.classList.add('open');
    if (!G.seen) { G.seen = true; btnNext.disabled = false; }
    Sound.play('reveal');
  };
  const close = () => card.classList.remove('open');
  card.addEventListener('pointerdown', (e) => { e.preventDefault(); open(); });
  ['pointerup', 'pointerleave', 'pointercancel'].forEach((ev) => card.addEventListener(ev, close));
  card.addEventListener('contextmenu', (e) => e.preventDefault());
}
function renderClue() {
  const order = G.clueOrder;
  if (G.clueIdx >= order.length) { G.phase = 'discussion'; G.discEnd = 0; renderGame(); return; }
  const speaker = G.roster[order[G.clueIdx]];
  const done = order.slice(0, G.clueIdx).map((id) => `<span class="chip done">${esc(G.roster[id].name)}</span>`).join('');
  const todo = order.slice(G.clueIdx + 1).map((id) => `<span class="chip">${esc(G.roster[id].name)}</span>`).join('');
  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Clue round · ${G.clueIdx + 1}/${order.length}</p>
      <h2>🎤 Clue time</h2>
      <div class="speaker-card"><span>Speaking now</span><div class="speaker-name">${esc(speaker.name)}</div></div>
      <p class="muted">Give ONE clue about the secret. Never say the name!</p>
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="spotlight-clue">🎯 Random speaker</button>
        <button class="btn btn-primary glow" data-action="clue-done">✅ Clue given</button>
      </div>
      <div class="chip-row" style="justify-content:center;margin-top:8px">${done}<span class="chip active">${esc(speaker.name)}</span>${todo}</div>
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
  rollText($('.speaker-name'), pool, finalName, () => {
    if (G !== g) return;
    if (pickIdx !== g.clueIdx) { const arr = g.clueOrder; [arr[g.clueIdx], arr[pickIdx]] = [arr[pickIdx], arr[g.clueIdx]]; }
    renderGame();
  });
}
function renderDiscussion() {
  const cfg = G.cfg; const timerOn = cfg.timer > 0;
  if (timerOn && !G.discEnd) G.discEnd = Date.now() + cfg.timer * 1000;
  G.lastTick = -1;
  const alive = G.roster.filter((p) => p.alive);
  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Discussion</p>
      <h2>💬 Argue it out!</h2>
      ${timerOn
        ? `<div class="timer-ring" id="ring"><div class="timer-inner"><span id="timer-text">${fmtTime(cfg.timer)}</span><small>remaining</small></div></div>`
        : `<p class="muted">No timer this round.</p>`}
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
  const pick = alive[rand(alive.length)]; const spot = $('#spot');
  rollText(spot, alive.map((p) => p.name), pick.name, () => {
    if (spot && spot.isConnected) spot.innerHTML = `🔦 <b>${esc(pick.name)}</b> is under the spotlight. Defend yourself!`;
  });
}
function startCountdown() {
  const g = G; const total = G.cfg.timer;
  const tick = () => {
    if (G !== g || G.phase !== 'discussion') return clearTimer();
    const txt = $('#timer-text'), ring = $('#ring');
    if (!txt || !ring) return clearTimer();
    const left = Math.max(0, Math.ceil((G.discEnd - Date.now()) / 1000));
    txt.textContent = fmtTime(left); ring.style.setProperty('--p', (left / total) * 100);
    if (left > 0 && left <= 10 && G.lastTick !== left) { G.lastTick = left; Sound.play('tick'); }
    if (left === 0) {
      clearTimer(); ring.classList.add('done'); Sound.play('alarm');
      toast("⏰ Time's up! Voting starts in 3 seconds");
      timerId = setTimeout(() => { if (G === g && G.phase === 'discussion') startVoting(null); }, 3000);
    }
  };
  tick(); if (!timerId) timerId = setInterval(tick, 250);
}
function startVoting(tied) {
  clearTimer(); G.phase = 'vote'; G.tied = tied ? [...tied] : null; G.isRevote = !!tied;
  G.ballots = {}; G.voters = shuffle(G.roster.filter((p) => p.alive).map((p) => p.id));
  G.voteIdx = 0; G.voteStep = 'pass'; renderGame();
}
function renderVote() {
  if (G.voteIdx >= G.voters.length) { G.phase = 'tally'; renderGame(); return; }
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
        <p class="muted">Everyone else look away. Vote is private.</p>
        <div class="btn-row"><button class="btn btn-primary glow" data-action="vote-ready">🔒 I'm ${esc(voter.name)}, open ballot</button></div>
      </div>`);
    return;
  }
  if (G.voteStep === 'locked') {
    stage(`
      <div class="panel center pop">
        <span class="big-emoji">🔒</span>
        <h2>Vote locked in</h2>
        <p class="muted">Pass the phone to the next player.</p>
        <div class="btn-row"><button class="btn btn-primary" data-action="next-voter">Next voter →</button></div>
      </div>`);
    return;
  }
  const candidates = G.roster.filter((p) => p.alive && p.id !== voter.id && (!G.tied || G.tied.includes(p.id)));
  stage(`
    <div class="panel pop">
      <p class="kicker">${esc(voter.name)} · ${prog} ${tag}</p>
      <h2 class="center">Who is the imposter?</h2>
      <div class="vote-grid">${candidates.map(
        (p) => `<button class="vote-btn" data-action="cast" data-id="${p.id}">
            <span class="avatar">${esc(p.name.charAt(0))}</span><span>${esc(p.name)}</span></button>`
      ).join('')}</div>
    </div>`);
}
function renderTally() {
  const counts = {};
  G.roster.filter((p) => p.alive).forEach((p) => { counts[p.id] = 0; });
  Object.values(G.ballots).forEach((t) => { counts[t] = (counts[t] || 0) + 1; });
  const entries = Object.entries(counts).map(([id, n]) => ({ id: Number(id), n })).sort((a, b) => b.n - a.n);
  const max = entries.length ? entries[0].n : 0;
  G.leaders = entries.filter((e) => e.n === max).map((e) => e.id);
  const total = Object.keys(G.ballots).length || 1;
  const bars = entries.map((e) => `<div class="bar-row">
        <span class="bar-name">${esc(G.roster[e.id].name)}</span>
        <div class="bar"><div class="bar-fill" style="width:${(e.n / total) * 100}%"></div></div>
        <b>${e.n}</b></div>`).join('');
  let action;
  if (G.leaders.length === 1) action = `<button class="btn btn-primary glow" data-action="reveal-verdict">⚖️ Reveal verdict</button>`;
  else if (!G.isRevote) action = `<button class="btn btn-primary glow" data-action="revote">🤝 Tie! Revote between ${G.leaders.map((id) => esc(G.roster[id].name)).join(' & ')}</button>`;
  else action = `<button class="btn btn-danger glow" data-action="tiebreak">🎲 Still tied. Fate decides</button>`;
  stage(`
    <div class="panel center pop">
      <p class="kicker">Round ${G.round} · Vote results ${G.isRevote ? '<span class="tag warn">REVOTE</span>' : ''}</p>
      <h2>🗳️ Votes are in</h2>
      <p class="muted">Only totals are shown. Ballots stay secret.</p>
      <div class="bars" style="text-align:left;margin-top:8px">${bars}</div>
      ${G.leaders.length > 1 ? '<p class="glow-text">It is a tie!</p>' : ''}
      <div class="btn-row">${action}</div>
    </div>`);
}
function resolveVote(targetId) {
  const target = G.roster[targetId];
  Object.entries(G.ballots).forEach(([vid, tid]) => {
    const voter = G.roster[vid];
    if (voter.role === 'crew' && G.roster[tid].role === 'imposter') { voter.points += POINTS.correctVote; voter.correct++; }
  });
  target.alive = false;
  target.status = target.role === 'imposter' ? 'caught' : 'ejected';
  G.lastEjected = targetId;
  if (target.role === 'imposter') { G.phase = 'caught'; Sound.play('caught'); }
  else { G.phase = 'innocent'; Sound.play('alarm'); }
  renderGame();
}
function renderCaught() {
  const t = G.roster[G.lastEjected];
  const left = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  stage(`
    <div class="panel center pop">
      <span class="big-emoji">🚨</span>
      <p class="kicker">Verdict</p>
      <h2 class="danger-text">${esc(t.name)} WAS AN IMPOSTER!</h2>
      <p class="muted">${left ? `${plural(left, 'imposter')} still hiding.` : 'Every imposter is exposed.'}</p>
      <p class="muted">Final chance: ${esc(t.name)} guesses the secret person.</p>
      <div class="btn-row"><button class="btn btn-danger glow" data-action="to-guess">🎯 Take final guess</button></div>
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
      <p class="muted">Crew out. ${plural(imps, 'imposter')} still hiding among ${plural(crew, 'crew member')}.</p>
      <div class="btn-row"><button class="btn btn-primary glow" data-action="after-verdict">Continue →</button></div>
    </div>`);
}
function renderGuess() {
  const t = G.roster[G.lastEjected];
  const arena = catLabel(G.secret.category);
  stage(`
    <div class="panel center pop">
      <p class="kicker">Final chance · private</p>
      <span class="big-emoji">🎯</span>
      <h2>Guess the secret person</h2>
      <p class="muted">Pass phone to <b>${esc(t.name)}</b> only. Arena: ${arena}.</p>
      <input id="guess-input" class="input big" maxlength="40" autocomplete="off" placeholder="Type the secret person…" />
      <div class="btn-row">
        <button class="btn btn-ghost" data-action="guess-skip">Skip</button>
        <button class="btn btn-primary glow" data-action="guess-lock">🔒 Lock guess</button>
      </div>
    </div>`);
  setTimeout(() => { const input = $('#guess-input'); if (input) input.focus(); }, 60);
}
function matchesSecret(guess, secret) {
  const g = norm(guess); if (!g) return false;
  if (g === norm(secret)) return true;
  const parts = secret.trim().split(/\s+/);
  const last = parts[parts.length - 1];
  return parts.length > 1 && norm(last).length >= 4 && g === norm(last);
}
function submitGuess(raw) {
  const t = G.roster[G.lastEjected];
  const guess = String(raw || '').trim(); G.lastGuess = guess || '(no guess)';
  if (guess && matchesSecret(guess, G.secret.name)) {
    t.points += POINTS.finalGuess; t.guessed = true;
    endGame('imposters', `${t.name} was exposed, but guessed the secret correctly!`);
    return;
  }
  G.phase = 'guessResult'; Sound.play('alarm'); renderGame();
}
function renderGuessResult() {
  const t = G.roster[G.lastEjected];
  stage(`
    <div class="panel center pop">
      <span class="big-emoji">❌</span>
      <h2>Wrong guess!</h2>
      <p class="muted">${esc(t.name)} guessed "${esc(G.lastGuess)}". Hunt goes on!</p>
      <div class="btn-row"><button class="btn btn-primary glow" data-action="after-verdict">Continue →</button></div>
    </div>`);
}
function afterVerdict() {
  const impAlive = G.roster.filter((p) => p.alive && p.role === 'imposter').length;
  const crewAlive = G.roster.filter((p) => p.alive && p.role === 'crew').length;
  if (impAlive === 0) { endGame('crew', 'Every imposter exposed!'); return; }
  if (impAlive >= crewAlive) { endGame('imposters', 'Imposters equal or outnumber crew!'); return; }
  nextRound();
}
function nextRound() {
  G.round++;
  G.clueOrder = G.order.filter((id) => G.roster[id].alive);
  G.clueIdx = 0; G.discEnd = 0; G.phase = 'clue';
  renderGame();
}
function endGame(winner, reason) {
  clearTimer(); G.phase = 'end'; G.winner = winner; G.reason = reason;
  G.roster.forEach((p) => {
    if (winner === 'crew' && p.role === 'crew') p.points += POINTS.crewWin;
    if (winner === 'imposters' && p.role === 'imposter' && p.alive) { p.points += POINTS.escape; p.status = 'escaped'; }
  });
  recordGame();
  Sound.play(winner === 'crew' ? 'win' : 'lose');
  if (winner === 'crew') confetti(160); else confetti(100);
  renderGame();
}
function recordGame() {
  if (G.recorded) return; G.recorded = true;
  const impWon = G.winner === 'imposters';
  G.roster.forEach((p) => {
    const key = p.name.trim().toLowerCase();
    const rec = board[key] || { name: p.name, points: 0, games: 0, wins: 0, losses: 0, impWins: 0, asImposter: 0 };
    rec.name = p.name; rec.points += p.points; rec.games++;
    const isImp = p.role === 'imposter';
    const won = isImp === impWon;
    if (won) rec.wins++; else rec.losses++;
    if (isImp) { rec.asImposter++; if (won) rec.impWins++; }
    board[key] = rec;
  });
  stats.games++; stats.rounds += G.round;
  if (impWon) stats.imposterWins++; else stats.crewWins++;
  const catName = G.secret.category === CUSTOM_CATEGORY_ID ? 'Custom' : CATEGORIES[G.secret.category].name;
  history.unshift({
    date: new Date().toLocaleString(), mode: G.cfg.modeName, category: catName,
    secret: G.secret.name, winner: G.winner, reason: G.reason,
    imposters: G.roster.filter((p) => p.role === 'imposter').map((p) => p.name),
    players: G.roster.length,
  });
  history = history.slice(0, 25);
  saveBoard(); saveStats(); saveHistory();
}
function statusLabel(p) {
  if (p.role === 'imposter') {
    if (p.status === 'escaped') return '🕶️ Escaped';
    if (p.guessed) return '🎯 Guessed';
    return '🚨 Caught';
  }
  return p.alive ? '🛡️ Survived' : '❌ Voted out';
}
function renderEnd() {
  const crewWin = G.winner === 'crew';
  const isCustom = G.secret.category === CUSTOM_CATEGORY_ID;
  const catInfo = isCustom ? '✍️ Custom' : `${CATEGORIES[G.secret.category].icon} ${CATEGORIES[G.secret.category].name}`;
  const imps = G.roster.filter((p) => p.role === 'imposter');
  const rows = [...G.roster].sort((a, b) => b.points - a.points || a.name.localeCompare(b.name)).map((p) => `<tr>
        <td>${esc(p.name)}</td>
        <td><span class="tag ${p.role === 'imposter' ? 'imp' : 'crew'}">${p.role === 'imposter' ? 'IMPOSTER' : 'CREW'}</span></td>
        <td>${statusLabel(p)}</td>
        <td>${p.correct}</td>
        <td class="pts">+${p.points}</td>
      </tr>`).join('');
  stage(`
    <div class="end-wrap">
      <div class="winner-banner ${crewWin ? 'crew' : 'imp'}">
        <span class="big-emoji">${crewWin ? '🏆' : '🕵️'}</span>
        <p class="kicker">${crewWin ? 'Normal team wins' : 'Imposter team wins'}</p>
        <h2>${crewWin ? 'Imposters exposed!' : 'Imposters escaped!'}</h2>
        <p class="muted">${esc(G.reason)}</p>
      </div>
      <div class="reveal-grid">
        <div class="panel"><p class="kicker">Secret person</p>
          <h3 class="secret-name">${esc(G.secret.name)}</h3>
          <p class="muted">${catInfo} · ${DIFF_BY_ID[G.cfg.difficulty].label}</p>
        </div>
        <div class="panel"><p class="kicker">${plural(imps.length, 'imposter')}</p>
          <div class="chip-row" style="justify-content:center">${imps.map((p) => `<span class="chip imp">${esc(p.name)}</span>`).join('')}</div>
        </div>
      </div>
      <div class="panel">
        <h3 class="sub-title">📋 Game scoreboard</h3>
        <div class="table-wrap"><table class="score-table">
          <thead><tr><th>Player</th><th>Role</th><th>Result</th><th>Votes</th><th>Points</th></tr></thead>
          <tbody>${rows}</tbody>
        </table></div>
      </div>
      <div class="btn-row sticky-actions">
        <button class="btn btn-primary glow" data-action="rematch">🔁 Rematch</button>
        <button class="btn btn-ghost" data-action="to-setup">↺ New setup</button>
        <button class="btn btn-ghost" data-action="to-home">🏠 Home</button>
      </div>
    </div>`);
}

/* =====================================================================
   ONLINE (PeerJS) ENGINE — QR, auto-join, multi-round, voting fixed
   ===================================================================== */
const PEER_PREFIX = 'imposter-arena-v1-';
const O = {
  cat: 'naruto', mode: '1', diff: 'medium', timer: 120,
  players: [], imposters: [], secret: '', peer: null, conns: [], hostConn: null,
  isHost: false, myIndex: -1, myName: '', roomCode: '', votes: {}, voteCount: 0,
  currentAliveCount: 0, caughtIndex: -1, myRole: null, mySecret: null, hasVoted: false,
  timerRef: null, discEnd: 0, round: 1, eliminated: [],
  tieRevote: false, tied: null, phase: 'lobby', connected: false,
};
const genCode = () => {
  const L = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  let c = ''; for (let i = 0; i < 4; i++) c += L[rand(L.length)];
  return c;
};
function getAliveList() {
  return O.players.map((p, i) => ({ name: p.name, i })).filter((x) => O.players[x.i].alive);
}
function getJoinUrl(code) {
  const base = location.origin + location.pathname;
  return `${base}?room=${encodeURIComponent(code)}`;
}
function getRoomFromUrl() {
  const params = new URLSearchParams(location.search);
  let code = params.get('room') || params.get('join') || params.get('code');
  if (!code && location.hash) {
    const m = location.hash.match(/room=([A-Za-z0-9]{4})/i);
    if (m) code = m[1];
  }
  return code ? code.trim().toUpperCase().slice(0, 4) : '';
}
function renderQR(code) {
  const canvas = $('#room-qr');
  const img = $('#room-qr-img');
  if (!canvas && !img) return;
  const url = getJoinUrl(code);
  const size = Math.min(200, Math.max(110, Math.floor(window.innerWidth * 0.38)));
  if (window.QRCode && typeof window.QRCode.toCanvas === 'function' && canvas) {
    canvas.style.display = 'block';
    if (img) img.style.display = 'none';
    window.QRCode.toCanvas(canvas, url, {
      width: size, margin: 1,
      color: { dark: '#07040f', light: '#ffffff' },
    }, (err) => {
      if (err && img) {
        if (canvas) canvas.style.display = 'none';
        img.style.display = 'block';
        img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
      }
    });
  } else if (img) {
    if (canvas) canvas.style.display = 'none';
    img.style.display = 'block';
    img.src = `https://api.qrserver.com/v1/create-qr-code/?size=${size}x${size}&data=${encodeURIComponent(url)}`;
  }
}
function syncPlayersFromPayload(list) {
  if (!Array.isArray(list) || !list.length) return;
  // Host local objects vs plain names
  if (typeof list[0] === 'string') {
    O.players = list.map((name) => ({ name, alive: true }));
  } else {
    const sorted = [...list].sort((a, b) => (a.i ?? 0) - (b.i ?? 0));
    O.players = sorted.map((p) => ({ name: p.name, alive: p.alive !== false }));
  }
  const idx = O.players.findIndex((p) => p.name === O.myName);
  if (idx >= 0) O.myIndex = idx;
}

function renderOnlineEntry() {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-entry', '');
  set('#online-lobby', 'none');
  set('#online-role', 'none');
  set('#online-discuss', 'none');
  set('#online-vote', 'none');
  set('#online-result', 'none');
  const hs = $('#online-host-settings'); if (hs) hs.style.display = 'none';
  const js = $('#join-status'); if (js) js.textContent = '';
  if (!O.connected) O.phase = 'lobby';
}

function onlineCreate() {
  const name = $('#host-name').value.trim();
  if (!name) return toast('Enter your name');
  if (typeof Peer === 'undefined') return toast('PeerJS failed to load — check internet');
  try { localStorage.setItem(KEYS.onlineName, name); } catch (e) {}

  O.isHost = true; O.myIndex = 0; O.myName = name;
  O.roomCode = genCode();
  O.players = [{ name, conn: null, alive: true, role: 'crew', points: 0, correct: 0 }];
  O.conns = [];
  O.votes = {}; O.voteCount = 0; O.round = 1; O.eliminated = [];
  O.tieRevote = false; O.tied = null; O.phase = 'lobby'; O.connected = true;

  O.peer = new Peer(PEER_PREFIX + O.roomCode);
  O.peer.on('open', () => {
    const e = $('#online-entry'); if (e) e.style.display = 'none';
    const l = $('#online-lobby'); if (l) l.style.display = '';
    const rc = $('#room-code-display'); if (rc) rc.textContent = O.roomCode;
    const oc = $('#online-count'); if (oc) oc.textContent = O.players.length;
    const sb = $('#online-start-btn'); if (sb) sb.style.display = '';
    const st = $('#online-status'); if (st) st.textContent = 'Waiting for players to join…';
    renderOnlineSettings();
    renderOnlineLobby();
    renderCustomWordsUI();
    renderQR(O.roomCode);
    Sound.play('reveal');
  });
  O.peer.on('error', (e) => {
    console.error(e);
    toast('Connection error: ' + (e.type || 'unknown'));
  });
  O.peer.on('connection', (conn) => {
    conn.on('data', (data) => {
      if (data.type === 'join') {
        const cleanName = String(data.name || '').trim().slice(0, MAX_NAME_LEN);
        if (!cleanName) { conn.send({ type: 'error', msg: 'Name required.' }); return; }
        if (O.players.some((p) => norm(p.name) === norm(cleanName))) {
          conn.send({ type: 'error', msg: 'Name already taken. Pick another.' });
          return;
        }
        if (O.players.length >= 15) {
          conn.send({ type: 'error', msg: 'Room is full (15 players).' });
          return;
        }
        O.players.push({ name: cleanName, conn, alive: true, role: 'crew', points: 0, correct: 0 });
        O.conns.push(conn);
        conn.send({ type: 'joined', index: O.players.length - 1, code: O.roomCode, name: cleanName });
        broadcastLobby();
        renderOnlineLobby();
        Sound.play('reveal');
      } else if (data.type === 'vote') {
        const voterIdx = O.players.findIndex((p) => p.conn === conn);
        if (voterIdx < 0 || !O.players[voterIdx].alive) return;
        if (O.votes[voterIdx] !== undefined) return;
        let targetIdx = data.targetName
          ? O.players.findIndex((p) => norm(p.name) === norm(data.targetName))
          : Number(data.target);
        if (targetIdx < 0 || targetIdx >= O.players.length || !O.players[targetIdx].alive) return;
        O.votes[voterIdx] = targetIdx;
        O.voteCount++;
        updateOnlineVoteProgress();
        if (O.voteCount >= O.currentAliveCount) tallyOnlineVotes();
      }
    });
    conn.on('close', () => {
      const idx = O.players.findIndex((p) => p.conn === conn);
      if (idx < 0) return;
      if (O.phase === 'lobby') {
        O.players.splice(idx, 1);
        O.conns = O.conns.filter((c) => c !== conn);
        broadcastLobby();
        renderOnlineLobby();
      } else {
        // keep index stable during game, just mark left/alive false
        O.players[idx].conn = null;
        O.players[idx].alive = false;
        broadcastStateToClients();
      }
    });
  });
}

function broadcastStateToClients() {
  if (!O.isHost) return;
  const allPlayers = O.players.map((p, i) => ({ i, name: p.name, alive: p.alive }));
  broadcastOnline({ type: 'state', allPlayers });
}

function renderOnlineSettings() {
  const box = $('#online-settings');
  const hostBox = $('#online-host-settings');
  if (!hostBox || !box) return;
  if (!O.isHost) { hostBox.style.display = 'none'; return; }
  hostBox.style.display = '';
  const cats = [
    ...Object.entries(CATEGORIES).map(([id, c]) => ({ id, label: `${c.icon} ${c.name}` })),
    { id: CUSTOM_CATEGORY_ID, label: `✍️ Custom (${customWords.length})` },
  ];
  box.innerHTML = `
    <div class="chip-row" style="margin-bottom:6px">
      ${cats.map((c) => `<button class="chip big ${O.cat === c.id ? 'active' : ''}" data-ocat="${c.id}">${c.label}</button>`).join('')}
    </div>
    <div class="chip-row" style="margin-bottom:6px">
      ${[['1', 'Classic (1)'], ['2', 'Double (2)'], ['3', 'Triple (3)'], ['reverse', 'Reverse']].map(([id, label]) => `<button class="chip ${O.mode === id ? 'active' : ''}" data-omode="${id}">${label}</button>`).join('')}
    </div>
    <div class="chip-row" style="margin-bottom:6px">
      ${['easy', 'medium', 'hard', 'expert'].map((d) => `<button class="chip ${O.diff === d ? 'active' : ''}" data-odiff="${d}" ${O.cat === CUSTOM_CATEGORY_ID ? 'disabled' : ''}>${d[0].toUpperCase() + d.slice(1)}</button>`).join('')}
    </div>
    <label class="hint-text">Discussion timer (seconds)</label>
    <input id="online-timer" class="input" type="number" min="30" max="600" value="${O.timer}" style="margin-top:3px" />
  `;
  renderCustomWordsUI();
}

function renderOnlineLobby() {
  if (!O.isHost) return;
  const names = O.players.map((p, i) => ({ i, name: p.name, isHost: i === 0 }));
  broadcastOnline({ type: 'lobby', players: names });
  paintLobby(names);
}
function paintLobby(names) {
  const oc = $('#online-count'); if (oc) oc.textContent = names.length;
  const pl = $('#online-players');
  if (pl) {
    pl.innerHTML = names.map((p, idx) => {
      const isMe = O.myName && norm(p.name) === norm(O.myName);
      return `<span class="chip ${isMe ? 'active' : ''}">${p.isHost || idx === 0 ? '👑 ' : ''}${esc(p.name)}${isMe ? ' (You)' : ''}</span>`;
    }).join('');
  }
  const st = $('#online-status'); if (st) st.textContent = `${names.length}/15 players in room`;
  const sb = $('#online-start-btn'); if (sb) sb.style.display = O.isHost ? '' : 'none';
}

function onlineJoin() {
  const nameInput = $('#join-name');
  const codeInput = $('#join-code');
  const status = $('#join-status');
  const name = nameInput ? nameInput.value.trim().slice(0, MAX_NAME_LEN) : '';
  const code = codeInput ? codeInput.value.trim().toUpperCase().slice(0, 4) : '';
  if (status) status.textContent = '';
  if (!name) { toast('Enter your name'); if (nameInput) nameInput.focus(); return; }
  if (code.length !== 4) { toast('Enter 4-letter room code'); if (codeInput) codeInput.focus(); return; }
  if (typeof Peer === 'undefined') return toast('PeerJS failed to load — check internet');
  try { localStorage.setItem(KEYS.onlineName, name); } catch (e) {}
  O.isHost = false; O.myName = name; O.connected = false;
  if (status) status.textContent = 'Connecting…';
  if (O.peer) { try { O.peer.destroy(); } catch (e) {} O.peer = null; }

  O.peer = new Peer();
  O.peer.on('open', () => {
    O.hostConn = O.peer.connect(PEER_PREFIX + code);
    O.hostConn.on('open', () => {
      O.hostConn.send({ type: 'join', name });
      if (status) status.textContent = 'Joined! Waiting for host…';
    });
    O.hostConn.on('data', (data) => handleOnlineHostMessage(data, name));
    O.hostConn.on('close', () => {
      if (O.connected) { toast('Disconnected from host'); }
      onlineLeave();
    });
  });
  O.peer.on('error', (e) => {
    if (status) {
      if (e.type === 'peer-unavailable') status.textContent = 'Room not found. Check the code.';
      else status.textContent = 'Connection error. Try again.';
    }
    toast('Connection error');
  });
}

function broadcastOnline(msg) { O.conns.forEach((c) => { if (c && c.open) c.send(msg); }); }
function broadcastLobby() {
  const names = O.players.map((p, i) => ({ i, name: p.name, isHost: i === 0 }));
  broadcastOnline({ type: 'lobby', players: names });
}

function handleOnlineHostMessage(data, myName) {
  if (!data || !data.type) return;
  if (data.type === 'error') {
    const js = $('#join-status'); if (js) js.textContent = data.msg;
    toast(data.msg);
    return;
  }
  if (data.type === 'joined') {
    O.myIndex = data.index; O.roomCode = data.code; O.myName = myName || data.name || O.myName;
    O.connected = true;
    const e = $('#online-entry'); if (e) e.style.display = 'none';
    const l = $('#online-lobby'); if (l) l.style.display = '';
    const rc = $('#room-code-display'); if (rc) rc.textContent = O.roomCode;
    const sb = $('#online-start-btn'); if (sb) sb.style.display = 'none';
    const hs = $('#online-host-settings'); if (hs) hs.style.display = 'none';
    try { if (history.replaceState) history.replaceState({}, '', location.pathname); } catch (err) {}
    Sound.play('reveal');
    return;
  }
  if (data.type === 'lobby') {
    syncPlayersFromPayload(data.players);
    paintLobby(data.players);
    return;
  }
  if (data.type === 'state') {
    syncPlayersFromPayload(data.allPlayers);
    return;
  }
  if (data.type === 'role') {
    if (data.allPlayers) syncPlayersFromPayload(data.allPlayers);
    O.myRole = data.role; O.mySecret = data.secret;
    showOnlineRole(data.role, data.secret, data.cat);
    return;
  }
  if (data.type === 'discussion') {
    if (data.allPlayers) syncPlayersFromPayload(data.allPlayers);
    startOnlineDiscussion(data.players, data.timer, data.round);
    return;
  }
  if (data.type === 'voteStart') {
    if (data.playersAll) syncPlayersFromPayload(data.playersAll);
    else if (data.allPlayers) syncPlayersFromPayload(data.allPlayers);
    showOnlineVote(data.alive, data.tied, data.tiedNames);
    return;
  }
  if (data.type === 'result') {
    if (data.allPlayers) syncPlayersFromPayload(data.allPlayers);
    showOnlineResult(data);
    return;
  }
  if (data.type === 'gameEnd') {
    showOnlineGameEnd(data);
    return;
  }
}

function normalizeVoteList(alive, players) {
  if (Array.isArray(alive) && alive.length) {
    return alive.map((item, idx) => {
      if (typeof item === 'string') return { name: item, i: idx, alive: true };
      return { name: item.name, i: typeof item.i === 'number' ? item.i : idx, alive: item.alive !== false };
    });
  }
  if (Array.isArray(players) && players.length) {
    return players.map((item, idx) => {
      if (typeof item === 'string') return { name: item, i: idx, alive: true };
      return { name: item.name, i: typeof item.i === 'number' ? item.i : idx, alive: item.alive !== false };
    });
  }
  return O.players.map((p, i) => ({ name: p.name, i, alive: p.alive !== false }));
}

function showOnlineRole(role, secret, cat) {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-entry', 'none'); set('#online-lobby', 'none');
  set('#online-discuss', 'none'); set('#online-vote', 'none'); set('#online-result', 'none');
  set('#online-role', '');
  const box = $('#online-role-box');
  const note = $('#online-role-note');
  if (role === 'imposter') {
    if (box) { box.innerHTML = '🚨 IMPOSTER'; box.style.color = 'var(--danger)'; }
    let catName = 'CUSTOM';
    if (cat && cat !== CUSTOM_CATEGORY_ID && CATEGORIES[cat]) catName = CATEGORIES[cat].name.toUpperCase();
    if (note) note.textContent = `You do NOT know the secret person. Hint: ${catName}. Bluff and survive!`;
  } else {
    if (box) { box.innerHTML = esc(secret); box.style.color = 'var(--gold)'; }
    if (note) note.textContent = 'Give clues without saying this name!';
  }
  Sound.play('reveal');
}

function onlineStart() {
  if (!O.isHost) return;
  if (O.players.length < 3) return toast('Need at least 3 players');
  const impCount = O.mode === 'reverse' ? 1 : parseInt(O.mode, 10);
  if (O.players.length <= impCount + 1) return toast('Too few players for this many imposters');
  if (O.cat === CUSTOM_CATEGORY_ID && customWords.length < 3) return toast('Add at least 3 custom words first');

  const cat = O.cat; const diff = O.diff;
  let pool;
  if (cat === CUSTOM_CATEGORY_ID) pool = [...customWords];
  else {
    pool = (GAME_DATABASE[cat] && GAME_DATABASE[cat][diff]) ||
           (GAME_DATABASE[cat] && GAME_DATABASE[cat].easy) || [];
    if (!pool.length && CATEGORIES[cat]) {
      const t = CATEGORIES[cat].tiers; pool = t[diff] || t.easy || [];
    }
  }
  O.secret = pool[rand(pool.length)] || '???';

  O.players.forEach((p) => { p.alive = true; p.role = 'crew'; p.points = 0; p.correct = 0; });
  O.round = 1; O.eliminated = []; O.tieRevote = false; O.tied = null; O.phase = 'role';

  const idx = O.players.map((_, i) => i);
  for (let i = idx.length - 1; i > 0; i--) { const j = rand(i + 1); [idx[i], idx[j]] = [idx[j], idx[i]]; }
  O.imposters = [];

  if (O.mode === 'reverse') {
    O.players.forEach((p) => (p.role = 'imposter'));
    O.players[idx[0]].role = 'crew';
    O.imposters = idx.slice(1);
  } else {
    for (let k = 0; k < impCount; k++) {
      O.imposters.push(idx[k]);
      O.players[idx[k]].role = 'imposter';
    }
  }

  const allPlayers = O.players.map((p, i) => ({ i, name: p.name, alive: true }));
  O.players.forEach((p, i) => {
    if (i === 0) return;
    const msg = { type: 'role', role: p.role, cat, allPlayers };
    if (p.role === 'crew') msg.secret = O.secret;
    const conn = p.conn;
    if (conn && conn.open) conn.send(msg);
  });

  O.myRole = O.players[0].role;
  O.mySecret = O.myRole === 'crew' ? O.secret : null;
  showOnlineRole(O.myRole, O.mySecret, cat);
  Sound.play('win');
}

function onlineRoleDone() {
  if (O.isHost) startOnlineRound();
  else {
    const note = $('#online-role-note');
    if (note) note.textContent = 'Role hidden. Waiting for host…';
  }
}

function startOnlineRound() {
  if (!O.isHost) return;
  O.phase = 'discussion';
  const alive = getAliveList();
  const names = alive.map((x) => x.name);
  const playersAll = O.players.map((p, i) => ({ i, name: p.name, alive: p.alive }));
  broadcastOnline({ type: 'discussion', players: names, allPlayers: playersAll, timer: O.timer, round: O.round });
  startOnlineDiscussion(names, O.timer, O.round);
}

function startOnlineDiscussion(names, timer, round) {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-entry', 'none'); set('#online-lobby', 'none'); set('#online-role', 'none');
  set('#online-vote', 'none'); set('#online-result', 'none'); set('#online-discuss', '');
  O.phase = 'discussion';

  const rEl = $('#online-disc-round');
  if (rEl) rEl.textContent = `Round ${round || O.round} · Discussion`;
  const myName = O.myName;
  const listEl = $('#online-disc-list');
  if (listEl) {
    listEl.innerHTML = names.map((n) =>
      `<span class="chip ${norm(n) === norm(myName) ? 'active' : ''}">${esc(n)}${norm(n) === norm(myName) ? ' (You)' : ''}</span>`
    ).join('');
  }
  const hv = $('#online-host-vote-row'); if (hv) hv.style.display = O.isHost ? '' : 'none';
  const dw = $('#online-disc-wait'); if (dw) dw.style.display = O.isHost ? 'none' : '';

  let t = Math.max(0, Number(timer) || 0);
  const txt = $('#online-timer-text');
  if (txt) txt.textContent = fmtTime(t);
  clearInterval(O.timerRef);
  if (t > 0) {
    O.timerRef = setInterval(() => {
      t--;
      if (txt) txt.textContent = fmtTime(Math.max(0, t));
      if (t <= 0) clearInterval(O.timerRef);
    }, 1000);
  }
}

function onlineStartVote() {
  if (!O.isHost) return;
  clearInterval(O.timerRef);
  O.phase = 'vote';
  O.votes = {}; O.voteCount = 0;
  O.tieRevote = false; O.tied = null;
  const alive = getAliveList();
  O.currentAliveCount = alive.length;
  const playersAll = O.players.map((p, i) => ({ i, name: p.name, alive: p.alive }));
  broadcastOnline({ type: 'voteStart', alive, playersAll, tied: null, tiedNames: [] });
  showOnlineVote(alive, null, []);
  Sound.play('alarm');
}

function showOnlineVote(aliveInput, tiedInput, tiedNamesInput) {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-discuss', 'none'); set('#online-vote', '');
  O.hasVoted = false;
  O.phase = 'vote';

  const list = normalizeVoteList(aliveInput, null);
  const tiedArr = Array.isArray(tiedInput) && tiedInput.length ? [...tiedInput] : null;
  let tiedNames = Array.isArray(tiedNamesInput) ? tiedNamesInput.filter(Boolean) : [];
  if (tiedArr && !tiedNames.length) {
    tiedNames = tiedArr.map((idx) => {
      const p = O.players[idx] || O.players.find((x) => x.i === idx);
      return p ? p.name : '';
    }).filter(Boolean);
  }
  O.tieRevote = !!tiedArr;
  O.tied = tiedArr;

  const myName = O.myName || (O.players[O.myIndex] && O.players[O.myIndex].name) || '';
  const amAlive = list.some((x) => norm(x.name) === norm(myName));
  const grid = $('#online-vote-grid');
  if (!grid) return;
  grid.innerHTML = '';

  if (O.isHost) O.currentAliveCount = list.length;
  if (!amAlive) {
    grid.innerHTML = `<p class="muted small">You're out — watching the vote…</p>`;
    const vp = $('#online-vote-progress');
    if (vp) vp.textContent = O.isHost ? 'Waiting for alive players to vote…' : 'Waiting for host…';
    return;
  }

  let candidates = list.filter((item) => norm(item.name) !== norm(myName));
  if (tiedNames.length) {
    candidates = candidates.filter((item) => tiedNames.some((tn) => norm(tn) === norm(item.name)));
  }
  if (!candidates.length) {
    grid.innerHTML = `<p class="muted small">No candidates available…</p>`;
    return;
  }

  candidates.forEach((item) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'vote-btn';
    b.innerHTML = `<span class="avatar">${esc(item.name.charAt(0))}</span><span>${esc(item.name)}</span>`;
    b.onclick = () => {
      if (O.hasVoted) return;
      $$('#online-vote-grid .vote-btn').forEach((v) => { v.classList.remove('picked'); v.disabled = true; });
      b.classList.add('picked');
      O.hasVoted = true;
      Sound.play('vote');
      let targetIdx = O.players.findIndex((p) => norm(p.name) === norm(item.name));
      if (targetIdx < 0) targetIdx = item.i;

      if (O.isHost) {
        O.votes[0] = targetIdx;
        O.voteCount++;
        updateOnlineVoteProgress();
        const vp = $('#online-vote-progress');
        if (vp) vp.textContent = `Vote locked! Votes in: ${O.voteCount}/${O.currentAliveCount}`;
        if (O.voteCount >= O.currentAliveCount) tallyOnlineVotes();
      } else {
        O.hostConn.send({ type: 'vote', target: targetIdx, targetName: item.name });
        const vp = $('#online-vote-progress');
        if (vp) vp.textContent = 'Vote sent! Waiting for others…';
      }
    };
    grid.appendChild(b);
  });

  const vp = $('#online-vote-progress');
  if (vp) vp.textContent = O.isHost ? 'Waiting for votes…' : 'Tap a player to vote';
}

function updateOnlineVoteProgress() {
  const vp = $('#online-vote-progress'); if (!vp) return;
  vp.textContent = `Votes in: ${O.voteCount}/${O.currentAliveCount || O.players.filter((p) => p.alive).length}`;
}

function tallyOnlineVotes() {
  clearInterval(O.timerRef);
  O.phase = 'tally';
  const alivePlayers = O.players.map((p, i) => ({ p, i })).filter((x) => x.p.alive);
  const counts = {};
  alivePlayers.forEach(({ i }) => { counts[i] = 0; });
  Object.values(O.votes).forEach((v) => {
    if (counts[v] !== undefined) counts[v] = (counts[v] || 0) + 1;
  });

  const entries = Object.entries(counts).map(([i, n]) => ({ i: parseInt(i, 10), n })).sort((a, b) => b.n - a.n);
  const max = entries[0] ? entries[0].n : 0;
  const tied = entries.filter((e) => e.n === max).map((e) => e.i);

  if (tied.length > 1 && !O.tieRevote) {
    O.tieRevote = true; O.tied = [...tied];
    O.votes = {}; O.voteCount = 0;
    const alive = getAliveList();
    O.currentAliveCount = alive.length;
    const tiedNames = tied.map((idx) => O.players[idx].name);
    const playersAll = O.players.map((p, i) => ({ i, name: p.name, alive: p.alive }));
    broadcastOnline({ type: 'voteStart', alive, playersAll, tied, tiedNames });
    showOnlineVote(alive, tied, tiedNames);
    toast(`🤝 Tie! Revote between ${tiedNames.join(' & ')}`);
    return;
  }
  if (tied.length > 1 && O.tieRevote) toast('🎲 Still tied. Fate decides.');

  const suspected = tied.length ? tied[rand(tied.length)] : (alivePlayers[0] ? alivePlayers[0].i : -1);
  if (suspected < 0) return;
  const isImp = O.imposters.includes(suspected);
  O.caughtIndex = suspected;
  O.players[suspected].alive = false;
  O.eliminated.push(suspected);

  Object.entries(O.votes).forEach(([vid, tid]) => {
    const vi = parseInt(vid, 10);
    const ti = parseInt(tid, 10);
    if (O.players[vi] && O.players[vi].role === 'crew' && O.players[ti] && O.players[ti].role === 'imposter') {
      O.players[vi].points += POINTS.correctVote;
      O.players[vi].correct++;
    }
  });

  const allPlayers = O.players.map((p, i) => ({ i, name: p.name, alive: p.alive }));
  const result = {
    type: 'result',
    suspectedIndex: suspected,
    suspectedName: O.players[suspected].name,
    isImposter: isImp,
    imposterNames: O.imposters.map((i) => O.players[i].name),
    secret: O.secret,
    tied: tied.length > 1,
    round: O.round,
    allPlayers,
  };
  broadcastOnline(result);
  showOnlineResult(result);
}

function showOnlineResult(data) {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-vote', 'none'); set('#online-result', '');
  const title = $('#online-res-title');
  const body = $('#online-res-body');
  const actions = $('#online-res-actions');
  const wait = $('#online-res-wait');
  const tieNote = data.tied ? '<p class="muted small">(Vote tied — resolved)</p>' : '';

  if (data.isImposter) {
    if (title) title.textContent = '🚨 IMPOSTER CAUGHT!';
    if (body) body.innerHTML = `<p><b>${esc(data.suspectedName)}</b> was an Imposter — out!</p>${tieNote}<p>Next round follows if imposters remain.</p>`;
  } else {
    if (title) title.textContent = '😬 INNOCENT VOTED OUT';
    if (body) body.innerHTML = `<p><b>${esc(data.suspectedName)}</b> was innocent!</p>${tieNote}<p>Secret: <b>${esc(data.secret)}</b></p>`;
  }
  if (actions) {
    actions.style.display = O.isHost ? '' : 'none';
    actions.innerHTML = O.isHost
      ? `<button class="btn btn-primary glow" data-action="online-continue">➡️ Continue</button>`
      : '';
  }
  if (wait) wait.style.display = O.isHost ? 'none' : '';
  Sound.play(data.isImposter ? 'caught' : 'alarm');
}

function onlineContinue() {
  if (!O.isHost) return;
  const impAlive = O.players.filter((p) => p.alive && p.role === 'imposter').length;
  const crewAlive = O.players.filter((p) => p.alive && p.role === 'crew').length;

  if (impAlive === 0) {
    const data = { type: 'gameEnd', winner: 'crew', reason: 'Every imposter has been exposed!', secret: O.secret, imposters: O.imposters.map((i) => O.players[i].name) };
    broadcastOnline(data); showOnlineGameEnd(data); return;
  }
  if (impAlive >= crewAlive) {
    const data = { type: 'gameEnd', winner: 'imposters', reason: 'Imposters now equal or outnumber the crew!', secret: O.secret, imposters: O.imposters.map((i) => O.players[i].name) };
    broadcastOnline(data); showOnlineGameEnd(data); return;
  }
  O.round++;
  O.votes = {}; O.voteCount = 0; O.tieRevote = false; O.tied = null;
  startOnlineRound();
}

function showOnlineGameEnd(data) {
  const set = (id, disp) => { const el = $(id); if (el) el.style.display = disp; };
  set('#online-vote', 'none'); set('#online-result', '');
  const crewWin = data.winner === 'crew';
  const title = $('#online-res-title');
  const body = $('#online-res-body');
  const actions = $('#online-res-actions');
  const wait = $('#online-res-wait');
  if (title) title.textContent = crewWin ? '🛡️ CREW WINS!' : '🕵️ IMPOSTERS WIN!';
  if (body) body.innerHTML = `<p>${esc(data.reason)}</p><p>Secret: <b>${esc(data.secret)}</b></p><p>Imposter(s): <b>${esc(data.imposters.join(', '))}</b></p>`;
  if (actions) {
    actions.style.display = '';
    actions.innerHTML = O.isHost
      ? `<button class="btn btn-primary glow" data-action="online-rematch">🔁 Rematch</button>
         <button class="btn btn-ghost" data-action="online-leave">🏠 Home</button>`
      : `<button class="btn btn-ghost" data-action="online-leave">🏠 Home</button>`;
  }
  if (wait) wait.style.display = O.isHost ? 'none' : '';
  confetti(140);
  Sound.play(crewWin ? 'win' : 'lose');
}

function onlineRematch() {
  if (!O.isHost) return;
  O.votes = {}; O.voteCount = 0;
  O.round = 1; O.eliminated = []; O.tieRevote = false; O.tied = null;
  onlineStart();
}

function onlineCopy() {
  const url = getJoinUrl(O.roomCode);
  if (navigator.clipboard) {
    navigator.clipboard.writeText(url).then(() => toast('📋 Join link copied')).catch(() => toast(url));
  } else toast(url);
}

function onlineLeave() {
  clearInterval(O.timerRef);
  if (O.peer) { try { O.peer.destroy(); } catch (e) {} O.peer = null; }
  O.hostConn = null; O.conns = [];
  O.players = []; O.myIndex = -1; O.myName = ''; O.isHost = false; O.connected = false;
  O.round = 1; O.eliminated = []; O.votes = {}; O.voteCount = 0;
  O.tieRevote = false; O.tied = null; O.phase = 'lobby';
  renderOnlineEntry();
  show('online');
  setTheme('default');
}

/* ===================== CONFETTI ===================== */
const cv = $('#confetti');
const cx = cv ? cv.getContext('2d') : null;
let confettiParts = [];
let confettiRAF = null;
function sizeCanvas() { if (!cv) return; cv.width = window.innerWidth; cv.height = window.innerHeight; }
function confetti(count = 140) {
  if (!cv || !cx) return;
  const colors = ['#a855f7', '#3b82f6', '#f97316', '#facc15', '#22d3ee', '#ffffff', '#ef4444'];
  for (let i = 0; i < count; i++) {
    confettiParts.push({
      x: Math.random() * cv.width, y: -20 - Math.random() * cv.height * 0.4,
      vx: (Math.random() - 0.5) * 5, vy: 2 + Math.random() * 4,
      s: 6 + Math.random() * 8, r: Math.random() * Math.PI,
      vr: (Math.random() - 0.5) * 0.3, c: colors[rand(colors.length)],
    });
  }
  if (!confettiRAF) confettiRAF = requestAnimationFrame(drawConfetti);
}
function drawConfetti() {
  if (!cv || !cx) return;
  cx.clearRect(0, 0, cv.width, cv.height);
  confettiParts.forEach((p) => {
    p.vy += 0.07; p.vx *= 0.995; p.x += p.vx; p.y += p.vy; p.r += p.vr;
    cx.save(); cx.translate(p.x, p.y); cx.rotate(p.r);
    cx.fillStyle = p.c; cx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
    cx.restore();
  });
  confettiParts = confettiParts.filter((p) => p.y < cv.height + 30);
  if (confettiParts.length) confettiRAF = requestAnimationFrame(drawConfetti);
  else { confettiRAF = null; cx.clearRect(0, 0, cv.width, cv.height); }
}

/* ===================== ACTIONS & EVENTS ===================== */
const actions = {
  'toggle-sound': toggleSound,
  'toggle-fullscreen': toggleFullscreen,
  'open-howto': openHowTo,
  'close-howto': closeHowTo,
  'reset-scores': resetScores,
  'add-player': addPlayer,
  'shuffle-names': shuffleNames,
  'start-setup': startFromSetup,
  quit: () => { if (confirm('Quit this game? Progress will be lost.')) { leaveGame(); show('setup'); } },
  'reveal-ready': () => { G.revealStep = 'card'; G.seen = false; renderGame(); },
  'reveal-next': () => { G.revealIdx++; G.revealStep = 'pass'; renderGame(); },
  'start-clues': () => { G.clueOrder = G.order.filter((id) => G.roster[id].alive); G.clueIdx = 0; G.phase = 'clue'; renderGame(); },
  'spotlight-clue': spotlightClue,
  'clue-done': () => { if (G.busy) return; G.clueIdx++; Sound.play('click'); renderGame(); },
  'spotlight-disc': spotlightDisc,
  'start-vote': () => startVoting(null),
  'vote-ready': () => { G.voteStep = 'ballot'; renderGame(); },
  cast: (el) => { G.ballots[G.voters[G.voteIdx]] = Number(el.dataset.id); G.voteStep = 'locked'; Sound.play('vote'); renderGame(); },
  'next-voter': () => { G.voteIdx++; G.voteStep = 'pass'; renderGame(); },
  'reveal-verdict': () => resolveVote(G.leaders[0]),
  revote: () => startVoting(G.leaders),
  tiebreak: () => { const pick = G.leaders[rand(G.leaders.length)]; toast(`🎲 Fate picks ${G.roster[pick].name}!`); resolveVote(pick); },
  'to-guess': () => { G.phase = 'guess'; renderGame(); },
  'guess-lock': () => submitGuess($('#guess-input') ? $('#guess-input').value : ''),
  'guess-skip': () => submitGuess(''),
  'after-verdict': afterVerdict,
  rematch: () => startGame(G.cfg),
  'to-setup': () => { leaveGame(); show('setup'); },
  'to-home': () => { leaveGame(); show('home'); },

  'custom-save': () => saveCustomFromInput('#custom-words-input'),
  'custom-clear': clearCustomWords,
  'online-custom-save': () => saveCustomFromInput('#online-custom-words'),
  'online-custom-clear': clearCustomWords,

  'online-create': onlineCreate,
  'online-join': onlineJoin,
  'online-copy': onlineCopy,
  'online-leave': onlineLeave,
  'online-start': onlineStart,
  'online-role-done': onlineRoleDone,
  'online-start-vote': onlineStartVote,
  'online-continue': onlineContinue,
  'online-rematch': onlineRematch,
};

function onClick(e) {
  const t = e.target;
  if (!t) return;
  if (t.classList && t.classList.contains('modal-backdrop')) return closeHowTo();
  const go = t.closest('[data-go]');
  if (go) return goto(go.dataset.go);
  const play = t.closest('[data-play]');
  if (play) {
    settings.mode = 'classic';
    settings.category = play.dataset.play;
    saveSettings();
    return goto('setup');
  }
  const mode = t.closest('[data-mode]');
  if (mode) return pickMode(mode.dataset.mode);
  const cat = t.closest('[data-cat]');
  if (cat) return pickCat(cat.dataset.cat);
  const diff = t.closest('[data-diff]');
  if (diff) { settings.difficulty = diff.dataset.diff; saveSettings(); return renderOptions(); }
  const imp = t.closest('[data-imp]');
  if (imp) { settings.imposters = Number(imp.dataset.imp); saveSettings(); return renderOptions(); }
  const tm = t.closest('[data-timer]');
  if (tm) { settings.timer = Number(tm.dataset.timer); saveSettings(); return renderOptions(); }
  const rm = t.closest('[data-remove]');
  if (rm) return removePlayer(Number(rm.dataset.remove));

  const ocat = t.closest('[data-ocat]');
  if (ocat) { O.cat = ocat.dataset.ocat; return renderOnlineSettings(); }
  const omode = t.closest('[data-omode]');
  if (omode) { O.mode = omode.dataset.omode; return renderOnlineSettings(); }
  const odiff = t.closest('[data-odiff]');
  if (odiff) { O.diff = odiff.dataset.odiff; return renderOnlineSettings(); }

  const act = t.closest('[data-action]');
  if (act && actions[act.dataset.action]) return actions[act.dataset.action](act);
}

function onInput(e) {
  if (!e.target) return;
  const idx = e.target.dataset ? e.target.dataset.idx : undefined;
  if (idx !== undefined) { settings.names[Number(idx)] = e.target.value; saveSettings(); renderOptions(); }
  if (e.target.id === 'online-timer') O.timer = Math.max(30, Math.min(600, parseInt(e.target.value, 10) || 120));
  if (e.target.id === 'join-code') e.target.value = e.target.value.toUpperCase().replace(/[^A-Z]/g, '').slice(0, 4);
  if (e.target.id === 'custom-words-input' || e.target.id === 'online-custom-words') {
    const parsed = parseCustomWords(e.target.value);
    const badge = e.target.id === 'custom-words-input' ? $('#custom-count') : $('#online-custom-count');
    if (badge) badge.textContent = `${parsed.length}/${MAX_CUSTOM_WORDS}`;
  }
}

function onChange(e) {
  if (e.target && e.target.id === 'opt-hints') {
    settings.hints = e.target.checked; saveSettings(); renderStatus();
  }
}

function onKey(e) {
  if (e.key === 'Escape') closeHowTo();
  if (e.key === 'Enter') {
    if (e.target && e.target.id === 'guess-input') actions['guess-lock']();
    if (e.target && e.target.id === 'join-name') onlineJoin();
    if (e.target && e.target.id === 'join-code') onlineJoin();
    if (e.target && e.target.id === 'host-name') onlineCreate();
    if (e.target && e.target.closest && e.target.closest('#player-list')) { e.preventDefault(); addPlayer(); }
  }
}

function init() {
  sizeCanvas();
  window.addEventListener('resize', sizeCanvas);
  document.addEventListener('click', onClick);
  document.addEventListener('input', onInput);
  document.addEventListener('change', onChange);
  document.addEventListener('keydown', onKey);
  document.addEventListener('pointerdown', tryAutoFullscreen, { capture: true });
  renderSoundBtn();
  renderCustomWordsUI();

  let savedName = '';
  try { savedName = localStorage.getItem(KEYS.onlineName) || ''; } catch (e) {}
  if (savedName) {
    const hn = $('#host-name'); if (hn && !hn.value) hn.value = savedName;
    const jn = $('#join-name'); if (jn && !jn.value) jn.value = savedName;
  }

  const urlRoom = getRoomFromUrl();
  if (urlRoom) {
    show('online');
    const jc = $('#join-code'); if (jc) jc.value = urlRoom;
    if (savedName) {
      const jn = $('#join-name'); if (jn) jn.value = savedName;
      setTimeout(() => { onlineJoin(); }, 350);
    } else {
      const jn = $('#join-name');
      toast(`Room ${urlRoom} — enter your name to join`);
      if (jn) setTimeout(() => jn.focus(), 250);
    }
  } else {
    show('home');
  }
  runLoader();
}
init();
