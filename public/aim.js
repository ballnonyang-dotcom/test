// ===== ระบบเล็งสกิล 5 แบบ =====
// ground = เล็งพื้น (คลิกจุดที่สกิลลง)      dir  = ทิศทาง (คลิก/คลิกลากแล้วปล่อยเพื่อกำหนดทิศ)
// line   = แนวเส้นตรง (ทะลุทุกตัวในแนว)     aoe  = วงรัศมีรอบตัว (ดูวงก่อนแล้วยืนยัน)
// lock   = ล็อกเป้า (คลิกศัตรู กระสุนวิ่งตามเป้า)   self = ใช้กับตัวเอง (บัฟ/ฮีล ไม่ต้องเล็ง)
// ใช้: กดปุ่มสกิล/คลิกช่องสกิล → เข้าโหมดเล็ง → คลิกซ้ายยืนยัน · คลิกขวา/Esc ยกเลิก · Shift+ปุ่ม = ร่ายทันทีที่เมาส์
const AIM_RANGE = { ground: 440, lock: 520, dir: 300, lineW: 48 };
const TG_LABEL = { ground: 'เล็งพื้น (Ground)', dir: 'ทิศทาง (Directional)', line: 'แนวเส้นตรง (Line)', aoe: 'วงรัศมี (AoE)', lock: 'ล็อกเป้า (Target Lock)', self: 'ใช้กับตัวเอง' };
const TG_HINT = {
  ground: 'คลิกเลือกจุดบนพื้น', dir: 'คลิกหรือคลิกลากเพื่อกำหนดทิศ แล้วปล่อยเมาส์',
  line: 'คลิกหรือคลิกลากเพื่อเลือกแนวเส้น แล้วปล่อยเมาส์', aoe: 'คลิกหรือกดปุ่มสกิลซ้ำเพื่อยืนยัน', lock: 'คลิกที่ศัตรูเพื่อล็อกเป้า'
};

// ชนิดการเล็งของสกิล: กำหนดเองด้วยฟิลด์ tg ได้ ไม่งั้นอนุมานจากชนิดสกิล
function tgMode(sk) {
  if (!sk) return 'self'; if (sk.tg) return sk.tg;
  switch (sk.t) {
    case 'aoe': return 'ground';
    case 'nova': return 'aoe';
    case 'melee': case 'multi': case 'dash': return 'dir';
    case 'proj': return sk.pierce > 0 ? 'line' : 'lock';
    default: return 'self';
  }
}
function lineLen() { return 360 + ((typeof ST !== 'undefined' && ST.rangeBonus) || 0); }

const AIM = { on: false, id: null, sk: null, mode: null, drag: false };
AIM.begin = function (id, quick) {
  const p = G.p; if (!p || p.dead) return false; const sk = getSkill(id); if (!sk) return false;
  if (sk.t === 'passive') { note(sk.name + ' เป็นสกิลติดตัว (ทำงานอัตโนมัติ)', '#ffe07a'); return false; }
  if (!p.skills[id]) { note('ยังไม่ได้เรียนสกิลนี้', '#aaa'); return false; }
  if (AIM.on && AIM.id === id) { if (AIM.mode === 'aoe') return AIM.fire(id, 'aoe'); AIM.cancel(); return false; } // กดซ้ำ: วงรัศมี=ยืนยัน, แบบอื่น=ยกเลิก
  if (p.cds[id] > 0) { note('สกิลยังคูลดาวน์', '#aaa'); return false; }
  if (p.mp < sk.mp) { note('มานาไม่พอ', '#5a8aff'); return false; }
  const mode = tgMode(sk); AIM.cancel(true);
  const hov = G.hover || (G.target && G.target.alive ? G.target : null);
  if (mode === 'self') return castSkill(id, p.x + p.dir * 60, p.y);
  if (quick) return AIM.fire(id, mode, MOUSE.wx, MOUSE.wy, hov);
  if (mode === 'lock' && hov && dist(hov, p) <= AIM_RANGE.lock) return AIM.fire(id, mode, 0, 0, hov); // มีเป้าอยู่แล้ว = ล็อกและยิงเลย
  AIM.on = true; AIM.id = id; AIM.sk = sk; AIM.mode = mode; AIM.drag = false; if (cv) cv.style.cursor = 'crosshair';
  return true;
};
AIM.cancel = function (silent) { if (AIM.on && !silent) note('ยกเลิกการเล็ง', '#aaa'); AIM.on = false; AIM.drag = false; AIM.id = null; AIM.sk = null; if (cv) cv.style.cursor = ''; };
// ยิงสกิลตามโหมด: คำนวณจุด/ทิศจริง (บีบตามระยะ) แล้วส่งเข้า castSkill
AIM.fire = function (id, mode, wx, wy, m) {
  const p = G.p, oy = p.y - 20, aim = { fixed: true }; let tx, ty;
  if (mode === 'ground') { const d = Math.hypot(wx - p.x, wy - p.y), k = d > AIM_RANGE.ground ? AIM_RANGE.ground / d : 1; tx = p.x + (wx - p.x) * k; ty = p.y + (wy - p.y) * k; }
  else if (mode === 'dir' || mode === 'line') { let a = Math.atan2(wy - oy, wx - p.x); if (Math.hypot(wx - p.x, wy - oy) < 12) a = p.dir < 0 ? Math.PI : 0; tx = p.x + Math.cos(a) * AIM_RANGE.dir; ty = oy + Math.sin(a) * AIM_RANGE.dir; }
  else if (mode === 'aoe') { tx = p.x; ty = p.y; }
  else if (mode === 'lock') {
    if (!m || !m.alive) { note('คลิกที่ศัตรูเพื่อล็อกเป้า', '#ffb04a'); return false; }
    if (dist(m, p) > AIM_RANGE.lock) { note('เป้าหมายไกลเกินไป', '#ffb04a'); return false; }
    G.target = m; tx = m.x; ty = m.y - 10; aim.lock = m;
  } else return false;
  const ok = castSkill(id, tx, ty, aim); AIM.cancel(true); return ok;
};
AIM.down = function (e) {
  if (e.button === 2) { AIM.cancel(); return; } if (e.button !== 0) return;
  const m = AIM.mode;
  if (m === 'dir' || m === 'line') { AIM.drag = true; return; } // ยืนยันตอนปล่อยเมาส์ (รองรับคลิกลาก)
  AIM.fire(AIM.id, m, MOUSE.wx, MOUSE.wy, G.hover);
};
AIM.up = function (e) {
  if (!AIM.on || !AIM.drag || e.button !== 0) return; AIM.drag = false;
  const wx = MOUSE.x + cam.x, wy = MOUSE.y + cam.y; AIM.fire(AIM.id, AIM.mode, wx, wy);
};

// ---------- วาดพรีวิวการเล็ง ----------
function _hexA(h, a) { const n = parseInt(h.slice(1), 16); return `rgba(${n >> 16 & 255},${n >> 8 & 255},${n & 255},${a})`; }
function _aimRing(x, y, r, col, fillA, dash, lw) { ctx.beginPath(); ctx.ellipse(x, y, r, r * .62, 0, 0, 7); if (fillA) { ctx.fillStyle = _hexA(col, fillA); ctx.fill(); } ctx.strokeStyle = _hexA(col, .9); ctx.lineWidth = lw || 2; ctx.setLineDash(dash || []); ctx.lineDashOffset = -G.t * 30; ctx.stroke(); ctx.setLineDash([]); }
function _aimMark(m, col) { const x = m.x - cam.x, y = m.y - cam.y, r = m.boss ? 30 : 18; ctx.beginPath(); ctx.ellipse(x, y + 2, r, r * .5, 0, 0, 7); ctx.strokeStyle = _hexA(col, .95); ctx.lineWidth = 2; ctx.stroke(); ctx.fillStyle = _hexA(col, .25); ctx.fill(); }
function _aimReticle(m, col, spin) {
  const x = m.x - cam.x, y = m.y - cam.y - (m.boss ? 24 : 14), r = (m.boss ? 40 : 26) + Math.sin(G.t * 6) * 2; ctx.save(); ctx.translate(x, y); ctx.rotate(spin ? G.t * 1.6 : 0); ctx.strokeStyle = _hexA(col, .95); ctx.lineWidth = 2.5;
  for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); ctx.beginPath(); ctx.moveTo(r, -r * .4); ctx.lineTo(r, -r); ctx.lineTo(r * .4, -r); ctx.stroke(); }
  ctx.beginPath(); ctx.arc(0, 0, 3, 0, 7); ctx.fillStyle = _hexA(col, .95); ctx.fill(); ctx.restore();
}
function _aimArrow(x0, y0, a, len, col, w) {
  const x1 = x0 + Math.cos(a) * len, y1 = y0 + Math.sin(a) * len; ctx.strokeStyle = _hexA(col, .85); ctx.lineWidth = w || 3; ctx.setLineDash([12, 8]); ctx.lineDashOffset = -G.t * 60; ctx.beginPath(); ctx.moveTo(x0, y0); ctx.lineTo(x1, y1); ctx.stroke(); ctx.setLineDash([]);
  ctx.fillStyle = _hexA(col, .95); ctx.beginPath(); ctx.moveTo(x1 + Math.cos(a) * 12, y1 + Math.sin(a) * 12); ctx.lineTo(x1 + Math.cos(a + 2.6) * 12, y1 + Math.sin(a + 2.6) * 12); ctx.lineTo(x1 + Math.cos(a - 2.6) * 12, y1 + Math.sin(a - 2.6) * 12); ctx.closePath(); ctx.fill();
}
function drawAim() {
  if (!AIM.on) return; const p = G.p; if (p.dead || G.dialog || !getSkill(AIM.id)) { AIM.cancel(true); return; }
  const sk = AIM.sk, mode = AIM.mode, col = EL_COLOR[sk.el] || '#ffd06a', bad = '#ff4a3a';
  const px = p.x - cam.x, py = p.y - cam.y, oy = py - 20, mx = MOUSE.wx, my = MOUSE.wy, lv = p.skills[AIM.id] || 1;
  const pulse = .5 + .5 * Math.sin(G.t * 5); ctx.save(); ctx.globalCompositeOperation = 'source-over';
  const mons = G.mons.filter(m => m.alive);
  if (mode === 'ground') {
    const R = AIM_RANGE.ground, d = Math.hypot(mx - p.x, my - p.y), over = d > R, k = over ? R / d : 1, gx = p.x + (mx - p.x) * k, gy = p.y + (my - p.y) * k, sx = gx - cam.x, sy = gy - cam.y, c = over ? '#ffb04a' : col;
    _aimRing(px, py, R, '#ffffff', .03, [6, 10], 1.5);
    ctx.strokeStyle = _hexA(c, .5); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(sx, sy); ctx.stroke(); ctx.setLineDash([]);
    _aimRing(sx, sy, sk.r, c, .12 + pulse * .08, [10, 7], 2.5); _aimRing(sx, sy, sk.r * (.35 + pulse * .35), c, 0, null, 1.5);
    ctx.fillStyle = _hexA(c, .95); ctx.beginPath(); ctx.arc(sx, sy, 3, 0, 7); ctx.fill();
    for (const m of mons) if (Math.hypot(m.x - gx, (m.y - gy) / .62) < sk.r + (m.boss ? 20 : 0)) _aimMark(m, bad);
  } else if (mode === 'aoe') {
    _aimRing(px, py, sk.r, col, .14 + pulse * .1, [10, 7], 2.5); _aimRing(px, py, sk.r * (.3 + pulse * .5), col, 0, null, 1.5);
    for (const m of mons) if (dist(m, p) < sk.r) _aimMark(m, bad);
  } else if (mode === 'dir') {
    let a = Math.atan2(my - p.y + 20, mx - p.x); if (Math.hypot(mx - p.x, my - p.y + 20) < 12) a = p.dir < 0 ? Math.PI : 0;
    if (sk.t === 'melee') {
      const r = 80; ctx.beginPath(); ctx.moveTo(px, py - 8); ctx.arc(px, py - 8, r, a - 1.2, a + 1.2); ctx.closePath(); ctx.fillStyle = _hexA(col, .16 + pulse * .08); ctx.fill(); ctx.strokeStyle = _hexA(col, .9); ctx.lineWidth = 2; ctx.stroke();
      _aimArrow(px, py - 8, a, r + 24, col, 2);
      for (const m of mons) { const d = dist(m, p); if (d < r + (m.boss ? 30 : 0)) { const da = Math.abs(((Math.atan2(m.y - p.y, m.x - p.x) - a + 9.42) % 6.283) - 3.14); if (da < 1.2 || d < 30) _aimMark(m, bad); } }
    } else if (sk.t === 'dash') {
      let L = 240, nx = p.x, ny = p.y; for (let d = 0; d < L; d += 8) { const x = p.x + Math.cos(a) * d, y = p.y + Math.sin(a) * d; if (blocked(x, y)) break; nx = x; ny = y; }
      _aimArrow(px, oy, a, Math.hypot(nx - p.x, ny - p.y), col, 4); _aimRing(nx - cam.x, ny - cam.y, 26, col, .2, null, 2);
    } else { // multi / proj แบบกำหนดทิศ
      const n = sk.t === 'multi' ? sk.n : 1, len = 340;
      for (let i = 0; i < n; i++) _aimArrow(px, oy, a + (i - (n - 1) / 2) * .17, len, col, n > 1 ? 2.5 : 4);
    }
  } else if (mode === 'line') {
    let a = Math.atan2(my - p.y + 20, mx - p.x); if (Math.hypot(mx - p.x, my - p.y + 20) < 12) a = p.dir < 0 ? Math.PI : 0; const L = lineLen(), W2 = AIM_RANGE.lineW / 2;
    ctx.save(); ctx.translate(px, oy); ctx.rotate(a);
    const g = ctx.createLinearGradient(0, 0, L, 0); g.addColorStop(0, _hexA(col, .32 + pulse * .1)); g.addColorStop(1, _hexA(col, .05)); ctx.fillStyle = g; ctx.fillRect(0, -W2, L, W2 * 2);
    ctx.strokeStyle = _hexA(col, .9); ctx.lineWidth = 2; ctx.setLineDash([12, 7]); ctx.lineDashOffset = -G.t * 50; ctx.strokeRect(0, -W2, L, W2 * 2); ctx.setLineDash([]);
    ctx.fillStyle = _hexA(col, .8); for (let i = 0; i < 6; i++) { const x = ((G.t * 160 + i * L / 6) % L); ctx.beginPath(); ctx.moveTo(x + 9, 0); ctx.lineTo(x - 5, -7); ctx.lineTo(x - 5, 7); ctx.closePath(); ctx.fill(); }
    ctx.restore();
    const ca = Math.cos(a), sa = Math.sin(a); for (const m of mons) { const dx = m.x - p.x, dy = (m.y - 16) - (p.y - 20), lx = dx * ca + dy * sa, ly = -dx * sa + dy * ca; if (lx > -10 && lx < L + 10 && Math.abs(ly) < W2 + (m.boss ? 22 : 8)) _aimMark(m, bad); }
  } else if (mode === 'lock') {
    const R = AIM_RANGE.lock; _aimRing(px, py, R, '#ffffff', .03, [6, 10], 1.5);
    const t = G.target && G.target.alive ? G.target : null; if (t) _aimReticle(t, '#ffd06a', true);
    const h = G.hover; if (h) { const ok = dist(h, p) <= R, c = ok ? bad : '#ffb04a'; _aimReticle(h, c, true); ctx.strokeStyle = _hexA(c, .55); ctx.lineWidth = 2; ctx.setLineDash([6, 8]); ctx.beginPath(); ctx.moveTo(px, oy); ctx.lineTo(h.x - cam.x, h.y - cam.y - 14); ctx.stroke(); ctx.setLineDash([]); if (!ok) label('ไกลเกินไป', h.x - cam.x, h.y - cam.y - 58, '#ffb04a', '12px Pridi, serif'); }
  }
  // แถบคำอธิบายด้านล่าง
  const txt = sk.name + ' Lv' + lv + '  ·  ' + TG_LABEL[mode] + '  —  ' + TG_HINT[mode] + '   |   คลิกขวา / Esc = ยกเลิก';
  ctx.font = '14px Pridi, serif'; const w = ctx.measureText(txt).width + 28, bx = W / 2 - w / 2, by = H - HUD_H - 40;
  ctx.fillStyle = 'rgba(8,6,4,.85)'; ctx.fillRect(bx, by, w, 26); ctx.strokeStyle = _hexA(col, .85); ctx.lineWidth = 1.5; ctx.strokeRect(bx + .5, by + .5, w - 1, 25);
  ctx.fillStyle = '#ffe9b0'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(txt, W / 2, by + 13); ctx.textBaseline = 'alphabetic';
  ctx.restore();
}
