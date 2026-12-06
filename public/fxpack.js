// ===== FXP · เอนจินเอฟเฟกต์สกิล (พอร์ตสไตล์จากแพ็ก "Free Game VFX" ของ Eric VFX Studio) =====
// วาดด้วย Canvas 2D ล้วน ๆ (ไม่พึ่ง Three.js/WebGL) ด้วยเท็กซ์เจอร์ใน public/vfx/ + เบลนด์แบบบวก (additive)
// หลักการเดียวกับ shader Eric/URP_AdditiveFlow: เท็กซ์เจอร์ขาว-ดำ × สีธาตุ (HDR tint) → บวกเข้าฉาก
// ทุกเอฟเฟกต์เป็นฟังก์ชันของ k (0..1) + seed จึงวาดซ้ำได้เหมือนเดิม ใช้ทั้งในเกม ตัวอย่างในต้นไม้สกิล และผู้เล่นอื่นออนไลน์
const FXP = (() => {
  const NAMES = ['glow', 'disc', 'flare', 'star', 'cross4', 'glowstar', 'ring', 'ring2', 'swirl', 'rays', 'burstring', 'guide', 'slash', 'blade',
    'streak', 'drop', 'beam', 'beam2', 'wisp', 'feather', 'cross', 'flame', 'smoke', 'dust', 'shard', 'bolt', 'trail', 'scorch', 'hit', 'wave'];
  const TEX = {}, TINT = new Map(), LIST = [];
  let loaded = 0, started = false, lastT = 0;
  const GY = .45; // สัดส่วนบีบแนวตั้งของเอฟเฟกต์บนพื้น (มุมมองเฉียง)
  const LIFE = { proj: .6, burst: .55, nova: .7, slash: .26, heal: .8, buff: .9, pillar: .9, hit: .25 };

  function load() {
    if (started) return; started = true;
    for (const n of NAMES) { const im = new Image(); im.onload = im.onerror = () => { loaded++; }; im.src = 'vfx/' + n + '.png'; TEX[n] = im; }
  }
  const ready = () => (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) || (started && loaded >= NAMES.length);

  // ---------- สี ----------
  const FALL = { phys: '#e8dcc0', fire: '#ff7a1f', cold: '#8fd8ff', bolt: '#c9b3ff', arcane: '#b24dff', holy: '#ffe07a', wind: '#7dffb0', shadow: '#7a5cff', blood: '#ff2a3a', poison: '#7ccf2c' };
  const FLAV = { fire: 'flame', cold: 'shard', bolt: 'bolt', arcane: 'swirl', holy: 'cross4', shadow: 'smoke', poison: 'smoke', wind: 'wisp', blood: 'drop', phys: 'dust' };
  const hexRgb = h => { h = h.replace('#', ''); if (h.length === 3) h = h.split('').map(c => c + c).join(''); const n = parseInt(h, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
  const toHex = a => '#' + a.map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t);
  const PAL = new Map();
  function pal(el) { // el = ชื่อธาตุ หรือสี #hex
    let p = PAL.get(el); if (p) return p;
    const named = FALL[el] ? ((typeof EL_COLOR !== 'undefined' && EL_COLOR[el]) || FALL[el]) : null, base = hexRgb(named || (/^#/.test(el) ? el : FALL.arcane));
    p = { m: toHex(mix(base, [255, 255, 255], .12)), h: toHex(mix(base, [255, 255, 255], .7)), d: toHex(mix(base, [0, 0, 0], .35)), f: FLAV[el] || 'glow' };
    PAL.set(el, p); return p;
  }
  function tint(name, col) {
    const im = TEX[name]; if (!im || !im.naturalWidth) return null;
    const key = name + col; let c = TINT.get(key); if (c) return c;
    c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const g = c.getContext('2d'); g.drawImage(im, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = col; g.fillRect(0, 0, c.width, c.height);
    TINT.set(key, c); return c;
  }

  // ---------- ตัววาดพื้นฐาน (ทุกอันเป็น additive) ----------
  function Q(c, name, col, x, y, w, h, rot, a, ax, ay) {
    if (a <= .004 || w <= .5 || h <= .5) return; const im = tint(name, col); if (!im) return; c.globalAlpha = a > 1 ? 1 : a;
    ax = ax == null ? .5 : ax; ay = ay == null ? .5 : ay;
    if (rot) { c.save(); c.translate(x, y); c.rotate(rot); c.drawImage(im, -w * ax, -h * ay, w, h); c.restore(); } else c.drawImage(im, x - w * ax, y - h * ay, w, h);
  }
  function QS(c, name, col, sx, sy, sw, sh, x, y, w, h, rot, a, ax, ay) { // วาดจากชีต
    if (a <= .004) return; const im = tint(name, col); if (!im) return; c.globalAlpha = a > 1 ? 1 : a; ax = ax == null ? .5 : ax; ay = ay == null ? .5 : ay;
    c.save(); c.translate(x, y); if (rot) c.rotate(rot); c.drawImage(im, sx, sy, sw, sh, -w * ax, -h * ay, w, h); c.restore();
  }
  function GD(c, name, col, x, y, w, h, rot, a) { // แนบพื้น (บีบแนวตั้ง)
    if (a <= .004 || w <= .5) return; const im = tint(name, col); if (!im) return; c.globalAlpha = a > 1 ? 1 : a;
    c.save(); c.translate(x, y); c.scale(1, GY); if (rot) c.rotate(rot); c.drawImage(im, -w / 2, -h / 2, w, h); c.restore();
  }
  const ease = k => 1 - (1 - k) * (1 - k), ease3 = k => 1 - Math.pow(1 - k, 3), sat = k => k < 0 ? 0 : k > 1 ? 1 : k;
  const R = (seed, i) => { const v = Math.sin(seed * 12.9898 + i * 78.233) * 43758.5453; return v - Math.floor(v); };
  const Nq = n => { const q = typeof VIS !== 'undefined' ? VIS.q | 0 : 2; return Math.max(1, Math.round(n * [.45, .7, 1][Math.min(2, q)])); };

  // ---------- เอฟเฟกต์แต่ละชนิด ----------
  const E = {};

  E.hit = (c, k, o) => { const { p, s, seed } = o, f = 1 - k, e = ease(k);
    Q(c, 'glowstar', p.h, 0, 0, 78 * s * (.5 + k * .6), 78 * s * (.5 + k * .6), 0, f);
    Q(c, 'star', p.m, 0, 0, 62 * s * (.4 + k * .9), 62 * s * (.4 + k * .9), seed * 6 + k * 1.4, f);
    Q(c, 'ring', p.m, 0, 0, (16 + 62 * e) * s, (16 + 62 * e) * s, 0, f * .8);
    for (let i = 0, n = Nq(7); i < n; i++) { const a = R(seed, i) * 6.283, r = (6 + 54 * e * (.55 + R(seed, i + 9) * .7)) * s, len = (24 + 24 * R(seed, i + 3)) * s * (1 - k * .5);
      Q(c, 'streak', i % 2 ? p.h : p.m, Math.cos(a) * r, Math.sin(a) * r * .85, len, 7 * s, a + Math.PI, f, 0, .5); }
    Q(c, p.f, p.m, 0, 0, 56 * s * (.5 + k * .6), 56 * s * (.5 + k * .6), seed * 3 + k * 2.5, f * .7); };

  E.slash = (c, k, o) => { const { p, s, seed } = o, f = 1 - k, fr = Math.min(7, Math.floor(k * 8)), sx = (fr % 4) * 128, sy = (fr >> 2) * 128, a = k > .7 ? (1 - k) / .3 : 1;
    const ox = (44 + 12 * k) * s, sz = 150 * s;
    QS(c, 'slash', p.m, sx, sy, 128, 128, ox, 0, sz * 1.15, sz * 1.15, 0, a);
    QS(c, 'slash', p.m, sx, sy, 128, 128, ox, 0, sz * 1.15, sz * 1.15, 0, a);
    QS(c, 'slash', p.h, sx, sy, 128, 128, ox, 0, sz, sz, 0, a);
    Q(c, 'glow', p.m, ox * .7, 0, 90 * s, 90 * s, 0, f * .5);
    for (let i = 0, n = Nq(4); i < n; i++) { const d = (30 + (70 + 40 * R(seed, i)) * ease(k)) * s, y = (R(seed, i + 5) - .5) * 60 * s;
      Q(c, 'streak', i % 2 ? p.h : p.m, d, y, 46 * s * f, 5 * s, Math.PI, f * .9, 0, .5); }
    Q(c, 'flare', p.m, ox + 34 * s, -8 * s, 70 * s * f, 70 * s * f, 0, f * .8); };

  E.burst = (c, k, o) => { const { p, s, seed } = o, f = 1 - k, e = ease(k), oy = -30 * s;
    GD(c, 'scorch', p.d, 0, 0, 160 * s * (.8 + .3 * k), 160 * s * (.8 + .3 * k), seed * 6, Math.min(1, k / .12) * Math.pow(f, .8) * .6);
    GD(c, 'ring', p.m, 0, 0, (40 + 150 * e) * s, (40 + 150 * e) * s, 0, f * .9);
    GD(c, 'ring2', p.h, 0, 0, (30 + 112 * ease3(k)) * s, (30 + 112 * ease3(k)) * s, 0, f * .7);
    GD(c, 'burstring', p.m, 0, 0, (50 + 130 * e) * s, (50 + 130 * e) * s, seed, f * .8);
    if (k < .4) { const q = 1 - k / .4; Q(c, 'glowstar', p.h, 0, oy, 200 * s * (.5 + k), 200 * s * (.5 + k), 0, q); Q(c, 'flare', p.h, 0, oy, 150 * s, 135 * s, 0, q * .9); }
    Q(c, 'glow', p.m, 0, oy, (110 + 120 * k) * s, (110 + 120 * k) * s, 0, f * .9);
    Q(c, 'rays', p.m, 0, oy, (80 + 170 * k) * s, (80 + 170 * k) * s, seed * 6 + k, f * .85);
    for (let i = 0, n = Nq(7); i < n; i++) { const a = (i + R(seed, i) * .7) / n * 6.283, d = (18 + 74 * e * (.5 + R(seed, i + 7))) * s, sz = (36 + 44 * k) * s;
      Q(c, p.f, i % 2 ? p.m : p.h, Math.cos(a) * d, oy + Math.sin(a) * d * .6 - k * 30 * s, sz, sz, a + k * 3, f * .8); }
    for (let i = 0, n = Nq(10); i < n; i++) { const a = (i + R(seed, i + 20) * .8) / n * 6.283, v = (90 + 130 * R(seed, i + 30)) * s, vx = Math.cos(a) * v, vy = Math.sin(a) * v * .6 - 70 * s,
        x = vx * k, y = oy + vy * k + 260 * s * k * k * .5;
      Q(c, 'streak', p.h, x, y, 30 * s * (1 - k * .6), 5 * s, Math.atan2(vy + 260 * s * k, vx) + Math.PI, f, 0, .5); } };

  E.nova = (c, k, o) => { const { p, s, seed, t } = o, f = 1 - k, e = ease3(k), Rd = 118 * s;
    GD(c, 'glow', p.m, 0, 0, 2 * Rd * (.4 + .6 * e), 2 * Rd * (.4 + .6 * e), 0, f * .6);
    GD(c, 'guide', p.m, 0, 0, 2 * Rd * (.5 + .5 * e), 2 * Rd * (.5 + .5 * e), t * 1.2, Math.min(1, k * 8) * f * .9);
    GD(c, 'swirl', p.m, 0, 0, 2 * Rd * (.45 + .5 * e), 2 * Rd * (.45 + .5 * e), -t * 2.8, f * .9);
    GD(c, 'ring', p.h, 0, 0, 2 * Rd * e, 2 * Rd * e, 0, f);
    GD(c, 'ring2', p.m, 0, 0, 2 * Rd * (.2 + .8 * e), 2 * Rd * (.2 + .8 * e), 0, f * .8);
    GD(c, 'rays', p.h, 0, 0, 2 * Rd * e * 1.05, 2 * Rd * e * 1.05, seed, f * .6);
    for (let i = 0, n = Nq(12); i < n; i++) { const a = i / n * 6.283 + k * 2, rr = Rd * e * .92; Q(c, 'star', i % 2 ? p.h : p.m, Math.cos(a) * rr, Math.sin(a) * rr * GY - k * 56 * s * (.4 + R(seed, i)), 20 * s, 20 * s, a, f * .9); }
    for (let i = 0, n = Nq(6); i < n; i++) { const a = i / n * 6.283 + seed, rr = Rd * e * .8, sz = 52 * s * (.6 + k * .4);
      Q(c, p.f, p.m, Math.cos(a) * rr, Math.sin(a) * rr * GY - 14 * s - k * 26 * s, sz, sz, a + k * 2, f * .7); } };

  E.pillar = (c, k, o) => { const { p, s, seed, t } = o, f = 1 - k, env = k < .14 ? k / .14 : 1 - Math.pow((k - .14) / .86, 1.6), W = 84 * s, H = 240 * s, grow = .45 + .55 * sat(k / .14);
    GD(c, 'glow', p.m, 0, 0, 170 * s, 170 * s, 0, env * .8);
    GD(c, 'guide', p.m, 0, 0, 150 * s, 150 * s, t * 1.5, env * .95);
    GD(c, 'ring', p.h, 0, 0, (60 + 100 * k) * s, (60 + 100 * k) * s, 0, f * .9);
    Q(c, 'beam', p.m, 0, 0, W * (1.7 + .18 * Math.sin(t * 16)), H * grow, 0, env, .5, 1);
    Q(c, 'beam', p.h, 0, 0, W * .8, H * grow * .96, 0, env * .95, .5, 1);
    Q(c, 'beam2', p.m, 0, 0, W * 2.1, H * grow, 0, env * .7, .5, 1);
    Q(c, 'flare', p.h, 0, -H * .88 * grow, 100 * s, 100 * s, t * 2, env * .8);
    for (let i = 0, n = Nq(7); i < n; i++) { const ph = (t * 1.25 + R(seed, i)) % 1, x = (R(seed, i + 4) - .5) * W * 1.5;
      Q(c, 'wisp', i % 2 ? p.h : p.m, x, -ph * H * .95, 24 * s, 96 * s, 0, Math.sin(ph * 3.14159) * env * .9, .5, .5); }
    for (let i = 0, n = Nq(10); i < n; i++) { const ph = (t * .9 + R(seed, i + 12)) % 1, x = (R(seed, i + 16) - .5) * W * 1.9;
      Q(c, 'star', p.h, x, -ph * H, 16 * s, 16 * s, ph * 6, Math.sin(ph * 3.14159) * env); }
    for (let i = 0, n = Nq(4); i < n; i++) { const a = i / n * 6.283 + t * 2, sz = 60 * s; Q(c, p.f, p.m, Math.cos(a) * 46 * s, Math.sin(a) * 46 * s * GY - 14 * s, sz, sz, a, env * .6); } };

  E.heal = (c, k, o) => { const { p, s, seed, t } = o, f = Math.sin(Math.PI * Math.min(1, k * 1.05));
    GD(c, 'ring2', p.m, 0, 0, (60 + 70 * ease(k)) * s, (60 + 70 * ease(k)) * s, 0, f);
    GD(c, 'guide', p.h, 0, 0, 96 * s, 96 * s, t * 1.6, f * .85);
    Q(c, 'glow', p.m, 0, -38 * s, 92 * s, 120 * s, 0, f * .5);
    for (let i = 0, n = Nq(5); i < n; i++) { const ph = sat((k - R(seed, i) * .25) / .75), x = (R(seed, i + 4) - .5) * 78 * s + Math.sin(t * 3.4 + i * 2) * 6 * s, sz = (22 + 8 * R(seed, i + 9)) * s;
      Q(c, 'cross', i % 2 ? p.h : p.m, x, -(8 + ph * 96) * s, sz, sz, 0, Math.sin(ph * 3.14159) * f * 1.1); }
    for (let i = 0, n = Nq(4); i < n; i++) { const ph = sat((k - R(seed, i + 30) * .3) / .7), x = (R(seed, i + 34) - .5) * 60 * s;
      Q(c, 'feather', p.h, x, -(10 + ph * 88) * s, 26 * s, 52 * s, Math.sin(t * 2 + i) * .35, Math.sin(ph * 3.14159) * f * .8); }
    for (let i = 0, n = Nq(9); i < n; i++) { const ph = (k * 1.1 + R(seed, i + 50)) % 1, a = i / n * 6.283 + t * 2.4;
      Q(c, 'star', p.h, Math.cos(a) * 34 * s, -ph * 90 * s + Math.sin(a) * 6 * s, 14 * s, 14 * s, a, Math.sin(ph * 3.14159) * f); } };

  E.buff = (c, k, o) => { const { p, s, seed, t } = o, f = k < .15 ? k / .15 : k > .75 ? (1 - k) / .25 : 1;
    GD(c, 'guide', p.m, 0, 0, 156 * s, 156 * s, t * 1.7, f * .9);
    GD(c, 'ring', p.h, 0, 0, 146 * s, 146 * s, 0, f * .6);
    GD(c, 'swirl', p.m, 0, 0, 120 * s, 120 * s, -t * 2.6, f * .8);
    Q(c, 'glow', p.m, 0, -100 * s, 126 * s, 232 * s, 0, f * (.4 + .08 * Math.sin(t * 8)));
    for (let j = 0; j < 2; j++) { const ph = (k * 1.4 + j * .5) % 1; GD(c, 'ring', j ? p.h : p.m, 0, -ph * 190 * s, 134 * s, 134 * s, 0, Math.sin(ph * 3.14159) * f * .9); }
    for (let i = 0, n = Nq(7); i < n; i++) { const ph = (t * 1.1 + R(seed, i)) % 1, a = i / n * 6.283 + R(seed, i + 3);
      Q(c, 'wisp', i % 2 ? p.h : p.m, Math.cos(a) * 44 * s, Math.sin(a) * 14 * s - ph * 200 * s, 22 * s, 88 * s, 0, Math.sin(ph * 3.14159) * f * .9); }
    for (let i = 0, n = Nq(4); i < n; i++) { const ph = (t * .8 + R(seed, i + 9)) % 1, a = i / n * 6.283 + t * 1.4;
      Q(c, 'feather', p.h, Math.cos(a) * 38 * s, -ph * 170 * s, 22 * s, 44 * s, Math.sin(a) * .4, Math.sin(ph * 3.14159) * f * .7); }
    Q(c, 'flare', p.h, 0, -54 * s, 70 * s, 70 * s, t * 1.5, f * (.35 + .15 * Math.sin(t * 9))); };

  // ---------- กระสุน (วนลูป) ----------
  function proj(c, x, y, b, t) {
    if (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) {
      if (window.PIXELFX.drawProj(c, x, y, b, t)) return;
    }
    const p = pal(b.el), r = b.r || 8, hd = Math.atan2(b.vy || 0, b.vx || 1), seed = (b.x * .013) % 6, fl = Math.sin(t * 40 + seed * 9) * .5 + .5;
    c.save(); c.translate(x, y); c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true;
    Q(c, 'glow', p.m, 0, 0, r * 6.2, r * 6.2, 0, .6);
    c.rotate(hd);
    Q(c, 'streak', p.m, r * .2, 0, r * 12, r * 4.2, Math.PI, .9, 0, .5);
    Q(c, 'streak', p.h, r * .2, 0, r * 7, r * 2, Math.PI, .9, 0, .5);
    for (let i = 0; i < 3; i++) { const sz = r * (3.6 - i * .8), a = (.55 - i * .14) * (.7 + .3 * fl); Q(c, p.f, i % 2 ? p.h : p.m, -r * (1.6 + i * 2), Math.sin(t * 22 + i * 2 + seed) * r * .25, sz, sz, t * (3 + i) + i, a); }
    c.rotate(-hd);
    Q(c, 'flare', p.h, 0, 0, r * 6.4, r * 6.4, t * 3.2, .85);
    Q(c, 'disc', p.h, 0, 0, r * 2.5, r * 2.5, 0, 1);
    Q(c, 'star', p.m, 0, 0, r * 3.6, r * 3.6, -t * 4, .8);
    c.restore();
  }


  // ---------- อุกกาบาต (สไปรต์ชีต pixelfx "fire/meteor" · meteor.json + fx/meteor.png) ----------
  // 151 เฟรม · 272x232 · 12 คอลัมน์ · 30fps · จุดกระแทกพื้น (pivot) = (150,208)
  // ถ้าไม่มี fx/meteor.png จะใช้เอฟเฟกต์สำรอง (ลูกไฟตก + ระเบิด) แทน เกมไม่พัง
  const METEOR = { n: 151, fw: 272, fh: 232, cols: 12, px: 150, py: 208, fps: 30, speed: 1.6, ref: 90, impactF: 56, img: null, ok: false };
  Object.defineProperty(METEOR, 'life', { get() { return (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) ? window.PIXELFX.impactOf('fire/meteor', 'fire').life : (METEOR.n / METEOR.fps / METEOR.speed); } });
  Object.defineProperty(METEOR, 'impactK', { get() { return (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) ? window.PIXELFX.impactOf('fire/meteor', 'fire').impactK : (METEOR.impactF / METEOR.n); } });
  Object.defineProperty(METEOR, 'impactT', { get() { return METEOR.impactK * METEOR.life; } }); // วินาทีที่อุกกาบาตกระแทกพื้น
  function meteorDetect() { // หาเฟรมที่กระแทกพื้น = เฟรมที่พื้นที่ภาพโตพรวดที่สุด
    try {
      const w = 34, h = 29, cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d', { willReadFrequently: true }), cov = [];
      for (let i = 0; i < METEOR.n; i++) { g.clearRect(0, 0, w, h); g.drawImage(METEOR.img, (i % METEOR.cols) * METEOR.fw, Math.floor(i / METEOR.cols) * METEOR.fh, METEOR.fw, METEOR.fh, 0, 0, w, h);
        const d = g.getImageData(0, 0, w, h).data; let s = 0; for (let j = 3; j < d.length; j += 4) s += d[j]; cov.push(s / 255); }
      let best = 0, bi = 0; for (let i = 4; i < METEOR.n - 1; i++) { const j = cov[i + 1] - cov[i - 1]; if (j > best) { best = j; bi = i; } }
      if (bi >= 20 && bi <= 120 && best > 25) METEOR.impactF = bi;
      console.log('[meteor] impact frame', METEOR.impactF, '(auto)');
    } catch (e) { console.log('[meteor] ใช้เฟรมกระแทกค่าเริ่มต้น', METEOR.impactF); }
  }
  (function () { const im = new Image(); im.onload = () => { METEOR.img = im; METEOR.ok = true; meteorDetect(); }; im.onerror = () => { METEOR.ok = false; }; im.src = 'fx/meteor.png'; })();

  E.meteor = (c, k, o) => { const { p, s, seed } = o, M = METEOR;
    if (M.ok) { // เล่นสไปรต์ชีตตามจริง
      const f = Math.min(M.n - 1, Math.floor(k * M.n)), a = k > .92 ? (1 - k) / .08 : 1;
      c.globalCompositeOperation = 'source-over'; c.imageSmoothingEnabled = false; c.globalAlpha = a;
      c.drawImage(M.img, (f % M.cols) * M.fw, Math.floor(f / M.cols) * M.fh, M.fw, M.fh, -M.px * s, -M.py * s, M.fw * s, M.fh * s); return; }
    const ik = M.impactK; // สำรอง: ลูกไฟพุ่งเฉียงลงมา แล้วระเบิด
    if (k < ik) { const q = k / ik, e = q * q, x = -150 * s * (1 - e), y = -420 * s * (1 - e);
      Q(c, 'streak', p.m, x, y, 150 * s, 26 * s, Math.atan2(420, 150) + Math.PI, .9, 0, .5);
      Q(c, 'glow', p.m, x, y, 120 * s, 120 * s, 0, .9); Q(c, 'flame', p.h, x, y, 70 * s, 70 * s, q * 9, 1); Q(c, 'flare', p.h, x, y, 60 * s, 60 * s, q * 4, .9);
      GD(c, 'ring', p.m, 0, 0, 40 * s * q, 40 * s * q, 0, q * .5);
    } else E.burst(c, (k - ik) / (1 - ik), { p, s: s * 1.3, seed }); };

  // ---------- API ----------
  function at(c, kind, el, x, y, k, o) {
    if (k < 0 || k > 1 || !ready()) return; o = o || {};
    if (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) {
      if (window.PIXELFX.drawAt(c, o.fx || kind, el, x, y, k, o)) return;
    }
    const fn = E[kind]; if (!fn || !(started && loaded >= NAMES.length)) return;
    const life = o.life || LIFE[kind] || .6;
    c.save(); c.translate(x, y); if (o.rot) c.rotate(o.rot); if (o.flip) c.scale(-1, 1);
    c.globalCompositeOperation = 'lighter'; c.imageSmoothingEnabled = true;
    fn(c, k, { p: pal(el || 'arcane'), s: o.s || 1, seed: o.seed == null ? 1.7 : o.seed, t: k * life });
    c.restore(); c.globalAlpha = 1;
  }
  function spawn(kind, x, y, o) { o = o || {}; const fx = o.fx || (String(kind).includes('/') ? kind : null); const defLife = (typeof window !== 'undefined' && window.PIXELFX && window.PIXELFX.ready) ? window.PIXELFX.durationOf(fx || kind, o.c || o.el || 'arcane') : (LIFE[kind] || .5); LIST.push({ kind, fx, x, y, t: 0, life: o.life || defLife, el: o.c || o.el || 'arcane', s: o.s || 1, rot: o.rot || 0, flip: o.flip || 0, seed: Math.random() * 50 }); }
  function drawSfx(c, camx, camy) { // G.sfx (จาก playFx) + รายการที่ spawn เอง
    if (!ready()) return; const now = performance.now() / 1000, dt = Math.min(.05, lastT ? now - lastT : 1 / 60); lastT = now;
    for (const f of G.sfx) { const i = f.name.indexOf('_'), kind = i >= 0 ? f.name.slice(0, i) : f.name, el = f.el || (i >= 0 ? f.name.slice(i + 1) : 'arcane'); if (f.seed == null) f.seed = Math.random() * 50;
      at(c, kind, el, f.x - camx, f.y - camy, Math.min(1, f.t / f.life), { s: f.s, rot: f.rot, flip: f.flip, seed: f.seed, life: f.life, fx: f.fx }); }
    for (let i = LIST.length - 1; i >= 0; i--) { const f = LIST[i]; f.t += dt; if (f.t >= f.life) { LIST.splice(i, 1); continue; }
      at(c, f.kind, f.el, f.x - camx, f.y - camy, f.t / f.life, f); }
  }
  load();
  return { ready, at, spawn, drawSfx, proj, pal, E, load, meteor: METEOR, get names() { return NAMES; }, get list() { return LIST; } };
})();
