// ===== ระบบตัวละคร Game Master: [GM] Entity of Code / Administrator (Lv. 999) =====
// ผสมผสานความขลังแบบเทพผู้สังเกตการณ์ในโลกแฟนตาซี กับกลิ่นอายระบบดิจิทัลยุคใหม่
const GM_CFG = {
  loginId: 'admin',
  loginPass: '054544982',
  ign: '[GM]',
  raceClass: 'Entity of Code / Administrator',
  lv: 999,
  jailPos: { x: 18 * 32, y: 36.5 * 32 },
  jailBounds: { x0: 13 * 32, y0: 35 * 32, x1: 23 * 32, y1: 38.5 * 32 },
  quotes: [
    'ระบบกำลังจับตาดูคุณอยู่... แต่ไม่ต้องเกร็ง วันนี้ผมแค่แวะมาแจกบัฟ',
    'บั๊กของเกมยังพอซ่อมได้ แต่เจตนาโกงซ่อมไม่ได้นะครับ เชิญพักผ่อนในห้องขังได้เลย',
  ],
};

const GM = {
  skyT: 0,
  skyMax: 8,
  bannerText: '',
  bannerSub: '',
  bannerT: 0,
  grimoireT: 0,
  particles: [],
  miniBosses: [],
  eventNpcs: [],
  pingMs: 12,
  lastPingSent: 0,
  pingTimer: 0,
  consoleTab: 'mod',
};

function isGMPlayer(p) { return !!(p && (p.gm || p.cls === 'gm' || p.look === 'gm')); }
function isGMLocal() { return !!(typeof G !== 'undefined' && G && G.p && isGMPlayer(G.p)); }

// ตั้งค่าตัวละครเมื่อเข้าสู่ระบบเป็น Game Master
function applyGMProfile(p) {
  if (!p) return;
  p.gm = true;
  p.name = GM_CFG.ign;
  p.cls = 'gm';
  p.look = 'gm';
  p.sub = null;
  p.lv = 999;
  p.jlv = 999;
  p.xp = 0;
  p.jxp = 0;
  p.str = 999; p.dex = 999; p.agi = 999; p.int = 999; p.vit = 999;
  p.gold = Math.max(p.gold || 0, 99999999);
  p.shards = Math.max(p.shards || 0, 9999);
  p.diamond = Math.max(p.diamond || 0, 9999);
  p.vanish = !!p.vanish;
  p.jailed = false;
  p.mutedUntil = 0;
  p.skills = {
    ...(p.skills || {}),
    gm_vanish: 1, gm_warp: 1, gm_summon: 1, gm_mute: 1, gm_jail: 1, gm_ban: 1, gm_buff: 1,
  };
  p.hotbar = ['gm_vanish', 'gm_warp', 'gm_summon', 'gm_mute', 'gm_jail', 'gm_ban', 'gm_buff', null, null, null, null, null];
  if (typeof stats === 'function') { ST = stats(p); p.hp = ST.maxHp; p.mp = ST.maxMp; }
  const btn = document.getElementById('gmConsoleBtn');
  if (btn) btn.hidden = false;
}

// ประกาศท้องฟ้าสีทอง + ตัวหนังสือสีแดง (สัญญาณการปรากฏตัวของ [GM])
function triggerGMAnnounce(text, sub, dur) {
  GM.skyT = dur || 8.5;
  GM.skyMax = GM.skyT;
  GM.bannerText = text || '';
  GM.bannerSub = sub || '';
  GM.bannerT = dur || 8.5;
  if (typeof chatLine === 'function' && text) {
    chatLine(null, text, '#ff4242');
    if (sub) chatLine('[GM]', sub, '#ffd84a');
  }
}

// เอฟเฟกต์เปิด Grimoire ชั่วคราวเมื่อใช้คำสั่ง
function pulseGrimoire(sec) { GM.grimoireT = Math.max(GM.grimoireT, sec || 3.5); }

// อัปเดตลูปเอฟเฟกต์ GM (ละอองพิกเซล, มอนจิ๋วในเมือง, ท้องฟ้าสีทอง, วัด Ping)
function tickGM(dt) {
  if (GM.skyT > 0) GM.skyT = Math.max(0, GM.skyT - dt);
  if (GM.bannerT > 0) GM.bannerT = Math.max(0, GM.bannerT - dt);
  if (GM.grimoireT > 0) GM.grimoireT = Math.max(0, GM.grimoireT - dt);

  // อัปเดตละอองพิกเซลฟ้าครามจากชายเสื้อโค้ต
  for (let i = GM.particles.length - 1; i >= 0; i--) {
    const pt = GM.particles[i];
    pt.t += dt;
    pt.x += pt.vx * dt;
    pt.y += pt.vy * dt;
    pt.vy -= 8 * dt;
    if (pt.t >= pt.life) GM.particles.splice(i, 1);
  }

  // อัปเดตบอสขนาดจิ๋วที่เสกมาวิ่งเล่นกลางเมืองหลัก
  for (let i = GM.miniBosses.length - 1; i >= 0; i--) {
    const mb = GM.miniBosses[i];
    mb.life -= dt;
    if (mb.life <= 0) { GM.miniBosses.splice(i, 1); continue; }
    mb.wt -= dt;
    if (mb.wt <= 0) {
      mb.wt = 1.6 + Math.random() * 2.4;
      const ang = Math.random() * Math.PI * 2, rad = 40 + Math.random() * 140;
      mb.tx = mb.homeX + Math.cos(ang) * rad;
      mb.ty = mb.homeY + Math.sin(ang) * rad;
    }
    const dx = mb.tx - mb.x, dy = mb.ty - mb.y, d = Math.hypot(dx, dy);
    if (d > 4) {
      const sp = 92 * dt;
      const nx = mb.x + dx / d * Math.min(d, sp), ny = mb.y + dy / d * Math.min(d, sp);
      if (typeof blocked !== 'function' || !blocked(nx, ny)) { mb.x = nx; mb.y = ny; }
      mb.dir = dx < 0 ? -1 : 1;
      mb.moving = true;
    } else mb.moving = false;
    mb.hop = (mb.hop || 0) + dt * (mb.moving ? 10 : 4);
  }

  // อัปเดต NPC กิจกรรมที่เสกขึ้น
  for (let i = GM.eventNpcs.length - 1; i >= 0; i--) {
    GM.eventNpcs[i].life -= dt;
    if (GM.eventNpcs[i].life <= 0) GM.eventNpcs.splice(i, 1);
  }

  // ส่ง ping วัดค่า latency เป็นระยะ (เพื่อแสดงบน Holographic Monocle)
  if (typeof NET !== 'undefined' && NET.logged && NET.online) {
    GM.pingTimer -= dt;
    if (GM.pingTimer <= 0) {
      GM.pingTimer = 3.0;
      GM.lastPingSent = performance.now();
      nsend({ t: 'ping', ts: GM.lastPingSent });
    }
  }
}

// ---------- วาดไอคอนมงกุฎโฮโลแกรมหน้าชื่อ [GM] ----------
function drawHologramCrown(c, x, y, s) {
  c.save();
  c.translate(x, y);
  const pulse = 0.8 + Math.sin((typeof G !== 'undefined' && G ? G.t : 0) * 5) * 0.2;
  c.shadowColor = '#3ef0ff';
  c.shadowBlur = 8 * pulse;
  c.fillStyle = '#3ef0ff';
  c.strokeStyle = '#ffd84a';
  c.lineWidth = 1.2;
  c.beginPath();
  c.moveTo(-s, s * 0.45);
  c.lineTo(-s * 1.05, -s * 0.45);
  c.lineTo(-s * 0.42, 0);
  c.lineTo(0, -s * 0.72);
  c.lineTo(s * 0.42, 0);
  c.lineTo(s * 1.05, -s * 0.45);
  c.lineTo(s, s * 0.45);
  c.closePath();
  c.fill();
  c.stroke();
  c.fillStyle = '#ffffff';
  c.fillRect(-1.2, -s * 0.55, 2.4, 2.4);
  c.restore();
}

// วาดป้ายชื่อ [GM] สีทองเรืองแสง + มงกุฎโฮโลแกรม
function drawGMNameplate(x, topY, opts) {
  const t = (typeof G !== 'undefined' && G ? G.t : 0);
  const glowA = 0.75 + Math.sin(t * 4) * 0.25;
  ctx.save();
  ctx.font = 'bold 14px "Cinzel", Pridi, serif';
  const name = GM_CFG.ign;
  const tw = ctx.measureText(name).width;
  const crownX = x - tw / 2 - 11;
  drawHologramCrown(ctx, crownX, topY - 8, 6.5);
  ctx.textAlign = 'center';
  ctx.lineJoin = 'round';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(20, 10, 0, 0.95)';
  ctx.strokeText(name, x + 5, topY - 4);
  ctx.shadowColor = `rgba(255, 214, 74, ${glowA})`;
  ctx.shadowBlur = 12;
  const gr = ctx.createLinearGradient(0, topY - 17, 0, topY - 2);
  gr.addColorStop(0, '#fff9c4');
  gr.addColorStop(0.5, '#ffd84a');
  gr.addColorStop(1, '#e89d1c');
  ctx.fillStyle = gr;
  ctx.fillText(name, x + 5, topY - 4);
  ctx.shadowBlur = 0;

  // ซับไทเทิลเผ่าพันธุ์/คลาส + สถานะ Vanish (เห็นเฉพาะ GM)
  const sub = opts && opts.vanish ? '〈ม่านแห่งระบบ · VANISHED〉' : 'Entity of Code · Lv.999';
  ctx.font = '10.5px monospace';
  ctx.lineWidth = 2.6;
  ctx.strokeStyle = 'rgba(4, 10, 20, 0.92)';
  ctx.strokeText(sub, x, topY - 20);
  ctx.fillStyle = opts && opts.vanish ? '#7cf8ff' : '#9be8ff';
  ctx.fillText(sub, x, topY - 20);
  ctx.restore();
}

// ---------- วาดตัวละคร Game Master บน Canvas ----------
function drawGMCharacter(wx, wy, st, flip, alpha, opts) {
  const x = Math.round(wx - cam.x);
  const y = Math.round(wy - cam.y);
  const t = (typeof G !== 'undefined' && G ? G.t : 0);
  const moving = st && (st.a === 'walk' || st.a === 'run');
  const casting = (st && (st.a === 'skill' || st.a === 'attack')) || GM.grimoireT > 0 || (typeof UI !== 'undefined' && UI.open === 'gm');
  const bob = Math.sin(t * (moving ? 9 : 3.2)) * (moving ? 2.6 : 1.8);
  const vanishAlpha = (opts && opts.vanish) ? 0.42 : 1;
  const effA = (alpha == null ? 1 : alpha) * vanishAlpha;
  const dir = flip ? -1 : 1;

  // สร้างอนุภาคพิกเซลฟ้าครามจากชายเสื้อโค้ตตามแรงลม
  if (Math.random() < (moving ? 0.65 : 0.35) && GM.particles.length < 90) {
    GM.particles.push({
      x: wx + (Math.random() - 0.5) * 26,
      y: wy - 4 - Math.random() * 14,
      vx: -dir * (18 + Math.random() * 28) + Math.sin(t * 2) * 10,
      vy: -6 - Math.random() * 14,
      s: Math.random() < 0.55 ? 2 : 3.5,
      col: Math.random() < 0.6 ? '#3ef0ff' : (Math.random() < 0.7 ? '#9efaff' : '#ffd84a'),
      t: 0,
      life: 0.55 + Math.random() * 0.55,
    });
  }

  ctx.save();
  ctx.globalAlpha = effA;

  // เงาใต้เท้า + วงแหวนดิจิทัลจางๆ ใต้เท้า
  if (typeof softShadow === 'function') softShadow(ctx, x, y + 2, 24, 7, 0.7 * effA);
  ctx.save();
  ctx.translate(x, y + 2);
  ctx.strokeStyle = 'rgba(62, 240, 255, 0.38)';
  ctx.lineWidth = 1.4;
  ctx.setLineDash([6, 4]);
  ctx.lineDashOffset = -t * 24;
  ctx.beginPath();
  ctx.ellipse(0, 0, 22, 8, 0, 0, Math.PI * 2);
  ctx.stroke();
  ctx.restore();

  // ออร่าเทพผู้สังเกตการณ์
  if (typeof glow === 'function') {
    ctx.globalCompositeOperation = 'lighter';
    glow(ctx, '#38d8ff', x, y - 34, 48, 0.24 * effA);
    glow(ctx, '#ffd84a', x, y - 56, 36, 0.16 * effA);
    ctx.globalCompositeOperation = 'source-over';
  }

  const headY = y - 62 + bob;

  // 1) วงแหวนคำว่า <SYSTEM> หมุนช้าๆ อยู่ด้านหลังศีรษะ
  ctx.save();
  ctx.translate(x, headY - 2);
  const haloR = 23;
  ctx.strokeStyle = 'rgba(62, 240, 255, 0.72)';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(0, 0, haloR, 0, Math.PI * 2);
  ctx.stroke();

  ctx.strokeStyle = 'rgba(255, 216, 74, 0.85)';
  ctx.lineWidth = 1.2;
  ctx.setLineDash([5, 5]);
  ctx.save();
  ctx.rotate(t * 0.55);
  ctx.beginPath();
  ctx.arc(0, 0, haloR + 4, 0, Math.PI * 2);
  ctx.stroke();
  // ขีดเรดาร์ 4 ทิศบนวงแหวน
  for (let i = 0; i < 4; i++) {
    const a = i * Math.PI / 2;
    ctx.fillStyle = '#ffd84a';
    ctx.fillRect(Math.cos(a) * (haloR + 3) - 1.5, Math.sin(a) * (haloR + 3) - 1.5, 3, 3);
  }
  ctx.restore();

  // ตัวอักษร <SYSTEM> หมุนโคจรรอบวงแหวน
  ctx.save();
  const chars = '<SYSTEM>';
  ctx.font = 'bold 8px monospace';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  for (let i = 0; i < chars.length; i++) {
    const ang = t * 0.6 + (i / chars.length) * Math.PI * 2;
    const cx = Math.cos(ang) * (haloR + 1);
    const cy = Math.sin(ang) * (haloR * 0.55) - 6;
    ctx.fillStyle = (i === 0 || i === chars.length - 1) ? '#ffd84a' : '#7cf8ff';
    ctx.fillText(chars[i], cx, cy);
  }
  ctx.restore();
  ctx.restore();

  // 2) ลำตัวและเครื่องแต่งกาย: เสื้อโค้ตคลุมยาวสีขาว-กรมท่า ขลิบทอง
  ctx.save();
  ctx.translate(x, y + bob);
  if (flip) ctx.scale(-1, 1);

  const stride = moving ? Math.sin(t * 14) * 5 : 0;

  // รองเท้าบูทกรมท่า-ทอง
  ctx.fillStyle = '#0d1428';
  ctx.fillRect(-9 + stride * 0.5, -12, 6, 12);
  ctx.fillRect(3 - stride * 0.5, -12, 6, 12);
  ctx.fillStyle = '#e8c25a';
  ctx.fillRect(-9 + stride * 0.5, -4, 6, 2);
  ctx.fillRect(3 - stride * 0.5, -4, 6, 2);

  // ซับในเสื้อคลุมสีกรมท่าเข้ม
  ctx.fillStyle = '#132044';
  ctx.beginPath();
  ctx.moveTo(-11, -50);
  ctx.lineTo(11, -50);
  ctx.lineTo(14, -10);
  ctx.lineTo(-14, -10);
  ctx.closePath();
  ctx.fill();

  // เสื้อโค้ตคลุมยาวสีขาว (ซ้าย-ขวาเปิดกลางเห็นเสื้อกรมท่าด้านใน)
  const wind = Math.sin(t * 4.5) * 2.5 + (moving ? -4 : 0);
  ctx.fillStyle = '#f2f6ff';
  ctx.beginPath();
  ctx.moveTo(-14, -52);
  ctx.lineTo(-4, -50);
  ctx.lineTo(-5, -14);
  ctx.lineTo(-19 + wind, -8);
  ctx.lineTo(-16, -34);
  ctx.closePath();
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(4, -50);
  ctx.lineTo(14, -52);
  ctx.lineTo(17, -34);
  ctx.lineTo(19 + wind * 0.6, -8);
  ctx.lineTo(5, -14);
  ctx.closePath();
  ctx.fill();

  // ขลิบทองรอบปกเสื้อ, ไหล่ และชายเสื้อโค้ต
  ctx.strokeStyle = '#ffd84a';
  ctx.lineWidth = 1.8;
  ctx.beginPath();
  ctx.moveTo(-14, -52); ctx.lineTo(-4, -50); ctx.lineTo(-5, -14);
  ctx.moveTo(14, -52); ctx.lineTo(4, -50); ctx.lineTo(5, -14);
  ctx.stroke();

  // อินทรธนูสีทองบนไหล่ทั้งสองข้าง
  ctx.fillStyle = '#e8b938';
  ctx.fillRect(-16, -54, 7, 4);
  ctx.fillRect(9, -54, 7, 4);
  ctx.fillStyle = '#fff5b8';
  ctx.fillRect(-15, -53, 5, 1.5);
  ctx.fillRect(10, -53, 5, 1.5);

  // ปกคอตั้งสีกรมท่าขลิบทอง + เนกไท/ตราระบบสีฟ้าครามกลางอก
  ctx.fillStyle = '#182b5c';
  ctx.fillRect(-6, -55, 12, 6);
  ctx.fillStyle = '#3ef0ff';
  ctx.fillRect(-1.5, -49, 3, 13);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-3, -49, 6, 3);

  // ชายเสื้อแตกตัวเป็นพิกเซลและเส้นแสงสีฟ้าคราม
  for (let i = 0; i < 9; i++) {
    const px = -18 + i * 4.5 + wind * 0.5;
    const py = -10 + ((i * 7 + Math.floor(t * 8)) % 6);
    ctx.fillStyle = i % 2 === 0 ? '#3ef0ff' : '#8ef8ff';
    ctx.fillRect(px, py, 2.5, 2.5);
  }
  ctx.strokeStyle = 'rgba(62, 240, 255, 0.7)';
  ctx.lineWidth = 1.2;
  ctx.beginPath();
  ctx.moveTo(-17 + wind, -9); ctx.lineTo(-24 + wind * 1.4, -6);
  ctx.moveTo(17 + wind * 0.6, -9); ctx.lineTo(24 + wind, -7);
  ctx.stroke();

  // แขนเสื้อสีขาว-กรมท่า + ถุงมือสีดำสนิทสำหรับพิมพ์คำสั่งกลางอากาศ
  const armRaise = casting ? -9 : Math.sin(t * 3) * 1.5;
  ctx.fillStyle = '#f2f6ff';
  ctx.fillRect(-17, -49, 5, 17);
  ctx.fillRect(12, -49 + armRaise * 0.4, 5, 16);
  // ขลิบทองข้อมือ
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(-17, -33, 5, 2);
  ctx.fillRect(12, -34 + armRaise * 0.4, 5, 2);
  // ถุงมือสีดำสนิท
  ctx.fillStyle = '#090a0f';
  ctx.fillRect(-17, -31, 5, 6);
  ctx.fillRect(12, -32 + armRaise * 0.4, 6, 6);
  // เอฟเฟกต์คีย์บอร์ดโฮโลแกรมกลางอากาศตรงปลายถุงมือตอนพิมพ์คำสั่ง
  if (casting) {
    ctx.save();
    ctx.strokeStyle = '#3ef0ff';
    ctx.fillStyle = 'rgba(62, 240, 255, 0.25)';
    ctx.lineWidth = 1;
    ctx.fillRect(14, -40, 18, 8);
    ctx.strokeRect(14, -40, 18, 8);
    for (let k = 0; k < 4; k++) {
      ctx.fillStyle = (Math.floor(t * 14) + k) % 3 === 0 ? '#ffd84a' : '#9efaff';
      ctx.fillRect(16 + k * 4, -38, 2.5, 2);
      ctx.fillRect(16 + k * 4, -35, 2.5, 2);
    }
    ctx.restore();
  }

  // ศีรษะและเส้นผมสีเงินขาว-กรมท่า (ความขลังเทพผู้สังเกตการณ์)
  ctx.fillStyle = '#f6e7dc';
  ctx.fillRect(-7, -69, 14, 14);
  // ผม
  ctx.fillStyle = '#dce6ff';
  ctx.beginPath();
  ctx.moveTo(-9, -66);
  ctx.lineTo(-8, -74);
  ctx.lineTo(0, -76);
  ctx.lineTo(8, -74);
  ctx.lineTo(9, -65);
  ctx.lineTo(6, -68);
  ctx.lineTo(2, -66);
  ctx.lineTo(-3, -68);
  ctx.lineTo(-7, -64);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#1d3268';
  ctx.fillRect(-8, -66, 2, 7);
  ctx.fillRect(6, -66, 2, 5);

  // ดวงตาคมสุขุม
  ctx.fillStyle = '#182442';
  ctx.fillRect(-4, -63, 2.5, 2.5);
  ctx.fillRect(2, -63, 2.5, 2.5);

  // 3) แว่นตาข้างเดียวแบบโปร่งแสง (Holographic Monocle) ที่ตาขวา
  ctx.save();
  ctx.fillStyle = 'rgba(62, 240, 255, 0.35)';
  ctx.strokeStyle = '#6cf7ff';
  ctx.lineWidth = 1.3;
  ctx.beginPath();
  ctx.arc(3.5, -62, 4.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  // แสงฉายหน้าต่าง Log จิ๋วจากแว่นตา
  ctx.strokeStyle = 'rgba(62, 240, 255, 0.55)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(7.5, -62);
  ctx.lineTo(15, -65);
  ctx.stroke();
  ctx.fillStyle = 'rgba(6, 22, 38, 0.72)';
  ctx.fillRect(15, -71, 16, 11);
  ctx.strokeRect(15, -71, 16, 11);
  ctx.fillStyle = '#3ef0ff';
  ctx.fillRect(17, -69, 10, 1.5);
  ctx.fillStyle = '#ffd84a';
  ctx.fillRect(17, -66, 7, 1.5);
  ctx.fillStyle = '#7aff9a';
  ctx.fillRect(17, -63, 12, 1.5);
  ctx.restore();

  // 4) อาวุธประจำตัว: The Admin Grimoire ลอยตามไหล่ขวา
  const gx = -23;
  const gy = -52 + Math.sin(t * 3.8 + 1.1) * 3.5;
  ctx.save();
  ctx.translate(gx, gy);
  if (casting) {
    // เมื่อเปิดออก: กางแผงคอนโซลคำสั่งกลางอากาศแทนหน้ากระดาษ
    ctx.fillStyle = '#c89424';
    ctx.fillRect(-10, -5, 20, 12);
    ctx.strokeStyle = '#fff0a0';
    ctx.lineWidth = 1.2;
    ctx.strokeRect(-10, -5, 20, 12);
    // แผงโฮโลแกรมลอยขึ้นจากหนังสือ
    ctx.fillStyle = 'rgba(10, 28, 52, 0.84)';
    ctx.strokeStyle = '#3ef0ff';
    ctx.lineWidth = 1.4;
    ctx.fillRect(-16, -32, 32, 23);
    ctx.strokeRect(-16, -32, 32, 23);
    // เส้นโค้ดวิ่งในแผงคอนโซล
    for (let r = 0; r < 4; r++) {
      const w2 = 8 + ((Math.floor(t * 10 + r * 5) * 7) % 18);
      ctx.fillStyle = r === 0 ? '#ffd84a' : '#4cf4ff';
      ctx.fillRect(-13, -29 + r * 5, w2, 2);
    }
    // ลำแสงเชื่อมหนังสือกับแผงคอนโซล
    ctx.fillStyle = 'rgba(62, 240, 255, 0.25)';
    ctx.beginPath();
    ctx.moveTo(-8, -5); ctx.lineTo(-16, -9); ctx.lineTo(16, -9); ctx.lineTo(8, -5);
    ctx.closePath();
    ctx.fill();
  } else {
    // หนังสือปกเหล็กสีทองลอยอยู่ข้างไหล่ขวา
    ctx.rotate(Math.sin(t * 2.4) * 0.08);
    ctx.fillStyle = '#3c4558'; // ปกเหล็ก
    ctx.fillRect(-7, -9, 14, 18);
    ctx.strokeStyle = '#ffd84a'; // ขอบเหล็กทอง
    ctx.lineWidth = 2;
    ctx.strokeRect(-7, -9, 14, 18);
    ctx.fillStyle = '#ffd84a'; // ตราสัญลักษณ์กลางปก
    ctx.beginPath();
    ctx.moveTo(0, -5); ctx.lineTo(4, 0); ctx.lineTo(0, 5); ctx.lineTo(-4, 0);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#3ef0ff';
    ctx.fillRect(-1.5, -1.5, 3, 3);
  }
  ctx.restore();

  ctx.restore(); // end flip/body transform

  // วาดละอองพิกเซลชายเสื้อในโลก
  for (const pt of GM.particles) {
    const px = pt.x - cam.x, py = pt.y - cam.y;
    const a = (1 - pt.t / pt.life) * 0.85 * effA;
    ctx.fillStyle = pt.col;
    ctx.globalAlpha = a;
    ctx.fillRect(px, py, pt.s, pt.s);
  }

  ctx.restore();

  // ป้ายชื่อสีทอง + มงกุฎโฮโลแกรม
  drawGMNameplate(x, y - 82 + bob, opts);
  return y - 82 + bob;
}

// ---------- วาดภาพหน้าโปรไฟล์ GM ในกรอบ HUD / กระเป๋า ----------
function drawGMPortrait(c, w, h) {
  c.save();
  const bg = c.createRadialGradient(w / 2, h * 0.4, 4, w / 2, h / 2, w * 0.7);
  bg.addColorStop(0, '#16345c');
  bg.addColorStop(0.6, '#0b1630');
  bg.addColorStop(1, '#040710');
  c.fillStyle = bg;
  c.fillRect(0, 0, w, h);
  // วงแหวน <SYSTEM> ด้านหลัง
  c.strokeStyle = 'rgba(62,240,255,0.65)';
  c.lineWidth = 2;
  c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.34, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,216,74,0.75)';
  c.setLineDash([4, 4]);
  c.beginPath(); c.arc(w / 2, h * 0.42, w * 0.4, 0, Math.PI * 2); c.stroke();
  c.setLineDash([]);
  // เสื้อโค้ตขาว-กรมท่าขลิบทอง
  c.fillStyle = '#132044';
  c.fillRect(w * 0.28, h * 0.6, w * 0.44, h * 0.42);
  c.fillStyle = '#f2f6ff';
  c.fillRect(w * 0.18, h * 0.58, w * 0.22, h * 0.44);
  c.fillRect(w * 0.6, h * 0.58, w * 0.22, h * 0.44);
  c.fillStyle = '#ffd84a';
  c.fillRect(w * 0.38, h * 0.58, 3, h * 0.44);
  c.fillRect(w * 0.59, h * 0.58, 3, h * 0.44);
  // ใบหน้า + ผมเงิน
  c.fillStyle = '#f6e7dc';
  c.fillRect(w * 0.36, h * 0.28, w * 0.28, h * 0.3);
  c.fillStyle = '#dce6ff';
  c.beginPath();
  c.arc(w / 2, h * 0.32, w * 0.18, Math.PI, 0);
  c.fill();
  c.fillStyle = '#182442';
  c.fillRect(w * 0.42, h * 0.4, 4, 4);
  c.fillRect(w * 0.54, h * 0.4, 4, 4);
  // Holographic Monocle
  c.fillStyle = 'rgba(62,240,255,0.4)';
  c.strokeStyle = '#7cf8ff';
  c.lineWidth = 1.6;
  c.beginPath(); c.arc(w * 0.57, h * 0.42, 7, 0, Math.PI * 2); c.fill(); c.stroke();
  // มงกุฎโฮโลแกรมด้านบน
  drawHologramCrown(c, w / 2, h * 0.15, 8);
  c.restore();
}

// ---------- มุมมองแว่นตา Holographic Monocle (ฉาย Log & Ping ผู้เล่นรอบข้าง) ----------
function drawGMMonocleOverlay() {
  if (!isGMLocal() || !G) return;
  for (const [, o] of G.others) {
    const sx = o.x - cam.x, sy = o.y - cam.y;
    if (sx < -60 || sx > W + 60 || sy < -60 || sy > H + 60) continue;
    const ping = o.ping != null ? o.ping : 18;
    const pingCol = ping < 80 ? '#7aff9a' : ping < 180 ? '#ffd84a' : '#ff5a5a';
    const boxX = sx + 26, boxY = sy - 74;
    ctx.save();
    // เส้นเชื่อมสแกน
    ctx.strokeStyle = 'rgba(62, 240, 255, 0.5)';
    ctx.lineWidth = 1;
    ctx.beginPath(); ctx.moveTo(sx + 10, sy - 54); ctx.lineTo(boxX, boxY + 14); ctx.stroke();
    // กล่อง Telemetry โปร่งแสง
    ctx.fillStyle = 'rgba(4, 18, 34, 0.78)';
    ctx.strokeStyle = 'rgba(62, 240, 255, 0.65)';
    ctx.fillRect(boxX, boxY, 118, 42);
    ctx.strokeRect(boxX + 0.5, boxY + 0.5, 117, 41);
    ctx.font = '9.5px monospace';
    ctx.textAlign = 'left';
    ctx.fillStyle = '#7cf8ff';
    ctx.fillText('MONOCLE :: LOG', boxX + 5, boxY + 11);
    ctx.fillStyle = pingCol;
    ctx.fillText('PING: ' + ping + 'ms', boxX + 5, boxY + 23);
    ctx.fillStyle = '#e8f4ff';
    const actTxt = (o.jailed ? 'JAILED' : o.muted ? 'MUTED' : (o.a || 'IDLE').toUpperCase());
    ctx.fillText('ACT:' + actTxt + ' ' + ((o.x / TILE) | 0) + ',' + ((o.y / TILE) | 0), boxX + 5, boxY + 35);
    ctx.restore();
  }
}

// ---------- วาดบอสขนาดจิ๋วกลางเมือง + NPC กิจกรรม ----------
function drawGMSummons(ents, vis) {
  for (const mb of GM.miniBosses) {
    if (!vis(mb.x, mb.y, 80)) continue;
    ents.push({
      y: mb.y,
      f: () => {
        const sx = Math.round(mb.x - cam.x), sy = Math.round(mb.y - cam.y);
        const bounce = Math.abs(Math.sin(mb.hop || 0)) * 5;
        if (typeof softShadow === 'function') softShadow(ctx, sx, sy + 2, 16, 5, 0.7);
        ctx.save();
        ctx.translate(sx, sy - bounce);
        ctx.scale(0.45, 0.45); // ย่อส่วนให้เป็นบอสขนาดจิ๋วสุดน่ารัก
        const raw = SPR.mon['boss_' + mb.type] || SPR.mon['mon_' + mb.type] || SPR.beast[mb.art];
        if (raw && ready(raw)) {
          if (mb.art && BEAST[mb.art]) {
            const B = BEAST[mb.art];
            const col = Math.floor(G.t * 6) % 6;
            if (mb.dir < 0) ctx.scale(-1, 1);
            ctx.drawImage(raw, col * B.fw, (mb.moving ? 1 : 0) * B.fh, B.fw, B.fh, -B.px * B.s, -B.py * B.s, B.fw * B.s, B.fh * B.s);
          } else {
            const fw = raw.naturalWidth / 6, fh = raw.naturalHeight / 5, col = Math.floor(G.t * 8) % 6;
            if (mb.dir > 0) ctx.scale(-1, 1);
            ctx.drawImage(raw, col * fw, (mb.moving ? 1 : 0) * fh, fw, fh, -80, -145, 160, 150);
          }
        } else {
          ctx.fillStyle = '#ff6a4a';
          ctx.beginPath(); ctx.arc(0, -24, 24, 0, Math.PI * 2); ctx.fill();
        }
        ctx.restore();
        label('★ ' + mb.name + ' (จิ๋ว)', sx, sy - 42 - bounce, '#ffd84a', 'bold 11px Pridi, serif');
      },
    });
  }

  for (const en of GM.eventNpcs) {
    if (!vis(en.x, en.y, 80)) continue;
    ents.push({
      y: en.y,
      f: () => {
        const sx = Math.round(en.x - cam.x), sy = Math.round(en.y - cam.y);
        if (typeof drawChar === 'function') {
          drawChar('keeper', en.x, en.y, { a: 'idle' }, false, 1, '✦ ' + en.name, '#7cf8ff', 'NPC กิจกรรม (คลิกรับบัฟ)');
        }
        ctx.save();
        ctx.strokeStyle = 'rgba(255, 216, 74, 0.7)';
        ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.ellipse(sx, sy + 2, 22, 8, 0, 0, Math.PI * 2); ctx.stroke();
        ctx.restore();
      },
    });
  }
}

// ---------- ท้องฟ้าสีทอง + ประกาศตัวหนังสือสีแดงกลางเซิร์ฟเวอร์ ----------
function drawGMSkyAndBanner() {
  if (GM.skyT > 0) {
    const fade = Math.min(1, GM.skyT / 1.5, (GM.skyMax - GM.skyT + 0.01) / 0.8);
    ctx.save();
    // ท้องฟ้าเปลี่ยนเป็นสีทองเรืองแสง
    const gr = ctx.createLinearGradient(0, 0, 0, H * 0.75);
    gr.addColorStop(0, `rgba(255, 206, 64, ${0.34 * fade})`);
    gr.addColorStop(0.5, `rgba(240, 168, 36, ${0.18 * fade})`);
    gr.addColorStop(1, 'rgba(255, 190, 40, 0)');
    ctx.globalCompositeOperation = 'lighter';
    ctx.fillStyle = gr;
    ctx.fillRect(0, 0, W, H);
    // ลำแสงทองเฉียงลงจากฟ้า
    for (let i = 0; i < 5; i++) {
      const rx = ((W * 0.15 + i * W * 0.2 + Math.sin(G.t * 0.4 + i) * 40) % W);
      const rg = ctx.createLinearGradient(rx, 0, rx + 90, H * 0.65);
      rg.addColorStop(0, `rgba(255, 236, 140, ${0.14 * fade})`);
      rg.addColorStop(1, 'rgba(255, 216, 74, 0)');
      ctx.fillStyle = rg;
      ctx.beginPath();
      ctx.moveTo(rx - 30, 0); ctx.lineTo(rx + 40, 0); ctx.lineTo(rx + 150, H * 0.65); ctx.lineTo(rx + 40, H * 0.65);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }

  if (GM.bannerT > 0 && GM.bannerText) {
    const a = Math.min(1, GM.bannerT / 1.0);
    ctx.save();
    ctx.globalAlpha = a;
    const bw = Math.min(W - 80, 920), bh = GM.bannerSub ? 64 : 44;
    const bx = (W - bw) / 2, by = 68;
    const bg = ctx.createLinearGradient(bx, by, bx + bw, by);
    bg.addColorStop(0, 'rgba(20, 6, 4, 0)');
    bg.addColorStop(0.12, 'rgba(26, 6, 6, 0.90)');
    bg.addColorStop(0.88, 'rgba(26, 6, 6, 0.90)');
    bg.addColorStop(1, 'rgba(20, 6, 4, 0)');
    ctx.fillStyle = bg;
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#ffd84a';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(bx + 60, by); ctx.lineTo(bx + bw - 60, by);
    ctx.moveTo(bx + 60, by + bh); ctx.lineTo(bx + bw - 60, by + bh);
    ctx.stroke();

    // ตัวหนังสือประกาศสีแดงเรืองแสง
    ctx.textAlign = 'center';
    ctx.font = 'bold 17px Pridi, serif';
    ctx.lineWidth = 4;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.95)';
    ctx.strokeText(GM.bannerText, W / 2, by + 27);
    ctx.shadowColor = 'rgba(255, 36, 36, 0.85)';
    ctx.shadowBlur = 10;
    ctx.fillStyle = '#ff3636';
    ctx.fillText(GM.bannerText, W / 2, by + 27);
    ctx.shadowBlur = 0;

    if (GM.bannerSub) {
      ctx.font = '13px Pridi, serif';
      ctx.strokeText(GM.bannerSub, W / 2, by + 50);
      ctx.fillStyle = '#ffe588';
      ctx.fillText(GM.bannerSub, W / 2, by + 50);
    }
    ctx.restore();
  }

  // แจ้งเตือนสถานะห้องขังไร้กาลเวลา (หากผู้เล่นถูกขัง)
  if (G && G.p && G.p.jailed) {
    ctx.save();
    const w = 440, h = 46, x = (W - w) / 2, y = 142;
    ctx.fillStyle = 'rgba(22, 6, 12, 0.88)';
    ctx.fillRect(x, y, w, h);
    ctx.strokeStyle = '#ff4a4a';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, h);
    label('⛓ คุกไร้กาลเวลา (TIMELESS JAIL)', W / 2, y + 19, '#ff5a5a', 'bold 14px Pridi, serif');
    label('ไม่สามารถวาร์ปหรือแลกเปลี่ยนไอเทมได้ · ' + (G.p.jailReason || 'ทำผิดกฎเซิร์ฟเวอร์'), W / 2, y + 37, '#f2d0d0', '11.5px Pridi, serif');
    ctx.restore();
  }
}

// ---------- ประมวลผลคำสั่ง/สกิล GM (ทั้งออนไลน์และออฟไลน์) ----------
function execGMCommand(cmdText) {
  const t = String(cmdText || '').trim();
  if (!t) return;
  pulseGrimoire(4);
  if (typeof NET !== 'undefined' && NET.logged && NET.online) {
    nsend({ t: 'chat', text: t });
    return;
  }
  // โหมดออฟไลน์: รันคำสั่ง GM ในเครื่องให้ใช้งานได้ครบทุกคำสั่ง
  if (!isGMLocal()) return;
  const parts = t.split(/\s+/), cmd = parts[0].toLowerCase(), arg = parts.slice(1).join(' ');
  const p = G.p;
  if (cmd === '/vanish') {
    p.vanish = !p.vanish;
    playFx('burst', 'arcane', p.x, p.y, { s: 0.9 });
    chatLine(null, p.vanish ? '✦ [ม่านแห่งระบบ] เปิดโหมดล่องหนสมบูรณ์แล้ว (ตรวจจับไม่ได้)' : '✦ [ม่านแห่งระบบ] ยกเลิกการล่องหน — ปรากฏตัวสู่สายตาผู้เล่น', '#7cf8ff');
  } else if (cmd === '/warp') {
    const dest = resolveWarpTarget(arg);
    if (dest) {
      playFx('pillar', 'holy', p.x, p.y, { s: 0.8 });
      p.x = dest.x; p.y = dest.y; G.moveTo = null; G.path = [];
      playFx('pillar', 'arcane', p.x, p.y, { s: 0.9, shake: 4 });
      chatLine(null, '✦ [ก้าวข้ามพิกัด] เคลื่อนย้ายไปยัง ' + dest.label + ' เรียบร้อย', '#7cf8ff');
    } else chatLine(null, 'ใช้: /warp town | jail | zone0..8 | x y', '#ffd84a');
  } else if (cmd === '/summon') {
    const sub = (parts[1] || 'miniboss').toLowerCase(), id = parts[2] || '', cnt = Math.max(1, parseInt(parts[3] || '1', 10) || 1);
    handleGMSummon({ kind: sub, type: id, count: cnt, x: p.x, y: p.y, by: p.name });
  } else if (cmd === '/mute') {
    const who = parts[1] || 'ผู้เล่นเป้าหมาย', mins = parseInt(parts[2] || '10', 10) || 10;
    chatLine(null, '🔇 [ผนึกวาจา] ปิดแชท ' + who + ' เป็นเวลา ' + mins + ' นาที (โหมดออฟไลน์)', '#ff9a6a');
  } else if (cmd === '/jail') {
    const who = parts[1] || 'ผู้ทำผิดกฎ';
    triggerGMAnnounce('⛓ [คุกไร้กาลเวลา] ส่ง ' + who + ' เข้าสู่ห้องขังไร้กาลเวลา!', GM_CFG.quotes[1], 7);
  } else if (cmd === '/ban') {
    const who = parts[1] || 'ผู้โกง', reason = parts.slice(2).join(' ') || 'ใช้โปรแกรมช่วยเล่น/โกงระบบ';
    triggerGMAnnounce('🔨 [ค้อนพิพากษาถาวร] ระงับบัญชี ' + who + ' ถาวร! เหตุผล: ' + reason, 'ตัดการเชื่อมต่อทันทีและบันทึกบัญชีดำกลางเซิร์ฟเวอร์', 9);
  } else if (cmd === '/buffall') {
    applyGMBuffLocal();
    triggerGMAnnounce('✦ [GM] ปรากฏตัวกลางเมืองหลักพร้อมมอบพรแห่งระบบ!', GM_CFG.quotes[0], 8);
  } else if (cmd === '/announce') {
    triggerGMAnnounce('📢 [ประกาศจากผู้ดูแลระบบ] ' + (arg || 'ระบบกำลังจับตาดูคุณอยู่...'), '', 8);
  }
}

function resolveWarpTarget(arg) {
  const s = String(arg || '').trim().toLowerCase();
  if (!s || s === 'town') return { x: TOWN_SPAWN.tx * TILE, y: TOWN_SPAWN.ty * TILE, label: 'หมู่บ้านประภาคารมืด' };
  if (s === 'jail') return { x: GM_CFG.jailPos.x, y: GM_CFG.jailPos.y, label: 'คุกไร้กาลเวลา' };
  const zm = s.match(/^zone(\d+)$/);
  if (zm) {
    const z = ZONES.find(q => q.id === +zm[1]);
    if (z) {
      const tx = z.bossPos ? z.bossPos[0] : (z.x + z.w / 2);
      const ty = z.bossPos ? z.bossPos[1] : (z.y + z.h / 2);
      return { x: tx * TILE, y: ty * TILE, label: z.name };
    }
  }
  const xy = s.match(/^(\d+)\s+(\d+)$/);
  if (xy) {
    let tx = +xy[1], ty = +xy[2];
    if (tx < MW && ty < MH) { tx *= TILE; ty *= TILE; }
    return { x: clamp(tx, 32, MW * TILE - 32), y: clamp(ty, 32, MH * TILE - 32), label: `(${Math.round(tx / TILE)}, ${Math.round(ty / TILE)})` };
  }
  return null;
}

function applyGMBuffLocal() {
  if (!G || !G.p) return;
  const p = G.p;
  p.buffs = p.buffs.filter(b => b.id !== 'gm_blessing');
  p.buffs.push({ id: 'gm_blessing', name: 'พรแห่ง [GM]', t: 180, s: { atkP: 50, def: 80, speed: 35, crit: 25, gold: 50 } });
  if (ST) { p.hp = ST.maxHp; p.mp = ST.maxMp; }
  playFx('buff', 'holy', p.x, p.y, { s: 1.2, follow: p });
  floatText(p.x, p.y - 76, '✦ พรแห่ง [GM] +50% ATK/GOLD!', '#ffd84a', true);
}

// จัดการเหตุการณ์ /summon ที่ได้รับจากเซิร์ฟเวอร์หรือออฟไลน์
function handleGMSummon(m) {
  if (!G) return;
  const x = m.x != null ? m.x : G.p.x, y = m.y != null ? m.y : G.p.y;
  if (m.kind === 'miniboss') {
    const pool = ['boar', 'moss_golem', 'skeleton', 'ember_slime', 'abyssal_dragon', 'ruin_golem'];
    const type = MON[m.type] ? m.type : pool[(Math.random() * pool.length) | 0];
    const M = MON[type];
    const name = BOSS_TITLE[type] || M.name;
    GM.miniBosses.push({
      type, art: M.art || null, name,
      x: x + (Math.random() - 0.5) * 40, y: y + (Math.random() - 0.5) * 40,
      homeX: x, homeY: y, tx: x, ty: y, wt: 0.5, dir: 1, moving: false, hop: 0, life: 120,
    });
    playFx('burst', 'holy', x, y, { s: 0.9 });
    chatLine(null, '🐾 [บัญชาสรรพสัตว์] [GM] แกล้งเสก "' + name + ' (ขนาดจิ๋ว)" มาวิ่งเล่น!', '#ffd84a');
  } else if (m.kind === 'boss') {
    const pool = ['boar', 'moss_golem', 'mire_oracle', 'skeleton', 'ember_slime', 'abyss_ray', 'ruin_golem', 'abyssal_dragon'];
    const type = MON[m.type] ? m.type : pool[0];
    const home = { x, y };
    const lv = Math.max(10, Math.min(50, m.lv || 35));
    const mon = makeMon(type, lv, home, { id: 9999, zone: G.zone ? G.zone.id : 0, home, boss: 1 }, true);
    mon.name = '[อีเวนต์] ' + mon.name;
    G.mons.push(mon);
    playFx('pillar', 'shadow', x, y, { s: 1.3, shake: 8 });
    chatLine(null, '☠ [บัญชาสรรพสัตว์] [GM] อัญเชิญบอสอีเวนต์ ' + mon.name + ' (Lv.' + lv + ')!', '#ff6a4a');
  } else if (m.kind === 'npc') {
    const nm = m.name || 'ทูตกิจกรรมแห่งระบบ';
    GM.eventNpcs.push({ name: nm, x: x + 36, y, life: 300 });
    playFx('pillar', 'holy', x + 36, y, { s: 0.9 });
    chatLine(null, '✦ [บัญชาสรรพสัตว์] [GM] อัญเชิญ NPC กิจกรรม "' + nm + '" แล้ว!', '#7cf8ff');
  } else if (m.kind === 'item') {
    const kind = (m.type || 'legend').toLowerCase();
    const n = Math.min(20, Math.max(1, +m.count || 1));
    if (kind === 'gold') {
      G.drops.push({ x: x + 20, y: y + 10, it: { kind: 'gold', n: n * 10000 }, t: 0 });
    } else if (kind === 'diamond') {
      G.drops.push({ x: x + 20, y: y + 10, it: { kind: 'diamond', n: n * 10 }, t: 0 });
    } else {
      for (let i = 0; i < Math.min(n, 5); i++) {
        const gear = makeGear(pick(Object.keys(BASES)), 4, 3, 50);
        gear.name = '✦รางวัลGM·' + gear.name;
        G.drops.push({ x: x + (Math.random() - 0.5) * 60, y: y + (Math.random() - 0.5) * 40, it: gear, t: 0 });
      }
    }
    playFx('burst', 'holy', x, y, { s: 1.0 });
    chatLine(null, '🎁 [บัญชาสรรพสัตว์] [GM] เสกไอเทมรางวัลอีเวนต์ลงบนพื้นแล้ว!', '#ffd84a');
  }
}

// ใช้สกิล GM จากฮอตบาร์ (1–7)
function useGMSkill(id, tx, ty) {
  if (!isGMLocal()) return false;
  pulseGrimoire(3.5);
  if (id === 'gm_vanish') { execGMCommand('/vanish'); return true; }
  if (id === 'gm_warp') {
    if (tx != null && ty != null && Math.hypot(tx - G.p.x, ty - G.p.y) > 20) {
      execGMCommand('/warp ' + Math.round(tx / TILE) + ' ' + Math.round(ty / TILE));
    } else {
      GM.consoleTab = 'warp';
      UI.show('gm', '✦ The Admin Grimoire Console');
    }
    return true;
  }
  if (id === 'gm_summon') { GM.consoleTab = 'summon'; UI.show('gm', '✦ The Admin Grimoire Console'); return true; }
  if (id === 'gm_mute' || id === 'gm_jail' || id === 'gm_ban') { GM.consoleTab = 'mod'; UI.show('gm', '✦ The Admin Grimoire Console'); return true; }
  if (id === 'gm_buff') { execGMCommand('/buffall'); return true; }
  return false;
}

// ---------- หน้าต่าง The Admin Grimoire Console (PANELS.gm) ----------
function renderGMPanel() {
  if (!isGMLocal()) return '<p class="bad">เฉพาะ Game Master เท่านั้น</p>';
  const p = G.p, tab = GM.consoleTab || 'mod';
  const onlinePlayers = [];
  if (typeof NET !== 'undefined' && NET.onlineList && NET.onlineList.length) {
    for (const o of NET.onlineList) onlinePlayers.push(o);
  }
  for (const [id, o] of G.others) {
    if (!onlinePlayers.some(x => x.name === o.name)) {
      onlinePlayers.push({ id, name: o.name, lv: o.lv, cls: o.cls, ping: o.ping, jailed: o.jailed, muted: o.muted });
    }
  }
  const tabs = [
    ['mod', '⚖ ควบคุม & ลงโทษ'],
    ['summon', '🐾 บัญชาสรรพสัตว์ (/summon)'],
    ['warp', '🌀 ก้าวข้ามพิกัด (/warp)'],
    ['lore', '📖 ข้อมูล & ประโยคติดปาก'],
  ].map(([k, lbl]) => `<button data-act="gmTab" data-t="${k}" class="${tab === k ? 'on' : ''}">${lbl}</button>`).join('');

  let body = '';
  if (tab === 'mod') {
    const rows = onlinePlayers.filter(o => o.name !== GM_CFG.ign).map(o => `
      <div class="gm-prow">
        <div>
          <b style="color:#8fd0ff">${esc(o.name)}</b>
          <small class="mut"> Lv.${o.lv || 1} · Ping ${o.ping != null ? o.ping + 'ms' : '—'}</small>
          ${o.jailed ? '<span class="gm-tag bad">JAILED</span>' : ''}${o.muted ? '<span class="gm-tag warn">MUTED</span>' : ''}
        </div>
        <div class="gm-acts">
          <button data-act="gmCmd" data-cmd="/warp ${esc(o.name)}">/warp</button>
          <button data-act="gmCmd" data-cmd="/mute ${esc(o.name)} 10">/mute 10น.</button>
          <button data-act="gmCmd" data-cmd="/jail ${esc(o.name)} เจตนาโกง">/jail</button>
          <button data-act="gmCmd" data-cmd="/unjail ${esc(o.name)}">ปล่อย</button>
          <button class="bad" data-act="gmBan" data-name="${esc(o.name)}">/ban</button>
        </div>
      </div>`).join('') || '<p class="mut">ยังไม่มีผู้เล่นอื่นออนไลน์ (สามารถพิมพ์ชื่อผู้เล่นด้านล่างเพื่อสั่งคำสั่งได้)</p>';

    body = `
      <div class="gm-quick">
        <button data-act="gmCmd" data-cmd="/vanish" class="${p.vanish ? 'on' : ''}">👁 ${p.vanish ? 'ม่านแห่งระบบ: เปิดล่องหนอยู่' : 'เปิด /vanish (ล่องหนสมบูรณ์)'}</button>
        <button data-act="gmCmd" data-cmd="/buffall">✨ แจกบัฟทั้งเซิร์ฟเวอร์ (/buffall)</button>
        <button data-act="gmRefresh">⟳ รีเฟรชรายชื่อ</button>
      </div>
      <div class="gm-box">
        <h4>สั่งคำสั่งด่วนด้วยชื่อผู้เล่น</h4>
        <div class="row gap" style="align-items:center;flex-wrap:wrap">
          <input id="gmTargetName" placeholder="ชื่อผู้เล่นเป้าหมาย" style="width:160px">
          <input id="gmReason" placeholder="เหตุผล / นาที (เช่น 10 หรือ ใช้บอท)" style="width:200px">
          <button data-act="gmQuick" data-op="warp">/warp</button>
          <button data-act="gmQuick" data-op="mute">/mute</button>
          <button data-act="gmQuick" data-op="unmute">ปลดใบ้</button>
          <button data-act="gmQuick" data-op="jail">/jail</button>
          <button data-act="gmQuick" data-op="unjail">ปล่อยคุก</button>
          <button class="bad" data-act="gmQuick" data-op="ban">/ban ถาวร</button>
          <button data-act="gmQuick" data-op="unban">ปลดแบน</button>
        </div>
      </div>
      <div class="gm-box">
        <h4>ผู้เล่นในเซิร์ฟเวอร์ (Holographic Monocle Telemetry)</h4>
        ${rows}
      </div>`;
  } else if (tab === 'summon') {
    const miniOpts = [
      ['abyssal_dragon', 'มังกรห้วงเหวจิ๋ว'],
      ['boar', 'ราชาหมูป่าจิ๋ว'],
      ['moss_golem', 'โกเลมป่ามอสจิ๋ว'],
      ['skeleton', 'แม่ทัพกระดูกจิ๋ว'],
      ['ember_slime', 'สไลม์เพลิงจิ๋ว'],
      ['ruin_golem', 'โกเลมซากวิหารจิ๋ว'],
    ];
    body = `
      <div class="gm-box">
        <h4>🐾 เสกมอนสเตอร์บอสขนาดจิ๋ววิ่งเล่นกลางเมืองหลัก</h4>
        <div class="row gap" style="flex-wrap:wrap">
          ${miniOpts.map(([k, nm]) => `<button data-act="gmCmd" data-cmd="/summon miniboss ${k}">★ ${nm}</button>`).join('')}
        </div>
      </div>
      <div class="gm-box">
        <h4>☠ เสกบอสอีเวนต์เต็มขนาด (ณ พิกัดปัจจุบัน)</h4>
        <div class="row gap" style="flex-wrap:wrap">
          ${miniOpts.map(([k, nm]) => `<button data-act="gmCmd" data-cmd="/summon boss ${k}">☠ บอส ${nm.replace('จิ๋ว', '')}</button>`).join('')}
        </div>
      </div>
      <div class="gm-box">
        <h4>🎁 เสก NPC กิจกรรม & ไอเทมรางวัลอีเวนต์</h4>
        <div class="row gap" style="flex-wrap:wrap">
          <button data-act="gmCmd" data-cmd="/summon npc ทูตกิจกรรมแห่งระบบ">✦ เสก NPC กิจกรรม</button>
          <button data-act="gmCmd" data-cmd="/summon item legend 1">⚔ เสกอุปกรณ์ตำนาน GM ×1</button>
          <button data-act="gmCmd" data-cmd="/summon item gold 5">🪙 เสกกองทอง 50,000</button>
          <button data-act="gmCmd" data-cmd="/summon item diamond 5">💎 เสกเพชร 50 เม็ด</button>
        </div>
      </div>`;
  } else if (tab === 'warp') {
    const zbtns = ZONES.map(z => `<button data-act="gmCmd" data-cmd="/warp zone${z.id}">${z.id}. ${esc(z.name)}</button>`).join('');
    body = `
      <div class="gm-box">
        <h4>🌀 วาร์ปด่วนทุกแผนที่และคุกไร้กาลเวลา (ไม่ติดคูลดาวน์)</h4>
        <div class="row gap" style="flex-wrap:wrap">
          <button data-act="gmCmd" data-cmd="/warp town">🏰 เมืองหลักประภาคารมืด</button>
          <button data-act="gmCmd" data-cmd="/warp jail">⛓ คุกไร้กาลเวลา</button>
          ${zbtns}
        </div>
      </div>
      <div class="gm-box">
        <h4>📍 วาร์ปตามพิกัดไทล์ (X: 0–${MW - 1}, Y: 0–${MH - 1})</h4>
        <div class="row gap" style="align-items:center">
          <input id="gmWarpX" type="number" value="${(p.x / TILE) | 0}" style="width:90px">
          <input id="gmWarpY" type="number" value="${(p.y / TILE) | 0}" style="width:90px">
          <button data-act="gmWarpXY">ก้าวข้ามพิกัดทันที</button>
        </div>
      </div>`;
  } else {
    body = `
      <div class="gm-box">
        <div class="row gap" style="align-items:flex-start">
          <canvas width="110" height="128" data-gm-portrait="1" style="border:2px solid #ffd84a;border-radius:6px;flex:none"></canvas>
          <div style="font-size:12.5px;line-height:1.55">
            <div><b style="color:#ffd84a;font-size:15px">👑 [GM] · Entity of Code / Administrator (Lv. 999)</b></div>
            <div class="mut">สถานะ: HP ∞ | MP ∞ | Invincible (ป้องกันสถานะผิดปกติทุกชนิด)</div>
            <div><b>อาวุธประจำตัว:</b> The Admin Grimoire — หนังสือปกเหล็กสีทองลอยข้างไหล่ขวา กางแผงคอนโซลคำสั่งกลางอากาศ</div>
            <div><b>จุดเด่น:</b> แว่นตาข้างเดียว Holographic Monocle ฉาย Log/Ping แบบเรียลไทม์ + วงแหวน &lt;SYSTEM&gt; ด้านหลังศีรษะ</div>
            <div><b>ตำนาน (Lore):</b> "วิญญาณของนักพัฒนาคนแรก" ผู้เฝ้าดูโลกใบนี้มาตั้งแต่ Closed Beta ทุกครั้งที่ท้องฟ้าในเมืองหลักเปลี่ยนเป็นสีทองพร้อมประกาศตัวหนังสือสีแดง คือสัญญาณการปรากฏตัวของเขา</div>
          </div>
        </div>
      </div>
      <div class="gm-box">
        <h4>📢 ประกาศท้องฟ้าสีทอง + ตัวหนังสือสีแดง & ประโยคติดปาก</h4>
        <div class="row gap" style="margin-bottom:8px">
          <input id="gmAnnText" placeholder="พิมพ์ข้อความประกาศสีแดงกลางเซิร์ฟเวอร์..." style="flex:1">
          <button data-act="gmAnnSend">ประกาศท้องฟ้าสีทอง</button>
        </div>
        <div class="row gap" style="flex-direction:column">
          <button data-act="gmCmd" data-cmd="/buffall">💬 "${esc(GM_CFG.quotes[0])}" (+แจกบัฟ)</button>
          <button data-act="gmCmd" data-cmd="/announce ${esc(GM_CFG.quotes[1])}">💬 "${esc(GM_CFG.quotes[1])}"</button>
        </div>
      </div>`;
  }

  return `
    <div class="gm-head">
      <div><b style="color:#ffd84a">THE ADMIN GRIMOIRE</b> <small class="mut">· Entity of Code / Administrator (Lv. 999 · HP ∞ | MP ∞ · INVINCIBLE)</small></div>
      <div class="gm-tabs">${tabs}</div>
    </div>
    <div class="gm-body">${body}</div>`;
}

// จัดการคลิกภายในหน้าต่าง Admin Grimoire Console
function handleGMPanelClick(el, a) {
  if (a === 'gmTab') { GM.consoleTab = el.dataset.t || 'mod'; UI.refresh(); return true; }
  if (a === 'gmRefresh') { if (typeof nsend === 'function') nsend({ t: 'top' }); UI.refresh(); return true; }
  if (a === 'gmCmd') { execGMCommand(el.dataset.cmd); UI.refresh(); return true; }
  if (a === 'gmBan') {
    const nm = el.dataset.name;
    const why = prompt('เหตุผลในการใช้ ค้อนพิพากษาถาวร (/ban) กับ ' + nm, 'ใช้บอท/โปรแกรมช่วยเล่น');
    if (why !== null) { execGMCommand('/ban ' + nm + ' ' + (why || 'ละเมิดกฎเซิร์ฟเวอร์')); UI.refresh(); }
    return true;
  }
  if (a === 'gmQuick') {
    const nm = ($('#gmTargetName') && $('#gmTargetName').value || '').trim();
    const rs = ($('#gmReason') && $('#gmReason').value || '').trim();
    const op = el.dataset.op;
    if (!nm) { UI.toast('กรุณากรอกชื่อผู้เล่นเป้าหมาย'); return true; }
    if (op === 'ban' && !confirm('ยืนยันใช้ ค้อนพิพากษาถาวร (/ban) กับ "' + nm + '" ?')) return true;
    execGMCommand('/' + op + ' ' + nm + (rs ? ' ' + rs : ''));
    UI.refresh();
    return true;
  }
  if (a === 'gmWarpXY') {
    const x = $('#gmWarpX') ? $('#gmWarpX').value : 21;
    const y = $('#gmWarpY') ? $('#gmWarpY').value : 55;
    execGMCommand('/warp ' + x + ' ' + y);
    return true;
  }
  if (a === 'gmAnnSend') {
    const txt = ($('#gmAnnText') && $('#gmAnnText').value || '').trim();
    if (!txt) return true;
    execGMCommand('/announce ' + txt);
    return true;
  }
  return false;
}
