// ===== ระบบแลกเปลี่ยน (Trade) ระหว่างผู้เล่น — ฝั่งเกม · กด X หรือปุ่ม "แลกเปลี่ยน" =====
// ขั้นตอน: ขอเทรด → อีกฝ่ายรับ → ใส่ของ/ทอง → "ล็อกข้อเสนอ" ทั้งคู่ → "ยืนยัน" ทั้งคู่ → ระบบหักของแล้วส่งให้กันทางจดหมาย
// ถ้าฝ่ายใดแก้ข้อเสนอ การล็อก/ยืนยันของทั้งคู่จะถูกรีเซ็ต (กันหลอกสลับของตอนจะกดยืนยัน)
const TR = { tid: 0, with: '', phase: '', mine: { items: [], gold: 0, lock: 0, ok: 0 }, theirs: { items: [], gold: 0, lock: 0, ok: 0 }, invite: null, sentTo: '', last: '', qty: 1 };
const TR_MAX_ITEMS = 8;

const trOnline = () => typeof NET !== 'undefined' && !!(NET.logged && NET.online);
const trActive = () => TR.tid > 0;
const trTradable = it => !!it && mkValid(it) && itemCat(it) !== 'quest' && !(typeof isQuestItem === 'function' && isQuestItem(it));

// ---------- ส่วนประกอบหน้าต่าง ----------
function trOfferCell(it, key, i, act) { return `<span data-tr="${act}" data-i="${i}">${cell(it, key, i)}</span>`; }
function trSideHtml(side, key, removable) {
  let h = '<div class="trgrid">';
  for (let i = 0; i < TR_MAX_ITEMS; i++) { const it = side.items[i]; h += it ? trOfferCell(it, key, i, removable ? 'rem' : 'none') : '<div class="cell empty"></div>'; }
  return h + '</div><div class="trgold">💰 <b class="gold">' + fmt(side.gold) + '</b> ทอง</div>';
}
function trStatus(side) { return side.ok ? '<span class="tr-ok">✔ ยืนยันแล้ว</span>' : side.lock ? '<span class="tr-lk">🔒 ล็อกแล้ว</span>' : '<span class="mut">กำลังจัดของ…</span>'; }

function trInvHtml() {
  const p = G.p, used = {}; for (const it of TR.mine.items) used[it.kind === 'gear' ? 'g' + it.uid : it.kind + ':' + it.id] = it.n || 1;
  let h = '<div class="trinv">';
  p.inv.forEach((it, i) => {
    if (!trTradable(it)) return;
    const k = it.kind === 'gear' ? 'g' + it.uid : it.kind + ':' + it.id, off = used[k] || 0, free = (it.n || 1) - off;
    if (free <= 0) return; h += `<span data-tr="add" data-i="${i}">${cell(it, 'tri', i)}</span>`;
  });
  return h + '</div>';
}

function trBtnsHtml() {
  const m = TR.mine, t = TR.theirs, both = m.lock && t.lock;
  if (TR.phase === 'commit') return '<p class="mut">⏳ กำลังโอนของ… โปรดรอสักครู่</p>';
  let h = '';
  if (!m.lock) h += '<button data-tr="lock">🔒 ล็อกข้อเสนอ</button>';
  else if (!both) h += '<button data-tr="unlock">แก้ไขข้อเสนอ</button><span class="mut"> รออีกฝ่ายล็อก…</span>';
  else if (!m.ok) h += '<button data-tr="ok" class="tr-go">✔ ยืนยันแลกเปลี่ยน</button><button data-tr="unlock">แก้ไขข้อเสนอ</button>';
  else h += '<span class="mut">รออีกฝ่ายยืนยัน…</span>';
  return h + '<button data-tr="cancel">ยกเลิกเทรด</button>';
}

function trSessionHtml() {
  return `<div class="tr">
    <div class="tr-cols">
      <div class="tr-col"><h4>ข้อเสนอของคุณ <span id="trMS">${trStatus(TR.mine)}</span></h4><div id="trMine">${trSideHtml(TR.mine, 'trm', true)}</div>
        <label class="trg">ทองที่เสนอ <input id="trgold" type="number" min="0" max="999999999" value="${TR.mine.gold}" ${TR.mine.lock ? 'disabled' : ''}> <small class="mut">(คุณมี ${fmt(G.p.gold)})</small></label></div>
      <div class="tr-mid">⇄</div>
      <div class="tr-col"><h4>${esc(TR.with)} เสนอ <span id="trTS">${trStatus(TR.theirs)}</span></h4><div id="trTheirs">${trSideHtml(TR.theirs, 'trt', false)}</div></div>
    </div>
    <div class="tr-btns" id="trBtns">${trBtnsHtml()}</div>
    <h4 style="margin:8px 0 3px">กระเป๋าของคุณ <small class="mut">(คลิกไอเทมเพื่อเพิ่ม · คลิกในช่องข้อเสนอเพื่อเอาออก · ไอเทมเควสต์เทรดไม่ได้)</small>
      <label class="trg" style="display:inline-flex;margin-left:8px">จำนวน <input id="trqty" type="number" min="1" max="9999" value="${TR.qty}"></label></h4>
    <div id="trInv" class="trinvbox">${trInvHtml()}</div></div>`;
}

function trIdleHtml() {
  const inv = TR.invite && Date.now() < TR.invite.until ? `<div class="pty-inv">🤝 <b>${esc(TR.invite.from)}</b> ขอแลกเปลี่ยนกับคุณ <button class="tiny" data-tr="accept">รับ</button> <button class="tiny" data-tr="decline">ปฏิเสธ</button></div>` : '';
  const me = G.p.name, list = (NET.onlineList || []).filter(x => x.name !== me && !x.gm && !x.jailed && x.cls !== 'gm');
  return `<div class="tr"><h3>🤝 แลกเปลี่ยน (Trade)</h3>${TR.last ? `<p class="mut">${esc(TR.last)}</p>` : ''}${inv}
    <div class="row gap" style="margin:8px 0"><input id="trName" placeholder="พิมพ์ชื่อผู้เล่นที่จะแลกเปลี่ยน" maxlength="16" autocomplete="off"><button data-tr="reqBox">ขอแลกเปลี่ยน</button></div>
    <h4 style="margin:10px 0 4px">ผู้เล่นออนไลน์</h4>
    <div class="pty-onl">${list.length ? list.slice(0, 30).map(x => `<div class="pty-ol"><span>${esc(x.name)} <small>Lv ${x.lv}</small></span><button class="tiny" data-tr="req" data-name="${esc(x.name)}">แลกเปลี่ยน</button></div>`).join('') : '<p class="mut">ไม่มีผู้เล่นอื่นออนไลน์ตอนนี้</p>'}</div>
    <p class="hint">ใส่ของได้สูงสุด ${TR_MAX_ITEMS} ชิ้น + ทอง · ทั้งสองฝ่ายต้องล็อกแล้วกดยืนยัน จึงจะแลกกัน · ของที่ได้รับเข้ากระเป๋าอัตโนมัติ (ถ้าเต็มจะรอที่จดหมายตลาดกลาง) · หรือพิมพ์ /trade ชื่อ</p></div>`;
}

PANELS.trade = function () {
  if (!trOnline()) return '<h3>🤝 แลกเปลี่ยน</h3><p class="mut">ต้องเล่นแบบออนไลน์และล็อกอินก่อน จึงจะแลกเปลี่ยนกับผู้เล่นอื่นได้ (โหมดออฟไลน์ไม่มี Trade)</p>';
  if (!UI._rq || Date.now() - UI._rq > 3000) { UI._rq = Date.now(); nsend({ t: 'top' }); }
  return trActive() ? trSessionHtml() : trIdleHtml();
};

// ---------- อัปเดตบางส่วน (ไม่ล้างช่องพิมพ์) ----------
function trRepaint(full) {
  if (UI.open !== 'trade') return;
  const g = document.getElementById('trgold'), ae = document.activeElement;
  if (full || !g || !trActive()) { const keep = ae && (ae.id === 'trName') ? ae.value : null; UI.refresh(); if (keep != null && document.getElementById('trName')) document.getElementById('trName').value = keep; return; }
  const set = (id, h) => { const e = document.getElementById(id); if (e) e.innerHTML = h; };
  set('trMine', trSideHtml(TR.mine, 'trm', true)); set('trTheirs', trSideHtml(TR.theirs, 'trt', false));
  set('trMS', trStatus(TR.mine)); set('trTS', trStatus(TR.theirs)); set('trBtns', trBtnsHtml()); set('trInv', trInvHtml());
  g.disabled = !!TR.mine.lock; if (ae !== g) g.value = TR.mine.gold;
  afterRender();
}
function trBadge() { const b = document.getElementById('trcnt'); if (b) b.textContent = (TR.invite && Date.now() < TR.invite.until) ? '!' : trActive() ? '●' : ''; }

// ให้ทูลทิป/ไอคอนหาไอเทมของเทรดเจอ
const _trLookup = lookup;
lookup = function (key) { const [a, i] = key.split(':'); if (a === 'trm') return TR.mine.items[+i]; if (a === 'trt') return TR.theirs.items[+i]; if (a === 'tri') return G.p.inv[+i]; return _trLookup(key); };

// ---------- ส่งข้อเสนอ ----------
function trSendOffer(items, gold) {
  if (!trActive()) return;
  gold = Math.max(0, Math.min(G.p.gold, Math.floor(+gold) || 0));
  nsend({ t: 'tr_offer', tid: TR.tid, items: items.map(x => x.kind === 'gear' ? x : { kind: x.kind, id: x.id, n: x.n || 1 }), gold });
}

// ---------- ข้อความจากเซิร์ฟเวอร์ ----------
function trOnMsg(m) {
  if (!G) return;
  switch (m.t) {
    case 'tr_invite': TR.invite = { from: m.from, until: Date.now() + (+m.ttl || 60) * 1000 }; UI.toast('🤝 ' + m.from + ' ขอแลกเปลี่ยนกับคุณ (กด X)'); trBadge(); setTimeout(() => { trBadge(); if (UI.open === 'trade' && !trActive()) trRepaint(true); }, (+m.ttl || 60) * 1000 + 200); if (UI.open === 'trade') trRepaint(true); break;
    case 'tr_sent': UI.toast('ส่งคำขอแลกเปลี่ยนถึง ' + m.to + ' แล้ว'); break;
    case 'tr_err': UI.toast(m.why || 'ทำรายการไม่สำเร็จ'); break;
    case 'tr_open': TR.tid = m.tid; TR.with = m.with; TR.phase = 'edit'; TR.invite = null; TR.last = ''; TR.mine = { items: [], gold: 0, lock: 0, ok: 0 }; TR.theirs = { items: [], gold: 0, lock: 0, ok: 0 };
      if (G.dialog) G.dialog = null; if (UI.open !== 'trade') UI.show('trade', 'แลกเปลี่ยนกับ ' + m.with); else trRepaint(true); trBadge(); break;
    case 'tr_state': if (m.tid !== TR.tid) break; TR.phase = m.phase; TR.mine = m.mine; TR.theirs = m.theirs; trRepaint(false); break;
    case 'tr_commit': trCommit(m.tid); break;
    case 'tr_close': {
      if (m.tid !== TR.tid) break; const ok = !!m.ok; TR.tid = 0; TR.mine = { items: [], gold: 0, lock: 0, ok: 0 }; TR.theirs = { items: [], gold: 0, lock: 0, ok: 0 };
      TR.last = (ok ? '✅ ' : '⚠ ') + (m.why || ''); UI.toast(TR.last); chatLine(null, '[แลกเปลี่ยน] ' + (m.why || ''), ok ? '#7aff9a' : '#ffaa6a'); trBadge();
      if (typeof mkRequest === 'function') setTimeout(() => nsend({ t: 'mk_mail' }), 600);
      trRepaint(true); break; }
  }
}

// ---------- ยืนยันสุดท้าย: หักของ/ทองของตัวเองแล้วแจ้งเซิร์ฟเวอร์ ----------
function trCommit(tid) {
  if (tid !== TR.tid) return; const p = G.p, m = TR.mine;
  // ตรวจว่ายังมีของครบตามข้อเสนอ
  const plan = []; let ok = p.gold >= m.gold;
  for (const o of m.items) {
    if (!ok) break;
    if (o.kind === 'gear') { const j = p.inv.findIndex(x => x.kind === 'gear' && x.uid === o.uid); if (j < 0) ok = false; else plan.push({ j, take: 0 }); }
    else { const j = p.inv.findIndex(x => x.kind === o.kind && x.id === o.id); if (j < 0 || (p.inv[j].n || 1) < (o.n || 1)) ok = false; else plan.push({ j, take: o.n || 1 }); }
  }
  if (!ok) { nsend({ t: 'tr_fail', tid }); UI.toast('ของ/ทองของคุณไม่ครบตามข้อเสนอ'); return; }
  // หักของ (ลบจากท้ายไปหน้าเพื่อไม่ให้ index เพี้ยน)
  const rm = []; for (const pl of plan) { const it = p.inv[pl.j]; if (pl.take && (it.n || 1) > pl.take) it.n -= pl.take; else rm.push(pl.j); }
  rm.sort((a, b) => b - a).forEach(j => p.inv.splice(j, 1)); p.gold -= m.gold;
  saveGame(); nsend({ t: 'tr_give', tid });
}

// ---------- การกดปุ่ม ----------
function trClick(e) {
  const el = e.target.closest('[data-tr]'); if (!el || el.disabled || !G) return; const a = el.dataset.tr, p = G.p;
  switch (a) {
    case 'req': nsend({ t: 'tr_req', name: el.dataset.name }); break;
    case 'reqBox': { const b = document.getElementById('trName'), v = b ? b.value.trim() : ''; if (!v) { UI.toast('พิมพ์ชื่อผู้เล่นก่อน'); break; } nsend({ t: 'tr_req', name: v }); b.value = ''; break; }
    case 'accept': nsend({ t: 'tr_acc' }); TR.invite = null; trBadge(); break;
    case 'decline': nsend({ t: 'tr_dec' }); TR.invite = null; trBadge(); trRepaint(true); break;
    case 'cancel': nsend({ t: 'tr_cancel', tid: TR.tid }); break;
    case 'lock': { const g = document.getElementById('trgold'); trSendOfferThenLock(g ? g.value : TR.mine.gold); break; }
    case 'unlock': nsend({ t: 'tr_unlock', tid: TR.tid }); break;
    case 'ok': nsend({ t: 'tr_ok', tid: TR.tid }); break;
    case 'rem': { if (TR.mine.lock) { UI.toast('กดแก้ไขข้อเสนอก่อน'); break; } const items = TR.mine.items.slice(); items.splice(+el.dataset.i, 1); trSendOffer(items, TR.mine.gold); break; }
    case 'add': {
      if (TR.mine.lock) { UI.toast('กดแก้ไขข้อเสนอก่อน'); break; }
      const it = p.inv[+el.dataset.i]; if (!trTradable(it)) { UI.toast('ไอเทมนี้เทรดไม่ได้'); break; }
      const items = TR.mine.items.map(x => ({ ...x }));
      const q = document.getElementById('trqty'), want = Math.max(1, Math.floor(+(q ? q.value : 1)) || 1); TR.qty = want;
      if (it.kind === 'gear') { if (items.some(x => x.kind === 'gear' && x.uid === it.uid)) break; if (items.length >= TR_MAX_ITEMS) { UI.toast('ใส่ได้สูงสุด ' + TR_MAX_ITEMS + ' ชิ้น'); break; } items.push({ ...it }); }
      else { const ex = items.find(x => x.kind === it.kind && x.id === it.id), have = it.n || 1, cur = ex ? ex.n : 0, add = Math.min(want, have - cur); if (add <= 0) break;
        if (ex) ex.n += add; else { if (items.length >= TR_MAX_ITEMS) { UI.toast('ใส่ได้สูงสุด ' + TR_MAX_ITEMS + ' ชิ้น'); break; } items.push({ kind: it.kind, id: it.id, n: add }); } }
      trSendOffer(items, document.getElementById('trgold') ? document.getElementById('trgold').value : TR.mine.gold); break; }
  }
}
function trSendOfferThenLock(goldVal) { // ส่งทองล่าสุดก่อนล็อก — เฉพาะเมื่อทองเปลี่ยนจริง (การส่งข้อเสนอจะรีเซ็ตการล็อกของอีกฝ่ายด้วย)
  const g = Math.max(0, Math.min(G.p.gold, Math.floor(+goldVal) || 0)); if (g !== TR.mine.gold) trSendOffer(TR.mine.items, g); nsend({ t: 'tr_lock', tid: TR.tid }); }

function trBind() {
  const pb = $('#pbody'); if (!pb) return;
  pb.addEventListener('click', trClick);
  const guard = ev => pb.addEventListener(ev, e => { const t = e.target; if (!t.id || t.id.indexOf('tr') !== 0) return; e.stopPropagation();
    if (ev === 'keydown') { if (e.key === 'Escape') t.blur(); if (e.key === 'Enter') { t.blur(); if (t.id === 'trName') { const b = pb.querySelector('[data-tr="reqBox"]'); if (b) b.click(); } } return; }
    if (ev === 'change' && t.id === 'trgold' && trActive() && !TR.mine.lock) trSendOffer(TR.mine.items, t.value);
  }, true);
  ['input', 'keydown', 'change'].forEach(guard);
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', trBind); else trBind();

const _trRefresh = UI.refresh; UI.refresh = function () { const pn = $('#panel'); if (pn) pn.classList.toggle('tr-open', UI.open === 'trade'); return _trRefresh.call(UI); };
setInterval(() => { trBadge(); }, 2000);

(function () {
  const s = document.createElement('style');
  s.textContent = `
.panel.tr-open { max-height:640px; }
.tr-cols { display:flex; gap:10px; align-items:flex-start; } .tr-col { flex:1; min-width:0; } .tr-mid { align-self:center; font-size:26px; color:var(--gold); }
.tr h4 { margin:2px 0 4px; display:flex; justify-content:space-between; align-items:center; gap:6px; }
.trgrid, .trinv { display:grid; grid-template-columns:repeat(4,52px); gap:3px; padding:6px; background:#120f0b; border:1px solid #2a241c; width:max-content; }
.trinvbox { max-height:230px; overflow:auto; } .trinv { grid-template-columns:repeat(10,52px); width:auto; }
.trgold { margin-top:4px; } .trg { display:inline-flex; gap:6px; align-items:center; font-size:13px; color:var(--mut); margin-top:4px; }
.trg input, #trName { background:#0e0b08; border:1px solid #4a3818; color:#e8dcc0; padding:4px 8px; font:inherit; box-sizing:border-box; } #trName { flex:1; } #trgold { width:120px; } #trqty { width:70px; }
.tr-btns { margin:10px 0 2px; display:flex; gap:8px; align-items:center; flex-wrap:wrap; } .tr-ok { color:#7aff9a; } .tr-lk { color:#ffd84a; }
.tr-btns button.tr-go { border-color:#7aff9a; color:#7aff9a; font-weight:700; }
#menu [data-open="trade"] i { font-style:normal; color:#7aff9a; margin-left:3px; }
`;
  document.head.appendChild(s);
})();
