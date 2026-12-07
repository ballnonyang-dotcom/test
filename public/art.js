// ===== ศิลป์พิกเซล + แผนที่โกธิก (วาดด้วยโค้ดทั้งหมด) =====
const P = 3; // ขนาดพิกเซลศิลป์
function px(c, x, y, w, h, col) { c.fillStyle = col; c.fillRect(Math.round(x * P), Math.round(y * P), Math.ceil(w * P), Math.ceil(h * P)); }

// ---- ตัวละคร 4 แบบ + NPC ----
const LOOKS = {
  novice: { hair: '#7a4a24', hair2: '#5a3416', skin: '#f0c9a0', body: '#d8c39a', body2: '#b59b6e', legs: '#6b4a2e', boot: '#4a3020', wpn: 'sword' },
  mage: { hair: '#6a3fb8', hair2: '#4a2a88', skin: '#f2cfae', body: '#5b2f9e', body2: '#3e1f73', trim: '#e9e2ff', legs: '#3e1f73', boot: '#2a1650', wpn: 'staff', hat: '#4f2a92', hatBand: '#d8b04a' },
  acolyte: { hair: '#2a1c14', hair2: '#1a110c', skin: '#f2cfae', body: '#e8e0cc', body2: '#b8a468', trim: '#f2d24b', legs: '#c8bc98', boot: '#6a5a30', wpn: 'staff' },
  ranger: { hair: '#8a5428', hair2: '#653a18', skin: '#efc49c', body: '#3d7a3a', body2: '#2a5a28', cape: '#2f6a2d', legs: '#5b3c22', boot: '#3e2814', wpn: 'bow', hood: 1 },
  knight: { hair: '#7a4a24', hair2: '#5a3416', skin: '#efc49c', body: '#b9c0c8', body2: '#7d8690', cape: '#a3121f', legs: '#6f7780', boot: '#4a5058', wpn: 'sword', armor: 1 },
  keeper: { hair: '#d8d8d8', hair2: '#a8a8a8', skin: '#8a5a3a', body: '#2f5a32', body2: '#1f3f22', legs: '#2a2a2a', boot: '#1a1a1a', wpn: 'lantern' },
  mechanic: { hair: '#4fb4e8', hair2: '#2f86b8', skin: '#f2cfae', body: '#c4762c', body2: '#8a4f18', legs: '#4a4a52', boot: '#2a2a30', wpn: 'wrench', goggles: 1 },
  trader: { hair: '#2a2018', hair2: '#1a120c', skin: '#d8a878', body: '#5a2a5a', body2: '#3a183a', legs: '#3a2a20', boot: '#241810', wpn: 'none', hood: 1, cape: '#4a1f4a' },
};
const _sprCache = {};
function heroSprite(look, frame, act, flip) {
  const key = look + frame + act + flip;
  if (_sprCache[key]) return _sprCache[key];
  const L = LOOKS[look], cv = document.createElement('canvas'); cv.width = 24 * P; cv.height = 26 * P;
  const c = cv.getContext('2d');
  if (flip) { c.translate(cv.width, 0); c.scale(-1, 1); }
  const bob = (frame % 2) ? 1 : 0, step = [0, 1, 0, -1][frame % 4];
  const ox = 4, oy = 2 + bob;
  // เงา
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(12 * P, 24.5 * P, 6 * P, 1.6 * P, 0, 0, 7); c.fill();
  // ผ้าคลุม
  if (L.cape) px(c, ox + 3, oy + 9, 10, 11 + (act ? 1 : 0), L.cape);
  // ขา
  px(c, ox + 5, oy + 17, 2.5, 4 + step, L.legs); px(c, ox + 8.5, oy + 17, 2.5, 4 - step, L.legs);
  px(c, ox + 4.5, oy + 20 + step, 3.2, 2, L.boot); px(c, ox + 8.5, oy + 20 - step, 3.2, 2, L.boot);
  // ลำตัว
  px(c, ox + 4, oy + 10, 8, 8, L.body); px(c, ox + 4, oy + 15, 8, 1.2, L.body2);
  if (L.trim) { px(c, ox + 7.4, oy + 10, 1.2, 8, L.trim); px(c, ox + 3.6, oy + 17, 8.8, 1.6, L.body); }
  if (L.armor) { px(c, ox + 3, oy + 10, 2.5, 2.5, L.body2); px(c, ox + 10.5, oy + 10, 2.5, 2.5, L.body2); px(c, ox + 6, oy + 12, 4, 2, '#e3e8ee'); }
  // แขน
  const sw = act ? -3 : 0;
  px(c, ox + 2.5, oy + 11, 2, 5, L.body2); px(c, ox + 11.5, oy + 11 + sw * .3, 2, 5, L.body2);
  px(c, ox + 2.5, oy + 15.5, 2, 1.6, L.skin); px(c, ox + 11.5, oy + 15.5 + sw * .3, 2, 1.6, L.skin);
  // หัว
  px(c, ox + 4, oy + 2, 8, 8, L.skin);
  px(c, ox + 5.5, oy + 5.5, 1.3, 1.6, '#2a1a10'); px(c, ox + 9.2, oy + 5.5, 1.3, 1.6, '#2a1a10');
  if (L.goggles) { px(c, ox + 4.5, oy + 4.6, 3, 2, '#e8c040'); px(c, ox + 8.5, oy + 4.6, 3, 2, '#e8c040'); px(c, ox + 5.2, oy + 5.1, 1.6, 1.1, '#8fe0ff'); px(c, ox + 9.2, oy + 5.1, 1.6, 1.1, '#8fe0ff'); }
  // ผม
  px(c, ox + 3.5, oy + 1, 9, 3, L.hair); px(c, ox + 3, oy + 2, 2, 5, L.hair); px(c, ox + 11, oy + 2, 2, 4, L.hair2);
  px(c, ox + 5, oy + .3, 2, 1.5, L.hair); px(c, ox + 8.5, oy, 2.5, 1.6, L.hair2);
  if (look === 'ranger') { px(c, ox + 12, oy + 3, 2, 8, L.hair); px(c, ox + 12.5, oy + 10, 1.5, 3, L.hair2); }
  if (look === 'mage') px(c, ox + 3, oy + 5, 1.5, 9, L.hair2);
  if (L.hood) { px(c, ox + 3, oy + .5, 10, 2.5, L.cape || L.body2); px(c, ox + 2.5, oy + 2, 1.6, 7, L.cape || L.body2); px(c, ox + 11.9, oy + 2, 1.6, 7, L.cape || L.body2); }
  if (L.hat) { px(c, ox + 1, oy + 1.5, 14, 1.6, L.hat); px(c, ox + 4, oy - 2, 8, 3.6, L.hat); px(c, ox + 6, oy - 4.5, 5, 2.6, L.hat); px(c, ox + 9, oy - 6, 3, 2, L.hat); px(c, ox + 4, oy + .6, 8, 1, L.hatBand); }
  // อาวุธ
  const wx = ox + 13, wy = oy + 7 + sw;
  if (L.wpn === 'sword') { px(c, wx + .5, wy - 3, 1.4, 10, '#dfe6ee'); px(c, wx + 1.3, wy - 3, .6, 10, '#9aa4b0'); px(c, wx - .8, wy + 7, 4, 1.2, '#c9a040'); px(c, wx + .5, wy + 8, 1.4, 2.5, '#5a3a1a'); }
  if (L.wpn === 'staff') { px(c, wx + .6, wy - 4, 1.2, 15, '#8a5a2a'); px(c, wx - .4, wy - 6.5, 3.2, 3.2, '#d8b04a'); px(c, wx + .2, wy - 6, 2, 2, '#59c8ff'); }
  if (L.wpn === 'bow') { c.strokeStyle = '#7a4a1a'; c.lineWidth = P * 1.1; c.beginPath(); c.arc((wx - 1) * P, (wy + 3) * P, 6 * P, -1.2, 1.2); c.stroke(); px(c, wx - 1, wy - 2.6, .5, 11.4, '#e8e0c8'); }
  if (L.wpn === 'lantern') { px(c, wx, wy + 2, 3, 4, '#3a3020'); px(c, wx + .6, wy + 2.6, 1.8, 2.6, '#ffcf5a'); px(c, wx + 1, wy, 1, 2, '#3a3020'); }
  if (L.wpn === 'wrench') { px(c, wx + .6, wy, 1.2, 8, '#9aa4b0'); px(c, wx - .4, wy - 1, 3.2, 2, '#9aa4b0'); }
  if (L.armor) { px(c, ox - 1.5, oy + 10, 4.5, 6.5, '#7a5a2a'); px(c, ox - 1, oy + 10.5, 3.5, 5.5, '#a31a24'); px(c, ox + .2, oy + 12, 1.2, 2.5, '#e0c050'); }
  return (_sprCache[key] = cv);
}

// ---- มอนสเตอร์ ----
const _monCache = {};
function monSprite(type, frame, boss) {
  const key = type + frame + (boss ? 'b' : '');
  if (_monCache[key]) return _monCache[key];
  const S = boss ? 2 : 1, cv = document.createElement('canvas'); cv.width = 30 * P * S; cv.height = 28 * P * S;
  const c = cv.getContext('2d'); c.scale(S, S);
  const b = frame % 2;
  c.fillStyle = 'rgba(0,0,0,.45)'; c.beginPath(); c.ellipse(15 * P, 25.5 * P, 9 * P, 2 * P, 0, 0, 7); c.fill();
  const eye = (x, y, col) => { px(c, x, y, 1.6, 1.6, col || '#ff2a2a'); px(c, x + .4, y + .3, .6, .6, '#fff'); };
  switch (type) {
    case 'slime': case 'ember_slime': {
      const ember = type === 'ember_slime', A = ember ? '#d8431a' : '#3c8de0', B = ember ? '#ff9a2e' : '#7cc4ff', C = ember ? '#7a1a08' : '#1f5aa8';
      px(c, 7, 14 + b, 16, 10 - b, A); px(c, 9, 11 + b, 12, 4, A); px(c, 11, 9 + b, 8, 3, B); px(c, 9, 13 + b, 4, 3, B); px(c, 7, 22, 16, 2, C);
      if (ember) { px(c, 12, 16, 2, 2, '#ffe14a'); px(c, 17, 18, 2, 2, '#ffe14a'); px(c, 13, 6 - b, 1, 2, '#ffb43a'); px(c, 18, 4 + b, 1, 2, '#ff7a1a'); }
      eye(11, 16 + b, '#1a0a0a'); eye(17, 16 + b, '#1a0a0a'); break; }
    case 'goblin':
      px(c, 11, 18, 3, 6 - b, '#4a7a1a'); px(c, 16, 18, 3, 6 + b - 1, '#4a7a1a'); px(c, 10, 12, 10, 7, '#6a4a2a'); px(c, 10, 17, 10, 2, '#4a3018');
      px(c, 10, 4, 10, 8, '#7fbf2a'); px(c, 5, 5, 5, 2, '#7fbf2a'); px(c, 20, 5, 5, 2, '#7fbf2a'); px(c, 3, 4, 3, 1.5, '#6aa020'); px(c, 24, 4, 3, 1.5, '#6aa020');
      eye(12, 7); eye(16.5, 7); px(c, 13, 10, 4, 1, '#2a1a0a'); px(c, 21, 6 - b * 2, 2, 12, '#7a4a1a'); px(c, 20, 4 - b * 2, 4, 4, '#5a3412'); px(c, 19.5, 5 - b * 2, 1, 1, '#ccc'); px(c, 23.5, 5 - b * 2, 1, 1, '#ccc'); break;
    case 'boar':
      px(c, 7, 19, 3, 5 - b, '#4a2a18'); px(c, 12, 19, 3, 5 + b - 1, '#4a2a18'); px(c, 18, 19, 3, 5 - b, '#4a2a18'); px(c, 22, 19, 3, 5 + b - 1, '#4a2a18');
      px(c, 6, 11, 20, 9, '#7a4a2a'); px(c, 8, 8, 14, 4, '#5a3018'); for (let i = 0; i < 6; i++) px(c, 9 + i * 2.2, 6 + (i % 2), 1.4, 3, '#3a2010');
      px(c, 1, 12, 7, 7, '#8a5a3a'); px(c, -1, 15, 3, 3, '#d89a8a'); px(c, 1, 18, 1.4, 3, '#f0e8d0'); px(c, 5, 18, 1.4, 3, '#f0e8d0'); eye(3, 13); px(c, 26, 12, 2, 2, '#5a3018'); break;
    case 'skeleton':
      px(c, 11, 18, 2, 6 - b, '#e8e0c8'); px(c, 16, 18, 2, 6 + b - 1, '#e8e0c8'); px(c, 10, 17, 9, 2, '#6a4a2a');
      for (let i = 0; i < 4; i++) px(c, 10.5, 10 + i * 1.8, 8, 1, '#e8e0c8'); px(c, 14, 10, 1, 7, '#e8e0c8');
      px(c, 9.5, 2, 10, 8, '#f0e8d0'); px(c, 11, 5, 2.5, 2.5, '#1a0a0a'); px(c, 16, 5, 2.5, 2.5, '#1a0a0a'); px(c, 11.6, 5.6, 1, 1, '#ff2a2a'); px(c, 16.6, 5.6, 1, 1, '#ff2a2a'); px(c, 12, 8.5, 5, 1, '#3a2a1a');
      px(c, 21, 2 - b, 1.6, 12, '#c8d0d8'); px(c, 20, 14 - b, 4, 1, '#8a6a2a'); c.fillStyle = '#7a5a2a'; c.beginPath(); c.arc(7 * P, 14 * P, 5 * P, 0, 7); c.fill(); c.fillStyle = '#9aa4b0'; c.beginPath(); c.arc(7 * P, 14 * P, 2 * P, 0, 7); c.fill(); break;
    case 'spider':
      c.strokeStyle = '#5a2a6a'; c.lineWidth = P * 1.2; for (let i = 0; i < 4; i++) { const y = 12 + i * 2.5, k = (i + b) % 2 ? 2 : -1; c.beginPath(); c.moveTo(15 * P, y * P); c.lineTo(5 * P, (y - 4 + k) * P); c.lineTo(1 * P, (y + 6) * P); c.moveTo(15 * P, y * P); c.lineTo(25 * P, (y - 4 - k) * P); c.lineTo(29 * P, (y + 6) * P); c.stroke(); }
      px(c, 10, 7, 11, 10, '#4a1f5a'); px(c, 12, 8, 7, 4, '#c42a3a'); px(c, 11, 16, 9, 6, '#3a1648'); for (let i = 0; i < 3; i++) eye(11.5 + i * 2.6, 18); px(c, 12, 22, 1.5, 2, '#e8e0e8'); px(c, 17, 22, 1.5, 2, '#e8e0e8'); break;
    case 'moss_golem':
      px(c, 8, 18, 5, 6, '#6a6a5a'); px(c, 17, 18, 5, 6, '#6a6a5a'); px(c, 6, 8, 18, 11, '#7a7a68'); px(c, 2, 9 + b, 5, 10, '#6a6a5a'); px(c, 23, 9 - b, 5, 10, '#6a6a5a');
      px(c, 1, 17 + b, 7, 5, '#5a5a4a'); px(c, 22, 17 - b, 7, 5, '#5a5a4a'); px(c, 10, 2, 10, 7, '#7a7a68');
      px(c, 6, 7, 18, 3, '#3f7a2a'); px(c, 9, 1, 12, 2, '#4f9a32'); px(c, 3, 9, 2, 6, '#3f7a2a'); px(c, 14, 12, 2, 6, '#2f6a1f'); px(c, 11.5, 4.5, 2, 1.6, '#7aff5a'); px(c, 16.5, 4.5, 2, 1.6, '#7aff5a'); break;
    case 'moonfang_wolf':
      px(c, 7, 18, 2.5, 6 - b, '#1f2a5a'); px(c, 11, 18, 2.5, 6 + b - 1, '#1f2a5a'); px(c, 19, 18, 2.5, 6 - b, '#1f2a5a'); px(c, 23, 18, 2.5, 6 + b - 1, '#1f2a5a');
      px(c, 6, 11, 21, 8, '#2a3a7a'); px(c, 25, 9, 5, 3, '#2a3a7a'); px(c, 0, 7, 9, 8, '#2f428a'); px(c, -2, 10, 4, 3, '#2a3a7a'); px(c, 2, 4, 2, 4, '#2f428a'); px(c, 6, 4, 2, 4, '#2f428a');
      c.strokeStyle = '#bfe8ff'; c.lineWidth = P; c.beginPath(); c.arc(16 * P, 14 * P, 3 * P, 2.4, 5.6); c.stroke(); eye(3, 9, '#e8f0ff'); px(c, -1, 13, 1, 1.4, '#fff'); px(c, 1, 13, 1, 1.4, '#fff'); break;
    case 'mire_oracle':
      px(c, 8, 10 + b, 14, 14 - b, '#3a6a2a'); px(c, 6, 8 + b, 18, 4, '#4f8a32'); px(c, 10, 6 + b, 10, 3, '#5f9a3a'); px(c, 11, 11 + b, 8, 5, '#2a1a2a');
      eye(12.5, 12.5 + b, '#c86bff'); eye(16, 12.5 + b, '#c86bff'); px(c, 23, 4, 1.4, 20, '#6a4a2a'); px(c, 21.5, 2, 4, 3, '#8a5a2a');
      c.fillStyle = 'rgba(180,90,255,.55)'; c.beginPath(); c.arc(23.7 * P, 2.5 * P, 2.5 * P, 0, 7); c.fill(); break;
    case 'scrap_beetle':
      for (let i = 0; i < 3; i++) { px(c, 5 + i * 3, 19, 2, 5 - ((i + b) % 2), '#4a4a52'); px(c, 18 + i * 3, 19, 2, 5 - ((i + b + 1) % 2), '#4a4a52'); }
      px(c, 5, 9, 21, 11, '#6a6e78'); px(c, 7, 7, 17, 3, '#8a8e98'); px(c, 15, 7, 1, 13, '#2a2a30'); px(c, 8, 12, 3, 1, '#4fc8ff'); px(c, 20, 12, 3, 1, '#4fc8ff'); px(c, 10, 16, 10, 1, '#4fc8ff');
      px(c, 1, 12, 5, 6, '#5a5e68'); eye(2, 13, '#4fc8ff'); px(c, -1, 11, 2, 1, '#9aa4b0'); px(c, -1, 17, 2, 1, '#9aa4b0'); break;
    case 'abyss_ray': {
      const f = b ? 2 : 0;
      c.fillStyle = '#141a2e'; c.beginPath(); c.moveTo(15 * P, 6 * P); c.lineTo(1 * P, (14 - f) * P); c.lineTo(8 * P, 18 * P); c.lineTo(15 * P, 20 * P); c.lineTo(22 * P, 18 * P); c.lineTo(29 * P, (14 - f) * P); c.closePath(); c.fill();
      px(c, 14, 19, 2, 6, '#0e1222'); for (let i = 0; i < 5; i++) px(c, 6 + i * 4, 12 + (i % 2) * 2, 1.2, 1.2, '#5ad8ff'); eye(12, 10, '#5ad8ff'); eye(16.5, 10, '#5ad8ff'); break; }
  }
  return (_monCache[key] = cv);
}

// ---- แผนที่ ----
const GROUND = {
  town: ['#2c2a26', '#34302a', '#3a3530'], field: ['#2e3324', '#353a28', '#3c3a2e'], forest: ['#1c2a1a', '#22321e', '#1a2418'],
  swamp: ['#1e2620', '#24302a', '#2a2a22'], grave: ['#24222a', '#2a2830', '#302c30'], ash: ['#2a1c16', '#33211a', '#3a2418'], abyss: ['#141c26', '#1a2430', '#20262e'], ruin: ['#24222a', '#2b2830', '#312d34'], chasm: ['#120c16', '#170f1c', '#1d1222'], void: ['#07070a', '#0a0a0e', '#08080c'],
};
let MAP = null; // {ground[], water[], deco[], torches[], herbs[]}
function zoneAt(tx, ty) { for (const z of ZONES) if (tx >= z.x && tx < z.x + z.w && ty >= z.y && ty < z.y + z.h) return z; return null; }
function buildMap(seed) {
  const R = mulberry(seed);
  const g = new Array(MW * MH);
  const wat = new Uint8Array(MW * MH);
  const road = new Uint8Array(MW * MH);
  const bridge = new Uint8Array(MW * MH); // 1=สะพานหินกอธิค, 2=สะพานออบซิเดียน
  const plaza = new Uint8Array(MW * MH);  // 1=ลานหินป้อมปราการ, 2=ลานวงเวทซากโบราณ
  const wall = new Uint8Array(MW * MH);   // 1=กำแพงปราสาทหิน, 2=รั้วเหล็กสุสาน
  const deco = [], torches = [], herbs = [], circles = [];

  for (let y = 0; y < MH; y++) for (let x = 0; x < MW; x++) {
    const z = zoneAt(x, y);
    g[y * MW + x] = z ? z.ground : 'void';
    if (!z) wat[y * MW + x] = 2;
  }

  const inB = (x, y) => x >= 0 && y >= 0 && x < MW && y < MH;
  const setRect = (arr, x0, y0, x1, y1, val) => {
    for (let y = Math.max(0, y0); y <= Math.min(MH - 1, y1); y++)
      for (let x = Math.max(0, x0); x <= Math.min(MW - 1, x1); x++)
        if (g[y * MW + x] !== 'void') arr[y * MW + x] = val;
  };
  const clearCircle = (cx, cy, r) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r && inB(cx + x, cy + y)) {
        const i = (cy + y) * MW + (cx + x);
        if (g[i] !== 'void') { wat[i] = 0; wall[i] = 0; }
      }
    }
  };
  const blob = (cx, cy, r, v) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++)
      if (x * x + y * y < r * r * (0.72 + R() * .48) && inB(cx + x, cy + y)) {
        const i = (cy + y) * MW + (cx + x);
        if (g[i] !== 'void') wat[i] = v;
      }
  };
  const makeCirclePlaza = (cx, cy, r, pVal, col) => {
    for (let y = -r; y <= r; y++) for (let x = -r; x <= r; x++) {
      if (x * x + y * y <= r * r && inB(cx + x, cy + y)) {
        const i = (cy + y) * MW + (cx + x);
        if (g[i] !== 'void') { plaza[i] = pVal; wat[i] = 0; wall[i] = 0; }
      }
    }
    circles.push({ x: cx * TILE, y: cy * TILE, r: Math.max(2, r - 1.4) * TILE, col });
  };
  const makeBridge = (x0, y0, x1, y1, style) => {
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      if (!inB(x, y)) continue;
      const i = y * MW + x;
      if (g[i] !== 'void') { wat[i] = 0; wall[i] = 0; bridge[i] = style; road[i] = 1; }
    }
    torches.push({ x: x0 * TILE + 16, y: y0 * TILE + 12 });
    torches.push({ x: x1 * TILE + 16, y: y0 * TILE + 12 });
    torches.push({ x: x0 * TILE + 16, y: y1 * TILE + 20 });
    torches.push({ x: x1 * TILE + 16, y: y1 * TILE + 20 });
  };

  // 1) คูน้ำ แม่น้ำ ธารลาวา และแนวชายฝั่งแบ่งโซน
  for (let y = 34; y <= 75; y++) for (let x = 36; x <= 38; x++) wat[y * MW + x] = 1; // คูน้ำหน้าป้อมปราการ
  for (let y = 34; y <= 75; y++) for (let x = 69; x <= 71; x++) wat[y * MW + x] = 1; // ลำน้ำแบ่งทุ่งหิน-หนองน้ำ
  for (let y = 3; y <= 52; y++) for (let x = 110; x <= 112; x++) wat[y * MW + x] = 3; // ธารลาวาแบ่งโซน 5
  for (let y = 53; y <= 106; y++) for (let x = 110; x <= 112; x++) wat[y * MW + x] = 1; // ร่องน้ำแบ่งโซน 6
  for (let x = 112; x <= 156; x++) for (let y = 52; y <= 53; y++) wat[y * MW + x] = 1; // ร่องน้ำแบ่งโซน 5-6

  // แหล่งน้ำ/ลาวาในแต่ละโซน
  for (let i = 0; i < 8; i++) blob(42 + ((R() * 62) | 0), 7 + ((R() * 20) | 0), 2 + ((R() * 2) | 0), 1); // แอ่งน้ำป่ามอส
  for (let i = 0; i < 14; i++) blob(75 + ((R() * 30) | 0), 39 + ((R() * 30) | 0), 2 + ((R() * 3) | 0), 1); // บึงหนองน้ำแม่หมอ
  for (let i = 0; i < 10; i++) blob(117 + ((R() * 32) | 0), 8 + ((R() * 38) | 0), 2 + ((R() * 2) | 0), 3); // บ่อลาวาลานเถ้าเพลิง
  for (let y = 53; y <= 106; y++)
    for (let x = 148 - ((Math.sin(y * .22) * 3) | 0); x <= 156; x++) wat[y * MW + x] = 1; // ทะเลห้วงลึกฝั่งตะวันออก

  // 2) กำแพงป้อมปราการกอธิค (Zone 0) และแนวรั้วเหล็กสุสาน (Zone 4)
  setRect(wall, 6, 40, 35, 41, 1); setRect(wall, 6, 68, 35, 69, 1);
  setRect(wall, 6, 40, 7, 69, 1);  setRect(wall, 34, 40, 35, 69, 1);
  setRect(wall, 36, 75, 69, 76, 2); // แนวรั้วเหล็กกั้นสุสานฝั่งใต้
  setRect(plaza, 9, 43, 32, 66, 1); // พื้นหินป้อมปราการ

  // 3) ลานวงเวทบอส (Rotunda Arena) ทุกโซน
  makeCirclePlaza(21, 55, 6, 1, '#e8c25a');  // ลานกลางป้อมปราการ
  makeCirclePlaza(53, 55, 8, 2, '#78c8ff');  // ลานวงเวทซากโบราณ (Zone 1)
  makeCirclePlaza(96, 18, 7, 2, '#5aff9a');  // ลานบอสป่ามอส (Zone 2)
  makeCirclePlaza(98, 54, 7, 2, '#b46bff');  // ลานบอสหนองน้ำ (Zone 3)
  makeCirclePlaza(98, 92, 7, 2, '#9ec8ff');  // ลานบอสสุสาน (Zone 4)
  makeCirclePlaza(140, 24, 7, 2, '#ff7a2a'); // ลานบอสเถ้าเพลิง (Zone 5)
  makeCirclePlaza(134, 86, 7, 2, '#4ad8ff'); // ลานบอสชายฝั่ง (Zone 6)
  makeCirclePlaza(17, 16, 7, 2, '#5ab8ff');  // ลานบอสซากวิหาร (Dungeon 7)
  makeCirclePlaza(17, 92, 7, 2, '#d060ff');  // ลานบอสห้วงเหวมังกร (Dungeon 8)
  // ห้องขังไร้กาลเวลา (Zone 9 · ตัดขาดจากโลกภายนอก)
  setRect(plaza, 13, 35, 22, 38, 2);
  setRect(wall, 12, 34, 23, 34, 2); setRect(wall, 12, 39, 23, 39, 2);
  setRect(wall, 12, 34, 12, 39, 2); setRect(wall, 23, 34, 23, 39, 2);
  circles.push({ x: 18 * TILE, y: 36.5 * TILE, r: 2.6 * TILE, col: '#38d8ff' });

  // 4) ถนนหลักตาม NAV_E และสะพานหิน/ออบซิเดียนเชื่อมทุกโซน
  for (const [i1, i2] of NAV_E) {
    const a = [NAV[i1].x / TILE, NAV[i1].y / TILE], b2 = [NAV[i2].x / TILE, NAV[i2].y / TILE];
    const n = Math.max(1, Math.hypot(b2[0] - a[0], b2[1] - a[1]) | 0);
    for (let k = 0; k <= n; k++) {
      const x = Math.round(a[0] + (b2[0] - a[0]) * k / n), y = Math.round(a[1] + (b2[1] - a[1]) * k / n);
      for (let d = -1; d <= 1; d++) for (let e = -1; e <= 1; e++) {
        if (!inB(x + e, y + d)) continue;
        const j = (y + d) * MW + (x + e);
        if (wat[j] !== 2) { road[j] = 1; wall[j] = 0; if (wat[j] === 1 || wat[j] === 3) wat[j] = 0; }
      }
    }
  }
  // ทางเดินภายในดันเจี้ยนจากประตูมิติสู่ลานบอส
  setRect(road, 16, 16, 18, 32, 1);
  setRect(road, 16, 76, 18, 92, 1);

  makeBridge(33, 53, 39, 57, 1);   // สะพานหน้าป้อมปราการ -> ลานวงเวท
  makeBridge(51, 32, 55, 36, 1);   // สะพานขึ้นป่ามอส
  makeBridge(68, 53, 72, 57, 1);   // สะพานเข้าหนองน้ำ
  makeBridge(51, 74, 55, 78, 1);   // ประตูทางลงสุสาน
  makeBridge(109, 18, 114, 22, 2); // สะพานออบซิเดียน -> ลานเถ้าเพลิง
  makeBridge(109, 54, 114, 58, 1); // สะพานกลาง -> ชายฝั่ง
  makeBridge(109, 89, 114, 93, 1); // สะพานใต้ -> ชายฝั่ง
  makeBridge(129, 50, 133, 55, 2); // สะพานเชื่อมลานเถ้า <-> ชายฝั่ง

  // รับประกันพื้นที่เดินรอบจุดเกิด, NPC, ประตูมิติ และจุดบอส
  clearCircle(TOWN_SPAWN.tx, TOWN_SPAWN.ty, 3);
  for (const n of NPCS) clearCircle(Math.round(n.tx), Math.round(n.ty), 2);
  for (const pt of PORTALS) { clearCircle(Math.round(pt.x), Math.round(pt.y), 2); clearCircle(Math.round(pt.to[0]), Math.round(pt.to[1]), 2); }
  for (const z of ZONES) if (z.bossPos) clearCircle(z.bossPos[0], z.bossPos[1], 4);

  // 5) แลนด์มาร์กสำคัญ (หอคอยป้อม, ประตูเหล็ก, เต็นท์กองหน้า, กองไฟ, ซาก Rotunda, โอเบลิสก์, ประภาคารมืด)
  for (const [tx, ty] of [[8, 42], [33, 42], [8, 67], [33, 67]]) deco.push({ k: 'tower', x: tx * TILE, y: ty * TILE, s: 1, v: 0 });
  deco.push({ k: 'gate', x: 34.5 * TILE, y: 55 * TILE, s: 1, v: 0 });
  for (const [tx, ty] of [[14, 49], [27, 48], [28, 62]]) deco.push({ k: 'tent', x: tx * TILE, y: ty * TILE, s: 1, v: 0 });
  deco.push({ k: 'campfire', x: 21 * TILE, y: 53.5 * TILE, s: 1, v: 0 });
  deco.push({ k: 'well', x: 16 * TILE, y: 62 * TILE, s: 1, v: 0 });
  for (const [tx, ty] of [[11, 52], [31, 52], [31, 58]]) deco.push({ k: 'banner', x: tx * TILE, y: ty * TILE, s: 1, v: 0 });
  // ซุ้มโค้งซากวิหารล้อมรอบ Rotunda (Zone 1)
  for (const [tx, ty] of [[47, 48], [53, 46], [59, 48]]) deco.push({ k: 'arch', x: tx * TILE, y: ty * TILE, s: 1.1, v: 1 });
  for (const [tx, ty] of [[46, 59], [60, 59]]) deco.push({ k: 'pillar', x: tx * TILE, y: ty * TILE, s: 1.1, v: 0 });
  // โอเบลิสก์ในป่า + ประภาคารชายฝั่งห้วงลึก + ไฟสามดวง (ตามคำเตือนลุงคราม)
  for (const [tx, ty] of [[43, 14], [64, 11], [82, 26]]) deco.push({ k: 'obelisk', x: tx * TILE, y: ty * TILE, s: 1, v: 1 });
  deco.push({ k: 'lighthouse', x: 145 * TILE, y: 72 * TILE, s: 1.15, v: 0 });
  for (let i = 0; i < 3; i++) torches.push({ x: (145 - i * 2) * TILE, y: (63 + i * 3) * TILE, eerie: 1 });

  // คบเพลิงรอบลานป้อมและลานวงเวท
  for (const [tx, ty] of [[16, 48], [26, 48], [16, 61], [26, 61], [47, 51], [59, 51], [47, 59], [59, 59]])
    torches.push({ x: tx * TILE, y: ty * TILE });

  // 6) ของตกแต่งธรรมชาติ + คบเพลิง + สมุนไพรตามโซน
  const kinds = {
    town: ['house', 'lamp', 'crate', 'banner', 'bush'],
    field: ['rock', 'deadtree', 'bush', 'ruin', 'obelisk', 'tree', 'stump', 'flowers'],
    forest: ['tree', 'tree', 'pine', 'deadtree', 'mushroom', 'rock', 'crystal', 'obelisk', 'log'],
    swamp: ['reed', 'deadtree', 'mushroom', 'bones', 'log', 'pillar', 'tree'],
    grave: ['grave', 'grave', 'cross', 'deadtree', 'pillar', 'ruin', 'arch', 'skullpile'],
    ash: ['spike', 'bones', 'pillar', 'rock', 'skullpile', 'crystal'],
    abyss: ['rock', 'coral', 'pillar', 'bones', 'crystal'],
    ruin: ['pillar', 'ruin', 'rock', 'skullpile', 'arch', 'crystal'],
    chasm: ['spike', 'bones', 'pillar', 'skullpile', 'rock', 'crystal'],
    jail: ['pillar', 'crystal'],
  };
  const nearImportant = (tx, ty) => {
    if (Math.hypot(tx - TOWN_SPAWN.tx, ty - TOWN_SPAWN.ty) < 4) return true;
    for (const n of NPCS) if (Math.hypot(tx - n.tx, ty - n.ty) < 3.2) return true;
    for (const pt of PORTALS) if (Math.hypot(tx - pt.x, ty - pt.y) < 3.5) return true;
    return false;
  };
  for (const z of ZONES) {
    if (z.jail) continue;
    const n = Math.round(z.w * z.h / (z.safe ? 40 : 11));
    for (let i = 0; i < n; i++) {
      const tx = z.x + 2 + ((R() * (z.w - 4)) | 0), ty = z.y + 2 + ((R() * (z.h - 4)) | 0);
      const j = ty * MW + tx;
      if (wat[j] || road[j] || wall[j] || plaza[j] || nearImportant(tx, ty)) continue;
      const k = kinds[z.ground][(R() * kinds[z.ground].length) | 0];
      deco.push({ k, x: tx * TILE + R() * 16, y: ty * TILE + R() * 16, s: .85 + R() * .4, v: R() });
    }
    if (!z.safe) {
      for (let i = 0; i < 6; i++) {
        const tx = z.x + 3 + ((R() * (z.w - 6)) | 0), ty = z.y + 3 + ((R() * (z.h - 6)) | 0);
        const j = ty * MW + tx;
        if (!wat[j] && !wall[j]) torches.push({ x: tx * TILE + 16, y: ty * TILE + 16 });
      }
      for (let i = 0; i < 12; i++) {
        const tx = z.x + 3 + ((R() * (z.w - 6)) | 0), ty = z.y + 3 + ((R() * (z.h - 6)) | 0);
        const j = ty * MW + tx;
        if (!wat[j] && !wall[j]) herbs.push({ x: tx * TILE + 16, y: ty * TILE + 16, k: R() < .65 ? 'herb_red' : 'herb_moon', zone: z.id, t: 0, mat: R() < .5 ? (R() < .5 ? 'wood' : 'ore') : null });
      }
    }
  }
  deco.sort((a, b) => a.y - b.y);
  MAP = { g, wat, road, bridge, plaza, wall, deco, torches, herbs, circles, noise: Array.from({ length: MW * MH }, () => R()) };
}
function blocked(x, y) { const tx = (x / TILE) | 0, ty = (y / TILE) | 0; if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return true; const i = ty * MW + tx, w = MAP.wat[i]; return w === 1 || w === 2 || w === 3 || (MAP.wall && MAP.wall[i] > 0); }

// พื้น ชังก์ และของตกแต่ง ย้ายไปวาดแบบพิกเซลอาร์ตละเอียดใน world.js
// ไอคอนรูน (สัญลักษณ์ใหม่ วาดตาม index)
function runeGlyph(c, idx, x, y, s) {
  c.save(); c.translate(x, y); c.fillStyle = '#6a6660'; c.beginPath(); c.moveTo(-s, -s * .7); c.lineTo(-s * .6, -s); c.lineTo(s * .7, -s * .9); c.lineTo(s, s * .5); c.lineTo(s * .4, s); c.lineTo(-s * .9, s * .8); c.closePath(); c.fill();
  c.strokeStyle = idx > 14 ? '#ffb84a' : idx > 8 ? '#e8d0a0' : '#2a2826'; c.lineWidth = Math.max(1.5, s / 6); c.beginPath(); const R = mulberry(idx * 97 + 13);
  let px0 = (R() - .5) * s, py0 = (R() - .5) * s; c.moveTo(px0, py0); for (let i = 0; i < 3 + (idx % 3); i++) { px0 = (R() - .5) * s * 1.2; py0 = (R() - .5) * s * 1.2; c.lineTo(px0, py0); } c.stroke(); c.restore();
}
