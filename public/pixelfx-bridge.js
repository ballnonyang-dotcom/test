// ===== PIXELFX Bridge · เชื่อมเอฟเฟกต์จาก pixelfx-main (244 เอฟเฟกต์) เข้ากับ Dark Lighthouse Online =====
import { effects } from "./pixelfx/fx/index.js";
import { createFrame, clearFrame, createFx, composite } from "./pixelfx/core/index.js";

// พาเลตสีเข้ม→สว่างสำหรับแต่ละธาตุในเกม
const EL_PALETTE = {
  phys:   ["#3a342c", "#7a6e5c", "#c8bba0", "#efe6d0", "#ffffff"],
  fire:   ["#3a0c08", "#9e2408", "#e85c12", "#ffb432", "#fff6cc"],
  cold:   ["#0a2444", "#1c5ea8", "#58b8f8", "#b8ecff", "#ffffff"],
  bolt:   ["#1e124a", "#5838c8", "#a484ff", "#dcd0ff", "#ffffff"],
  arcane: ["#220842", "#681ca8", "#b24dff", "#e4b2ff", "#ffffff"],
  holy:   ["#422a08", "#a87414", "#f2c646", "#fff0a8", "#ffffff"],
  wind:   ["#0c3424", "#24865a", "#68e8a4", "#c6ffe0", "#ffffff"],
  shadow: ["#100820", "#381c68", "#7444c8", "#ba9aff", "#efe6ff"],
  blood:  ["#2a0408", "#7a0c18", "#d41c2c", "#ff6874", "#ffd8dc"],
  poison: ["#142c08", "#3c7c14", "#7ccf2c", "#c6ff78", "#f2ffd6"],
};

const HEX_TO_EL = {
  "#e8dcc0": "phys", "#ff7a1f": "fire", "#8fd8ff": "cold", "#c9b3ff": "bolt",
  "#b24dff": "arcane", "#ffe07a": "holy", "#7dffb0": "wind", "#7a5cff": "shadow",
  "#ff2a3a": "blood", "#7ccf2c": "poison",
};

// ค่าเริ่มต้นตามชนิดเอฟเฟกต์ (สำหรับสกิลสุ่ม, มอนสเตอร์, บอส, เหตุการณ์ทั่วไป)
const KIND_DEFAULT = {
  hit: "impacts/hit-spark",
  slash: "melee/sword-slash",
  burst: "explosions/small-explosion",
  nova: "arcane/mana-burst",
  pillar: "fire/flame-pillar",
  heal: "holy/heal",
  buff: "arcane/rune-circle",
  proj: "fire/fireball",
  meteor: "fire/meteor",
};

// ค่าเริ่มต้นแยกตามชนิด + ธาตุ
const EL_KIND_DEFAULT = {
  nova: {
    fire: "fire/fire-ring", cold: "ice/frost-nova", bolt: "lightning/thunderclap",
    holy: "holy/sunburst", shadow: "shadow/dark-explosion", arcane: "arcane/mana-burst",
    wind: "melee/spin-slash", poison: "nature/poison-cloud", blood: "shadow/dark-explosion",
    phys: "impacts/ground-slam",
  },
  pillar: {
    fire: "fire/flame-pillar", cold: "ice/icicle-fall", bolt: "lightning/lightning-strike",
    holy: "holy/holy-pillar", shadow: "shadow/shadow-tendrils", arcane: "arcane/magic-circle-cast",
    wind: "nature/tornado", poison: "nature/poison-cloud", blood: "fire/flame-pillar",
    phys: "nature/earth-spike",
  },
  burst: {
    fire: "explosions/big-explosion", cold: "ice/ice-shatter", bolt: "lightning/thunderclap",
    holy: "holy/feather-burst", shadow: "shadow/dark-explosion", arcane: "arcane/mana-burst",
    wind: "nature/tornado", poison: "nature/acid-splash", blood: "explosions/small-explosion",
    phys: "impacts/ground-slam",
  },
  hit: {
    bolt: "lightning/zap-hit", cold: "ice/ice-shatter", holy: "holy/feather-burst",
    fire: "explosions/small-explosion",
  },
  buff: {
    fire: "fire/fire-ring", cold: "status/frozen", bolt: "lightning/charge-up",
    holy: "holy/divine-shield", shadow: "shadow/curse", arcane: "arcane/rune-circle",
    wind: "status/haste", poison: "status/poisoned", blood: "status/rage",
    phys: "impacts/shield-block",
  },
  heal: {
    holy: "holy/heal", blood: "shadow/life-steal", poison: "nature/healing-bloom",
    bolt: "holy/heal-aoe", arcane: "holy/heal",
  },
};

const EL_PROJ_FX = {
  phys: "projectiles/arrow",
  fire: "fire/fireball",
  cold: "ice/ice-lance",
  bolt: "projectiles/laser-bolt",
  arcane: "projectiles/plasma-shot",
  holy: "projectiles/laser-bolt",
  wind: "projectiles/energy-disc",
  shadow: "projectiles/plasma-shot",
  blood: "projectiles/plasma-shot",
  poison: "projectiles/plasma-shot",
};

const NATIVE_EL = {
  "projectiles/arrow": "phys",
  "projectiles/plasma-shot": "poison",
  "nature/poison-cloud": "poison",
  "nature/acid-splash": "poison",
  "nature/earth-spike": "phys",
  "nature/tornado": "wind",
  "nature/healing-bloom": "poison",
  "impacts/ground-slam": "phys",
  "impacts/shield-block": "phys",
  "impacts/heavy-landing": "phys",
  "status/rage": "blood",
  "status/haste": "wind",
  "status/poisoned": "poison",
  "status/frozen": "cold",
};

// จูนความเร็ว สเกล และจุดกระแทกให้เข้ากับจังหวะ Action RPG ของเกม
const FX_TUNE = {
  "fire/meteor":                { sampleDur: 2.6, playDur: 2.0, impactK: 0.24, scale: 1.05, ref: 90 },
  "explosions/big-explosion":   { sampleDur: 2.2, playDur: 1.05, scale: 0.72 },
  "explosions/small-explosion": { sampleDur: 1.6, playDur: 0.7, scale: 0.68 },
  "explosions/smoke-bomb":      { sampleDur: 1.8, playDur: 0.85, scale: 0.78 },
  "fire/flame-pillar":          { sampleDur: 2.4, playDur: 1.15, scale: 0.95 },
  "fire/fire-ring":             { sampleDur: 2.2, playDur: 1.05, scale: 0.95 },
  "fire/fire-tornado":          { sampleDur: 2.0, playDur: 1.15, scale: 1.1 },
  "holy/holy-pillar":           { sampleDur: 2.4, playDur: 1.15, scale: 0.95 },
  "holy/smite":                 { sampleDur: 2.2, playDur: 1.0, scale: 0.95 },
  "holy/sunburst":              { sampleDur: 2.0, playDur: 0.95, scale: 1.15 },
  "holy/heal":                  { sampleDur: 1.8, playDur: 0.95, scale: 1.55 },
  "holy/heal-aoe":              { sampleDur: 2.2, playDur: 1.1, scale: 0.9 },
  "holy/divine-shield":         { sampleDur: 2.4, playDur: 1.1, scale: 1.55 },
  "holy/blessing":              { sampleDur: 2.4, playDur: 1.1, scale: 1.45 },
  "holy/resurrection":          { sampleDur: 2.6, playDur: 1.25, scale: 1.05 },
  "holy/feather-burst":         { sampleDur: 1.5, playDur: 0.6, scale: 0.85 },
  "ice/frost-nova":             { sampleDur: 2.2, playDur: 1.0, scale: 0.88 },
  "ice/icicle-fall":            { sampleDur: 2.2, playDur: 1.05, scale: 1.1 },
  "ice/ice-shatter":            { sampleDur: 1.6, playDur: 0.65, scale: 0.82 },
  "ice/ice-lance":              { sampleDur: 0.8, playDur: 0.5, scale: 0.85 },
  "lightning/lightning-strike": { sampleDur: 1.8, playDur: 0.9, scale: 0.95 },
  "lightning/thunderclap":      { sampleDur: 1.8, playDur: 0.85, scale: 0.85 },
  "lightning/charge-up":        { sampleDur: 2.0, playDur: 1.0, scale: 0.85 },
  "lightning/zap-hit":          { sampleDur: 0.9, playDur: 0.45, scale: 0.92 },
  "arcane/rune-circle":         { sampleDur: 2.0, playDur: 1.05, scale: 1.2 },
  "arcane/mana-burst":          { sampleDur: 1.8, playDur: 0.9, scale: 0.95 },
  "arcane/magic-circle-cast":   { sampleDur: 3.4, playDur: 1.3, scale: 0.92 },
  "arcane/star-fall":           { sampleDur: 2.4, playDur: 1.15, scale: 0.95 },
  "arcane/blink-out":           { sampleDur: 1.2, playDur: 0.5, scale: 1.1 },
  "arcane/blink-in":            { sampleDur: 1.2, playDur: 0.55, scale: 1.1 },
  "shadow/dark-explosion":      { sampleDur: 2.2, playDur: 1.05, scale: 0.82 },
  "shadow/shadow-tendrils":     { sampleDur: 2.4, playDur: 1.1, scale: 0.95 },
  "shadow/curse":               { sampleDur: 2.2, playDur: 1.05, scale: 1.3 },
  "shadow/shadow-flames":       { sampleDur: 2.0, playDur: 1.0, scale: 1.3 },
  "shadow/eclipse":             { sampleDur: 2.4, playDur: 1.15, scale: 1.05 },
  "shadow/black-hole":          { sampleDur: 2.4, playDur: 1.15, scale: 1.0 },
  "shadow/life-steal":          { sampleDur: 2.0, playDur: 1.0, scale: 1.1 },
  "shadow/soul-drain":          { sampleDur: 2.2, playDur: 1.05, scale: 0.95 },
  "nature/earth-spike":         { sampleDur: 2.0, playDur: 1.0, scale: 0.85 },
  "nature/tornado":             { sampleDur: 2.0, playDur: 1.1, scale: 0.95 },
  "nature/poison-cloud":        { sampleDur: 2.4, playDur: 1.15, scale: 0.9 },
  "nature/acid-splash":         { sampleDur: 2.0, playDur: 0.9, scale: 0.95 },
  "nature/healing-bloom":       { sampleDur: 2.2, playDur: 1.05, scale: 1.25 },
  "melee/sword-slash":          { sampleDur: 0.75, playDur: 0.36, scale: 1.15 },
  "melee/double-slash":         { sampleDur: 0.8, playDur: 0.42, scale: 1.1 },
  "melee/heavy-cleave":         { sampleDur: 1.4, playDur: 0.52, scale: 0.98 },
  "melee/spin-slash":           { sampleDur: 0.8, playDur: 0.52, scale: 1.05 },
  "melee/hammer-smash":         { sampleDur: 1.5, playDur: 0.65, scale: 0.98 },
  "melee/dagger-flurry":        { sampleDur: 0.95, playDur: 0.45, scale: 1.15 },
  "melee/claw-swipe":           { sampleDur: 0.9, playDur: 0.42, scale: 1.15 },
  "melee/whip-crack":           { sampleDur: 0.85, playDur: 0.45, scale: 1.02 },
  "impacts/hit-spark":          { sampleDur: 0.5, playDur: 0.34, scale: 0.9 },
  "impacts/crit-hit":           { sampleDur: 0.9, playDur: 0.5, scale: 0.88 },
  "impacts/ground-slam":        { sampleDur: 1.8, playDur: 0.9, scale: 0.85 },
  "impacts/shield-block":       { sampleDur: 1.1, playDur: 0.65, scale: 1.15 },
  "impacts/heavy-landing":      { sampleDur: 1.4, playDur: 0.7, scale: 1.05 },
  "status/haste":               { sampleDur: 1.2, playDur: 0.95, scale: 1.55 },
  "status/rage":                { sampleDur: 1.2, playDur: 0.95, scale: 1.55 },
  "status/poisoned":            { sampleDur: 1.6, playDur: 1.0, scale: 1.55 },
  "status/frozen":              { sampleDur: 1.8, playDur: 1.0, scale: 1.55 },
  "fire/fireball":              { sampleDur: 1.2, playDur: 0.6, scale: 0.95 },
  "projectiles/arrow":          { sampleDur: 0.6, playDur: 0.45, scale: 1.05 },
  "projectiles/energy-disc":    { sampleDur: 0.5, playDur: 0.4, scale: 1.0 },
  "projectiles/plasma-shot":    { sampleDur: 0.8, playDur: 0.5, scale: 0.95 },
  "projectiles/laser-bolt":     { sampleDur: 0.5, playDur: 0.4, scale: 1.0 },
};

const CACHE = new Map();
const MAX_CACHE = 140;

function normalizeEl(el) {
  if (!el) return null;
  if (EL_PALETTE[el]) return el;
  const low = String(el).toLowerCase();
  if (HEX_TO_EL[low]) return HEX_TO_EL[low];
  return low.startsWith("#") ? low : null;
}

function makeHexPalette(hexStr) {
  let h = hexStr.replace("#", "");
  if (h.length === 3) h = h[0] + h[0] + h[1] + h[1] + h[2] + h[2];
  const n = parseInt(h, 16);
  if (Number.isNaN(n)) return EL_PALETTE.arcane;
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  const mix = (tr, tg, tb, t) => "#" + [r + (tr - r) * t, g + (tg - g) * t, b + (tb - b) * t]
    .map(v => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, "0")).join("");
  return [mix(12, 8, 16, 0.72), mix(18, 12, 24, 0.35), mix(255, 255, 255, 0.05), mix(255, 255, 255, 0.55), "#ffffff"];
}

function paletteFor(el) {
  const norm = normalizeEl(el);
  if (!norm) return null;
  if (EL_PALETTE[norm]) return EL_PALETTE[norm];
  if (norm.startsWith("#")) return makeHexPalette(norm);
  return null;
}

function nativeElOf(id) {
  if (NATIVE_EL[id]) return NATIVE_EL[id];
  const cat = id.split("/")[0];
  return { fire: "fire", explosions: "fire", ice: "cold", lightning: "bolt", arcane: "arcane", holy: "holy", shadow: "shadow", melee: "phys" }[cat] || null;
}

function resolveId(kindOrId, el) {
  if (kindOrId && effects[kindOrId]) return kindOrId;
  if (kindOrId === "meteor" && effects["fire/meteor"]) return "fire/meteor";
  const norm = normalizeEl(el);
  if (norm && EL_KIND_DEFAULT[kindOrId] && EL_KIND_DEFAULT[kindOrId][norm] && effects[EL_KIND_DEFAULT[kindOrId][norm]]) {
    return EL_KIND_DEFAULT[kindOrId][norm];
  }
  if (KIND_DEFAULT[kindOrId] && effects[KIND_DEFAULT[kindOrId]]) return KIND_DEFAULT[kindOrId];
  return "arcane/mana-burst";
}

function tuneOf(id, mod) {
  const meta = (mod && mod.meta) || {};
  const t = FX_TUNE[id] || {};
  const [w, h] = meta.size || [128, 128];
  const rawDur = meta.duration || 1;
  const sampleDur = t.sampleDur || Math.min(rawDur, 2.4);
  const playDur = t.playDur || Math.min(Math.max(rawDur * 0.6, 0.4), 1.25);
  const scale = t.scale || Math.max(0.75, Math.min(1.55, 155 / Math.max(w, h)));
  return { sampleDur, playDur, scale, impactK: t.impactK || 0.35, ref: t.ref || 90 };
}

function getBaked(fxId, el) {
  const id = resolveId(fxId, el);
  const mod = effects[id];
  const meta = { fps: 30, duration: 1, loop: false, size: [96, 96], origin: [48, 48], ...(mod.meta || {}) };
  const tune = tuneOf(id, mod);
  const normEl = normalizeEl(el);
  const pal = paletteFor(normEl);
  const shouldRecolor = !!(pal && normEl !== nativeElOf(id) && meta.options && Array.isArray(meta.options.palette));
  const key = id + "|" + (shouldRecolor ? normEl : "native");
  const hit = CACHE.get(key);
  if (hit) return hit;

  const [w, h] = meta.size;
  const [ox, oy] = meta.origin;
  const fps = 20;
  const totalFrames = Math.max(4, Math.min(48, Math.round(tune.sampleDur * fps)));
  const dt = tune.sampleDur / totalFrames;

  const opts = { x: ox, y: oy, seed: (meta.options && meta.options.seed) || 1 };
  if (shouldRecolor) opts.palette = pal;

  const inst = createFx(mod, opts);
  const frame = createFrame(w, h);
  const frames = [];

  for (let i = 0; i < totalFrames; i++) {
    clearFrame(frame);
    inst.draw(frame, "back");
    inst.draw(frame, "front");
    const cv = document.createElement("canvas");
    cv.width = w;
    cv.height = h;
    const g = cv.getContext("2d");
    const img = g.createImageData(w, h);
    composite(frame, img.data, null, 1.1);
    g.putImageData(img, 0, 0);
    frames.push(cv);
    inst.update(dt);
  }

  const entry = { id, w, h, ox, oy, loop: !!meta.loop, tune, frames };
  if (CACHE.size >= MAX_CACHE) CACHE.delete(CACHE.keys().next().value);
  CACHE.set(key, entry);
  return entry;
}

function drawAt(ctx, kindOrId, el, x, y, k, o = {}) {
  if (k < 0 || k > 1) return false;
  const baked = getBaked(kindOrId, el);
  const idx = baked.loop
    ? Math.floor(((k * baked.frames.length) % baked.frames.length + baked.frames.length) % baked.frames.length)
    : Math.min(baked.frames.length - 1, Math.floor(k * baked.frames.length));
  const cv = baked.frames[idx];
  const scale = (o.s || 1) * baked.tune.scale;

  ctx.save();
  ctx.translate(x, y);
  if (o.rot) ctx.rotate(o.rot);
  if (o.flip) ctx.scale(-1, 1);
  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = !baked.loop && k > 0.88 ? Math.max(0, (1 - k) / 0.12) : 1;
  ctx.drawImage(cv, -baked.ox * scale, -baked.oy * scale, baked.w * scale, baked.h * scale);
  ctx.restore();
  return true;
}

function drawProj(ctx, x, y, b, t) {
  const el = b.el || "arcane";
  const fxId = b.fx || EL_PROJ_FX[el] || "projectiles/plasma-shot";
  const baked = getBaked(fxId, el);
  const k = ((t / baked.tune.playDur) % 1 + 1) % 1;
  const rot = Math.atan2(b.vy || 0, b.vx || 1);
  const s = ((b.r || 9) / 10) * baked.tune.scale;
  const idx = Math.floor(k * baked.frames.length) % baked.frames.length;
  const cv = baked.frames[idx];

  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rot);
  ctx.imageSmoothingEnabled = false;
  ctx.globalCompositeOperation = "source-over";
  ctx.globalAlpha = 1;
  ctx.drawImage(cv, -baked.ox * s, -baked.oy * s, baked.w * s, baked.h * s);
  ctx.restore();
  return true;
}

window.PIXELFX = {
  ready: true,
  effects,
  resolveId,
  durationOf(kindOrId, el) {
    const id = resolveId(kindOrId, el);
    return tuneOf(id, effects[id]).playDur;
  },
  impactOf(kindOrId, el) {
    const id = resolveId(kindOrId, el);
    const t = tuneOf(id, effects[id]);
    return { life: t.playDur, impactK: t.impactK, impactT: t.playDur * t.impactK, ref: t.ref };
  },
  drawAt,
  drawProj,
};
console.log("[PIXELFX] Loaded", Object.keys(effects).length, "effects from pixelfx-main");
