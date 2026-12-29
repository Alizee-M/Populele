// Tests sans dépendance : node tests/run.mjs
import { parseChord, shapeFor, notesOf, NOTES, LIBRARY_ROOTS, LIBRARY_SUFFIXES, transposeName } from '../js/chords.js';
import { Populele } from '../js/ble.js';
import { parseSong } from '../js/parser.js';
let fail = 0;
const ok = (c, m) => { if (!c) { fail++; console.log('ÉCHEC', m); } };

// Chaque doigté joue uniquement des notes de l'accord et contient la fondamentale
for (const r of LIBRARY_ROOTS) for (const s of LIBRARY_SUFFIXES) {
  const name = r + s, c = parseChord(name), sh = shapeFor(name);
  ok(c && sh, 'pas de doigté pour ' + name);
  if (!sh) continue;
  const pcs = c.intervals.map((i) => (NOTES.indexOf(c.root) + i) % 12);
  const played = notesOf(sh.frets);
  ok(played.every((p) => pcs.includes(p)), name + ' joue une fausse note ' + sh.frets);
  ok(played.includes(NOTES.indexOf(c.root)), name + ' sans fondamentale ' + sh.frets);
}
ok(shapeFor('C').frets.join('') === '0003', 'C');
ok(shapeFor('Lam').frets.join('') === '2000', 'Lam');
ok(shapeFor('Sib').frets.join('') === '3211', 'Sib');
ok(shapeFor('Ré m').frets.join('') === '2210', 'Ré m');
ok(parseChord('la') === null, '"la" minuscule n\'est pas un accord');
ok(parseChord('Hello') === null, 'Hello');
ok(parseChord('G/B').bass === 'B', 'G/B');
ok(transposeName('Am', 2) === 'Bm', 'transpose');

// Trame : C (0003) -> A string case 3 -> LED 2 -> bit 21
const p = new Populele();
const f = Populele.buildFrame(p.ledsForFrets([0, 0, 0, 3]));
ok(f.length === 19 && f[0] === 0xf1, 'en-tête');
ok([...f].map((b) => b.toString(16).padStart(2, '0')).join(' ') === 'f1 00 00 00 00 00 00 00 00 00 20 00 00 00 00 00 00 00 00', 'trame C : ' + [...f].map((b) => b.toString(16)).join(' '));
const g = Populele.buildFrame([{ string: 0, led: 17 }]);
ok(g[1] === 0 && g[2] === 0 && g[3] === 0x40, 'LED 17');

// Parseur
const s1 = parseSong('{title: Test}\n[C]Au clair de la [G]lune\n\n[Refrain]\nAm      F\nmon ami Pierrot');
ok(s1.title === 'Test', 'titre chordpro');
const chords1 = s1.lines.flatMap((l) => (l.segs || []).map((x) => x.chord).filter(Boolean));
ok(chords1.join(' ') === 'C G Am F', 'accords : ' + chords1.join(' '));
ok(s1.lines.some((l) => l.type === 'label' && l.text === 'Refrain'), 'section');
const seg = s1.lines.find((l) => l.segs && l.segs[0].chord === 'Am').segs;
ok(seg[0].text === 'mon ami ' && seg[1].text === 'Pierrot', 'alignement : ' + JSON.stringify(seg));
const s2 = parseSong('la la la\nC G\n');
ok(s2.lines[0].segs.length === 1 && !s2.lines[0].segs[0].chord, 'paroles en minuscules');



// Audio : sons de synthèse avec du bruit, légèrement désaccordés
import { detectPitch, chroma, matchChord, midiToFreq, pluckSamples, OPEN_MIDI, Listener, rms } from '../js/audio.js';
import { LESSONS, MELODIES, RHYTHMS, parseMelody, textColumns } from '../js/lessons.js';
import { calibrationFrom, chordTarget } from '../js/learn.js';
const RATE = 48000;
function sound(frets, cents = 0) {
  const out = new Float32Array(RATE * 1.5);
  frets.forEach((fr, s) => {
    if (fr < 0) return;
    const x = pluckSamples(midiToFreq(OPEN_MIDI[s] + fr + cents / 100), RATE, 1.5);
    for (let i = s * 900; i < out.length; i++) out[i] += 0.3 * x[i - s * 900];
  });
  return out.map((v) => v + 0.002 * (Math.random() - 0.5));
}
for (let m = 55; m <= 84; m++) for (const cents of [-30, 0, 12]) {
  // onde riche en harmoniques, de hauteur exactement connue
  const f0 = midiToFreq(m + cents / 100);
  const x = Float32Array.from({ length: 4096 }, (_, i) => [1, 0.8, 0.5, 0.3].reduce((s, a, k) => s + a * Math.sin((2 * Math.PI * f0 * (k + 1) * i) / RATE + k), 0));
  const p = detectPitch(x, RATE);
  ok(p && Math.abs(1200 * Math.log2(p.freq / f0)) < 4, `hauteur ${m} ${cents} : ${p && 1200 * Math.log2(p.freq / f0)}`);
}
ok(detectPitch(Float32Array.from({ length: 4096 }, () => Math.random() - 0.5), RATE) === null, 'le bruit n\'est pas une note');
const used = [...new Set(LESSONS.flatMap((l) => l.seq))].concat('D', 'A', 'E7', 'Bb', 'C7', 'Cmaj7');
let miss = 0, wrong = 0, tot = 0, neg = 0;
for (const cents of [0, 15, -15]) for (const n of used) {
  const ch = chroma(sound(shapeFor(n).frets, cents).subarray(4000, 4000 + 16384), RATE);
  for (const w of used) {
    const same = [...chordTarget(n).pcs].sort().join() === [...chordTarget(w).pcs].sort().join();
    const hit = matchChord(ch, chordTarget(w).pcs);
    if (same) { tot++; if (!hit) { miss++; console.log('  non reconnu :', n, cents, ch.map((v) => v.toFixed(2)).join(' ')); } }
    else { neg++; if (hit) { wrong++; console.log('  confondu :', n, 'pris pour', w); } }
  }
}
console.log(`Accords (synthèse) : ${tot - miss}/${tot} reconnus, ${wrong}/${neg} confusions`);
ok(miss / tot <= 0.05 && wrong / neg <= 0.02, 'reconnaissance des accords');

// Listener : le même accord joué une fois ne compte qu'une fois
{
  let hits = 0;
  const l = new Listener(() => { hits++; l.want(chordTarget('C'), t); });
  let t = 0;
  const quiet = new Float32Array(16384), once = [...quiet, ...sound([0, 0, 0, 3])], tape = Float32Array.from([...once, ...sound([0, 0, 0, 3])]);
  l.want(chordTarget('C'), 0);
  for (let end = 16384; end <= tape.length; end += RATE * 0.08) {
    const long = tape.subarray(end - 16384, end); t += 80;
    l.frame({ rate: RATE, long, short: long.subarray(-4096), level: rms(long.subarray(-2048)) }, t);
  }
  ok(hits === 2, 'deux accords joués, compté ' + hits);
}

for (const m of MELODIES) { const n = parseMelody(m.n); ok(n.every((x) => x.fret >= 0 && x.fret <= 7 && OPEN_MIDI[x.string] + x.fret === x.midi), 'mélodie ' + m.id); }
for (const r of RHYTHMS) ok(r.p.length === r.beats * 2, 'rythme ' + r.id);
for (const l of LESSONS) ok(l.seq.every((c) => shapeFor(c)), 'leçon ' + l.id);
ok(textColumns('Été ♥!').length > 10 && textColumns('').length === 0, 'message');
for (const c of 'ABCDEFGHIJKLMNOPQRSTUVWXYZ!♥') ok(textColumns(c).length > 1, 'lettre ' + c);

// Assistant : quel que soit le montage, la case touchée mène au bon calibrage
for (const reverseStrings of [false, true]) for (const reverseFrets of [false, true]) for (const fretOffset of [-1, 0, 1]) {
  const u = new Populele();
  u.settings = { reverseStrings, reverseFrets, fretOffset };
  let seen = null;
  for (let s = 0; s < 4; s++) for (let f = 0; f < 18; f++) { const [r] = u.mapLeds([{ string: s, led: f }]); if (r.string === 3 && r.led === 2) seen = [s, f]; }
  ok(JSON.stringify(calibrationFrom(...seen)) === JSON.stringify(u.settings), 'calibrage ' + JSON.stringify(u.settings) + ' vu ' + seen);
}

// Manche à 14 cases câblé à l'envers : la lumière 2 est hors du manche, on teste la 15
{
  const c = calibrationFrom(3, 2, 15), u = new Populele();
  Object.assign(u.settings, c);
  ok(c.reverseFrets && u.ledsForFrets([0, 0, 0, 3])[0].led === 15, 'calibrage inversé 14 cases');
  ok(u.settings.frets === 18, 'Populele 1 (18 cases) par défaut');
}

// Un faux navigateur qui, comme les vrais, ne montre que les services demandés
{
  const u16 = (n) => `0000${n}-0000-1000-8000-00805f9b34fb`, sent = [];
  const car = { uuid: u16('dc86'), properties: { writeWithoutResponse: true }, writeValueWithoutResponse: async (f) => sent.push(f) };
  const svcs = [{ uuid: u16('ffa0'), getCharacteristics: async () => [car] }];
  Object.defineProperty(globalThis, 'navigator', { configurable: true, value: { bluetooth: { requestDevice: async (o) => {
    const d = new EventTarget();
    d.name = 'populele';
    d.gatt = { connected: true, disconnect() {}, connect: async () => ({ disconnect() {}, getPrimaryServices: async () => svcs.filter((s) => o.optionalServices.includes(s.uuid)) }) };
    return o.filters.some((f) => f.namePrefix && d.name.startsWith(f.namePrefix)) ? d : null;
  } } } });
  const u = new Populele();
  try { await u.connect(); u.showFrets([0, 0, 0, 3]); await new Promise((r) => setTimeout(r, 20)); } catch (e) { ok(false, 'connexion : ' + e.message); }
  ok(u.status === 'connected' && sent.length === 1 && sent[0][10] === 0x20, 'connexion par le service ffa0');
}

// Catalogue et envoi de chansons
import { CATALOG } from '../js/catalog.js';
import { packSongs, unpackSongs, mergeSongs } from '../js/share.js';
ok(new Set(CATALOG.map((s) => s.id)).size === CATALOG.length, 'identifiants du catalogue');
for (const s of CATALOG) {
  const ch = parseSong(s.text).lines.flatMap((l) => (l.segs || []).map((x) => x.chord).filter(Boolean));
  ok(ch.length > 5 && ch.every((c) => shapeFor(c)) && RHYTHMS.some((r) => r.id === s.rhythm && r.beats % s.beats === 0), 'catalogue ' + s.id);
  if (s.cat > 3) ok(parseSong(s.text).lines.every((l) => l.type !== 'lyrics' || l.segs.every((x) => x.chord && !x.text.trim())), 'grille sans paroles ' + s.id);
}
{
  const two = CATALOG.slice(0, 2), back = await unpackSongs(await packSongs(two));
  ok(back.length === 2 && back[1].text === two[1].text, 'lien aller-retour');
  const mine = [{ id: 'a', title: back[0].title, text: back[0].text, bpm: 50 }]; let k = 0;
  ok(mergeSongs(mine, back, () => 'n' + k++) === 1 && mine.length === 2 && mine[0].bpm === 50, 'ajout sans écraser');
  ok(mergeSongs(mine, [null, 3, { text: 5 }], () => 'x') === 0, 'lien abîmé');
  const tab = parseSong('Titre\ne|--3--|\nC   G\nla la');
  ok(tab.lines.length === 2, 'tablature ignorée');
}

console.log(fail ? fail + ' échec(s)' : 'Tous les tests passent');
process.exit(fail ? 1 : 0);
