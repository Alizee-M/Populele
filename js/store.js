// Stockage sur le téléphone, et copie sur le serveur maison quand il y en a un.
// Sans serveur (GitHub Pages), tout reste sur le téléphone. SOURCE : écrit pour ce projet.
import { SYNC_KEYS, mergeData } from './merge.js';

const P = 'populele.';
const read = (key, def) => { try { const v = localStorage.getItem(P + key); return v ? JSON.parse(v) : def; } catch (e) { return def; } };
const write = (key, val) => { try { localStorage.setItem(P + key, JSON.stringify(val)); } catch (e) { /* stockage indisponible */ } };

export const hasServer = !!document.querySelector('meta[name="populele-comptes"]');
export const account = { name: null, needLogin: false, onMerge: null };

const all = () => Object.fromEntries(SYNC_KEYS.map((k) => [k, read(k)]).filter(([, v]) => v !== undefined));
const putAll = (d) => { for (const k of SYNC_KEYS) if (d[k] === undefined) localStorage.removeItem(P + k); else write(k, d[k]); };
const wipe = () => { putAll({}); for (const k of ['owner', 'rev', 'dirty']) localStorage.removeItem(P + k); };

async function call(method, route, body, extra) {
  const r = await fetch('api/' + route, { method, headers: body ? { 'Content-Type': 'application/json' } : {}, body: body && JSON.stringify(body), ...extra });
  return { status: r.status, body: await r.json() };
}

let timer = null, busy = null;
export const store = {
  get: read,
  set(key, val) {
    const changed = JSON.stringify(read(key)) !== JSON.stringify(val);
    write(key, val);
    if (!hasServer || !changed || !SYNC_KEYS.includes(key)) return;
    write('dirty', Date.now() + Math.random());
    clearTimeout(timer);
    timer = setTimeout(push, 1500);
  },
};

// Envoie ce qui a changé. Renvoie true quand le serveur est à jour.
export function push() { clearTimeout(timer); return (busy = (busy || Promise.resolve()).then(send, send)); }
async function send() {
  if (!hasServer || !account.name) return false;
  try {
    for (let i = 0; i < 4 && read('dirty'); i++) {
      const mark = read('dirty'), r = await call('PUT', 'data', { rev: read('rev', 0), data: all() });
      if (r.status === 200) { write('rev', r.body.rev); if (read('dirty') === mark) localStorage.removeItem(P + 'dirty'); }
      else if (r.status === 409) { putAll(mergeData(all(), r.body.data)); write('rev', r.body.rev); account.onMerge?.(); }
      else { if (r.status === 401) account.needLogin = true; return false; }
    }
    return !read('dirty');
  } catch (e) { return false; } // pas de réseau : on réessaiera
}

// Au démarrage, avant d'afficher quoi que ce soit.
async function start() {
  if (!hasServer) return;
  account.name = read('owner', null);
  let r;
  try { r = await call('GET', 'data', null, { signal: AbortSignal.timeout(5000) }); } catch (e) { r = { status: 0 }; }
  if (r.status !== 200) { account.needLogin = r.status === 401 || !account.name; return; } // hors ligne : on continue avec la copie du téléphone
  const { name, rev, data } = r.body;
  if (account.name && account.name !== name) wipe();
  if (read('dirty') || (!read('owner') && Object.keys(all()).length)) { putAll(mergeData(all(), data)); write('dirty', Date.now()); } else putAll(data);
  account.name = name; write('owner', name); write('rev', rev);
  if (read('dirty')) push();
}
export const login = (form) => call('POST', form.code === undefined ? 'login' : 'account', form);
// Refuse de sortir (false) tant que tout n'est pas enregistré, sauf si on force.
export async function logout(force) {
  if (read('dirty') && !(await push()) && !force) return false;
  await call('POST', 'logout', {});
  wipe();
  return true;
}
if (hasServer) {
  addEventListener('online', push);
  document.addEventListener('visibilitychange', push);
}
await start();
