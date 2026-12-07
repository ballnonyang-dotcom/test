// ===== ระบบอาชีพหลัก 4 สาย + สายย่อย 12 สาย (ข้อมูลหน้าเลือกอาชีพ) =====
// อาชีพหลักเลือกที่ Lv 10 · สายย่อยเลือกที่ Lv 35 · skill ชนิด: P=Passive A=Active U=Ultimate
const CLASS_PICK_LV = 10, SUB_PICK_LV = 35;
const CLASS_UI = {
 "MAIN": [
  {
   "id": "warrior",
   "core": "knight",
   "en": "Warrior",
   "th": "นักรบ",
   "tag": "ประชิด · โจมตี · ป้องกัน",
   "kind": "Physical Combat",
   "color": "#c4343c",
   "subs": [
    "berserker",
    "guardian",
    "weaponmaster"
   ]
  },
  {
   "id": "assassin",
   "core": "ranger",
   "en": "Assassin",
   "th": "นักฆ่า",
   "tag": "ลอบโจมตี · ความเร็ว · พิษ",
   "kind": "Agility Combat",
   "color": "#9a6ae0",
   "subs": [
    "shadow",
    "poison",
    "duelist"
   ]
  },
  {
   "id": "mage",
   "core": "mage",
   "en": "Mage",
   "th": "จอมเวท",
   "tag": "เวทมนตร์ · ระยะไกล · ควบคุมพื้นที่",
   "kind": "Magic Combat",
   "color": "#5a8cff",
   "subs": [
    "elemental",
    "necromancer",
    "arcane"
   ]
  },
  {
   "id": "acolyte",
   "core": "acolyte",
   "en": "Acolyte",
   "th": "นักบวช",
   "tag": "ฟื้นฟู · สนับสนุน · คำสาป",
   "kind": "Holy & Dark Magic",
   "color": "#e0b860",
   "subs": [
    "holy",
    "darkpriest",
    "support"
   ]
  }
 ],
 "SUB": {
  "berserker": {
   "id": "berserker",
   "en": "Berserker",
   "th": "นักรบคลั่งเลือด",
   "roles": "DPS · Melee · High Risk",
   "desc": "เน้นสร้างความเสียหายสูง ยิ่ง HP ต่ำยิ่งแข็งแกร่ง มีระบบ Rage เป็นทรัพยากรประจำสาย",
   "skills": [
    [
     "Blood Fury",
     "P",
     "เมื่อ HP ต่ำกว่า 50% เพิ่ม ATK 15%"
    ],
    [
     "Rage Strike",
     "A",
     "ฟันศัตรู 180% ATK"
    ],
    [
     "Blood Wave",
     "A",
     "ปล่อยคลื่นเลือดโจมตีด้านหน้า 220% ATK"
    ],
    [
     "Frenzy",
     "A",
     "เพิ่ม Attack Speed 25% เป็นเวลา 10 วินาที"
    ],
    [
     "Blood Sacrifice",
     "A",
     "ใช้ HP 8% เพื่อเพิ่มพลังโจมตี"
    ],
    [
     "Execution",
     "A",
     "กระโดดฟันศัตรู 350% ATK"
    ],
    [
     "Endless Rage",
     "P",
     "โจมตีต่อเนื่องสะสม Rage"
    ],
    [
     "Blood Thirst",
     "P",
     "ฟื้น HP จากความเสียหายที่สร้าง"
    ],
    [
     "Crimson Apocalypse",
     "U",
     "ระเบิดพลังเลือดรอบตัว 500% ATK"
    ],
    [
     "Immortal Berserker",
     "U",
     "เข้าสู่โหมดคลั่งเลือด เพิ่ม ATK และลดความเสียหายที่ได้รับ"
    ]
   ]
  },
  "guardian": {
   "id": "guardian",
   "en": "Guardian",
   "th": "นักรบผู้พิทักษ์",
   "roles": "Tank · Defense · Crowd Control",
   "desc": "เน้นป้องกันเพื่อนร่วมทีม ดึงศัตรู และลดความเสียหาย",
   "skills": [
    [
     "Iron Body",
     "P",
     "เพิ่ม DEF 10%"
    ],
    [
     "Shield Bash",
     "A",
     "กระแทกโล่ 120% ATK และ Stun"
    ],
    [
     "Taunt",
     "A",
     "บังคับมอนสเตอร์ให้โจมตีตัวเอง"
    ],
    [
     "Fortress Wall",
     "A",
     "สร้างกำแพงป้องกันความเสียหาย"
    ],
    [
     "Shield Charge",
     "A",
     "พุ่งชนศัตรูและผลักถอยหลัง"
    ],
    [
     "Guardian Link",
     "A",
     "แบ่งรับความเสียหายแทนเพื่อน"
    ],
    [
     "Unbreakable",
     "P",
     "ลดความเสียหายเมื่อ HP ต่ำ"
    ],
    [
     "Iron Will",
     "P",
     "เพิ่มต้านทาน Stun"
    ],
    [
     "Divine Fortress",
     "U",
     "สร้างเขตป้องกันให้สมาชิกในพื้นที่"
    ],
    [
     "Last Stand",
     "U",
     "สร้างโล่ขนาดใหญ่และป้องกันการตายชั่วคราว"
    ]
   ]
  },
  "weaponmaster": {
   "id": "weaponmaster",
   "en": "Weapon Master",
   "th": "ปรมาจารย์อาวุธ",
   "roles": "DPS · Combo · Weapon Specialist",
   "desc": "เน้นการใช้อาวุธหลากหลายและคอมโบต่อเนื่อง",
   "skills": [
    [
     "Weapon Training",
     "P",
     "เพิ่มความเสียหายจากอาวุธ"
    ],
    [
     "Sword Dance",
     "A",
     "ฟันต่อเนื่อง 5 ครั้ง"
    ],
    [
     "Whirlwind",
     "A",
     "หมุนโจมตีรอบตัว"
    ],
    [
     "Piercing Thrust",
     "A",
     "แทงทะลุเป้าหมาย"
    ],
    [
     "Counter Slash",
     "A",
     "สวนกลับหลังป้องกันสำเร็จ"
    ],
    [
     "Weapon Switch",
     "A",
     "เปลี่ยนรูปแบบการโจมตีตามอาวุธ"
    ],
    [
     "Combat Rhythm",
     "P",
     "คอมโบต่อเนื่องเพิ่ม ATK"
    ],
    [
     "Precision Mastery",
     "P",
     "เพิ่ม Critical Rate"
    ],
    [
     "Thousand Blades",
     "U",
     "ฟันศัตรูหลายครั้งในพื้นที่"
    ],
    [
     "Weapon Ascension",
     "U",
     "เพิ่มพลังอาวุธและเปลี่ยนรูปแบบการโจมตีชั่วคราว"
    ]
   ]
  },
  "shadow": {
   "id": "shadow",
   "en": "Shadow",
   "th": "นักฆ่าเงา",
   "roles": "Burst DPS · Stealth · Mobility",
   "desc": "เน้นล่องหน เทเลพอร์ต และโจมตีจากด้านหลัง",
   "skills": [
    [
     "Shadow Training",
     "P",
     "เพิ่มความเร็วเคลื่อนที่"
    ],
    [
     "Shadow Step",
     "A",
     "พุ่งผ่านศัตรูไปด้านหลัง"
    ],
    [
     "Vanish",
     "A",
     "ล่องหนชั่วคราว"
    ],
    [
     "Backstab",
     "A",
     "โจมตีด้านหลัง 300% ATK"
    ],
    [
     "Shadow Clone",
     "A",
     "สร้างร่างเงาโจมตีเป้าหมาย"
    ],
    [
     "Phantom Dash",
     "A",
     "พุ่งโจมตีหลายเป้าหมาย"
    ],
    [
     "Silent Killer",
     "P",
     "เพิ่ม Critical Damage"
    ],
    [
     "Dark Veil",
     "P",
     "ลดโอกาสถูกตรวจพบ"
    ],
    [
     "Night Execution",
     "U",
     "ลอบสังหารเป้าหมายด้วยการโจมตีต่อเนื่อง"
    ],
    [
     "Thousand Shadows",
     "U",
     "สร้างร่างเงาหลายร่างโจมตีพร้อมกัน"
    ]
   ]
  },
  "poison": {
   "id": "poison",
   "en": "Poison",
   "th": "นักฆ่าพิษ",
   "roles": "DoT · Debuff · Sustain",
   "desc": "เน้นพิษ สร้างความเสียหายต่อเนื่อง และลดความสามารถศัตรู",
   "skills": [
    [
     "Toxic Knowledge",
     "P",
     "เพิ่มความเสียหายจากพิษ"
    ],
    [
     "Poison Blade",
     "A",
     "เคลือบอาวุธด้วยพิษ"
    ],
    [
     "Toxic Bomb",
     "A",
     "ขว้างระเบิดพิษเป็นพื้นที่"
    ],
    [
     "Venom Trap",
     "A",
     "วางกับดักพิษ"
    ],
    [
     "Corrosion",
     "A",
     "ลด DEF ของเป้าหมาย"
    ],
    [
     "Plague Daggers",
     "A",
     "ขว้างมีดพิษหลายเล่ม"
    ],
    [
     "Deadly Venom",
     "P",
     "พิษสะสมเพิ่มความเสียหาย"
    ],
    [
     "Toxic Resistance",
     "P",
     "เพิ่มต้านทานพิษ"
    ],
    [
     "Plague Storm",
     "U",
     "สร้างพายุพิษขนาดใหญ่"
    ],
    [
     "Death Venom",
     "U",
     "ทำให้เป้าหมายติดพิษร้ายแรงเป็นเวลานาน"
    ]
   ]
  },
  "duelist": {
   "id": "duelist",
   "en": "Duelist",
   "th": "นักดาบคู่",
   "roles": "DPS · Combo · Counter Attack",
   "desc": "เน้นการดวลตัวต่อตัว การ Parry และโจมตีสวนกลับ",
   "skills": [
    [
     "Duelist Training",
     "P",
     "เพิ่ม ATK เมื่อมีศัตรูใกล้ตัว"
    ],
    [
     "Double Slash",
     "A",
     "ฟันด้วยอาวุธสองครั้ง"
    ],
    [
     "Blade Rush",
     "A",
     "พุ่งเข้าหาศัตรู"
    ],
    [
     "Parry",
     "A",
     "ปัดป้องการโจมตีและเปิดช่องสวนกลับ"
    ],
    [
     "Cross Strike",
     "A",
     "ฟันไขว้สร้างความเสียหายสูง"
    ],
    [
     "Finishing Move",
     "A",
     "โจมตีปิดคอมโบ"
    ],
    [
     "Perfect Timing",
     "P",
     "Parry สำเร็จลด Cooldown"
    ],
    [
     "Blade Precision",
     "P",
     "เพิ่ม Critical Rate"
    ],
    [
     "Death Waltz",
     "U",
     "คอมโบโจมตีอย่างรวดเร็ว"
    ],
    [
     "Final Duel",
     "U",
     "ท้าดวลเป้าหมาย เพิ่มพลังโจมตีในการต่อสู้ระยะประชิด"
    ]
   ]
  },
  "elemental": {
   "id": "elemental",
   "en": "Elemental",
   "th": "จอมเวทธาตุ",
   "roles": "Magic DPS · AoE · Elemental",
   "desc": "ควบคุมธาตุไฟ น้ำแข็ง และสายฟ้า มีความสามารถโจมตีเป็นวงกว้าง",
   "skills": [
    [
     "Elemental Knowledge",
     "P",
     "เพิ่ม Magic ATK"
    ],
    [
     "Fireball",
     "A",
     "ยิงลูกไฟ 200% MATK"
    ],
    [
     "Ice Lance",
     "A",
     "ยิงหอกน้ำแข็งและลดความเร็ว"
    ],
    [
     "Lightning Bolt",
     "A",
     "สายฟ้าฟาดเป้าหมาย 220% MATK"
    ],
    [
     "Flame Wall",
     "A",
     "สร้างกำแพงไฟสร้างความเสียหายต่อเนื่อง"
    ],
    [
     "Blizzard",
     "A",
     "เรียกพายุหิมะโจมตีพื้นที่"
    ],
    [
     "Elemental Mastery",
     "P",
     "เพิ่มความเสียหายธาตุ"
    ],
    [
     "Mana Control",
     "P",
     "ลดการใช้ Mana"
    ],
    [
     "Elemental Cataclysm",
     "U",
     "ระเบิดพลังไฟ น้ำแข็ง และสายฟ้าพร้อมกัน"
    ],
    [
     "Meteor Apocalypse",
     "U",
     "เรียกอุกกาบาตตกลงพื้นที่ขนาดใหญ่"
    ]
   ]
  },
  "necromancer": {
   "id": "necromancer",
   "en": "Necromancer",
   "th": "จอมเวทแห่งความตาย",
   "roles": "Summoner · DoT · Control",
   "desc": "ใช้พลังแห่งความตาย เรียก Undead และควบคุมวิญญาณ",
   "skills": [
    [
     "Death Knowledge",
     "P",
     "เพิ่มความเสียหายเวทมืด"
    ],
    [
     "Soul Drain",
     "A",
     "ดูดพลังชีวิตจากศัตรู"
    ],
    [
     "Raise Skeleton",
     "A",
     "เรียก Skeleton Warrior"
    ],
    [
     "Bone Spear",
     "A",
     "ยิงหอกกระดูกทะลุศัตรู"
    ],
    [
     "Curse of Death",
     "A",
     "สาปเป้าหมายให้รับความเสียหายเพิ่ม"
    ],
    [
     "Corpse Explosion",
     "A",
     "ระเบิดศพสร้างความเสียหายรอบตัว"
    ],
    [
     "Undead Mastery",
     "P",
     "เพิ่มพลังโจมตีและ HP ของ Summon"
    ],
    [
     "Soul Collector",
     "P",
     "สะสม Soul จากศัตรูที่ตาย"
    ],
    [
     "Army of the Dead",
     "U",
     "เรียกกองทัพ Undead ออกมาช่วยต่อสู้"
    ],
    [
     "Lich King",
     "U",
     "แปลงร่างเป็น Lich เพิ่มพลังเวทและควบคุมวิญญาณ"
    ]
   ]
  },
  "arcane": {
   "id": "arcane",
   "en": "Arcane",
   "th": "จอมเวทอาคม",
   "roles": "Magic DPS · Burst · Space Control",
   "desc": "เน้นเวทมิติ อาคมโบราณ การบิดเบือนเวลาและพื้นที่",
   "skills": [
    [
     "Arcane Knowledge",
     "P",
     "เพิ่ม MATK และ Mana"
    ],
    [
     "Arcane Missile",
     "A",
     "ยิงกระสุนเวทติดตามเป้าหมาย"
    ],
    [
     "Blink",
     "A",
     "เคลื่อนย้ายระยะสั้นทันที"
    ],
    [
     "Mana Burst",
     "A",
     "ระเบิดพลังเวทเป็นวงกลม"
    ],
    [
     "Gravity Field",
     "A",
     "สร้างแรงโน้มถ่วงดึงศัตรูเข้าหาจุดศูนย์กลาง"
    ],
    [
     "Time Distortion",
     "A",
     "ลดความเร็วศัตรูในพื้นที่"
    ],
    [
     "Dimensional Mastery",
     "P",
     "ลด Cooldown เวทมิติ"
    ],
    [
     "Mana Resonance",
     "P",
     "เพิ่มประสิทธิภาพเมื่อ Mana สูง"
    ],
    [
     "Black Hole",
     "U",
     "สร้างหลุมดำดูดศัตรูและสร้างความเสียหาย"
    ],
    [
     "Chrono Apocalypse",
     "U",
     "บิดเบือนเวลา ทำให้ศัตรูในพื้นที่เคลื่อนที่ช้าลงอย่างรุนแรง"
    ]
   ]
  },
  "holy": {
   "id": "holy",
   "en": "Holy",
   "th": "นักบุญผู้ศรัทธา",
   "roles": "Healer · Holy DPS · Protection",
   "desc": "ใช้พลังศักดิ์สิทธิ์ ฟื้นฟูพลังชีวิตและกำจัดสิ่งชั่วร้าย",
   "skills": [
    [
     "Holy Knowledge",
     "P",
     "เพิ่ม Healing Power"
    ],
    [
     "Holy Light",
     "A",
     "ฟื้นฟู HP เป้าหมาย"
    ],
    [
     "Smite",
     "A",
     "โจมตีด้วยแสงศักดิ์สิทธิ์"
    ],
    [
     "Purify",
     "A",
     "ลบล้างสถานะผิดปกติ"
    ],
    [
     "Sacred Shield",
     "A",
     "สร้างโล่ป้องกัน"
    ],
    [
     "Holy Nova",
     "A",
     "ปล่อยคลื่นแสงฟื้นฟูเพื่อนและโจมตี Undead"
    ],
    [
     "Divine Grace",
     "P",
     "เพิ่มประสิทธิภาพการรักษา"
    ],
    [
     "Faith Protection",
     "P",
     "เพิ่มต้านทาน Dark Damage"
    ],
    [
     "Divine Judgment",
     "U",
     "เรียกแสงศักดิ์สิทธิ์โจมตีศัตรูและฟื้นฟูเพื่อน"
    ],
    [
     "Resurrection",
     "U",
     "ชุบชีวิตสมาชิกปาร์ตี้ที่ล้มลงตามเงื่อนไข"
    ]
   ]
  },
  "darkpriest": {
   "id": "darkpriest",
   "en": "Dark Priest",
   "th": "นักบวชแห่งความมืด",
   "roles": "Dark DPS · Curse · Debuff",
   "desc": "ใช้พลังต้องห้าม คำสาป และเวทมนตร์ดูดกลืนชีวิต",
   "skills": [
    [
     "Dark Faith",
     "P",
     "เพิ่ม Dark MATK"
    ],
    [
     "Shadow Bolt",
     "A",
     "ยิงพลังงานมืด"
    ],
    [
     "Soul Curse",
     "A",
     "สาปเป้าหมาย ลด ATK"
    ],
    [
     "Life Siphon",
     "A",
     "ดูด HP จากศัตรู"
    ],
    [
     "Fear",
     "A",
     "ทำให้ศัตรูหวาดกลัวและหนี"
    ],
    [
     "Dark Ritual",
     "A",
     "ใช้ HP เพื่อเพิ่มพลังเวท"
    ],
    [
     "Curse Mastery",
     "P",
     "เพิ่มระยะเวลา Debuff"
    ],
    [
     "Soul Corruption",
     "P",
     "ศัตรูที่ถูกสาปรับความเสียหายเพิ่ม"
    ],
    [
     "Abyssal Wrath",
     "U",
     "ปล่อยพลังแห่ง Abyss โจมตีศัตรูในพื้นที่"
    ],
    [
     "Soul Devourer",
     "U",
     "ดูดกลืนวิญญาณของศัตรูเพื่อสร้างความเสียหายและฟื้นฟูตนเอง"
    ]
   ]
  },
  "support": {
   "id": "support",
   "en": "Support",
   "th": "ผู้สนับสนุน",
   "roles": "Support · Buff · Team Utility",
   "desc": "เน้นเพิ่มความสามารถให้ปาร์ตี้ ลดความเสียหาย และควบคุมสถานการณ์",
   "skills": [
    [
     "Support Training",
     "P",
     "เพิ่มระยะเวลาของ Buff"
    ],
    [
     "Blessing",
     "A",
     "เพิ่ม ATK ให้สมาชิก"
    ],
    [
     "Protection Aura",
     "A",
     "ลดความเสียหายที่สมาชิกได้รับ"
    ],
    [
     "Mana Gift",
     "A",
     "ฟื้นฟู Mana ให้สมาชิก"
    ],
    [
     "Speed Blessing",
     "A",
     "เพิ่ม Movement Speed"
    ],
    [
     "Cleanse Wave",
     "A",
     "ลบล้าง Debuff ให้สมาชิกในพื้นที่"
    ],
    [
     "Teamwork",
     "P",
     "เพิ่มประสิทธิภาพ Buff เมื่ออยู่ในปาร์ตี้"
    ],
    [
     "Guardian Spirit",
     "P",
     "เพิ่ม DEF ให้สมาชิกใกล้เคียง"
    ],
    [
     "Angel's Sanctuary",
     "U",
     "สร้างพื้นที่ฟื้นฟู HP และป้องกันความเสียหาย"
    ],
    [
     "Divine Orchestra",
     "U",
     "เพิ่ม ATK, DEF, Speed และฟื้นฟูสมาชิกทั้งปาร์ตี้"
    ]
   ]
  }
 }
};
// core = รหัสอาชีพที่ระบบต่อสู้เดิมใช้อยู่ (สกิล/อาวุธ/สเตตัส) · p.cls เก็บค่า core เพื่อให้เซฟเก่าและเซิร์ฟเวอร์ใช้ต่อได้
const MAIN_OF_CORE = {}; for (const m of CLASS_UI.MAIN) MAIN_OF_CORE[m.core] = m;
const SUB_PARENT = {}; for (const m of CLASS_UI.MAIN) for (const s of m.subs) SUB_PARENT[s] = m.id;
function clsLabel(p) { const c = CLASSES[p.cls] ? CLASSES[p.cls].name : ''; const s = p.sub && CLASS_UI.SUB[p.sub]; return s ? c + ' · ' + s.en : c; }

// ===== สกิลคลาสย่อยครบ 10 สกิลต่อสาย (12 คลาสย่อย × 10 สกิล = 120 สกิล · Passive / Active / Ultimate) =====
// โครงสร้างต่อสาย: [0] P1 (Lv35) -> [1] A1 (Lv36), [2] A2 (Lv37), [3] A3 (Lv38)
//   -> [4] A4 (Lv40), [5] A5 (Lv41), [6] P2 (Lv42) -> [7] P3 (Lv44), [8] U1 (Lv46), [9] U2 (Lv48)
const SUB_SKILLS = {
  berserker: [
    { id: 'sb_bsk1',  name: 'Blood Fury',         kind: 'P', t: 'passive', passive: { lowHpAtkP: 15, atkP: 6 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'blood', fx: 'status/rage', desc: 'เมื่อ HP ต่ำกว่า 50% เพิ่ม ATK +15% (+3%/Lv) และเพิ่ม ATK พื้นฐาน' },
    { id: 'sb_bsk2',  name: 'Rage Strike',        kind: 'A', t: 'melee', hits: 2, m: 1.8, ml: .22, mp: 12, cd: 1.8, req: 36, el: 'blood', fx: 'melee/heavy-cleave', pre: [['sb_bsk1', 1]] },
    { id: 'sb_bsk3',  name: 'Blood Wave',         kind: 'A', t: 'proj', m: 2.2, ml: .25, pierce: 4, mp: 16, cd: 3.0, req: 37, el: 'blood', fx: 'projectiles/energy-disc', hitFx: 'impacts/crit-hit', pre: [['sb_bsk1', 1]] },
    { id: 'sb_bsk4',  name: 'Frenzy',             kind: 'A', t: 'buff', buff: { aspd: 25, speed: 12 }, bl: 4, dur: 10, mp: 18, cd: 18, req: 38, el: 'blood', fx: 'status/rage', pre: [['sb_bsk1', 1]] },
    { id: 'sb_bsk5',  name: 'Blood Sacrifice',    kind: 'A', t: 'buff', hpCost: .08, buff: { atkP: 32, crit: 10 }, bl: 5, dur: 12, mp: 10, cd: 20, req: 40, el: 'blood', fx: 'status/bleeding', pre: [['sb_bsk2', 2]] },
    { id: 'sb_bsk6',  name: 'Execution',          kind: 'A', t: 'dash', m: 3.5, ml: .38, mp: 24, cd: 5.5, req: 41, el: 'blood', fx: 'melee/heavy-cleave', fx2: 'impacts/ground-slam', pre: [['sb_bsk3', 2]] },
    { id: 'sb_bsk7',  name: 'Endless Rage',       kind: 'P', t: 'passive', passive: { aspd: 12, crit: 5 }, pl: 2, mp: 0, cd: 0, req: 42, el: 'blood', fx: 'status/rage', pre: [['sb_bsk4', 2]], desc: 'โจมตีต่อเนื่องสะสมความคลั่ง เพิ่ม ASPD และอัตราคริติคอล' },
    { id: 'sb_bsk8',  name: 'Blood Thirst',       kind: 'P', t: 'passive', passive: { leech: 4, hp: 120 }, pl: 1, mp: 0, cd: 0, req: 44, el: 'blood', fx: 'shadow/life-steal', pre: [['sb_bsk5', 2]], desc: 'ฟื้น HP จากความเสียหายที่สร้าง (+ดูดเลือดและ Max HP)' },
    { id: 'sb_bsk9',  name: 'Crimson Apocalypse', kind: 'U', ult: 1, t: 'nova', m: 5.0, ml: .55, r: 175, lifesteal: .15, mp: 44, cd: 10, req: 46, el: 'blood', fx: 'shadow/dark-explosion', pre: [['sb_bsk6', 3]] },
    { id: 'sb_bsk10', name: 'Immortal Berserker', kind: 'U', ult: 1, t: 'buff', immortal: 6, buff: { atkP: 45, dmgRed: 25, aspd: 30 }, bl: 5, dur: 14, mp: 50, cd: 35, req: 48, el: 'blood', fx: 'fire/fire-ring', pre: [['sb_bsk7', 2]] },
  ],
  guardian: [
    { id: 'sb_grd1',  name: 'Iron Body',          kind: 'P', t: 'passive', passive: { def: 35, hp: 180 }, pl: 12, mp: 0, cd: 0, req: 35, el: 'phys', fx: 'impacts/shield-block', desc: 'เสริมเกราะเหล็ก เพิ่ม DEF และ HP สูงสุด' },
    { id: 'sb_grd2',  name: 'Shield Bash',        kind: 'A', t: 'melee', hits: 1, m: 1.5, ml: .18, stun: 2.0, mp: 12, cd: 2.8, req: 36, el: 'phys', fx: 'impacts/shield-block', pre: [['sb_grd1', 1]] },
    { id: 'sb_grd3',  name: 'Taunt',              kind: 'A', t: 'nova', m: 1.1, ml: .14, r: 190, weaken: 4, mp: 14, cd: 6.0, req: 37, el: 'phys', fx: 'impacts/ground-slam', pre: [['sb_grd1', 1]] },
    { id: 'sb_grd4',  name: 'Fortress Wall',      kind: 'A', t: 'buff', buff: { def: 65, dmgRed: 20 }, bl: 8, dur: 16, mp: 20, cd: 22, req: 38, el: 'holy', fx: 'holy/divine-shield', pre: [['sb_grd1', 1]] },
    { id: 'sb_grd5',  name: 'Shield Charge',      kind: 'A', t: 'dash', m: 2.3, ml: .26, knockback: 90, stun: 1.2, mp: 18, cd: 4.5, req: 40, el: 'phys', fx: 'impacts/heavy-landing', fx2: 'impacts/ground-slam', pre: [['sb_grd2', 2]] },
    { id: 'sb_grd6',  name: 'Guardian Link',      kind: 'A', t: 'buff', buff: { def: 45, vit: 18, hp: 260 }, bl: 8, dur: 18, mp: 22, cd: 24, req: 41, el: 'holy', fx: 'holy/blessing', pre: [['sb_grd3', 2]] },
    { id: 'sb_grd7',  name: 'Unbreakable',        kind: 'P', t: 'passive', passive: { dmgRed: 12, vit: 10 }, pl: 2, mp: 0, cd: 0, req: 42, el: 'phys', fx: 'holy/divine-shield', pre: [['sb_grd4', 2]], desc: 'ลดความเสียหายที่ได้รับอย่างถาวรและเพิ่ม VIT' },
    { id: 'sb_grd8',  name: 'Iron Will',          kind: 'P', t: 'passive', passive: { def: 40, darkResist: 15 }, pl: 6, mp: 0, cd: 0, req: 44, el: 'holy', fx: 'impacts/parry', pre: [['sb_grd5', 2]], desc: 'จิตใจเหล็กกล้า เพิ่มพลังป้องกันและต้านทานสถานะ' },
    { id: 'sb_grd9',  name: 'Divine Fortress',    kind: 'U', ult: 1, t: 'aoe', m: 4.2, ml: .48, r: 175, stun: 2.2, healAndDmg: .25, mp: 44, cd: 12, req: 46, el: 'holy', fx: 'nature/earth-spike', pre: [['sb_grd6', 3]] },
    { id: 'sb_grd10', name: 'Last Stand',         kind: 'U', ult: 1, t: 'buff', immortal: 8, buff: { def: 120, dmgRed: 35, hp: 400 }, bl: 15, dur: 15, mp: 48, cd: 36, req: 48, el: 'holy', fx: 'holy/halo', pre: [['sb_grd7', 2]] },
  ],
  weaponmaster: [
    { id: 'sb_wpm1',  name: 'Weapon Training',    kind: 'P', t: 'passive', passive: { atk: 24, atkP: 10 }, pl: 4, mp: 0, cd: 0, req: 35, el: 'phys', fx: 'melee/sword-slash', desc: 'ชำนาญอาวุธทุกชนิด เพิ่ม ATK และ % โจมตี' },
    { id: 'sb_wpm2',  name: 'Sword Dance',        kind: 'A', t: 'melee', hits: 5, m: .75, ml: .09, mp: 16, cd: 2.6, req: 36, el: 'wind', fx: 'melee/double-slash', pre: [['sb_wpm1', 1]] },
    { id: 'sb_wpm3',  name: 'Whirlwind',          kind: 'A', t: 'nova', m: 2.3, ml: .28, r: 155, mp: 20, cd: 4.5, req: 37, el: 'wind', fx: 'melee/spin-slash', pre: [['sb_wpm1', 1]] },
    { id: 'sb_wpm4',  name: 'Piercing Thrust',    kind: 'A', t: 'proj', m: 2.2, ml: .25, pierce: 6, mp: 15, cd: 2.4, req: 38, el: 'phys', fx: 'projectiles/energy-disc', hitFx: 'impacts/crit-hit', pre: [['sb_wpm1', 1]] },
    { id: 'sb_wpm5',  name: 'Counter Slash',      kind: 'A', t: 'melee', hits: 2, m: 2.0, ml: .24, weaken: 4, mp: 16, cd: 3.2, req: 40, el: 'phys', fx: 'impacts/parry', pre: [['sb_wpm2', 2]] },
    { id: 'sb_wpm6',  name: 'Weapon Switch',      kind: 'A', t: 'buff', buff: { atk: 42, aspd: 24, crit: 10 }, bl: 5, dur: 18, mp: 20, cd: 22, req: 41, el: 'wind', fx: 'status/haste', pre: [['sb_wpm3', 2]] },
    { id: 'sb_wpm7',  name: 'Combat Rhythm',      kind: 'P', t: 'passive', passive: { aspd: 15, atkP: 8 }, pl: 3, mp: 0, cd: 0, req: 42, el: 'wind', fx: 'status/haste', pre: [['sb_wpm4', 2]], desc: 'จังหวะการต่อสู้ต่อเนื่อง เพิ่ม ASPD และ % โจมตี' },
    { id: 'sb_wpm8',  name: 'Precision Mastery',  kind: 'P', t: 'passive', passive: { crit: 10, critDmg: 25 }, pl: 2, mp: 0, cd: 0, req: 44, el: 'phys', fx: 'impacts/crit-hit', pre: [['sb_wpm5', 2]], desc: 'เพิ่ม Critical Rate และ Critical Damage' },
    { id: 'sb_wpm9',  name: 'Thousand Blades',    kind: 'U', ult: 1, t: 'aoe', m: 4.8, ml: .56, r: 165, mp: 44, cd: 9.5, req: 46, el: 'wind', fx: 'nature/tornado', pre: [['sb_wpm6', 3]] },
    { id: 'sb_wpm10', name: 'Weapon Ascension',   kind: 'U', ult: 1, t: 'buff', buff: { atkP: 40, aspd: 35, crit: 18, critDmg: 35 }, bl: 5, dur: 16, mp: 48, cd: 32, req: 48, el: 'wind', fx: 'holy/sunburst', pre: [['sb_wpm7', 2]] },
  ],
  shadow: [
    { id: 'sb_shd1',  name: 'Shadow Training',    kind: 'P', t: 'passive', passive: { speed: 16, agi: 12 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'shadow', fx: 'shadow/shadow-flames', desc: 'วิชาเงา เพิ่มความเร็วเคลื่อนที่และ AGI' },
    { id: 'sb_shd2',  name: 'Shadow Step',        kind: 'A', t: 'dash', m: 1.9, ml: .22, mp: 12, cd: 2.5, req: 36, el: 'shadow', fx: 'explosions/smoke-bomb', fx2: 'shadow/shadow-flames', pre: [['sb_shd1', 1]] },
    { id: 'sb_shd3',  name: 'Vanish',             kind: 'A', t: 'buff', buff: { dodge: 28, speed: 35, crit: 16 }, bl: 3, dur: 10, mp: 18, cd: 20, req: 37, el: 'shadow', fx: 'explosions/smoke-bomb', pre: [['sb_shd1', 1]] },
    { id: 'sb_shd4',  name: 'Backstab',           kind: 'A', t: 'melee', hits: 1, m: 3.0, ml: .34, mp: 16, cd: 3.0, req: 38, el: 'shadow', fx: 'melee/claw-swipe', pre: [['sb_shd1', 1]] },
    { id: 'sb_shd5',  name: 'Shadow Clone',       kind: 'A', t: 'multi', n: 5, m: 1.2, ml: .15, mp: 20, cd: 3.6, req: 40, el: 'shadow', fx: 'projectiles/energy-disc', hitFx: 'shadow/dark-explosion', pre: [['sb_shd2', 2]] },
    { id: 'sb_shd6',  name: 'Phantom Dash',       kind: 'A', t: 'dash', m: 2.8, ml: .32, mp: 22, cd: 4.5, req: 41, el: 'shadow', fx: 'shadow/shadow-flames', fx2: 'shadow/eclipse', pre: [['sb_shd3', 2]] },
    { id: 'sb_shd7',  name: 'Silent Killer',      kind: 'P', t: 'passive', passive: { critDmg: 35, crit: 6 }, pl: 4, mp: 0, cd: 0, req: 42, el: 'shadow', fx: 'impacts/crit-hit', pre: [['sb_shd4', 2]], desc: 'นักสังหารไร้เสียง เพิ่มความแรงคริติคอลสูงมาก' },
    { id: 'sb_shd8',  name: 'Dark Veil',          kind: 'P', t: 'passive', passive: { dodge: 14, dmgRed: 8 }, pl: 2, mp: 0, cd: 0, req: 44, el: 'shadow', fx: 'shadow/shadow-tendrils', pre: [['sb_shd5', 2]], desc: 'ม่านเงาพรางตัว เพิ่มโอกาสหลบหลีกและลดความเสียหาย' },
    { id: 'sb_shd9',  name: 'Night Execution',    kind: 'U', ult: 1, t: 'melee', hits: 4, m: 1.65, ml: .20, mp: 42, cd: 9.0, req: 46, el: 'shadow', fx: 'shadow/eclipse', pre: [['sb_shd6', 3]] },
    { id: 'sb_shd10', name: 'Thousand Shadows',   kind: 'U', ult: 1, t: 'aoe', m: 5.0, ml: .58, r: 170, mp: 48, cd: 11, req: 48, el: 'shadow', fx: 'shadow/dark-explosion', pre: [['sb_shd7', 2]] },
  ],
  poison: [
    { id: 'sb_psn1',  name: 'Toxic Knowledge',    kind: 'P', t: 'passive', passive: { poisonMul: 25, dex: 10 }, pl: 4, mp: 0, cd: 0, req: 35, el: 'poison', fx: 'status/poisoned', desc: 'เพิ่มความเสียหายจากพิษและพิษต่อเนื่อง' },
    { id: 'sb_psn2',  name: 'Poison Blade',       kind: 'A', t: 'melee', hits: 2, m: 1.6, ml: .20, dot: 1, mp: 12, cd: 1.8, req: 36, el: 'poison', fx: 'melee/dagger-flurry', pre: [['sb_psn1', 1]] },
    { id: 'sb_psn3',  name: 'Toxic Bomb',         kind: 'A', t: 'aoe', m: 2.3, ml: .26, r: 120, dot: 1, mp: 18, cd: 3.8, req: 37, el: 'poison', fx: 'nature/acid-splash', pre: [['sb_psn1', 1]] },
    { id: 'sb_psn4',  name: 'Venom Trap',         kind: 'A', t: 'aoe', m: 2.1, ml: .24, r: 115, slow: 1, dot: 1, mp: 16, cd: 4.2, req: 38, el: 'poison', fx: 'nature/toxic-puddle', pre: [['sb_psn1', 1]] },
    { id: 'sb_psn5',  name: 'Corrosion',          kind: 'A', t: 'nova', m: 2.0, ml: .24, r: 150, weaken: 6, dot: 1, mp: 20, cd: 6.0, req: 40, el: 'poison', fx: 'nature/spore-burst', pre: [['sb_psn2', 2]] },
    { id: 'sb_psn6',  name: 'Plague Daggers',     kind: 'A', t: 'multi', n: 5, m: 1.15, ml: .14, dot: 1, mp: 20, cd: 3.2, req: 41, el: 'poison', fx: 'projectiles/plasma-shot', hitFx: 'nature/acid-splash', pre: [['sb_psn3', 2]] },
    { id: 'sb_psn7',  name: 'Deadly Venom',       kind: 'P', t: 'passive', passive: { poisonMul: 30, elemBonus: 12 }, pl: 4, mp: 0, cd: 0, req: 42, el: 'poison', fx: 'status/poisoned', pre: [['sb_psn4', 2]], desc: 'พิษสะสมทวีความรุนแรง เพิ่มดาเมจพิษและดาเมจธาตุ' },
    { id: 'sb_psn8',  name: 'Toxic Resistance',   kind: 'P', t: 'passive', passive: { dmgRed: 10, hp: 160 }, pl: 2, mp: 0, cd: 0, req: 44, el: 'poison', fx: 'nature/healing-bloom', pre: [['sb_psn5', 2]], desc: 'ต้านทานพิษและความเสียหาย เพิ่ม HP สูงสุด' },
    { id: 'sb_psn9',  name: 'Plague Storm',       kind: 'U', ult: 1, t: 'aoe', m: 4.8, ml: .55, r: 175, dot: 1, slow: 1, mp: 45, cd: 9.5, req: 46, el: 'poison', fx: 'nature/poison-cloud', pre: [['sb_psn6', 3]] },
    { id: 'sb_psn10', name: 'Death Venom',        kind: 'U', ult: 1, t: 'nova', m: 4.5, ml: .52, r: 185, dot: 1, weaken: 8, mp: 48, cd: 11, req: 48, el: 'poison', fx: 'nature/acid-splash', pre: [['sb_psn7', 2]] },
  ],
  duelist: [
    { id: 'sb_due1',  name: 'Duelist Training',   kind: 'P', t: 'passive', passive: { atkP: 12, agi: 10 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'phys', fx: 'melee/sword-slash', desc: 'เพิ่มพลังโจมตีระยะประชิดและ AGI' },
    { id: 'sb_due2',  name: 'Double Slash',       kind: 'A', t: 'melee', hits: 2, m: 1.65, ml: .20, mp: 12, cd: 1.7, req: 36, el: 'phys', fx: 'melee/double-slash', pre: [['sb_due1', 1]] },
    { id: 'sb_due3',  name: 'Blade Rush',         kind: 'A', t: 'dash', m: 2.1, ml: .25, mp: 14, cd: 2.8, req: 37, el: 'wind', fx: 'melee/thrust', fx2: 'impacts/crit-hit', pre: [['sb_due1', 1]] },
    { id: 'sb_due4',  name: 'Parry',              kind: 'A', t: 'buff', buff: { dodge: 24, aspd: 26, crit: 12 }, bl: 3, dur: 14, mp: 16, cd: 18, req: 38, el: 'wind', fx: 'impacts/parry', pre: [['sb_due1', 1]] },
    { id: 'sb_due5',  name: 'Cross Strike',       kind: 'A', t: 'melee', hits: 3, m: 1.3, ml: .16, dot: 1, mp: 18, cd: 3.4, req: 40, el: 'phys', fx: 'melee/dagger-flurry', pre: [['sb_due2', 2]] },
    { id: 'sb_due6',  name: 'Finishing Move',     kind: 'A', t: 'proj', m: 2.8, ml: .32, pierce: 3, mp: 20, cd: 4.0, req: 41, el: 'phys', fx: 'projectiles/energy-disc', hitFx: 'impacts/crit-hit', pre: [['sb_due3', 2]] },
    { id: 'sb_due7',  name: 'Perfect Timing',     kind: 'P', t: 'passive', passive: { cdRed: 12, dodge: 10 }, pl: 2, mp: 0, cd: 0, req: 42, el: 'wind', fx: 'impacts/parry', pre: [['sb_due4', 2]], desc: 'ลด Cooldown สกิลทั้งหมดและเพิ่มอัตราหลบหลีก' },
    { id: 'sb_due8',  name: 'Blade Precision',    kind: 'P', t: 'passive', passive: { crit: 12, aspd: 14 }, pl: 2, mp: 0, cd: 0, req: 44, el: 'phys', fx: 'impacts/crit-hit', pre: [['sb_due5', 2]], desc: 'เพิ่มอัตราคริติคอลและความเร็วโจมตี' },
    { id: 'sb_due9',  name: 'Death Waltz',        kind: 'U', ult: 1, t: 'melee', hits: 6, m: 1.05, ml: .13, mp: 42, cd: 9.0, req: 46, el: 'wind', fx: 'melee/spin-slash', pre: [['sb_due6', 3]] },
    { id: 'sb_due10', name: 'Final Duel',         kind: 'U', ult: 1, t: 'buff', buff: { atkP: 42, crit: 22, aspd: 35, dodge: 15 }, bl: 5, dur: 15, mp: 46, cd: 32, req: 48, el: 'phys', fx: 'impacts/impact-frame', pre: [['sb_due7', 2]] },
  ],
  elemental: [
    { id: 'sb_ele1',  name: 'Elemental Knowledge', kind: 'P', t: 'passive', passive: { int: 14, atkP: 10 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'arcane', fx: 'arcane/spell-charge', desc: 'เพิ่ม INT และพลังโจมตีเวทมนตร์' },
    { id: 'sb_ele2',  name: 'Fireball',            kind: 'A', t: 'proj', m: 2.0, ml: .24, mp: 14, cd: 1.5, req: 36, el: 'fire', fx: 'fire/fireball', hitFx: 'explosions/big-explosion', pre: [['sb_ele1', 1]] },
    { id: 'sb_ele3',  name: 'Ice Lance',           kind: 'A', t: 'proj', m: 1.9, ml: .22, slow: 1, pierce: 2, mp: 14, cd: 1.7, req: 37, el: 'cold', fx: 'ice/ice-lance', hitFx: 'ice/ice-shatter', pre: [['sb_ele1', 1]] },
    { id: 'sb_ele4',  name: 'Lightning Bolt',      kind: 'A', t: 'aoe', m: 2.2, ml: .26, r: 100, stun: 1.0, mp: 18, cd: 2.8, req: 38, el: 'bolt', fx: 'lightning/lightning-strike', pre: [['sb_ele1', 1]] },
    { id: 'sb_ele5',  name: 'Flame Wall',          kind: 'A', t: 'nova', m: 2.5, ml: .28, r: 155, dot: 1, mp: 24, cd: 5.0, req: 40, el: 'fire', fx: 'fire/fire-ring', pre: [['sb_ele2', 2]] },
    { id: 'sb_ele6',  name: 'Blizzard',            kind: 'A', t: 'aoe', m: 3.0, ml: .34, r: 155, slow: 1, mp: 28, cd: 5.5, req: 41, el: 'cold', fx: 'ice/blizzard-vortex', pre: [['sb_ele3', 2]] },
    { id: 'sb_ele7',  name: 'Elemental Mastery',   kind: 'P', t: 'passive', passive: { elemBonus: 18, fire: 22, cold: 22 }, pl: 4, mp: 0, cd: 0, req: 42, el: 'fire', fx: 'fire/spirit-flame', pre: [['sb_ele4', 2]], desc: 'เพิ่มความเสียหายธาตุทั้งหมด ไฟ และน้ำแข็ง' },
    { id: 'sb_ele8',  name: 'Mana Control',        kind: 'P', t: 'passive', passive: { mpCostRed: 18, mp: 140 }, pl: 3, mp: 0, cd: 0, req: 44, el: 'arcane', fx: 'arcane/rune-circle', pre: [['sb_ele5', 2]], desc: 'ลดการใช้ Mana ของทุกสกิลและเพิ่ม Max MP' },
    { id: 'sb_ele9',  name: 'Elemental Cataclysm', kind: 'U', ult: 1, t: 'nova', m: 5.0, ml: .58, r: 190, slow: 1, dot: 1, mp: 48, cd: 10, req: 46, el: 'bolt', fx: 'lightning/thunderclap', pre: [['sb_ele6', 3]] },
    { id: 'sb_ele10', name: 'Meteor Apocalypse',   kind: 'U', ult: 1, t: 'aoe', m: 5.5, ml: .65, r: 185, mp: 55, cd: 12, req: 48, el: 'fire', fx: 'fire/meteor', pre: [['sb_ele7', 2]] },
  ],
  necromancer: [
    { id: 'sb_nec1',  name: 'Death Knowledge',     kind: 'P', t: 'passive', passive: { int: 12, elemBonus: 14 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'shadow', fx: 'shadow/hex-sigil', desc: 'เพิ่มพลังเวทมืดและ INT' },
    { id: 'sb_nec2',  name: 'Soul Drain',          kind: 'A', t: 'proj', m: 1.9, ml: .22, lifesteal: .30, mp: 14, cd: 2.0, req: 36, el: 'shadow', fx: 'shadow/soul-drain', hitFx: 'shadow/life-steal', pre: [['sb_nec1', 1]] },
    { id: 'sb_nec3',  name: 'Raise Skeleton',      kind: 'A', t: 'buff', buff: { atk: 38, def: 30, hp: 200 }, bl: 8, dur: 22, mp: 24, cd: 22, req: 37, el: 'shadow', fx: 'spawn/summon-rise', pre: [['sb_nec1', 1]] },
    { id: 'sb_nec4',  name: 'Bone Spear',          kind: 'A', t: 'proj', m: 2.2, ml: .26, pierce: 6, mp: 16, cd: 2.2, req: 38, el: 'shadow', fx: 'projectiles/plasma-shot', hitFx: 'shadow/dark-explosion', pre: [['sb_nec1', 1]] },
    { id: 'sb_nec5',  name: 'Curse of Death',      kind: 'A', t: 'aoe', m: 2.1, ml: .24, r: 140, weaken: 7, dot: 1, mp: 20, cd: 5.0, req: 40, el: 'shadow', fx: 'shadow/curse', pre: [['sb_nec2', 2]] },
    { id: 'sb_nec6',  name: 'Corpse Explosion',    kind: 'A', t: 'aoe', m: 3.2, ml: .36, r: 155, mp: 26, cd: 4.8, req: 41, el: 'shadow', fx: 'shadow/dark-explosion', pre: [['sb_nec3', 2]] },
    { id: 'sb_nec7',  name: 'Undead Mastery',      kind: 'P', t: 'passive', passive: { atkP: 14, hp: 180 }, pl: 3, mp: 0, cd: 0, req: 42, el: 'shadow', fx: 'shadow/necro-skulls', pre: [['sb_nec4', 2]], desc: 'เสริมพลังกองทัพแห่งความตาย เพิ่ม % โจมตีและ Max HP' },
    { id: 'sb_nec8',  name: 'Soul Collector',      kind: 'P', t: 'passive', passive: { leech: 4, mp: 120 }, pl: 2, mp: 0, cd: 0, req: 44, el: 'shadow', fx: 'spawn/soul-rise', pre: [['sb_nec5', 2]], desc: 'สะสมวิญญาณ ฟื้น HP จากการโจมตีและเพิ่ม Max MP' },
    { id: 'sb_nec9',  name: 'Army of the Dead',    kind: 'U', ult: 1, t: 'aoe', m: 4.9, ml: .56, r: 180, slow: 1, dot: 1, mp: 48, cd: 10.5, req: 46, el: 'shadow', fx: 'shadow/grasping-hands', pre: [['sb_nec6', 3]] },
    { id: 'sb_nec10', name: 'Lich King',           kind: 'U', ult: 1, t: 'buff', buff: { atkP: 45, int: 30, leech: 8, def: 45 }, bl: 6, dur: 18, mp: 52, cd: 34, req: 48, el: 'shadow', fx: 'shadow/eclipse', pre: [['sb_nec7', 2]] },
  ],
  arcane: [
    { id: 'sb_arc1',  name: 'Arcane Knowledge',    kind: 'P', t: 'passive', passive: { int: 14, mp: 140 }, pl: 4, mp: 0, cd: 0, req: 35, el: 'arcane', fx: 'arcane/rune-circle', desc: 'เพิ่ม MATK (INT) และ Mana สูงสุด' },
    { id: 'sb_arc2',  name: 'Arcane Missile',      kind: 'A', t: 'multi', n: 4, m: 1.25, ml: .15, mp: 14, cd: 1.6, req: 36, el: 'arcane', fx: 'arcane/arcane-missiles', hitFx: 'arcane/mana-burst', pre: [['sb_arc1', 1]] },
    { id: 'sb_arc3',  name: 'Blink',               kind: 'A', t: 'dash', m: 1.4, ml: .18, mp: 12, cd: 2.5, req: 37, el: 'arcane', fx: 'arcane/blink-out', fx2: 'arcane/blink-in', pre: [['sb_arc1', 1]] },
    { id: 'sb_arc4',  name: 'Mana Burst',          kind: 'A', t: 'nova', m: 2.5, ml: .28, r: 165, mp: 22, cd: 4.2, req: 38, el: 'arcane', fx: 'arcane/mana-burst', pre: [['sb_arc1', 1]] },
    { id: 'sb_arc5',  name: 'Gravity Field',       kind: 'A', t: 'aoe', m: 2.6, ml: .30, r: 165, pull: 1, slow: 1, mp: 24, cd: 5.5, req: 40, el: 'arcane', fx: 'arcane/portal', pre: [['sb_arc2', 2]] },
    { id: 'sb_arc6',  name: 'Time Distortion',     kind: 'A', t: 'aoe', m: 2.4, ml: .28, r: 170, slow: 1, stun: 1.6, mp: 24, cd: 6.0, req: 41, el: 'arcane', fx: 'arcane/time-stop', pre: [['sb_arc3', 2]] },
    { id: 'sb_arc7',  name: 'Dimensional Mastery', kind: 'P', t: 'passive', passive: { cdRed: 15, speed: 10 }, pl: 2, mp: 0, cd: 0, req: 42, el: 'arcane', fx: 'arcane/magic-circle-cast', pre: [['sb_arc4', 2]], desc: 'ลด Cooldown เวททั้งหมดและเพิ่มความเร็ว' },
    { id: 'sb_arc8',  name: 'Mana Resonance',      kind: 'P', t: 'passive', passive: { atkP: 14, mpCostRed: 12 }, pl: 3, mp: 0, cd: 0, req: 44, el: 'arcane', fx: 'arcane/arcane-orb', pre: [['sb_arc5', 2]], desc: 'สะท้อนพลังมานา เพิ่มพลังเวทและลดการใช้มานา' },
    { id: 'sb_arc9',  name: 'Black Hole',          kind: 'U', ult: 1, t: 'aoe', m: 5.2, ml: .60, r: 190, pull: 1, weaken: 6, mp: 50, cd: 11, req: 46, el: 'arcane', fx: 'shadow/black-hole', pre: [['sb_arc6', 3]] },
    { id: 'sb_arc10', name: 'Chrono Apocalypse',   kind: 'U', ult: 1, t: 'nova', m: 4.8, ml: .55, r: 210, stun: 3.0, slow: 1, mp: 52, cd: 13, req: 48, el: 'arcane', fx: 'arcane/star-fall', pre: [['sb_arc7', 2]] },
  ],
  holy: [
    { id: 'sb_hly1',  name: 'Holy Knowledge',      kind: 'P', t: 'passive', passive: { healPow: 20, int: 12 }, pl: 4, mp: 0, cd: 0, req: 35, el: 'holy', fx: 'holy/halo', desc: 'เพิ่มพลังการฟื้นฟู (Healing Power) และ INT' },
    { id: 'sb_hly2',  name: 'Holy Light',          kind: 'A', t: 'heal', m: .36, ml: .04, mp: 16, cd: 6.5, req: 36, el: 'holy', fx: 'holy/heal', pre: [['sb_hly1', 1]] },
    { id: 'sb_hly3',  name: 'Smite',               kind: 'A', t: 'proj', m: 2.1, ml: .24, mp: 14, cd: 1.6, req: 37, el: 'holy', fx: 'projectiles/laser-bolt', hitFx: 'holy/smite', pre: [['sb_hly1', 1]] },
    { id: 'sb_hly4',  name: 'Purify',              kind: 'A', t: 'heal', m: .22, ml: .03, cleanse: 1, mp: 14, cd: 8.0, req: 38, el: 'holy', fx: 'holy/feather-burst', pre: [['sb_hly1', 1]] },
    { id: 'sb_hly5',  name: 'Sacred Shield',       kind: 'A', t: 'buff', buff: { def: 60, dmgRed: 18 }, bl: 8, dur: 18, mp: 20, cd: 22, req: 40, el: 'holy', fx: 'holy/divine-shield', pre: [['sb_hly2', 2]] },
    { id: 'sb_hly6',  name: 'Holy Nova',           kind: 'A', t: 'nova', m: 2.4, ml: .28, r: 165, healAndDmg: .22, mp: 24, cd: 5.5, req: 41, el: 'holy', fx: 'holy/sunburst', pre: [['sb_hly3', 2]] },
    { id: 'sb_hly7',  name: 'Divine Grace',        kind: 'P', t: 'passive', passive: { healPow: 25, mp: 120 }, pl: 4, mp: 0, cd: 0, req: 42, el: 'holy', fx: 'holy/blessing', pre: [['sb_hly4', 2]], desc: 'เพิ่มประสิทธิภาพการรักษาและ Max MP' },
    { id: 'sb_hly8',  name: 'Faith Protection',    kind: 'P', t: 'passive', passive: { darkResist: 25, def: 30 }, pl: 4, mp: 0, cd: 0, req: 44, el: 'holy', fx: 'holy/divine-shield', pre: [['sb_hly5', 2]], desc: 'เพิ่มต้านทานธาตุมืดและพลังป้องกัน' },
    { id: 'sb_hly9',  name: 'Divine Judgment',     kind: 'U', ult: 1, t: 'aoe', m: 4.8, ml: .56, r: 175, healAndDmg: .30, mp: 46, cd: 10, req: 46, el: 'holy', fx: 'holy/holy-pillar', pre: [['sb_hly6', 3]] },
    { id: 'sb_hly10', name: 'Resurrection',        kind: 'U', ult: 1, t: 'heal', m: .75, ml: .05, cleanse: 1, immortal: 5, mp: 52, cd: 30, req: 48, el: 'holy', fx: 'holy/resurrection', pre: [['sb_hly7', 2]] },
  ],
  darkpriest: [
    { id: 'sb_dkp1',  name: 'Dark Faith',          kind: 'P', t: 'passive', passive: { int: 14, elemBonus: 15 }, pl: 3, mp: 0, cd: 0, req: 35, el: 'shadow', fx: 'shadow/hex-sigil', desc: 'ศรัทธาแห่งความมืด เพิ่ม Dark MATK และ INT' },
    { id: 'sb_dkp2',  name: 'Shadow Bolt',         kind: 'A', t: 'proj', m: 2.0, ml: .24, mp: 13, cd: 1.5, req: 36, el: 'shadow', fx: 'shadow/void-orb', hitFx: 'shadow/dark-explosion', pre: [['sb_dkp1', 1]] },
    { id: 'sb_dkp3',  name: 'Soul Curse',          kind: 'A', t: 'aoe', m: 1.9, ml: .22, r: 135, weaken: 7, slow: 1, mp: 18, cd: 4.5, req: 37, el: 'shadow', fx: 'shadow/curse', pre: [['sb_dkp1', 1]] },
    { id: 'sb_dkp4',  name: 'Life Siphon',         kind: 'A', t: 'proj', m: 1.85, ml: .22, lifesteal: .35, mp: 16, cd: 2.6, req: 38, el: 'blood', fx: 'shadow/life-steal', hitFx: 'shadow/soul-drain', pre: [['sb_dkp1', 1]] },
    { id: 'sb_dkp5',  name: 'Fear',                kind: 'A', t: 'nova', m: 1.8, ml: .20, r: 160, stun: 2.2, knockback: 95, mp: 20, cd: 6.5, req: 40, el: 'shadow', fx: 'shadow/shadow-tendrils', pre: [['sb_dkp2', 2]] },
    { id: 'sb_dkp6',  name: 'Dark Ritual',         kind: 'A', t: 'buff', hpCost: .08, buff: { atkP: 38, int: 22, crit: 12 }, bl: 5, dur: 16, mp: 12, cd: 22, req: 41, el: 'blood', fx: 'status/cursed', pre: [['sb_dkp3', 2]] },
    { id: 'sb_dkp7',  name: 'Curse Mastery',       kind: 'P', t: 'passive', passive: { buffDurMul: 25, cdRed: 10 }, pl: 3, mp: 0, cd: 0, req: 42, el: 'shadow', fx: 'shadow/curse', pre: [['sb_dkp4', 2]], desc: 'เพิ่มระยะเวลาคำสาป/บัฟ และลดคูลดาวน์' },
    { id: 'sb_dkp8',  name: 'Soul Corruption',     kind: 'P', t: 'passive', passive: { atkP: 14, critDmg: 22 }, pl: 3, mp: 0, cd: 0, req: 44, el: 'shadow', fx: 'shadow/soul-drain', pre: [['sb_dkp5', 2]], desc: 'ศัตรูที่ต้องสาปได้รับความเสียหายหนักขึ้น' },
    { id: 'sb_dkp9',  name: 'Abyssal Wrath',       kind: 'U', ult: 1, t: 'aoe', m: 5.0, ml: .58, r: 175, weaken: 6, dot: 1, mp: 46, cd: 10, req: 46, el: 'shadow', fx: 'shadow/black-hole', pre: [['sb_dkp6', 3]] },
    { id: 'sb_dkp10', name: 'Soul Devourer',       kind: 'U', ult: 1, t: 'nova', m: 4.8, ml: .55, r: 185, lifesteal: .40, mp: 50, cd: 12, req: 48, el: 'blood', fx: 'shadow/soul-drain', pre: [['sb_dkp7', 2]] },
  ],
  support: [
    { id: 'sb_sup1',  name: 'Support Training',    kind: 'P', t: 'passive', passive: { buffDurMul: 25, mp: 100 }, pl: 4, mp: 0, cd: 0, req: 35, el: 'holy', fx: 'holy/blessing', desc: 'เพิ่มระยะเวลาของ Buff และ Mana สูงสุด' },
    { id: 'sb_sup2',  name: 'Blessing',            kind: 'A', t: 'buff', buff: { atkP: 26, crit: 10 }, bl: 4, dur: 22, mp: 18, cd: 20, req: 36, el: 'holy', fx: 'holy/blessing', pre: [['sb_sup1', 1]] },
    { id: 'sb_sup3',  name: 'Protection Aura',     kind: 'A', t: 'buff', buff: { def: 50, dmgRed: 18 }, bl: 6, dur: 22, mp: 18, cd: 22, req: 37, el: 'holy', fx: 'holy/divine-shield', pre: [['sb_sup1', 1]] },
    { id: 'sb_sup4',  name: 'Mana Gift',           kind: 'A', t: 'heal', m: .15, ml: .02, manaHeal: .45, mp: 5, cd: 14, req: 38, el: 'bolt', fx: 'lightning/charge-up', pre: [['sb_sup1', 1]] },
    { id: 'sb_sup5',  name: 'Speed Blessing',      kind: 'A', t: 'buff', buff: { speed: 32, aspd: 28 }, bl: 4, dur: 20, mp: 18, cd: 22, req: 40, el: 'wind', fx: 'status/haste', pre: [['sb_sup2', 2]] },
    { id: 'sb_sup6',  name: 'Cleanse Wave',        kind: 'A', t: 'nova', m: 2.2, ml: .26, r: 165, cleanse: 1, healAndDmg: .22, mp: 22, cd: 7.0, req: 41, el: 'bolt', fx: 'holy/heal-aoe', pre: [['sb_sup3', 2]] },
    { id: 'sb_sup7',  name: 'Teamwork',            kind: 'P', t: 'passive', passive: { buffDurMul: 20, healPow: 18 }, pl: 3, mp: 0, cd: 0, req: 42, el: 'holy', fx: 'holy/halo', pre: [['sb_sup4', 2]], desc: 'เพิ่มประสิทธิภาพบัฟและพลังฟื้นฟู' },
    { id: 'sb_sup8',  name: 'Guardian Spirit',     kind: 'P', t: 'passive', passive: { def: 45, dmgRed: 10 }, pl: 5, mp: 0, cd: 0, req: 44, el: 'holy', fx: 'holy/divine-shield', pre: [['sb_sup5', 2]], desc: 'วิญญาณผู้พิทักษ์ เพิ่ม DEF และลดความเสียหาย' },
    { id: 'sb_sup9',  name: "Angel's Sanctuary",   kind: 'U', ult: 1, t: 'aoe', m: 4.2, ml: .48, r: 185, healAndDmg: .40, mp: 44, cd: 12, req: 46, el: 'holy', fx: 'holy/holy-pillar', pre: [['sb_sup6', 3]] },
    { id: 'sb_sup10', name: 'Divine Orchestra',    kind: 'U', ult: 1, t: 'buff', healAndDmg: .35, buff: { atkP: 35, def: 65, speed: 30, aspd: 30 }, bl: 5, dur: 22, mp: 50, cd: 32, req: 48, el: 'holy', fx: 'holy/sunburst', pre: [['sb_sup7', 2]] },
  ],
};
