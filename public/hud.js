// ===== Phase 5 · HUD กรอบดำ-ทอง =====
// กรอบ/ลวดลายทุกชิ้นอบเป็นภาพแคชตามขนาด · ส่วนที่ขยับ (ของเหลวในลูกแก้ว คูลดาวน์ แถบเลือด) วาดสดทุกเฟรม
const HUD = { slot: [], mmZoom: 1, mmZooms: [1.0, 2.4, 4.2], lastPos: null, dirA: -Math.PI / 2 };
const GOLD = ['#fff0b0', '#e8c25a', '#b8862a', '#6a4a18', '#2a1a08'];

// ---------- กรอบทองแบบอบแคช ----------
const _frames = new Map();
function cached(key, w, h, paint) { let c = _frames.get(key); if (c) return c; c = mkCanvas(w, h); paint(c.getContext('2d'), w, h); _frames.set(key, c); return c; }
function goldBorder(g, x, y, w, h, t) { // ขอบทองนูน: สว่างซ้ายบน มืดขวาล่าง
  g.fillStyle = '#050302'; g.fillRect(x - 1, y - 1, w + 2, h + 2);
  const gr = g.createLinearGradient(x, y, x + w * .3, y + h); gr.addColorStop(0, GOLD[1]); gr.addColorStop(.5, GOLD[2]); gr.addColorStop(1, GOLD[3]);
  g.fillStyle = gr; g.fillRect(x, y, w, t); g.fillRect(x, y, t, h); g.fillRect(x, y + h - t, w, t); g.fillRect(x + w - t, y, t, h);
  g.fillStyle = 'rgba(255,240,180,.55)'; g.fillRect(x, y, w, 1); g.fillRect(x, y, 1, h); g.fillStyle = 'rgba(0,0,0,.6)'; g.fillRect(x + t, y + t, w - t * 2, 1); g.fillRect(x + t, y + t, 1, h - t * 2);
}
function gem(g, x, y, r, col) { g.fillStyle = GOLD[3]; g.beginPath(); g.moveTo(x, y - r - 2); g.lineTo(x + r + 2, y); g.lineTo(x, y + r + 2); g.lineTo(x - r - 2, y); g.fill();
  const gr = g.createLinearGradient(x - r, y - r, x + r, y + r); gr.addColorStop(0, shadeHex(col, .5)); gr.addColorStop(1, shadeHex(col, -.5)); g.fillStyle = gr; g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.fill(); g.fillStyle = 'rgba(255,255,255,.7)'; g.fillRect(x - 1, y - r * .5, 2, 2); }
function panelFrame(w, h, o = {}) { // แผงดำ + ขอบทอง + มุมลวดลาย
  return cached('pf' + w + 'x' + h + (o.gem || '') + (o.a || ''), w, h, (g) => {
    const bg = g.createLinearGradient(0, 0, 0, h); bg.addColorStop(0, `rgba(30,24,20,${o.a || .92})`); bg.addColorStop(1, `rgba(10,8,8,${o.a || .92})`); g.fillStyle = bg; g.fillRect(3, 3, w - 6, h - 6);
    for (let i = 0; i < 40; i++) { g.fillStyle = 'rgba(255,255,255,.015)'; g.fillRect(Math.random() * w, Math.random() * h, 2, 2); }
    goldBorder(g, 1, 1, w - 2, h - 2, 2); g.strokeStyle = 'rgba(184,134,42,.35)'; g.strokeRect(5.5, 5.5, w - 11, h - 11);
    for (const [cx, cy] of [[4, 4], [w - 4, 4], [4, h - 4], [w - 4, h - 4]]) { g.fillStyle = GOLD[2]; g.beginPath(); g.moveTo(cx, cy - 5); g.lineTo(cx + 5, cy); g.lineTo(cx, cy + 5); g.lineTo(cx - 5, cy); g.fill(); g.fillStyle = GOLD[0]; g.fillRect(cx - 1, cy - 1, 2, 2); }
    if (o.gem) gem(g, w / 2, 3, 4, o.gem);
  });
}
function slotFrame(s, accent) { return cached('sl' + s + (accent || ''), s + 8, s + 8, (g) => {
  g.fillStyle = '#060404'; g.fillRect(0, 0, s + 8, s + 8); goldBorder(g, 1, 1, s + 6, s + 6, 2);
  const ig = g.createRadialGradient(s / 2 + 4, s / 2 + 4, s * .2, s / 2 + 4, s / 2 + 4, s * .75); ig.addColorStop(0, '#1e1814'); ig.addColorStop(1, '#080606'); g.fillStyle = ig; g.fillRect(4, 4, s, s);
  if (accent) { g.strokeStyle = accent; g.strokeRect(4.5, 4.5, s - 1, s - 1); } }); }

// ---------- แถบเลือด/มานาแบบมีมิติ ----------
function glossBar(x, y, w, h, k, pal, lagK) {
  ctx.fillStyle = '#060303'; ctx.fillRect(x, y, w, h);
  if (lagK != null && lagK > k) { ctx.fillStyle = 'rgba(255,235,200,.55)'; ctx.fillRect(x, y, w * lagK, h); }
  const g = ctx.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, pal[2]); g.addColorStop(.45, pal[1]); g.addColorStop(1, pal[0]); ctx.fillStyle = g; ctx.fillRect(x, y, w * k, h);
  ctx.fillStyle = 'rgba(255,255,255,.28)'; ctx.fillRect(x, y + 1, w * k, Math.max(1, h * .28)); ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(x, y + h - 2, w * k, 2);
  if (k > 0 && k < 1) { ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fillRect(x + w * k - 1, y, 2, h); }
}
function barFrame(w, h) { return cached('bf' + w + 'x' + h, w + 8, h + 8, (g) => { goldBorder(g, 1, 1, w + 6, h + 6, 2); g.clearRect(4, 4, w, h); }); }

// ---------- ลูกแก้ว HP/MP แบบ 3 มิติ ----------
function orbFrame(r, side) { return cached('of' + r + side, r * 2 + 110, r * 2 + 70, (g, w, h) => {
  const cx = w / 2, cy = h / 2 + 6; g.translate(cx, cy);
  // ปีกค้างคาว/มังกรด้านนอก
  const dir = side === 'L' ? -1 : 1;
  for (let i = 0; i < 4; i++) { const a0 = -1.9 + i * .32; g.fillStyle = i % 2 ? '#3a0c10' : '#4a1216'; g.beginPath(); g.moveTo(dir * (r + 6) * Math.cos(a0 + .3), (r + 6) * Math.sin(a0 + .3) * .9 - 6);
    g.quadraticCurveTo(dir * (r + 40 + i * 4), -r * .9 + i * 18, dir * (r + 46 - i * 3), -r * .35 + i * 22); g.lineTo(dir * (r + 8), r * .1 + i * 10); g.fill();
    g.strokeStyle = GOLD[3]; g.lineWidth = 1.5; g.stroke(); }
  // ฐานมืด + หนามทอง
  g.fillStyle = '#0a0705'; g.beginPath(); g.arc(0, 0, r + 15, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { const a = i * Math.PI / 8 + .2, L = i % 2 ? r + 22 : r + 30; const gr = g.createLinearGradient(0, 0, Math.cos(a) * L, Math.sin(a) * L); gr.addColorStop(.7, GOLD[2]); gr.addColorStop(1, GOLD[3]);
    g.fillStyle = gr; g.beginPath(); g.moveTo(Math.cos(a - .1) * (r + 12), Math.sin(a - .1) * (r + 12)); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + .1) * (r + 12), Math.sin(a + .1) * (r + 12)); g.fill(); }
  // วงแหวนทองนูน
  const rg = g.createLinearGradient(-r, -r, r, r); rg.addColorStop(0, GOLD[0]); rg.addColorStop(.3, GOLD[1]); rg.addColorStop(.7, GOLD[2]); rg.addColorStop(1, GOLD[4]);
  g.strokeStyle = rg; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, r + 6, 0, 7); g.stroke(); g.strokeStyle = '#050302'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r + 1.5, 0, 7); g.stroke(); g.beginPath(); g.arc(0, 0, r + 10.5, 0, 7); g.stroke();
  for (let i = 0; i < 4; i++) gem(g, Math.cos(i * Math.PI / 2 - Math.PI / 2) * (r + 6), Math.sin(i * Math.PI / 2 - Math.PI / 2) * (r + 6), 4, side === 'L' ? '#ff3a3a' : '#4a7aff');
}); }
function orbGlass(r) { return cached('og' + r, r * 2, r * 2, (g) => { g.translate(r, r);
  const sh = g.createRadialGradient(0, 0, r * .55, 0, 0, r); sh.addColorStop(0, 'rgba(0,0,0,0)'); sh.addColorStop(1, 'rgba(0,0,0,.6)'); g.fillStyle = sh; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill();
  const hl = g.createRadialGradient(-r * .3, -r * .45, 0, -r * .3, -r * .45, r * .6); hl.addColorStop(0, 'rgba(255,255,255,.65)'); hl.addColorStop(.5, 'rgba(255,255,255,.12)'); hl.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = hl; g.beginPath(); g.ellipse(-r * .22, -r * .42, r * .58, r * .4, -.4, 0, 7); g.fill();
  g.fillStyle = 'rgba(255,255,255,.9)'; g.beginPath(); g.ellipse(-r * .36, -r * .52, r * .1, r * .06, -.5, 0, 7); g.fill();
  g.strokeStyle = 'rgba(255,255,255,.18)'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, r * .88, .5, 2.2); g.stroke(); }); }
function drawOrb(cx, cy, r, frac, pal, side, txt, warn) {
  const F = orbFrame(r, side); ctx.drawImage(F, cx - F.width / 2, cy - F.height / 2 - 6);
  if (warn) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ff2020', cx, cy, r * 1.7, .35 + Math.sin(G.t * 6) * .2); ctx.globalCompositeOperation = 'source-over'; }
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, r, 0, 7); ctx.clip(); ctx.fillStyle = '#050308'; ctx.fillRect(cx - r, cy - r, r * 2, r * 2);
  const top = cy + r - frac * r * 2, t = G.t;
  const lg = ctx.createRadialGradient(cx - r * .3, cy - r * .1, r * .1, cx, cy + r * .2, r * 1.15); lg.addColorStop(0, pal[2]); lg.addColorStop(.55, pal[1]); lg.addColorStop(1, pal[0]); ctx.fillStyle = lg;
  ctx.beginPath(); ctx.moveTo(cx - r, top); for (let x = -r; x <= r; x += 4) ctx.lineTo(cx + x, top + Math.sin(x * .07 + t * 2.6) * 2.5 + Math.sin(x * .13 - t * 1.7) * 1.5); ctx.lineTo(cx + r, cy + r); ctx.lineTo(cx - r, cy + r); ctx.fill();
  // ผิวของเหลว + วนภายใน + ฟอง
  ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; ctx.beginPath(); for (let x = -r; x <= r; x += 4) ctx[x === -r ? 'moveTo' : 'lineTo'](cx + x, top + Math.sin(x * .07 + t * 2.6) * 2.5 + Math.sin(x * .13 - t * 1.7) * 1.5); ctx.stroke();
  if (VIS.q >= 1) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = rgba(pal[2], .18); ctx.lineWidth = 6; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.arc(cx, cy + r * .3, r * (.3 + i * .22), t * (.6 + i * .3) + i, t * (.6 + i * .3) + i + 1.6); ctx.stroke(); } ctx.globalCompositeOperation = 'source-over'; }
  ctx.fillStyle = 'rgba(255,255,255,.22)'; for (let i = 0; i < 6; i++) { const by = cy + r - ((t * 18 + i * 23) % (frac * r * 2 + 1)); ctx.beginPath(); ctx.arc(cx - r * .55 + i * r * .22, by, 1.5 + (i % 2), 0, 7); ctx.fill(); }
  ctx.restore(); ctx.drawImage(orbGlass(r), cx - r, cy - r);
  label(txt, cx, cy + 6, '#fff4e0', 'bold 14px "Cinzel", Pridi, serif');
}

// ---------- เฮดเดอร์ผู้เล่น (มุมซ้ายบน แบบภาพอ้างอิง) ----------
function portraitFrame() { return cached('portrait', 96, 104, (g) => { g.translate(48, 46);
  for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6, L = i % 3 === 0 ? 48 : 42; g.fillStyle = i % 3 === 0 ? GOLD[2] : GOLD[3]; g.beginPath(); g.moveTo(Math.cos(a - .14) * 36, Math.sin(a - .14) * 36); g.lineTo(Math.cos(a) * L, Math.sin(a) * L); g.lineTo(Math.cos(a + .14) * 36, Math.sin(a + .14) * 36); g.fill(); }
  const rg = g.createLinearGradient(-36, -36, 36, 36); rg.addColorStop(0, GOLD[0]); rg.addColorStop(.4, GOLD[1]); rg.addColorStop(1, GOLD[3]); g.strokeStyle = rg; g.lineWidth = 6; g.beginPath(); g.arc(0, 0, 36, 0, 7); g.stroke();
  g.strokeStyle = '#050302'; g.lineWidth = 2; g.beginPath(); g.arc(0, 0, 33, 0, 7); g.stroke();
  // ธงห้อยใต้กรอบ
  g.fillStyle = '#2a0e30'; g.beginPath(); g.moveTo(-11, 34); g.lineTo(11, 34); g.lineTo(11, 54); g.lineTo(0, 48); g.lineTo(-11, 54); g.fill(); g.strokeStyle = GOLD[2]; g.lineWidth = 1.5; g.stroke(); gem(g, 0, 42, 3, '#b46bff'); }); }
function drawPlayerPlate(p) {
  const gm = typeof isGMPlayer === 'function' && isGMPlayer(p);
  const cx = 52, cy = 50, im = SPR.hero[p.look] || SPR.hero.novice;
  ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, 33, 0, 7); ctx.clip();
  if (gm && typeof drawGMPortrait === 'function') {
    ctx.save(); ctx.translate(cx - 36, cy - 36); drawGMPortrait(ctx, 72, 72); ctx.restore();
  } else {
    const bg = ctx.createRadialGradient(cx, cy - 10, 4, cx, cy, 36); bg.addColorStop(0, '#3a2a4a'); bg.addColorStop(1, '#0a0610'); ctx.fillStyle = bg; ctx.fillRect(cx - 36, cy - 36, 72, 72);
    if (ready(im)) { const fw = im.naturalWidth / 6, fh = im.naturalHeight / 7; ctx.imageSmoothingEnabled = false; ctx.drawImage(im, fw * .11, 0, fw * .78, fh * .68, cx - 42, cy - 40, 84, 90); }
  }
  ctx.restore();
  const F = portraitFrame(); ctx.drawImage(F, cx - 48, cy - 46);
  // ป้ายเลเวล + ชื่อ
  const P = panelFrame(250, 76, { a: .82 }); ctx.drawImage(P, 92, 14); ctx.textAlign = 'left';
  ctx.font = '600 15px "Cinzel", Pridi, serif'; ctx.fillStyle = GOLD[1]; ctx.fillText('Lv. ' + (gm ? 999 : p.lv), 104, 33); const lw = ctx.measureText('Lv. ' + (gm ? 999 : p.lv)).width;
  if (gm) {
    if (typeof drawHologramCrown === 'function') drawHologramCrown(ctx, 114 + lw, 28, 5.5);
    ctx.font = 'bold 13px "Cinzel", Pridi, serif'; ctx.fillStyle = '#ffd84a'; ctx.fillText('[GM]', 124 + lw, 33);
    ctx.textAlign = 'right'; ctx.font = 'bold 10.5px monospace'; ctx.fillStyle = '#3ef0ff'; ctx.fillText(p.vanish ? 'VANISH' : 'ADMIN', 330, 33); ctx.textAlign = 'left';
  } else {
    ctx.font = '13px Pridi, serif'; ctx.fillStyle = '#e8dcc0'; ctx.fillText(p.name, 112 + lw, 33);
    ctx.textAlign = 'right'; ctx.font = '600 12px "Cinzel", Pridi, serif'; ctx.fillStyle = '#7ad8ff'; ctx.fillText('Job ' + p.jlv, 330, 33); ctx.textAlign = 'left';
  }
  const hpK = gm ? 1 : clamp(p.hp / ST.maxHp, 0, 1), mpK = gm ? 1 : clamp(p.mp / ST.maxMp, 0, 1); HUD.hpLag = HUD.hpLag == null ? hpK : Math.max(hpK, HUD.hpLag - .5 / 60);
  glossBar(104, 40, 226, 12, hpK, gm ? ['#7a5a10', '#d8a628', '#fff0a0'] : VIS.PAL.hp, HUD.hpLag); glossBar(104, 56, 226, 9, mpK, gm ? ['#0c4260', '#1ea8d8', '#8ef8ff'] : VIS.PAL.mp);
  ctx.drawImage(barFrame(226, 12), 100, 36); ctx.drawImage(barFrame(226, 9), 100, 52);
  label(gm ? 'HP ∞  ·  INVINCIBLE' : (fmt(Math.max(0, p.hp)) + ' / ' + fmt(ST.maxHp)), 217, 50, '#fff', 'bold 11px Pridi, serif');
  label(gm ? 'MP ∞  ·  <SYSTEM>' : (fmt(p.mp) + ' / ' + fmt(ST.maxMp)), 217, 64, '#dfe8ff', '10px Pridi, serif');
  // หลอด Job EXP (ย้ายมาไว้ใต้หลอดมานา)
  const jk = gm ? 1 : (p.jlv >= MAX_JLV ? 1 : clamp(p.jxp / jxpNeed(p.jlv), 0, 1));
  glossBar(104, 70, 226, 9, jk, VIS.PAL.job); ctx.drawImage(barFrame(226, 9), 100, 66);
  for (let i = 1; i < 10; i++) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(104 + 226 * i / 10, 70, 1, 9); }
  ctx.textAlign = 'center'; label(gm ? 'ENTITY OF CODE · ADMINISTRATOR' : (p.jlv >= MAX_JLV ? 'JOB ' + p.jlv + ' · สูงสุด' : 'JOB ' + p.jlv + ' · ' + fmt(p.jxp) + ' / ' + fmt(jxpNeed(p.jlv)) + ' (' + (jk * 100).toFixed(1) + '%)'), 217, 78, '#e8f8ff', '9px Pridi, serif');
  ctx.textAlign = 'left'; ctx.font = '11px Pridi, serif'; ctx.fillStyle = '#9a8a6a'; ctx.fillText('ออนไลน์ ' + (G.others.size + 1) + ' คน' + (gm ? ' · กด G เปิด Grimoire' : ''), 100, 106);
}

// ---------- HUD หลัก ----------
function drawHUD() {
  const p = G.p; HUD_R = []; const y0 = H - HUD_H;
  drawPlayerPlate(p);
  // แผงล่าง (ขยายเต็มความกว้างเพื่อรองรับช่องสกิล 12 ช่อง · ลบลูกแก้วเลือด/มานาด้านล่างออก)
  const pw = W - 160, px0 = (W - pw) / 2, py0 = H - 100; ctx.drawImage(panelFrame(pw, 100, { gem: '#e8c25a' }), px0, py0);
  // EXP
  const xk = p.lv >= MAX_LV ? 1 : p.xp / xpNeed(p.lv), ex = px0 + 24, ew = pw - 48, ey = py0 + 7, bh = 11;
  const bar = (y, k, pal, txt) => { glossBar(ex, y, ew, bh, clamp(k, 0, 1), pal); ctx.drawImage(barFrame(ew, bh), ex - 4, y - 4);
    for (let i = 1; i < 10; i++) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(ex + ew * i / 10, y, 1, bh); }
    ctx.textAlign = 'center'; label(txt, W / 2, y + bh - 2, '#f6ecc8', '10px Pridi, serif'); };
  const gmBar = typeof isGMPlayer === 'function' && isGMPlayer(p);
  bar(ey, gmBar ? 1 : xk, VIS.PAL.xp, gmBar ? 'LV 999 · ENTITY OF CODE / ADMINISTRATOR · THE ADMIN GRIMOIRE (กด G)' : (p.lv >= MAX_LV ? 'LV ' + p.lv + ' · เลเวลสูงสุด' : 'LV ' + p.lv + ' · EXP ' + fmt(p.xp) + ' / ' + fmt(xpNeed(p.lv)) + '  (' + (xk * 100).toFixed(1) + '%)  · +' + STAT_PTS_PER_LV + ' แต้มสเตตัส/เวล'));
  // ทอง / เศษวิญญาณ / อาชีพ
  ctx.textAlign = 'left'; const ix = px0 + 18, iy = py0 + 36;
  drawItemSheet(ctx, { kind: 'gold' }, ix + 8, iy + 6, 20); ctx.font = '13px Pridi, serif'; ctx.fillStyle = '#f2d24b'; ctx.fillText(fmt(p.gold), ix + 22, iy + 11);
  drawItemSheet(ctx, { kind: 'shard' }, ix + 8, iy + 28, 20); ctx.fillStyle = '#c8a8ff'; ctx.fillText(String(p.shards), ix + 22, iy + 33);
  ctx.font = '11px Pridi, serif'; ctx.fillStyle = '#9a8a6a'; ctx.fillText(clsLabel(p), ix, iy + 54);
  // ช่องสกิล 12 ช่อง (คีย์ลัด 1-0, -, =)
  const ss = 46, sgap = 6, sy = py0 + 36, sx = px0 + 148, skeys = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '0', '-', '='];
  for (let i = 0; i < 12; i++) { const x = sx + i * (ss + sgap), id = p.hotbar[i], sk = id && getSkill(id), st = HUD.slot[i] || (HUD.slot[i] = { cd: 0, flash: 0, press: 0 });
    const cd = id ? p.cds[id] || 0 : 0; if (cd > st.cd + .05) st.press = .18; if (st.cd > 0 && cd <= 0) st.flash = .35; st.cd = cd; st.press = Math.max(0, st.press - 1 / 60); st.flash = Math.max(0, st.flash - 1 / 60);
    const hov = MOUSE.x >= x && MOUSE.x <= x + ss && MOUSE.y >= sy && MOUSE.y <= sy + ss, sc = 1 - st.press * .5;
    ctx.save(); ctx.translate(x + ss / 2, sy + ss / 2); ctx.scale(sc, sc); ctx.translate(-ss / 2, -ss / 2);
    ctx.drawImage(slotFrame(ss), -4, -4);
    if (sk) { skillIcon(ctx, sk, 0, 0, ss);
      if (cd > 0) { const k = clamp(cd / sk.cd, 0, 1); ctx.fillStyle = 'rgba(0,0,0,.68)'; ctx.beginPath(); ctx.moveTo(ss / 2, ss / 2); ctx.arc(ss / 2, ss / 2, ss * .75, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.save(); ctx.beginPath(); ctx.rect(0, 0, ss, ss); ctx.clip(); ctx.beginPath(); ctx.moveTo(ss / 2, ss / 2); ctx.arc(ss / 2, ss / 2, ss * .75, -Math.PI / 2, -Math.PI / 2 + k * Math.PI * 2); ctx.closePath(); ctx.fill(); ctx.restore();
        label(cd >= 10 ? cd.toFixed(0) : cd.toFixed(1), ss / 2, ss / 2 + 6, '#fff', 'bold 15px "Cinzel", Pridi, serif'); }
      if (p.mp < sk.mp) { ctx.fillStyle = 'rgba(20,40,140,.5)'; ctx.fillRect(0, 0, ss, ss); } if (!p.skills[id]) { ctx.fillStyle = 'rgba(0,0,0,.72)'; ctx.fillRect(0, 0, ss, ss); } }
    if (st.flash > 0 || st.press > 0 || hov) { ctx.globalCompositeOperation = 'lighter'; ctx.strokeStyle = st.flash > 0 ? `rgba(255,236,160,${st.flash * 2.5})` : hov ? 'rgba(255,220,140,.7)' : `rgba(255,255,255,${st.press * 4})`; ctx.lineWidth = 2; ctx.strokeRect(-1, -1, ss + 2, ss + 2); if (st.press > 0 && sk) glow(ctx, EL_COLOR[sk.el] || '#fff', ss / 2, ss / 2, ss, st.press * 3); ctx.globalCompositeOperation = 'source-over'; }
    ctx.fillStyle = '#0a0604'; ctx.fillRect(-3, -3, 15, 15); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(-2.5, -2.5, 14, 14); ctx.font = 'bold 11px "Cinzel", Pridi'; ctx.fillStyle = GOLD[0]; ctx.textAlign = 'center'; ctx.fillText(skeys[i], 4.5, 8.5);
    if (AIM.on && AIM.id === id) { ctx.strokeStyle = '#ffd06a'; ctx.lineWidth = 3; ctx.strokeRect(-2, -2, ss + 4, ss + 4); }
    ctx.restore(); HUD_R.push({ x, y: sy, w: ss, h: ss, k: 'skill', i }); }
  // ปุ่มออโต้
  const ax = sx + 12 * (ss + sgap) + 10; ctx.drawImage(slotFrame(ss, p.auto.on ? '#ffd86a' : null), ax - 4, sy - 4);
  ctx.save(); ctx.translate(ax + ss / 2, sy + ss / 2 - 5); ctx.rotate(p.auto.on ? G.t * 2 : 0); ctx.strokeStyle = p.auto.on ? '#ffd86a' : '#a08a5a'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(0, 0, 11, .3, 2.8); ctx.stroke(); ctx.beginPath(); ctx.arc(0, 0, 11, 3.44, 5.94); ctx.stroke();
  ctx.fillStyle = ctx.strokeStyle; for (const a of [2.8, 5.94]) { ctx.beginPath(); ctx.moveTo(Math.cos(a) * 11 - 4, Math.sin(a) * 11); ctx.lineTo(Math.cos(a) * 11 + 4, Math.sin(a) * 11); ctx.lineTo(Math.cos(a + .5) * 11, Math.sin(a + .5) * 11); ctx.fill(); } ctx.restore();
  label(p.auto.on ? 'ออโต้' : 'T', ax + ss / 2, sy + ss - 4, p.auto.on ? '#ffe9a0' : '#c8b890', '10px Pridi, serif');
  if (p.auto.on) { ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffc84a', ax + ss / 2, sy + ss / 2, 40, .25 + Math.sin(G.t * 5) * .12); ctx.globalCompositeOperation = 'source-over'; }
  HUD_R.push({ x: ax, y: sy, w: ss, h: ss, k: 'auto' });
  // เข็มขัดยา Q E R F (ใช้ไอคอนจาก items.png)
  const belt = [p.potSlot[0], p.potSlot[1], 'rv1', 'herb'], keys = ['Q', 'E', 'R', 'F'], bx = ax + ss + 14;
  for (let i = 0; i < 4; i++) { const x = bx + i * (ss + sgap), id = belt[i]; ctx.drawImage(slotFrame(ss), x - 4, sy - 4); let n = 0;
    if (id === 'herb') { n = countItem(p, 'mat', 'herb_red'); if (!drawItemSheet(ctx, { kind: 'mat', id: 'herb_red' }, x + ss / 2, sy + ss / 2, 38)) { ctx.fillStyle = '#c4303a'; ctx.beginPath(); ctx.arc(x + 20, sy + 22, 6, 0, 7); ctx.fill(); } }
    else { const P0 = POTIONS.find(q => q.id === id); n = POTIONS.filter(q => (P0.hp ? q.hp : P0.mp ? q.mp : q.hpP)).reduce((a, q) => a + countItem(p, 'potion', q.id), 0);
      if (!drawItemSheet(ctx, { kind: 'potion', id }, x + ss / 2, sy + ss / 2, 40)) { ctx.fillStyle = P0.color; ctx.beginPath(); ctx.arc(x + ss / 2, sy + ss / 2, 11, 0, 7); ctx.fill(); } }
    if (!n) { ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(x, sy, ss, ss); }
    ctx.textAlign = 'right'; ctx.font = 'bold 11px Pridi, serif'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText(String(n), x + ss - 3, sy + ss - 4); ctx.fillStyle = n ? '#fff' : '#a05050'; ctx.fillText(String(n), x + ss - 3, sy + ss - 4);
    ctx.fillStyle = '#0a0604'; ctx.fillRect(x - 3, sy - 3, 15, 15); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(x - 2.5, sy - 2.5, 14, 14); ctx.textAlign = 'center'; ctx.font = 'bold 11px "Cinzel", Pridi'; ctx.fillStyle = GOLD[0]; ctx.fillText(keys[i], x + 4.5, sy + 8.5);
    HUD_R.push({ x, y: sy, w: ss, h: ss, k: 'belt', i }); }
  // แต้มที่ยังไม่ใช้
  if (p.statPts || p.skillPts) { const t = (p.statPts ? 'แต้มสเตตัส ' + p.statPts + ' (C)  ' : '') + (p.skillPts ? 'แต้มสกิล ' + p.skillPts + ' (K)' : ''); ctx.font = '12px Pridi'; const w = ctx.measureText(t).width + 26, bx2 = px0 + 20, by2 = py0 - 26;
    ctx.drawImage(panelFrame(Math.ceil(w), 22, { a: .9 }), bx2, by2); ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffd84a', bx2 + 10, by2 + 11, 14, .5 + Math.sin(G.t * 4) * .3); ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left'; ctx.fillStyle = '#ffd84a'; ctx.fillText(t, bx2 + 18, by2 + 15); HUD_R.push({ x: bx2, y: by2, w, h: 22, k: 'pts' }); }
  // บัฟ
  p.buffs.forEach((b, i) => { const x = 100 + i * 112, y = 114; ctx.drawImage(panelFrame(106, 22, { a: .8 }), x, y); ctx.globalCompositeOperation = 'lighter'; glow(ctx, '#ffe07a', x + 12, y + 11, 10, .6); ctx.globalCompositeOperation = 'source-over';
    ctx.textAlign = 'left'; ctx.font = '11px Pridi'; ctx.fillStyle = '#ffe9a0'; ctx.fillText(b.name.slice(0, 9) + ' ' + b.t.toFixed(0) + 'ว', x + 22, y + 15); });
  // ข้อความระบบ
  ctx.textAlign = 'left'; G.msg.forEach((m, i) => { ctx.globalAlpha = Math.min(1, m.life); ctx.font = '14px Pridi'; ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(0,0,0,.9)'; ctx.lineJoin = 'round'; ctx.strokeText(m.t, 20, 236 + i * 20); ctx.fillStyle = m.c; ctx.fillText(m.t, 20, 236 + i * 20); }); ctx.globalAlpha = 1;
  if (p.auto.on && G.autoState) { ctx.drawImage(panelFrame(320, 24, { a: .8 }), W / 2 - 160, py0 - 34); label('⟳ ' + G.autoState, W / 2, py0 - 17, '#ffd88a', '13px Pridi'); }
  drawPartyHud(); drawMinimap(); drawQuestTracker();
}

// ---------- มินิแมพกราฟิกพิกเซลโลคอล (Local Pixel Minimap · แสดงตำแหน่งผู้เล่นปัจจุบันแบบเรียลไทม์) ----------
let _mmBase = null;
const MM_PAL = {
  town:   [98, 92, 82],
  field:  [68, 96, 56],
  forest: [38, 72, 46],
  swamp:  [44, 74, 58],
  grave:  [62, 58, 78],
  ash:    [78, 44, 34],
  abyss:  [34, 58, 92],
  ruin:   [68, 56, 94],
  chasm:  [58, 28, 66],
  jail:   [26, 38, 62],
  void:   [14, 12, 20],
};
function minimapBase() {
  if (_mmBase) return _mmBase;
  const P = 2, bw = MW * P, bh = MH * P; // 320×220 พิกเซลอาร์ตคมชัด 2×2 ต่อไทล์
  const c = mkCanvas(bw, bh), g = c.getContext('2d'), id = g.createImageData(bw, bh), d = id.data;
  const put = (x, y, r, gr, b) => {
    if (x < 0 || y < 0 || x >= bw || y >= bh) return;
    const o = (y * bw + x) * 4;
    d[o] = clamp(r, 0, 255); d[o + 1] = clamp(gr, 0, 255); d[o + 2] = clamp(b, 0, 255); d[o + 3] = 255;
  };
  for (let ty = 0; ty < MH; ty++) {
    for (let tx = 0; tx < MW; tx++) {
      const i = ty * MW + tx, w = MAP.wat[i];
      let col;
      if (w === 2) col = [10, 9, 16];
      else if (MAP.wall && MAP.wall[i]) col = MAP.wall[i] === 1 ? [136, 132, 152] : [96, 102, 118];
      else if (MAP.bridge && MAP.bridge[i]) col = MAP.bridge[i] === 2 ? [174, 108, 88] : [200, 184, 154];
      else if (w === 1) col = MAP.g[i] === 'swamp' ? [34, 78, 56] : [30, 82, 142];
      else if (w === 3) col = [235, 92, 26];
      else if (MAP.plaza && MAP.plaza[i]) col = MAP.plaza[i] === 2 ? [134, 142, 178] : [142, 132, 114];
      else if (MAP.road[i]) col = [174, 146, 104];
      else col = MM_PAL[MAP.g[i]] || MM_PAL.void;
      const n = ((hash2(tx * 7 + ty, ty * 13 + tx) - .5) * 14) | 0;
      const isWall = !!(MAP.wall && MAP.wall[i]);
      for (let py = 0; py < P; py++) {
        for (let px = 0; px < P; px++) {
          let dr = n, dg = n, db = n;
          if (isWall) { const hi = py === 0 ? 22 : -18; dr += hi; dg += hi; db += hi; }
          else if (w === 3 && ((tx + ty + px) % 2 === 0)) { dr += 20; dg += 18; }
          else if (w === 1 && ((tx + px) % 3 === 0) && py === 0) { dr += 12; dg += 18; db += 24; }
          put(tx * P + px, ty * P + py, col[0] + dr, col[1] + dg, col[2] + db);
        }
      }
    }
  }
  g.putImageData(id, 0, 0);
  // วาดขอบโซน + ต้นไม้/เสา/บ้านแบบพิกเซลอาร์ต
  g.strokeStyle = 'rgba(232,194,90,0.22)'; g.lineWidth = 1;
  for (const z of ZONES) g.strokeRect(z.x * P + .5, z.y * P + .5, z.w * P - 1, z.h * P - 1);
  for (const dc of MAP.deco) {
    const px = Math.floor((dc.x / TILE) * P), py = Math.floor((dc.y / TILE) * P);
    if (dc.k === 'tree' || dc.k === 'pine') { g.fillStyle = '#183c24'; g.fillRect(px, py, 2, 2); g.fillStyle = '#2d6a3c'; g.fillRect(px, py, 1, 1); }
    else if (dc.k === 'house' || dc.k === 'tower') { g.fillStyle = '#6c5848'; g.fillRect(px - 1, py - 1, 3, 3); g.fillStyle = '#d4b478'; g.fillRect(px, py, 1, 1); }
    else if (dc.k === 'rock' || dc.k === 'pillar') { g.fillStyle = '#707484'; g.fillRect(px, py, 2, 2); }
  }
  return (_mmBase = c);
}
function mmFrame(s) { return cached('mm' + s, s + 28, s + 40, (g) => { goldBorder(g, 8, 14, s + 12, s + 12, 4); g.clearRect(14, 20, s, s);
  g.fillStyle = '#0a0705'; g.beginPath(); g.arc((s + 28) / 2, 14, 12, 0, 7); g.fill(); g.strokeStyle = GOLD[1]; g.lineWidth = 2; g.stroke(); g.font = 'bold 13px "Cinzel", serif'; g.textAlign = 'center'; g.fillStyle = GOLD[0]; g.fillText('N', (s + 28) / 2, 19);
  for (const [x, y] of [[8, 14], [s + 20, 14], [8, s + 26], [s + 20, s + 26]]) gem(g, x, y, 4, '#b46bff'); }); }
function drawSkull(x, y, s, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y - s * .2, s * .55, 0, 7); ctx.fill(); ctx.fillRect(x - s * .3, y, s * .6, s * .4); ctx.fillStyle = '#000'; ctx.fillRect(x - s * .3, y - s * .3, s * .22, s * .22); ctx.fillRect(x + s * .08, y - s * .3, s * .22, s * .22); }
function drawMinimap() {
  const S = 180, fx = W - S - 26, fy = 6, mx = fx + 14, my = fy + 20, p = G.p, z = HUD.mmZooms[HUD.mmZoom];
  if (HUD.lastPos) { const dx = p.x - HUD.lastPos.x, dy = p.y - HUD.lastPos.y; if (dx * dx + dy * dy > 1) HUD.dirA = Math.atan2(dy, dx); } HUD.lastPos = { x: p.x, y: p.y };
  const base = minimapBase(), sc = S / Math.max(MW, MH) * z, vw = S / sc, vh = S / sc;
  const ptx = p.x / TILE, pty = p.y / TILE;
  const ox = vw >= MW ? -(vw - MW) / 2 : clamp(ptx - vw / 2, 0, MW - vw);
  const oy = vh >= MH ? -(vh - MH) / 2 : clamp(pty - vh / 2, 0, MH - vh);
  const P2 = (wx, wy) => [Math.round(mx + (wx / TILE - ox) * sc), Math.round(my + (wy / TILE - oy) * sc)];
  ctx.save(); ctx.beginPath(); ctx.rect(mx, my, S, S); ctx.clip(); ctx.fillStyle = '#07060d'; ctx.fillRect(mx, my, S, S);
  // วาดแผนที่พิกเซลโลคอลแบบคมชัด (ไม่ใช้ world_map.jpg เบลอ)
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(base, Math.round(mx - ox * sc), Math.round(my - oy * sc), Math.round(MW * sc), Math.round(MH * sc));
  // ตารางเรดาร์พิกเซลจางๆ
  ctx.strokeStyle = 'rgba(255,230,170,0.06)'; ctx.lineWidth = 1;
  const step = Math.max(18, Math.round(16 * sc));
  for (let gx = mx + (step - (Math.round(ox * sc) % step + step) % step); gx < mx + S; gx += step) { ctx.beginPath(); ctx.moveTo(gx + .5, my); ctx.lineTo(gx + .5, my + S); ctx.stroke(); }
  for (let gy = my + (step - (Math.round(oy * sc) % step + step) % step); gy < my + S; gy += step) { ctx.beginPath(); ctx.moveTo(mx, gy + .5); ctx.lineTo(mx + S, gy + .5); ctx.stroke(); }
  // กรอบเควสต์ปัจจุบัน
  const q = curQuest(); if (q) { const Z = ZONES[q.zone], [a, b] = P2(Z.x * TILE, Z.y * TILE); ctx.strokeStyle = '#ffd84a'; ctx.setLineDash([3, 3]); ctx.lineWidth = 1.5; ctx.strokeRect(a + .5, b + .5, Math.round(Z.w * sc), Math.round(Z.h * sc)); ctx.setLineDash([]);
    const [qx, qy] = P2((Z.x + Z.w / 2) * TILE, (Z.y + Z.h / 2) * TILE); ctx.fillStyle = '#ffd84a'; ctx.font = 'bold 12px Pridi'; ctx.textAlign = 'center'; ctx.lineWidth = 3; ctx.strokeStyle = '#000'; ctx.strokeText('!', qx, qy + 4); ctx.fillText('!', qx, qy + 4); }
  // ประตูมิติ (พิกเซลข้าวหลามตัด)
  for (const pt of PORTALS) { const [a, b] = P2(pt.x * TILE, pt.y * TILE); ctx.fillStyle = '#000'; ctx.fillRect(a - 3, b - 3, 6, 6); ctx.fillStyle = pt.color || '#9a5cff'; ctx.fillRect(a - 2, b - 2, 4, 4); ctx.fillStyle = '#fff'; ctx.fillRect(a - 1, b - 1, 2, 2); }
  // NPC (จุดทองพิกเซล)
  for (const n of NPCS) { const [a, b] = P2(n.tx * TILE, n.ty * TILE); ctx.fillStyle = '#000'; ctx.fillRect(a - 3, b - 3, 6, 6); ctx.fillStyle = '#ffe06a'; ctx.fillRect(a - 2, b - 2, 4, 4); }
  // จุดหมายที่กำลังเดินไป
  if (G.moveTo) { const [tx2, ty2] = P2(G.moveTo.x, G.moveTo.y); ctx.fillStyle = 'rgba(255,220,100,0.85)'; ctx.fillRect(tx2 - 3, ty2, 7, 1); ctx.fillRect(tx2, ty2 - 3, 1, 7); }
  // มอนสเตอร์ (จุดพิกเซลแดง / อีลีทฟ้า)
  if (z > 1.1) for (const m of G.mons) if (m.alive && !m.boss) { const [a, b] = P2(m.x, m.y); ctx.fillStyle = m.elite ? '#72b0ff' : '#e03e2d'; ctx.fillRect(a - 1, b - 1, 3, 3); }
  // บอส (หัวกะโหลก + วงกระพริบแดง)
  for (const m of G.mons) if (m.alive && m.boss) { const [a, b] = P2(m.x, m.y); ctx.strokeStyle = `rgba(255,70,50,${0.4 + Math.sin(G.t * 5) * 0.35})`; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.arc(a, b, 6 + Math.sin(G.t * 4) * 1.5, 0, 7); ctx.stroke(); drawSkull(a, b, 7, '#ff5a4a'); }
  // ผู้เล่นคนอื่น
  for (const [, o] of G.others) { if (o.vanish && !isGMLocal()) continue; const [a, b] = P2(o.x, o.y); ctx.fillStyle = '#000'; ctx.fillRect(a - 2, b - 2, 5, 5); ctx.fillStyle = o.gm ? '#ffd84a' : o.party ? '#5aff8a' : '#5ab8ff'; ctx.fillRect(a - 1, b - 1, 3, 3); }
  // ตำแหน่งผู้เล่นปัจจุบัน (วงเรดาร์กระพริบ + ลูกศรพิกเซลคมชัด)
  const [pa, pb] = P2(p.x, p.y);
  const pulse = (G.t * 1.8) % 1;
  ctx.strokeStyle = `rgba(120,235,255,${(1 - pulse) * 0.85})`; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.arc(pa, pb, 5 + pulse * 10, 0, 7); ctx.stroke();
  ctx.save(); ctx.translate(pa, pb); ctx.rotate(HUD.dirA + Math.PI / 2);
  ctx.fillStyle = '#7afff4'; ctx.strokeStyle = '#05040a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(0, -7); ctx.lineTo(5, 5); ctx.lineTo(0, 2); ctx.lineTo(-5, 5); ctx.closePath(); ctx.stroke(); ctx.fill();
  ctx.fillStyle = '#ffffff'; ctx.fillRect(-1, -2, 2, 3);
  ctx.restore();
  // ป้ายพิกัดมุมซ้ายบนในมินิแมพ
  ctx.fillStyle = 'rgba(6,5,10,0.78)'; ctx.fillRect(mx + 4, my + 4, 88, 15);
  ctx.strokeStyle = 'rgba(184,134,42,0.5)'; ctx.lineWidth = 1; ctx.strokeRect(mx + 4.5, my + 4.5, 87, 14);
  ctx.font = 'bold 10px monospace'; ctx.textAlign = 'left'; ctx.fillStyle = '#9ef6ff';
  ctx.fillText('X:' + String(ptx | 0).padStart(3, '0') + ' Y:' + String(pty | 0).padStart(3, '0'), mx + 8, my + 15);
  ctx.fillStyle = 'rgba(6,5,10,0.78)'; ctx.fillRect(mx + S - 36, my + 4, 32, 15);
  ctx.textAlign = 'center'; ctx.fillStyle = '#f2d24b'; ctx.fillText('×' + z.toFixed(1), mx + S - 20, my + 15);
  ctx.restore();
  ctx.drawImage(mmFrame(S), fx, fy);
  // ปุ่มซูม
  for (const [k, yy, t] of [['mm+', my + S - 50, '+'], ['mm-', my + S - 24, '−']]) { const bx = mx + S - 24; ctx.fillStyle = 'rgba(8,6,4,.85)'; ctx.fillRect(bx, yy, 20, 20); ctx.strokeStyle = GOLD[2]; ctx.lineWidth = 1; ctx.strokeRect(bx + .5, yy + .5, 19, 19); label(t, bx + 10, yy + 15, GOLD[0], 'bold 15px Pridi'); HUD_R.push({ x: bx, y: yy, w: 20, h: 20, k }); }
  // ชื่อโซน
  if (G.zone) { const t = G.zone.name + (G.zone.safe ? '' : ' · Lv ' + G.zone.lv[0] + '–' + G.zone.lv[1]); ctx.font = '12px "Cinzel", Pridi, serif'; const w = Math.min(S + 24, ctx.measureText(t).width + 24);
    ctx.drawImage(panelFrame(Math.ceil(w), 22, { a: .88 }), fx + (S + 28 - w) / 2, my + S + 8); label(t, fx + (S + 28) / 2, my + S + 24, '#e8d4a0', '12px "Cinzel", Pridi, serif'); }
}
function drawQuestTracker() {
  const q = curQuest(); if (!q) return; const w = 222, x = W - w - 14, y = 248, pr = G.p.quest, done = questDone();
  ctx.drawImage(panelFrame(w, 70, { a: .85 }), x, y);
  // ไอคอน ! สีทอง
  ctx.fillStyle = '#e8b020'; ctx.beginPath(); ctx.moveTo(x + 20, y + 10); ctx.lineTo(x + 31, y + 30); ctx.lineTo(x + 9, y + 30); ctx.closePath(); ctx.fill(); ctx.strokeStyle = '#3a2408'; ctx.lineWidth = 1.5; ctx.stroke(); ctx.fillStyle = '#2a1a04'; ctx.fillRect(x + 19, y + 16, 2, 8); ctx.fillRect(x + 19, y + 26, 2, 2);
  ctx.textAlign = 'left'; ctx.font = '13px Pridi'; ctx.fillStyle = '#ffd84a'; ctx.fillText(q.name.slice(0, 22), x + 38, y + 24);
  let cur = 0, need = 1, txt = '';
  if (q.type === 'kill' || q.type === 'herb') { cur = pr.prog; need = q.n; txt = (q.type === 'kill' ? MON[q.mob].name + ' ' : 'สมุนไพร ') + cur + ' / ' + need; }
  else if (q.type === 'collect') { cur = Math.min(q.n, countItem(G.p, 'mat', q.item)); need = q.n; txt = MATS[q.item].name + ' ' + cur + ' / ' + need; }
  else if (q.type === 'level') { cur = G.p.lv; need = q.n; txt = 'Lv ' + cur + ' / ' + need; } else { cur = done ? 1 : 0; txt = done ? 'สำเร็จ' : 'ยังไม่สำเร็จ'; }
  glossBar(x + 38, y + 33, w - 52, 6, clamp(cur / need, 0, 1), VIS.PAL.xp); ctx.strokeStyle = GOLD[3]; ctx.lineWidth = 1; ctx.strokeRect(x + 37.5, y + 32.5, w - 51, 7);
  ctx.font = '12px Pridi'; ctx.fillStyle = '#d8ccb0'; ctx.fillText(txt, x + 38, y + 53); ctx.fillStyle = done ? '#7aff7a' : '#8a7a5a'; ctx.textAlign = 'right'; ctx.fillText(done ? 'กลับไปส่งภารกิจ' : ZONES[q.zone].name.slice(0, 12), x + w - 12, y + 53);
}
// ---------- แถบเป้าหมาย/บอสด้านบน ----------
function drawBossBar(m) {
  const w = 380, x = W / 2 - w / 2 + 20, y = 18, k = clamp(Math.max(0, m.hp) / m.maxHp, 0, 1);
  if (HUD.tgt !== m) { HUD.tgt = m; HUD.tgtLag = k; } HUD.tgtLag = Math.max(k, HUD.tgtLag - .4 / 60);
  ctx.drawImage(panelFrame(w + 20, 34, { a: .9 }), x - 10, y - 8); glossBar(x, y, w, 18, k, ['#3a0306', m.boss ? '#b01018' : '#8a1414', m.boss ? '#ff4a3a' : '#e04a40'], HUD.tgtLag);
  // ตราหัวกะโหลก + เลเวล
  const ex = x - 34, ey = y + 9; ctx.fillStyle = '#0a0604'; ctx.beginPath(); ctx.arc(ex, ey, 22, 0, 7); ctx.fill(); ctx.strokeStyle = m.boss ? GOLD[1] : m.elite ? '#6a9aff' : GOLD[2]; ctx.lineWidth = 3; ctx.stroke();
  drawSkull(ex, ey - 2, 16, m.boss ? '#ffcf8a' : '#d8d0c0'); label('Lv' + m.lv, ex, ey + 18, '#ffe9a0', 'bold 10px Pridi');
  const monEl = m.el || (MON[m.type] && MON[m.type].el) || 'normal';
  const ei = typeof elemInfo === 'function' ? elemInfo(monEl) : null;
  label((ei && ei.id !== 'normal' ? ei.ic + ' ' : '') + m.name + (m.boss ? '  ·  บอส' : m.elite ? '  ·  อีลีท' : ''), x + w / 2, y + 14, m.boss ? '#ffd08a' : m.elite ? '#a8c8ff' : '#f0e4c8', '14px "Cinzel", Pridi, serif');
  // ป้ายธาตุและจุดอ่อนด้านล่างแถบเลือดมอนสเตอร์
  if (ei && ei.id !== 'normal') {
    const wks = typeof elemWeakAgainst === 'function' ? elemWeakAgainst(ei.id) : [];
    const wkTxt = wks.length ? '  ·  แพ้: ' + wks.map(q => elemInfo(q).ic + elemInfo(q).en).join(' ') + ' (150%)' : '';
    const txt = 'ธาตุ ' + ei.ic + ' ' + ei.en + ' (' + ei.th + ')' + wkTxt;
    ctx.font = '11px Pridi, serif';
    const tw = Math.max(150, ctx.measureText(txt).width + 20);
    ctx.fillStyle = 'rgba(10,7,8,.82)'; ctx.fillRect(x + w / 2 - tw / 2, y + 27, tw, 17);
    ctx.strokeStyle = rgba(ei.color, .65); ctx.lineWidth = 1; ctx.strokeRect(x + w / 2 - tw / 2 + .5, y + 27.5, tw - 1, 16);
    label(txt, x + w / 2, y + 39, ei.color, '11px Pridi, serif');
  }
}
