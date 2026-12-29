// Interface de l'application. SOURCE : écrit pour ce projet.
import { Populele } from './ble.js';
import { shapeFor, transposeName, parseChord, LIBRARY_ROOTS, LIBRARY_SUFFIXES, frenchRoot, prettyName } from './chords.js';
import { parseSong } from './parser.js';
import { CATALOG, CATEGORIES } from './catalog.js';
import { packSongs, unpackSongs, mergeSongs } from './share.js';
import { RHYTHMS } from './lessons.js';
import { audioContext, click, strum, startMic, stopMic, micOn, Listener } from './audio.js';
import { store, hasServer, account, login, logout } from './store.js';
import { initLearn, arrows, chordTarget, frenchChord } from './learn.js';

const $ = (s) => document.querySelector(s);
const uke = new Populele();

// ---------- Stockage ----------
// Le catalogue vient de l'app ; on n'enregistre que les chansons ajoutées ou modifiées ici.
const KEEP = ['title', 'artist', 'text', 'bpm', 'beats', 'rhythm', 'transpose'];
const base = new Map(CATALOG.map((s) => [s.id, s]));
const OLD_DEMOS = {"demo-clair-lune":267,"demo-frere-jacques":224,"demo-claire-fontaine":385,"demo-avignon":191,"demo-souris":221,"demo-saints":161,"demo-amazing":148}; // longueur des textes de la première version, à remplacer
let hidden = store.get('hidden', []);
function loadSongs() {
  const saved = new Map(store.get('songs', []).filter((s) => OLD_DEMOS[s.id] !== s.text.length).map((s) => [s.id, s]));
  const list = CATALOG.filter((s) => !hidden.includes(s.id) || saved.has(s.id)).map((s) => ({ ...s, ...saved.get(s.id), cat: s.cat }));
  for (const s of saved.values()) if (!base.has(s.id)) list.push({ ...s });
  return list;
}
let songs = loadSongs();
const isMine = (s) => { const b = base.get(s.id); return !b || KEEP.some((k) => (s[k] || '') !== (b[k] || '')); };
const saveSongs = () => store.set('songs', songs.filter(isMine));
const newId = () => 's' + Date.now() + Math.random().toString(36).slice(2, 6);
Object.assign(uke.settings, store.get('settings', {}));
account.onMerge = () => { hidden = store.get('hidden', []); songs = loadSongs(); };
const saveSettings = () => store.set('settings', uke.settings);

// ---------- Messages ----------
let bannerTimer;
function banner(msg, type = '') {
  const b = $('#banner');
  b.textContent = msg;
  b.className = 'banner ' + type;
  b.hidden = !msg;
  clearTimeout(bannerTimer);
  if (msg) bannerTimer = setTimeout(() => (b.hidden = true), 7000);
}

// Fenêtre de question, à la place de confirm() et prompt() que certains navigateurs bloquent.
// Renvoie le texte saisi (ou true sans champ), null si on annule.
function ask(msg, { value = null, ok = 'OK' } = {}) {
  const d = $('#ask');
  $('#ask-msg').textContent = msg;
  $('#ask-text').hidden = value === null;
  $('#ask-text').value = value || '';
  $('#ask-ok').textContent = ok;
  d.returnValue = '';
  d.showModal();
  return new Promise((r) => d.addEventListener('close', () => r(d.returnValue === 'ok' ? (value === null ? true : $('#ask-text').value) : null), { once: true }));
}

// ---------- Navigation ----------
const hooks = {}; // écrans de learn.js : { enter, leave }
const LEARN = ['lesson', 'melody', 'rhythm', 'minute', 'notes', 'lights'];
const TITLES = { home: 'Populele', songs: 'Mes chansons', learn: 'Apprendre', tuner: 'Accordeur', chords: 'Accords', settings: 'Réglages', edit: 'Chanson', melody: 'Mélodies', rhythm: 'Rythmes', minute: 'Une minute chrono', notes: 'Trouve la note', lights: 'Lumières', calibrate: 'Vérifier les lumières', guide: 'Bienvenue', login: 'Bienvenue' };
let currentView = 'songs';
const tabOf = (v) => (LEARN.includes(v) ? 'learn' : v === 'play' || v === 'edit' || v === 'guide' ? 'songs' : v === 'calibrate' ? 'settings' : v);
function show(view, title) {
  for (const v of document.querySelectorAll('.view')) v.hidden = v.id !== 'view-' + view;
  for (const t of document.querySelectorAll('.tab')) t.classList.toggle('active', t.dataset.view === tabOf(view));
  document.body.classList.toggle('locked', view === 'login');
  $('#back').hidden = view !== 'settings' && tabOf(view) === view;
  document.body.classList.toggle('playing', view === 'play');
  if (currentView === 'play') { stopAuto(); stopListen(); }
  if (currentView === 'settings') stopWalk();
  hooks[currentView]?.leave?.();
  currentView = view;
  $('#top-title').textContent = title || TITLES[view] || 'Populele';
  window.scrollTo(0, 0);
  if (view === 'songs') { renderSongList(); uke.clear(); }
  if (view === 'home') { renderHome(); uke.clear(); }
  if (view === 'chords') showLibChord();
  if (view === 'settings') renderSettings();
  hooks[view]?.enter?.();
}
$('#back').addEventListener('click', () => show(currentView === 'settings' ? 'home' : tabOf(currentView)));
$('#gear').addEventListener('click', () => show('settings'));
for (const t of document.querySelectorAll('.tab')) t.addEventListener('click', () => show(t.dataset.view));

// ---------- Connexion ----------
function updateConn(status, message) {
  const btn = $('#conn-btn');
  btn.className = 'conn conn-' + status;
  $('#conn-label').textContent = status === 'connected' ? 'Connecté' : status === 'connecting' ? (message || 'Connexion…') : 'Connecter';
}
uke.addEventListener('status', (e) => {
  updateConn(e.detail.status, e.detail.message);
  if (e.detail.status === 'disconnected' && e.detail.message) banner(e.detail.message, 'error');
});
uke.addEventListener('log', () => { if (currentView === 'settings') $('#log').textContent = uke.log.join('\n'); });

async function doConnect(showAll) {
  if (!Populele.isSupported()) {
    if (isIOS) { show('guide'); return; }
    banner('Le Bluetooth n’est pas disponible ici. Sur iPhone, ouvre cette page dans l’app gratuite « Bluefy ».', 'error');
    return;
  }
  try {
    await uke.connect({ showAll });
    banner('Populele connecté ✔');
    if (!store.get('checked', false)) show('calibrate'); else refreshLeds();
  } catch (e) {
    if (e.name === 'NotFoundError') banner('Aucun ukulélé choisi. Vérifie qu’il est allumé, ou essaie « Voir tous les appareils » dans Réglages.');
    else banner(e.message, 'error');
  }
}
$('#conn-btn').addEventListener('click', () => (uke.status === 'connected' ? show('settings') : doConnect(false)));

function refreshLeds() {
  if (currentView === 'play') lightCurrent();
  else if (currentView === 'chords') showLibChord();
  else hooks[currentView]?.enter?.();
}

// ---------- Tuto iPhone ----------
// Un iPad récent se présente comme un Mac, mais avec un écran tactile.
const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const appUrl = location.origin + location.pathname;
const gift = location.hash.startsWith('#c=') ? location.hash : ''; // chansons reçues, à emporter dans Bluefy
$('#guide-open').href = 'bluefy://open?url=' + encodeURIComponent(appUrl + gift);
$('#guide-gift').hidden = !gift;
$('#guide-url').textContent = appUrl;
$('#guide-copy').addEventListener('click', async () => { if (await copyText(appUrl + gift)) $('#guide-copy').textContent = 'Adresse copiée ✓'; });
$('#guide-connect-btn').addEventListener('click', () => doConnect(false));
$('#guide-all').addEventListener('click', () => doConnect(true));
$('#guide-skip').addEventListener('click', () => show('home'));
addEventListener('hashchange', () => { if (location.hash === '#tuto') show('guide'); else if (!account.needLogin) receiveSongs(); });
$('#s-guide').addEventListener('click', () => show('guide'));
hooks.guide = { enter() {
  // Adresse en #tuto : tout le tuto, sur n'importe quel appareil.
  const all = location.hash === '#tuto';
  $('#guide-install').hidden = !all && Populele.isSupported();
  $('#guide-connect').hidden = !all && !Populele.isSupported();
  for (const h of document.querySelectorAll('.part')) h.hidden = !all;
  $('#top-title').textContent = all ? 'Tuto iPhone' : Populele.isSupported() ? 'Connecter le ukulélé' : 'Sur iPhone';
} };

// ---------- Schéma d'accord ----------
function diagramSVG(frets, scale = 1) {
  const w = 96 * scale, h = 134 * scale;
  const left = 18 * scale, top = 22 * scale, gapX = 20 * scale, gapY = 18 * scale, n = 5;
  const fretted = frets.filter((f) => f > 0);
  const max = fretted.length ? Math.max(...fretted) : 0;
  const base = max <= n ? 1 : Math.min(...fretted);
  let s = `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true">`;
  const stroke = 'currentColor';
  if (base === 1) s += `<rect x="${left - 1}" y="${top - 4 * scale}" width="${gapX * 3 + 2}" height="${4 * scale}" fill="${stroke}"/>`;
  else s += `<text x="${left - 6 * scale}" y="${top + gapY * 0.65}" font-size="${11 * scale}" text-anchor="end" fill="${stroke}">${base}</text>`;
  for (let i = 0; i <= n; i++) s += `<line x1="${left}" x2="${left + gapX * 3}" y1="${top + i * gapY}" y2="${top + i * gapY}" stroke="${stroke}" stroke-width="1"/>`;
  for (let i = 0; i < 4; i++) s += `<line x1="${left + i * gapX}" x2="${left + i * gapX}" y1="${top}" y2="${top + n * gapY}" stroke="${stroke}" stroke-width="1.2"/>`;
  frets.forEach((f, i) => {
    const x = left + i * gapX;
    if (f === 0) s += `<circle cx="${x}" cy="${top - 11 * scale}" r="${4 * scale}" fill="none" stroke="${stroke}" stroke-width="1.3"/>`;
    else if (f < 0) s += `<text x="${x}" y="${top - 7 * scale}" font-size="${11 * scale}" text-anchor="middle" fill="${stroke}">×</text>`;
    else s += `<circle cx="${x}" cy="${top + (f - base + 0.5) * gapY}" r="${6.5 * scale}" fill="#ff8a3c"/>`;
  });
  ['G', 'C', 'E', 'A'].forEach((l, i) => (s += `<text x="${left + i * gapX}" y="${top + n * gapY + 14 * scale}" font-size="${10 * scale}" text-anchor="middle" fill="#a9a7b4">${l}</text>`));
  return s + '</svg>';
}

// ---------- Accueil ----------
function renderHome() {
  $('#home-songs').textContent = songs.length + ' chansons';
  const n = store.get('lessons', []).length;
  $('#home-learn').textContent = n ? n + (n > 1 ? ' leçons réussies' : ' leçon réussie') + ' sur 10' : 'Apprends pas à pas';
  const last = songs.find((s) => s.id === store.get('last', ''));
  $('#resume').hidden = !last;
  if (last) $('#resume-title').textContent = last.title;
}
$('#resume').addEventListener('click', () => openSong(store.get('last', '')));

// ---------- Liste ----------
function chordsInSong(song) {
  const p = parseSong(song.text);
  const set = [];
  for (const l of p.lines) for (const sg of l.segs || []) if (sg.chord && !set.includes(prettyName(sg.chord))) set.push(prettyName(sg.chord));
  return set;
}
let songCat = store.get('cat', 'all');
$('#song-cats').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { songCat = isNaN(b.dataset.c) ? b.dataset.c : +b.dataset.c; store.set('cat', songCat); renderSongList(); } });
function renderSongList() {
  $('#song-cats').innerHTML = [['all', 'Toutes'], ['own', 'Mes ajouts'], [4, 'Springsteen'], [5, 'Amy Winehouse'], ...CATEGORIES.slice(0, 4).map((n, i) => [i, n])].map(([c, n]) => `<button data-c="${c}" class="${c === songCat ? 'sel' : ''}">${n}</button>`).join('');
  const q = $('#song-search').value.trim().toLowerCase();
  const ul = $('#song-list');
  ul.innerHTML = '';
  const list = songs
    .filter((s) => q || songCat === 'all' || (songCat === 'own' ? !base.has(s.id) : s.cat === songCat))
    .filter((s) => !q || (s.title + ' ' + (s.artist || '')).toLowerCase().includes(q))
    .sort((a, b) => a.title.localeCompare(b.title, 'fr'));
  if (!list.length) { ul.innerHTML = `<li class="empty">${songCat === 'own' && !q ? 'Tes chansons ajoutées apparaîtront ici.' : 'Aucune chanson trouvée. Tu peux l’ajouter !'}</li>`; return; }
  for (const s of list) {
    const li = document.createElement('li');
    li.innerHTML = `<div class="t"></div><div class="a"></div><div class="c"></div>`;
    li.querySelector('.t').textContent = s.title || 'Sans titre';
    li.querySelector('.a').textContent = s.artist || '';
    li.querySelector('.c').textContent = chordsInSong(s).join(' · ');
    li.addEventListener('click', () => openSong(s.id));
    ul.appendChild(li);
  }
}
$('#song-search').addEventListener('input', renderSongList);

// ---------- Édition ----------
let editingId = null;
function editSong(id) {
  editingId = id;
  const s = songs.find((x) => x.id === id) || { title: '', artist: '', text: '' };
  $('#edit-title').value = s.title;
  $('#edit-artist').value = s.artist || '';
  $('#edit-text').value = s.text;
  $('#edit-delete').hidden = !id;
  $('#edit-help').hidden = !!id;
  webLink();
  show('edit', id ? 'Modifier' : 'Nouvelle chanson');
}
$('#add-song').addEventListener('click', () => editSong(null));
$('#edit-cancel').addEventListener('click', () => (editingId ? openSong(editingId) : show('songs')));
$('#edit-save').addEventListener('click', () => {
  const text = $('#edit-text').value;
  const parsed = parseSong(text);
  const title = $('#edit-title').value.trim() || parsed.title || guessTitle(text) || 'Sans titre';
  const artist = $('#edit-artist').value.trim() || parsed.artist || '';
  const nbChords = parsed.lines.reduce((n, l) => n + (l.segs || []).filter((x) => x.chord).length, 0);
  if (!nbChords) { banner('Je ne trouve aucun accord dans ce texte. Vérifie que les accords sont bien sur leur propre ligne ou entre crochets [C].', 'error'); return; }
  if (editingId) Object.assign(songs.find((x) => x.id === editingId), { title, artist, text });
  else { editingId = newId(); songs.push({ id: editingId, title, artist, text, bpm: 90, beats: 4, transpose: 0 }); }
  saveSongs();
  openSong(editingId);
});
$('#edit-delete').addEventListener('click', async () => {
  if (!editingId || !(await ask('Supprimer cette chanson ?', { ok: 'Supprimer' }))) return;
  songs = songs.filter((x) => x.id !== editingId);
  if (base.has(editingId)) { hidden = [...new Set([...hidden, editingId])]; store.set('hidden', hidden); }
  saveSongs();
  show('songs');
});

// Titre : la première ligne, si elle vient avant tout accord.
function guessTitle(text) {
  const first = text.split('\n').map((l) => l.trim()).find(Boolean) || '';
  const l = parseSong(first).lines[0];
  if (!l || l.type !== 'lyrics' || l.segs.some((x) => x.chord) || first.length > 70) return '';
  return first.replace(/\b(ukulele|guitar|chords?|tabs?|accords?|tablature)\b/gi, '').replace(/\s+/g, ' ').replace(/[\s\-–|:]+$/, '').trim();
}
$('#paste').addEventListener('click', async () => {
  try {
    const t = await navigator.clipboard.readText();
    if (!t.trim()) throw new Error('vide');
    $('#edit-text').value = t;
    if (!$('#edit-title').value) $('#edit-title').value = parseSong(t).title || guessTitle(t);
    banner('Collé ! Vérifie le titre, puis touche « Enregistrer ».');
  } catch (e) { $('#edit-text').focus(); banner('Appuie longtemps dans le grand cadre, puis choisis « Coller ».'); }
});
$('#edit-title').addEventListener('input', webLink);
$('#edit-artist').addEventListener('input', webLink);
function webLink() { $('#find-web').href = 'https://www.google.com/search?q=' + encodeURIComponent(`${$('#edit-title').value} ${$('#edit-artist').value} accords ukulélé paroles`.trim()); }

// ---------- Envoyer des chansons ----------
async function sendSongs(list) {
  if (!list.length) { banner('Tu n’as pas encore ajouté de chanson.'); return; }
  const url = appUrl + '#c=' + (await packSongs(list));
  const text = list.length === 1 ? `La chanson « ${list[0].title} » pour le Populele` : `${list.length} chansons pour le Populele`;
  try { if (navigator.share) { await navigator.share({ title: 'Populele', text, url }); return; } } catch (e) { if (e.name === 'AbortError') return; }
  if (await copyText(url)) banner('Lien copié : colle-le dans un message.');
}
$('#play-send').addEventListener('click', () => sendSongs([song]));
$('#send-all').addEventListener('click', () => sendSongs(songs.filter(isMine)));
async function receiveSongs() {
  if (!location.hash.startsWith('#c=')) return;
  // Dans Safari, les chansons ne suivraient pas dans Bluefy : le tuto y renvoie avec le lien complet.
  if (isIOS && !Populele.isSupported()) return;
  let list = [];
  try { list = await unpackSongs(location.hash.slice(3)); } catch (e) { /* message ci-dessous */ }
  history.replaceState(null, '', location.pathname);
  if (!list.length) { banner('Ce lien de chansons est incomplet. Demande qu’on te le renvoie.', 'error'); return; }
  const names = list.slice(0, 5).map((s) => '« ' + s.title + ' »').join(', ') + (list.length > 5 ? `… (${list.length} en tout)` : '');
  if (!(await ask(`Ajouter ${names} à tes chansons ?`, { ok: 'Ajouter' }))) return;
  const n = mergeSongs(songs, list, newId);
  saveSongs(); songCat = 'own'; show('songs');
  banner(n ? `${n} chanson${n > 1 ? 's ajoutées' : ' ajoutée'}.` : 'Tu les avais déjà.');
}

// ---------- Lecture ----------
let song = null, events = [], cur = 0;
function openSong(id) {
  song = songs.find((x) => x.id === id);
  if (!song) return show('songs');
  song.bpm = song.bpm || 90; song.beats = song.beats || 4; song.transpose = song.transpose || 0;
  store.set('last', id);
  cur = 0;
  $('#rhythm').value = song.rhythm || '';
  renderPlay();
  show('play', song.title);
  lightCurrent();
}
function renderPlay() {
  const parsed = parseSong(song.text);
  const box = $('#lyrics');
  box.innerHTML = '';
  events = [];
  let now = null, lead = '';
  for (const l of parsed.lines) {
    if (l.type === 'empty') { box.insertAdjacentHTML('beforeend', '<div class="gap"></div>'); continue; }
    if (l.type === 'label') { const d = document.createElement('div'); d.className = 'label'; d.textContent = l.text; box.appendChild(d); continue; }
    if (now) now.sing += ' ';
    const line = document.createElement('div');
    // Accords sans paroles : une grille de cases, une par mesure
    line.className = l.segs.every((x) => x.chord && !x.text.trim()) ? 'line grid' : 'line';
    // Le premier mot reste collé à son accord ; les mots suivants sont séparés
    // pour que la ligne puisse revenir à la ligne entre les mots.
    const pieces = [];
    for (const sg of l.segs) {
      const words = (sg.text || '').match(/\s*\S+\s*|\s+/g) || [''];
      pieces.push({ chord: sg.chord, text: words[0] });
      for (const w of words.slice(1)) pieces.push({ chord: null, text: w });
    }
    for (const sg of pieces) {
      const seg = document.createElement('span');
      seg.className = 'seg';
      const ch = document.createElement('span');
      ch.className = 'ch';
      const tx = document.createElement('span');
      tx.className = 'tx';
      tx.textContent = sg.text || '';
      if (sg.chord) {
        const name = transposeName(sg.chord, song.transpose);
        ch.textContent = prettyName(name);
        const idx = events.length;
        events.push({ name, el: ch, sing: '' });
        now = events[idx];
        ch.addEventListener('click', () => { cur = idx; lightCurrent(); resetBeat(); });
      }
      if (now) now.sing += sg.text || ''; else lead += sg.text || '';
      seg.append(ch, tx);
      line.appendChild(seg);
    }
    box.appendChild(line);
  }
  if (events[0]) events[0].sing = lead + events[0].sing;
  renderRail();
  $('#tr-val').textContent = (song.transpose > 0 ? '+' : '') + song.transpose;
  $('#bpm-val').textContent = song.bpm;
  $('#beats-val').textContent = song.beats;
  renderBeatDots();
}
// ---------- Cascade : les accords arrivent vers soi, une colonne par corde ----------
const GAP = 170;
function renderRail() {
  $('#rail').innerHTML = events.map((e, i) => {
    const sh = shapeFor(e.name);
    return `<div class="bar" style="bottom:${i * GAP}px"><em>${frenchChord(e.name)}</em>${(sh ? sh.frets : [0, 0, 0, 0]).map((f) => `<i class="f${Math.min(f, 5)}">${f || ''}</i>`).join('')}</div>`;
  }).join('');
}
function moveRail(pos, ms, ease = 'ease-out') {
  const r = $('#rail');
  r.style.transition = `transform ${ms}ms ${ease}`;
  r.style.transform = `translateY(${pos * GAP}px)`;
}
function setMode(m) {
  store.set('mode', m);
  document.body.classList.toggle('cascade', m === 'cascade');
  for (const b of document.querySelectorAll('.seg-ctl button')) b.classList.toggle('sel', b.dataset.mode === m);
}
for (const b of document.querySelectorAll('.seg-ctl button')) b.addEventListener('click', () => { setMode(b.dataset.mode); if (b.dataset.mode === 'paroles') lightCurrent(); });
setMode(store.get('mode', 'cascade'));
let streak = 0, askedAt = 0;
function verdict(txt) {
  const v = $('#verdict');
  v.textContent = txt; v.classList.remove('pop'); void v.offsetWidth; v.classList.add('pop');
}
function setStreak(n) { streak = n; $('#combo').hidden = !n; $('#combo b').textContent = n; }

function lightCurrent() {
  if (!events.length) return;
  cur = Math.max(0, Math.min(cur, events.length - 1));
  events.forEach((e, i) => { e.el.classList.toggle('cur', i === cur); e.el.classList.toggle('done', i < cur); });
  const e = events[cur];
  askedAt = Date.now();
  moveRail(cur, 260);
  [...$('#rail').children].forEach((b, i) => { b.classList.toggle('past', i < cur); b.classList.toggle('cur', i === cur); });
  $('#sing').textContent = [e, events[cur + 1]].map((x) => (x ? x.sing.trim() : '')).join(' ').trim();
  const sh = shapeFor(e.name);
  $('#cur-name').textContent = prettyName(e.name);
  $('#cur-fr').textContent = frenchChord(e.name);
  $('#cur-diagram').innerHTML = sh ? diagramSVG(sh.frets, 0.9) : '<span class="hint">doigté inconnu</span>';
  const nx = events[cur + 1];
  const nsh = nx && shapeFor(nx.name);
  $('#next-name').textContent = nx ? prettyName(nx.name) : 'fin';
  $('#next-diagram').innerHTML = nsh ? diagramSVG(nsh.frets, 0.55) : '';
  if (sh) uke.showFrets(sh.frets); else uke.clear();
  ear.want(chordTarget(e.name));
  if (document.body.classList.contains('cascade')) return;
  const r = e.el.getBoundingClientRect();
  const nowH = $('.now').getBoundingClientRect().bottom;
  if (r.top < nowH + 10 || r.bottom > window.innerHeight - 170) window.scrollBy({ top: r.top - nowH - 60, behavior: 'smooth' });
}
const step = (d) => { if (!events.length) return; cur = Math.max(0, Math.min(events.length - 1, cur + d)); lightCurrent(); };
$('#next').addEventListener('click', () => { step(1); resetBeat(); });
$('#prev').addEventListener('click', () => { step(-1); resetBeat(); });
function adjust(field, d, min, max) { song[field] = Math.max(min, Math.min(max, song[field] + d)); saveSongs(); }
$('#tr-up').addEventListener('click', () => { adjust('transpose', 1, -11, 11); renderPlay(); lightCurrent(); });
$('#tr-down').addEventListener('click', () => { adjust('transpose', -1, -11, 11); renderPlay(); lightCurrent(); });
$('#bpm-up').addEventListener('click', () => { adjust('bpm', 5, 30, 220); $('#bpm-val').textContent = song.bpm; restartTimer(); });
$('#bpm-down').addEventListener('click', () => { adjust('bpm', -5, 30, 220); $('#bpm-val').textContent = song.bpm; restartTimer(); });
$('#beats-up').addEventListener('click', () => { adjust('beats', 1, 1, 16); $('#beats-val').textContent = song.beats; renderBeatDots(); });
$('#beats-down').addEventListener('click', () => { adjust('beats', -1, 1, 16); $('#beats-val').textContent = song.beats; renderBeatDots(); });
$('#play-edit').addEventListener('click', () => editSong(song.id));
$('#click-on').checked = !!store.get('click', false);
$('#click-on').addEventListener('change', (e) => store.set('click', e.target.checked));

// Défilement automatique + métronome
let timer = null, half = 0, wakeLock = null;
const rhythmOf = () => RHYTHMS.find((r) => r.id === song.rhythm);
$('#rhythm').innerHTML = '<option value="">Aucun</option>' + RHYTHMS.map((r) => `<option value="${r.id}">${r.name}</option>`).join('');
$('#rhythm').addEventListener('change', (e) => {
  song.rhythm = e.target.value;
  if (rhythmOf()) song.beats = rhythmOf().beats;
  $('#beats-val').textContent = song.beats;
  saveSongs(); renderBeatDots(); resetBeat();
});
$('#accomp').checked = !!store.get('accomp', false);
$('#accomp').addEventListener('change', (e) => store.set('accomp', e.target.checked));

// Le ukulélé écoute : on passe à l'accord suivant quand le bon accord est joué.
const ear = new Listener(() => {
  setStreak(streak + 1);
  verdict(Date.now() - askedAt < 2500 ? 'Parfait !' : 'Bien !');
  if (cur >= events.length - 1) { stopListen(); banner('Bravo, chanson terminée !'); } else step(1);
});
function stopListen() { stopMic(); setStreak(0); $('#listen').classList.remove('on'); $('#listen').textContent = 'M’attendre'; }
$('#listen').addEventListener('click', async () => {
  if (micOn()) { stopListen(); return; }
  stopAuto();
  try {
    if (!(await startMic((f) => ear.frame(f)))) return;
    $('#listen').classList.add('on'); $('#listen').textContent = 'J’écoute';
    keepAwake(); ear.want(null); lightCurrent();
  } catch (e) { banner(e.message, 'error'); }
});
async function keepAwake() { try { wakeLock = await navigator.wakeLock?.request('screen'); } catch (e) { wakeLock = null; } }
function renderBeatDots() {
  const d = $('#beat-dots');
  const r = rhythmOf();
  d.className = 'beat-dots' + (r ? ' arrows' : '');
  d.innerHTML = r ? arrows(r) : timer ? '<span></span>'.repeat(song.beats) : '';
}
// Un appel par croche (demi-temps).
function tick() {
  if (half >= song.beats * 2) {
    half = 0;
    if (cur >= events.length - 1) { stopAuto(); return; }
    step(1);
  }
  const r = rhythmOf(), on = half % 2 === 0, dots = [...$('#beat-dots').children];
  if (r) dots.forEach((x, i) => x.classList.toggle('on', i === half % r.p.length));
  else if (on) dots.forEach((x, i) => x.classList.toggle('on', i === half / 2));
  if (on && $('#click-on').checked) click(half === 0);
  if ($('#accomp').checked && events[cur]) {
    const c = r ? r.p[half % r.p.length] : on ? 'B' : '-', sh = shapeFor(events[cur].name);
    if (c !== '-' && sh) strum(sh.frets, c === 'H');
  }
  half++;
  moveRail(Math.min(cur + half / (song.beats * 2), events.length - 1), 30000 / song.bpm, 'linear');
}
function resetBeat() { half = 0; if (timer) restartTimer(); }
function restartTimer() { if (!timer) return; clearInterval(timer); timer = setInterval(tick, 30000 / song.bpm); }
function startAuto() {
  stopListen(); audioContext(); keepAwake();
  if (cur >= events.length - 1) { cur = 0; lightCurrent(); }
  half = 0;
  timer = setInterval(tick, 30000 / song.bpm);
  renderBeatDots();
  tick();
  $('#auto').classList.add('on');
  $('#auto').textContent = '⏸ Pause';
}
function stopAuto() {
  clearInterval(timer); timer = null;
  try { wakeLock?.release(); } catch (e) { /* rien */ }
  wakeLock = null;
  $('#auto').classList.remove('on');
  $('#auto').textContent = '▶ Auto';
  if (song) { renderBeatDots(); moveRail(cur, 200); }
}
$('#auto').addEventListener('click', () => (timer ? stopAuto() : startAuto()));

// ---------- Bibliothèque d'accords ----------
let libRoot = 'C', libSuffix = '';
function renderPickers() {
  const rp = $('#root-picker'), sp = $('#suffix-picker');
  rp.innerHTML = ''; sp.innerHTML = '';
  for (const r of LIBRARY_ROOTS) {
    const b = document.createElement('button');
    b.innerHTML = `${r}<small>${frenchRoot(r)}</small>`;
    b.classList.toggle('sel', r === libRoot);
    b.addEventListener('click', () => { libRoot = r; renderPickers(); showLibChord(); });
    rp.appendChild(b);
  }
  const labels = { '': 'majeur', m: 'mineur', 7: '7', m7: 'm7', maj7: 'maj7', 6: '6', sus2: 'sus2', sus4: 'sus4', dim: 'dim', aug: 'aug', 9: '9', add9: 'add9' };
  for (const s of LIBRARY_SUFFIXES) {
    const b = document.createElement('button');
    b.textContent = labels[s] ?? s;
    b.classList.toggle('sel', s === libSuffix);
    b.addEventListener('click', () => { libSuffix = s; renderPickers(); showLibChord(); });
    sp.appendChild(b);
  }
}
function showLibChord() {
  const name = libRoot + libSuffix;
  const sh = shapeFor(name);
  const c = parseChord(name);
  $('#lib-name').textContent = prettyName(name) + '  ·  ' + frenchRoot(libRoot) + (c.suffix === 'm' ? 'm' : c.suffix);
  $('#lib-diagram').innerHTML = sh ? diagramSVG(sh.frets, 1.25) : '';
  if (sh) uke.showFrets(sh.frets);
}
$('#lib-hear').addEventListener('click', () => strum(shapeFor(libRoot + libSuffix).frets));
renderPickers();

// ---------- Réglages ----------
function renderSettings() {
  $('#off-val').textContent = uke.settings.fretOffset;
  $('#rev-strings').checked = uke.settings.reverseStrings;
  $('#rev-frets').checked = uke.settings.reverseFrets;
  $('#log').textContent = uke.log.join('\n') || '(vide)';
}
$('#s-connect').addEventListener('click', () => doConnect(false));
$('#s-connect-all').addEventListener('click', () => doConnect(true));
$('#s-disconnect').addEventListener('click', () => uke.disconnect());
let walkTimer = null;
const stopWalk = () => { clearInterval(walkTimer); walkTimer = null; };
$('#t-all').addEventListener('click', () => { stopWalk(); const l = []; for (let s = 0; s < 4; s++) for (let f = 0; f < uke.settings.frets; f++) l.push({ string: s, led: f }); uke.showLeds(l); });
$('#t-off').addEventListener('click', () => { stopWalk(); uke.clear(); });
$('#t-c').addEventListener('click', () => { stopWalk(); uke.showFrets(shapeFor('C').frets); });
$('#t-walk').addEventListener('click', () => {
  stopWalk();
  let f = 1;
  walkTimer = setInterval(() => {
    if (f > uke.settings.frets) { stopWalk(); uke.clear(); return; }
    uke.showFrets([f, f, f, f]);
    f++;
  }, 400);
});
$('#off-up').addEventListener('click', () => { uke.settings.fretOffset = Math.min(5, uke.settings.fretOffset + 1); saveSettings(); renderSettings(); uke.showFrets(shapeFor('C').frets); });
$('#off-down').addEventListener('click', () => { uke.settings.fretOffset = Math.max(-5, uke.settings.fretOffset - 1); saveSettings(); renderSettings(); uke.showFrets(shapeFor('C').frets); });
$('#rev-strings').addEventListener('change', (e) => { uke.settings.reverseStrings = e.target.checked; saveSettings(); uke.showFrets(shapeFor('C').frets); });
$('#rev-frets').addEventListener('change', (e) => { uke.settings.reverseFrets = e.target.checked; saveSettings(); uke.showFrets(shapeFor('C').frets); });

async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) { ask('Copie ce texte :', { value: t }); return false; }
}
$('#copy-log').addEventListener('click', async () => { if (await copyText(uke.log.join('\n'))) banner('Journal copié'); });
$('#export').addEventListener('click', async () => { if (await copyText(JSON.stringify(songs.filter(isMine)))) banner('Tes chansons sont copiées : colle-les dans une note ou un e-mail pour les garder.'); });
$('#import').addEventListener('click', async () => {
  const t = await ask('Colle ici la sauvegarde de tes chansons :', { value: '' });
  if (!t) return;
  try {
    const list = JSON.parse(t);
    if (!Array.isArray(list)) throw new Error();
    const added = mergeSongs(songs, list, newId);
    saveSongs();
    banner(added + ' chanson(s) restaurée(s)');
  } catch (e) { banner('Ce texte n’est pas une sauvegarde valide.', 'error'); }
});
$('#reset-demo').addEventListener('click', () => {
  saveSongs(); hidden = []; store.set('hidden', hidden); songs = loadSongs();
  banner('Toutes les chansons de l’app sont de retour.');
});

// ---------- Compte (serveur maison) ----------
let creating = false;
function paintLogin() {
  $('#login-code-field').hidden = !creating;
  $('#login-ok').textContent = creating ? 'Valider' : 'Entrer';
  $('#login-pass').autocomplete = creating ? 'new-password' : 'current-password';
  $('#login-hint').hidden = !creating;
  $('#login-switch').textContent = creating ? 'J’ai déjà un compte' : 'Créer un compte ou changer de mot de passe';
}
$('#login-switch').addEventListener('click', () => { creating = !creating; paintLogin(); });
$('#login-form').addEventListener('submit', async (e) => {
  e.preventDefault();
  $('#login-ok').disabled = true;
  const form = { name: $('#login-name').value, password: $('#login-pass').value };
  if (creating) form.code = $('#login-code').value;
  try {
    const r = await login(form);
    if (r.status === 200) { location.reload(); return; }
    banner(r.body.error, 'error');
  } catch (err) { banner('Le serveur ne répond pas. Vérifie la connexion Internet.', 'error'); }
  $('#login-ok').disabled = false;
});
$('#account-box').hidden = !hasServer;
$('#account-name').textContent = account.name || '';
$('#logout').addEventListener('click', async () => {
  try {
    if (!(await logout()) && !((await ask('Tes derniers changements ne sont pas encore enregistrés sur le serveur. Si tu te déconnectes, ils seront perdus.', { ok: 'Me déconnecter' })) && (await logout(true)))) return;
    location.reload();
  } catch (e) { banner('Le serveur ne répond pas, la déconnexion n’est pas faite.', 'error'); }
});

// ---------- Démarrage ----------
initLearn({ uke, show, banner, store, diagramSVG, hooks });
if (!Populele.isSupported() && !isIOS && location.hash !== '#tuto') banner('Pour allumer le ukulélé depuis un iPhone, ouvre cette page dans l’app gratuite « Bluefy ». Les chansons restent consultables ici.');
// Dans Safari, à chaque ouverture : c'est là qu'on tombe si on touche le lien reçu.
const safari = isIOS && !Populele.isSupported(); // sur iPhone, on se connecte dans Bluefy, pas dans Safari
show(location.hash === '#tuto' || (account.needLogin && safari) ? 'guide' : account.needLogin ? 'login' : isIOS ? (Populele.isSupported() && store.get('checked', false) ? 'home' : 'guide') : 'home');
if (!account.needLogin) receiveSongs(); // sinon le lien attend : la page se recharge après la connexion
if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});
