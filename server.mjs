// Serveur maison : sert l'app, gère les comptes et garde chansons et progrès.
// SOURCE : écrit pour ce projet. Node seul, sans dépendance.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomBytes, createHash, scrypt, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { fileURLToPath } from 'node:url';
import { SYNC_KEYS } from './js/merge.js';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const DATA = process.env.DATA_DIR || '/data';
const CODE = process.env.CODE || '';
if (CODE.length < 8) { console.error('Il faut une variable CODE d’au moins 8 caractères.'); process.exit(1); }
fs.mkdirSync(DATA, { recursive: true });

const hash = promisify(scrypt), sha = (s) => createHash('sha256').update(s).digest('hex');
const same = (a, b) => timingSafeEqual(Buffer.from(sha(a)), Buffer.from(sha(b)));
const YEAR = 365 * 864e5, WINDOW = 15 * 60e3, MAX_BODY = 2e6;

// ---------- Comptes : un fichier par personne ----------
const cleanName = (n) => (typeof n === 'string' ? n.normalize('NFC').trim().replace(/\s+/g, ' ') : '');
const fileOf = (name) => path.join(DATA, sha(name.toLowerCase()) + '.json');
const cache = new Map();
function load(name) {
  const f = fileOf(name);
  if (!cache.has(f)) { if (!fs.existsSync(f)) return null; cache.set(f, JSON.parse(fs.readFileSync(f, 'utf8'))); }
  return cache.get(f);
}
function save(u) {
  const f = fileOf(u.name);
  fs.writeFileSync(f + '.tmp', JSON.stringify(u), { mode: 0o600 });
  fs.renameSync(f + '.tmp', f); // jamais de fichier à moitié écrit
  cache.set(f, u);
}

// ---------- Essais ratés : 10 par adresse et 200 en tout par quart d'heure ----------
let fails = [];
const ipOf = (req) => req.headers['x-real-ip'] || req.socket.remoteAddress;
function blocked(req) {
  fails = fails.filter((f) => f.t > Date.now() - WINDOW);
  return fails.length >= 200 || fails.filter((f) => f.ip === ipOf(req)).length >= 10;
}

// ---------- Réponses ----------
class Refus extends Error { constructor(status, msg) { super(msg); this.status = status; } }
const json = (res, status, body, headers = {}) => { res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...headers }); res.end(JSON.stringify(body)); };
async function readBody(req) {
  // Ce type oblige le navigateur à refuser les envois venus d'un autre site.
  if (!/^application\/json/.test(req.headers['content-type'] || '')) throw new Refus(415, 'Format refusé.');
  const parts = []; let n = 0;
  for await (const c of req) { n += c.length; if (n > MAX_BODY) throw new Refus(413, 'Trop de données.'); parts.push(c); }
  let b; try { b = JSON.parse(Buffer.concat(parts)); } catch (e) { b = null; }
  if (!b || typeof b !== 'object') throw new Refus(400, 'Demande illisible.');
  return b;
}
function sessionOf(req) {
  const m = /(?:^|;\s*)populele=([\w-]+)\.([\w-]+)/.exec(req.headers.cookie || '');
  if (!m) return null;
  const u = load(Buffer.from(m[1], 'base64url').toString()), id = sha(m[2]);
  return u?.sessions.some((s) => s.id === id && s.exp > Date.now()) ? { u, id } : null;
}
function cookie(req, value, age) {
  const https = String(req.headers['x-forwarded-proto'] || '').startsWith('https');
  return { 'Set-Cookie': `populele=${value}; HttpOnly; SameSite=Lax; Max-Age=${age}${https ? '; Secure' : ''}` };
}
function open(req, res, u) {
  const token = randomBytes(32).toString('base64url');
  u.sessions = [...u.sessions.filter((s) => s.exp > Date.now()), { id: sha(token), exp: Date.now() + YEAR }].slice(-20);
  save(u);
  json(res, 200, { name: u.name }, cookie(req, Buffer.from(u.name).toString('base64url') + '.' + token, YEAR / 1000));
}

const api = {
  async 'POST login'(req, res) {
    const b = await readBody(req);
    if (blocked(req)) throw new Refus(429, 'Trop d’essais. Réessaie dans un quart d’heure.');
    const fail = { ip: ipOf(req), t: Date.now() };
    fails.push(fail); // compté avant le calcul, retiré si c'est bon
    const u = load(cleanName(b.name)), pass = String(b.password || '').slice(0, 200);
    const h = await hash(pass, u ? u.salt : 'personne', 64);
    if (!u || !timingSafeEqual(h, Buffer.from(u.hash, 'hex'))) throw new Refus(403, 'Prénom ou mot de passe incorrect.');
    fails = fails.filter((f) => f !== fail);
    open(req, res, u);
  },
  // Avec le code de la maison : crée un compte, ou change le mot de passe s'il existe déjà.
  async 'POST account'(req, res) {
    const b = await readBody(req), name = cleanName(b.name), pass = String(b.password || '');
    if (blocked(req)) throw new Refus(429, 'Trop d’essais. Réessaie dans un quart d’heure.');
    if (!same(String(b.code || ''), CODE)) { fails.push({ ip: ipOf(req), t: Date.now() }); throw new Refus(403, 'Le code de la maison n’est pas le bon.'); }
    if (!name || name.length > 30) throw new Refus(400, 'Écris un prénom.');
    if (pass.length < 8 || pass.length > 200) throw new Refus(400, 'Le mot de passe doit avoir au moins 8 caractères.');
    const salt = randomBytes(16).toString('hex'), h = (await hash(pass, salt, 64)).toString('hex');
    open(req, res, { name, rev: 0, data: {}, ...load(name), salt, hash: h, sessions: [] });
  },
  async 'POST logout'(req, res) {
    const s = sessionOf(req);
    if (s) { s.u.sessions = s.u.sessions.filter((x) => x.id !== s.id); save(s.u); }
    json(res, 200, {}, cookie(req, '', 0));
  },
  async 'GET data'(req, res) {
    const s = sessionOf(req);
    if (!s) throw new Refus(401, 'Connecte-toi.');
    json(res, 200, { name: s.u.name, rev: s.u.rev, data: s.u.data });
  },
  async 'PUT data'(req, res) {
    if (!sessionOf(req)) throw new Refus(401, 'Connecte-toi.');
    const b = await readBody(req), s = sessionOf(req);
    if (!s) throw new Refus(401, 'Connecte-toi.');
    // Un autre appareil a enregistré entre-temps : le téléphone fusionne puis renvoie.
    if (b.rev !== s.u.rev) return json(res, 409, { name: s.u.name, rev: s.u.rev, data: s.u.data });
    if (!b.data || typeof b.data !== 'object') throw new Refus(400, 'Demande illisible.');
    s.u.data = Object.fromEntries(SYNC_KEYS.filter((k) => Object.hasOwn(b.data, k)).map((k) => [k, b.data[k]]));
    s.u.rev++;
    save(s.u);
    json(res, 200, { rev: s.u.rev });
  },
};

// ---------- Fichiers de l'app ----------
const TYPES = { html: 'text/html; charset=utf-8', js: 'text/javascript; charset=utf-8', css: 'text/css; charset=utf-8', svg: 'image/svg+xml', png: 'image/png', webmanifest: 'application/manifest+json' };
const files = new Map();
const add = (f) => files.set('/' + f, { type: TYPES[f.split('.').pop()], body: fs.readFileSync(path.join(ROOT, f)) });
['index.html', 'manifest.webmanifest', 'sw.js', 'icon.svg', 'icon-180.png'].forEach(add);
for (const d of ['css', 'js']) for (const f of fs.readdirSync(path.join(ROOT, d))) add(d + '/' + f);
const index = files.get('/index.html');
index.body = Buffer.from(index.body.toString().replace('<head>', '<head>\n  <meta name="populele-comptes" content="oui">'));
files.set('/', index);

const server = http.createServer(async (req, res) => {
  res.setHeader('X-Content-Type-Options', 'nosniff');
  res.setHeader('X-Frame-Options', 'SAMEORIGIN');
  const p = req.url.split('?')[0];
  try {
    if (p.startsWith('/api/')) {
      const route = req.method + ' ' + p.slice(5);
      if (!Object.hasOwn(api, route)) throw new Refus(404, 'Inconnu.');
      return await api[route](req, res);
    }
    const f = files.get(p);
    if (!f || !['GET', 'HEAD'].includes(req.method)) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': f.type, 'Cache-Control': 'no-cache', 'Content-Length': f.body.length });
    res.end(req.method === 'HEAD' ? undefined : f.body);
  } catch (e) {
    if (!(e instanceof Refus)) console.error(e);
    if (res.headersSent) return res.destroy();
    json(res, e.status || 500, { error: e instanceof Refus ? e.message : 'Erreur du serveur.' }, e.status === 413 ? { Connection: 'close' } : {});
  }
});
server.listen(process.env.PORT || 80, () => console.log('Populele prêt sur le port ' + server.address().port));
for (const s of ['SIGTERM', 'SIGINT']) process.on(s, () => process.exit(0));
