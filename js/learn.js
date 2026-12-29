// Écrans Accordeur, Apprendre, Leçons, Mélodies, Rythmes, Jeux et Lumières.
// SOURCE : écrit pour ce projet.
import { shapeFor, parseChord, notesOf, prettyName, frenchRoot, NOTES } from './chords.js';
import { LESSONS, RHYTHMS, MELODIES, parseMelody, textColumns } from './lessons.js';
import { OPEN_MIDI, midiToFreq, freqToMidi, detectPitch, playMidi, strum, startMic, stopMic, micOn, Listener } from './audio.js';

const $ = (s) => document.querySelector(s);
export const frenchChord = (n) => { const c = parseChord(n); return c ? frenchRoot(prettyName(c.root)) + (c.suffix === 'm' ? 'm' : c.suffix) : n; };
export const chordTarget = (name) => { const sh = shapeFor(name); return sh && { pcs: [...new Set(notesOf(sh.frets).filter((p) => p != null))] }; };
const frenchNote = (midi) => frenchRoot(prettyName(NOTES[((midi % 12) + 12) % 12]));
const STRING_NAMES = ['Sol', 'Do', 'Mi', 'La'];

// Manche dessiné à l'écran : cordes de haut en bas comme quand on le regarde en jouant.
export function fretboard(el, onTap) {
  el.classList.add('board');
  el.innerHTML = '<div class="board-in">' + STRING_NAMES.map((n, s) => `<b>${n}</b>` + Array.from({ length: 18 }, (_, f) => `<button class="${f > 13 ? 'far' : ''}" data-s="${s}" data-f="${f}" aria-label="Corde ${n}, case ${f + 1}"></button>`).join('')).join('') + '<b></b>' + Array.from({ length: 18 }, (_, f) => `<i class="${f > 13 ? 'far' : ''}">${f + 1}</i>`).join('') + '</div>';
  const cells = [...el.querySelectorAll('button')];
  if (onTap) el.addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) onTap(+b.dataset.s, +b.dataset.f); });
  else for (const c of cells) c.tabIndex = -1;
  return { paint(leds, cls = 'on') { const k = new Set(leds.map((l) => l.string * 18 + l.led)); cells.forEach((c, i) => c.classList.toggle(cls, k.has(i))); } };
}

export function initLearn({ uke, show, banner, store, diagramSVG, hooks }) {
  // Lance l'écoute et met à jour le bouton ; les écrans marchent aussi sans micro.
  async function toggleMic(btn, onFrame) {
    if (micOn()) { stopMic(); btn.classList.remove('on'); btn.textContent = btn.dataset.off; return false; }
    try {
      if (!(await startMic(onFrame))) return false;
      btn.classList.add('on'); btn.textContent = btn.dataset.on;
      return true;
    } catch (e) { banner(e.message, 'error'); return false; }
  }
  const resetMic = () => { stopMic(); for (const b of document.querySelectorAll('.mic')) { b.classList.remove('on'); b.textContent = b.dataset.off; } };
  const frets = (string, fret) => [0, 1, 2, 3].map((s) => (s === string ? fret : -1));
  const showString = (s) => uke.showFrets([0, 1, 2, 3].map((x) => (x === s ? 1 : 0)));
  for (const b of document.querySelectorAll('[data-go]')) b.addEventListener('click', () => show(b.dataset.go));

  // ---------- Accordeur ----------
  let lowG = !!store.get('lowG', false), locked = null, history = [], ledString = null;
  const tuning = () => OPEN_MIDI.map((m, i) => (i === 0 && lowG ? m - 12 : m));
  $('#low-g').checked = lowG;
  $('#low-g').addEventListener('change', (e) => { lowG = e.target.checked; store.set('lowG', lowG); });
  $('#tune-strings').innerHTML = STRING_NAMES.map((n, i) => `<button data-i="${i}">${n}<small>${'GCEA'[i]}</small></button>`).join('');
  $('#tune-strings').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.dataset.i;
    locked = locked === i ? null : i;
    history = [];
    if (locked !== null) { if (!micOn()) playMidi(tuning()[i]); showString(i); ledString = i; }
    paintTuner(null);
  });
  function paintTuner(r) {
    [...$('#tune-strings').children].forEach((b, i) => { b.classList.toggle('sel', r ? r.i === i : locked === i); b.classList.toggle('ok', !!r && r.i === i && Math.abs(r.cents) <= 5); });
    const ok = r && Math.abs(r.cents) <= 5;
    $('#needle').style.left = (r ? 50 + Math.max(-50, Math.min(50, r.cents)) : 50) + '%';
    $('#needle').className = ok ? 'ok' : '';
    $('#tune-note').textContent = r ? STRING_NAMES[r.i] : locked !== null ? STRING_NAMES[locked] : '–';
    $('#tune-msg').textContent = !r ? (micOn() ? 'Pince une corde…' : 'Touche une corde pour entendre la bonne note, ou active le micro.')
      : ok ? 'C’est juste !' : r.cents < 0 ? 'Trop bas : tends la corde' : 'Trop haut : détends la corde';
  }
  let lastHeard = 0;
  function tuneFrame({ short, rate, level }) {
    const p = level > 0.004 && detectPitch(short, rate);
    if (!p) { if (Date.now() - lastHeard > 2500) { history = []; paintTuner(null); } return; }
    lastHeard = Date.now();
    const midi = freqToMidi(p.freq), t = tuning();
    const i = locked ?? t.reduce((b, m, k) => (Math.abs(m - midi) < Math.abs(t[b] - midi) ? k : b), 0);
    if (history.length && history[0].i !== i) history = [];
    history.unshift({ i, c: (midi - t[i]) * 100 });
    history.length = Math.min(history.length, 5);
    const cents = history.map((h) => h.c).sort((a, b) => a - b)[history.length >> 1];
    paintTuner({ i, cents });
    if (ledString !== i) { ledString = i; showString(i); }
  }
  $('#tune-mic').addEventListener('click', async (e) => { await toggleMic(e.currentTarget, tuneFrame); paintTuner(null); });
  hooks.tuner = { enter() { uke.clear(); locked = null; ledString = null; history = []; paintTuner(null); }, leave: resetMic };

  // ---------- Sommaire ----------
  let done = store.get('lessons', []);
  hooks.learn = { enter() {
    uke.clear();
    const next = LESSONS.find((l) => !done.includes(l.id));
    $('#lesson-bar').style.width = (100 * done.length) / LESSONS.length + '%';
    $('#lesson-count').textContent = `${done.length} leçon${done.length > 1 ? 's' : ''} sur ${LESSONS.length}`;
    $('#lesson-list').innerHTML = LESSONS.map((l, i) => `<li><button data-id="${l.id}" class="${done.includes(l.id) ? 'done' : ''} ${l === next ? 'next' : ''}"><b>${done.includes(l.id) ? '✓' : i + 1}</b><span>${l.title}<small>${[...new Set(l.seq)].map(frenchChord).join(' · ')}</small></span></button></li>`).join('');
  } };
  $('#lesson-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { lesson = LESSONS.find((l) => l.id === b.dataset.id); show('lesson', lesson.title); } });

  // ---------- Leçon ----------
  let lesson = LESSONS[0], pos = 0;
  const lessonEar = new Listener(() => lessonStep());
  function lessonPaint() {
    const end = pos >= lesson.seq.length;
    $('#lesson-end').hidden = !end; $('#lesson-run').hidden = end;
    if (end) { uke.clear(); lessonEar.want(null); return; }
    const name = lesson.seq[pos], sh = shapeFor(name);
    $('#lesson-name').textContent = frenchChord(name);
    $('#lesson-diagram').innerHTML = diagramSVG(sh.frets, 1.3);
    $('#lesson-dots').innerHTML = lesson.seq.map((c, i) => `<span class="${i < pos ? 'done' : i === pos ? 'cur' : ''}">${frenchChord(c)}</span>`).join('');
    uke.showFrets(sh.frets);
    lessonEar.want(chordTarget(name));
  }
  function lessonStep() {
    pos++;
    if (pos >= lesson.seq.length && !done.includes(lesson.id)) { done = [...done, lesson.id]; store.set('lessons', done); }
    lessonPaint();
  }
  $('#lesson-ok').addEventListener('click', lessonStep);
  $('#lesson-hear').addEventListener('click', () => strum(shapeFor(lesson.seq[pos]).frets));
  $('#lesson-mic').addEventListener('click', (e) => toggleMic(e.currentTarget, (f) => lessonEar.frame(f)));
  $('#lesson-again').addEventListener('click', () => { pos = 0; lessonPaint(); });
  $('#lesson-next').addEventListener('click', () => { const i = LESSONS.indexOf(lesson) + 1; if (i < LESSONS.length) { lesson = LESSONS[i]; show('lesson', lesson.title); } else show('learn'); });
  hooks.lesson = { enter() { pos = 0; $('#lesson-text').textContent = lesson.text; $('#lesson-tip').textContent = lesson.tip; lessonPaint(); }, leave: resetMic };

  // ---------- Mélodies ----------
  let mel = null, notes = [], ni = 0, melTimer = null;
  const melBoard = fretboard($('#mel-board'));
  const melEar = new Listener(() => melGo(ni + 1));
  $('#mel-list').innerHTML = MELODIES.map((m) => `<button data-id="${m.id}">${m.title}</button>`).join('');
  $('#mel-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stopMel(); pickMel(b.dataset.id); } });
  function pickMel(id) {
    mel = MELODIES.find((m) => m.id === id); notes = parseMelody(mel.n);
    [...$('#mel-list').children].forEach((b) => b.classList.toggle('sel', b.dataset.id === id));
    $('#mel-notes').innerHTML = notes.map((n, i) => `<button data-i="${i}">${frenchNote(n.midi)}</button>`).join('');
    melGo(0);
  }
  function melGo(i) {
    if (i >= notes.length) { stopMel(); i = 0; banner('Bravo, tu as joué toute la mélodie !'); }
    ni = i;
    const n = notes[ni];
    [...$('#mel-notes').children].forEach((b, k) => { b.classList.toggle('cur', k === ni); b.classList.toggle('done', k < ni); });
    const el = $('#mel-notes').children[ni], box = $('#mel-notes');
    box.scrollTo({ top: el.offsetTop - box.offsetTop - 60, behavior: 'smooth' });
    $('#mel-help').textContent = `${frenchNote(n.midi)} : corde de ${STRING_NAMES[n.string]}, ` + (n.fret ? `case ${n.fret}` : 'à vide (aucun doigt, rien ne s’allume)');
    melBoard.paint(n.fret ? [{ string: n.string, led: n.fret - 1 }] : []);
    uke.showFrets(frets(n.string, n.fret));
    melEar.want({ midi: n.midi });
  }
  function stopMel() { clearTimeout(melTimer); melTimer = null; $('#mel-play').textContent = '▶ Écouter'; }
  function melTick() {
    const n = notes[ni];
    playMidi(n.midi);
    melTimer = setTimeout(() => { if (ni + 1 >= notes.length) { stopMel(); melGo(0); } else { melGo(ni + 1); melTick(); } }, (n.dur * 60000) / mel.bpm);
  }
  $('#mel-play').addEventListener('click', () => { if (melTimer) stopMel(); else { resetMic(); $('#mel-play').textContent = '⏸ Pause'; melTick(); } });
  $('#mel-next').addEventListener('click', () => { stopMel(); melGo(ni + 1); });
  $('#mel-mic').addEventListener('click', (e) => { stopMel(); toggleMic(e.currentTarget, (f) => melEar.frame(f)); });
  $('#mel-notes').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { stopMel(); melGo(+b.dataset.i); } });
  hooks.melody = { enter() { pickMel(mel ? mel.id : MELODIES[0].id); }, leave() { stopMel(); resetMic(); } };

  // ---------- Rythmes ----------
  let rh = RHYTHMS[0], rTimer = null, rPos = 0, rBpm = store.get('rhythmBpm', 70);
  const loopChords = ['C', 'Am', 'F', 'G7'];
  $('#rh-list').innerHTML = RHYTHMS.map((r) => `<button data-id="${r.id}">${r.name}</button>`).join('');
  $('#rh-list').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { rh = RHYTHMS.find((r) => r.id === b.dataset.id); rPos = 0; paintRh(); } });
  function paintRh() {
    [...$('#rh-list').children].forEach((b) => b.classList.toggle('sel', b.dataset.id === rh.id));
    $('#rh-arrows').innerHTML = arrows(rh); $('#rh-hint').textContent = rh.hint; $('#rh-bpm').textContent = rBpm;
    const name = loopChords[Math.floor(rPos / rh.p.length) % 4];
    $('#rh-chord').textContent = frenchChord(name);
    uke.showFrets(shapeFor(name).frets);
  }
  function rTick() {
    const k = rPos % rh.p.length;
    if (k === 0) paintRh();
    const a = rh.p[k];
    [...$('#rh-arrows').children].forEach((x, i) => x.classList.toggle('on', i === k));
    if (a !== '-') strum(shapeFor(loopChords[Math.floor(rPos / rh.p.length) % 4]).frets, a === 'H');
    rPos++;
    rTimer = setTimeout(rTick, 30000 / rBpm);
  }
  function stopRh() { clearTimeout(rTimer); rTimer = null; rPos = 0; $('#rh-play').textContent = '▶ Démarrer'; }
  $('#rh-play').addEventListener('click', () => { if (rTimer) stopRh(); else { $('#rh-play').textContent = '⏸ Arrêter'; rTick(); } });
  const setBpm = (d) => { rBpm = Math.max(40, Math.min(160, rBpm + d)); store.set('rhythmBpm', rBpm); $('#rh-bpm').textContent = rBpm; };
  $('#rh-up').addEventListener('click', () => setBpm(5)); $('#rh-down').addEventListener('click', () => setBpm(-5));
  hooks.rhythm = { enter: paintRh, leave: stopRh };

  // ---------- Jeu : une minute chrono ----------
  const PAIRS = [['C', 'Am'], ['Am', 'F'], ['C', 'G7'], ['F', 'G7'], ['C', 'G'], ['F', 'Dm'], ['G', 'Em']];
  let pair = PAIRS[0], score = 0, left = 0, gTimer = null;
  const best = store.get('best', {});
  const gameEar = new Listener(() => gameHit());
  $('#g-pairs').innerHTML = PAIRS.map((p, i) => `<button data-i="${i}">${p.map(frenchChord).join(' – ')}</button>`).join('');
  $('#g-pairs').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b && !gTimer) { pair = PAIRS[+b.dataset.i]; score = 0; paintGame(); } });
  function paintGame() {
    const name = pair[score % 2], sh = shapeFor(name);
    [...$('#g-pairs').children].forEach((b, i) => b.classList.toggle('sel', PAIRS[i] === pair));
    $('#g-name').textContent = frenchChord(name); $('#g-diagram').innerHTML = diagramSVG(sh.frets, 1.2);
    $('#g-score').textContent = score; $('#g-left').textContent = gTimer ? left + ' s' : '60 s';
    $('#g-best').textContent = best[pair.join('-')] || 0;
    $('#g-start').hidden = !!gTimer; $('#g-tap').hidden = !gTimer;
    uke.showFrets(sh.frets);
    gameEar.want(gTimer ? chordTarget(name) : null);
  }
  function gameHit() { if (gTimer) { score++; paintGame(); } }
  function stopGame() { clearInterval(gTimer); gTimer = null; }
  $('#g-start').addEventListener('click', () => {
    score = 0; left = 60;
    gTimer = setInterval(() => {
      left--;
      if (left > 0) { $('#g-left').textContent = left + ' s'; return; }
      stopGame();
      const k = pair.join('-'), record = score > (best[k] || 0);
      if (record) { best[k] = score; store.set('best', best); }
      banner(record ? `Nouveau record : ${score} accords !` : `Terminé : ${score} accords.`);
      const s = score; paintGame(); $('#g-score').textContent = s;
    }, 1000);
    paintGame();
  });
  $('#g-tap').addEventListener('click', gameHit);
  $('#g-mic').addEventListener('click', (e) => toggleMic(e.currentTarget, (f) => gameEar.frame(f)));
  hooks.minute = { enter() { score = 0; paintGame(); }, leave() { stopGame(); resetMic(); } };

  // ---------- Jeu : trouve la note ----------
  let ask = null, qn = 0, good = 0, wait = null;
  const NAT = [0, 2, 4, 5, 7, 9, 11];
  const noteBoard = fretboard($('#n-board'), (s, f) => answer(OPEN_MIDI[s] + f + 1, s, f));
  function question() {
    clearTimeout(wait);
    if (qn >= 10) { banner(`${good} sur 10. ${good >= 8 ? 'Magnifique !' : 'Encore une partie ?'}`); qn = 0; good = 0; }
    let s, f;
    do { s = Math.floor(Math.random() * 4); f = 1 + Math.floor(Math.random() * 7); } while (!NAT.includes((OPEN_MIDI[s] + f) % 12) || (ask && ask.s === s && ask.f === f));
    ask = { s, f, midi: OPEN_MIDI[s] + f, tries: 0 };
    $('#n-ask').textContent = `Trouve un ${frenchNote(ask.midi)} sur la corde de ${STRING_NAMES[s]}`;
    $('#n-score').textContent = `Question ${qn + 1} sur 10 · ${good} bonne${good > 1 ? 's' : ''} réponse${good > 1 ? 's' : ''}`;
    noteBoard.paint([]); noteBoard.paint([], 'bad'); uke.clear();
  }
  function answer(midi, s, f) {
    if (!ask || wait) return;
    playMidi(midi);
    const right = s === ask.s && (midi - ask.midi) % 12 === 0;
    if (!right && ask.tries++ === 0) { noteBoard.paint([{ string: s, led: f }], 'bad'); $('#n-score').textContent = `Ça, c’est un ${frenchNote(midi)} (corde de ${STRING_NAMES[s]}). Encore un essai !`; return; }
    if (right && !ask.tries) good++;
    qn++;
    $('#n-score').textContent = right ? 'Oui !' : 'La réponse est allumée.';
    noteBoard.paint([{ string: ask.s, led: ask.f - 1 }]);
    uke.showFrets(frets(ask.s, ask.f));
    wait = setTimeout(() => { wait = null; question(); }, 1700);
  }
  hooks.notes = { enter() { qn = 0; good = 0; wait = null; question(); }, leave() { clearTimeout(wait); wait = null; ask = null; } };

  // ---------- Lumières ----------
  let drawn = store.get('drawing', []), aTimer = null, t0 = 0;
  const lightBoard = fretboard($('#l-board'), (s, f) => {
    stopAnim();
    const i = drawn.findIndex((l) => l.string === s && l.led === f);
    if (i < 0) drawn.push({ string: s, led: f }); else drawn.splice(i, 1);
    store.set('drawing', drawn); put(drawn);
  });
  const put = (leds) => { lightBoard.paint(leds); uke.showLeds(uke.mapLeds(leds)); };
  const N = () => uke.settings.frets;
  const each = (fn) => { const o = []; for (let s = 0; s < 4; s++) for (let f = 0; f < N(); f++) if (fn(s, f)) o.push({ string: s, led: f }); return o; };
  function run(fn, ms) { stopAnim(); t0 = 0; const go = () => { put(fn(t0++)); }; go(); aTimer = setInterval(go, ms); }
  function stopAnim() { clearInterval(aTimer); aTimer = null; resetMic(); }
  let drops = [];
  const ANIMS = {
    wave: () => run((t) => each((s, f) => Math.round(1.5 + 1.5 * Math.sin((f + t) / 2)) === s), 130),
    chase: () => run((t) => { const n = 2 * N() - 2, x = t % n, h = x < N() ? x : n - x; return each((s, f) => Math.abs(f - h) < 2); }, 130),
    rain: () => run(() => { drops = drops.map((d) => ({ ...d, led: d.led + 1 })).filter((d) => d.led < N()); drops.push({ string: Math.floor(Math.random() * 4), led: 0 }); return drops; }, 170),
    heart: () => run((t) => (t % 4 === 1 || t % 4 === 3 ? [] : each((s, f) => textColumns('♥')[f - ((N() - 5) >> 1)]?.[s])), 380),
  };
  $('#l-anims').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) ANIMS[b.dataset.a](); });
  $('#l-text').value = store.get('message', 'Maman ♥');
  $('#l-scroll').addEventListener('click', () => {
    const txt = $('#l-text').value, cols = textColumns(txt);
    if (!cols.length) { banner('Écris un message avec des lettres.'); return; }
    store.set('message', txt);
    run((t) => { const o = t % (cols.length + N()); return each((s, f) => cols[f - N() + o]?.[s]); }, 150);
  });
  $('#l-sound').addEventListener('click', async (e) => {
    const btn = e.currentTarget, was = btn.classList.contains('on');
    stopAnim();
    if (was) { put([]); return; }
    let peak = 0.05, n = 0;
    await toggleMic(btn, ({ level }) => { if (n++ % 2) return; peak = Math.max(peak * 0.995, level, 0.02); const h = Math.round((level / peak) * N()); put(each((s, f) => f < h)); });
  });
  $('#l-clear').addEventListener('click', () => { stopAnim(); drawn = []; store.set('drawing', drawn); put([]); });
  hooks.lights = { enter() { put(drawn); }, leave: stopAnim };

  // ---------- Assistant de premier branchement ----------
  let calTest = 2;
  const calBoard = fretboard($('#cal-board'), (s, f) => {
    if (s === 1 || s === 2) { banner('Normalement une corde du bord s’allume. Regarde bien quelle case est allumée, puis touche-la.', 'error'); return; }
    const c = calibrationFrom(s, f, calTest);
    if (!c) { banner('Cette case est trop loin de celle attendue. Vérifie et touche la case allumée.', 'error'); return; }
    Object.assign(uke.settings, c); store.set('settings', uke.settings); store.set('checked', true);
    calBoard.paint([{ string: s, led: f }]);
    uke.showFrets(shapeFor('C').frets);
    banner('C’est réglé ! Le ukulélé montre maintenant l’accord de Do.');
    setTimeout(() => show('learn'), 1500);
  });
  const calShow = () => { calBoard.paint([]); uke.showLeds([{ string: 3, led: calTest }]); };
  hooks.calibrate = { enter() { calTest = 2; $('#cal-step').hidden = true; $('#cal-model').hidden = false; uke.clear(); } };
  $('#cal-model').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { setModel(+b.dataset.frets); $('#cal-model').hidden = true; $('#cal-step').hidden = false; calShow(); } });
  // Si le sens est inversé, la lumière d'essai peut tomber au-delà de la 14e case : on essaie l'autre bout.
  $('#cal-none').addEventListener('click', () => {
    if (calTest === 2) { calTest = 15; calShow(); banner('J’en essaie une autre. Regarde bien tout le manche.'); return; }
    calTest = 2; show('settings');
    banner('Aucune lumière ne répond. Touche « Copier le journal » en bas de cette page et envoie-le à Alizée.', 'error');
  });
  function setModel(n) { uke.settings.frets = n; store.set('settings', uke.settings); paintModel(); }
  function paintModel() { document.body.classList.toggle('f14', N() === 14); $('#model').value = N(); }
  $('#model').addEventListener('change', (e) => setModel(+e.target.value));
  paintModel();
  $('#s-cal').addEventListener('click', () => { if (uke.status === 'connected') show('calibrate'); else banner('Connecte d’abord le ukulélé, en haut à droite.'); });
}

// On allume une lumière brute de la 4e corde (test) ; la personne dit où elle la voit.
// test = 15 ne sert que si la 2 est restée invisible, donc si le sens est inversé.
export function calibrationFrom(string, led, test = 2) {
  const reverseFrets = test > 8 ? led < 9 : led > 8, fretOffset = reverseFrets ? 17 - test - led : test - led;
  return Math.abs(fretOffset) > 5 ? null : { reverseStrings: string === 0, reverseFrets, fretOffset };
}
export const arrows = (r) => [...r.p].map((c) => `<span class="${c === '-' ? 'rest' : ''}">${c === 'B' ? '↓' : c === 'H' ? '↑' : '·'}</span>`).join('');
