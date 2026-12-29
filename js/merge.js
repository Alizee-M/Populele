// Ce qui suit la personne d'un appareil à l'autre, et comment réunir deux versions.
// SOURCE : écrit pour ce projet.
export const SYNC_KEYS = ['songs', 'hidden', 'lessons', 'best', 'last', 'settings', 'checked', 'rhythmBpm', 'lowG', 'drawing', 'message', 'click', 'accomp', 'mode'];

const list = (x) => (Array.isArray(x) ? x : []);
// « mine » gagne, mais rien de « theirs » n'est perdu : chansons, leçons et records s'ajoutent.
export function mergeData(mine, theirs) {
  const out = { ...theirs, ...mine };
  const songs = new Map([...list(theirs.songs), ...list(mine.songs)].filter((s) => s && s.id).map((s) => [s.id, s]));
  if (songs.size) out.songs = [...songs.values()];
  for (const k of ['lessons', 'hidden']) if (mine[k] || theirs[k]) out[k] = [...new Set([...list(theirs[k]), ...list(mine[k])])];
  if (mine.best || theirs.best) { out.best = { ...theirs.best }; for (const [k, v] of Object.entries(mine.best || {})) out.best[k] = Math.max(v, out.best[k] || 0); }
  return out;
}
