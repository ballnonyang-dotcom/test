// ===== เริ่มเกม ลูปหลัก อินพุต เซฟ =====
const KEYS = {}; const SAVE_KEY = 'hpm_dark_lighthouse_v1';
function loadSave() { try { const s = localStorage.getItem(SAVE_KEY); return s ? JSON.parse(s) : null; } catch (e) { return null; } }
function snapshot() { if (!G) return null; const p = { ...G.p, buffs: [], cds: {}, dead: 0, casting: null }; return { v: 1, p, uid: UID }; }
function saveGame() { const s = snapshot(); if (!s) return; if (NET.logged) return netSave(s); try { localStorage.setItem(SAVE_KEY, JSON.stringify(s)); } catch (e) { } }
function startFrom(save) {
  buildMap(20261204); newGame(save ? save.p.name : 'x', save ? save.p.look : 'novice');
  if (save) { Object.assign(G.p, save.p); if (blocked(G.p.x, G.p.y)) { G.p.x = TOWN_SPAWN.tx * TILE; G.p.y = TOWN_SPAWN.ty * TILE; } if (!Array.isArray(G.p.hotbar)) G.p.hotbar = []; while (G.p.hotbar.length < 12) G.p.hotbar.push(null); { const q = G.p.quest, i = QUESTS.findIndex(x => !q.done.includes(x.id)); if (i >= 0 && i !== q.idx) { q.idx = i; q.prog = 0; q.ready = 0; } } if (save.p.jlv == null) { const P = G.p, lv = P.lv; P.jlv = Math.min(MAX_JLV, lv); P.jxp = lv >= MAX_JLV ? 0 : Math.floor((P.xp || 0) / xpNeed(lv) * jxpNeed(P.jlv)); } UID = save.uid || 9999; ST = stats(G.p); G.p.hp = Math.min(G.p.hp, ST.maxHp) || ST.maxHp; refreshShop(); }
  ensureAutoConfig(G.p); ST = stats(G.p); $('#start').hidden = true; G.others.clear(); $('#hud').hidden = false; UI.zoneBanner(zoneAt((G.p.x / TILE) | 0, (G.p.y / TILE) | 0) || ZONES[0]);
  if (!save) { setTimeout(() => talkTo(NPCS[0]), 600); note('คุยกับลุงครามเพื่อรับภารกิจแรก (คลิกที่ตัวเขา)', '#ffd84a'); }
  if (G.p.gm || G.p.cls === 'gm') { if (typeof applyGMProfile === 'function') applyGMProfile(G.p); }
  else if (G.p.jlv >= CLASS_PICK_LV && G.p.cls === 'novice') UI.chooseClass();
  else if (G.p.sub && SPR.hero && SPR.hero[G.p.sub]) G.p.look = G.p.sub;
  else if (G.p.jlv >= SUB_PICK_LV && G.p.cls !== 'novice' && !G.p.sub) UI.chooseSub();
}
function pickClass(c) {
  if (G.p.jlv < CLASS_PICK_LV || G.p.cls !== 'novice' || !CLASSES[c]) return;
  const p = G.p, C = CLASSES[c]; p.cls = c; p.look = c; p.sub = null; const sk = C.skills[0]; p.skills[sk.id] = 1; const j = p.hotbar.indexOf(null); if (j >= 0) p.hotbar[j] = sk.id;
  const w = makeGear(C.base, 1, 1, p.lv); addItem(p, w); if (p.equip.weapon) p.inv.push(p.equip.weapon); p.equip.weapon = w; p.inv.splice(p.inv.indexOf(w), 1); if (c === 'ranger' && p.equip.offhand) { p.inv.push(p.equip.offhand); delete p.equip.offhand; } grantRandomSkill(); CP.close(); ST = stats(p);
  UI.toast('คุณกลายเป็น ' + C.name + ' แล้ว! สวมอาวุธประจำอาชีพให้แล้ว · สายย่อยเลือกได้ที่ Lv ' + SUB_PICK_LV); fxRing(p.x, p.y, C.color);
}

// ---------- อินพุต ----------
function toCanvas(ev) { const r = cv.getBoundingClientRect(); return { x: (ev.clientX - r.left) * W / r.width, y: (ev.clientY - r.top) * H / r.height }; }
function hudHit(x, y) { return HUD_R.find(r => x >= r.x && x <= r.x + r.w && y >= r.y && y <= r.y + r.h); }
function castAtCursor(id, quick) { AIM.begin(id, quick); } // เข้าโหมดเล็งตามชนิดสกิล (aim.js) · quick=true ร่ายทันทีที่เมาส์
function useBelt(i) { const p = G.p; if (i === 0) usePotion('hp'); else if (i === 1) usePotion('mp'); else if (i === 2) { if (!useItemId('rv1')) note('ไม่มียาฟื้นฟูม่วง', '#aaa'); } else { const k = countItem(p, 'mat', 'herb_red') ? 'herb_red' : 'herb_moon'; const j = p.inv.findIndex(x => x.kind === 'mat' && x.id === k); if (j >= 0) useInv(j); } }
function interactNear() { const n = nearNpc(80); if (n) return talkTo(n); const h = nearHerb(60); if (h) return gatherHerb(h); useBelt(3); }
function bindInput() {
  cv.addEventListener('mousemove', e => { const c = toCanvas(e); MOUSE.x = c.x; MOUSE.y = c.y; });
  cv.addEventListener('contextmenu', e => e.preventDefault());
  cv.addEventListener('mousedown', e => { if (!G || G.p.dead) return; const c = toCanvas(e); MOUSE.x = c.x; MOUSE.y = c.y; MOUSE.wx = c.x + cam.x; MOUSE.wy = c.y + cam.y; const h = hudHit(c.x, c.y), p = G.p;
    if (AIM.on) { if (h && h.k === 'skill') { } else if (h) AIM.cancel(true); else { AIM.down(e); return; } }
    if (h) { if (h.k === 'skill' && p.hotbar[h.i]) castAtCursor(p.hotbar[h.i], e.shiftKey); if (h.k === 'belt') useBelt(h.i); if (h.k === 'auto') UI.toggle('auto', 'ออโต้เพลย์'); if (h.k === 'pts') UI.toggle(p.statPts ? 'char' : 'skills', p.statPts ? 'ตัวละคร' : 'สกิล'); if (h.k === 'mm+') HUD.mmZoom = Math.min(HUD.mmZooms.length - 1, HUD.mmZoom + 1); if (h.k === 'mm-') HUD.mmZoom = Math.max(0, HUD.mmZoom - 1); return; }
    if (e.button === 2) { const id = p.hotbar.find(x => x && p.skills[x]); if (id) castAtCursor(id, true); return; }
    p.manualT = 2; if (p.casting) cancelCast();
    const m = G.mons.find(m => m.alive && Math.hypot(m.x - MOUSE.wx, m.y - 14 - MOUSE.wy) < (m.boss ? 50 : 28)); if (m) { G.target = m; G.pend = null; return; }
    const en = typeof GM !== 'undefined' && GM.eventNpcs.find(x => Math.hypot(x.x - MOUSE.wx, x.y - 20 - MOUSE.wy) < 38); if (en) { if (typeof applyGMBuffLocal === 'function') applyGMBuffLocal(); chatLine(en.name, 'ยินดีต้อนรับสู่กิจกรรมพิเศษของ [GM]! มอบพรแห่งระบบให้แล้วครับ', '#7cf8ff'); return; }
    const n = NPCS.find(n => Math.hypot(n.tx * TILE - MOUSE.wx, n.ty * TILE - 20 - MOUSE.wy) < 34); if (n) { G.pend = { npc: n }; G.target = null; goTo(n.tx * TILE, n.ty * TILE + 24); return; }
    const hb = MAP.herbs.find(h => h.t <= 0 && Math.hypot(h.x - MOUSE.wx, h.y - MOUSE.wy) < 24); if (hb) { G.pend = { herb: hb }; G.target = null; goTo(hb.x, hb.y); return; }
    G.target = null; G.pend = null; goTo(MOUSE.wx, MOUSE.wy); });
  // ปุ่มลัด: ใช้รหัสปุ่มจริง (e.code) เพื่อให้ใช้ได้แม้คีย์บอร์ดเป็นภาษาไทย
  const keyOf = e => { const c = e.code || ''; if (/^Key[A-Z]$/.test(c)) return c[3].toLowerCase(); if (/^Digit[0-9]$/.test(c)) return c[5]; if (c === 'Minus') return '-'; if (c === 'Equal') return '='; if (/^Arrow/.test(c)) return c.toLowerCase(); if (c === 'Space') return ' '; return String(e.key).toLowerCase(); };
  const isTyping = el => !!el && (el.tagName === 'TEXTAREA' || (el.tagName === 'INPUT' && !['range', 'checkbox', 'radio', 'button'].includes(el.type)));
  addEventListener('keydown', e => { const k = keyOf(e), chat = $('#chatin');
    if (document.activeElement === chat) { if (e.key === 'Enter') { sendChat(chat.value); chat.value = ''; chat.blur(); } if (e.key === 'Escape') chat.blur(); return; }
    if (isTyping(document.activeElement)) return;
    if (document.activeElement && document.activeElement.tagName === 'INPUT') document.activeElement.blur();
    if (!G || !$('#start').hidden) return;
    if (e.key === 'Enter') { for (const kk in KEYS) KEYS[kk] = false; chat.focus(); e.preventDefault(); return; }
    KEYS[k] = true; if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    const hkIdx = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='].indexOf(k); if (hkIdx >= 0) { const id = G.p.hotbar[hkIdx]; if (id) castAtCursor(id, e.shiftKey); }
    const P = { l: ['rank', 'ออนไลน์และอันดับ'], m: ['market', 'ตลาดกลาง'], i: ['inv', 'กระเป๋าและอุปกรณ์'], c: ['char', 'ตัวละคร'], k: ['skills', 'สกิล'], j: ['quest', 'ภารกิจ'], o: ['auto', 'ออโต้เพลย์'], p: ['party', 'ปาร์ตี้'], x: ['trade', 'แลกเปลี่ยน'], h: ['help', 'วิธีเล่น'] };
    if (P[k]) UI.toggle(...P[k]);
    if (k === 'g' && typeof isGMLocal === 'function' && isGMLocal()) UI.toggle('gm', '✦ The Admin Grimoire Console');
    if (k === 'q') useBelt(0); if (k === 'e') useBelt(1); if (k === 'r') useBelt(2); if (k === 'f') interactNear();
    if (k === 't') { if (G.dialog) UI.close(); G.p.auto.on = !G.p.auto.on; G.target = null; G.moveTo = null; note(G.p.auto.on ? 'เปิดออโต้: ' + { quest: 'ทำภารกิจ', fight: 'ต่อสู้', explore: 'สำรวจ' }[G.p.auto.mode] : 'ปิดออโต้', '#ffd88a'); if (UI.open === 'auto') UI.refresh(); }
    if (k === 'escape') { if (AIM.on) AIM.cancel(); else UI.close(); }
    if (e.code === 'F3') { VIS.debug = !VIS.debug; e.preventDefault(); } if (e.code === 'F4') { cycleQuality(); e.preventDefault(); } });
  addEventListener('keyup', e => { KEYS[keyOf(e)] = false; });
  addEventListener('mouseup', e => AIM.up(e));
  addEventListener('blur', () => { for (const k in KEYS) KEYS[k] = false; });
  $('#pbody').addEventListener('click', onPanelClick);
  $('#pbody').addEventListener('contextmenu', e => { const el = e.target.closest('[data-act="inv"]'); if (!el) return; e.preventDefault(); askTrash(+el.dataset.i); }); // คลิกขวา = ขอทิ้ง (มีกล่องยืนยัน)
  $('#pbody').addEventListener('keydown', e => { if (e.target.id === 'invq' && (e.key === 'Escape' || e.key === 'Enter')) e.target.blur(); });
  $('#pbody').addEventListener('input', e => { const el = e.target; if (el.id === 'invq') { UI.invQ = el.value; refreshInvGrid(); return; } if (el.type !== 'range') return; /* กันช่องพิมพ์อื่น (เช่น ชื่อชวนปาร์ตี้) ไปเขียนทับข้อความปุ่มข้าง ๆ เป็น "ชื่อ%" */ ensureAutoConfig(G.p); if (el.id === 'potHp') G.p.auto.potHp = +el.value; if (el.id === 'potMp') G.p.auto.potMp = +el.value; if (el.id === 'autoLootRange') { G.p.auto.lootRange = +el.value; el.nextElementSibling.textContent = el.value > 0 ? el.value + ' ช่อง' : 'เฉพาะใกล้ตัว'; return; } if (el.id === 'autoRange') { G.p.auto.range = +el.value; if (G.p.auto.range > 0 && !G.p.auto.anchor && !inTown()) G.p.auto.anchor = { x: G.p.x, y: G.p.y }; el.nextElementSibling.textContent = el.value > 0 ? el.value + ' ช่อง' : 'ไม่จำกัด'; return; } el.nextElementSibling.textContent = el.value + '%'; });
  $('#pbody').addEventListener('change', e => { if (e.target.type === 'range') e.target.blur(); });
  $('#pbody').addEventListener('mousemove', e => { const t = e.target.closest('[data-tip]'); if (!t) return hideTip(); const it = lookup(t.dataset.tip); if (it) showTip(itemTip(it), e); else hideTip(); });
  $('#pbody').addEventListener('mouseleave', hideTip);
  $('#px').addEventListener('click', () => UI.close());
  document.querySelectorAll('[data-open]').forEach(b => b.addEventListener('click', () => UI.toggle(b.dataset.open, b.dataset.title)));
  CP.bind();
  const gb = $('#gfxBtn'); if (gb) { gb.addEventListener('click', cycleQuality); setQuality(VIS.mode); }
  // แชต: จัดการ Enter/Esc ที่ช่องพิมพ์โดยตรง (แก้บั๊กเดิมที่ stopPropagation ทำให้ window ไม่เห็น Enter จึงส่งข้อความไม่ได้)
  $('#chatin').addEventListener('keydown', e => {
    e.stopPropagation();
    if (e.isComposing) return;
    const el = e.currentTarget;
    if (e.key === 'Enter') { e.preventDefault(); const t = el.value; el.value = ''; sendChat(t); el.blur(); }
    else if (e.key === 'Escape') el.blur();
  });

}

// ---------- ลูป ----------
let last = 0, saveT = 10, uiT = 0;
function loop(t) {
  const dt = Math.min(.05, (t - last) / 1000 || 0); last = t;
  if (G && $('#start').hidden) {
    if (UI.open && UI.open !== 'auto' && UI.open !== 'quest' && UI.open !== 'help' && !G.p.auto.on) { /* เกมยังเดินต่อ แต่ไม่ขยับด้วยคีย์ */ }
    update(dt); netTick(dt);
    if (G.pend) { const pd = G.pend; if (pd.npc && Math.hypot(pd.npc.tx * TILE - G.p.x, pd.npc.ty * TILE - G.p.y) < 70) { G.pend = null; talkTo(pd.npc); } else if (pd.herb && dist(pd.herb, G.p) < 36) { G.pend = null; gatherHerb(pd.herb); } }
    render();
    saveT -= dt; if (saveT <= 0) { saveT = 15; saveGame(); }
    uiT -= dt; if (uiT <= 0 && (UI.open === 'shop' || UI.open === 'quest')) { uiT = 1; if (!document.querySelector('#pbody:hover')) UI.refresh(); }
  }
  requestAnimationFrame(loop);
}
function fit() { const g = $('#game'), s = Math.min(innerWidth / W, innerHeight / H); g.style.transform = `scale(${s})`; g.style.left = Math.max(0, (innerWidth - W * s) / 2) + 'px'; g.style.top = Math.max(0, (innerHeight - H * s) / 2) + 'px'; }
// ===== เลือกตัวละคร / สร้างตัวละคร =====
// ตัวละครแต่ละตัว = บัญชีบนเซิร์ฟเวอร์ (ชื่อ + รหัสผ่าน) · เครื่องนี้จำรายการ + โทเคนเข้าเกมไว้ให้กดเล่นต่อได้เลย
const ROSTER_KEY = 'dl_roster_v1', ROSTER_MAX = 4;
function loadRoster() { try { const r = JSON.parse(localStorage.getItem(ROSTER_KEY) || '[]'); return Array.isArray(r) ? r.filter(x => x && typeof x.name === 'string').slice(0, ROSTER_MAX) : []; } catch (e) { return []; } }
function saveRoster(r) { try { localStorage.setItem(ROSTER_KEY, JSON.stringify(r.slice(0, ROSTER_MAX))); } catch (e) { } }
function rosterUpsert(name, token, p, quiet) {
  const r = loadRoster(), k = name.toLowerCase(); let e = r.find(x => x.name.toLowerCase() === k);
  const lv = p ? (+p.lv || 1) : null, cls = p ? String(p.cls || 'novice') : null;
  if (!e) { if (r.length >= ROSTER_MAX) { r.sort((a, b) => a.ts - b.ts); r.shift(); } r.push({ name, token, lv: lv || 1, cls: cls || 'novice', ts: Date.now() }); }
  else { if (quiet && e.token === token && (lv == null || (e.lv === lv && e.cls === cls))) return; e.token = token; if (lv != null) { e.lv = lv; e.cls = cls; } e.ts = Date.now(); }
  saveRoster(r);
}
function rosterClearToken(name) { const r = loadRoster(), e = r.find(x => x.name.toLowerCase() === String(name).toLowerCase()); if (e) { e.token = null; saveRoster(r); } }
window.SELECTED_SERVER = 'Nava';
window.AUTH_MODE = 'new';
function syncPortalTabs(active) {
  const tReg = $('#tabReg'), tLog = $('#tabLogin'), tRos = $('#tabRoster');
  if (tReg) tReg.classList.toggle('on', active === 'new');
  if (tLog) tLog.classList.toggle('on', active === 'login');
  if (tRos) tRos.classList.toggle('on', active === 'sel');
}
function showView(v) {
  $('#selView').hidden = v !== 'sel';
  $('#createView').hidden = v !== 'create';
  if (v === 'sel') syncPortalTabs('sel');
}
function openCreate(mode, name) {
  window.AUTH_MODE = mode;
  showView('create'); syncPortalTabs(mode === 'new' ? 'new' : 'login'); loginMsg('');
  const srv = window.SELECTED_SERVER || 'Nava';
  const p2 = $('#pass2Wrap'); if (p2) p2.hidden = mode !== 'new';
  $('#cvTitle').textContent = mode === 'new' ? 'สมัครสมาชิกใหม่ · เซิร์ฟเวอร์ ' + srv : (name ? 'ใส่รหัสผ่านของ ' + name : 'เข้าสู่ระบบ · เซิร์ฟเวอร์ ' + srv);
  $('#login').textContent = mode === 'new' ? 'สมัครสมาชิก & เข้าเซิร์ฟเวอร์ ' + srv : 'เข้าสู่เกม (เซิร์ฟเวอร์ ' + srv + ')';
  const hint = $('#cvHint');
  if (hint) hint.innerHTML = mode === 'new'
    ? 'สมัครสมาชิกเสร็จแล้วจะเข้าสู่เซิร์ฟเวอร์ <b>' + srv + '</b> และบันทึกข้อมูลอัตโนมัติ'
    : 'กรอกชื่อตัวละครและรหัสผ่านเดิมเพื่อเข้าเล่นต่อบนเซิร์ฟเวอร์ <b>' + srv + '</b>';
  $('#pname').value = name || ''; $('#ppass').value = '';
  if ($('#ppass2')) $('#ppass2').value = '';
  setTimeout(() => (name ? $('#ppass') : $('#pname')).focus(), 30);
}
function enterChar(e) {
  if (!e.token) return openCreate('login', e.name);
  if (!NET.online) return loginMsg('ยังเชื่อมต่อเซิร์ฟเวอร์ไม่ได้ · ลองใหม่อีกครั้ง หรือเลือก "เล่นออฟไลน์"', true);
  NET.pending = 'resume'; NET.resumeName = e.name; loginMsg('กำลังเข้าเกมในชื่อ ' + e.name + '…'); nsend({ t: 'resume', name: e.name, token: e.token });
}
function renderRoster() {
  const box = $('#roster'); if (!box) return;
  const s = loadSession(); if (s && s.name && !loadRoster().some(x => x.name.toLowerCase() === s.name.toLowerCase())) rosterUpsert(s.name, s.token, null); // ย้ายเซสชันเดิมเข้ารายการ
  const r = loadRoster(); box.innerHTML = '';
  for (let i = 0; i < ROSTER_MAX; i++) {
    const e = r[i], d = document.createElement('div');
    if (!e) { d.className = 'slot empty'; d.innerHTML = '<div class="plus">＋</div><div>สร้างตัวละครใหม่</div>'; d.onclick = () => openCreate('new'); box.appendChild(d); continue; }
    d.className = 'slot'; const cls = CLASSES[e.cls] ? e.cls : 'novice';
    const cv = document.createElement('canvas'); cv.width = 96; cv.height = 104; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
    try { const sp = heroSprite(cls, 0, 0, 0), k = Math.min(96 / sp.width, 104 / sp.height); c.drawImage(sp, (96 - sp.width * k) / 2, 104 - sp.height * k, sp.width * k, sp.height * k); } catch (x) { }
    const nm = document.createElement('div'); nm.className = 'nm'; nm.textContent = e.name;
    const lv = document.createElement('div'); lv.className = 'mut'; lv.textContent = 'Lv ' + (e.lv || 1) + ' · ' + CLASSES[cls].name;
    const go = document.createElement('button'); go.className = 'go'; go.textContent = e.token ? 'เข้าเกม' : 'ใส่รหัสผ่าน';
    const del = document.createElement('button'); del.className = 'del'; del.textContent = '✕'; del.title = 'ลบออกจากรายการในเครื่องนี้';
    del.onclick = ev => { ev.stopPropagation(); if (confirm('ลบ "' + e.name + '" ออกจากรายการในเครื่องนี้?\n(ตัวละครบนเซิร์ฟเวอร์ยังอยู่ · เข้าใหม่ได้ด้วยชื่อ + รหัสผ่าน)')) { saveRoster(loadRoster().filter(x => x.name !== e.name)); renderRoster(); } };
    go.onclick = ev => { ev.stopPropagation(); enterChar(e); }; d.onclick = () => enterChar(e);
    d.append(cv, nm, lv, go, del); box.appendChild(d);
  }
}
function boot() {
  initRender(); initSprites(); bindInput(); fit(); addEventListener('resize', fit); renderRoster();
  // ออนไลน์: ล็อกอิน (ชื่อใหม่ = สมัครอัตโนมัติ) · ออฟไลน์: เซฟในเบราว์เซอร์
  $('#login').onclick = netLogin;
  $('#ppass').addEventListener('keydown', e => { if (e.key === 'Enter') { if (window.AUTH_MODE === 'new' && $('#ppass2')) $('#ppass2').focus(); else netLogin(); } });
  if ($('#ppass2')) $('#ppass2').addEventListener('keydown', e => { if (e.key === 'Enter') netLogin(); });
  $('#pname').addEventListener('keydown', e => { if (e.key === 'Enter') $('#ppass').focus(); });
  $('#toLogin').onclick = () => openCreate('login'); $('#back').onclick = () => { showView('sel'); loginMsg(''); };
  if ($('#tabReg')) $('#tabReg').onclick = () => openCreate('new');
  if ($('#tabLogin')) $('#tabLogin').onclick = () => openCreate('login');
  if ($('#tabRoster')) $('#tabRoster').onclick = () => { showView('sel'); loginMsg(''); renderRoster(); };
  if ($('#srvNava')) $('#srvNava').onclick = () => {
    window.SELECTED_SERVER = 'Nava';
    $('#srvNava').classList.add('on');
    if ($('#selSrvText')) $('#selSrvText').textContent = 'Nava';
  };
  // ถ้ามีตัวละครที่เคยเล่นในเครื่อง ให้เปิดแท็บเลือกตัวละครได้ทันที หรือเริ่มที่สมัครสมาชิกถ้ายังไม่มี
  if (loadRoster().length > 0) { showView('sel'); } else { openCreate('new'); }
  $('#switchChar').onclick = () => { saveGame(); UI.toast('บันทึกแล้ว · กำลังกลับไปหน้าเลือกตัวละคร…'); setTimeout(() => location.reload(), 600); };
  $('#offline').onclick = () => { const inName = ($('#pname') && $('#pname').value || '').trim(), inPass = ($('#ppass') && $('#ppass').value || ''); if (inName.toLowerCase() === 'admin' && inPass.length >= 4) { startFrom(null); if (typeof applyGMProfile === 'function') { applyGMProfile(G.p); triggerGMAnnounce('⚡ ท้องฟ้าเหนือเมืองหลักแปรเปลี่ยนเป็นสีทอง... [GM] Entity of Code / Administrator ปรากฏตัวแล้ว!', GM_CFG.quotes[0], 8.5); } return; } const sv = loadSave(); if (sv && confirm('พบเซฟออฟไลน์ของ ' + sv.p.name + ' Lv ' + sv.p.lv + ' · เล่นต่อจากเซฟนี้?')) return startFrom(sv); const n = (prompt('ตั้งชื่อตัวละคร (โหมดออฟไลน์ · พิมพ์ Admin เพื่อเข้าโหมด GM)', 'ผู้เดินทาง') || 'ผู้เดินทาง').trim().slice(0, 16) || 'ผู้เดินทาง'; if (n.toLowerCase() === 'admin') { const pw = prompt('ใส่รหัสผ่าน Game Master:', ''); if ((pw || '').length >= 4) { startFrom(null); if (typeof applyGMProfile === 'function') { applyGMProfile(G.p); triggerGMAnnounce('⚡ ท้องฟ้าเหนือเมืองหลักแปรเปลี่ยนเป็นสีทอง... [GM] Entity of Code / Administrator ปรากฏตัวแล้ว!', GM_CFG.quotes[0], 8.5); } return; } else { alert('รหัสผ่าน GM ไม่ถูกต้อง'); return; } } startFrom(null); G.p.name = n; };
  addEventListener('beforeunload', saveGame); addEventListener('pagehide', saveGame);
  initNet(); requestAnimationFrame(loop);
}
window.addEventListener('DOMContentLoaded', boot);
