// ===== Phase 2 · ฉากโลก (World Design) =====
// พื้นและของตกแต่งวาดแบบพิกเซลอาร์ตที่ความละเอียดครึ่งหนึ่ง แล้วขยาย ×2 แบบไม่เบลอ
// (1 พิกเซลศิลป์ = 2 พิกเซลจอ เท่ากับสไปรต์ตัวละคร) · ทุกอย่างอบลงแคช วาดซ้ำได้เร็ว

const AP = 2, TP = TILE / AP; // พิกเซลจอต่อพิกเซลศิลป์ · พิกเซลศิลป์ต่อช่อง

// ---------- นอยส์ ----------
function hash2(x, y) { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) | 0; h = Math.imul(h ^ h >>> 13, 1274126177); return ((h ^ h >>> 16) >>> 0) / 4294967296; }
function vnoise(x, y) { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = hash2(xi, yi), b = hash2(xi + 1, yi), c = hash2(xi, yi + 1), d = hash2(xi + 1, yi + 1); return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v; }
function fbm(x, y) { return vnoise(x, y) * .6 + vnoise(x * 2.1 + 17, y * 2.1 + 9) * .3 + vnoise(x * 4.3 + 41, y * 4.3 + 3) * .1; }
function lerpHex(a, b, k) { const A = hexRgb(a), B = hexRgb(b); return 'rgb(' + A.map((v, i) => Math.round(v + (B[i] - v) * k)).join(',') + ')'; }
function pal3(arr, n) { n = clamp(n, 0, .999) * (arr.length - 1); const i = n | 0; return lerpHex(arr[i], arr[i + 1], n - i); }

// ---------- พิกเซลไพรมิทีฟ (ขอบคม ไม่มี anti-alias) ----------
function prect(g, x, y, w, h, c) { g.fillStyle = c; g.fillRect(x | 0, y | 0, w | 0, h | 0); }
function pdisc(g, cx, cy, r, c) { g.fillStyle = c; r = Math.round(r); for (let y = -r; y <= r; y++) { const w = Math.round(Math.sqrt(r * r - y * y)); g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); } }
function pell(g, cx, cy, rx, ry, c) { g.fillStyle = c; ry = Math.max(1, Math.round(ry)); for (let y = -ry; y <= ry; y++) { const w = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry))); g.fillRect(Math.round(cx) - w, Math.round(cy) + y, w * 2 + 1, 1); } }
function pline(g, x0, y0, x1, y1, c, w) { g.fillStyle = c; w = w || 1; const n = Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)) | 0 || 1; for (let i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (w - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (w - 1) / 2), w, w); }
function ppoly(g, pts, c) { g.fillStyle = c; g.beginPath(); g.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) g.lineTo(pts[i][0], pts[i][1]); g.closePath(); g.fill(); }

// ---------- พาเลตพื้นต่อโซน ----------
const GX = {
  town:   { base: ['#3b3a30', '#464336', '#504c3c'], blade: ['#2c3424', '#56663e', '#6e7e4a'], dens: 2, dirt: '#5a4c38', stone: ['#1c1a18', '#4a463e', '#625c50', '#7c7464'], cobble: 1, flowers: ['#e8d070', '#d87a9a'] },
  field:  { base: ['#33452a', '#3e5430', '#4c6036'], blade: ['#24321c', '#5a7a3a', '#7a9a4c'], dens: 5, dirt: '#5c4a32', stone: ['#1c1a18', '#4e4a40', '#686254', '#848070'], flowers: ['#e8d070', '#d87a9a', '#eae6ff', '#8ab0ff'] },
  forest: { base: ['#22392a', '#2b4832', '#355838'], blade: ['#14261a', '#3e6a3c', '#5a9450'], dens: 6, dirt: '#43362a', stone: ['#16181a', '#3c4440', '#56605a', '#707a72'], flowers: ['#c08aff', '#6ad8ff', '#ffd86a', '#ff8ab0'], moss: 1 },
  swamp:  { base: ['#25322a', '#2d3c2e', '#36462e'], blade: ['#18221a', '#4a5a2c', '#647438'], dens: 4, dirt: '#2e2a20', stone: ['#141614', '#363a30', '#4a5040', '#606850'], flowers: ['#a8ff6a', '#d8ff9a'], moss: 1 },
  grave:  { base: ['#2b2a30', '#33313a', '#3b3842'], blade: ['#1a1a1e', '#4a4a3e', '#626050'], dens: 3, dirt: '#3a3430', stone: ['#141218', '#3e3a46', '#57525f', '#716b7a'], cobble: 1, flowers: ['#c8c0ff'] },
  ash:    { base: ['#36241e', '#422c24', '#4e342a'], dens: 0, dirt: '#2a1a14', stone: ['#140c0a', '#3a2a24', '#52403a', '#6a564c'], crack: '#ff6a1a' },
  abyss:  { base: ['#1d2936', '#233244', '#2b3c50'], blade: ['#101a24', '#2a5a6a', '#3e8494'], dens: 2, dirt: '#1a2230', stone: ['#0e1218', '#2c3846', '#425264', '#5c6e82'], flowers: ['#5ad8ff'] },
  ruin:   { base: ['#2d2a33', '#35313b', '#3d3943'], blade: ['#1a1a1e', '#3e4a38', '#56624a'], dens: 2, dirt: '#33303a', stone: ['#121016', '#3a3644', '#524d5c', '#6c6676'], cobble: 1, flowers: ['#b46bff'] },
  chasm:  { base: ['#1b1420', '#231a29', '#2b2031'], dens: 0, dirt: '#160f1a', stone: ['#0c080e', '#2a2030', '#3e3246', '#56485e'], crack: '#b46bff' },
  jail:   { base: ['#111520', '#161b2a', '#1b2236'], dens: 0, dirt: '#0c1018', stone: ['#080a10', '#253048', '#344464', '#4a6088'], cobble: 1, crack: '#38d8ff' },
  void:   { base: ['#05040a', '#07060c', '#09070e'], dens: 0, stone: ['#000', '#111', '#222', '#333'] },
};
const isWat = w => w === 1, isLand = (i) => i >= 0 && i < MAP.wat.length && !MAP.wat[i];

// ---------- ชังก์พื้น (แคชที่ความละเอียดครึ่งหนึ่ง) ----------
const _chunks = new Map(); const CH = 16;
function chunk(cx, cy) {
  const k = cx + ',' + cy; let cv = _chunks.get(k); if (cv) { _chunks.delete(k); _chunks.set(k, cv); return cv; } // LRU
  cv = mkCanvas(CH * TP, CH * TP); const g = cv.getContext('2d');
  for (let y = 0; y < CH; y++) for (let x = 0; x < CH; x++) { const tx = cx * CH + x, ty = cy * CH + y; if (tx < MW && ty < MH) paintTile(g, tx, ty, x * TP, y * TP); }
  const cap = VIS.q >= 2 ? 48 : 32; while (_chunks.size >= cap) _chunks.delete(_chunks.keys().next().value);
  _chunks.set(k, cv); return cv;
}
function drawGround(c, camX, camY, W, H) {
  const S = CH * TILE, x0 = Math.floor(camX / S), y0 = Math.floor(camY / S), x1 = Math.floor((camX + W) / S), y1 = Math.floor((camY + H) / S);
  c.imageSmoothingEnabled = false;
  for (let cy = y0; cy <= y1; cy++) for (let cx = x0; cx <= x1; cx++) if (cx >= 0 && cy >= 0) c.drawImage(chunk(cx, cy), Math.round(cx * S - camX), Math.round(cy * S - camY), S, S);
}
function paintTile(g, tx, ty, X, Y) {
  const i = ty * MW + tx, gk = MAP.g[i], P = GX[gk] || GX.void, w = MAP.wat[i], R = mulberry(i * 2654435761);
  if (w === 2) return paintVoid(g, tx, ty, X, Y, i);
  // พื้นฐาน: นอยส์ระดับใหญ่ + จุดย่อย 4×4 ให้ผิวไม่เรียบ
  const n = fbm(tx * .11, ty * .11);
  for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) { const m = n + (hash2(tx * 4 + sx, ty * 4 + sy) - .5) * .22; prect(g, X + sx * 4, Y + sy * 4, 4, 4, pal3(P.base, m)); }
  for (let s = 0; s < 10; s++) { const r = R(); prect(g, X + R() * 16, Y + R() * 16, 1, 1, r > .5 ? 'rgba(255,255,255,.05)' : 'rgba(0,0,0,.12)'); }
  // หย่อมดิน
  if (P.dirt && fbm(tx * .23 + 50, ty * .23 + 7) > .64) for (let s = 0; s < 7; s++) pell(g, X + 2 + R() * 12, Y + 2 + R() * 12, 2 + R() * 2, 1 + R() * 1.5, rgba(P.dirt, .55));
  if (MAP.wall && MAP.wall[i]) paintWall(g, tx, ty, X, Y, i, MAP.wall[i], P, R);
  else if (MAP.bridge && MAP.bridge[i]) paintBridge(g, tx, ty, X, Y, i, MAP.bridge[i], R);
  else if (w === 1) paintWater(g, tx, ty, X, Y, i, R);
  else if (w === 3) paintLava(g, X, Y, R);
  else if (MAP.plaza && MAP.plaza[i]) paintPlaza(g, tx, ty, X, Y, i, MAP.plaza[i], P, R);
  else if (MAP.road[i]) paintRoad(g, tx, ty, X, Y, i, P, R);
  else paintClutter(g, tx, ty, X, Y, P, R, n);
}
function paintClutter(g, tx, ty, X, Y, P, R, n) {
  // กอหญ้า: โคนเข้ม ปลายสว่าง (ไล่ตามแสงจันทร์จากซ้ายบน)
  if (P.blade) { const dens = Math.round(P.dens * (.5 + fbm(tx * .2 + 3, ty * .2) * 1.1));
    for (let b = 0; b < dens; b++) { const bx = X + 1 + R() * 13, by = Y + 4 + R() * 11, h = 2 + (R() * 3 | 0);
      for (let j = -1; j <= 1; j++) { if (R() < .3) continue; const hh = h - Math.abs(j); prect(g, bx + j * 1.5, by - hh, 1, hh, P.blade[0]); prect(g, bx + j * 1.5 + (j < 0 ? -0 : 0), by - hh, 1, 1, P.blade[R() < .4 ? 2 : 1]); } } }
  // ดอกไม้เล็ก
  if (P.flowers && R() < .04 + (n > .6 ? .05 : 0)) { const c = P.flowers[(R() * P.flowers.length) | 0], fx = X + 3 + R() * 10, fy = Y + 4 + R() * 9;
    for (let f = 0; f < 3; f++) { const ax = fx + (R() - .5) * 6, ay = fy + (R() - .5) * 4; prect(g, ax, ay + 1, 1, 2, P.blade ? P.blade[1] : '#333'); prect(g, ax - 1, ay, 3, 1, c); prect(g, ax, ay - 1, 1, 3, c); prect(g, ax, ay, 1, 1, '#fff6c8'); } }
  // ก้อนกรวด
  if (R() < .18) { const px0 = X + R() * 13, py0 = Y + R() * 13; prect(g, px0, py0, 3, 2, P.stone[1]); prect(g, px0, py0, 2, 1, P.stone[3]); prect(g, px0, py0 + 2, 3, 1, 'rgba(0,0,0,.35)'); }
  // รอยแตกเรืองแสง (ลานเถ้า/เหว)
  if (P.crack && R() < .22) { let x = X + R() * 16, y = Y + R() * 16; for (let s = 0; s < 6; s++) { const nx = x + (R() - .5) * 6, ny = y + (R() - .3) * 4; pline(g, x, y, nx, ny, '#0a0406'); pline(g, x, y - 1, nx, ny - 1, rgba(P.crack, .35)); x = nx; y = ny; } }
  if (P.moss && R() < .05) pell(g, X + 8, Y + 8, 5, 3, 'rgba(90,140,70,.25)');
}
function nbrRoad(i, d) { const j = i + d; return j >= 0 && j < MAP.road.length && MAP.road[j]; }
function paintRoad(g, tx, ty, X, Y, i, P, R) {
  const S = P.stone, gk = MAP.g[i];
  // ดินอัด
  for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) prect(g, X + sx * 4, Y + sy * 4, 4, 4, lerpHex(P.dirt || '#4a3e30', '#2a2218', hash2(tx * 4 + sx + 99, ty * 4 + sy) * .35));
  if (P.cobble || gk === 'town') { // หินปูถนนเรียงสลับแถว
    for (let row = 0; row < 4; row++) { const off = (row + ty * 4) % 2 ? 3 : 0; for (let col = -1; col < 3; col++) { const sx = X + col * 6 + off, sy = Y + row * 4; if (sx + 5 <= X || sx >= X + 16) continue;
      const h = hash2(tx * 9 + col, ty * 7 + row), c = S[1 + (h * 2.3 | 0)] || S[2], x0 = Math.max(X, sx), x1 = Math.min(X + 16, sx + 5);
      prect(g, x0, sy, x1 - x0, 3, c); prect(g, x0, sy, x1 - x0, 1, shadeHex(c, .18)); prect(g, x0, sy + 3, x1 - x0, 1, S[0]); if (h > .8) prect(g, x0 + 1, sy + 1, 1, 1, 'rgba(90,130,70,.6)'); } }
  } else { // หินแผ่นวางเป็นช่วง ๆ แบบทางเดินในป่า
    if (R() < .75) { const sx = X + 2 + R() * 6, sy = Y + 2 + R() * 7, w = 6 + R() * 3, h = 4 + R() * 2; pell(g, sx + w / 2, sy + h / 2 + 1, w / 2, h / 2, 'rgba(0,0,0,.4)'); pell(g, sx + w / 2, sy + h / 2, w / 2, h / 2, S[2]); pell(g, sx + w / 2 - 1, sy + h / 2 - 1, w / 2 - 1.5, h / 2 - 1.2, S[3]); }
    for (let s = 0; s < 3; s++) prect(g, X + R() * 15, Y + R() * 15, 1, 1, S[R() < .5 ? 1 : 3]);
  }
  // ขอบทาง: หญ้ารุกเข้ามาเป็นปุ่ม ๆ + เส้นเงา
  const base = GX[gk] || GX.field, edge = (dx, dy, horiz) => { if (nbrRoad(i, dy * MW + dx)) return; const sh = 'rgba(0,0,0,.28)';
    for (let s = 0; s < 4; s++) { const t = s * 4 + 2 + (hash2(tx * 3 + s, ty * 5 + dx + dy * 2) - .5) * 2, r = 1.5 + hash2(tx + s, ty - s) * 2;
      const ex = horiz ? X + t : (dx < 0 ? X : X + 15), ey = horiz ? (dy < 0 ? Y : Y + 15) : Y + t; pdisc(g, ex, ey, r, pal3(base.base, .55)); }
    if (horiz) prect(g, X, dy < 0 ? Y + 3 : Y + 12, 16, 1, sh); else prect(g, dx < 0 ? X + 3 : X + 12, Y, 1, 16, sh); };
  edge(0, -1, 1); edge(0, 1, 1); edge(-1, 0, 0); edge(1, 0, 0);
}
function paintWater(g, tx, ty, X, Y, i, R) {
  const swamp = MAP.g[i] === 'swamp', deep = swamp ? '#122019' : '#0a1a30', mid = swamp ? '#1c3226' : '#12304e', lite = swamp ? '#2e4a34' : '#1e4a70';
  const land = d => { const j = i + d; return j >= 0 && j < MAP.wat.length && MAP.wat[j] !== 1 && MAP.wat[j] !== 2; };
  const U = land(-MW), D = land(MW), L = land(-1), Rr = land(1);
  for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) { let e = 0; if (U) e = Math.max(e, 1 - sy / 2.5); if (D) e = Math.max(e, 1 - (3 - sy) / 2.5); if (L) e = Math.max(e, 1 - sx / 2.5); if (Rr) e = Math.max(e, 1 - (3 - sx) / 2.5);
    prect(g, X + sx * 4, Y + sy * 4, 4, 4, e > 0 ? lerpHex(deep, lite, clamp(e, 0, 1) * .8) : lerpHex(deep, mid, hash2(tx * 4 + sx, ty * 4 + sy) * .5)); }
  // ประกายและคลื่นนิ่ง
  for (let s = 0; s < 2; s++) { const wx = X + R() * 12, wy = Y + 3 + R() * 10; prect(g, wx, wy, 3 + R() * 3, 1, rgba(swamp ? '#5a8a5a' : '#6ab0e0', .28)); }
  if (swamp && R() < .25) { const lx = X + 4 + R() * 8, ly = Y + 4 + R() * 8; pell(g, lx, ly, 3, 2, '#2e5a2a'); prect(g, lx, ly - 1, 2, 1, '#4a7a3a'); } // ใบบัว
  // ฟองคลื่นริมฝั่ง + ขอบดินเปียก
  const foam = 'rgba(200,230,255,.45)';
  if (U) { prect(g, X, Y, 16, 1, 'rgba(0,0,0,.45)'); for (let s = 0; s < 16; s += 2) if (hash2(tx * 16 + s, ty) > .35) prect(g, X + s, Y + 2, 2, 1, foam); }
  if (D) { for (let s = 0; s < 16; s += 2) if (hash2(tx * 16 + s, ty + 7) > .35) prect(g, X + s, Y + 13, 2, 1, foam); }
  if (L) for (let s = 0; s < 16; s += 2) if (hash2(tx, ty * 16 + s) > .4) prect(g, X + 1, Y + s, 1, 2, foam);
  if (Rr) for (let s = 0; s < 16; s += 2) if (hash2(tx + 3, ty * 16 + s) > .4) prect(g, X + 14, Y + s, 1, 2, foam);
}
function paintLava(g, X, Y, R) {
  for (let sy = 0; sy < 4; sy++) for (let sx = 0; sx < 4; sx++) prect(g, X + sx * 4, Y + sy * 4, 4, 4, lerpHex('#2a0a04', '#5a1406', R()));
  for (let s = 0; s < 3; s++) { let x = X + R() * 16, y = Y + R() * 16; for (let k = 0; k < 5; k++) { const nx = x + (R() - .5) * 7, ny = y + (R() - .5) * 5; pline(g, x, y, nx, ny, R() < .3 ? '#ffd04a' : '#ff5a12'); x = nx; y = ny; } }
}
function paintVoid(g, tx, ty, X, Y, i) {
  prect(g, X, Y, 16, 16, '#05040a'); if (hash2(tx, ty) > .93) prect(g, X + hash2(ty, tx) * 15, Y + hash2(tx + 1, ty) * 15, 1, 1, 'rgba(180,140,255,.35)');
  const up = i - MW; if (up < 0 || MAP.wat[up] === 2) return;
  // หน้าผา: ชั้นหินลาดลงไปในความมืด
  const S = (GX[MAP.g[up]] || GX.ruin).stone;
  for (let y = 0; y < 13; y++) { const k = y / 13; prect(g, X, Y + y, 16, 1, lerpHex(S[2], '#05040a', k)); }
  for (let s = 0; s < 4; s++) { const sx = X + hash2(tx * 4 + s, ty) * 14, sh = 3 + hash2(tx, ty * 4 + s) * 6; prect(g, sx, Y + 1, 1, sh, 'rgba(0,0,0,.45)'); }
  prect(g, X, Y, 16, 1, S[3]); prect(g, X, Y + 4, 16, 1, 'rgba(0,0,0,.3)'); prect(g, X, Y + 8, 16, 1, 'rgba(0,0,0,.3)');
}

function paintBridge(g, tx, ty, X, Y, i, style, R) {
  const S = style === 2 ? ['#120a14', '#2a1c28', '#3f2a38', '#684856'] : ['#18161a', '#484440', '#605a52', '#7d7568'];
  for (let row = 0; row < 4; row++) {
    const off = (row + ty * 4) % 2 ? 4 : 0;
    for (let col = -1; col < 3; col++) {
      const sx = X + col * 8 + off, sy = Y + row * 4;
      if (sx + 7 <= X || sx >= X + 16) continue;
      const x0 = Math.max(X, sx), x1 = Math.min(X + 16, sx + 7), h = hash2(tx * 7 + col, ty * 5 + row);
      const c = h > .6 ? S[2] : S[1];
      prect(g, x0, sy, x1 - x0, 3, c); prect(g, x0, sy, x1 - x0, 1, S[3]); prect(g, x0, sy + 3, x1 - x0, 1, S[0]);
    }
  }
  const nb = d => { const j = i + d; return j >= 0 && j < MAP.bridge.length && MAP.bridge[j] > 0; };
  const rail = style === 2 ? '#ff6a1a' : '#8d8474';
  if (!nb(-MW) && (i - MW >= 0 && (MAP.wat[i - MW] === 1 || MAP.wat[i - MW] === 3))) { prect(g, X, Y, 16, 3, S[0]); prect(g, X, Y, 16, 2, S[3]); for (let k = 0; k < 16; k += 4) prect(g, X + k, Y, 2, 1, rail); }
  if (!nb(MW) && (i + MW < MAP.wat.length && (MAP.wat[i + MW] === 1 || MAP.wat[i + MW] === 3))) { prect(g, X, Y + 13, 16, 3, S[0]); prect(g, X, Y + 13, 16, 2, S[2]); for (let k = 0; k < 16; k += 4) prect(g, X + k, Y + 13, 2, 1, rail); }
  if (!nb(-1) && (i - 1 >= 0 && (MAP.wat[i - 1] === 1 || MAP.wat[i - 1] === 3))) { prect(g, X, Y, 3, 16, S[0]); prect(g, X, Y, 2, 16, S[3]); }
  if (!nb(1) && (i + 1 < MAP.wat.length && (MAP.wat[i + 1] === 1 || MAP.wat[i + 1] === 3))) { prect(g, X + 13, Y, 3, 16, S[0]); prect(g, X + 14, Y, 2, 16, S[2]); }
}
function paintPlaza(g, tx, ty, X, Y, i, pType, P, R) {
  const S = pType === 2 ? ['#15131c', '#3c3a48', '#525062', '#6f6c82'] : P.stone;
  for (let sy = 0; sy < 2; sy++) for (let sx = 0; sx < 2; sx++) {
    const h = hash2(tx * 2 + sx, ty * 2 + sy), c = h > .55 ? S[2] : S[1];
    prect(g, X + sx * 8, Y + sy * 8, 8, 8, S[0]);
    prect(g, X + sx * 8 + 1, Y + sy * 8 + 1, 7, 7, c);
    prect(g, X + sx * 8 + 1, Y + sy * 8 + 1, 7, 1, S[3]);
    if (h > .82) prect(g, X + sx * 8 + 2, Y + sy * 8 + 2, 2, 1, pType === 2 ? 'rgba(130,200,255,.22)' : 'rgba(90,130,70,.35)');
  }
  if (R() < .25) pline(g, X + 3 + R() * 8, Y + 3 + R() * 8, X + 5 + R() * 8, Y + 6 + R() * 8, S[0]);
}
function paintWall(g, tx, ty, X, Y, i, wType, P, R) {
  if (wType === 2) { // รั้วเหล็กสุสาน
    prect(g, X, Y + 11, 16, 5, '#1a1820'); prect(g, X, Y + 11, 16, 2, '#4a4654');
    prect(g, X, Y + 4, 16, 2, '#0c0c10'); prect(g, X, Y + 9, 16, 2, '#0c0c10');
    for (let x = 1; x < 16; x += 4) { prect(g, X + x, Y + 1, 2, 12, '#14141c'); prect(g, X + x, Y + 1, 1, 11, '#4e5262'); prect(g, X + x, Y, 1, 2, '#8a92a8'); }
    return;
  }
  // กำแพงป้อมปราการกอธิค
  const S = ['#121016', '#333038', '#4b4752', '#6c6674'];
  prect(g, X, Y, 16, 16, S[0]);
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 4 : 0;
    for (let col = -1; col < 3; col++) {
      const sx = X + col * 8 + off, sy = Y + row * 4;
      if (sx + 7 <= X || sx >= X + 16) continue;
      const x0 = Math.max(X, sx), x1 = Math.min(X + 16, sx + 7), c = row === 0 ? S[3] : (hash2(tx * 5 + col, ty * 5 + row) > .5 ? S[2] : S[1]);
      prect(g, x0, sy, x1 - x0, 3, c);
    }
  }
  if ((tx + ty) % 2 === 0) prect(g, X + 2, Y, 5, 2, S[3]); // ใบเสมาเชิงเทิน
  prect(g, X, Y + 14, 16, 2, 'rgba(0,0,0,.55)');
}

// ---------- ของตกแต่ง (แคชเป็นสไปรต์ต่อชนิด/สี/ขนาด) ----------
const _decoCache = new Map();
const DECO_BOX = { // ขนาดกล่อง (พิกเซลศิลป์) + จุดเท้า
  tree: [72, 84, 36, 76], pine: [52, 80, 26, 74], deadtree: [56, 64, 28, 58], bush: [36, 26, 18, 22], rock: [36, 26, 18, 21], grass: [20, 16, 10, 14], reed: [22, 28, 11, 25], flowers: [22, 14, 11, 11],
  mushroom: [24, 20, 12, 17], crystal: [30, 36, 15, 32], grave: [26, 30, 13, 26], cross: [24, 38, 12, 34], pillar: [30, 62, 15, 56], ruin: [52, 36, 26, 31], arch: [64, 72, 32, 66],
  bones: [22, 10, 11, 7], skullpile: [28, 20, 14, 16], spike: [32, 34, 16, 30], coral: [24, 26, 12, 23], crate: [24, 24, 12, 20], well: [36, 44, 18, 38], lamp: [14, 44, 7, 41], house: [96, 86, 48, 76],
  log: [36, 16, 18, 12], stump: [22, 18, 11, 14],
  tower: [72, 112, 36, 102], gate: [64, 96, 32, 86], tent: [66, 54, 33, 46], campfire: [32, 26, 16, 20],
  obelisk: [34, 76, 17, 70], banner: [24, 52, 12, 48], lighthouse: [76, 136, 38, 126],
};
const DECO_LIGHT = { mushroom: ['#c070ff', 46, .55], crystal: ['#b46bff', 90, .8], lamp: ['#ffb84a', 150, .9], coral: ['#5ad8ff', 50, .55], spike: ['#ff6a1a', 60, .5], campfire: ['#ff8a2a', 165, .95], tower: ['#ff8828', 130, .72], gate: ['#ff8828', 150, .82], obelisk: ['#78c8ff', 105, .72], lighthouse: ['#58e0ff', 240, 1] };
const CRYSTAL_COL = { ash: ['#ff7a1f', '#ffd08a'], chasm: ['#c050ff', '#f0c8ff'], abyss: ['#3ad0ff', '#c8f4ff'] };
function decoGround(d) { const tx = (d.x / TILE) | 0, ty = (d.y / TILE) | 0; return (MAP.g[ty * MW + tx]) || 'field'; }
function decoKey(d) { if (d._k) return d._k; d._gr = decoGround(d); d._vq = (d.v * 4) | 0; d._sq = d.s < .97 ? 0 : d.s < 1.13 ? 1 : 2; return (d._k = d.k + '|' + d._gr + '|' + d._vq + '|' + d._sq); }
function decoSprite(d) {
  const key = decoKey(d); let c = _decoCache.get(key); if (c) return c;
  const B = DECO_BOX[d.k] || DECO_BOX.rock; c = mkCanvas(B[0], B[1]); const g = c.getContext('2d');
  g.translate(B[2], B[3]); paintDeco(g, d.k, d._gr, d._vq, [.85, 1, 1.15][d._sq], mulberry(key.length * 7919 + d._vq * 131 + d._sq * 17 + d.k.charCodeAt(0) * 3));
  _decoCache.set(key, c); return c;
}
function drawDeco(c, d, x, y) {
  const B = DECO_BOX[d.k] || DECO_BOX.rock, spr = decoSprite(d), dx = Math.round(x - B[2] * AP), dy = Math.round(y - B[3] * AP);
  // โปร่งเมื่อผู้เล่นเดินอยู่หลังต้นไม้/บ้าน
  let a = 1; if ((d.k === 'tree' || d.k === 'pine' || d.k === 'house' || d.k === 'arch' || d.k === 'tower' || d.k === 'gate' || d.k === 'tent' || d.k === 'lighthouse') && G.p) { const px = G.p.x - cam.x, py = G.p.y - cam.y; if (py < y - 6 && py > dy + 20 && Math.abs(px - x) < B[0] * .7) a = .5; }
  c.globalAlpha = a; c.drawImage(spr, dx, dy, B[0] * AP, B[1] * AP); c.globalAlpha = 1;
}
// โทนสีพุ่มไม้ตามโซน (เข้ม→สว่าง)
const LEAF = {
  town: ['#0c1a10', '#1a3420', '#26482a', '#386036', '#5a8a4a'], field: ['#0e1a0c', '#20381a', '#2e4e22', '#44682e', '#6a9040'],
  forest: ['#071a16', '#0f2e28', '#18463a', '#25604c', '#3e8a6c'], swamp: ['#0c140c', '#1c2a16', '#2a3c1e', '#3c5226', '#5a7034'],
  purple: ['#120822', '#24103e', '#3a1a5c', '#55287e', '#8050b0'], grave: ['#0e0c14', '#1e1c26', '#2c2a36', '#3c3a48', '#58566a'],
};
function canopy(g, blobs, L, R, s) {
  for (const [x, y, r] of blobs) pdisc(g, x * s, y * s, r * s + 1, L[0]);                    // เส้นขอบ
  for (const [x, y, r] of blobs) pdisc(g, x * s, y * s, r * s, L[1]);                        // เงาใต้พุ่ม
  for (const [x, y, r] of blobs) pdisc(g, x * s - 1.5, y * s - 2, r * s - 2, L[2]);           // ส่วนกลาง
  for (const [x, y, r] of blobs) pdisc(g, x * s - 3, y * s - 4.5, Math.max(1, r * s * .55), L[3]); // ด้านรับแสง
  for (const [x, y, r] of blobs) if (r > 7) pdisc(g, x * s - 4.5, y * s - 6.5, Math.max(1, r * s * .22), L[4]);
  // จุดใบไม้ (dither) ให้มีพื้นผิว
  for (const [x, y, r] of blobs) for (let k = 0; k < r * 1.6; k++) { const a = R() * 6.28, d = R() * r * s * .9, px0 = x * s + Math.cos(a) * d, py0 = y * s + Math.sin(a) * d; prect(g, px0, py0, 1, 1, Math.sin(a) < -.2 ? L[4] : L[0]); }
}
function paintDeco(g, k, gr, v, s, R) {
  const Sx = (GX[gr] || GX.field).stone, sh = (w, h, ox) => pell(g, ox || 3, 1, w, h, 'rgba(0,0,0,.38)');
  const L = gr === 'forest' && v === 3 ? LEAF.purple : LEAF[gr] || LEAF.field;
  switch (k) {
    case 'tree': {
      pell(g, 10, 0, 26 * s, 6 * s, 'rgba(0,0,0,.34)'); // เงายาวตกขวาล่าง
      const tw = 3 * s; // ลำต้น + ราก
      prect(g, -tw, -28 * s, tw * 2, 28 * s, '#2a1a12'); prect(g, -tw, -28 * s, tw * .8, 28 * s, '#3e2a1c'); prect(g, tw - 1, -28 * s, 1, 28 * s, '#160c08');
      pline(g, -tw, -2, -tw - 5, 0, '#2a1a12', 2); pline(g, tw, -2, tw + 5, 0, '#2a1a12', 2); pline(g, -1, -1, 1, 1, '#160c08');
      for (let i = 0; i < 4; i++) prect(g, -tw + 1 + R() * tw, -26 * s + R() * 22 * s, 1, 3, '#160c08');
      canopy(g, [[0, -44, 17], [-13, -36, 12], [13, -36, 12], [-7, -55, 11], [8, -54, 10], [0, -33, 11]], L, R, s);
      if (gr === 'forest' && v === 3) for (let i = 0; i < 5; i++) prect(g, (R() - .5) * 30 * s, -50 * s + R() * 24 * s, 1, 1, '#e0b0ff');
      break; }
    case 'pine': {
      pell(g, 8, 0, 18 * s, 5 * s, 'rgba(0,0,0,.34)'); prect(g, -2, -10 * s, 4, 10 * s, '#2a1a12');
      for (let t = 0; t < 4; t++) { const top = -70 * s + t * 13 * s, bot = top + 22 * s, half = (10 + t * 4) * s;
        ppoly(g, [[0, top - 1], [-half - 1, bot + 1], [half + 1, bot + 1]], L[0]); ppoly(g, [[0, top], [-half, bot], [half, bot]], L[2]);
        ppoly(g, [[0, top], [-half, bot], [-half * .15, bot]], L[3]); prect(g, -half, bot - 1, half * 2, 1, L[1]); for (let i = 0; i < 4; i++) prect(g, (R() - .7) * half, top + R() * 18 * s, 1, 1, L[4]); }
      break; }
    case 'deadtree': {
      pell(g, 8, 0, 18 * s, 4 * s, 'rgba(0,0,0,.32)'); const C = '#2e241c', C2 = '#4a3a2c';
      pline(g, 0, 0, 0, -30 * s, C, 4); pline(g, -1, 0, -1, -30 * s, C2, 1);
      const br = (x0, y0, x1, y1) => { pline(g, x0, y0, x1, y1, C, 2); pline(g, x1, y1, x1 + (x1 - x0) * .4, y1 - 5, C, 1); };
      br(0, -22 * s, -14 * s, -38 * s); br(0, -16 * s, 13 * s, -32 * s); br(0, -30 * s, 4 * s, -48 * s); br(-7 * s, -30 * s, -18 * s, -30 * s);
      break; }
    case 'bush': { sh(14 * s, 3); canopy(g, [[-6, -8, 7], [6, -8, 7], [0, -12, 8]], L, R, s); if (v > 1) for (let i = 0; i < 4; i++) prect(g, (R() - .5) * 18 * s, -14 + R() * 8, 2, 2, v === 3 ? '#b46bff' : '#c4303a'); break; }
    case 'rock': {
      sh(14 * s, 3.5, 4); const w = 13 * s, h = 12 * s;
      ppoly(g, [[-w - 1, 1], [-w * .7, -h * .7 - 1], [-w * .1, -h - 1], [w * .7, -h * .6], [w + 1, 1]], Sx[0]);
      ppoly(g, [[-w, 0], [-w * .7, -h * .7], [-w * .1, -h], [w * .7, -h * .6], [w, 0]], Sx[1]);
      ppoly(g, [[-w * .7, -h * .7], [-w * .1, -h], [w * .5, -h * .62], [w * .05, -h * .35], [-w * .6, -h * .3]], Sx[2]);
      ppoly(g, [[-w * .6, -h * .72], [-w * .1, -h * .95], [-w * .05, -h * .7]], Sx[3]);
      if (GX[gr] && GX[gr].moss) { pell(g, -2, -h * .82, w * .55, 2, '#2e5a2a'); prect(g, -w * .4, -h * .9, w * .4, 1, '#4f8a3e'); }
      pline(g, w * .15, -h * .55, w * .35, -h * .15, Sx[0]); break; }
    case 'grass': for (let i = -3; i <= 3; i++) { const h = 8 + R() * 6, x = i * 2; pline(g, x, 0, x + i * .8, -h, L[2]); prect(g, x + i * .8, -h, 1, 2, L[4]); } break;
    case 'reed': for (let i = -3; i <= 3; i++) { const h = 14 + R() * 8, x = i * 2.2; pline(g, x, 0, x + i * .6, -h, '#3a4a2a'); if (i % 2 === 0) { prect(g, x + i * .6 - 1, -h - 4, 3, 6, '#4a3020'); prect(g, x + i * .6 - 1, -h - 4, 1, 6, '#6a4a30'); } } break;
    case 'flowers': { const cols = (GX[gr] || GX.field).flowers || ['#e8d070']; for (let i = 0; i < 6; i++) { const x = (R() - .5) * 16, y = -R() * 6, c = cols[(R() * cols.length) | 0]; pline(g, x, 0, x, y, '#3a5a2a'); prect(g, x - 1, y - 1, 3, 1, c); prect(g, x, y - 2, 1, 3, c); prect(g, x, y - 1, 1, 1, '#fff6c8'); } break; }
    case 'mushroom': { const c = v > 1 ? ['#4a1a6a', '#7a2aa8', '#b46bff'] : ['#5a1010', '#a82a2a', '#e85a4a'];
      for (const [x, sc] of [[-4, .7], [3, 1], [8, .6]]) { prect(g, x - 1, -6 * sc, 3, 6 * sc, '#d8cfc0'); prect(g, x + 1, -6 * sc, 1, 6 * sc, '#a89a88');
        pell(g, x, -6 * sc - 1, 6 * sc, 3.5 * sc, c[0]); pell(g, x, -6 * sc - 2, 5.5 * sc, 3 * sc, c[1]); pell(g, x - 1.5, -6 * sc - 3, 2.5 * sc, 1.2 * sc, c[2]); prect(g, x + 1, -6 * sc - 2, 1, 1, '#fff'); } break; }
    case 'crystal': { const [c1, c2] = CRYSTAL_COL[gr] || ['#9a4aff', '#e8c8ff']; pell(g, 0, 0, 12, 3, 'rgba(0,0,0,.4)');
      for (const [x, h, w, lean] of [[-6, 16, 4, -3], [5, 13, 4, 3], [0, 26, 5, 0], [-2, 10, 3, -6]]) { const hh = h * s;
        ppoly(g, [[x - w, 0], [x - w + lean * .3, -hh * .75], [x + lean, -hh], [x + w + lean * .3, -hh * .75], [x + w, 0]], shadeHex(c1, -.45));
        ppoly(g, [[x - w + 1, 0], [x - w + 1 + lean * .3, -hh * .72], [x + lean, -hh + 1], [x + lean * .5, 0]], c1);
        pline(g, x - w + 2 + lean * .2, -hh * .6, x + lean - .5, -hh + 2, c2); } break; }
    case 'grave': { sh(11, 3);
      ppoly(g, [[-8, 0], [-8, -15], [-6, -20], [0, -22], [6, -20], [8, -15], [8, 0]], Sx[0]); ppoly(g, [[-7, 0], [-7, -15], [-5, -19], [0, -21], [5, -19], [7, -15], [7, 0]], Sx[2]);
      prect(g, -7, -15, 3, 15, Sx[3]); prect(g, -4, -14, 8, 1, Sx[0]); prect(g, -1, -18, 2, 9, Sx[1]); prect(g, -3, -16, 6, 1, Sx[1]);
      if (v > 1) pline(g, 3, -10, 5, -3, Sx[0]); prect(g, -9, -1, 18, 2, '#2a2420'); for (let i = 0; i < 5; i++) prect(g, -8 + R() * 16, -3 - R() * 3, 1, 3, '#3a4a2a'); break; }
    case 'cross': sh(10, 3); prect(g, -3, -32, 6, 32, Sx[0]); prect(g, -10, -26, 20, 6, Sx[0]); prect(g, -2, -31, 4, 31, Sx[2]); prect(g, -9, -25, 18, 4, Sx[2]); prect(g, -2, -31, 1, 31, Sx[3]); prect(g, -9, -25, 18, 1, Sx[3]); prect(g, -1, -24, 2, 2, Sx[1]); break;
    case 'pillar': { sh(14, 4, 5); const broken = v > 1, top = broken ? -40 + v * 4 : -52;
      prect(g, -9, -4, 18, 4, Sx[0]); prect(g, -8, -4, 16, 3, Sx[2]); prect(g, -6, top, 12, top * -1 - 4, Sx[0]); prect(g, -5, top, 10, -top - 4, Sx[2]); prect(g, -5, top, 3, -top - 4, Sx[3]);
      for (let y = top + 6; y < -6; y += 9) prect(g, -5, y, 10, 1, Sx[1]); prect(g, 2, top, 1, -top - 4, Sx[1]);
      if (!broken) { prect(g, -9, top - 5, 18, 5, Sx[0]); prect(g, -8, top - 4, 16, 3, Sx[2]); prect(g, -8, top - 4, 16, 1, Sx[3]); }
      else { for (let x = -5; x < 5; x++) prect(g, x, top - R() * 3, 1, 3, Sx[2]); }
      pline(g, 1, top + 8, -2, top + 18, Sx[0]); if (gr !== 'ash' && gr !== 'chasm') { pell(g, -3, top + 1, 4, 1.5, '#2e5a2a'); for (let i = 0; i < 3; i++) prect(g, -5 + R() * 4, top + 2, 1, 2 + R() * 6, '#3a6a2e'); } break; }
    case 'ruin': { sh(24, 4, 4); // ผนังอิฐพัง
      const blocks = [[-24, -26, 14, 26], [-10, -16, 12, 16], [4, -30, 16, 30], [-24, -26, 6, 4]];
      for (const [x, y, w, h] of blocks) { prect(g, x - 1, y - 1, w + 2, h + 1, Sx[0]); prect(g, x, y, w, h, Sx[2]); prect(g, x, y, w, 1, Sx[3]); prect(g, x + w - 1, y, 1, h, Sx[1]);
        for (let yy = y + 4; yy < 0; yy += 5) { prect(g, x, yy, w, 1, Sx[1]); for (let xx = x + ((yy / 5 | 0) % 2 ? 3 : 6); xx < x + w; xx += 7) prect(g, xx, yy - 4, 1, 4, Sx[1]); } }
      for (let i = 0; i < 4; i++) prect(g, -20 + R() * 40, -1, 3, 1, Sx[1]); pell(g, 12, -30, 6, 1.5, '#2e5a2a'); for (let i = 0; i < 3; i++) prect(g, 6 + R() * 10, -29, 1, 3 + R() * 7, '#3a6a2e'); break; }
    case 'arch': { pell(g, 6, 0, 30, 5, 'rgba(0,0,0,.36)'); // ซุ้มประตูหินพัง (แบบภาพอ้างอิง)
      const col = (x, top) => { prect(g, x - 1, top - 1, 12, -top + 1, Sx[0]); prect(g, x, top, 10, -top, Sx[2]); prect(g, x, top, 3, -top, Sx[3]); for (let y = top + 7; y < 0; y += 8) prect(g, x, y, 10, 1, Sx[1]); };
      col(-28, -50); col(18, -38);
      for (let a = 0; a <= 9; a++) { if (v > 1 && a > 6) break; const t = Math.PI * (1 - a / 9), x = Math.cos(t) * 23 - 0, y = -50 - Math.sin(t) * 18; prect(g, x - 4, y - 4, 9, 8, Sx[0]); prect(g, x - 3, y - 3, 7, 6, Sx[2]); prect(g, x - 3, y - 3, 7, 1, Sx[3]); }
      prect(g, -30, -2, 14, 2, Sx[1]); for (let i = 0; i < 6; i++) prect(g, -28 + R() * 50, -60 + R() * 12, 1, 4 + R() * 10, '#2f5a2a'); pell(g, -22, -52, 7, 2, '#2e5a2a'); break; }
    case 'bones': prect(g, -8, -2, 12, 2, '#c8c0a8'); prect(g, -8, -2, 12, 1, '#e8e0c8'); prect(g, -9, -3, 2, 4, '#c8c0a8'); prect(g, 3, -3, 2, 4, '#c8c0a8'); pdisc(g, 7, -3, 3, '#d8d0b8'); prect(g, 6, -4, 1, 1, '#1a1010'); prect(g, 8, -4, 1, 1, '#1a1010'); break;
    case 'skullpile': sh(13, 3); for (const [x, y] of [[-8, -4], [0, -4], [8, -4], [-4, -10], [4, -10]]) { pdisc(g, x, y, 4, '#8a8270'); pdisc(g, x - .5, y - .5, 3.5, '#d8d0b8'); prect(g, x - 2, y - 1, 2, 2, '#1a1010'); prect(g, x + 1, y - 1, 2, 2, '#1a1010'); prect(g, x - 1, y + 2, 3, 1, '#6a6050'); } break;
    case 'spike': sh(14, 3); for (const [x, h] of [[-8, 18], [0, 28], [8, 14]]) { ppoly(g, [[x - 5, 0], [x, -h], [x + 5, 0]], '#1a0e0c'); ppoly(g, [[x - 4, 0], [x, -h + 2], [x - 1, 0]], '#3a2420'); pline(g, x, -h * .5, x, -3, '#ff6a1a'); } break;
    case 'coral': { const c = v > 1 ? '#c86bff' : '#2a8aa8'; pline(g, 0, 0, 0, -14, c, 2); pline(g, 0, -8, -7, -18, c, 2); pline(g, 0, -11, 7, -20, c, 2); pline(g, -7, -18, -9, -22, c, 1); for (const [x, y] of [[-9, -22], [7, -20], [0, -15]]) prect(g, x - 1, y - 1, 3, 3, '#8ff0ff'); break; }
    case 'crate': sh(10, 3); prect(g, -9, -16, 18, 16, '#2a1a0c'); prect(g, -8, -15, 16, 14, '#6a4626'); prect(g, -8, -15, 16, 1, '#8a6038'); prect(g, -8, -9, 16, 1, '#3a2410'); pline(g, -7, -14, 6, -2, '#3a2410'); prect(g, -8, -15, 1, 14, '#8a6038'); break;
    case 'well': sh(16, 4); prect(g, -15, -12, 30, 12, Sx[0]); prect(g, -14, -11, 28, 10, Sx[2]); for (let x = -14; x < 14; x += 5) prect(g, x, -11, 1, 10, Sx[1]); prect(g, -14, -11, 28, 1, Sx[3]); prect(g, -11, -12, 22, 3, '#06080e');
      prect(g, -14, -36, 3, 25, '#3a2a1a'); prect(g, 11, -36, 3, 25, '#3a2a1a'); ppoly(g, [[-18, -34], [0, -44], [18, -34]], '#4a2420'); ppoly(g, [[-18, -34], [0, -44], [0, -40]], '#6a3428'); prect(g, -1, -34, 2, 14, '#8a7a5a'); prect(g, -3, -22, 6, 4, '#5a4a30'); break;
    case 'lamp': prect(g, -1, -36, 3, 36, '#18181c'); prect(g, -1, -36, 1, 36, '#3a3a42'); prect(g, -4, -2, 9, 2, '#18181c'); prect(g, -4, -42, 9, 7, '#18181c'); prect(g, -3, -41, 7, 5, '#ffcf5a'); prect(g, -2, -40, 2, 3, '#fff3c0'); ppoly(g, [[-5, -42], [0, -46], [5, -42]], '#18181c'); break;
    case 'house': { pell(g, 6, 2, 46, 6, 'rgba(0,0,0,.4)');
      prect(g, -36, -40, 72, 42, '#1c1418'); prect(g, -35, -39, 70, 40, '#3c3236'); for (let y = -36; y < 0; y += 5) for (let x = -35 + ((y / 5 | 0) % 2 ? 0 : 4); x < 35; x += 9) prect(g, x, y, 8, 1, '#2e2629');
      prect(g, -35, -39, 3, 40, '#4c4046'); ppoly(g, [[-44, -36], [0, -72], [44, -36]], '#140c0c'); ppoly(g, [[-41, -37], [0, -69], [41, -37]], '#3a1c18'); ppoly(g, [[-41, -37], [0, -69], [0, -60], [-30, -37]], '#56291f');
      for (let y = -64; y < -37; y += 4) prect(g, -((y + 70) * 1.15), y, (y + 70) * 2.3, 1, 'rgba(0,0,0,.25)');
      prect(g, -7, -22, 14, 22, '#120a08'); prect(g, -6, -21, 12, 21, '#3a2414'); prect(g, 3, -12, 2, 2, '#d8b050');
      for (const wx of [-26, 16]) { prect(g, wx - 1, -31, 12, 11, '#120a08'); prect(g, wx, -30, 10, 9, '#ffb84a'); prect(g, wx, -30, 10, 3, '#ffe08a'); prect(g, wx + 4, -30, 1, 9, '#3a2414'); prect(g, wx, -26, 10, 1, '#3a2414'); }
      prect(g, 22, -64, 7, 16, '#2a2224'); prect(g, 21, -66, 9, 3, '#1a1416'); break; }
    case 'log': sh(16, 3); prect(g, -16, -8, 30, 8, '#2a1a10'); prect(g, -15, -7, 28, 6, '#4a3020'); prect(g, -15, -7, 28, 1, '#6a4a30'); pell(g, 14, -4, 3, 4, '#2a1a10'); pell(g, 14, -4, 2, 3, '#8a6a48'); prect(g, 14, -4, 1, 1, '#4a3020'); for (let i = 0; i < 3; i++) prect(g, -12 + R() * 22, -8, 3, 1, '#3a6a2e'); break;
    case 'stump': sh(9, 3); prect(g, -7, -9, 14, 9, '#2a1a10'); prect(g, -6, -9, 12, 9, '#4a3020'); prect(g, -6, -9, 3, 9, '#5a3a26'); pell(g, 0, -9, 6, 2, '#8a6a48'); pell(g, 0, -9, 3, 1, '#6a4a30'); pline(g, -7, -1, -10, 0, '#2a1a10', 2); pline(g, 7, -1, 10, 0, '#2a1a10', 2); break;
    case 'tower': { pell(g, 8, 2, 32, 7, 'rgba(0,0,0,.44)');
      prect(g, -22, -84, 44, 84, '#121018'); prect(g, -20, -82, 40, 81, '#44404a'); prect(g, -20, -82, 10, 81, '#5e5966'); prect(g, 12, -82, 8, 81, '#2d2a34');
      for (let y = -76; y < 0; y += 7) prect(g, -20, y, 40, 1, '#26232c');
      prect(g, -26, -92, 52, 10, '#121018'); prect(g, -24, -90, 48, 8, '#5a5562');
      for (let x = -24; x <= 18; x += 10) { prect(g, x, -98, 7, 8, '#121018'); prect(g, x + 1, -97, 5, 6, '#6e6878'); }
      prect(g, -5, -54, 10, 16, '#0c0a10'); prect(g, -3, -52, 6, 12, '#ffb040'); prect(g, -3, -24, 6, 12, '#0c0a10');
      pell(g, 0, -96, 6, 3, '#ff7a1a'); pell(g, 0, -98, 3, 2, '#ffe88a'); break; }
    case 'gate': { pell(g, 6, 2, 30, 6, 'rgba(0,0,0,.42)');
      prect(g, -26, -74, 52, 74, '#141218'); prect(g, -24, -72, 48, 71, '#4a4650'); prect(g, -24, -72, 10, 71, '#645f6c');
      for (let y = -66; y < 0; y += 7) prect(g, -24, y, 48, 1, '#28252e');
      for (let x = -24; x <= 16; x += 10) { prect(g, x, -80, 7, 8, '#141218'); prect(g, x + 1, -79, 5, 6, '#6f6978'); }
      prect(g, -13, -44, 26, 44, '#09070c'); pdisc(g, 0, -44, 13, '#09070c');
      for (let x = -10; x <= 10; x += 5) prect(g, x, -52, 1, 24, '#36343e');
      prect(g, -13, -40, 26, 2, '#36343e'); prect(g, -13, -32, 26, 2, '#36343e');
      for (const bx of [-18, 18]) { prect(g, bx - 2, -46, 4, 8, '#261a14'); pell(g, bx, -48, 4, 3, '#ff8020'); pell(g, bx, -49, 2, 2, '#ffe890'); } break; }
    case 'tent': { pell(g, 4, 2, 28, 6, 'rgba(0,0,0,.38)');
      ppoly(g, [[-26, 0], [-18, -32], [0, -40], [18, -32], [26, 0]], '#1c1512');
      ppoly(g, [[-24, -1], [-16, -30], [0, -38], [16, -30], [24, -1]], '#6a5b48');
      ppoly(g, [[-24, -1], [-16, -30], [0, -38], [0, -1]], '#82715a');
      ppoly(g, [[-6, -1], [0, -24], [6, -1]], '#1a120e');
      pline(g, 0, -42, 0, -36, '#3a2414', 2); prect(g, 1, -42, 7, 4, '#8a2222'); break; }
    case 'campfire': { pell(g, 0, 1, 13, 5, 'rgba(0,0,0,.45)');
      for (let a = 0; a < 8; a++) { const ang = a * Math.PI / 4; pdisc(g, Math.cos(ang) * 9, Math.sin(ang) * 4, 2.6, '#4c4844'); pdisc(g, Math.cos(ang) * 9 - .5, Math.sin(ang) * 4 - .5, 1.4, '#7a746c'); }
      pline(g, -6, 1, 6, -3, '#3a2212', 2); pline(g, -6, -3, 6, 1, '#3a2212', 2);
      pell(g, 0, -4, 6, 7, '#ff6814'); pell(g, 0, -6, 4, 5, '#ffb830'); pell(g, 0, -7, 2, 3, '#fff4b0'); break; }
    case 'obelisk': { sh(13, 4, 4);
      ppoly(g, [[-10, 0], [-8, -56], [0, -68], [8, -56], [10, 0]], '#121218');
      ppoly(g, [[-8, -1], [-6, -55], [0, -65], [6, -55], [8, -1]], '#3f444e');
      ppoly(g, [[-8, -1], [-6, -55], [0, -65], [0, -1]], '#5a6270');
      for (let y = -50; y <= -14; y += 9) prect(g, -2, y, 4, 3, '#68d0ff');
      prect(g, -1, -54, 2, 42, 'rgba(120,220,255,.45)'); break; }
    case 'banner': { sh(7, 2, 2);
      prect(g, -1, -46, 2, 46, '#222026'); prect(g, -8, -42, 16, 2, '#5a4a2a');
      ppoly(g, [[-7, -40], [7, -40], [7, -14], [0, -8], [-7, -14]], '#18080a');
      ppoly(g, [[-6, -39], [6, -39], [6, -15], [0, -10], [-6, -15]], '#7c1a20');
      prect(g, -1, -35, 2, 16, '#e8c25a'); prect(g, -4, -29, 8, 2, '#e8c25a'); break; }
    case 'lighthouse': { pell(g, 10, 2, 34, 8, 'rgba(0,0,0,.48)');
      ppoly(g, [[-24, 0], [-16, -92], [16, -92], [24, 0]], '#101218');
      ppoly(g, [[-22, -1], [-14, -90], [14, -90], [22, -1]], '#3a4250');
      ppoly(g, [[-22, -1], [-14, -90], [0, -90], [0, -1]], '#525e70');
      for (let y = -82; y < 0; y += 9) prect(g, -18, y, 36, 1, '#1c222c');
      prect(g, -19, -98, 38, 7, '#181e28'); prect(g, -17, -97, 34, 5, '#5a667a');
      prect(g, -11, -116, 22, 18, '#141a24'); prect(g, -8, -114, 16, 14, '#58e0ff'); prect(g, -4, -112, 8, 10, '#e6ffff');
      ppoly(g, [[-16, -116], [0, -126], [16, -116]], '#1a202c'); break; }
  }
}
// แหล่งแสงจากของตกแต่ง (คำนวณครั้งเดียว)
function worldLights() {
  if (MAP.lights) return MAP.lights; MAP.lights = [];
  for (const d of MAP.deco) { const L = DECO_LIGHT[d.k]; if (!L) continue; const gr = decoGround(d); let col = L[0];
    if (d.k === 'crystal') col = (CRYSTAL_COL[gr] || ['#9a4aff'])[0]; if (d.k === 'mushroom' && d.v <= .5) col = '#ff5a4a';
    MAP.lights.push({ x: d.x, y: d.y - (d.k === 'lighthouse' ? 215 : d.k === 'tower' ? 190 : d.k === 'gate' ? 96 : d.k === 'obelisk' ? 76 : d.k === 'lamp' ? 80 : d.k === 'crystal' ? 26 : 10), c: col, r: L[1], a: L[2], f: d.v * 9 }); }
  return MAP.lights;
}

// ---------- คบเพลิง (เสาหิน + เปลวไฟเคลื่อนไหว) ----------
const TORCH_SPR = (() => { const c = mkCanvas(20, 40), g = c.getContext('2d'); g.translate(10, 38);
  pell(g, 3, 0, 8, 2, 'rgba(0,0,0,.4)'); prect(g, -4, -4, 8, 4, '#1c1a20'); prect(g, -2, -26, 4, 24, '#1c1a20'); prect(g, -2, -26, 1, 24, '#3e3a44');
  prect(g, -6, -31, 12, 5, '#1c1a20'); prect(g, -5, -30, 10, 3, '#3a2a22'); prect(g, -5, -30, 10, 1, '#5a463a'); return c; })();
function drawTorch(t) {
  const x = Math.round(t.x - cam.x), y = Math.round(t.y - cam.y); ctx.drawImage(TORCH_SPR, x - 20, y - 76, 40, 80);
  const f = Math.sin(G.t * 14 + t.x) * 2, c1 = t.eerie ? '#5ad8ff' : '#ff7a1a', c2 = t.eerie ? '#e8ffff' : '#ffe07a';
  ctx.globalCompositeOperation = 'lighter'; glow(ctx, c1, x, y - 66, 26, .5);
  ctx.fillStyle = c1; ctx.beginPath(); ctx.ellipse(x, y - 68 - f * .5, 6, 11 + f, 0, 0, 7); ctx.fill(); ctx.fillStyle = c2; ctx.beginPath(); ctx.ellipse(x, y - 65, 3, 6, 0, 0, 7); ctx.fill();
  ctx.globalCompositeOperation = 'source-over';
}

// ---------- น้ำ/ลาวาเคลื่อนไหว (วาดทับเฉพาะช่องที่มองเห็น) ----------
function drawWaterAnim() {
  if (VIS.q < 1) return; const x0 = Math.max(0, (cam.x / TILE) | 0), y0 = Math.max(0, (cam.y / TILE) | 0), x1 = Math.min(MW - 1, ((cam.x + W) / TILE) | 0), y1 = Math.min(MH - 1, ((cam.y + H) / TILE) | 0), t = G.t;
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) { const w = MAP.wat[ty * MW + tx]; if (w !== 1 && w !== 3) continue;
    const X = tx * TILE - cam.x, Y = ty * TILE - cam.y, h = hash2(tx, ty);
    if (w === 1) { const k = (t * .6 + h) % 1, a = Math.sin(k * Math.PI) * .22; ctx.fillStyle = `rgba(140,200,255,${a})`; ctx.fillRect(Math.round(X + h * 18 + k * 8), Math.round(Y + 8 + h * 16), 8, 2); }
    else { const a = .1 + Math.sin(t * 2.5 + h * 9) * .08; ctx.fillStyle = `rgba(255,110,20,${a})`; ctx.fillRect(X, Y, TILE, TILE); } }
  ctx.restore();
}

// ---------- บรรยากาศ: หมอก ลำแสงจันทร์ ฝุ่นลอย ----------
const FOG_TEX = (() => { const S = 256, c = mkCanvas(S, S), g = c.getContext('2d'), R = mulberry(77);
  for (let i = 0; i < 46; i++) { const x = R() * S, y = R() * S, r = 20 + R() * 46; for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) { const gr = g.createRadialGradient(x + ox, y + oy, 0, x + ox, y + oy, r); gr.addColorStop(0, 'rgba(200,210,235,.16)'); gr.addColorStop(1, 'rgba(200,210,235,0)'); g.fillStyle = gr; g.fillRect(x + ox - r, y + oy - r, r * 2, r * 2); } }
  return c; })();
const RAY_SPR = (() => { const c = mkCanvas(64, 512), g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 64, 0);
  gr.addColorStop(0, 'rgba(190,205,255,0)'); gr.addColorStop(.5, 'rgba(190,205,255,1)'); gr.addColorStop(1, 'rgba(190,205,255,0)'); g.fillStyle = gr; g.fillRect(0, 0, 64, 512);
  g.globalCompositeOperation = 'destination-in'; const v = g.createLinearGradient(0, 0, 0, 512); v.addColorStop(0, 'rgba(0,0,0,1)'); v.addColorStop(.7, 'rgba(0,0,0,.35)'); v.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = v; g.fillRect(0, 0, 64, 512); return c; })();
let _fogPat = null;
function drawAtmosphere() {
  const Z = VIS.ZONE[G.zone ? G.zone.ground : 'field'] || VIS.ZONE.field, t = G.t;
  if (VIS.q >= 1 && Z.rays > 0) { // ลำแสงจันทร์เฉียงจากซ้ายบน (เลื่อนช้ากว่ากล้อง)
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    for (let i = 0; i < 5; i++) { const bx = ((i * 331 - cam.x * .25) % (W + 500) + W + 500) % (W + 500) - 250, a = (.045 + Math.sin(t * .4 + i * 1.7) * .02) * Z.rays;
      ctx.globalAlpha = a; ctx.setTransform(1, 0, -.42, 1, bx, -40); ctx.drawImage(RAY_SPR, 0, 0, 70 + (i % 3) * 40, H * .95); }
    ctx.restore(); }
  if (Z.fog > 0) { // หมอก 2 ชั้นเลื่อนต่างความเร็ว
    if (!_fogPat) _fogPat = ctx.createPattern(FOG_TEX, 'repeat');
    const layers = VIS.q >= 2 ? 2 : VIS.q >= 1 ? 1 : 0;
    for (let l = 0; l < layers; l++) { const sp = l ? 14 : 7, par = l ? .9 : .6, ox = -(cam.x * par + t * sp) % 256, oy = -(cam.y * par + t * sp * .3) % 256;
      ctx.save(); ctx.globalAlpha = Math.min(.9, Z.fog * (l ? .45 : .55)); ctx.translate(ox - 256, oy - 256); ctx.scale(l ? 2.2 : 1.6, l ? 2.2 : 1.6); ctx.fillStyle = _fogPat; ctx.fillRect(0, 0, (W + 512) / 1.6, (H + 512) / 1.6); ctx.restore(); }
    // หมอกพื้นหนาขึ้นที่ขอบล่างจอ
    const g = ctx.createLinearGradient(0, H * .55, 0, H); g.addColorStop(0, 'rgba(150,160,190,0)'); g.addColorStop(1, `rgba(150,160,190,${.08 * Z.fog})`); ctx.fillStyle = g; ctx.fillRect(0, H * .55, W, H * .45); }
  drawMotes(Z, t);
}
const MOTES = [];
function drawMotes(Z, t) {
  const n = [0, 24, 50][VIS.q]; while (MOTES.length < n) MOTES.push({ x: Math.random() * W, y: Math.random() * H, p: Math.random() * 9, s: .5 + Math.random() }); MOTES.length = Math.min(MOTES.length, n);
  const C = { firefly: ['#d8ff6a', 1], spore: ['#8affc8', .8], wisp: ['#b8c8ff', 1.2], ember: ['#ff8a2a', 1] }[Z.mote] || ['#d8ff6a', 1];
  ctx.save(); ctx.globalCompositeOperation = 'lighter';
  for (const m of MOTES) { const rise = Z.mote === 'ember' ? 30 : 6; m.x += Math.sin(t * .7 + m.p) * .3 * m.s; m.y -= rise * m.s / 60; if (m.y < -10) { m.y = H + 10; m.x = Math.random() * W; }
    const sx = ((m.x - cam.x * .15 * m.s) % W + W) % W, blink = Z.mote === 'firefly' ? Math.max(0, Math.sin(t * 2 * m.s + m.p)) : .7;
    if (blink < .05) continue; glow(ctx, C[0], sx, m.y, 7 * C[1] * m.s, .55 * blink); ctx.fillStyle = C[0]; ctx.globalAlpha = blink; ctx.fillRect(Math.round(sx), Math.round(m.y), 2, 2); ctx.globalAlpha = 1; }
  ctx.restore();
}

// ---------- วงเวทประจำลานบอสและจุดเกิด (New Gothic Map) ----------
function drawMapCircles() {
  if (!MAP || !MAP.circles) return;
  for (const c of MAP.circles) {
    const x = c.x - cam.x, y = c.y - cam.y;
    if (x < -c.r - 40 || x > W + c.r + 40 || y < -c.r - 40 || y > H + c.r + 40) continue;
    const pulse = .32 + Math.sin(G.t * 2 + c.x * .01) * .08;
    if (typeof drawRuneCircle === 'function') drawRuneCircle(x, y, c.r * .78, c.col, pulse, G.t * .18);
  }
}
