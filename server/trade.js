// ห้วงประภาคารมืด — ระบบแลกเปลี่ยนของระหว่างผู้เล่น (Trade)
// ขั้นตอน: ขอเทรด → อีกฝ่ายรับ → ต่างฝ่ายใส่ของ/ทอง (12 ช่อง) → Lock → Confirm → ทั้งสองฝั่งหักของแล้วแจ้ง "tr_give"
// → เซิร์ฟเวอร์ส่งของให้อีกฝั่งผ่านกล่องจดหมาย (ไม่มีของหาย/ก๊อปปี้ถ้ามีใครหลุดกลางทาง: ถ้ายังไม่ครบสองฝั่ง ของที่ถูกหักแล้วจะถูกคืนทางจดหมาย)
'use strict';

const INVITE_TTL = 60000, MAX_ITEMS = 12, MAX_GOLD = 999999999, GIVE_TIMEOUT = 15000, IDLE_TIMEOUT = 5 * 60000;
// หน่วงปุ่ม Confirm หลังทั้งสองฝ่ายล็อกครบ (กันสลับของวินาทีสุดท้าย · ทุกครั้งที่มีใครแก้ข้อเสนอ ล็อกจะหลุดแล้วนับใหม่)
const CONFIRM_COOLDOWN = 2500;
// ไอเทมผูกวิญญาณ (Soulbound) / ห้ามแลกเปลี่ยน — เซิร์ฟเวอร์ปฏิเสธเองแม้ไคลเอนต์จะส่งมา
const isBound = it => !!(it && (it.bound || it.soulbound));

module.exports = function createTrade(ctx) {
  const { clients, send, sanitizeItem, addMail } = ctx;
  const trades = new Map();
  let nextTid = 1;

  const say = (c, text, color) => send(c, { t: 'chat', sys: 1, text, color: color || '#ffd84a' });
  const err = (c, why) => send(c, { t: 'tr_err', why });
  const label = it => it.kind === 'gear' ? it.name : it.id + (it.n > 1 ? ' ×' + it.n : '');
  const clientByKey = key => { for (const c of clients.values()) if (c.acc && c.acc.key === key) return c; return null; };
  const byName = n => { const k = String(n || '').normalize('NFC').toLowerCase(); for (const c of clients.values()) if (c.acc && c.acc.key === k) return c; return null; };

  // ตรวจรายการที่ไคลเอนต์ส่งมา → ล้าง/รวมชิ้นซ้ำ · คืน null ถ้าไม่ถูกต้อง
  function cleanOffer(rawItems, rawGold) {
    if (!Array.isArray(rawItems) || rawItems.length > MAX_ITEMS) return null;
    const items = [], seen = new Set();
    for (const r of rawItems) {
      const it = sanitizeItem(r); if (!it) return null;
      if (isBound(it) || isBound(r)) return { bound: it.name || it.id };
      const k = it.kind === 'gear' ? 'g' + it.uid : it.kind + ':' + it.id;
      if (seen.has(k)) return null; seen.add(k); items.push(it);
    }
    let gold = Math.floor(+rawGold); if (!Number.isFinite(gold) || gold < 0) gold = 0;
    return { items, gold: Math.min(gold, MAX_GOLD) };
  }
  const isEmpty = o => !o.items.length && !o.gold;

  const sideOf = (t, c) => t.sides.indexOf(c.id);
  const side = (t, i) => ({ items: t.offer[i].items, gold: t.offer[i].gold, lock: t.lock[i], ok: t.ok[i] });
  const infoOf = (t, i) => { const c = clients.get(t.sides[i]); return c && c.st ? { name: t.names[i], lv: c.st.lv | 0 || 1, cls: String(c.st.cls || 'novice') } : { name: t.names[i], lv: 1, cls: 'novice' }; };
  function pushState(t) {
    const cd = t.cdUntil > Date.now() ? t.cdUntil - Date.now() : 0; // เวลาที่เหลือก่อนกด Confirm ได้ (ms)
    for (let i = 0; i < 2; i++) { const c = clients.get(t.sides[i]); if (c) send(c, { t: 'tr_state', tid: t.id, with: t.names[1 - i], partner: infoOf(t, 1 - i), phase: t.phase, cd, rev: t.rev, by: t.by === i ? 'me' : t.by === 1 - i ? 'them' : '', mine: side(t, i), theirs: side(t, 1 - i) }); }
  }
  // มีการแก้ข้อเสนอ → ปลดล็อกทั้งสองฝั่งทันที + ยกเลิกการยืนยัน
  function resetLocks(t, by) { t.lock = [0, 0]; t.ok = [0, 0]; t.cdUntil = 0; t.rev++; t.by = by; }

  // ปิดการเทรด · ถ้ามีฝั่งที่หักของไปแล้ว (gives) แต่ยังไม่ครบ → คืนของทางจดหมาย
  function closeTrade(t, why, ok) {
    if (!trades.has(t.id)) return; trades.delete(t.id); clearTimeout(t.timer);
    for (let i = 0; i < 2; i++) {
      if (t.gives[i] && !ok) returnOffer(t, i);
      const c = clients.get(t.sides[i]); if (c) { c.trade = 0; send(c, { t: 'tr_close', tid: t.id, ok: ok ? 1 : 0, why }); }
    }
  }
  function returnOffer(t, i) {
    const key = t.keys[i], o = t.offer[i];
    for (const it of o.items) addMail(key, { item: it, why: 'เทรดไม่สำเร็จ · ส่งของคืน' });
    if (o.gold) addMail(key, { gold: o.gold, why: 'เทรดไม่สำเร็จ · คืนทอง' });
    const c = clientByKey(key); if (c) say(c, 'การแลกเปลี่ยนไม่สำเร็จ · ของ/ทองที่ถูกหักไปถูกส่งคืนทางกล่องจดหมายแล้ว', '#ffaa6a');
  }
  function complete(t) {
    for (let i = 0; i < 2; i++) {
      const to = t.keys[1 - i], from = t.names[i], o = t.offer[i];
      for (const it of o.items) addMail(to, { item: it, why: 'แลกเปลี่ยนจาก ' + from });
      if (o.gold) addMail(to, { gold: o.gold, why: 'แลกเปลี่ยนจาก ' + from });
    }
    for (let i = 0; i < 2; i++) { const c = clients.get(t.sides[i]); if (c) say(c, '✅ แลกเปลี่ยนกับ ' + t.names[1 - i] + ' สำเร็จ · ของที่ได้รับจะเข้ากระเป๋าอัตโนมัติ (หรืออยู่ที่จดหมายตลาดกลาง)', '#7aff9a'); }
    t.gives = [0, 0]; // ส่งมอบแล้ว ไม่ต้องคืน
    closeTrade(t, 'แลกเปลี่ยนสำเร็จ', true);
  }

  function request(c, name) {
    if (c.acc.gm) return err(c, 'บัญชี GM แลกเปลี่ยนไม่ได้');
    if (c.acc.jailed) return err(c, 'อยู่ในคุกไร้กาลเวลา แลกเปลี่ยนไม่ได้');
    if (c.trade) return err(c, 'คุณกำลังแลกเปลี่ยนอยู่');
    const o = byName(name); if (!o || o === c || (o.vanish && !c.acc.gm)) return err(c, 'ไม่พบผู้เล่น ' + (name || ''));
    if (o.acc.gm) return err(c, 'ไม่สามารถแลกเปลี่ยนกับ GM ได้');
    if (o.acc.jailed) return err(c, o.acc.name + ' อยู่ในคุก แลกเปลี่ยนไม่ได้');
    if (o.trade) return err(c, o.acc.name + ' กำลังแลกเปลี่ยนกับคนอื่นอยู่');
    const now = Date.now();
    if (o.tInvite && o.tInvite.from === c.id && now - o.tInvite.at < 5000) return err(c, 'เพิ่งส่งคำขอไป รอสักครู่');
    o.tInvite = { from: c.id, at: now };
    send(o, { t: 'tr_invite', from: c.acc.name, ttl: INVITE_TTL / 1000 });
    say(o, '🤝 ' + c.acc.name + ' ขอแลกเปลี่ยนกับคุณ · กดรับในหน้าต่างแลกเปลี่ยน (X)', '#7aff9a');
    send(c, { t: 'tr_sent', to: o.acc.name });
  }

  function accept(c) {
    const inv = c.tInvite; c.tInvite = null;
    const host = inv && clients.get(inv.from);
    if (!inv || !host || !host.acc || Date.now() - inv.at > INVITE_TTL) return err(c, 'ไม่มีคำขอ หรือคำขอหมดอายุแล้ว');
    if (c.acc.gm || host.acc.gm) return err(c, 'แลกเปลี่ยนกับ GM ไม่ได้');
    if (c.acc.jailed || host.acc.jailed) return err(c, 'ผู้เล่นที่อยู่ในคุกแลกเปลี่ยนไม่ได้');
    if (c.trade || host.trade) return err(c, 'อีกฝ่ายหรือคุณกำลังแลกเปลี่ยนอยู่');
    const t = { id: nextTid++, sides: [host.id, c.id], keys: [host.acc.key, c.acc.key], names: [host.acc.name, c.acc.name],
      offer: [{ items: [], gold: 0 }, { items: [], gold: 0 }], lock: [0, 0], ok: [0, 0], gives: [0, 0], phase: 'edit', last: Date.now(), timer: 0, cdUntil: 0, rev: 0, by: -1 };
    trades.set(t.id, t); host.trade = c.trade = t.id;
    for (let i = 0; i < 2; i++) send(clients.get(t.sides[i]), { t: 'tr_open', tid: t.id, with: t.names[1 - i], partner: infoOf(t, 1 - i), max: MAX_ITEMS });
    pushState(t);
  }

  function decline(c) {
    const inv = c.tInvite; c.tInvite = null; if (!inv) return;
    const host = clients.get(inv.from); if (host) say(host, c.acc.name + ' ปฏิเสธการแลกเปลี่ยน', '#ffaa6a');
  }

  function handle(c, m) {
    if (m.t === 'tr_req') return request(c, String(m.name || '').slice(0, 16));
    if (m.t === 'tr_acc') return accept(c);
    if (m.t === 'tr_dec') return decline(c);
    const t = trades.get(c.trade); if (!t || m.tid !== t.id) return;
    const i = sideOf(t, c); if (i < 0) return;
    t.last = Date.now();
    switch (m.t) {
      case 'tr_cancel': {
        if (t.phase === 'commit') return; // กำลังโอน ยกเลิกไม่ได้
        closeTrade(t, c.acc.name + ' ยกเลิกการแลกเปลี่ยน'); break; }
      case 'tr_offer': {
        if (t.phase !== 'edit') return;
        const o = cleanOffer(m.items, m.gold); if (!o) return err(c, 'ข้อเสนอไม่ถูกต้อง (สูงสุด ' + MAX_ITEMS + ' ชิ้น)');
        if (o.bound) { pushState(t); return err(c, '「' + o.bound + '」ผูกวิญญาณ แลกเปลี่ยนไม่ได้'); }
        t.offer[i] = o; resetLocks(t, i); pushState(t); break; }
      case 'tr_lock': {
        if (t.phase !== 'edit') return;
        if (isEmpty(t.offer[0]) && isEmpty(t.offer[1])) return err(c, 'ยังไม่มีของหรือทองในข้อเสนอ');
        if (t.lock[i]) return; t.lock[i] = 1; t.ok = [0, 0];
        if (t.lock[0] && t.lock[1]) t.cdUntil = Date.now() + CONFIRM_COOLDOWN; // ครบสองฝ่ายแล้ว → หน่วงปุ่ม Confirm
        pushState(t); break; }
      case 'tr_unlock': {
        if (t.phase !== 'edit' || !t.lock[i]) return; t.lock[i] = 0; t.ok = [0, 0]; t.cdUntil = 0; pushState(t); break; }
      case 'tr_ok': {
        if (t.phase !== 'edit' || !(t.lock[0] && t.lock[1])) return;
        if (Date.now() < t.cdUntil - 100) return err(c, 'รอสักครู่ก่อนกดยืนยัน (กันการสลับของ)');
        t.ok[i] = 1; pushState(t);
        if (t.ok[0] && t.ok[1]) {
          t.phase = 'commit'; pushState(t);
          for (let k = 0; k < 2; k++) { const cc = clients.get(t.sides[k]); if (cc) send(cc, { t: 'tr_commit', tid: t.id }); }
          t.timer = setTimeout(() => closeTrade(t, 'หมดเวลายืนยัน · ยกเลิกการแลกเปลี่ยน'), GIVE_TIMEOUT);
        }
        break; }
      case 'tr_give': { // ไคลเอนต์หักของ/ทองของตัวเองออกแล้ว
        if (t.phase !== 'commit' || t.gives[i]) return; t.gives[i] = 1;
        if (t.gives[0] && t.gives[1]) complete(t); break; }
      case 'tr_fail': { // ไคลเอนต์มีของไม่ครบ
        if (t.phase !== 'commit') return;
        closeTrade(t, c.acc.name + ' มีของ/ทองไม่ครบตามข้อเสนอ · ยกเลิกการแลกเปลี่ยน'); break; }
    }
  }

  function onLeave(c) {
    if (c.trade) { const t = trades.get(c.trade); if (t) closeTrade(t, (c.acc ? c.acc.name : 'ผู้เล่น') + ' ออกจากเกม · ยกเลิกการแลกเปลี่ยน'); }
  }

  setInterval(() => { const now = Date.now(); for (const t of [...trades.values()]) if (t.phase === 'edit' && now - t.last > IDLE_TIMEOUT) closeTrade(t, 'ไม่มีการเคลื่อนไหว · ยกเลิกการแลกเปลี่ยน'); }, 15000).unref();

  return { handle, onLeave, request };
};
