// ===== 3D Real-time Skill VFX Engine (Three.js Overlay) =====
// รองรับ: slash, nova, pillar, burst, proj, heal, buff, hit, mark, ring (ครบทุกธาตุ)

const FX3D = (() => {
  let renderer, scene, camera, active = false;
  let lastT = 0;
  const effects = [];
  const projMeshes = new Map();
  const seenSfx = new WeakSet();
  const seenFx = new WeakSet();

  // สีประจำธาตุ (รองรับครบ 10 ธาตุจาก fx.json)
  const EL_HEX = {
    phys: 0xffe4b5, fire: 0xff5a1f, cold: 0x4fd8ff, bolt: 0xffe84a,
    arcane: 0xc266ff, holy: 0xfff3a8, shadow: 0x7c3aed, poison: 0x4ade80,
    wind: 0x7df9ff, blood: 0xdc2626
  };

  // แคช Geometry เพื่อความลื่นไหล 60 FPS
  const GEO = {};
  function initGeo() {
    GEO.sphere = new THREE.SphereGeometry(1, 14, 10);
    GEO.ico = new THREE.IcosahedronGeometry(1, 0);
    GEO.octa = new THREE.OctahedronGeometry(1, 0);
    GEO.torus = new THREE.TorusGeometry(1, 0.12, 10, 32);
    GEO.torusThin = new THREE.TorusGeometry(1, 0.045, 8, 36);
    GEO.slashArc = new THREE.TorusGeometry(1, 0.16, 8, 24, Math.PI * 1.15);
    GEO.cyl = new THREE.CylinderGeometry(0.85, 1.0, 1, 16, 1, true);
    GEO.cone = new THREE.ConeGeometry(0.55, 2.2, 10);
    GEO.hex = new THREE.CylinderGeometry(1, 1, 1.6, 6, 1, true);
  }

  function init() {
    if (typeof THREE === 'undefined') {
      console.warn('[FX3D] ไม่พบ Three.js — ใช้เอฟเฟกต์ 2D เดิมแทน');
      return false;
    }
    try {
      renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true, powerPreference: 'high-performance' });
      renderer.setSize(W, H, false);
      renderer.setPixelRatio(1);
      renderer.setClearColor(0x000000, 0);

      scene = new THREE.Scene();
      // กล้อง Orthographic ตรงกับพิกัดหน้าจอ 1280x720 พอดี
      camera = new THREE.OrthographicCamera(-W / 2, W / 2, H / 2, -H / 2, -1000, 1000);
      camera.position.set(0, 0, 500);
      camera.lookAt(0, 0, 0);

      initGeo();
      active = true;
      return true;
    } catch (e) {
      console.warn('[FX3D] WebGL ไม่พร้อมใช้งาน:', e);
      return false;
    }
  }

  // แปลงพิกัดโลก 2D (wx, wy) -> พิกัด 3D บนจอ
  function to3D(wx, wy, z = 0) {
    return { x: (wx - cam.x) - W / 2, y: H / 2 - (wy - cam.y), z };
  }

  function parseColor(colOrEl) {
    if (typeof colOrEl === 'number') return colOrEl;
    if (EL_HEX[colOrEl]) return EL_HEX[colOrEl];
    if (typeof colOrEl === 'string' && colOrEl.startsWith('#')) {
      return parseInt(colOrEl.slice(1), 16);
    }
    return 0xc266ff;
  }

  function addMat(color, opacity = 0.9, wireframe = false) {
    return new THREE.MeshBasicMaterial({
      color,
      transparent: true,
      opacity,
      wireframe,
      side: THREE.DoubleSide,
      blending: THREE.AdditiveBlending,
      depthWrite: false
    });
  }

  // ===== ตัวสร้างเอฟเฟกต์ 3D แต่ละประเภท =====
  function spawn(type, wx, wy, opts = {}) {
    if (!active) return;
    const col = parseColor(opts.el || opts.c || 'arcane');
    const scale = opts.s || 1;
    const angle = opts.a || 0;
    const grp = new THREE.Group();
    const parts = [];
    let life = opts.life || 0.55;

    if (type === 'slash') {
      life = opts.life || 0.32;
      const m1 = new THREE.Mesh(GEO.slashArc, addMat(col, 0.95));
      m1.scale.set(48 * scale, 48 * scale, 22 * scale);
      const m2 = new THREE.Mesh(GEO.slashArc, addMat(0xffffff, 0.9));
      m2.scale.set(42 * scale, 42 * scale, 10 * scale);
      grp.add(m1, m2);
      grp.rotation.set(0.55, 0, -angle - 0.6);
      parts.push({ m1, m2 });
    }
    else if (type === 'nova' || type === 'ring') {
      life = opts.life || 0.65;
      const r = (opts.r || 85) * scale;
      const ring1 = new THREE.Mesh(GEO.torus, addMat(col, 0.95));
      ring1.rotation.x = Math.PI * 0.36;
      const ring2 = new THREE.Mesh(GEO.torusThin, addMat(0xffffff, 0.85));
      ring2.rotation.x = Math.PI * 0.36;
      const dome = new THREE.Mesh(GEO.sphere, addMat(col, 0.32, true));
      grp.add(ring1, ring2, dome);
      const shards = [];
      const cnt = VIS.q >= 2 ? 12 : 6;
      for (let i = 0; i < cnt; i++) {
        const sh = new THREE.Mesh(GEO.octa, addMat(col, 0.9));
        sh.scale.setScalar(6 * scale);
        sh.userData.ang = (i / cnt) * Math.PI * 2;
        grp.add(sh);
        shards.push(sh);
      }
      parts.push({ ring1, ring2, dome, shards, r });
    }
    else if (type === 'pillar') {
      life = opts.life || 0.85;
      const h = 240 * scale, r = 34 * scale;
      const beam = new THREE.Mesh(GEO.cyl, addMat(col, 0.75));
      beam.scale.set(r, h, r);
      beam.position.y = h * 0.45;
      const core = new THREE.Mesh(GEO.cyl, addMat(0xffffff, 0.9));
      core.scale.set(r * 0.4, h, r * 0.4);
      core.position.y = h * 0.45;
      const base = new THREE.Mesh(GEO.torus, addMat(col, 0.95));
      base.rotation.x = Math.PI * 0.38;
      base.scale.setScalar(r * 1.4);
      const helix = new THREE.Mesh(GEO.torusThin, addMat(0xffffff, 0.8));
      helix.rotation.x = Math.PI * 0.38;
      helix.scale.setScalar(r * 1.25);
      grp.add(beam, core, base, helix);
      parts.push({ beam, core, base, helix, h, r });
    }
    else if (type === 'burst' || type === 'boom') {
      life = opts.life || 0.55;
      const r = (opts.r || 65) * scale;
      const core = new THREE.Mesh(GEO.ico, addMat(col, 0.9));
      const wire = new THREE.Mesh(GEO.ico, addMat(0xffffff, 0.75, true));
      const shock = new THREE.Mesh(GEO.torus, addMat(col, 0.9));
      shock.rotation.x = Math.PI * 0.38;
      grp.add(core, wire, shock);
      const frags = [];
      const cnt = VIS.q >= 2 ? 10 : 5;
      for (let i = 0; i < cnt; i++) {
        const f = new THREE.Mesh(GEO.octa, addMat(i % 2 ? col : 0xffffff, 0.95));
        f.scale.setScalar(5 * scale);
        f.userData.vx = (Math.random() - 0.5) * r * 3.5;
        f.userData.vy = (Math.random() - 0.3) * r * 3.2;
        f.userData.vz = (Math.random() - 0.5) * r * 2.5;
        grp.add(f);
        frags.push(f);
      }
      parts.push({ core, wire, shock, frags, r });
    }
    else if (type === 'heal') {
      life = opts.life || 0.95;
      const base = new THREE.Mesh(GEO.torusThin, addMat(col, 0.85));
      base.rotation.x = Math.PI * 0.38;
      base.scale.setScalar(42 * scale);
      grp.add(base);
      const motes = [];
      const cnt = VIS.q >= 2 ? 14 : 8;
      for (let i = 0; i < cnt; i++) {
        const m = new THREE.Mesh(GEO.octa, addMat(i % 2 ? col : 0xffffff, 0.95));
        m.scale.setScalar(5 * scale);
        m.userData.ang = (i / cnt) * Math.PI * 2;
        m.userData.spd = 2.5 + Math.random() * 2;
        m.userData.r = (24 + Math.random() * 20) * scale;
        grp.add(m);
        motes.push(m);
      }
      parts.push({ base, motes, scale });
    }
    else if (type === 'buff') {
      life = opts.life || 0.9;
      const shield = new THREE.Mesh(GEO.hex, addMat(col, 0.5, true));
      shield.scale.set(36 * scale, 56 * scale, 36 * scale);
      shield.position.y = 26 * scale;
      const r1 = new THREE.Mesh(GEO.torusThin, addMat(col, 0.95));
      r1.rotation.x = Math.PI * 0.38;
      r1.scale.setScalar(40 * scale);
      const r2 = new THREE.Mesh(GEO.torusThin, addMat(0xffffff, 0.85));
      r2.rotation.x = Math.PI * 0.38;
      r2.scale.setScalar(30 * scale);
      grp.add(shield, r1, r2);
      parts.push({ shield, r1, r2, scale });
    }
    else { // hit / default
      life = opts.life || 0.25;
      const flash = new THREE.Mesh(GEO.octa, addMat(0xffffff, 0.95));
      const ring = new THREE.Mesh(GEO.torusThin, addMat(col, 0.9));
      ring.rotation.set(Math.random(), Math.random(), 0);
      grp.add(flash, ring);
      parts.push({ flash, ring, scale });
    }

    scene.add(grp);
    effects.push({ type, wx, wy, t: 0, life, grp, parts, scale, angle });
  }

  // ===== ซิงค์กระสุน (G.proj) เป็นโมเดล 3D แบบเรียลไทม์ =====
  function syncProjectiles(dt) {
    const alive = new Set();
    for (const b of G.proj) {
      alive.add(b);
      let entry = projMeshes.get(b);
      if (!entry) {
        const col = parseColor(b.el || (typeof EL_COLOR !== 'undefined' && EL_COLOR[b.el]) || 'arcane');
        const r = (b.r || 8) * 1.15;
        const grp = new THREE.Group();
        const core = new THREE.Mesh(GEO.ico, addMat(0xffffff, 0.95));
        core.scale.setScalar(r * 0.75);
        const aura = new THREE.Mesh(GEO.torusThin, addMat(col, 0.9));
        aura.scale.setScalar(r * 1.35);
        const tail = new THREE.Mesh(GEO.cone, addMat(col, 0.65));
        tail.scale.set(r * 0.9, r * 1.8, r * 0.9);
        tail.rotation.z = Math.PI / 2;
        tail.position.x = -r * 1.4;
        grp.add(core, aura, tail);
        scene.add(grp);
        entry = { grp, core, aura };
        projMeshes.set(b, entry);
      }
      const p = to3D(b.x, b.y, 40);
      entry.grp.position.set(p.x, p.y, p.z);
      const ang = Math.atan2(-(b.vy || 0), b.vx || 1);
      entry.grp.rotation.z = ang;
      entry.core.rotation.x += dt * 10;
      entry.core.rotation.y += dt * 12;
      entry.aura.rotation.x += dt * 8;
    }
    for (const [b, entry] of projMeshes) {
      if (!alive.has(b)) {
        scene.remove(entry.grp);
        entry.grp.traverse(o => { if (o.material) o.material.dispose(); });
        projMeshes.delete(b);
      }
    }
  }

  // ===== ดึงเอฟเฟกต์จาก G.sfx และ G.fx ของเกมมาสร้างเป็น 3D อัตโนมัติ =====
  function syncGameLists() {
    if (G.sfx) {
      for (const f of G.sfx) {
        if (seenSfx.has(f)) continue;
        seenSfx.add(f);
        const key = String(f.k || f.id || f.name || 'burst_arcane');
        const [type, el] = key.includes('_') ? key.split('_') : [key, f.el || 'arcane'];
        spawn(type, f.x, f.y, { el, s: f.s || 1, a: f.a || 0 });
      }
    }
    if (G.fx) {
      for (const f of G.fx) {
        if (seenFx.has(f)) continue;
        seenFx.add(f);
        if (f.k === 'boom') spawn('burst', f.x, f.y, { c: f.c, r: f.r || 60, life: f.life || 0.5 });
        else if (f.k === 'ring') spawn('nova', f.x, f.y, { c: f.c, r: 75, life: f.life || 0.55 });
        else if (f.k === 'slash') spawn('slash', f.x, f.y, { c: f.c, a: f.a || 0, life: f.life || 0.3 });
      }
    }
  }

  // ===== อัปเดตแอนิเมชัน 3D และวาดลงบน Canvas 2D =====
  function render(targetCtx) {
    if (!active) return;
    const now = performance.now() / 1000;
    const dt = Math.min(0.05, lastT ? now - lastT : 1 / 60);
    lastT = now;

    syncGameLists();
    syncProjectiles(dt);

    for (let i = effects.length - 1; i >= 0; i--) {
      const e = effects[i];
      e.t += dt;
      const k = e.t / e.life;
      if (k >= 1) {
        scene.remove(e.grp);
        e.grp.traverse(o => { if (o.material) o.material.dispose(); });
        effects.splice(i, 1);
        continue;
      }
      const pos = to3D(e.wx, e.wy, 20);
      e.grp.position.set(pos.x, pos.y, pos.z);
      const fade = 1 - k;
      const d = e.parts[0];

      if (e.type === 'slash') {
        e.grp.rotation.z = -e.angle - 1.1 + k * 2.4;
        d.m1.material.opacity = fade * 0.95;
        d.m2.material.opacity = fade * 0.9;
      } else if (e.type === 'nova' || e.type === 'ring') {
        const curR = d.r * (0.2 + k * 0.95);
        d.ring1.scale.setScalar(curR);
        d.ring2.scale.setScalar(curR * 0.72);
        d.dome.scale.setScalar(curR * 0.65);
        d.dome.rotation.y += dt * 3;
        d.ring1.material.opacity = fade * 0.95;
        d.ring2.material.opacity = fade * 0.8;
        d.dome.material.opacity = fade * 0.3;
        for (const sh of d.shards) {
          const a = sh.userData.ang + k * 2.5;
          sh.position.set(Math.cos(a) * curR, Math.sin(a) * curR * 0.45 + Math.sin(k * Math.PI) * 28, Math.sin(a) * curR * 0.3);
          sh.rotation.x += dt * 8; sh.rotation.y += dt * 6;
          sh.material.opacity = fade;
        }
      } else if (e.type === 'pillar') {
        const w = (k < 0.2 ? k / 0.2 : fade / 0.8);
        d.beam.scale.x = d.beam.scale.z = d.r * (0.5 + w * 0.7);
        d.core.scale.x = d.core.scale.z = d.r * 0.45 * w;
        d.beam.rotation.y += dt * 5;
        d.base.rotation.z += dt * 4;
        d.helix.position.y = k * d.h * 0.85;
        d.helix.rotation.z -= dt * 7;
        d.beam.material.opacity = fade * 0.75;
        d.core.material.opacity = fade * 0.9;
        d.base.material.opacity = fade * 0.9;
        d.helix.material.opacity = fade * 0.85;
      } else if (e.type === 'burst' || e.type === 'boom') {
        const s = d.r * (0.3 + Math.sin(k * Math.PI * 0.7) * 0.85);
        d.core.scale.setScalar(s * 0.55);
        d.wire.scale.setScalar(s * 0.85);
        d.wire.rotation.x += dt * 6; d.wire.rotation.y += dt * 5;
        d.shock.scale.setScalar(d.r * (0.2 + k * 1.1));
        d.core.material.opacity = fade * 0.9;
        d.wire.material.opacity = fade * 0.75;
        d.shock.material.opacity = fade * 0.9;
        for (const f of d.frags) {
          f.position.x += f.userData.vx * dt;
          f.position.y += f.userData.vy * dt;
          f.position.z += f.userData.vz * dt;
          f.userData.vy -= 180 * dt;
          f.rotation.x += dt * 9; f.rotation.y += dt * 7;
          f.material.opacity = fade;
        }
      } else if (e.type === 'heal') {
        d.base.rotation.z += dt * 2.5;
        d.base.material.opacity = Math.sin(k * Math.PI) * 0.85;
        for (const m of d.motes) {
          const a = m.userData.ang + e.t * m.userData.spd;
          m.position.set(Math.cos(a) * m.userData.r, k * 95 * d.scale, Math.sin(a) * m.userData.r);
          m.rotation.y += dt * 5;
          m.material.opacity = Math.sin(k * Math.PI);
        }
      } else if (e.type === 'buff') {
        d.shield.rotation.y += dt * 3.5;
        d.r1.position.y = k * 70 * d.scale;
        d.r2.position.y = (1 - k) * 60 * d.scale;
        d.shield.material.opacity = Math.sin(k * Math.PI) * 0.55;
        d.r1.material.opacity = fade * 0.9;
        d.r2.material.opacity = fade * 0.8;
      } else {
        const sc = (18 + k * 36) * d.scale;
        d.flash.scale.setScalar(sc * 0.5 * fade);
        d.ring.scale.setScalar(sc);
        d.flash.material.opacity = fade;
        d.ring.material.opacity = fade * 0.9;
      }
    }

    renderer.render(scene, camera);
    targetCtx.save();
    targetCtx.globalCompositeOperation = 'source-over';
    targetCtx.drawImage(renderer.domElement, 0, 0);
    targetCtx.restore();
  }

  return { init, spawn, render, get active() { return active; } };
})();
