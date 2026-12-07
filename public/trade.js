// ===== ระบบแลกเปลี่ยน (Trade) v31 — หน้าต่างแบ่งครึ่งซ้าย/ขวา + กระเป๋าเปิดข้างๆ · กด X หรือปุ่ม "เทรด" =====
// ซ้าย = ข้อเสนอของคู่ค้า (ดูอย่างเดียว · เอาเมาส์ชี้ดูไอเทมได้) · ขวา = ข้อเสนอของเรา (12 ช่อง 4×3 + ช่องทอง)
// กระเป๋า (Inventory) เปิดอยู่ข้างๆ อัตโนมัติ · ลากไอเทมมาวาง หรือคลิกขวา/ดับเบิลคลิกเพื่อย้ายเข้า-ออก
// ไอเทมผูกวิญญาณ (Soulbound) / ไอเทมเควสต์ จะถูกทำให้เทาและล็อก เทรดไม่ได้
// ขั้นตอนความปลอดภัย: จัดของ (Negotiating) → Lock ทั้งคู่ → รอหน่วงเวลา 2.5 วิ → Confirm ทั้งคู่ → โอน
// กฎเหล็ก: ถ้าใครเพิ่ม/ถอดไอเทม หรือแก้ทอง ล็อกของ "ทั้งสองฝั่ง" จะหลุดทันที และต้องล็อก + รอหน่วงเวลาใหม่
const TR = { tid: 0, with: '', phase: '', partner: { name: '', lv: 1, cls: 'novice' }, max: 12, rev: 0, cdUntil: 0, note: '', noteUntil: 0, flash: {}, drag: null,
  mine: { items: [], gold: 0, lock: 0, ok: 0 }, theirs: { items: [], gold: 0, lock: 0, ok: 0 }, invite: null, sentTo: '', last: '', qty: 1 };
const TR_MAX_ITEMS = 12;

const trOnline = () => typeof NET !== 'undefined' && !!(NET.logged && NET.online);
const trActive = () => TR.tid > 0;
const trKey = it => it.kind === 'gear' ? 'g' + it.uid : it.kind + ':' + it.id;
const trIsBound = it => !!(it && (it.bound || it.soulbound));
// เหตุผลที่เทรดไม่ได้ ('' = เทรดได้)
function trBlockWhy(it) {
  if (!it || !mkValid(it)) return 'ไอเทมไม่ถูกต้อง';
  if (trIsBound(it)) return 'ผูกวิญญาณ (Soulbound)';
  if (itemCat(it) === 'quest' || (typeof isQuestItem === 'function' && isQuestItem(it))) return 'ไอเทมเควสต์';
  return '';
}
const trTradable = it => !trBlockWhy(it);
const trCd = () => Math.max(0, TR.cdUntil - Date.now());

// ---------- ช่องไอเทม (ไม่ผูกกับ data-act ของกระเป๋า จึงไม่ไปกระตุ้น onPanelClick) ----------
function trCell(it, key, i, o) {
  o = o || {}; const n = o.n != null ? o.n : it.n;
  return `<div class="cell ${o.cls || ''}" ${o.attrs || ''} data-tip="${key}:${i}" style="--rc:${itemColor(it)}"><canvas width="44" height="44" data-icon="${key}:${i}"></canvas>${n > 1 ? `<span class="n">${n}</span>` : ''}${it.kind === 'gear' && it.sockets ? `<span class="sock">${'◆'.repeat(it.runes.length)}${'◇'.repeat(it.sockets - it.runes.length)}</span>` : ''}${it.setId ? `<span class="pl" style="left:2px;right:auto;color:${itemColor(it)}">SET</span>` : ''}${it.plus ? `<span class="pl">+${it.plus}</span>` : ''}${o.badge || ''}</div>`;
}
const trEmpty = i => `<div class="cell empty"><i>${i + 1}</i></div>`;

// ---------- ฝั่งซ้าย/ขวา ----------
function trWho(who) {
  if (who === 'mine') { const p = G.p; return { name: p.name, lv: p.lv, cls: p.cls, label: clsLabel(p) }; }
  const q = TR.partner || {}; return { name: TR.with || q.name, lv: q.lv || 1, cls: q.cls || 'novice', label: CLASSES[q.cls] ? CLASSES[q.cls].name : (q.cls || '') };
}
function trStatus(S) { return S.ok ? '<span class="tr-ok">✔ ยืนยันแล้ว</span>' : S.lock ? '<span class="tr-lk">🔒 ล็อกแล้ว</span>' : '<span class="mut">กำลังจัดของ…</span>'; }
function trSideHtml(who) {
  const mine = who === 'mine', S = mine ? TR.mine : TR.theirs, w = trWho(who), cc = (CLASSES[w.cls] && CLASSES[w.cls].color) || '#b48cff';
  const st = S.ok ? 'confirmed' : S.lock ? 'locked' : '';
  let cells = '';
  for (let i = 0; i < TR.max; i++) {
    const it = S.items[i];
    if (!it) { cells += trEmpty(i); continue; }
    const fl = !mine && TR.flash[trKey(it)] ? 'flash' : '';
    cells += trCell(it, mine ? 'trm' : 'trt', i, mine ? { cls: fl, attrs: `data-trm="${i}" draggable="true"` } : { cls: fl });
  }
  const gold = mine
    ? `<label class="trgold">💰 ทอง <input id="trgold" type="number" min="0" max="999999999" value="${S.gold}"> <small class="mut">(มี ${fmt(G.p.gold)})</small></label>`
    : `<div class="trgold ro ${TR.flash.gold ? 'flash' : ''}">💰 ทอง <b class="gold">${fmt(S.gold)}</b> <small class="mut">(ดูอย่างเดียว)</small></div>`;
  return `<section class="tw-side ${mine ? 'mine' : 'theirs'} ${st}" id="${mine ? 'trMineSide' : 'trTheirSide'}">
    <header><canvas class="tw-ic" width="40" height="44" data-trcls="${esc(w.cls)}"></canvas>
      <div class="tw-who"><b style="color:${cc}">${esc(w.name)}</b><small>Lv ${w.lv} · ${esc(w.label)}</small></div><span class="tw-st">${trStatus(S)}</span></header>
    <div class="tw-grid">${cells}</div>${gold}
    <div class="tw-cap">${mine ? 'ข้อเสนอของคุณ (Your Offer)' : 'ข้อเสนอของ ' + esc(w.name) + ' (Partner\'s Offer)'} · ${S.items.length}/${TR.max} ช่อง</div></section>`;
}

// ---------- ข้อความสถานะ + ปุ่ม ----------
function trMsgText() {
  const m = TR.mine, t = TR.theirs, who = esc(TR.with), cd = trCd();
  if (TR.phase === 'commit') return '⏳ กำลังโอนของ… โปรดรอสักครู่';
  if (m.ok) return `คุณยืนยันแล้ว · รอ ${who} ยืนยัน…`;
  if (m.lock && t.lock) return cd > 0 ? `ล็อกครบทั้งสองฝ่าย · รอ ${(cd / 1000).toFixed(1)} วิ ก่อนกดยืนยัน (กันสลับของ)` : 'ล็อกครบแล้ว · ตรวจข้อเสนออีกครั้ง แล้วกด "ยืนยันแลกเปลี่ยน"';
  if (m.lock) return `คุณล็อกแล้ว · รอ ${who} ล็อก…`;
  if (t.lock) return `${who} ล็อกข้อเสนอแล้ว · กด Lock หากคุณพอใจ`;
  return 'จัดของให้เรียบร้อย แล้วกด Lock เมื่อพอใจกับข้อเสนอ';
}
function trOkLabel() {
  const m = TR.mine, both = m.lock && TR.theirs.lock, cd = trCd();
  if (m.ok) return 'รออีกฝ่ายยืนยัน…';
  return both && cd > 0 ? `✔ ยืนยัน (${Math.ceil(cd / 1000)})` : '✔ ยืนยันแลกเปลี่ยน';
}
function trBtnsHtml() {
  const m = TR.mine, both = m.lock && TR.theirs.lock;
  if (TR.phase === 'commit') return '<span class="mut">⏳ กำลังโอนของ… โปรดรอสักครู่</span>';
  return (m.lock ? '<button data-tr="unlock">🔓 ปลดล็อก</button>' : '<button data-tr="lock" class="tr-lockbtn">🔒 Lock (ล็อกข้อเสนอ)</button>')
    + `<button id="trOkBtn" data-tr="ok" class="tr-go" ${both && !m.ok && !trCd() ? '' : 'disabled'}>${trOkLabel()}</button><button data-tr="cancel" class="tr-cancel">ยกเลิกเทรด</button>`;
}
const trNoteHtml = () => TR.note && Date.now() < TR.noteUntil ? `<div class="tw-note">${TR.note}</div>` : '';

function trSessionHtml() {
  return `<div class="tr" id="trWin"><div class="tw-halves">${trSideHtml('theirs')}<div class="tw-mid">⇄</div>${trSideHtml('mine')}</div>
    <div id="trNote">${trNoteHtml()}</div><div class="tw-msg" id="trMsg">${trMsgText()}</div><div class="tr-btns" id="trBtns">${trBtnsHtml()}</div>
    <p class="hint">ซ้าย = ข้อเสนอของ ${esc(TR.with)} (แก้ไม่ได้) · ขวา = ของคุณ · ลากไอเทมจากกระเป๋ามาวาง หรือคลิกขวา/ดับเบิลคลิกเพื่อย้ายเข้า-ออก · ถ้าใครเปลี่ยนข้อเสนอ ล็อกของทั้งคู่จะหลุดทันที</p></div>`;
}

// ---------- หน้าต่างกระเป๋าที่เปิดข้างๆ ----------
function trInvWinEl() {
  let w = document.getElementById('trinvwin');
  if (!w) {
    w = document.createElement('div'); w.id = 'trinvwin'; w.className = 'panel trinvwin'; w.hidden = true;
    w.innerHTML = '<div class="ph"><span>🎒 กระเป๋า (Inventory)</span></div><div id="trinvbody"></div>';
    document.getElementById('game').appendChild(w); trBindInvWin(w);
  }
  return w;
}
function trInvBodyHtml() {
  const p = G.p, cap = bagCap(p), used = {};
  for (const it of TR.mine.items) used[trKey(it)] = it.n || 1;
  const cells = p.inv.map((it, i) => {
    const why = trBlockWhy(it), have = it.n || 1, free = have - (used[trKey(it)] || 0);
    if (why) return trCell(it, 'tri', i, { cls: 'locked', attrs: `data-tri="${i}" data-why="${esc(why)}"`, badge: '<span class="lk">🔒</span>' });
    if (free <= 0) return trCell(it, 'tri', i, { cls: 'inoffer', attrs: `data-tri="${i}"`, n: have, badge: '<span class="lk">✔</span>' });
    return trCell(it, 'tri', i, { attrs: `data-tri="${i}" draggable="true"`, n: free });
  });
  for (let k = cells.length; k < cap; k++) cells.push('<div class="cell empty"></div>');
  const nLock = p.inv.filter(it => trBlockWhy(it)).length;
  return `<div class="tiw-tools"><label class="trg">จำนวนที่ย้าย <input id="trqty" type="number" min="1" max="9999" value="${TR.qty}"></label>
      <span class="hint">กดค้าง <b>Shift</b> ตอนย้าย = ทั้งกอง</span></div>
    <div id="trinvgrid" class="grid inv10">${cells.join('')}</div>
    <div class="tiw-foot"><span>กระเป๋า ${p.inv.length} / ${cap}</span><span class="gold">ทอง ${fmt(p.gold)}</span></div>
    <p class="hint"><span class="lkdot">🔒</span> = เทรดไม่ได้ (ผูกวิญญาณ / ไอเทมเควสต์)${nLock ? ' · ' + nLock + ' ชิ้น' : ''} · <span class="lkdot">✔</span> = อยู่ในข้อเสนอแล้ว</p>`;
}
function trPaintInvWin() {
  const w = document.getElementById('trinvwin'), b = document.getElementById('trinvbody'); if (!w || !b || w.hidden) return;
  const ae = document.activeElement, keep = ae && ae.id === 'trqty' ? ae.value : null, st = (document.getElementById('trinvgrid') || {}).scrollTop || 0;
  b.innerHTML = trInvBodyHtml(); if (keep != null) { const q = document.getElementById('trqty'); q.value = keep; q.focus(); }
  const g = document.getElementById('trinvgrid'); if (g && st) g.scrollTop = st; paintIcons();
}
function trSyncWin() { // แสดงกระเป๋าข้างๆ เฉพาะตอนอยู่ในหน้าต่างเทรดที่กำลังเทรดจริง
  const show = UI.open === 'trade' && trActive() && trOnline(), w = trInvWinEl();
  w.hidden = !show; if (show) trPaintInvWin();
}

// ---------- ไอคอนอาชีพของผู้เล่น ----------
function trPaintClsIcons() {
  document.querySelectorAll('canvas[data-trcls]').forEach(c => {
    const x = c.getContext('2d'); x.clearRect(0, 0, c.width, c.height); x.imageSmoothingEnabled = false;
    try { const cls = SPR && SPR.hero && SPR.hero[c.dataset.trcls] ? c.dataset.trcls : (LOOKS && LOOKS[c.dataset.trcls] ? c.dataset.trcls : 'novice');
      const sp = heroSprite(cls, 0, 0, 0), k = Math.min(c.width / sp.width, c.height / sp.height); x.drawImage(sp, (c.width - sp.width * k) / 2, c.height - sp.height * k, sp.width * k, sp.height * k); } catch (e) { }
  });
}

function trIdleHtml() {
  const inv = TR.invite && Date.now() < TR.invite.until ? `<div class="pty-inv">🤝 <b>${esc(TR.invite.from)}</b> ขอแลกเปลี่ยนกับคุณ <button class="tiny" data-tr="accept">รับ</button> <button class="tiny" data-tr="decline">ปฏิเสธ</button></div>` : '';
  const me = G.p.name, list = (NET.onlineList || []).filter(x => x.name !== me && !x.gm && !x.jailed && x.cls !== 'gm');
  return `<div class="tr"><h3>🤝 แลกเปลี่ยน (Trade)</h3>${TR.last ? `<p class="mut">${esc(TR.last)}</p>` : ''}${inv}
    <div class="row gap" style="margin:8px 0"><input id="trName" placeholder="พิมพ์ชื่อผู้เล่นที่จะแลกเปลี่ยน" maxlength="16" autocomplete="off"><button data-tr="reqBox">ขอแลกเปลี่ยน</button></div>
    <h4 style="margin:10px 0 4px">ผู้เล่นออนไลน์</h4>
    <div class="pty-onl">${list.length ? list.slice(0, 30).map(x => `<div class="pty-ol"><span>${esc(x.name)} <small>Lv ${x.lv}</small></span><button class="tiny" data-tr="req" data-name="${esc(x.name)}">แลกเปลี่ยน</button></div>`).join('') : '<p class="mut">ไม่มีผู้เล่นอื่นออนไลน์ตอนนี้</p>'}</div>
    <p class="hint">ใส่ของได้สูงสุด ${TR_MAX_ITEMS} ช่อง + ทอง · ทั้งสองฝ่ายต้อง Lock แล้วกดยืนยัน (มีหน่วงเวลากันสลับของ) จึงจะแลกกัน · ไอเทมผูกวิญญาณและไอเทมเควสต์แลกไม่ได้ · ของที่ได้รับเข้ากระเป๋าอัตโนมัติ (ถ้าเต็มจะรอที่จดหมายตลาดกลาง) · หรือพิมพ์ /trade ชื่อ</p></div>`;
}

PANELS.trade = function () {
  if (!trOnline()) return '<h3>🤝 แลกเปลี่ยน</h3><p class="mut">ต้องเล่นแบบออนไลน์และล็อกอินก่อน จึงจะแลกเปลี่ยนกับผู้เล่นอื่นได้ (โหมดออฟไลน์ไม่มี Trade)</p>';
  if (!UI._rq || Date.now() - UI._rq > 3000) { UI._rq = Date.now(); nsend({ t: 'top' }); }
  return trActive() ? trSessionHtml() : trIdleHtml();
};

// ---------- วาดใหม่ (รักษาช่องพิมพ์ที่กำลังโฟกัสไว้) ----------
function trAfter() { afterRender(); trPaintClsIcons(); trSyncWin(); }
function trRepaint(full) {
  if (UI.open !== 'trade') { trSyncWin(); return; }
  const ae = document.activeElement, keep = ae && (ae.id === 'trName' || ae.id === 'trgold') ? { id: ae.id, v: ae.value, s: ae.selectionStart } : null;
  if (full || !trActive() || !document.getElementById('trWin')) UI.refresh();
  else { const b = document.getElementById('trWin'), tmp = document.createElement('div'); tmp.innerHTML = trSessionHtml();
    b.replaceWith(tmp.firstElementChild); trAfter(); }
  if (keep) { const e = document.getElementById(keep.id); if (e) { e.value = keep.v; e.focus(); try { e.setSelectionRange(keep.s, keep.s); } catch (x) { } } }
}
function trBadge() { const b = document.getElementById('trcnt'); if (b) b.textContent = (TR.invite && Date.now() < TR.invite.until) ? '!' : trActive() ? '●' : ''; }
function trNote(html, ms) { TR.note = html; TR.noteUntil = Date.now() + (ms || 4500); setTimeout(() => { if (Date.now() >= TR.noteUntil && trActive()) { const e = document.getElementById('trNote'); if (e) e.innerHTML = ''; } }, (ms || 4500) + 80); }
// นับถอยหลังปุ่มยืนยัน (อัปเดตเฉพาะข้อความ/ปุ่ม ไม่วาดทั้งหน้าต่างใหม่)
function trTick() {
  if (!trActive() || UI.open !== 'trade') return;
  const b = document.getElementById('trOkBtn'); if (!b) return;
  const m = TR.mine, both = m.lock && TR.theirs.lock; b.disabled = !(both && !m.ok && !trCd()); b.textContent = trOkLabel();
  const msg = document.getElementById('trMsg'); if (msg) msg.textContent = trMsgText().replace(/&amp;/g, '&');
}
setInterval(trTick, 100);

// ให้ทูลทิป/ไอคอนหาไอเทมของเทรดเจอ
const _trLookup = lookup;
lookup = function (key) { const [a, i] = key.split(':'); if (a === 'trm') return TR.mine.items[+i]; if (a === 'trt') return TR.theirs.items[+i]; if (a === 'tri') return G.p.inv[+i]; return _trLookup(key); };

// ---------- ส่งข้อเสนอ ----------
function trSendOffer(items, gold) {
  if (!trActive() || TR.phase !== 'edit') return;
  gold = Math.max(0, Math.min(G.p.gold, Math.floor(+gold) || 0));
  nsend({ t: 'tr_offer', tid: TR.tid, items: items.map(x => x.kind === 'gear' ? x : { kind: x.kind, id: x.id, n: x.n || 1 }), gold });
}
// ย้ายไอเทมจากกระเป๋าเข้าข้อเสนอ (ทำได้แม้ล็อกอยู่ — การแก้จะปลดล็อกทั้งสองฝั่งโดยอัตโนมัติ)
function trAddFromInv(idx, all) {
  if (!trActive() || TR.phase !== 'edit') return;
  const p = G.p, it = p.inv[idx]; if (!it) return;
  const why = trBlockWhy(it); if (why) { UI.toast('🔒 แลกเปลี่ยนไม่ได้: ' + why); return; }
  const items = TR.mine.items.map(x => ({ ...x }));
  if (it.kind === 'gear') {
    if (items.some(x => x.kind === 'gear' && x.uid === it.uid)) return;
    if (items.length >= TR.max) { UI.toast('ช่องเต็ม (สูงสุด ' + TR.max + ' ช่อง)'); return; }
    items.push({ ...it });
  } else {
    const q = document.getElementById('trqty'), want = all ? 1e9 : Math.max(1, Math.floor(+(q ? q.value : TR.qty)) || 1); if (!all) TR.qty = want;
    const ex = items.find(x => x.kind === it.kind && x.id === it.id), have = it.n || 1, cur = ex ? ex.n : 0, add = Math.min(want, have - cur); if (add <= 0) return;
    if (ex) ex.n += add; else { if (items.length >= TR.max) { UI.toast('ช่องเต็ม (สูงสุด ' + TR.max + ' ช่อง)'); return; } items.push({ kind: it.kind, id: it.id, n: add }); }
  }
  const g = document.getElementById('trgold'); trSendOffer(items, g ? g.value : TR.mine.gold);
}
function trRemoveOffer(i) {
  if (!trActive() || TR.phase !== 'edit' || !TR.mine.items[i]) return;
  const items = TR.mine.items.slice(); items.splice(i, 1); const g = document.getElementById('trgold'); trSendOffer(items, g ? g.value : TR.mine.gold);
}

// ---------- ข้อความจากเซิร์ฟเวอร์ ----------
function trOnMsg(m) {
  if (!G) return;
  switch (m.t) {
    case 'tr_invite': TR.invite = { from: m.from, until: Date.now() + (+m.ttl || 60) * 1000 }; UI.toast('🤝 ' + m.from + ' ขอแลกเปลี่ยนกับคุณ (กด X)'); trBadge(); setTimeout(() => { trBadge(); if (UI.open === 'trade' && !trActive()) trRepaint(true); }, (+m.ttl || 60) * 1000 + 200); if (UI.open === 'trade') trRepaint(true); break;
    case 'tr_sent': UI.toast('ส่งคำขอแลกเปลี่ยนถึง ' + m.to + ' แล้ว'); break;
    case 'tr_err': UI.toast(m.why || 'ทำรายการไม่สำเร็จ'); break;
    case 'tr_open': TR.tid = m.tid; TR.with = m.with; TR.phase = 'edit'; TR.invite = null; TR.last = ''; TR.rev = 0; TR.cdUntil = 0; TR.note = ''; TR.flash = {}; TR.max = Math.min(TR_MAX_ITEMS, +m.max || TR_MAX_ITEMS);
      TR.partner = m.partner || { name: m.with, lv: 1, cls: 'novice' };
      TR.mine = { items: [], gold: 0, lock: 0, ok: 0 }; TR.theirs = { items: [], gold: 0, lock: 0, ok: 0 };
      if (G.dialog) G.dialog = null; if (UI.open !== 'trade') UI.show('trade', 'แลกเปลี่ยนกับ ' + m.with); else trRepaint(true); trBadge(); break;
    case 'tr_state': {
      if (m.tid !== TR.tid) break;
      const prevM = TR.mine, prevT = TR.theirs, wasLocked = prevM.lock || prevT.lock;
      if (m.partner) TR.partner = m.partner;
      TR.phase = m.phase; TR.mine = m.mine; TR.theirs = m.theirs; TR.cdUntil = m.cd ? Date.now() + m.cd : 0;
      if (m.rev > TR.rev) { // มีการแก้ข้อเสนอ → ล็อกหลุดทั้งสองฝั่ง
        TR.rev = m.rev; TR.flash = {};
        if (m.by === 'them') {
          const old = new Map(prevT.items.map(x => [trKey(x), x.n || 1]));
          for (const x of m.theirs.items) if (!old.has(trKey(x)) || old.get(trKey(x)) !== (x.n || 1)) TR.flash[trKey(x)] = 1;
          if (m.theirs.gold !== prevT.gold) TR.flash.gold = 1;
          trNote('⚠ <b>' + esc(TR.with) + '</b> เปลี่ยนข้อเสนอ' + (wasLocked ? ' · ล็อกของทั้งสองฝั่งถูกปลดแล้ว — ตรวจดูอีกครั้งก่อน Lock' : ''));
          if (wasLocked) UI.toast('⚠ ' + TR.with + ' เปลี่ยนข้อเสนอ · ล็อกถูกปลด');
          setTimeout(() => { TR.flash = {}; if (UI.open === 'trade' && trActive()) trRepaint(false); }, 1700);
        } else if (wasLocked) trNote('คุณแก้ข้อเสนอ · ล็อกของทั้งสองฝั่งถูกปลด ต้อง Lock ใหม่');
      }
      trRepaint(false); break; }
    case 'tr_commit': trCommit(m.tid); break;
    case 'tr_close': {
      if (m.tid !== TR.tid) break; const ok = !!m.ok; TR.tid = 0; TR.mine = { items: [], gold: 0, lock: 0, ok: 0 }; TR.theirs = { items: [], gold: 0, lock: 0, ok: 0 }; TR.cdUntil = 0;
      TR.last = (ok ? '✅ ' : '⚠ ') + (m.why || ''); UI.toast(TR.last); chatLine(null, '[แลกเปลี่ยน] ' + (m.why || ''), ok ? '#7aff9a' : '#ffaa6a'); trBadge();
      if (typeof mkRequest === 'function') setTimeout(() => nsend({ t: 'mk_mail' }), 600);
      trRepaint(true); trSyncWin(); break; }
  }
}

// ---------- ยืนยันสุดท้าย: หักของ/ทองของตัวเองแล้วแจ้งเซิร์ฟเวอร์ ----------
function trCommit(tid) {
  if (tid !== TR.tid) return; const p = G.p, m = TR.mine;
  // ตรวจว่ายังมีของครบตามข้อเสนอ (และไม่มีไอเทมที่กลายเป็นผูกวิญญาณ/เควสต์ระหว่างทาง)
  const plan = []; let ok = p.gold >= m.gold;
  for (const o of m.items) {
    if (!ok) break;
    if (o.kind === 'gear') { const j = p.inv.findIndex(x => x.kind === 'gear' && x.uid === o.uid); if (j < 0 || trIsBound(p.inv[j])) ok = false; else plan.push({ j, take: 0 }); }
    else { const j = p.inv.findIndex(x => x.kind === o.kind && x.id === o.id); if (j < 0 || (p.inv[j].n || 1) < (o.n || 1) || itemCat(p.inv[j]) === 'quest') ok = false; else plan.push({ j, take: o.n || 1 }); }
  }
  if (!ok) { nsend({ t: 'tr_fail', tid }); UI.toast('ของ/ทองของคุณไม่ครบตามข้อเสนอ'); return; }
  // หักของ (ลบจากท้ายไปหน้าเพื่อไม่ให้ index เพี้ยน)
  const rm = []; for (const pl of plan) { const it = p.inv[pl.j]; if (pl.take && (it.n || 1) > pl.take) it.n -= pl.take; else rm.push(pl.j); }
  rm.sort((a, b) => b - a).forEach(j => p.inv.splice(j, 1)); p.gold -= m.gold;
  saveGame(); nsend({ t: 'tr_give', tid });
}

// ---------- การกดปุ่ม ----------
function trClick(e) {
  const el = e.target.closest('[data-tr]'); if (!el || el.disabled || !G) return; const a = el.dataset.tr;
  switch (a) {
    case 'req': nsend({ t: 'tr_req', name: el.dataset.name }); break;
    case 'reqBox': { const b = document.getElementById('trName'), v = b ? b.value.trim() : ''; if (!v) { UI.toast('พิมพ์ชื่อผู้เล่นก่อน'); break; } nsend({ t: 'tr_req', name: v }); b.value = ''; break; }
    case 'accept': nsend({ t: 'tr_acc' }); TR.invite = null; trBadge(); break;
    case 'decline': nsend({ t: 'tr_dec' }); TR.invite = null; trBadge(); trRepaint(true); break;
    case 'cancel': nsend({ t: 'tr_cancel', tid: TR.tid }); break;
    case 'lock': { const g = document.getElementById('trgold'); trSendOfferThenLock(g ? g.value : TR.mine.gold); break; }
    case 'unlock': nsend({ t: 'tr_unlock', tid: TR.tid }); break;
    case 'ok': if (trCd() > 0) { UI.toast('รอสักครู่ก่อนกดยืนยัน (กันสลับของ)'); break; } nsend({ t: 'tr_ok', tid: TR.tid }); break;
  }
}
function trSendOfferThenLock(goldVal) { // ส่งทองล่าสุดก่อนล็อก — เฉพาะเมื่อทองเปลี่ยนจริง
  const g = Math.max(0, Math.min(G.p.gold, Math.floor(+goldVal) || 0)); if (g !== TR.mine.gold) trSendOffer(TR.mine.items, g); nsend({ t: 'tr_lock', tid: TR.tid }); }

// ---------- ลาก/วาง · คลิกขวา · ดับเบิลคลิก ----------
function trBindInvWin(w) {
  w.addEventListener('contextmenu', e => { const c = e.target.closest('[data-tri]'); if (!c) return; e.preventDefault(); if (c.classList.contains('inoffer')) { const k = trKey(G.p.inv[+c.dataset.tri]), j = TR.mine.items.findIndex(x => trKey(x) === k); if (j >= 0) trRemoveOffer(j); return; } trAddFromInv(+c.dataset.tri, e.shiftKey); });
  w.addEventListener('dblclick', e => { const c = e.target.closest('[data-tri]'); if (c && !c.classList.contains('inoffer')) trAddFromInv(+c.dataset.tri, e.shiftKey); });
  w.addEventListener('mousemove', e => { const t = e.target.closest('[data-tip]'); if (!t) return hideTip(); const it = lookup(t.dataset.tip); if (!it) return hideTip();
    const why = t.dataset.why; showTip(itemTip(it, why ? `<div class="bad" style="margin-top:4px">🔒 แลกเปลี่ยนไม่ได้ · ${esc(why)}</div>` : ''), e); });
  w.addEventListener('mouseleave', hideTip);
  w.addEventListener('keydown', e => { if (e.target.id !== 'trqty') return; e.stopPropagation(); if (e.key === 'Escape' || e.key === 'Enter') e.target.blur(); }, true);
  w.addEventListener('input', e => { if (e.target.id === 'trqty') TR.qty = Math.max(1, Math.floor(+e.target.value) || 1); });
}
function trBind() {
  const pb = $('#pbody'); if (!pb) return;
  pb.addEventListener('click', trClick);
  pb.addEventListener('contextmenu', e => { const c = e.target.closest('[data-trm]'); if (!c) return; e.preventDefault(); trRemoveOffer(+c.dataset.trm); });
  pb.addEventListener('dblclick', e => { const c = e.target.closest('[data-trm]'); if (c) trRemoveOffer(+c.dataset.trm); });
  const guard = ev => pb.addEventListener(ev, e => { const t = e.target; if (!t.id || t.id.indexOf('tr') !== 0) return; e.stopPropagation();
    if (ev === 'keydown') { if (e.key === 'Escape') t.blur(); if (e.key === 'Enter') { t.blur(); if (t.id === 'trName') { const b = pb.querySelector('[data-tr="reqBox"]'); if (b) b.click(); } } return; }
  }, true);
  ['input', 'keydown'].forEach(guard);
  // ช่องทอง: ส่งเมื่อออกจากช่อง (ยกเว้นกำลังจะกดปุ่ม Lock ซึ่งจะส่งเองอย่างเป็นลำดับ)
  pb.addEventListener('focusout', e => { if (e.target.id !== 'trgold' || !trActive() || TR.phase !== 'edit') return; const r = e.relatedTarget;
    if (r && r.dataset && r.dataset.tr) return;
    const g = Math.max(0, Math.min(G.p.gold, Math.floor(+e.target.value) || 0)); if (g !== TR.mine.gold) trSendOffer(TR.mine.items, g); else e.target.value = g; });
  // ลากไอเทม: กระเป๋า → ฝั่งเรา = ใส่ · ช่องข้อเสนอ → กระเป๋า = เอาออก (ฝั่งคู่ค้าไม่รับการวาง)
  document.addEventListener('dragstart', e => { const c = e.target.closest && e.target.closest('[data-tri],[data-trm]'); if (!c || !trActive()) return;
    TR.drag = c.dataset.tri != null ? { from: 'inv', i: +c.dataset.tri } : { from: 'offer', i: +c.dataset.trm };
    try { e.dataTransfer.setData('text/plain', 'trade-item'); e.dataTransfer.effectAllowed = 'move'; } catch (x) { } hideTip(); });
  const zone = e => { if (!TR.drag) return null; const t = e.target.closest ? e.target.closest('#trMineSide, #trinvwin') : null; if (!t) return null; return (t.id === 'trMineSide') === (TR.drag.from === 'inv') ? t : null; };
  const clr = () => document.querySelectorAll('.dropok').forEach(x => x.classList.remove('dropok'));
  document.addEventListener('dragover', e => { const z = zone(e); clr(); if (!z) return; e.preventDefault(); z.classList.add('dropok'); });
  document.addEventListener('drop', e => { const z = zone(e), d = TR.drag; clr(); TR.drag = null; if (!z || !d) return; e.preventDefault(); if (d.from === 'inv') trAddFromInv(d.i, e.shiftKey); else trRemoveOffer(d.i); });
  document.addEventListener('dragend', () => { TR.drag = null; clr(); });
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', trBind); else trBind();

// หน้าต่างเทรดกว้างขึ้นเมื่อมีเซสชัน · กระเป๋าเปิดข้างๆ · ปิดหน้าต่างระหว่างจัดของ = ยกเลิกเทรด (มาตรฐานเกม MMORPG)
const _trRefresh = UI.refresh; UI.refresh = function () { const pn = $('#panel'); if (pn) pn.classList.toggle('tr-open', UI.open === 'trade' && trActive() && trOnline()); const r = _trRefresh.call(UI); trPaintClsIcons(); trSyncWin(); return r; };
const _trClose = UI.close; UI.close = function () { if (UI.open === 'trade' && trActive() && TR.phase === 'edit') nsend({ t: 'tr_cancel', tid: TR.tid }); const r = _trClose.call(UI); const pn = $('#panel'); if (pn) pn.classList.remove('tr-open'); trSyncWin(); return r; };
setInterval(() => { trBadge(); }, 2000);

(function () {
  const s = document.createElement('style');
  s.textContent = `
.panel.tr-open { left:16px; top:46px; transform:none; width:668px; max-height:636px; }
.trinvwin { left:696px; top:46px; transform:none; width:568px; max-height:636px; z-index:19; } .trinvwin[hidden] { display:none; }
#trinvbody { padding:10px 10px; overflow:auto; font-size:14px; } #trinvgrid { max-height:350px; overflow-y:auto; scrollbar-width:thin; scrollbar-color:#6a4a18 transparent; } .grid.inv10 { grid-template-columns:repeat(10,50px); }
.tiw-tools { display:flex; align-items:center; gap:12px; margin-bottom:6px; } .tiw-foot { display:flex; justify-content:space-between; margin:6px 2px 2px; color:var(--mut); font-size:13px; }
.tw-halves { display:flex; gap:6px; align-items:stretch; } .tw-mid { align-self:center; font-size:26px; color:var(--gold); }
.tw-side { flex:1; min-width:0; padding:8px 9px 6px; background:linear-gradient(#17120e,#0d0a08); border:2px solid #4a3d2a; box-shadow:inset 0 0 18px #000a; transition:border-color .2s, box-shadow .2s; }
.tw-side.theirs { background:linear-gradient(#14121a,#0b0a10); }
.tw-side header { display:flex; align-items:center; gap:8px; margin-bottom:6px; padding-bottom:5px; border-bottom:1px solid #2a241c; }
.tw-ic { background:#0c0a08; border:1px solid #3a3040; flex:none; } .tw-who { display:flex; flex-direction:column; line-height:1.25; min-width:0; flex:1; } .tw-who b { overflow:hidden; text-overflow:ellipsis; white-space:nowrap; } .tw-who small { color:var(--mut); }
.tw-st { font-size:12px; white-space:nowrap; } .tr-ok { color:#ffd84a; font-weight:700; } .tr-lk { color:#6aff9a; font-weight:700; }
.tw-grid { display:grid; grid-template-columns:repeat(4,52px); grid-auto-rows:52px; gap:3px; padding:6px; background:#0d0b08; border:1px solid #2a241c; width:max-content; margin:0 auto; }
.tw-grid .cell { width:52px; height:52px; } .tw-grid .cell canvas { left:4px; top:4px; } .tw-grid .cell.empty { cursor:default; } .tw-grid .cell.empty i { position:absolute; right:3px; bottom:1px; font-style:normal; font-size:10px; color:#3a3328; }
.tw-side.theirs .cell { cursor:help; } .tw-side.mine .cell:not(.empty) { cursor:grab; }
.trgold { display:flex; align-items:center; gap:6px; margin:7px 2px 2px; font-size:13px; color:var(--mut); } .trgold.ro { padding:3px 6px; background:#0d0b08; border:1px solid #2a241c; } .trgold b { font-size:15px; }
.trgold input, #trName, .trg input { background:#0e0b08; border:1px solid #4a3818; color:#e8dcc0; padding:4px 8px; font:inherit; box-sizing:border-box; } #trgold { width:118px; } #trqty { width:70px; } #trName { flex:1; }
.trg { display:inline-flex; gap:6px; align-items:center; font-size:13px; color:var(--mut); }
.tw-cap { margin-top:5px; font-size:11px; color:#6a6050; text-align:center; }
/* สถานะกรอบ: ปกติ = เทา/ทอง · ล็อก = เขียวเรืองแสง · ยืนยัน = ทองสว่าง */
.tw-side.locked { border-color:#4aff8a; box-shadow:inset 0 0 18px #000a, 0 0 14px #2aff7a88, 0 0 2px #7affb0; animation:trGlow 1.6s ease-in-out infinite; }
.tw-side.confirmed { border-color:#ffd84a; box-shadow:inset 0 0 18px #000a, 0 0 18px #ffd84acc, 0 0 3px #fff2b0; }
@keyframes trGlow { 50% { box-shadow:inset 0 0 18px #000a, 0 0 24px #2aff7acc, 0 0 3px #b8ffd0; } }
.cell.flash, .trgold.flash { animation:trFlash .55s ease-in-out 3; } @keyframes trFlash { 50% { outline:2px solid #ff9a3a; box-shadow:0 0 14px #ff9a3a; } }
.tw-msg { margin:8px 0 2px; text-align:center; color:#d8c08a; font-size:13px; min-height:18px; } .tw-note { margin-top:8px; padding:5px 8px; text-align:center; background:#3a1c0e; border:1px solid #ff9a3a; color:#ffd0a0; font-size:13px; }
.tr h4 { margin:2px 0 4px; } .tr-btns { margin:6px 0 4px; display:flex; gap:8px; align-items:center; justify-content:center; flex-wrap:wrap; }
.tr-btns button { min-width:120px; padding:7px 14px; } .tr-btns button.tr-lockbtn { border-color:#4aff8a; color:#9affc0; font-weight:700; } .tr-btns button.tr-go { border-color:#ffd84a; color:#ffd84a; font-weight:700; min-width:160px; } .tr-btns button.tr-go:disabled { border-color:#4a3818; color:#8a7a5a; }
.tr-btns button.tr-cancel { background:linear-gradient(#4a1a14,#2a0e0a); border-color:#7a2a22; }
/* ช่องกระเป๋า: ทำเทาไอเทมที่เทรดไม่ได้ · ของที่ใส่ในข้อเสนอแล้ว */
.cell.locked { filter:grayscale(1) brightness(.45); cursor:not-allowed; } .cell.locked:hover { outline:1px solid #ff5a4a; } .cell.inoffer { filter:brightness(.5); opacity:.8; } .cell .lk { position:absolute; left:2px; top:1px; font-size:11px; text-shadow:0 0 3px #000; filter:none; }
.cell.locked .lk { filter:grayscale(0) brightness(2.2); } .lkdot { font-size:11px; }
.dropok { outline:2px dashed #6aff9a; outline-offset:-4px; } .tw-side.dropok { background:linear-gradient(#10200f,#0a140a); }
#menu [data-open="trade"] i { font-style:normal; color:#7aff9a; margin-left:3px; }
@media (prefers-reduced-motion: reduce) { .tw-side.locked, .cell.flash, .trgold.flash { animation:none; } }
`;
  document.head.appendChild(s);
})();
