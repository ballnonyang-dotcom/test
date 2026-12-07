// ===== ออนไลน์ผ่านเซิร์ฟเวอร์ WebSocket ของเกม =====
// ล็อกอิน · เซฟบนเซิร์ฟเวอร์ · เห็นผู้เล่นอื่น (ท่าทาง+สกิล) · แชต/กระซิบ/ปาร์ตี้ · บอสโลก HP ร่วม · อันดับ
const NET = { ws: null, id: 0, online: false, logged: false, status: 'ออฟไลน์', stT: 0, party: [], bosses: {}, top: [], onlineList: [], retry: 0, session: null, pending: null };
const SESSION_KEY = 'hpm_dark_lighthouse_session';
function netUrl() { if (location.protocol !== 'http:' && location.protocol !== 'https:') return null; return (location.protocol === 'https:' ? 'wss://' : 'ws://') + location.host + '/ws'; }
function loadSession() { try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch (e) { return null; } }
function storeSession(s) { try { s ? localStorage.setItem(SESSION_KEY, JSON.stringify(s)) : localStorage.removeItem(SESSION_KEY); } catch (e) { } }
function nsend(m) { if (NET.ws && NET.ws.readyState === 1) NET.ws.send(JSON.stringify(m)); }

function initNet() {
  NET.session = loadSession();
  const url = netUrl(); if (!url) { NET.status = 'ออฟไลน์ · เปิดผ่านเซิร์ฟเวอร์เพื่อเล่นออนไลน์'; loginMsg(NET.status); setNet(); return; }
  connect(url);
}
function connect(url) {
  NET.status = 'กำลังเชื่อมต่อเซิร์ฟเวอร์…'; setNet(); loginMsg(NET.status);
  let ws; try { ws = new WebSocket(url); } catch (e) { return offlineNow(); }
  NET.ws = ws;
  ws.onopen = () => { NET.online = true; NET.retry = 0; NET.status = 'เชื่อมต่อแล้ว'; setNet(); loginMsg('');
    if (NET.logged && NET.session) nsend({ t: 'resume', name: NET.session.name, token: NET.session.token }); // ต่อใหม่ระหว่างเล่น
    else if (typeof renderRoster === 'function') renderRoster(); };
  ws.onmessage = ev => { let m; try { m = JSON.parse(ev.data); } catch (e) { return; } onNet(m); };
  ws.onclose = () => { const was = NET.online; NET.online = false; NET.ws = null;
    if (NET.kicked) { NET.status = 'ถูกตัดการเชื่อมต่อ'; setNet(); return; }
    NET.status = NET.logged ? 'หลุดการเชื่อมต่อ · กำลังต่อใหม่…' : 'เชื่อมต่อเซิร์ฟเวอร์ไม่ได้ · ลองใหม่…'; setNet(); if (!NET.logged) loginMsg(NET.status);
    if (was && NET.logged) chatLine(null, 'หลุดจากเซิร์ฟเวอร์ กำลังเชื่อมต่อใหม่…', '#ff8a8a');
    const wait = Math.min(15000, 1500 * Math.pow(1.6, NET.retry++)); setTimeout(() => connect(netUrl()), wait); };
}
function offlineNow() { NET.status = 'ออฟไลน์ · เล่นคนเดียว'; setNet(); }
function loginMsg(t, bad) { const el = $('#loginMsg'); if (el) { el.textContent = t || ''; el.style.color = bad ? '#ff8a8a' : '#9a8466'; } }
function netLogin() {
  const name = ($('#pname').value || '').trim(), pass = $('#ppass').value || '';
  const srv = window.SELECTED_SERVER || 'Nava';
  if (!NET.online) return loginMsg('ยังเชื่อมต่อเซิร์ฟเวอร์ ' + srv + ' ไม่ได้ · เลือก "เล่นออฟไลน์" ได้', true);
  if (name.length < 2) return loginMsg('ใส่ชื่อตัวละคร 2–16 ตัวอักษร', true);
  if (pass.length < 4) return loginMsg('ตั้งรหัสผ่านอย่างน้อย 4 ตัวอักษร', true);
  const isGmAttempt = name.toLowerCase() === 'admin';
  if (!isGmAttempt && window.AUTH_MODE === 'new' && $('#ppass2')) {
    const pass2 = $('#ppass2').value || '';
    if (pass !== pass2) return loginMsg('รหัสผ่านและยืนยันรหัสผ่านไม่ตรงกัน', true);
  }
  NET.pending = 'login'; loginMsg('กำลังเข้าสู่เซิร์ฟเวอร์ ' + srv + '…'); nsend({ t: 'login', name, pass });
}

function onNet(m) {
  switch (m.t) {
    case 'err': loginMsg(m.why, true); if (m.resume) { storeSession(null); NET.session = null; if (!NET.logged && NET.resumeName) { rosterClearToken(NET.resumeName); renderRoster(); openCreate('login', NET.resumeName); } if (NET.logged) { chatLine(null, m.why, '#ff8a8a'); NET.logged = false; } } break;
    case 'kicked': NET.kicked = true; alert(m.why); break;
    case 'welcome': { NET.party = []; NET.partyLead = 0; hideInvite(); if (typeof TR !== 'undefined') { TR.tid = 0; TR.invite = null; TR.last = ''; }
      NET.id = m.id; NET.session = { name: m.name, token: m.token }; storeSession(NET.session); NET.top = m.top || []; rosterUpsert(m.name, m.token, m.save && m.save.p);
      const first = !NET.logged; NET.logged = true; NET.status = 'ออนไลน์'; setNet();
      G && G.others && G.others.clear();
      if (first) {
        if (m.save && m.save.p) startFrom(m.save); else { startFrom(null); G.p.name = m.name; }
        if (m.gm && typeof applyGMProfile === 'function') {
          applyGMProfile(G.p);
          UI.toast('👑 ยินดีต้อนรับ [GM] Entity of Code / Administrator (Lv. 999)');
        } else {
          G.p.jailed = !!m.jailed; G.p.jailReason = m.jailReason || ''; G.p.mutedUntil = m.mutedUntil || 0;
          UI.toast(m.fresh ? 'สร้างตัวละครใหม่ "' + m.name + '" แล้ว · เซฟบนเซิร์ฟเวอร์อัตโนมัติ' : 'ยินดีต้อนรับกลับ ' + m.name);
        }
      }
      for (const o of m.others || []) upsertOther(o.id, o);
      for (const b of m.bosses || []) NET.bosses[b.z] = b;
      reportBosses(); applyAllBosses(); chatLine(null, 'ออนไลน์ ' + ((m.others || []).length + 1) + ' คน · พิมพ์ /help ดูคำสั่งแชต', '#8fd0ff');
      break; }
    case 'ps': for (const r of m.p) { if (r[0] === NET.id) continue; upsertOther(r[0], { x: r[1], y: r[2], d: r[3], a: r[4], k: r[5], lv: r[6], look: r[7], cls: r[8], hp: r[9], name: r[10], gm: r[11], vanish: r[12], ping: r[13], jailed: r[14], muted: r[15] }); } break;
    case 'joined': upsertOther(m.id, m); break;
    case 'left': G && G.others.delete(m.id); break;
    case 'chat': chatLine(m.sys ? null : m.name, m.text, m.sys ? (m.color || '#c8a8ff') : m.ch === 'gm' ? '#ffd84a' : m.ch === 'w' ? '#ff9ae8' : m.ch === 'p' ? '#7aff9a' : '#cfe4ff'); break;
    case 'pong': if (typeof GM !== 'undefined' && m.ts) GM.pingMs = Math.max(1, Math.round(performance.now() - m.ts)); break;
    case 'gm_announce': if (typeof triggerGMAnnounce === 'function') triggerGMAnnounce(m.text, m.sub, m.dur); break;
    case 'gm_vanish': if (G && G.p) { G.p.vanish = !!m.v; playFx('burst', 'arcane', G.p.x, G.p.y, { s: .9 }); } break;
    case 'gm_warp': if (G && G.p) {
      let wx = m.x, wy = m.y;
      if (m.zone != null && typeof resolveWarpTarget === 'function') { const d = resolveWarpTarget('zone' + m.zone); if (d) { wx = d.x; wy = d.y; } }
      if (wx != null && wy != null) { playFx('pillar', 'holy', G.p.x, G.p.y, { s: .8 }); G.p.x = wx; G.p.y = wy; G.moveTo = null; G.path = []; G.target = null; playFx('pillar', 'arcane', wx, wy, { s: .9, shake: 4 }); }
      break; }
    case 'gm_summon': if (typeof handleGMSummon === 'function') handleGMSummon(m); break;
    case 'gm_buff': if (typeof applyGMBuffLocal === 'function') applyGMBuffLocal(); break;
    case 'gm_mute': if (G && G.p) G.p.mutedUntil = m.until || 0; break;
    case 'gm_jail': if (G && G.p) {
      G.p.jailed = !!m.jailed; G.p.jailReason = m.reason || ''; G.p.auto.on = false; G.moveTo = null; G.path = []; G.target = null;
      if (m.x != null && m.y != null) { G.p.x = m.x; G.p.y = m.y; }
      playFx('pillar', 'shadow', G.p.x, G.p.y, { s: 1.1, shake: 6 });
      break; }
    case 'fx': if (G && near(m.x, m.y)) playFx(m.k, m.el, m.x, m.y, { s: m.s, rot: m.rot, flip: m.flip, fx: m.fx || undefined, dur: m.dur || undefined }); break;
    case 'pj': if (G && near(m.x, m.y)) G.proj.push({ x: m.x, y: m.y, vx: m.vx, vy: m.vy, dmg: 0, el: m.el, life: m.life, pierce: 0, hitSet: new Set(), r: m.r, fx: m.fx || null, ghost: 1 }); break;
    case 'boss': NET.bosses[m.z] = m; applyBoss(m); break;
    case 'pxp': if (G && !G.p.dead && Math.hypot(G.p.x - m.x, G.p.y - m.y) < 900) { gainXp(m.xp); floatText(G.p.x, G.p.y - 70, '+' + fmt(m.xp) + ' XP ปาร์ตี้', '#7aff9a'); } break;
    case 'party': NET.party = (m.members || []).filter(x => x.id !== NET.id); NET.partyLead = m.lead || 0; if (!NET.party.length) hideInvite(); updatePartyUi(); break;
    case 'party_invite': showInvite(m.from, m.ttl); NET.invite = { from: m.from, until: Date.now() + (+m.ttl || 60) * 1000 }; updatePartyUi(); break;
    case 'top': NET.top = m.top || []; NET.onlineList = m.online || []; if (UI.open === 'rank') UI.refresh(); updatePartyUi(); break;
    case 'tr_invite': case 'tr_sent': case 'tr_err': case 'tr_open': case 'tr_state': case 'tr_commit': case 'tr_close': if (typeof trOnMsg === 'function') trOnMsg(m); break; // แลกเปลี่ยน (trade.js)
    case 'mk_list': case 'mk_mail': case 'mk_mailcount': case 'mk_notify': case 'mk_err': case 'mk_listed': case 'mk_bought': case 'mk_cancelled': case 'mk_claimed': if (typeof MK !== 'undefined') MK.onMsg(m); break; // ตลาดกลาง (market.js)
    case 'saved': NET.savedAt = Date.now(); if (G && NET.session) rosterUpsert(NET.session.name, NET.session.token, G.p, 1); break;
  }
}
const near = (x, y) => Math.abs(x - G.p.x) < 1400 && Math.abs(y - G.p.y) < 900;
function upsertOther(id, s) {
  if (!G || id === NET.id) return; let o = G.others.get(id);
  if (!o) { o = { x: s.x, y: s.y, tx: s.x, ty: s.y }; G.others.set(id, o); }
  if (typeof s.x === 'number') { o.tx = s.x; o.ty = s.y; if (Math.hypot(o.x - s.x, o.y - s.y) > 600) { o.x = s.x; o.y = s.y; } }
  if (s.name) o.name = String(s.name).slice(0, 16);
  o.gm = !!(s.gm || s.look === 'gm' || s.cls === 'gm'); o.vanish = !!s.vanish; if (s.ping != null) o.ping = +s.ping; o.jailed = !!s.jailed; o.muted = !!s.muted;
  o.look = o.gm ? 'gm' : (SPR.hero[s.look] ? s.look : (o.look || 'novice')); o.cls = o.gm ? 'gm' : (CLASSES[s.cls] ? s.cls : (o.cls || 'novice')); o.lv = o.gm ? 999 : clamp(+s.lv || o.lv || 1, 1, MAX_LV);
  o.dir = s.d < 0 ? -1 : 1; o.a = HERO_A.includes(s.a) ? s.a : 'idle'; o.k = s.k == null || s.k < 0 ? null : +s.k; o.hp = o.gm ? 100 : clamp(+s.hp, 0, 100); o.party = NET.party.some(x => x.id === id);
}

// ---------- บอสโลก ----------
function bossOfZone(z) { return G && G.mons.find(m => m.boss && m.grp.zone === z); }
function reportBosses() { if (!NET.logged || !G) return; for (const m of G.mons) if (m.boss) nsend({ t: 'bspawn', z: m.grp.zone, max: m.maxHp }); }
function applyAllBosses() { for (const z in NET.bosses) applyBoss(NET.bosses[z]); }
function applyBoss(b) {
  const m = bossOfZone(b.z); if (!m) return;
  if (b.dead) { if (m.alive && (b.killers || []).includes(NET.id)) { m.hp = 0; killMon(m); } else if (m.alive) { m.alive = false; G.corpses.push({ m: { ...m, dying: 0 }, t: 0 }); } m.rt = 1e9; return; }
  if (!b.alive) { if (m.alive) { m.alive = false; } m.rt = 1e9; return; }
  if (!m.alive) { Object.assign(m, makeMon(m.type, m.lv, m.home, m.grp, true)); }
  m.maxHp = b.max; m.hp = Math.max(1, b.hp);
}
function netBossHit(m, d) { if (NET.logged && NET.online) nsend({ t: 'bd', z: m.grp.zone, d: Math.round(d), name: m.name }); }
const bossShared = () => NET.logged && NET.online;
function netKill(xp, m) { if (NET.logged && NET.party.length) nsend({ t: 'kill', xp, x: Math.round(m.x), y: Math.round(m.y) }); }
function netFx(kind, el, x, y, o) { if (NET.logged) nsend({ t: 'fx', k: kind, fx: o.fx || '', dur: o.dur || 0, el, x: Math.round(x), y: Math.round(y), s: o.s || 1, rot: o.rot || 0, flip: o.flip ? 1 : 0 }); }
function netProj(b) { if (NET.logged) nsend({ t: 'pj', x: Math.round(b.x), y: Math.round(b.y), vx: Math.round(b.vx), vy: Math.round(b.vy), el: b.el, r: b.r, life: b.life, fx: b.fx || '' }); }

function setNet() {
  if (typeof updatePartyUi === 'function') updatePartyUi();
  const srv = window.SELECTED_SERVER || 'Nava';
  const el = document.getElementById('netst');
  if (el) { el.textContent = srv + ' · ' + NET.status; el.dataset.on = NET.status === 'ออนไลน์' ? '1' : '0'; }
  const ss = document.getElementById('srvStatus'), sd = document.getElementById('srvDot');
  if (ss) ss.textContent = NET.online ? 'ออนไลน์ · ปกติ' : 'กำลังเชื่อมต่อ…';
  if (sd) { sd.style.background = NET.online ? '#5aff7a' : '#ffaa3a'; sd.style.boxShadow = NET.online ? '0 0 8px #5aff7a' : '0 0 8px #ffaa3a'; }
}
function netTick(dt) {
  for (const [, o] of G.others) { o.x += (o.tx - o.x) * Math.min(1, dt * 10); o.y += (o.ty - o.y) * Math.min(1, dt * 10); o.party = NET.party.some(x => G.others.get(x.id) === o); }
  if (!NET.logged || !NET.online) return; NET.stT -= dt; if (NET.stT > 0) return; NET.stT = .12;
  const p = G.p, st = heroState(p);
  nsend({ t: 'st', x: Math.round(p.x), y: Math.round(p.y), d: p.dir, a: st.a, k: st.k == null ? null : +st.k.toFixed(2), lv: p.lv, look: p.look, cls: p.cls, hp: Math.round(100 * clamp(p.hp / ST.maxHp, 0, 1)), ping: typeof GM !== 'undefined' ? GM.pingMs : 15 });
}
function netSave(s) { if (NET.logged && NET.online) nsend({ t: 'save', save: s }); }
function sendChat(t) { t = t.trim().slice(0, 140); if (!t) return; if (!NET.logged || !NET.online) { if (t.startsWith('/') && typeof execGMCommand === 'function' && isGMLocal()) return execGMCommand(t); chatLine(G.p.name, t, isGMLocal() ? '#ffd84a' : '#ffe9b0'); return; } if (t.startsWith('/') && typeof pulseGrimoire === 'function' && isGMLocal()) pulseGrimoire(3.5); nsend({ t: 'chat', text: t }); }
function chatLine(name, text, color) {
  const log = document.getElementById('chatlog'); if (!log) return; const row = document.createElement('div'); row.style.color = color;
  if (name) { const b = document.createElement('b'); b.textContent = name + ': '; row.appendChild(b); } row.appendChild(document.createTextNode(text));
  log.appendChild(row); while (log.children.length > 60) log.firstChild.remove(); log.scrollTop = log.scrollHeight;
}
// แผงปาร์ตี้มุมซ้าย
function drawPartyHud() {
  if (!NET.party.length) return; let y = 140; ctx.textAlign = 'left';
  ctx.font = '12px Pridi'; ctx.fillStyle = '#7aff9a'; ctx.fillText('ปาร์ตี้ ' + (NET.party.length + 1) + '/4' + (NET.partyLead === NET.id ? ' · คุณเป็นหัวหน้า 👑' : ''), 16, y); y += 6;
  for (const m of NET.party) { ctx.fillStyle = 'rgba(0,0,0,.6)'; ctx.fillRect(14, y, 150, 28); ctx.fillStyle = m.id === NET.partyLead ? '#ffd84a' : '#e8dcc0'; ctx.fillText((m.id === NET.partyLead ? '👑 ' : '') + m.name + ' · Lv' + m.lv, 20, y + 13);
    ctx.fillStyle = '#300'; ctx.fillRect(20, y + 18, 138, 5); ctx.fillStyle = '#d02020'; ctx.fillRect(20, y + 18, 138 * clamp((m.hp || 0) / 100, 0, 1), 5); y += 32; }
}
function otherHp(o) { const x = o.x - cam.x, y = o.y - cam.y + 12; ctx.fillStyle = 'rgba(0,0,0,.7)'; ctx.fillRect(x - 20, y, 40, 4); ctx.fillStyle = o.party ? '#3ad03a' : '#c02a2a'; ctx.fillRect(x - 20, y, 40 * (o.hp == null ? 1 : o.hp / 100), 4); }

// ---------- ป๊อปอัปคำชวนเข้าปาร์ตี้ (ปุ่มรับ/ปฏิเสธ) ----------
let _invBox = null, _invTimer = 0;
function hideInvite() { if (_invBox) { _invBox.remove(); _invBox = null; } clearTimeout(_invTimer); if (NET.invite) { NET.invite = null; if (typeof updatePartyUi === 'function') updatePartyUi(); } }
function showInvite(from, ttl) {
  hideInvite();
  const box = document.createElement('div');
  box.style.cssText = 'position:fixed;top:88px;left:50%;transform:translateX(-50%);z-index:9999;background:rgba(10,22,14,.94);border:1px solid #7aff9a;border-radius:8px;padding:10px 14px;color:#e8f6e8;font:14px Pridi,serif;display:flex;gap:10px;align-items:center;box-shadow:0 0 14px rgba(122,255,154,.35)';
  const label = document.createElement('span'); label.textContent = '🛡 ' + from + ' ชวนเข้าปาร์ตี้';
  const mk = (txt, cmd, bg) => { const b = document.createElement('button'); b.textContent = txt; b.style.cssText = 'cursor:pointer;border:1px solid #fff3;border-radius:5px;padding:4px 10px;color:#fff;background:' + bg; b.onclick = () => { nsend({ t: 'chat', text: cmd }); hideInvite(); }; return b; };
  box.append(label, mk('รับ', '/accept', '#1f7a3a'), mk('ปฏิเสธ', '/decline', '#7a2a2a'));
  document.body.appendChild(box); _invBox = box;
  _invTimer = setTimeout(hideInvite, Math.max(5, +ttl || 60) * 1000);
}
