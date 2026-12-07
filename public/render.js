// ===== วาดโลก แสงเงา และลำดับชั้นภาพ =====
// ลำดับ: พื้น → น้ำเคลื่อนไหว → ของบนพื้น → วัตถุเรียงตาม y → ชั้นแสง → เอฟเฟกต์เรืองแสง → หมอก/แสงจันทร์ → เกรดสี → ตัวเลข → HUD
let cv, ctx, light, lctx, cam = { x: 0, y: 0 }, MOUSE = { x: 0, y: 0, wx: 0, wy: 0 }, HUD_R = [];
const HUD_H = 118;
function initRender() {
  cv = document.getElementById('cv'); ctx = cv.getContext('2d', { alpha: false }); ctx.imageSmoothingEnabled = false;
  light = document.createElement('canvas'); light.width = W / 2; light.height = H / 2; lctx = light.getContext('2d');
  if (typeof FXP !== 'undefined') FXP.load(); // เท็กซ์เจอร์เอฟเฟกต์ชุด Free Game VFX
}
// ป้ายข้อความมีขอบ (อ่านง่ายบนพื้นทุกสี)
function label(text, x, y, col, font, c) { c = c || ctx; c.font = font || '13px Pridi, serif'; c.textAlign = 'center'; c.lineJoin = 'round'; c.lineWidth = 3; c.strokeStyle = 'rgba(6,4,8,.9)'; c.strokeText(text, x, y); c.fillStyle = col; c.fillText(text, x, y); }
function render() {
  const t0 = performance.now(), p = G.p; let drawn = 0;
  cam.x = clamp(p.x - W / 2, 0, MW * TILE - W); cam.y = clamp(p.y - (H - HUD_H) / 2, 0, MH * TILE - H + HUD_H);
  const [shx, shy] = shakeOffset(G.t); cam.x = Math.round(cam.x + shx); cam.y = Math.round(cam.y + shy);
  MOUSE.wx = MOUSE.x + cam.x; MOUSE.wy = MOUSE.y + cam.y;
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = '#050507'; ctx.fillRect(0, 0, W, H);
  drawGround(ctx, cam.x, cam.y, W, H); drawWaterAnim(); if (typeof drawMapCircles === 'function') drawMapCircles();
  const vis = (x, y, m) => x > cam.x - m && x < cam.x + W + m && y > cam.y - m && y < cam.y + H + m;
  // สมุนไพร (เรืองแสงเบา ๆ ให้หาเจอง่าย)
  for (const h of MAP.herbs) if (h.t <= 0 && vis(h.x, h.y, 30)) { const x = h.x - cam.x, y = h.y - cam.y; softShadow(ctx, x, y, 9, 3, .6);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, h.k === 'herb_moon' ? '#8ab8ff' : '#8aff8a', x, y - 6, 20, .25 + Math.sin(G.t * 3 + h.x) * .1); ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#2f5a22'; ctx.fillRect(x - 6, y - 4, 12, 4); ctx.fillStyle = '#3f7a2e'; ctx.fillRect(x - 4, y - 6, 2, 4); ctx.fillRect(x + 2, y - 7, 2, 5); ctx.fillStyle = MATS[h.k].icon; ctx.fillRect(x - 6, y - 10, 5, 5); ctx.fillRect(x + 2, y - 12, 5, 5); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x - 5, y - 10, 2, 2); }
  // ดรอป: ของหายากมีลำแสงตามสีระดับ
  ctx.font = '12px Pridi, serif'; ctx.textAlign = 'center';
  for (const d of G.drops) if (vis(d.x, d.y, 40)) { const x = d.x - cam.x, y = d.y - cam.y - Math.max(0, .3 - d.t) * 60, rar = d.it.rar | 0;
    if ((d.it.kind === 'gear' || d.it.kind === 'rune') && rar >= 1) { const c = RARITY[rar].color; ctx.save(); ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = .25 + rar * .1 + Math.sin(G.t * 4) * .06;
      const gr = ctx.createLinearGradient(0, y - 90, 0, y); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, c); ctx.fillStyle = gr; ctx.fillRect(x - 5, y - 90, 10, 90); glow(ctx, c, x, y - 6, 22, .6); ctx.restore(); }
    softShadow(ctx, x, y + 2, 10, 3, .5); drawDropIcon(ctx, d.it, x, y);
    if (d.it.kind === 'gear' || d.it.kind === 'rune') { const nm = itemName(d.it); const w = ctx.measureText(nm).width + 10; ctx.fillStyle = 'rgba(8,6,4,.8)'; ctx.fillRect(x - w / 2, y - 28, w, 16); ctx.strokeStyle = rgba(itemColor(d.it), .6); ctx.strokeRect(x - w / 2 + .5, y - 27.5, w - 1, 15); ctx.fillStyle = itemColor(d.it); ctx.fillText(nm, x, y - 16); } }
  // วงล่าออโต้ + วงระยะเดินเก็บของ (แสดงขณะเปิดหน้าต่าง Auto Play)
  if (p.auto.on && typeof rangeOn === 'function' && rangeOn()) { const a = p.auto.anchor; ctx.save(); ctx.strokeStyle = 'rgba(255,216,138,.8)'; ctx.lineWidth = 2; ctx.setLineDash([10, 8]); ctx.beginPath(); ctx.ellipse(a.x - cam.x, a.y - cam.y, p.auto.range * TILE, p.auto.range * TILE * .75, 0, 0, 7); ctx.stroke(); ctx.fillStyle = 'rgba(255,216,138,.06)'; ctx.fill(); ctx.restore(); }
  if (typeof UI !== 'undefined' && UI.open === 'auto' && p.auto && p.auto.lootRange > 0 && !p.dead) { const lr = p.auto.lootRange * TILE; ctx.save(); ctx.strokeStyle = 'rgba(122,255,154,.55)'; ctx.lineWidth = 1.5; ctx.setLineDash([6, 6]); ctx.beginPath(); ctx.ellipse(p.x - cam.x, p.y - cam.y, lr, lr * .75, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  // เป้าหมายที่เลือก: วงสีแดงหมุนใต้เท้า
  const tg = G.target && G.target.alive ? G.target : null;
  if (tg) { const r = MON[tg.type].dboss ? 80 : tg.boss ? 44 : 24; ctx.save(); ctx.strokeStyle = '#ff4a3a'; ctx.lineWidth = 2; ctx.globalAlpha = .8; ctx.setLineDash([8, 6]); ctx.lineDashOffset = G.t * 30; ctx.beginPath(); ctx.ellipse(tg.x - cam.x, tg.y - cam.y, r, r * .4, 0, 0, 7); ctx.stroke(); ctx.restore(); }
  // วงเวทใต้เท้าผู้เล่นตอนร่าย
  const ccol = (CLASSES[p.cls] && CLASSES[p.cls].color) || '#b48cff';
  if (!p.dead && (p.casting || p.castAnim > 0)) { const k = p.casting ? clamp(p.casting.t / p.casting.dur, 0, 1) : p.castAnim / .4; drawRuneCircle(p.x - cam.x, p.y - cam.y + 2, 44 + (p.casting ? k * 10 : 0), shadeHex(ccol, .25), .55 + (p.casting ? k * .3 : .2), G.t * 1.4); }
  // วัตถุเรียงตามความลึก (y)
  const ents = [];
  for (const d of MAP.deco) if (vis(d.x, d.y, 160)) ents.push({ y: d.y, f: () => drawDeco(ctx, d, d.x - cam.x, d.y - cam.y) });
  for (const t of MAP.torches) if (vis(t.x, t.y, 60)) ents.push({ y: t.y, f: () => drawTorch(t) });
  for (const n of NPCS) { const x = n.tx * TILE, y = n.ty * TILE; if (vis(x, y, 60)) ents.push({ y, f: () => drawChar(n.look, x, y, { a: 'idle' }, false, 1, n.name, '#f0d890', n.role) }); }
  for (const pt of PORTALS) if (vis(pt.x * TILE, pt.y * TILE, 120)) ents.push({ y: pt.y * TILE - 2, f: () => drawPortal(pt) });
  for (const c of G.corpses) if (vis(c.m.x, c.m.y, 160)) ents.push({ y: c.m.y, f: () => drawMonSheet(c.m, monState(c.m)) });
  for (const m of G.mons) if (m.alive && vis(m.x, m.y, 220)) ents.push({ y: m.y, f: () => drawMon(m) });
  if (typeof drawGMSummons === 'function') drawGMSummons(ents, vis);
  for (const [, o] of G.others) if (vis(o.x, o.y, 80)) {
    if (o.vanish && !isGMLocal()) continue;
    ents.push({ y: o.y, f: () => {
      if ((o.gm || o.look === 'gm' || o.cls === 'gm') && typeof drawGMCharacter === 'function') {
        drawGMCharacter(o.x, o.y, { a: o.a || 'idle', k: o.k }, o.dir < 0, .96, { vanish: !!o.vanish });
      } else {
        const oc = CLASSES[o.cls];
        drawChar(o.look, o.x, o.y, { a: o.a || 'idle', k: o.k }, o.dir < 0, .92, (o.name || '?') + ' · Lv' + o.lv, o.party ? '#7aff9a' : '#8fd0ff', oc ? oc.name : '', false, false, oc && VIS.q >= 2 ? oc.color : null);
        otherHp(o);
      }
    } });
  }
  if (!p.dead) ents.push({ y: p.y, f: () => {
    if (typeof isGMPlayer === 'function' && isGMPlayer(p) && typeof drawGMCharacter === 'function') {
      drawGMCharacter(p.x, p.y, heroState(p), p.dir < 0, 1, { vanish: !!p.vanish });
    } else {
      drawChar(p.look, p.x, p.y, heroState(p), p.dir < 0, 1, p.name, '#ffffff', null, p.atkAnim > 0, p.hurt > 0, ccol);
    }
  } });
  ents.sort((a, b) => a.y - b.y); for (const e of ents) e.f(); drawn = ents.length;
  // แสง → เอฟเฟกต์เรืองแสงทับบนชั้นแสง เพื่อให้สว่างจริง
  drawLighting();
  drawVFX(false); drawGameFx(); drawProjectiles();
  if (typeof FXP !== 'undefined' && FXP.ready()) FXP.drawSfx(ctx, cam.x, cam.y);
  else drawSfx(); // เท็กซ์เจอร์ยังโหลดไม่เสร็จ/โหลดไม่ได้ → ใช้สไปรต์ pixelfx เดิมสำรอง
  drawVFX(true);
  drawAtmosphere(); drawGrade(); if (typeof drawGMMonocleOverlay === 'function') drawGMMonocleOverlay(); drawAim();
  drawDamageNumbers();
  // หลอดร่ายเวท
  if (p.casting) { const c = p.casting, bx = p.x - cam.x, by = p.y - cam.y - 98, bw = 96, k = clamp(c.t / c.dur, 0, 1); ctx.save();
    ctx.fillStyle = 'rgba(6,4,4,.85)'; ctx.fillRect(bx - bw / 2 - 3, by - 3, bw + 6, 14); ctx.strokeStyle = VIS.PAL.gold2; ctx.lineWidth = 1; ctx.strokeRect(bx - bw / 2 - 2.5, by - 2.5, bw + 5, 13);
    const g = ctx.createLinearGradient(0, by, 0, by + 8); g.addColorStop(0, '#fff0a0'); g.addColorStop(1, '#c8861a'); ctx.fillStyle = g; ctx.fillRect(bx - bw / 2, by, bw * k, 8);
    ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffd06a', bx - bw / 2 + bw * k, by + 4, 12, .8); ctx.globalCompositeOperation = 'source-over';
    label(c.name + '  ' + Math.max(0, c.dur - c.t).toFixed(1) + 'ว', bx, by - 6, '#ffe9b0', '12px Pridi, serif'); ctx.restore(); }
  // ไฮไลต์เป้าหมายใต้เมาส์
  const hov = G.mons.find(m => m.alive && Math.hypot(m.x - MOUSE.wx, m.y - (MON[m.type].dboss ? 70 : 14) - MOUSE.wy) < (MON[m.type].dboss ? 100 : m.boss ? 50 : 26)); G.hover = hov;
  const show = hov || tg; if (show) drawBossBar(show);
  if (typeof drawGMSkyAndBanner === 'function') drawGMSkyAndBanner();
  drawHUD();
  if (p.dead) { ctx.fillStyle = 'rgba(60,0,0,.5)'; ctx.fillRect(0, 0, W, H); label('คุณล้มลงแล้ว', W / 2, H / 2 - 40, '#e03a3a', '48px "Cinzel", Pridi, serif'); }
  VIS.perf.drawn = drawn; drawPerf(); perfTick(Math.min(.1, G.t - (VIS.perf.last || G.t)) || 1 / 60, performance.now() - t0); VIS.perf.last = G.t;
}
function drawChar(look, x, y, frame, flip, alpha, name, nc, sub, act, hurt, aura) {
  if (typeof frame === 'object') { const top = drawHeroSheet(look, x - cam.x, y - cam.y, frame, flip, alpha, hurt, aura);
    if (top != null) { const tx = x - cam.x; ctx.globalAlpha = 1; label(name, tx, top - 4, nc); if (sub) label(sub, tx, top - 19, '#b8a478', '11px Pridi, serif'); return; }
    frame = frame.a === 'walk' || frame.a === 'run' ? ((G.t * 9) | 0) : 0; }
  const spr = heroSprite(look, frame % 4, act ? 1 : 0, flip ? 1 : 0), sx = x - cam.x - spr.width / 2, sy = y - cam.y - spr.height + 6;
  ctx.globalAlpha = alpha; ctx.drawImage(spr, sx, sy); ctx.globalAlpha = 1; label(name, x - cam.x, sy - 4, nc); if (sub) label(sub, x - cam.x, sy - 19, '#b8a478', '11px Pridi, serif');
}
function drawMon(m) {
  const x0 = Math.round(m.x - cam.x), y0 = Math.round(m.y - cam.y), D = MON[m.type].dboss, sw = D ? 74 : m.boss ? 44 : 22;
  softShadow(ctx, x0 + 4, y0 - 1, sw, sw * .3, .9);
  if (m.elite || m.boss) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, m.boss ? '#ff3020' : '#4a7aff', x0, y0, (D ? 110 : m.boss ? 60 : 32), .35 + Math.sin(G.t * 3) * .08); ctx.globalCompositeOperation = 'source-over'; }
  const box = drawMonSheet(m, monState(m));
  if (box) { if (m.slow > 0) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#8fd8ff', x0, y0 - 20, 30, .35); ctx.globalCompositeOperation = 'source-over'; }
    if (m.hp < m.maxHp || m === G.target || m === G.hover || m.boss) monHpBar(m, x0, box.top); return; }
  const spr = monSprite(m.type, (m.anim | 0) % 2, m.boss), sx = x0 - spr.width / 2, sy = y0 - spr.height + 8 - (m.atkA > 0 ? 4 : 0);
  ctx.drawImage(spr, sx, sy); if (m.hit > 0) { ctx.globalAlpha = .5; ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(spr, sx, sy); ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1; }
  if (m.hp < m.maxHp || m === G.target || m === G.hover || m.boss) monHpBar(m, x0, sy);
}
function monHpBar(m, x, top) {
  const w = m.boss ? (MON[m.type].dboss ? 120 : 80) : 42, y = top - 8, k = clamp(m.hp / m.maxHp, 0, 1);
  m._hpLag = m._hpLag == null ? k : Math.max(k, m._hpLag - .6 / 60);
  ctx.fillStyle = 'rgba(6,3,3,.9)'; ctx.fillRect(x - w / 2 - 2, y - 2, w + 4, 7); ctx.fillStyle = 'rgba(255,240,220,.7)'; ctx.fillRect(x - w / 2, y, w * m._hpLag, 3);
  const g = ctx.createLinearGradient(0, y, 0, y + 3); g.addColorStop(0, '#ff5a4a'); g.addColorStop(1, '#8a0e10'); ctx.fillStyle = g; ctx.fillRect(x - w / 2, y, w * k, 3);
  if (m.boss || m.elite) { ctx.strokeStyle = m.boss ? VIS.PAL.gold2 : '#5a7ad0'; ctx.lineWidth = 1; ctx.strokeRect(x - w / 2 - 1.5, y - 1.5, w + 3, 6); }
  const monEl = m.el || (MON[m.type] && MON[m.type].el);
  if (monEl && monEl !== 'normal' && typeof elemInfo === 'function') {
    const ei = elemInfo(monEl);
    label(ei.ic, x - w / 2 - 9, y + 5, ei.color, '11px Pridi, serif');
  }
}
// ---------- แสง ----------
let _vig = null, _moonTint = null;
function drawLighting() {
  const z = G.zone ? G.zone.ground : 'field', Z = VIS.ZONE[z] || VIS.ZONE.field, p = G.p, t = G.t;
  lctx.setTransform(.5, 0, 0, .5, 0, 0); lctx.globalCompositeOperation = 'source-over'; lctx.globalAlpha = 1; lctx.clearRect(0, 0, W, H); lctx.fillStyle = rgba(Z.tint, Z.amb + (p.dead ? .1 : 0)); lctx.fillRect(0, 0, W, H);
  lctx.globalCompositeOperation = 'destination-out';
  const hole = (x, y, r, a) => { if (x < -r || y < -r || x > W + r || y > H + r) return; lctx.globalAlpha = Math.min(1, a); lctx.drawImage(LIGHT_HOLE, x - r, y - r, r * 2, r * 2); };
  hole(p.x - cam.x, p.y - cam.y - 24, 360, 1);
  for (const tc of MAP.torches) hole(tc.x - cam.x, tc.y - cam.y - 66, 190 + Math.sin(t * 9 + tc.x) * 8, .95);
  const WL = worldLights(); for (const l of WL) hole(l.x - cam.x, l.y - cam.y, l.r * 1.8, l.a);
  for (const b of G.proj) hole(b.x - cam.x, b.y - cam.y, 90, .8);
  for (const f of G.fx) if (f.k === 'boom' || f.k === 'mark') hole(f.x - cam.x, f.y - cam.y, f.r * 1.5, f.k === 'boom' ? .95 : .4);
  for (const f of G.sfx) hole(f.x - cam.x, f.y - cam.y - 20, 130 * f.s, .8);
  for (const pt of PORTALS) hole(pt.x * TILE - cam.x, pt.y * TILE - cam.y - 40, 150, .9);
  if (MAP.circles) for (const c of MAP.circles) hole(c.x - cam.x, c.y - cam.y, c.r * 1.15, .65);
  for (const [, o] of G.others) hole(o.x - cam.x, o.y - cam.y - 20, 150, .7);
  lctx.globalAlpha = 1; ctx.imageSmoothingEnabled = true; ctx.drawImage(light, 0, 0, W, H); ctx.imageSmoothingEnabled = false;
  // ประกายสีของคบเพลิงและแหล่งแสง (additive)
  ctx.globalCompositeOperation = 'lighter';
  for (const tc of MAP.torches) { const x = tc.x - cam.x, y = tc.y - cam.y - 66; if (x > -160 && x < W + 160 && y > -160 && y < H + 160) glow(ctx, tc.eerie ? '#3ab4e0' : '#ff7a1e', x, y, 150 + Math.sin(t * 11 + tc.x) * 6, .32); }
  if (VIS.q >= 1) for (const l of WL) { const x = l.x - cam.x, y = l.y - cam.y; if (x > -l.r && x < W + l.r && y > -l.r && y < H + l.r) glow(ctx, l.c, x, y, l.r * (1 + Math.sin(t * 2 + l.f) * .08), l.a * .55); }
  ctx.globalCompositeOperation = 'source-over';
}
// เกรดสีสุดท้าย: แสงจันทร์จากมุมซ้ายบน + ขอบจอมืด (แคชไว้ ไม่สร้างใหม่ทุกเฟรม)
function drawGrade() {
  if (!_vig) { _vig = mkCanvas(W, H); const g = _vig.getContext('2d'), v = g.createRadialGradient(W / 2, H / 2 - 40, H * .38, W / 2, H / 2, H * .98); v.addColorStop(0, 'rgba(0,0,0,0)'); v.addColorStop(1, 'rgba(4,2,10,.72)'); g.fillStyle = v; g.fillRect(0, 0, W, H);
    _moonTint = mkCanvas(W, H); const m = _moonTint.getContext('2d'), mg = m.createLinearGradient(0, 0, W * .6, H); mg.addColorStop(0, 'rgba(120,140,230,.10)'); mg.addColorStop(.5, 'rgba(120,140,230,0)'); m.fillStyle = mg; m.fillRect(0, 0, W, H); }
  if (VIS.q >= 1) { ctx.globalCompositeOperation = 'lighter'; ctx.drawImage(_moonTint, 0, 0); ctx.globalCompositeOperation = 'source-over'; }
  ctx.drawImage(_vig, 0, 0);
}
function drawDropIcon(c, it, x, y) {
  if (it.kind !== 'gear' && drawItemSheet(c, it, x, y - 10, 26)) return;
  if (it.kind === 'gold') { c.fillStyle = '#c89a2a'; for (let i = 0; i < 3; i++) { c.beginPath(); c.ellipse(x - 4 + i * 4, y - i * 2, 6, 3, 0, 0, 7); c.fill(); } c.fillStyle = '#ffe07a'; c.fillRect(x - 2, y - 6, 4, 2); return; }
  if (it.kind === 'diamond') { c.fillStyle = '#5ad0ff'; c.beginPath(); c.moveTo(x - 7, y - 8); c.lineTo(x + 7, y - 8); c.lineTo(x, y + 4); c.fill(); c.fillStyle = '#c8f2ff'; c.beginPath(); c.moveTo(x - 7, y - 8); c.lineTo(x - 3, y - 13); c.lineTo(x + 3, y - 13); c.lineTo(x + 7, y - 8); c.fill(); return; }
  if (it.kind === 'shard') { c.fillStyle = '#b48cff'; c.beginPath(); c.moveTo(x, y - 12); c.lineTo(x + 5, y); c.lineTo(x, y + 4); c.lineTo(x - 5, y); c.fill(); return; }
  if (it.kind === 'potion') { const col = POTIONS.find(p => p.id === it.id).color; c.fillStyle = '#d8d0c0'; c.fillRect(x - 2, y - 14, 4, 4); c.fillStyle = col; c.beginPath(); c.arc(x, y - 4, 6, 0, 7); c.fill(); c.fillStyle = 'rgba(255,255,255,.5)'; c.fillRect(x - 3, y - 7, 2, 2); return; }
  if (it.kind === 'rune') { runeGlyph(c, +it.id.slice(1), x, y - 6, 8); return; }
  if (it.kind === 'mat') { c.fillStyle = MATS[it.id].icon; c.fillRect(x - 5, y - 9, 10, 9); c.strokeStyle = '#000'; c.strokeRect(x - 5, y - 9, 10, 9); return; }
  gearIcon(c, it, x, y - 8, 14);
}
function gearIcon(c, it, x, y, s) {
  if (drawItemSheet(c, it, x, y, s * 1.75)) return;
  c.save(); c.translate(x, y); const col = RARITY[it.rar].color, metal = ['#8a8070', '#9aa4b0', '#5a5a68', '#a84a3a', '#6a5aa8'][it.tier];
  c.lineWidth = Math.max(2, s / 6); c.strokeStyle = metal; c.fillStyle = metal;
  switch (it.base) {
    case 'sword': c.beginPath(); c.moveTo(-s * .6, s * .6); c.lineTo(s * .6, -s * .6); c.stroke(); c.strokeStyle = '#c9a040'; c.beginPath(); c.moveTo(-s * .55, s * .2); c.lineTo(-s * .2, s * .55); c.stroke(); break;
    case 'staff': c.beginPath(); c.moveTo(-s * .5, s * .7); c.lineTo(s * .4, -s * .5); c.stroke(); c.fillStyle = '#59c8ff'; c.beginPath(); c.arc(s * .45, -s * .55, s * .22, 0, 7); c.fill(); break;
    case 'bow': c.beginPath(); c.arc(-s * .2, 0, s * .7, -1.2, 1.2); c.stroke(); c.strokeStyle = '#e8e0c8'; c.lineWidth = 1; c.beginPath(); c.moveTo(s * .05, -s * .65); c.lineTo(s * .05, s * .65); c.stroke(); break;
    case 'shield': c.beginPath(); c.moveTo(-s * .55, -s * .6); c.lineTo(s * .55, -s * .6); c.lineTo(s * .45, s * .2); c.lineTo(0, s * .7); c.lineTo(-s * .45, s * .2); c.fill(); c.fillStyle = '#a31a24'; c.fillRect(-s * .1, -s * .45, s * .2, s * .8); break;
    case 'helm': c.beginPath(); c.arc(0, 0, s * .55, Math.PI, 0); c.lineTo(s * .55, s * .45); c.lineTo(-s * .55, s * .45); c.fill(); c.fillStyle = '#111'; c.fillRect(-s * .35, 0, s * .7, s * .12); break;
    case 'armor': c.fillRect(-s * .5, -s * .5, s, s * 1.1); c.fillRect(-s * .75, -s * .5, s * .3, s * .45); c.fillRect(s * .45, -s * .5, s * .3, s * .45); c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-s * .05, -s * .5, s * .1, s * 1.1); break;
    case 'gloves': c.fillRect(-s * .4, -s * .2, s * .7, s * .7); for (let i = 0; i < 4; i++) c.fillRect(-s * .4 + i * s * .18, -s * .55, s * .13, s * .4); break;
    case 'belt': c.fillRect(-s * .7, -s * .15, s * 1.4, s * .3); c.fillStyle = '#c9a040'; c.fillRect(-s * .15, -s * .22, s * .3, s * .44); break;
    case 'boots': c.fillRect(-s * .3, -s * .6, s * .4, s * .9); c.fillRect(-s * .3, s * .2, s * .75, s * .3); break;
    case 'amulet': c.strokeStyle = '#c9a040'; c.beginPath(); c.arc(0, -s * .3, s * .45, .3, 2.84); c.stroke(); c.fillStyle = '#e8b04a'; c.beginPath(); c.arc(0, s * .25, s * .25, 0, 7); c.fill(); break;
    case 'ring': c.strokeStyle = '#c9a040'; c.beginPath(); c.arc(0, s * .1, s * .38, 0, 7); c.stroke(); c.fillStyle = col; c.beginPath(); c.arc(0, -s * .3, s * .17, 0, 7); c.fill(); break;
  }
  c.restore();
}

// ---------- HUD ----------
function skillIcon(c, sk, x, y, s) {
  if (drawSkillIconSheet(c, sk, x, y, s)) return;
  const col = EL_COLOR[sk.el] || '#ddd'; const g = c.createLinearGradient(x, y, x + s, y + s); g.addColorStop(0, '#2a1a14'); g.addColorStop(1, '#120a08'); c.fillStyle = g; c.fillRect(x, y, s, s);
  c.save(); c.translate(x + s / 2, y + s / 2); c.strokeStyle = col; c.fillStyle = col; c.lineWidth = 3; c.shadowColor = col; c.shadowBlur = 8; const r = s * .3;
  switch (sk.t) { case 'melee': c.beginPath(); c.arc(0, 0, r, -2.4, .3); c.stroke(); c.beginPath(); c.moveTo(-r, r); c.lineTo(r, -r); c.stroke(); break;
    case 'proj': c.beginPath(); c.moveTo(-r, r); c.lineTo(r * .6, -r * .6); c.stroke(); c.beginPath(); c.arc(r * .6, -r * .6, r * .35, 0, 7); c.fill(); break;
    case 'multi': for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-r, r * .6); c.lineTo(r, i * r * .8); c.stroke(); } break;
    case 'aoe': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r + i * r, -r); c.lineTo(-r * .6 + i * r, r * .5); c.stroke(); } c.beginPath(); c.ellipse(0, r * .7, r, r * .3, 0, 0, 7); c.stroke(); break;
    case 'nova': c.beginPath(); c.arc(0, 0, r, 0, 7); c.stroke(); for (let i = 0; i < 8; i++) { const a = i * .785; c.beginPath(); c.moveTo(Math.cos(a) * r * 1.1, Math.sin(a) * r * 1.1); c.lineTo(Math.cos(a) * r * 1.5, Math.sin(a) * r * 1.5); c.stroke(); } break;
    case 'buff': c.beginPath(); c.moveTo(0, -r * 1.2); c.lineTo(r, -r * .3); c.lineTo(r * .7, r); c.lineTo(-r * .7, r); c.lineTo(-r, -r * .3); c.closePath(); c.stroke(); break;
    case 'heal': c.fillRect(-r * .25, -r, r * .5, r * 2); c.fillRect(-r, -r * .25, r * 2, r * .5); break;
    case 'dash': for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r + i * r * .7, -r * .7); c.lineTo(-r * .3 + i * r * .7, 0); c.lineTo(-r + i * r * .7, r * .7); c.stroke(); } break; }
  c.restore(); if (sk.random) { c.fillStyle = '#ff9a3a'; c.fillRect(x + s - 7, y + 2, 5, 5); }
}
