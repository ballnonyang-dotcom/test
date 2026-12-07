// ===== ตลาดกลาง (Central Market) — ฝั่งเกม =====
// หน้าต่างกด M หรือปุ่ม "ตลาดกลาง" · แท็บ: ตลาด / ลงขาย / ของฉัน / จดหมาย
// ของที่ลงขายถูกเก็บบนเซิร์ฟเวอร์ · เงินและของที่ได้รับมาทางกล่องจดหมาย (รับอัตโนมัติเมื่อกระเป๋ามีที่ว่าง)
const MK = {
  list: [], view: [], mail: [], mailn: 0, tab: 'browse', cat: null, q: '', sort: 'new', sel: null,
  pending: {}, ref: 1, lastReq: 0, skew: 0, fee: .05, confirmId: null, loaded: false,
};
const MK_SORTS = [['new', 'ใหม่สุด'], ['pa', 'ราคาถูกสุด'], ['pd', 'ราคาแพงสุด'], ['name', 'ชื่อ']];
const MK_HOURS = [[12, '12 ชั่วโมง'], [24, '24 ชั่วโมง'], [48, '48 ชั่วโมง'], [72, '72 ชั่วโมง']];
const MK_MAX = 10;

const mkOnline = () => typeof NET !== 'undefined' && !!(NET.logged && NET.online);
function mkValid(it) {
  if (!it) return false;
  if (it.kind === 'gear') return !!(RARITY[it.rar] && SLOT_TH[it.slot]);
  if (it.kind === 'potion') return !!POTIONS.find(p => p.id === it.id);
  if (it.kind === 'rune') return !!RUNES.find(r => r.id === it.id);
  if (it.kind === 'mat') return !!MATS[it.id];
  return false;
}
const mkName = it => { try { return itemName(it) + (it.n > 1 ? ' ×' + it.n : ''); } catch (e) { return '?'; } };
const mkColor = it => { try { return itemColor(it); } catch (e) { return '#ccc'; } };
const mkLeft = ms => { if (ms <= 0) return 'หมดเวลา'; const m = Math.floor(ms / 60000), h = Math.floor(m / 60); return h >= 1 ? h + ' ชม. ' + (m % 60) + ' น.' : Math.max(1, m) + ' นาที'; };
const mkUnit = l => l.item.n > 1 ? Math.ceil(l.price / l.item.n) : l.price;
const mkNet = price => price - Math.floor(price * MK.fee);

function mkRequest(force) {
  if (!mkOnline()) return; const now = Date.now();
  if (!force && now - MK.lastReq < 1200) return; MK.lastReq = now;
  nsend({ t: 'mk_browse' }); nsend({ t: 'mk_mail' });
}
function mkFreeSlots() { return Math.max(0, bagCap(G.p) - G.p.inv.length); }
const mkRefreshSoon = () => setTimeout(() => mkRequest(true), 350);
function mkClaim() { if (mkOnline() && G) nsend({ t: 'mk_claim', free: mkFreeSlots() }); }

// ---------- คำนวณรายการที่แสดงในแท็บ "ตลาด" ----------
function mkBuildView() {
  const q = MK.q.trim().toLowerCase(), me = G.p.name;
  let v = MK.list.filter(l => mkValid(l.item));
  if (MK.cat) v = v.filter(l => itemCat(l.item) === MK.cat);
  if (q) v = v.filter(l => mkName(l.item).toLowerCase().includes(q) || String(l.seller).toLowerCase().includes(q));
  const cmp = { new: (a, b) => b.id - a.id, pa: (a, b) => mkUnit(a) - mkUnit(b) || b.id - a.id, pd: (a, b) => mkUnit(b) - mkUnit(a) || b.id - a.id,
    name: (a, b) => mkName(a.item).localeCompare(mkName(b.item), 'th') || mkUnit(a) - mkUnit(b) }[MK.sort];
  v.sort(cmp); MK.view = v; return v;
}
const mkMine = () => MK.list.filter(l => l.mine && mkValid(l.item));

function mkRow(l, i, mode) {
  const it = l.item, left = l.exp - (Date.now() + MK.skew);
  let btn;
  if (mode === 'mine') btn = `<button data-mk="cancel" data-id="${l.id}">ยกเลิก</button>`;
  else if (l.mine) btn = '<span class="mut">ของคุณ</span>';
  else { const sure = MK.confirmId === l.id, afford = G.p.gold >= l.price;
    btn = `<button data-mk="buy" data-id="${l.id}" ${afford ? '' : 'disabled title="ทองไม่พอ"'} class="${sure ? 'mk-sure' : ''}">${sure ? 'ยืนยันซื้อ?' : 'ซื้อ'}</button>`; }
  const k = mode === 'mine' ? 'mkm' : 'mkl';
  return `<div class="mkrow" data-tip="${k}:${i}">${cell(it, k, i)}<div><span style="color:${mkColor(it)}">${esc(mkName(it))}</span><br><small class="mut">${mode === 'mine' ? '' : 'ผู้ขาย ' + esc(l.seller) + ' · '}เหลือ ${mkLeft(left)}</small></div>`
    + `<div style="text-align:right"><b class="gold">${fmt(l.price)} ทอง</b>${it.n > 1 ? `<br><small class="mut">ชิ้นละ ~${fmt(mkUnit(l))}</small>` : ''}</div><div>${btn}</div></div>`;
}
function mkListHtml() {
  const v = mkBuildView();
  if (!MK.loaded) return '<p class="mut">กำลังโหลดรายการ…</p>';
  return v.length ? v.map((l, i) => mkRow(l, i, 'browse')).join('') : '<p class="mut">ไม่พบสินค้า — ลองเปลี่ยนคำค้นหรือหมวด</p>';
}
function mkPaintList() { const el = $('#mklist'); if (!el) return false; el.innerHTML = mkListHtml(); afterRender(); return true; }

// ---------- หน้าต่าง ----------
PANELS.market = function () {
  const p = G.p;
  if (!mkOnline()) return '<p class="mut">ตลาดกลางใช้ได้เฉพาะตอนเล่นออนไลน์ (เข้าสู่ระบบด้วยบัญชี) — ตอนนี้ออฟไลน์อยู่</p>';
  const mine = mkMine(), tabs = [['browse', 'ตลาด'], ['sell', 'ลงขาย'], ['mine', `ของฉัน (${mine.length}/${MK_MAX})`], ['mail', `จดหมาย${MK.mail.length ? ' (' + MK.mail.length + ')' : ''}`]];
  let h = `<div class="tabs">${tabs.map(t => `<button class="${MK.tab === t[0] ? 'on' : ''}" data-mk="tab" data-t="${t[0]}">${t[1]}</button>`).join('')}<span class="money"><span class="gold">ทอง ${fmt(p.gold)}</span></span></div>`;
  if (MK.tab === 'browse') {
    h += `<div class="mkbar"><input id="mkq" placeholder="ค้นหาชื่อไอเทม / ผู้ขาย" value="${esc(MK.q)}" maxlength="30"><select id="mksort">${MK_SORTS.map(s => `<option value="${s[0]}" ${MK.sort === s[0] ? 'selected' : ''}>${s[1]}</option>`).join('')}</select></div>`;
    h += `<div class="mkchips"><button data-mk="cat" data-c="" class="${MK.cat ? '' : 'on'}">ทั้งหมด</button>${ITEM_CATS.filter(c => c.id !== 'quest').map(c => `<button data-mk="cat" data-c="${c.id}" class="${MK.cat === c.id ? 'on' : ''}">${c.ic} ${c.short}</button>`).join('')}</div>`;
    h += `<p class="mut">ภาษีตลาด ${Math.round(MK.fee * 100)}% หักจากผู้ขาย · ซื้อแล้วของเข้ากล่องจดหมายและรับเข้ากระเป๋าอัตโนมัติ</p><div class="list" id="mklist">${mkListHtml()}</div>`;
  } else if (MK.tab === 'sell') {
    const items = []; p.inv.forEach((it, i) => { if (itemCat(it) !== 'quest' && mkValid(it)) items.push([it, i]); });
    const sel = MK.sel != null ? p.inv[MK.sel] : null;
    h += '<div class="mksell"><div><p class="mut">เลือกไอเทมจากกระเป๋าที่จะลงขาย</p><div class="mkgrid">'
      + (items.map(([it, i]) => `<span data-mk="pick" data-i="${i}">${cell(it, 'mkb', i, MK.sel === i ? 'sel' : '')}</span>`).join('') || '<p class="mut">กระเป๋าไม่มีของที่ขายได้</p>') + '</div></div>';
    if (sel && mkValid(sel)) {
      const n = sel.n || 1, unit = buyPrice(sel), def = unit * n;
      h += `<div class="mkform"><div>${itemTip(sel)}</div>`
        + (n > 1 ? `<label>จำนวน (1–${n})<input id="mkqty" type="number" min="1" max="${n}" value="${n}"></label>` : '')
        + `<label>ราคารวม (ทอง)<input id="mkprice" type="number" min="1" max="999999999" value="${def}"></label>`
        + `<label>ระยะเวลา<select id="mkhours">${MK_HOURS.map(x => `<option value="${x[0]}" ${x[0] === 24 ? 'selected' : ''}>${x[1]}</option>`).join('')}</select></label>`
        + `<p class="mut">ร้านค้ารับซื้อ ${fmt(sellPrice(sel) * n)} · ราคาร้านขาย ${fmt(def)} ทอง<br>ได้รับสุทธิ <b class="gold" id="mknet">${fmt(mkNet(def))}</b> ทอง (หักภาษี ${Math.round(MK.fee * 100)}%)</p>`
        + `<button data-mk="sell">ลงขาย</button></div>`;
    } else h += '<div class="mkform"><p class="mut">← คลิกไอเทมเพื่อตั้งราคา</p></div>';
    h += '</div>';
  } else if (MK.tab === 'mine') {
    h += `<p class="mut">รายการที่คุณลงขายอยู่ · ยกเลิกแล้วของจะกลับมาทางกล่องจดหมาย</p><div class="list">${mine.map((l, i) => mkRow(l, i, 'mine')).join('') || '<p class="mut">ยังไม่มีรายการที่ลงขาย</p>'}</div>`;
  } else {
    const gold = MK.mail.reduce((s, e) => s + (e.gold || 0), 0), cnt = MK.mail.filter(e => e.item).length;
    h += `<p class="mut">เงินจากการขายและของที่ซื้อ/ถูกส่งคืนจะอยู่ที่นี่ · รับเข้ากระเป๋าอัตโนมัติเมื่อมีที่ว่าง (ว่าง ${mkFreeSlots()} ช่อง)</p>`
      + `<div class="tabs"><button data-mk="claim" ${MK.mail.length ? '' : 'disabled'}>รับทั้งหมด${gold ? ' (' + fmt(gold) + ' ทอง' + (cnt ? ' + ' + cnt + ' ชิ้น' : '') + ')' : cnt ? ' (' + cnt + ' ชิ้น)' : ''}</button></div>`
      + `<div class="list">${MK.mail.slice().reverse().map(e => `<div class="mkrow mkmail">${e.item && mkValid(e.item) ? `<span class="cell mkic" style="--rc:${mkColor(e.item)}"></span>` : '<span class="cell mkic">💰</span>'}<div>${e.item && mkValid(e.item) ? `<span style="color:${mkColor(e.item)}">${esc(mkName(e.item))}</span>` : `<b class="gold">${fmt(e.gold || 0)} ทอง</b>`}<br><small class="mut">${esc(e.why || '')}</small></div><div></div><div></div></div>`).join('') || '<p class="mut">กล่องจดหมายว่าง</p>'}</div>`;
  }
  return h;
};

// ให้ทูลทิป/ไอคอนหาไอเทมของตลาดเจอ
const _mkLookup = lookup;
lookup = function (key) { const [a, i] = key.split(':'); if (a === 'mkl') return MK.view[+i] && MK.view[+i].item; if (a === 'mkm') { const m = mkMine()[+i]; return m && m.item; } if (a === 'mkb') return G.p.inv[+i]; return _mkLookup(key); };

// ---------- เชื่อมกับ UI เดิม ----------
const _mkShow = UI.show; UI.show = function (id, title) { if (id === 'market') mkRequest(true); return _mkShow.call(UI, id, title); };
const _mkRefresh = UI.refresh; UI.refresh = function () { const pn = $('#panel'); if (pn) pn.classList.toggle('mk-open', UI.open === 'market'); return _mkRefresh.call(UI); };

function mkSmartRefresh(full) { // ไม่รีเฟรชทั้งหน้าถ้ากำลังพิมพ์ในช่อง / ไม่ทำให้ฟอร์มลงขายหายตอนโพลล์
  if (UI.open !== 'market') return; const ae = document.activeElement, typing = !!(ae && ae.id && ae.id.indexOf('mk') === 0);
  if (MK.tab === 'browse' && (!full || typing)) { mkPaintList(); return; }
  if (typing) return;
  UI.refresh();
}

// ---------- ข้อความจากเซิร์ฟเวอร์ ----------
MK.onMsg = function (m) {
  if (!G) return;
  switch (m.t) {
    case 'mk_list': MK.list = m.list || []; MK.skew = (m.now || Date.now()) - Date.now(); MK.fee = m.fee || MK.fee; MK.loaded = true; if (MK.tab === 'browse') mkSmartRefresh(); else if (MK.tab === 'mine' && UI.open === 'market') UI.refresh(); break;
    case 'mk_mail': MK.mail = m.mail || []; MK.mailn = MK.mail.length; if (UI.open === 'market' && MK.tab === 'mail') UI.refresh(); break;
    case 'mk_mailcount': { const more = m.n > MK.mailn; MK.mailn = m.n; if (more || !MK.loaded) mkClaim(); nsend({ t: 'mk_mail' }); break; }
    case 'mk_notify': UI.toast(m.text); chatLine(null, '[ตลาด] ' + m.text, '#ffd84a'); break;
    case 'mk_err': { const pd = MK.pending[m.ref]; delete MK.pending[m.ref]; UI.toast(m.why || 'ทำรายการไม่สำเร็จ'); mkRefreshSoon(); break; }
    case 'mk_listed': {
      const pd = MK.pending[m.ref]; delete MK.pending[m.ref]; if (!pd) { nsend({ t: 'mk_cancel', id: m.id }); break; }
      const p = G.p; let ok = false;
      if (pd.uid != null) { const j = p.inv.findIndex(x => x.kind === 'gear' && x.uid === pd.uid); if (j >= 0) { p.inv.splice(j, 1); ok = true; } }
      else { const x = p.inv.find(i => i.kind === pd.kind && i.id === pd.id); if (x && x.n >= pd.qty) { x.n -= pd.qty; if (x.n <= 0) p.inv.splice(p.inv.indexOf(x), 1); ok = true; } }
      if (!ok) { nsend({ t: 'mk_cancel', id: m.id }); UI.toast('ไอเทมไม่อยู่ในกระเป๋าแล้ว · ยกเลิกรายการ'); break; }
      MK.sel = null; UI.toast('ลงขาย ' + pd.label + ' แล้ว'); saveGame(); mkRefreshSoon(); mkSmartRefresh(true); break; }
    case 'mk_bought': G.p.gold = Math.max(0, G.p.gold - (m.price | 0)); MK.list = MK.list.filter(l => l.id !== m.id); MK.confirmId = null; UI.toast('ซื้อสำเร็จ · −' + fmt(m.price) + ' ทอง'); mkClaim(); mkSmartRefresh(true); break;
    case 'mk_cancelled': MK.list = MK.list.filter(l => l.id !== m.id); mkClaim(); mkRefreshSoon(); if (UI.open === 'market' && MK.tab === 'mine') UI.refresh(); break;
    case 'mk_claimed': {
      const p = G.p; let got = 0; MK.mail = m.mail || []; MK.mailn = MK.mail.length;
      if (m.gold) { p.gold += m.gold; floatText(p.x, p.y - 70, '+' + fmt(m.gold) + ' ทอง', '#f2d24b'); }
      for (const it of m.items || []) { if (it.kind === 'gear') it.uid = UID++; if (addItem(p, it)) { got++; note('ได้รับ ' + itemName(it) + (it.n > 1 ? ' ×' + it.n : '') + ' (ตลาดกลาง)', itemColor(it)); } else nsend({ t: 'mk_return', item: it }); }
      if (m.gold || got) { if (m.gold) UI.toast('รับเงินจากตลาด ' + fmt(m.gold) + ' ทอง'); saveGame(); }
      mkSmartRefresh(true); break; }
  }
};

// ---------- การกดปุ่ม ----------
function mkClick(e) {
  const el = e.target.closest('[data-mk]'); if (!el || el.disabled) return;
  const a = el.dataset.mk, p = G.p;
  switch (a) {
    case 'tab': MK.tab = el.dataset.t; MK.sel = null; MK.confirmId = null; mkRequest(true); UI.refresh(); break;
    case 'cat': MK.cat = el.dataset.c || null; UI.refresh(); break;
    case 'pick': MK.sel = +el.dataset.i; UI.refresh(); break;
    case 'claim': mkClaim(); break;
    case 'cancel': nsend({ t: 'mk_cancel', id: +el.dataset.id }); break;
    case 'buy': {
      const id = +el.dataset.id, l = MK.list.find(x => x.id === id); if (!l) break;
      if (p.gold < l.price) { UI.toast('ทองไม่พอ'); break; }
      if (MK.confirmId !== id) { MK.confirmId = id; mkPaintList(); setTimeout(() => { if (MK.confirmId === id) { MK.confirmId = null; mkPaintList(); } }, 3000); break; }
      MK.confirmId = null; nsend({ t: 'mk_buy', id }); break; }
    case 'sell': {
      const it = p.inv[MK.sel]; if (!it || !mkValid(it)) break;
      if (isQuestItem(it) || itemCat(it) === 'quest') { UI.toast('ไอเทมเควสต์ขายไม่ได้'); break; }
      if (mkMine().length >= MK_MAX) { UI.toast('ลงขายได้สูงสุด ' + MK_MAX + ' รายการ'); break; }
      const max = it.n || 1, qty = Math.min(max, Math.max(1, Math.floor(+($('#mkqty') ? $('#mkqty').value : 1)) || 1)), price = Math.floor(+$('#mkprice').value), hours = +$('#mkhours').value;
      if (!(price >= 1) || price > 999999999) { UI.toast('ตั้งราคา 1 – 999,999,999 ทอง'); break; }
      const ref = MK.ref++, item = it.kind === 'gear' ? it : { kind: it.kind, id: it.id, n: qty };
      MK.pending[ref] = { uid: it.kind === 'gear' ? it.uid : null, kind: it.kind, id: it.id, qty, label: mkName(item) };
      nsend({ t: 'mk_sell', ref, item, price, hours }); break; }
  }
}
function mkBind() {
  const pb = $('#pbody'); if (!pb) return;
  pb.addEventListener('click', mkClick);
  // ช่องกรอกของตลาด (id ขึ้นต้น mk): กันไม่ให้ตัวจัดการคีย์/อินพุตเดิมของเกมทำงานซ้อน
  const guard = ev => pb.addEventListener(ev, e => {
    const t = e.target; if (!t.id || t.id.indexOf('mk') !== 0) return; e.stopPropagation();
    if (ev === 'keydown') { if (e.key === 'Enter' || e.key === 'Escape') t.blur(); return; }
    if (t.id === 'mkq') { MK.q = t.value; mkPaintList(); }
    else if (t.id === 'mksort') { MK.sort = t.value; mkPaintList(); }
    else if (t.id === 'mkqty' || t.id === 'mkprice') {
      const it = G.p.inv[MK.sel]; if (!it) return; const q = $('#mkqty'); if (q) { const mx = it.n || 1; if (+q.value > mx) q.value = mx; }
      const n = $('#mknet'); if (n) n.textContent = fmt(Math.max(0, mkNet(Math.floor(+$('#mkprice').value) || 0)));
    }
  }, true);
  ['input', 'keydown', 'change'].forEach(guard);
}
if (document.readyState === 'loading') addEventListener('DOMContentLoaded', mkBind); else mkBind();
setInterval(() => { if (UI.open === 'market' && mkOnline() && !document.hidden) mkRequest(); }, 5000);

// ---------- สไตล์ ----------
(function () {
  const s = document.createElement('style');
  s.textContent = `
.panel.mk-open { max-height:620px; }
.mkbar { display:flex; gap:6px; margin:4px 0 6px; }
.mkbar input, .mkform input, .mkform select, .mkbar select { background:#0e0b08; border:1px solid #4a3818; color:#e8dcc0; padding:5px 8px; font:inherit; box-sizing:border-box; }
.mkbar input { flex:1; }
.mkchips { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:6px; }
.mkchips button.on, .tabs button.on { border-color:var(--gold); color:var(--gold); }
.mkrow { display:grid; grid-template-columns:52px 1fr 150px 110px; align-items:center; gap:10px; padding:3px 8px; background:#16130f; border:1px solid #2a241c; }
.mkrow:hover { background:#221c15; }
.mkrow button { min-width:84px; } .mkrow button.mk-sure { border-color:#ff8a4a; color:#ff8a4a; }
.mkrow .mkic { display:flex; align-items:center; justify-content:center; font-size:22px; cursor:default; }
.mksell { display:flex; gap:14px; align-items:flex-start; }
.mkgrid { display:grid; grid-template-columns:repeat(8,52px); gap:3px; max-height:380px; overflow:auto; padding-right:4px; }
.mkform { flex:1; display:flex; flex-direction:column; gap:8px; min-width:280px; }
.mkform label { display:flex; flex-direction:column; gap:3px; font-size:13px; color:var(--mut); }
`;
  document.head.appendChild(s);
})();
