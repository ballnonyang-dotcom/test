// ===== เมนูปาร์ตี้ (กดปุ่ม P) · แสดงจำนวนสมาชิก · ชวน/เตะ/ยกหัวหน้า/ออก/ยุบ =====
const PARTY_MAX = 4;

function partyCount() { return NET.party && NET.party.length ? NET.party.length + 1 : (NET.logged ? 1 : 0); }
function partyIsLead() { return NET.party.length > 0 && NET.partyLead === NET.id; }

// รวมตัวเองกับสมาชิกที่เซิร์ฟเวอร์ส่งมา (เซิร์ฟเวอร์ไม่ส่งตัวเองกลับมา)
function partyMembers() {
  const list = (NET.party || []).slice();
  if (!list.length || !G || !G.p) return list;
  const maxHp = (typeof ST !== 'undefined' && ST && ST.maxHp) || 1;
  list.push({ id: NET.id, name: G.p.name, lv: G.p.lv, cls: G.p.cls, hp: clamp(G.p.hp / maxHp * 100, 0, 100), self: 1 });
  list.sort((a, b) => (b.id === NET.partyLead) - (a.id === NET.partyLead) || (a.self ? 1 : 0) - (b.self ? 1 : 0));
  return list;
}

function partyMembersHtml() {
  const lead = NET.partyLead, iAmLead = partyIsLead(), list = partyMembers();
  let h = '';
  for (let i = 0; i < PARTY_MAX; i++) {
    const m = list[i];
    if (!m) { h += '<div class="pty-slot empty">— ว่าง —</div>'; continue; }
    const cn = (typeof CLASSES !== 'undefined' && CLASSES[m.cls]) ? CLASSES[m.cls].name : (m.cls || '');
    h += `<div class="pty-slot${m.id === lead ? ' lead' : ''}"><div class="pty-nm">${m.id === lead ? '👑 ' : ''}${esc(m.name)}${m.self ? ' <small>(คุณ)</small>' : ''}</div>`
      + `<div class="pty-lv">Lv ${m.lv} · ${esc(cn)}</div><div class="pty-hp"><i style="width:${Math.round(clamp(m.hp || 0, 0, 100))}%"></i></div>`;
    if (iAmLead && !m.self) h += `<div class="pty-acts"><button class="tiny" data-act="ptyPromote" data-name="${esc(m.name)}">👑 ยกหัวหน้า</button><button class="tiny" data-act="ptyKick" data-name="${esc(m.name)}">เตะ</button></div>`;
    h += '</div>';
  }
  return h;
}

function partyInviteHtml() {
  const iv = NET.invite; if (!iv || Date.now() > iv.until) return '';
  return `<div class="pty-inv">🛡 <b>${esc(iv.from)}</b> ชวนคุณเข้าปาร์ตี้ <button class="tiny" data-act="ptyAccept">รับ</button> <button class="tiny" data-act="ptyDecline">ปฏิเสธ</button></div>`;
}

function partyActsHtml() {
  return (NET.party.length ? '<button data-act="ptyLeave">ออกจากปาร์ตี้</button>' : '') + (partyIsLead() ? '<button data-act="ptyDisband">ยุบปาร์ตี้</button>' : '');
}

function partySubHtml() {
  if (!NET.party.length) return 'ยังไม่มีปาร์ตี้ · ชวนเพื่อนเพื่อสร้างปาร์ตี้';
  if (partyIsLead()) return 'คุณเป็นหัวหน้าปาร์ตี้ 👑';
  const l = NET.party.find(x => x.id === NET.partyLead); return 'หัวหน้า: ' + esc(l ? l.name : '?');
}

function partyOnlineHtml() {
  const inP = new Set([...(NET.party || []).map(x => x.name), G.p.name]);
  const can = (!NET.party.length || partyIsLead()) && partyCount() < PARTY_MAX;
  const list = (NET.onlineList || []).filter(x => !inP.has(x.name) && !x.jailed);
  if (!list.length) return '<p class="mut">ไม่มีผู้เล่นอื่นที่ชวนได้ตอนนี้</p>';
  return list.slice(0, 30).map(x => `<div class="pty-ol"><span>${esc(x.name)} <small>Lv ${x.lv}</small></span><button class="tiny" data-act="ptyInvite" data-name="${esc(x.name)}" ${can ? '' : 'disabled'}>ชวน</button></div>`).join('');
}

PANELS.party = function () {
  if (!NET.online || !NET.logged) return '<h3>👥 ปาร์ตี้</h3><p class="mut">ต้องเล่นแบบออนไลน์และล็อกอินก่อน จึงจะใช้ปาร์ตี้ได้ (โหมดออฟไลน์ไม่มีปาร์ตี้)</p>';
  if (!UI._rq || Date.now() - UI._rq > 3000) { UI._rq = Date.now(); nsend({ t: 'top' }); }
  return `<div class="pty">
    <div class="pty-head"><h3>👥 ปาร์ตี้ <span id="ptyCnt" class="pty-cnt">${partyCount()}/${PARTY_MAX}</span></h3><span class="mut" id="ptySub">${partySubHtml()}</span></div>
    <div id="ptyInv">${partyInviteHtml()}</div>
    <div id="ptyMembers" class="pty-grid">${partyMembersHtml()}</div>
    <div class="row gap" style="margin-top:8px"><input id="ptyName" placeholder="พิมพ์ชื่อผู้เล่นที่จะชวน" maxlength="16" autocomplete="off"><button data-act="ptyInviteBox">ชวน</button><span id="ptyActs" class="row gap">${partyActsHtml()}</span></div>
    <h4 style="margin:10px 0 4px">ผู้เล่นออนไลน์</h4><div id="ptyOnline" class="pty-onl">${partyOnlineHtml()}</div>
    <p class="hint">สมาชิกสูงสุด ${PARTY_MAX} คน · ได้ XP 50% จากมอนที่เพื่อนล้มในระยะใกล้ · /p ข้อความ = แชตปาร์ตี้ · หัวหน้าเท่านั้นที่ชวน/เตะได้</p></div>`;
};

// อัปเดตตัวเลขบนปุ่มเมนู และอัปเดตหน้าต่างปาร์ตี้แบบบางส่วน (ไม่ล้างช่องพิมพ์ชื่อ)
function updatePartyUi() {
  const b = document.getElementById('pcnt'); if (b) b.textContent = (NET.logged && NET.online) ? partyCount() + '/' + PARTY_MAX : '';
  if (typeof UI === 'undefined' || UI.open !== 'party') return;
  if (!document.getElementById('ptyMembers') || !(NET.online && NET.logged)) { UI.refresh(); return; }
  const set = (id, html) => { const e = document.getElementById(id); if (e) e.innerHTML = html; };
  set('ptyCnt', partyCount() + '/' + PARTY_MAX); set('ptySub', partySubHtml()); set('ptyInv', partyInviteHtml());
  set('ptyMembers', partyMembersHtml()); set('ptyActs', partyActsHtml()); set('ptyOnline', partyOnlineHtml());
}

function handlePartyPanelClick(el, a) {
  if (typeof a !== 'string' || a.indexOf('pty') !== 0) return false;
  const cmd = t => nsend({ t: 'chat', text: t }), name = el.dataset.name;
  switch (a) {
    case 'ptyInvite': cmd('/invite ' + name); break;
    case 'ptyInviteBox': { const box = document.getElementById('ptyName'), v = box ? box.value.trim() : ''; if (!v) { UI.toast('พิมพ์ชื่อผู้เล่นก่อน'); break; } cmd('/invite ' + v); box.value = ''; break; }
    case 'ptyKick': cmd('/kick ' + name); break;
    case 'ptyPromote': cmd('/promote ' + name); break;
    case 'ptyLeave': cmd('/leave'); break;
    case 'ptyDisband': if (confirm('ยุบปาร์ตี้ทั้งหมด?')) cmd('/disband'); break;
    case 'ptyAccept': cmd('/accept'); hideInvite(); break;
    case 'ptyDecline': cmd('/decline'); hideInvite(); break;
  }
  return true;
}

// Enter ในช่องชื่อ = ชวน · Esc = เลิกพิมพ์
document.addEventListener('keydown', e => {
  if (!e.target || e.target.id !== 'ptyName') return;
  if (e.key === 'Enter') { const b = document.querySelector('[data-act="ptyInviteBox"]'); if (b) b.click(); }
  if (e.key === 'Escape') e.target.blur();
});
