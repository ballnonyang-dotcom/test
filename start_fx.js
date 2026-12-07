/* หน้าเข้าเกมใหม่: ฉากประภาคารพิกเซล + เคาน์เตอร์ออนไลน์ (ไม่แตะลอจิกล็อกอินใน main.js) */
(function () {
  const cv = document.getElementById('startCanvas'); if (!cv) return;
  const W = 240, H = 135; cv.width = W; cv.height = H; const c = cv.getContext('2d'); c.imageSmoothingEnabled = false;
  const stars = Array.from({ length: 46 }, (_, i) => ({ x: (i * 53) % W, y: (i * 29) % 70, p: i * 1.7 }));
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  let t = 0;
  function frame() {
    if (document.getElementById('start').hidden) return; // หยุดวาดเมื่อเข้าเกมแล้ว
    t += reduce ? 0 : 0.03;
    c.fillStyle = '#07060d'; c.fillRect(0, 0, W, 50);
    c.fillStyle = '#0d0a18'; c.fillRect(0, 50, W, 24);
    c.fillStyle = '#16102a'; c.fillRect(0, 74, W, 8);
    stars.forEach(s => { if (Math.sin(t * 2 + s.p) > -0.3) { c.fillStyle = '#e8dcc0'; c.fillRect(s.x, s.y, 1, 1); } });
    c.fillStyle = '#d8c890'; c.fillRect(24, 14, 12, 12); c.fillStyle = '#07060d'; c.fillRect(29, 14, 8, 9); // จันทร์เสี้ยว
    // ทะเล
    for (let y = 82; y < H; y += 4) { c.fillStyle = (y / 4) % 2 ? '#0b1020' : '#0e1428'; c.fillRect(0, y, W, 4); }
    c.fillStyle = '#2a3a66';
    for (let i = 0; i < 26; i++) { const x = (i * 23 + Math.floor(t * 12 * (1 + (i % 3) * .4))) % W, y = 86 + (i * 7) % 44; c.fillRect(x, y, 6, 1); }
    // เกาะหิน + ประภาคาร
    c.fillStyle = '#1a1620'; c.fillRect(150, 100, 70, 10); c.fillRect(158, 94, 54, 7); c.fillRect(168, 90, 34, 5);
    const lx = 178, ly = 40;
    c.fillStyle = '#2c2630'; c.fillRect(lx, ly + 14, 14, 42); c.fillRect(lx - 2, ly + 30, 18, 26);
    c.fillStyle = '#6a2a24'; c.fillRect(lx, ly + 26, 14, 4); c.fillRect(lx - 2, ly + 42, 18, 4);
    c.fillStyle = '#1a1620'; c.fillRect(lx - 3, ly + 10, 20, 4); c.fillRect(lx + 1, ly + 2, 12, 8);
    c.fillStyle = '#4a3a2a'; c.fillRect(lx + 3, ly - 2, 8, 4);
    // ลำแสงกวาด
    const ang = Math.sin(t * .8) * 0.55, cx = lx + 7, cy = ly + 6, dir = Math.cos(t * .4) > 0 ? 1 : -1;
    const g = c.createLinearGradient(cx, cy, cx - dir * 170, cy + ang * 60);
    g.addColorStop(0, 'rgba(255,230,150,.55)'); g.addColorStop(1, 'rgba(255,230,150,0)');
    c.fillStyle = g; c.beginPath(); c.moveTo(cx, cy - 2); c.lineTo(cx - dir * 170, cy + ang * 60 - 26); c.lineTo(cx - dir * 170, cy + ang * 60 + 26); c.lineTo(cx, cy + 2); c.fill();
    c.fillStyle = '#ffe9a0'; c.fillRect(lx + 4, ly + 3, 6, 5);
    // ผีหิ่งห้อยวิญญาณ
    for (let i = 0; i < 7; i++) { const x = (i * 41 + t * 8 * (i % 2 ? 1 : -1) + 400) % W, y = 100 + Math.sin(t * 2 + i) * 6 - i * 3; c.fillStyle = i % 2 ? '#b48cff' : '#7ad8ff'; c.fillRect(Math.floor(x), Math.floor(y), 2, 2); }
    requestAnimationFrame(frame);
  }
  frame();
  // เคาน์เตอร์ผู้เล่น: ใช้จำนวนจริงจากเซิร์ฟเวอร์เมื่อมี ไม่มีก็แสดง "—"
  setInterval(() => {
    const el = document.getElementById('onlineCounter'); if (!el) return;
    el.textContent = (typeof NET !== 'undefined' && NET.online && NET.onlineList && NET.onlineList.length) ? NET.onlineList.length : (typeof NET !== 'undefined' && NET.online ? '1+' : '—');
  }, 2000);
})();
