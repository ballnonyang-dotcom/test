// ห้วงประภาคารมืด — ตลาดกลาง (ผู้เล่นซื้อขายกันเอง)
// หลักการ: ของที่ลงขายถูก "เก็บไว้บนเซิร์ฟเวอร์" (escrow) · เงิน/ของที่ได้รับส่งผ่าน "กล่องจดหมาย" ของบัญชี
// จึงขายได้แม้ผู้ซื้อ/ผู้ขายออฟไลน์ และไม่มีของหายถ้าหลุดระหว่างทำรายการ
'use strict';
const fs = require('fs');
const path = require('path');

const FEE = 0.05;                 // ภาษีตลาด 5% หักจากผู้ขาย
const MAX_LISTINGS = 10;          // ลงขายพร้อมกันได้คนละ 10 รายการ
const MAX_PRICE = 999999999;
const HOURS = [12, 24, 48, 72];   // ระยะเวลาลงขาย (ชั่วโมง)
const MAX_MAIL = 200;
const BROWSE_LIMIT = 400;
const SLOTS = ['weapon', 'offhand', 'helm', 'armor', 'gloves', 'belt', 'boots', 'amulet', 'ring1', 'ring2'];
const ID_RE = /^[A-Za-z0-9_]{1,16}$/;

const cleanStr = (v, n) => String(v == null ? '' : v).replace(/[\u0000-\u001f<>]/g, '').slice(0, n);
const clampInt = (v, lo, hi, d) => { v = Math.floor(+v); return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };
const clampNum = (v, lo, hi, d) => { v = +v; return Number.isFinite(v) ? Math.min(hi, Math.max(lo, v)) : d; };

// ตรวจและล้างข้อมูลไอเทมที่ไคลเอนต์ส่งมา (เก็บเฉพาะฟิลด์ที่เกมรู้จัก)
function sanitizeItem(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const kind = raw.kind;
  if (kind === 'potion' || kind === 'rune' || kind === 'mat') {
    if (typeof raw.id !== 'string' || !ID_RE.test(raw.id)) return null;
    return { kind, id: raw.id, n: clampInt(raw.n, 1, 9999, 1) };
  }
  if (kind !== 'gear') return null;
  if (!SLOTS.includes(raw.slot)) return null;
  const it = {
    uid: clampInt(raw.uid, 0, 1e9, 0), kind: 'gear', base: cleanStr(raw.base, 16), slot: raw.slot,
    tier: clampInt(raw.tier, 0, 6, 0), lv: clampInt(raw.lv, 1, 60, 1), rar: clampInt(raw.rar, 0, 4, 0),
    name: cleanStr(raw.name, 40), plus: clampInt(raw.plus, 0, 20, 0), aff: {}, runes: [], sockets: clampInt(raw.sockets, 0, 6, 0),
  };
  if (!it.base || !it.name) return null;
  if (raw.aff && typeof raw.aff === 'object') {
    let n = 0;
    for (const k of Object.keys(raw.aff)) { if (n >= 14) break; if (!/^[A-Za-z0-9_]{1,14}$/.test(k)) continue; it.aff[k] = clampNum(raw.aff[k], -99999, 99999, 0); n++; }
  }
  if (Array.isArray(raw.runes)) it.runes = raw.runes.slice(0, 6).filter(r => typeof r === 'string' && ID_RE.test(r));
  if (it.runes.length > it.sockets) it.sockets = it.runes.length;
  if (raw.bound || raw.soulbound) it.bound = 1; // ผูกวิญญาณ: คงสถานะไว้ (แลกเปลี่ยน/ลงตลาดไม่ได้)
  if (raw.setId != null) { const s = cleanStr(raw.setId, 20); if (/^[A-Za-z0-9_]+$/.test(s)) it.setId = s; }
  if (raw.dmg != null) it.dmg = clampNum(raw.dmg, 0, 999999, 0);
  if (raw.def != null) it.def = clampNum(raw.def, 0, 999999, 0);
  return it;
}

module.exports = function createMarket(ctx) {
  const { clients, loadAcc, saveAcc, send, DATA } = ctx;
  const FILE = path.join(DATA, 'market.json');
  const listings = new Map();
  let nextId = 1;
  try {
    const s = JSON.parse(fs.readFileSync(FILE, 'utf8'));
    for (const l of s.listings || []) { const item = sanitizeItem(l.item); if (item && l.id && l.seller) listings.set(l.id, { ...l, item }); }
    nextId = Math.max(+s.nextId || 1, ...[...listings.keys()].map(i => i + 1), 1);
  } catch (e) { /* ยังไม่มีไฟล์ */ }

  // ---------- บันทึกไฟล์ (เขียนไฟล์ชั่วคราวแล้วเปลี่ยนชื่อ) ----------
  let dirty = false, writing = false;
  function persist() { dirty = true; if (!writing) flush(); }
  function flush() {
    dirty = false; writing = true; const tmp = FILE + '.tmp';
    fs.writeFile(tmp, JSON.stringify({ nextId, listings: [...listings.values()] }), e => {
      if (e) { writing = false; return; }
      fs.rename(tmp, FILE, () => { writing = false; if (dirty) flush(); });
    });
  }

  // ---------- กล่องจดหมาย ----------
  const byKey = key => { for (const c of clients.values()) if (c.acc && c.acc.key === key) return c; return null; };
  function accOf(key) { const c = byKey(key); return c ? c.acc : loadAcc(key); }
  function addMail(key, entry) {
    const acc = accOf(key); if (!acc) return false;
    acc.mail = acc.mail || [];
    acc.mail.push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 7), t: Date.now(), ...entry });
    if (acc.mail.length > MAX_MAIL) acc.mail.splice(0, acc.mail.length - MAX_MAIL);
    saveAcc(acc);
    const c = byKey(key); if (c) send(c, { t: 'mk_mailcount', n: acc.mail.length });
    return true;
  }
  const mailOf = c => (c.acc.mail || []);
  const notify = (key, text) => { const c = byKey(key); if (c) send(c, { t: 'mk_notify', text }); };

  const pub = (l, c) => ({ id: l.id, seller: l.sellerName, item: l.item, price: l.price, exp: l.exp, mine: l.seller === c.acc.key ? 1 : 0 });
  const itemLabel = it => it.kind === 'gear' ? it.name : it.id + (it.n > 1 ? ' ×' + it.n : '');
  const err = (c, why, ref) => send(c, { t: 'mk_err', why, ref });

  // ---------- คำสั่งจากไคลเอนต์ ----------
  function handle(c, m) {
    const now = Date.now();
    if (c.acc && c.acc.jailed && !c.acc.gm && ['mk_sell', 'mk_buy', 'mk_cancel', 'mk_claim'].includes(m.t)) return err(c, 'คุณถูกคุมขังในคุกไร้กาลเวลา ไม่สามารถแลกเปลี่ยนหรือใช้ตลาดกลางได้', m.ref);
    switch (m.t) {
      case 'mk_browse': {
        if (now - (c.mkT || 0) < 250) return; c.mkT = now;
        const list = [...listings.values()].filter(l => l.exp > now).sort((a, b) => b.created - a.created).slice(0, BROWSE_LIMIT).map(l => pub(l, c));
        send(c, { t: 'mk_list', list, now, fee: FEE }); break; }
      case 'mk_mail': send(c, { t: 'mk_mail', mail: mailOf(c) }); break;
      case 'mk_sell': {
        const ref = m.ref, item = sanitizeItem(m.item), price = clampInt(m.price, 0, MAX_PRICE, 0);
        if (!item) return err(c, 'ไอเทมไม่ถูกต้อง', ref);
        if (item.bound) return err(c, 'ไอเทมผูกวิญญาณ ลงขายไม่ได้', ref);
        if (price < 1) return err(c, 'ตั้งราคาอย่างน้อย 1 ทอง', ref);
        const hours = HOURS.includes(+m.hours) ? +m.hours : 24;
        let mine = 0; for (const l of listings.values()) if (l.seller === c.acc.key) mine++;
        if (mine >= MAX_LISTINGS) return err(c, 'ลงขายได้พร้อมกันสูงสุด ' + MAX_LISTINGS + ' รายการ', ref);
        const l = { id: nextId++, seller: c.acc.key, sellerName: c.acc.name, item, price, created: now, exp: now + hours * 3600e3 };
        listings.set(l.id, l); persist();
        send(c, { t: 'mk_listed', ref, id: l.id }); break; }
      case 'mk_buy': {
        const l = listings.get(clampInt(m.id, 0, 1e9, 0));
        if (!l || l.exp <= now) return err(c, 'สินค้านี้ถูกซื้อไปแล้วหรือหมดอายุ');
        if (l.seller === c.acc.key) return err(c, 'ซื้อของตัวเองไม่ได้');
        listings.delete(l.id); persist();
        const fee = Math.floor(l.price * FEE), net = l.price - fee;
        addMail(l.seller, { gold: net, why: 'ขาย ' + itemLabel(l.item) + ' ได้ ' + l.price + ' ทอง (หักภาษี ' + fee + ')' });
        addMail(c.acc.key, { item: l.item, why: 'ซื้อจากตลาดกลาง · ' + l.sellerName });
        notify(l.seller, c.acc.name + ' ซื้อสินค้าของคุณ · ได้รับ ' + net + ' ทอง (หักภาษี ' + fee + ')');
        send(c, { t: 'mk_bought', id: l.id, price: l.price }); break; }
      case 'mk_cancel': {
        const l = listings.get(clampInt(m.id, 0, 1e9, 0));
        if (!l || l.seller !== c.acc.key) return err(c, 'ไม่พบรายการ');
        listings.delete(l.id); persist();
        addMail(c.acc.key, { item: l.item, why: 'ยกเลิกการขาย' });
        send(c, { t: 'mk_cancelled', id: l.id }); break; }
      case 'mk_claim': {
        const acc = c.acc, free = clampInt(m.free, 0, 200, 0); let gold = 0, used = 0; const items = [], left = [];
        for (const e of acc.mail || []) {
          if (e.item) { if (used < free) { items.push(e.item); used++; if (e.gold) gold += e.gold; } else left.push(e); }
          else { gold += e.gold || 0; }
        }
        if (!gold && !items.length) return send(c, { t: 'mk_claimed', gold: 0, items: [], mail: left });
        acc.mail = left; saveAcc(acc);
        send(c, { t: 'mk_claimed', gold, items, mail: left }); break; }
      case 'mk_return': { // ไคลเอนต์ใส่ของลงกระเป๋าไม่ได้ → คืนเข้ากล่องจดหมาย
        const item = sanitizeItem(m.item); if (item) addMail(c.acc.key, { item, why: 'ส่งคืนเพราะกระเป๋าเต็ม' }); break; }
    }
  }

  // ---------- เมื่อเข้าสู่ระบบ ----------
  function onLogin(c) { const n = mailOf(c).length; if (n) send(c, { t: 'mk_mailcount', n }); }

  // ---------- สินค้าหมดอายุ → คืนของเข้ากล่องจดหมายผู้ขาย ----------
  setInterval(() => {
    const now = Date.now(); let any = false;
    for (const l of [...listings.values()]) if (l.exp <= now) {
      listings.delete(l.id); any = true;
      addMail(l.seller, { item: l.item, why: 'สินค้าหมดอายุ ไม่มีผู้ซื้อ' });
      notify(l.seller, 'สินค้า ' + itemLabel(l.item) + ' หมดเวลาขาย · ส่งคืนกล่องจดหมายแล้ว');
    }
    if (any) persist();
  }, 30000).unref();

  return { handle, onLogin, count: () => listings.size, FEE, sanitizeItem, addMail };
};
