// Envoi de chansons d'un téléphone à l'autre, dans un lien : tout est après le #, rien ne passe par un serveur.
// SOURCE : écrit pour ce projet.
const pipe = async (bytes, stream) => new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(stream)).arrayBuffer());
const FIELDS = ['title', 'artist', 'text', 'bpm', 'beats', 'rhythm', 'transpose'];

export async function packSongs(songs) {
  const json = new TextEncoder().encode(JSON.stringify(songs.map((s) => FIELDS.map((f) => s[f] ?? null))));
  const zip = typeof CompressionStream === 'function';
  const out = zip ? await pipe(json, new CompressionStream('gzip')) : json;
  let bin = '';
  for (const b of out) bin += String.fromCharCode(b);
  return (zip ? 'z' : 'j') + btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

const num = (v, min, max, def) => (Number.isFinite(v) ? Math.max(min, Math.min(max, Math.round(v))) : def);
// Le contenu vient d'un lien : on ne garde que ce qui a la bonne forme.
export async function unpackSongs(code) {
  let bytes = Uint8Array.from(atob(code.slice(1).replace(/-/g, '+').replace(/_/g, '/')), (c) => c.charCodeAt(0));
  if (code[0] === 'z') bytes = await pipe(bytes, new DecompressionStream('gzip'));
  const list = JSON.parse(new TextDecoder().decode(bytes));
  if (!Array.isArray(list)) throw new Error('format');
  return list.slice(0, 300).map(cleanSong).filter(Boolean);
}
export function cleanSong(x) {
  const s = Array.isArray(x) ? Object.fromEntries(FIELDS.map((f, i) => [f, x[i]])) : x;
  if (!s || typeof s.text !== 'string' || !s.text.trim()) return null;
  return {
    title: String(s.title || 'Sans titre').slice(0, 120), artist: String(s.artist || '').slice(0, 120), text: s.text.slice(0, 20000),
    bpm: num(s.bpm, 30, 220, 90), beats: num(s.beats, 1, 16, 4), rhythm: typeof s.rhythm === 'string' ? s.rhythm.slice(0, 20) : '', transpose: num(s.transpose, -11, 11, 0),
  };
}
// Ajoute sans jamais écraser : même titre et même texte = déjà là.
export function mergeSongs(songs, incoming, newId) {
  let added = 0;
  for (const x of incoming) {
    const s = cleanSong(x);
    if (!s || songs.some((o) => o.title === s.title && o.text === s.text)) continue;
    songs.push({ id: newId(), ...s }); added++;
  }
  return added;
}
