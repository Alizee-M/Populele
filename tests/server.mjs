// Teste le serveur maison : comptes, sessions, conflits, limites. Usage : node tests/server.mjs
import { spawn } from 'node:child_process';
import { mkdtempSync, rmSync, readdirSync, readFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import http from 'node:http';
import { mergeData } from '../js/merge.js';
const dir = mkdtempSync(tmpdir() + '/pop-'), port = 8197, U = `http://127.0.0.1:${port}/`;
let fail = 0, proc;
const ok = (c, m) => { if (!c) { fail++; console.error('ÉCHEC', m); } };
const boot = () => new Promise((r) => { proc = spawn(process.execPath, ['server.mjs'], { cwd: new URL('..', import.meta.url).pathname, env: { ...process.env, PORT: port, DATA_DIR: dir, CODE: 'code-maison' } }); proc.stdout.once('data', r); proc.stderr.pipe(process.stderr); });
const stop = () => new Promise((r) => { proc.once('exit', r); proc.kill(); });
const call = async (m, p, body, { cookie, ip = '1', type = 'application/json' } = {}) => {
  const r = await fetch(U + p, { method: m, headers: { 'x-real-ip': ip, 'x-forwarded-proto': 'https', ...(body ? { 'content-type': type } : {}), ...(cookie ? { cookie } : {}) }, body: body && (typeof body === 'string' ? body : JSON.stringify(body)) });
  const t = await r.text(); let j = null; try { j = JSON.parse(t); } catch (e) { /* page */ }
  return { s: r.status, j, t, set: r.headers.get('set-cookie') || '', cookie: (r.headers.get('set-cookie') || '').split(';')[0] };
};
const raw = (path) => new Promise((r) => http.get({ port, path, host: '127.0.0.1' }, (x) => { x.resume(); r(x.statusCode); }));
try {
  await boot();
  ok((await call('GET', '')).t.includes('populele-comptes'), 'page avec comptes');
  for (const p of ['/server.mjs', '/../server.mjs', '/js/../server.mjs', '/js/%2e%2e/server.mjs', '/data']) ok(await raw(p) === 404, 'fichier interdit ' + p);
  ok((await call('GET', 'api/data')).s === 401 && (await call('PUT', 'api/data', { rev: 0, data: {} })).s === 401, 'données fermées');
  ok((await call('GET', 'api/constructor')).s === 404, 'route inconnue');
  ok((await call('POST', 'api/account', { name: 'Léa', password: 'motdepasse', code: 'faux' })).s === 403, 'mauvais code');
  ok((await call('POST', 'api/account', { name: 'Léa', password: 'court', code: 'code-maison' })).s === 400, 'mot de passe court');
  const a = await call('POST', 'api/account', { name: ' Léa ', password: 'motdepasse', code: 'code-maison' });
  ok(a.s === 200 && /HttpOnly/.test(a.set) && /Secure/.test(a.set) && /SameSite=Lax/.test(a.set), 'compte créé');
  ok((await call('POST', 'api/login', '{"name":"Léa","password":"motdepasse"}', { type: 'text/plain' })).s === 415, 'envoi d’un autre site refusé');
  ok((await call('POST', 'api/login', 'null')).s === 400 && (await call('POST', 'api/login', '{')).s === 400, 'demande abîmée');
  const b = await call('POST', 'api/login', { name: 'léa', password: 'motdepasse' });
  ok(b.s === 200 && b.cookie !== a.cookie, 'connexion sans la majuscule');
  const p1 = await call('PUT', 'api/data', { rev: 0, data: { lessons: ['do'], autre: 1 } }, { cookie: a.cookie });
  ok(p1.s === 200 && p1.j.rev === 1, 'enregistré');
  const c = await call('PUT', 'api/data', { rev: 0, data: {} }, { cookie: b.cookie });
  ok(c.s === 409 && c.j.data.lessons[0] === 'do' && !('autre' in c.j.data), 'conflit signalé, clé inconnue ignorée');
  const z = await call('POST', 'api/account', { name: 'Zoé', password: 'motdepasse2', code: 'code-maison' });
  ok(!(await call('GET', 'api/data', null, { cookie: z.cookie })).j.data.lessons, 'comptes séparés');
  ok((await call('GET', 'api/data', null, { cookie: 'populele=' + a.cookie.split('=')[1].split('.')[0] + '.' + z.cookie.split('.')[1] })).s === 401, 'jeton d’une autre personne');
  ok((await call('PUT', 'api/data', { rev: 1, data: { message: 'x'.repeat(2.1e6) } }, { cookie: a.cookie }).catch(() => ({ s: 413 }))).s === 413, 'trop gros');
  await stop(); await boot();
  ok((await call('GET', 'api/data', null, { cookie: a.cookie })).j.rev === 1, 'gardé après redémarrage');
  const n = await call('POST', 'api/account', { name: 'Léa', password: 'nouveaumot', code: 'code-maison' });
  ok((await call('GET', 'api/data', null, { cookie: a.cookie })).s === 401 && (await call('GET', 'api/data', null, { cookie: n.cookie })).j.rev === 1, 'mot de passe changé, données gardées');
  await call('POST', 'api/logout', {}, { cookie: n.cookie });
  ok((await call('GET', 'api/data', null, { cookie: n.cookie })).s === 401, 'déconnexion');
  ok(!readdirSync(dir).some((f) => /motdepasse|nouveaumot|code-maison/.test(readFileSync(dir + '/' + f, 'utf8'))), 'aucun mot de passe en clair');
  const tries = await Promise.all(Array.from({ length: 14 }, () => call('POST', 'api/login', { name: 'Léa', password: 'non' }, { ip: '9' })));
  ok(tries.filter((t) => t.s === 403).length === 10 && tries.filter((t) => t.s === 429).length === 4, 'essais limités');
  ok((await call('POST', 'api/login', { name: 'Léa', password: 'nouveaumot' }, { ip: '2' })).s === 200, 'les autres entrent toujours');
  const m = mergeData({ songs: [{ id: 'a', bpm: 2 }], best: { x: 3 }, lessons: ['1'] }, { songs: [{ id: 'a', bpm: 1 }, { id: 'b' }], best: { x: 5, y: 1 }, lessons: ['2'] });
  ok(m.songs.length === 2 && m.songs[0].bpm === 2 && m.best.x === 5 && m.best.y === 1 && m.lessons.length === 2, 'fusion');
} catch (e) { fail++; console.error(e); }
await stop(); rmSync(dir, { recursive: true });
console.log(fail ? fail + ' échec(s)' : 'Serveur : tous les tests passent');
process.exit(fail ? 1 : 0);
