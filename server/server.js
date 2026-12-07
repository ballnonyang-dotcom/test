// ห้วงประภาคารมืด — เซิร์ฟเวอร์ออนไลน์ (Node.js 18+, ไลบรารีเดียว: ws)
// หน้าที่: เสิร์ฟไฟล์เกม · บัญชีผู้เล่น · เซฟบนเซิร์ฟเวอร์ · ตำแหน่งผู้เล่น · แชต/กระซิบ · ปาร์ตี้ · บอสโลกที่ตีร่วมกัน · อันดับ
'use strict';
const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { WebSocketServer } = require('ws');

const PORT = +process.env.PORT || 3000;
const PUBLIC = path.resolve(__dirname, '..', 'public');
const DATA = path.resolve(process.env.DATA_DIR || path.join(__dirname, '..', 'data'));
const ACC_DIR = path.join(DATA, 'accounts');
fs.mkdirSync(ACC_DIR, { recursive: true });

// ---------- ไฟล์คงที่ ----------
const MIME = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json; charset=utf-8', '.png': 'image/png', '.jpg': 'image/jpeg', '.jpeg': 'image/jpeg', '.css': 'text/css; charset=utf-8', '.svg': 'image/svg+xml', '.ico': 'image/x-icon' };
const server = http.createServer((req, res) => {
  const url = new URL(req.url, 'http://x');
  if (url.pathname === '/healthz') { res.writeHead(200, { 'content-type': 'text/plain' }); return res.end('ok'); }
  if (url.pathname === '/api/status') { res.writeHead(200, { 'content-type': 'application/json' }); return res.end(JSON.stringify({ online: clients.size, bosses: Object.keys(bosses).length, listings: market.count() })); }
  let p = decodeURIComponent(url.pathname); if (p === '/') p = '/index.html';
  const file = path.resolve(PUBLIC, '.' + p);
  if (!file.startsWith(PUBLIC + path.sep)) { res.writeHead(403); return res.end(); }
  fs.stat(file, (err, st) => {
    if (err || !st.isFile()) { res.writeHead(404); return res.end('not found'); }
    const ext = path.extname(file).toLowerCase();
    res.writeHead(200, { 'content-type': MIME[ext] || 'application/octet-stream', 'cache-control': ext === '.png' ? 'public, max-age=86400' : 'no-cache', 'x-content-type-options': 'nosniff' });
    fs.createReadStream(file).pipe(res);
  });
});

// ---------- บัญชี ----------
const nameKey = n => n.normalize('NFC').toLowerCase();
const accFile = k => path.join(ACC_DIR, crypto.createHash('sha1').update(k).digest('hex') + '.json');
function loadAcc(k) { try { return JSON.parse(fs.readFileSync(accFile(k), 'utf8')); } catch (e) { return null; } }
const writing = new Map();
function saveAcc(a) { // เขียนแบบไฟล์ชั่วคราวแล้วเปลี่ยนชื่อ กันไฟล์เสียตอนเซิร์ฟเวอร์ดับ
  const f = accFile(a.key), tmp = f + '.tmp';
  if (writing.get(a.key)) { writing.set(a.key, 2); return; } writing.set(a.key, 1);
  fs.writeFile(tmp, JSON.stringify(a), e => { if (!e) fs.rename(tmp, f, () => {}); const again = writing.get(a.key) === 2; writing.delete(a.key); if (again) saveAcc(a); });
}
function hashPass(pass, salt) { return crypto.scryptSync(pass, salt, 32).toString('hex'); }
function checkPass(a, pass) { const h = Buffer.from(hashPass(pass, a.salt), 'hex'), s = Buffer.from(a.hash, 'hex'); return h.length === s.length && crypto.timingSafeEqual(h, s); }
const validName = n => typeof n === 'string' && /^[\p{L}\p{M}\p{N}_ .-]{2,16}$/u.test(n.trim()) && n.trim() === n;

// ---------- บัญชี Game Master: [GM] Entity of Code / Administrator ----------
const GM_LOGIN_ID = 'admin';
// รหัสเข้า GM: ตั้งผ่านตัวแปรสภาพแวดล้อม GM_PASS (ห้ามฝังรหัสไว้ในโค้ตหรือไฟล์ฝั่งผู้เล่น)
// ถ้าไม่ได้ตั้ง เซิร์ฟเวอร์จะสุ่มรหัสให้ครั้งนี้และพิมพ์ลง log ตอนเริ่มระบบ
const GM_LOGIN_PASS = (process.env.GM_PASS && process.env.GM_PASS.length >= 8) ? process.env.GM_PASS : crypto.randomBytes(9).toString('base64url');
if (!process.env.GM_PASS) console.log('[GM] ยังไม่ได้ตั้ง GM_PASS · รหัส GM ชั่วคราวรอบนี้ = ' + GM_LOGIN_PASS);
const GM_IGN = '[GM]';
const JAIL_POS = { x: 18 * 32, y: 36.5 * 32 };
const TOWN_POS = { x: 21 * 32, y: 55 * 32 };
const GM_QUOTES = [
  'ระบบกำลังจับตาดูคุณอยู่... แต่ไม่ต้องเกร็ง วันนี้ผมแค่แวะมาแจกบัฟ',
  'บั๊กของเกมยังพอซ่อมได้ แต่เจตนาโกงซ่อมไม่ได้นะครับ เชิญพักผ่อนในห้องขังได้เลย',
];
const isGM = c => !!(c && c.acc && c.acc.gm);
const canSee = (viewer, target) => !target.vanish || isGM(viewer);
function broadcastVis(m, target, except) {
  const s = JSON.stringify(m);
  for (const o of clients.values()) if (o.acc && o !== except && o.ws.readyState === 1 && canSee(o, target)) o.ws.send(s);
}
function gmAnnounce(text, sub, dur) {
  broadcast({ t: 'gm_announce', sky: 'gold', red: true, text, sub: sub || '', dur: dur || 8.5 });
}

// อันดับ: เก็บสรุปทุกบัญชีไว้ในหน่วยความจำ
const board = new Map(); // key -> {name, lv, xp, cls}
for (const f of fs.readdirSync(ACC_DIR)) if (f.endsWith('.json')) { try { const a = JSON.parse(fs.readFileSync(path.join(ACC_DIR, f), 'utf8')); if (a.save) board.set(a.key, summary(a)); } catch (e) { } }
function summary(a) { const p = (a.save && a.save.p) || {}; return { name: a.name, lv: +p.lv || 1, xp: +p.xp || 0, cls: String(p.cls || 'novice').slice(0, 12), kills: Object.values(p.kills || {}).reduce((s, v) => s + (+v || 0), 0) }; }
function topList() { return [...board.values()].sort((a, b) => b.lv - a.lv || b.xp - a.xp).slice(0, 20); }

// ---------- บอสโลก (HP ร่วมกันทั้งเซิร์ฟเวอร์) ----------
const BOSS_RESPAWN = 90, BOSS_HEAL_IDLE = 30;
const bosses = {}; // zone -> {hp, max, alive, rt, contrib: Map(id->dmg), lastHit, dirty}
function bossState(z, b) { return { t: 'boss', z, hp: Math.max(0, Math.round(b.hp)), max: b.max, alive: b.alive }; }

// ---------- การเชื่อมต่อ ----------
const clients = new Map(); // id -> client
let nextId = 1;
const parties = new Map(); // partyId -> Set(clientId)
let nextParty = 1;
const wss = new WebSocketServer({ server, maxPayload: 400 * 1024 });

function send(c, m) { if (c.ws.readyState === 1) c.ws.send(JSON.stringify(m)); }
function broadcast(m, except) { const s = JSON.stringify(m); for (const c of clients.values()) if (c.acc && c !== except && c.ws.readyState === 1) c.ws.send(s); }
function sys(text, color) { broadcast({ t: 'chat', sys: 1, text, color: color || '#c8a8ff' }); }
function byName(n) { const k = nameKey(String(n || '')); for (const c of clients.values()) if (c.acc && c.acc.key === k) return c; return null; }
const num = (v, lo, hi, d = 0) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const str = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f]/g, '').slice(0, n);

// ---------- ตลาดกลาง ----------
const market = require('./market')({ clients, loadAcc, saveAcc, send, DATA });
const trade = require('./trade')({ clients, send, sanitizeItem: market.sanitizeItem, addMail: market.addMail });

const MAX_PARTY = 4, INVITE_TTL = 60000;
const partyLead = new Map(); // partyId -> clientId ของหัวหน้าปาร์ตี้
function partyOf(c) { return c.party ? parties.get(c.party) : null; }
function isLeader(c) { return !!c.party && partyLead.get(c.party) === c.id; }
function partySay(pid, text, color) { const s = parties.get(pid); if (!s) return; for (const id of s) { const o = clients.get(id); if (o) send(o, { t: 'chat', sys: 1, text, color: color || '#7aff9a' }); } }
function partyInfo(pid) { const s = parties.get(pid); if (!s) return; const lead = partyLead.get(pid) || 0; const members = [...s].map(id => clients.get(id)).filter(Boolean).map(m => ({ id: m.id, name: m.acc.name, lv: m.st.lv, hp: m.st.hp, cls: m.st.cls, lead: m.id === lead ? 1 : 0 })); for (const id of s) { const m = clients.get(id); if (m) send(m, { t: 'party', pid, lead, members }); } }
function dropParty(pid, text) { const s = parties.get(pid); if (!s) return; for (const id of s) { const m = clients.get(id); if (m) { m.party = null; send(m, { t: 'party', pid: 0, lead: 0, members: [] }); if (text) send(m, { t: 'chat', sys: 1, text, color: '#ffaa6a' }); } } parties.delete(pid); partyLead.delete(pid); }
function leaveParty(c) {
  const s = partyOf(c); if (!s) return; const pid = c.party, wasLead = isLeader(c);
  s.delete(c.id); c.party = null; send(c, { t: 'party', pid: 0, lead: 0, members: [] });
  if (s.size <= 1) return dropParty(pid, 'ปาร์ตี้ถูกยุบ (เหลือสมาชิกคนเดียว)');
  if (wasLead) { const nid = s.values().next().value, n = clients.get(nid); partyLead.set(pid, nid); partySay(pid, '👑 ' + (n && n.acc ? n.acc.name : '?') + ' เป็นหัวหน้าปาร์ตี้คนใหม่', '#ffd84a'); }
  partyInfo(pid);
}

wss.on('connection', (ws, req) => {
  const c = { id: nextId++, ws, acc: null, vanish: false, st: { x: 0, y: 0, d: 1, a: 'idle', lv: 1, look: 'novice', cls: 'novice', hp: 100, gm: 0, vanish: 0, ping: 15, jailed: 0, muted: 0 }, chatT: 0, msgs: 0, party: null, invite: null, alive: true };
  clients.set(c.id, c);
  ws.on('pong', () => { c.alive = true; });
  ws.on('message', raw => {
    if (++c.msgs > 120) return; // จำกัด ~120 ข้อความ/วินาที
    let m; try { m = JSON.parse(raw); } catch (e) { return; }
    if (!m || typeof m.t !== 'string') return;
    try { handle(c, m); } catch (e) { console.error('handle', m.t, e.message); }
  });
  ws.on('close', () => {
    clients.delete(c.id);
    if (c.acc) { trade.onLeave(c); leaveParty(c); broadcastVis({ t: 'left', id: c.id }, c); if (!c.vanish) sys(c.acc.name + ' ออกจากเกม', '#8a9aaa'); }
  });
});

function welcome(c, acc, fresh) {
  if (acc.banned && !acc.gm) return send(c, { t: 'err', why: '🔨 บัญชีนี้ถูกระงับถาวรโดย [GM] (' + (acc.banReason || 'ละเมิดกฎเซิร์ฟเวอร์') + ')' });
  const old = byName(acc.name) || [...clients.values()].find(o => o.acc && o.acc.key === acc.key && o !== c);
  if (old && old !== c) { send(old, { t: 'kicked', why: 'บัญชีนี้เข้าสู่ระบบจากที่อื่น' }); old.ws.close(); }
  c.acc = acc; acc.token = crypto.randomBytes(24).toString('hex'); acc.lastLogin = Date.now(); saveAcc(acc);
  if (acc.gm) {
    c.st.lv = 999; c.st.look = 'gm'; c.st.cls = 'gm'; c.st.hp = 100; c.st.gm = 1; c.st.vanish = c.vanish ? 1 : 0;
  } else {
    c.st.gm = 0; c.st.vanish = 0;
    c.st.jailed = acc.jailed ? 1 : 0;
    c.st.muted = (acc.mutedUntil && acc.mutedUntil > Date.now()) ? 1 : 0;
  }
  const others = [...clients.values()].filter(o => o.acc && o !== c && canSee(c, o)).map(o => ({ id: o.id, name: o.acc.name, ...o.st }));
  const bs = Object.entries(bosses).map(([z, b]) => bossState(+z, b));
  send(c, { t: 'welcome', id: c.id, name: acc.name, token: acc.token, fresh, save: acc.save || null, others, bosses: bs, top: topList(), gm: !!acc.gm, jailed: !!acc.jailed, jailReason: acc.jailReason || '', mutedUntil: acc.mutedUntil || 0 });
  market.onLogin(c);
  broadcastVis({ t: 'joined', id: c.id, name: acc.name, ...c.st }, c, c);
  if (acc.gm) {
    gmAnnounce('⚡ ท้องฟ้าเหนือเมืองหลักแปรเปลี่ยนเป็นสีทอง... [GM] Entity of Code / Administrator ปรากฏตัวแล้ว!', GM_QUOTES[0], 8.5);
  } else {
    sys(acc.name + ' เข้าสู่ห้วงประภาคาร' + (fresh ? ' (ผู้เล่นใหม่)' : ''), '#8fd0ff');
    if (acc.jailed) send(c, { t: 'gm_jail', jailed: 1, x: JAIL_POS.x, y: JAIL_POS.y, reason: acc.jailReason || 'ทำผิดกฎเซิร์ฟเวอร์' });
  }
}

function handle(c, m) {
  // --- ก่อนเข้าสู่ระบบ ---
  if (!c.acc) {
    if (m.t === 'login') {
      const name = str(m.name, 16).trim(), pass = String(m.pass || '');
      const key = nameKey(name);
      if (key === GM_LOGIN_ID || key === nameKey(GM_IGN)) {
        const pa = Buffer.from(pass), pb = Buffer.from(GM_LOGIN_PASS);
        if (pa.length !== pb.length || !crypto.timingSafeEqual(pa, pb)) return send(c, { t: 'err', why: 'รหัสผ่านผู้ดูแลระบบ (GM) ไม่ถูกต้อง' });
        let acc = loadAcc(GM_LOGIN_ID);
        const salt = (acc && acc.salt) || crypto.randomBytes(16).toString('hex');
        if (!acc) acc = { key: GM_LOGIN_ID, name: GM_IGN, gm: true, salt, hash: hashPass(GM_LOGIN_PASS, salt), created: Date.now(), save: null };
        else { acc.gm = true; acc.name = GM_IGN; acc.banned = false; acc.jailed = false; acc.mutedUntil = 0; }
        return welcome(c, acc, false);
      }
      if (!validName(name)) return send(c, { t: 'err', why: 'ชื่อต้องยาว 2–16 ตัว (ตัวอักษร ตัวเลข _ . - ช่องว่าง)' });
      if (pass.length < 4 || pass.length > 64) return send(c, { t: 'err', why: 'รหัสผ่านต้องยาว 4–64 ตัว' });
      let acc = loadAcc(key);
      if (!acc) { const salt = crypto.randomBytes(16).toString('hex'); acc = { key, name, salt, hash: hashPass(pass, salt), created: Date.now(), save: null }; return welcome(c, acc, true); }
      if (acc.banned) return send(c, { t: 'err', why: '🔨 บัญชีนี้ถูกระงับถาวรโดย [GM] (' + (acc.banReason || 'ละเมิดกฎเซิร์ฟเวอร์') + ')' });
      if (!checkPass(acc, pass)) return send(c, { t: 'err', why: 'รหัสผ่านไม่ถูกต้อง (ชื่อนี้มีผู้ใช้แล้ว)' });
      return welcome(c, acc, false);
    }
    if (m.t === 'resume') {
      let k = nameKey(str(m.name, 16));
      if (k === nameKey(GM_IGN)) k = GM_LOGIN_ID;
      const acc = loadAcc(k); if (!acc || !acc.token || typeof m.token !== 'string' || m.token.length !== acc.token.length || !crypto.timingSafeEqual(Buffer.from(m.token), Buffer.from(acc.token))) return send(c, { t: 'err', why: 'เซสชันหมดอายุ กรุณาเข้าสู่ระบบใหม่', resume: 1 });
      if (acc.banned && !acc.gm) return send(c, { t: 'err', why: '🔨 บัญชีนี้ถูกระงับถาวรโดย [GM]', resume: 1 });
      return welcome(c, acc, false);
    }
    return;
  }
  if (m.t.indexOf('mk_') === 0) return market.handle(c, m); // ตลาดกลาง
  if (m.t.indexOf('tr_') === 0) return trade.handle(c, m); // แลกเปลี่ยน (Trade)
  const me = c.acc.name;
  switch (m.t) {
    case 'ping': {
      send(c, { t: 'pong', ts: m.ts }); break; }
    case 'st': { // สถานะตัวละคร ~8 ครั้ง/วินาที
      const s = c.st;
      let sx = num(m.x, 0, 6000), sy = num(m.y, 0, 4000);
      if (c.acc.jailed && !c.acc.gm) { sx = num(sx, 13 * 32, 23 * 32, JAIL_POS.x); sy = num(sy, 35 * 32, 38.5 * 32, JAIL_POS.y); }
      s.x = sx; s.y = sy; s.d = m.d < 0 ? -1 : 1; s.a = str(m.a, 8) || 'idle'; s.k = m.k == null ? null : num(m.k, 0, 1);
      s.lv = c.acc.gm ? 999 : (num(m.lv, 1, 50, 1) | 0);
      s.look = c.acc.gm ? 'gm' : str(m.look, 16);
      s.cls = c.acc.gm ? 'gm' : str(m.cls, 16);
      s.hp = c.acc.gm ? 100 : (num(m.hp, 0, 100) | 0);
      s.gm = c.acc.gm ? 1 : 0; s.vanish = c.vanish ? 1 : 0;
      s.ping = num(m.ping, 0, 9999, s.ping || 15) | 0;
      s.jailed = c.acc.jailed ? 1 : 0;
      s.muted = (c.acc.mutedUntil && c.acc.mutedUntil > Date.now()) ? 1 : 0;
      c.dirty = true; break; }
    case 'fx': // เอฟเฟกต์สกิลให้ผู้เล่นอื่นเห็น (รองรับ pixelfx id)
      broadcastVis({ t: 'fx', id: c.id, k: str(m.k, 40), fx: str(m.fx, 40), dur: num(m.dur, 0, 6, 0), el: str(m.el, 8), x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), s: num(m.s, .2, 3, 1), rot: num(m.rot, -7, 7), flip: m.flip ? 1 : 0 }, c, c); break;
    case 'pj':
      broadcastVis({ t: 'pj', id: c.id, x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), vx: num(m.vx, -2000, 2000), vy: num(m.vy, -2000, 2000), el: str(m.el, 8), r: num(m.r, 2, 30, 8), life: num(m.life, .1, 3, 1), fx: str(m.fx, 40) }, c, c); break;
    case 'chat': {
      const now = Date.now(); if (!isGM(c) && now - c.chatT < 600) return send(c, { t: 'chat', sys: 1, text: 'พิมพ์เร็วเกินไป', color: '#ff8a8a' }); c.chatT = now;
      const text = str(m.text, 140).trim(); if (!text) return;
      if (text.startsWith('/')) return command(c, text);
      if (!isGM(c) && c.acc.mutedUntil && c.acc.mutedUntil > now) {
        const rem = Math.ceil((c.acc.mutedUntil - now) / 1000);
        return send(c, { t: 'chat', sys: 1, text: '🔇 คุณถูก [ผนึกวาจา] เหลือเวลาอีก ' + rem + ' วินาที', color: '#ff7a7a' });
      }
      broadcast({ t: 'chat', name: me, text, ch: isGM(c) ? 'gm' : 'all', gm: isGM(c) ? 1 : 0 }); break; }
    case 'save': {
      const raw = JSON.stringify(m.save || null); if (raw.length > 350000 || !m.save || typeof m.save !== 'object' || !m.save.p) return;
      c.acc.save = m.save; c.acc.save.p.name = me; c.acc.savedAt = Date.now(); saveAcc(c.acc);
      if (!c.acc.gm) board.set(c.acc.key, summary(c.acc));
      send(c, { t: 'saved' }); break; }
    case 'top': send(c, { t: 'top', top: topList(), online: [...clients.values()].filter(o => o.acc && canSee(c, o)).map(o => ({ id: o.id, name: o.acc.name, lv: o.st.lv, cls: o.st.cls, ping: o.st.ping, jailed: o.st.jailed, muted: o.st.muted, gm: o.st.gm })) }); break;
    // --- บอสโลก ---
    case 'bspawn': { // ลูกข่ายรายงานค่า HP สูงสุดของบอสโซนนี้ (คำนวณด้วยสูตรเดียวกันทุกเครื่อง)
      const z = num(m.z, 0, 99) | 0; if (!bosses[z]) bosses[z] = { hp: num(m.max, 1, 5e7, 1000), max: num(m.max, 1, 5e7, 1000), alive: true, rt: 0, contrib: new Map(), lastHit: 0 };
      send(c, bossState(z, bosses[z])); break; }
    case 'bd': {
      const z = num(m.z, 0, 99) | 0, b = bosses[z]; if (!b || !b.alive) return;
      const d = num(m.d, 0, b.max * .2); b.hp -= d; b.lastHit = Date.now(); b.contrib.set(c.id, (b.contrib.get(c.id) || 0) + d); b.dirty = true;
      if (b.hp <= 0) { b.alive = false; b.hp = 0; b.rt = BOSS_RESPAWN; b.dirty = false;
        const ids = [...b.contrib.keys()].filter(id => clients.has(id)), names = ids.map(id => clients.get(id).acc.name);
        broadcast({ ...bossState(z, b), dead: 1, killers: ids }); sys('⚔ ' + names.join(', ') + ' ล้ม ' + str(m.name || 'บอส', 40) + ' สำเร็จ!', '#ffd84a'); }
      break; }
    // --- ปาร์ตี้ ---
    case 'kill': { // แบ่ง XP ให้สมาชิกปาร์ตี้
      const s = partyOf(c); if (!s) return; const xp = num(m.xp, 0, 5e6) | 0;
      for (const id of s) if (id !== c.id) { const o = clients.get(id); if (o) send(o, { t: 'pxp', xp: Math.round(xp * .5), x: num(m.x, 0, 6000), y: num(m.y, 0, 4000), from: me }); }
      break; }
  }
}

function command(c, text) {
  const [cmd, ...rest] = text.split(/\s+/), arg = rest.join(' '), me = c.acc.name;
  const say = (t, col) => send(c, { t: 'chat', sys: 1, text: t, color: col || '#c8a8ff' });
  switch (cmd.toLowerCase()) {
    case '/w': case '/whisper': { const [to, ...msg] = rest; const o = byName(to); if (!o) return say('ไม่พบผู้เล่น ' + (to || '')); const t = msg.join(' ').slice(0, 140); if (!t) return;
      send(o, { t: 'chat', name: me, text: t, ch: 'w' }); send(c, { t: 'chat', name: '→ ' + o.acc.name, text: t, ch: 'w' }); return; }
    case '/invite': {
      if (c.acc.jailed) return say('อยู่ในคุกไร้กาลเวลา ไม่สามารถชวนปาร์ตี้ได้', '#ff7a7a');
      if (!arg) return say('ใช้: /invite ชื่อผู้เล่น', '#ffd84a');
      const o = byName(arg); if (!o || o === c || (o.vanish && !isGM(c))) return say('ไม่พบผู้เล่น ' + arg);
      if (c.party && !isLeader(c)) return say('เฉพาะหัวหน้าปาร์ตี้เท่านั้นที่ชวนคนได้', '#ff9a6a');
      if (partyOf(c) && partyOf(c).size >= MAX_PARTY) return say('ปาร์ตี้เต็มแล้ว (' + MAX_PARTY + ' คน)');
      if (o.acc.jailed) return say(o.acc.name + ' อยู่ในคุก ชวนไม่ได้');
      if (o.party && o.party === c.party) return say(o.acc.name + ' อยู่ในปาร์ตี้นี้แล้ว');
      if (o.party) return say(o.acc.name + ' อยู่ในปาร์ตี้อื่นอยู่');
      if (o.invite && o.invite.from === c.id && Date.now() - o.invite.at < 5000) return say('เพิ่งส่งคำชวนไป รอสักครู่', '#ffd84a');
      o.invite = { from: c.id, at: Date.now() };
      send(o, { t: 'party_invite', from: me, ttl: INVITE_TTL / 1000 });
      send(o, { t: 'chat', sys: 1, text: me + ' ชวนเข้าปาร์ตี้ · พิมพ์ /accept เพื่อเข้าร่วม หรือ /decline เพื่อปฏิเสธ (หมดอายุใน 60 วินาที)', color: '#7aff9a' });
      return say('ส่งคำชวนถึง ' + o.acc.name + ' แล้ว'); }
    case '/accept': {
      const inv = c.invite, host = inv && clients.get(inv.from); c.invite = null;
      if (!inv || !host || !host.acc || Date.now() - inv.at > INVITE_TTL) return say('ไม่มีคำชวน หรือคำชวนหมดอายุแล้ว');
      if (c.acc.jailed) return say('อยู่ในคุกไร้กาลเวลา เข้าปาร์ตี้ไม่ได้', '#ff7a7a');
      if (c.party && c.party === host.party) return say('คุณอยู่ในปาร์ตี้นี้แล้ว');
      if (host.party && !isLeader(host)) return say('ผู้ชวนไม่ใช่หัวหน้าปาร์ตี้แล้ว คำชวนใช้ไม่ได้');
      if (host.party && parties.get(host.party).size >= MAX_PARTY) return say('ปาร์ตี้เต็มแล้ว');
      leaveParty(c);
      if (!host.party) { host.party = nextParty++; parties.set(host.party, new Set([host.id])); partyLead.set(host.party, host.id); }
      const s = parties.get(host.party); s.add(c.id); c.party = host.party; partyInfo(host.party);
      return partySay(host.party, me + ' เข้าร่วมปาร์ตี้ (' + s.size + '/' + MAX_PARTY + ')'); }
    case '/decline': {
      const inv = c.invite; c.invite = null; if (!inv) return say('ไม่มีคำชวนค้างอยู่');
      const host = clients.get(inv.from); if (host) send(host, { t: 'chat', sys: 1, text: me + ' ปฏิเสธคำชวนเข้าปาร์ตี้', color: '#ffaa6a' });
      return say('ปฏิเสธคำชวนแล้ว'); }
    case '/leave': if (!partyOf(c)) return say('ไม่ได้อยู่ในปาร์ตี้'); leaveParty(c); return say('ออกจากปาร์ตี้แล้ว');
    case '/kick': {
      if (!partyOf(c)) return say('ไม่ได้อยู่ในปาร์ตี้'); if (!isLeader(c)) return say('เฉพาะหัวหน้าปาร์ตี้เท่านั้น', '#ff9a6a');
      const o = arg && byName(arg); if (!o || o === c || o.party !== c.party) return say('ไม่พบสมาชิก "' + arg + '" ในปาร์ตี้ (ใช้ /kick ชื่อ)', '#ff9a6a');
      partySay(c.party, o.acc.name + ' ถูกเชิญออกจากปาร์ตี้โดยหัวหน้า', '#ffaa6a'); leaveParty(o); return; }
    case '/promote': {
      if (!partyOf(c)) return say('ไม่ได้อยู่ในปาร์ตี้'); if (!isLeader(c)) return say('เฉพาะหัวหน้าปาร์ตี้เท่านั้น', '#ff9a6a');
      const o = arg && byName(arg); if (!o || o === c || o.party !== c.party) return say('ไม่พบสมาชิก "' + arg + '" ในปาร์ตี้ (ใช้ /promote ชื่อ)', '#ff9a6a');
      partyLead.set(c.party, o.id); partySay(c.party, '👑 ' + me + ' มอบหัวหน้าปาร์ตี้ให้ ' + o.acc.name, '#ffd84a'); return partyInfo(c.party); }
    case '/disband': {
      if (!partyOf(c)) return say('ไม่ได้อยู่ในปาร์ตี้'); if (!isLeader(c)) return say('เฉพาะหัวหน้าปาร์ตี้เท่านั้น', '#ff9a6a');
      return dropParty(c.party, '👑 ' + me + ' ยุบปาร์ตี้แล้ว'); }
    case '/party': case '/pl': {
      const s = partyOf(c); if (!s) return say('ไม่ได้อยู่ในปาร์ตี้ · ใช้ /invite ชื่อ เพื่อชวนเพื่อน');
      const lead = partyLead.get(c.party);
      return say('ปาร์ตี้ (' + s.size + '/' + MAX_PARTY + '): ' + [...s].map(id => clients.get(id)).filter(Boolean).map(m => (m.id === lead ? '👑' : '') + m.acc.name + ' Lv' + m.st.lv).join(' · '), '#7aff9a'); }
    case '/p': { const s = partyOf(c); if (!s) return say('ไม่ได้อยู่ในปาร์ตี้'); for (const id of s) { const o = clients.get(id); if (o) send(o, { t: 'chat', name: me, text: arg.slice(0, 140), ch: 'p' }); } return; }
    case '/trade': case '/t': if (!arg) return say('ใช้: /trade ชื่อผู้เล่น · หรือกด X เปิดหน้าต่างแลกเปลี่ยน', '#ffd84a'); return trade.request(c, arg);
    case '/who': return say('ออนไลน์ ' + [...clients.values()].filter(o => o.acc && canSee(c, o)).map(o => o.acc.name + ' Lv' + o.st.lv + (o.vanish ? ' [VANISH]' : '')).join(', '));
    case '/help': return say('/w ชื่อ ข้อความ · /trade ชื่อ · /invite ชื่อ · /accept · /decline · /leave · /party · /p ข้อความ · /who · หัวหน้าปาร์ตี้: /kick /promote /disband' + (isGM(c) ? ' · GM: /vanish /warp /summon /mute /unmute /jail /unjail /ban /unban /buffall /announce' : ''));

    // ===== คำสั่งประจำตัว Game Master (GM Commands) =====
    case '/vanish': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      c.vanish = !c.vanish; c.st.vanish = c.vanish ? 1 : 0; c.dirty = true;
      send(c, { t: 'gm_vanish', v: c.vanish ? 1 : 0 });
      if (c.vanish) {
        for (const o of clients.values()) if (o.acc && !isGM(o)) send(o, { t: 'left', id: c.id });
        say('✦ [ม่านแห่งระบบ] เปิดโหมดล่องหนสมบูรณ์ — ตรวจจับไม่ได้ด้วยสกิลหรือแผนที่ใดๆ', '#7cf8ff');
      } else {
        for (const o of clients.values()) if (o.acc && !isGM(o)) send(o, { t: 'joined', id: c.id, name: c.acc.name, ...c.st });
        say('✦ [ม่านแห่งระบบ] ปิดโหมดล่องหน — ปรากฏตัวสู่โลกแล้ว', '#ffd84a');
      }
      return; }
    case '/warp': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const a0 = (rest[0] || '').toLowerCase();
      if (!a0 || a0 === 'town') { send(c, { t: 'gm_warp', x: TOWN_POS.x, y: TOWN_POS.y, label: 'หมู่บ้านประภาคารมืด' }); return say('✦ [ก้าวข้ามพิกัด] วาร์ปไปยังเมืองหลัก', '#7cf8ff'); }
      if (a0 === 'jail') { send(c, { t: 'gm_warp', x: JAIL_POS.x, y: JAIL_POS.y, label: 'คุกไร้กาลเวลา' }); return say('✦ [ก้าวข้ามพิกัด] วาร์ปไปยังคุกไร้กาลเวลา', '#7cf8ff'); }
      if (/^zone\d+$/.test(a0)) { send(c, { t: 'gm_warp', zone: +a0.slice(4), label: a0 }); return; }
      if (/^\d+$/.test(a0) && /^\d+$/.test(rest[1] || '')) {
        let wx = +a0, wy = +rest[1]; if (wx < 160 && wy < 110) { wx *= 32; wy *= 32; }
        send(c, { t: 'gm_warp', x: num(wx, 32, 5088), y: num(wy, 32, 3488), label: `(${Math.round(wx / 32)}, ${Math.round(wy / 32)})` });
        return say('✦ [ก้าวข้ามพิกัด] เคลื่อนย้ายสำเร็จ', '#7cf8ff');
      }
      const target = byName(arg);
      if (!target) return say('ไม่พบผู้เล่น/โซนปลายทาง: ' + arg + ' (ใช้ /warp ชื่อ | town | jail | zone0..8 | x y)', '#ff9a6a');
      send(c, { t: 'gm_warp', x: target.st.x, y: target.st.y, label: target.acc.name });
      return say('✦ [ก้าวข้ามพิกัด] เคลื่อนย้ายไปยัง ' + target.acc.name + ' แล้ว', '#7cf8ff'); }
    case '/summon': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const kind = (rest[0] || 'miniboss').toLowerCase(), type = str(rest[1] || '', 32), count = num(rest[2] || 1, 1, 20, 1) | 0;
      const name = kind === 'npc' ? str(rest.slice(1).join(' ') || 'ทูตกิจกรรมแห่งระบบ', 32) : '';
      broadcast({ t: 'gm_summon', kind, type, count, name, x: Math.round(c.st.x), y: Math.round(c.st.y), by: me });
      return say('✦ [บัญชาสรรพสัตว์] อัญเชิญ ' + kind + (type ? ' (' + type + ')' : '') + ' สำเร็จ', '#ffd84a'); }
    case '/mute': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const targetName = rest[0], mins = rest[1] != null ? Math.max(0, Math.min(10080, +rest[1] || 0)) : 10;
      if (!targetName) return say('ใช้: /mute ชื่อผู้เล่น [นาที] (ใส่ 0 เพื่อปลด)', '#ffd84a');
      const tc = byName(targetName), acc = tc ? tc.acc : loadAcc(nameKey(targetName));
      if (!acc) return say('ไม่พบบัญชี ' + targetName, '#ff8a8a');
      if (acc.gm) return say('ไม่สามารถผนึกวาจา Game Master ได้', '#ff8a8a');
      acc.mutedUntil = mins > 0 ? Date.now() + mins * 60000 : 0; saveAcc(acc);
      if (tc) { tc.st.muted = mins > 0 ? 1 : 0; tc.dirty = true; send(tc, { t: 'gm_mute', until: acc.mutedUntil }); }
      sys(mins > 0 ? '🔇 [ผนึกวาจา] ' + acc.name + ' ถูกปิดการใช้งานช่องแชท ' + mins + ' นาที โดย [GM]' : '🔊 [GM] ปลดผนึกวาจาให้ ' + acc.name + ' แล้ว', '#ffaa6a');
      return; }
    case '/unmute': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      if (!arg) return say('ใช้: /unmute ชื่อผู้เล่น', '#ffd84a');
      return command(c, '/mute ' + arg.split(/\s+/)[0] + ' 0'); }
    case '/jail': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const targetName = rest[0], reason = str(rest.slice(1).join(' ') || 'เจตนาโกง/ละเมิดกฎเซิร์ฟเวอร์', 80);
      if (!targetName) return say('ใช้: /jail ชื่อผู้เล่น [เหตุผล]', '#ffd84a');
      const tc = byName(targetName), acc = tc ? tc.acc : loadAcc(nameKey(targetName));
      if (!acc) return say('ไม่พบบัญชี ' + targetName, '#ff8a8a');
      if (acc.gm) return say('ไม่สามารถขัง Game Master ได้', '#ff8a8a');
      acc.jailed = true; acc.jailReason = reason; saveAcc(acc);
      if (tc) {
        leaveParty(tc);
        tc.st.jailed = 1; tc.st.x = JAIL_POS.x; tc.st.y = JAIL_POS.y; tc.dirty = true;
        send(tc, { t: 'gm_jail', jailed: 1, x: JAIL_POS.x, y: JAIL_POS.y, reason });
      }
      gmAnnounce('⛓ [คุกไร้กาลเวลา] ' + acc.name + ' ถูกส่งเข้าห้องขังไร้กาลเวลา! (' + reason + ')', GM_QUOTES[1], 8);
      return; }
    case '/unjail': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const targetName = rest[0]; if (!targetName) return say('ใช้: /unjail ชื่อผู้เล่น', '#ffd84a');
      const tc = byName(targetName), acc = tc ? tc.acc : loadAcc(nameKey(targetName));
      if (!acc) return say('ไม่พบบัญชี ' + targetName, '#ff8a8a');
      acc.jailed = false; acc.jailReason = ''; saveAcc(acc);
      if (tc) { tc.st.jailed = 0; tc.st.x = TOWN_POS.x; tc.st.y = TOWN_POS.y; tc.dirty = true; send(tc, { t: 'gm_jail', jailed: 0, x: TOWN_POS.x, y: TOWN_POS.y }); }
      sys('🔓 [GM] ปล่อยตัว ' + acc.name + ' ออกจากคุกไร้กาลเวลาแล้ว', '#7aff9a');
      return; }
    case '/ban': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const targetName = rest[0], reason = str(rest.slice(1).join(' ') || 'ใช้บอท/โปรแกรมช่วยเล่น/โกงการซื้อขาย', 80);
      if (!targetName) return say('ใช้: /ban ชื่อผู้เล่น [เหตุผล]', '#ffd84a');
      const tc = byName(targetName), acc = tc ? tc.acc : loadAcc(nameKey(targetName));
      if (!acc) return say('ไม่พบบัญชี ' + targetName, '#ff8a8a');
      if (acc.gm) return say('ไม่สามารถแบน Game Master ได้', '#ff8a8a');
      acc.banned = true; acc.banReason = reason; acc.token = null; saveAcc(acc);
      if (tc) { send(tc, { t: 'kicked', why: '🔨 [ค้อนพิพากษาถาวร] บัญชีของคุณถูกระงับถาวรโดย [GM] เหตุผล: ' + reason }); tc.ws.close(); }
      gmAnnounce('🔨 [ค้อนพิพากษาถาวร] ระงับบัญชี "' + acc.name + '" ถาวร! เหตุผล: ' + reason, 'คำตัดสินจาก [GM] Entity of Code / Administrator — ไร้ความปรานีต่อผู้โกงทุกคน', 9.5);
      return; }
    case '/unban': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      const targetName = rest[0]; if (!targetName) return say('ใช้: /unban ชื่อผู้เล่น', '#ffd84a');
      const acc = loadAcc(nameKey(targetName)); if (!acc) return say('ไม่พบบัญชี ' + targetName, '#ff8a8a');
      acc.banned = false; acc.banReason = ''; saveAcc(acc);
      return say('ปลดแบนบัญชี ' + acc.name + ' เรียบร้อยแล้ว', '#7aff9a'); }
    case '/buffall': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      broadcast({ t: 'gm_buff' });
      gmAnnounce('✦ [GM] ปรากฏตัวกลางเมืองหลักพร้อมมอบพรแห่งระบบให้ผู้เล่นทุกคน!', GM_QUOTES[0], 8.5);
      return; }
    case '/announce': {
      if (!isGM(c)) return say('คำสั่งนี้ใช้ได้เฉพาะ Game Master เท่านั้น', '#ff6a6a');
      if (!arg) return say('ใช้: /announce ข้อความ', '#ffd84a');
      gmAnnounce('📢 [ประกาศจากผู้ดูแลระบบ] ' + str(arg, 120), '', 8.5);
      return; }
    default: return say('ไม่รู้จักคำสั่ง ' + cmd + ' · พิมพ์ /help');
  }
}

// ---------- ลูปเซิร์ฟเวอร์ ----------
setInterval(() => { // 10 Hz: ส่งตำแหน่งผู้เล่นที่เปลี่ยน + HP บอส
  const psPub = [], psAll = [];
  for (const c of clients.values()) if (c.acc && c.dirty) {
    c.dirty = false; const s = c.st;
    const row = [c.id, Math.round(s.x), Math.round(s.y), s.d, s.a, s.k == null ? -1 : +s.k.toFixed(2), s.lv, s.look, s.cls, s.hp, c.acc.name, s.gm ? 1 : 0, s.vanish ? 1 : 0, s.ping | 0, s.jailed ? 1 : 0, s.muted ? 1 : 0];
    psAll.push(row);
    if (!c.vanish) psPub.push(row);
  }
  if (psAll.length) {
    const msgPub = psPub.length ? JSON.stringify({ t: 'ps', p: psPub }) : null;
    const msgAll = JSON.stringify({ t: 'ps', p: psAll });
    for (const o of clients.values()) if (o.acc && o.ws.readyState === 1) {
      if (isGM(o)) o.ws.send(msgAll);
      else if (msgPub) o.ws.send(msgPub);
    }
  }
  for (const z in bosses) { const b = bosses[z]; if (b.dirty) { b.dirty = false; broadcast(bossState(+z, b)); } }
  for (const c of clients.values()) c.msgs = 0;
}, 100);
setInterval(() => { // 1 Hz: เกิดใหม่/ฟื้นเลือดบอส + ส่งข้อมูลปาร์ตี้
  for (const z in bosses) { const b = bosses[z];
    if (!b.alive) { if (--b.rt <= 0) { b.alive = true; b.hp = b.max; b.contrib = new Map(); broadcast(bossState(+z, b)); } }
    else if (b.hp < b.max && Date.now() - b.lastHit > BOSS_HEAL_IDLE * 1000) { b.hp = b.max; b.contrib = new Map(); broadcast(bossState(+z, b)); } }
  for (const pid of parties.keys()) partyInfo(pid);
}, 1000);
setInterval(() => { for (const c of clients.values()) { if (!c.alive) { c.ws.terminate(); continue; } c.alive = false; try { c.ws.ping(); } catch (e) { } } }, 25000);

server.listen(PORT, () => console.log(`ห้วงประภาคารมืด online server · http://localhost:${PORT} · data: ${DATA}`));
