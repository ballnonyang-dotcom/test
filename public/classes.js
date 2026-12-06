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

// ===== สกิลใหม่สำหรับ 12 คลาสย่อย (คลาสละ 4 สกิล · รวม 48 สกิล) =====
const SUB_SKILLS = {
  berserker: [
    { id: 'sb_bsk1', name: 'Blood Cleave', t: 'melee', hits: 2, m: 1.8, ml: .22, mp: 14, cd: 2.2, req: 35, el: 'blood', fx: 'melee/heavy-cleave' },
    { id: 'sb_bsk2', name: 'Crimson Nova', t: 'nova', m: 2.2, ml: .26, r: 150, mp: 24, cd: 5.5, req: 38, el: 'blood', fx: 'shadow/dark-explosion' },
    { id: 'sb_bsk3', name: 'Frenzy Roar', t: 'buff', buff: { aspd: 35, crit: 12 }, bl: 3, dur: 16, mp: 22, cd: 24, req: 42, el: 'blood', fx: 'status/rage' },
    { id: 'sb_bsk4', name: 'Bloodbath Pillar', t: 'aoe', m: 4.5, ml: .52, r: 145, mp: 42, cd: 9, req: 45, el: 'blood', fx: 'fire/flame-pillar' },
  ],
  guardian: [
    { id: 'sb_grd1', name: 'Shield Bash', t: 'melee', hits: 1, m: 1.7, ml: .20, mp: 12, cd: 2.5, req: 35, el: 'phys', slow: 1, fx: 'impacts/shield-block' },
    { id: 'sb_grd2', name: 'Aegis Slam', t: 'nova', m: 2.1, ml: .24, r: 160, mp: 22, cd: 6, req: 38, el: 'phys', slow: 1, fx: 'impacts/ground-slam' },
    { id: 'sb_grd3', name: 'Iron Bastion', t: 'buff', buff: { def: 55, hp: 180 }, bl: 10, dur: 20, mp: 24, cd: 26, req: 42, el: 'phys', fx: 'holy/divine-shield' },
    { id: 'sb_grd4', name: 'Titan Pillar', t: 'aoe', m: 4.0, ml: .46, r: 165, mp: 40, cd: 9.5, req: 45, el: 'phys', slow: 1, fx: 'nature/earth-spike' },
  ],
  weaponmaster: [
    { id: 'sb_wpm1', name: 'Tempest Slash', t: 'melee', hits: 3, m: 1.15, ml: .15, mp: 14, cd: 2.0, req: 35, el: 'wind', fx: 'melee/double-slash' },
    { id: 'sb_wpm2', name: 'Whirlwind', t: 'nova', m: 2.3, ml: .28, r: 155, mp: 24, cd: 5, req: 38, el: 'wind', fx: 'melee/spin-slash' },
    { id: 'sb_wpm3', name: 'Battle Focus', t: 'buff', buff: { atk: 38, crit: 10 }, bl: 6, dur: 18, mp: 20, cd: 24, req: 42, el: 'wind', fx: 'status/haste' },
    { id: 'sb_wpm4', name: 'Blade Storm', t: 'aoe', m: 4.6, ml: .54, r: 155, mp: 44, cd: 9, req: 45, el: 'wind', fx: 'nature/tornado' },
  ],
  duelist: [
    { id: 'sb_due1', name: 'Phantom Thrust', t: 'proj', m: 2.0, ml: .24, mp: 12, cd: 2.0, req: 35, el: 'phys', pierce: 3, fx: 'projectiles/energy-disc', hitFx: 'impacts/crit-hit' },
    { id: 'sb_due2', name: 'Cross Cut', t: 'melee', hits: 2, m: 1.65, ml: .20, mp: 16, cd: 3.2, req: 38, el: 'phys', dot: 1, fx: 'melee/dagger-flurry' },
    { id: 'sb_due3', name: 'Riposte Stance', t: 'buff', buff: { dodge: 18, aspd: 28 }, bl: 3, dur: 16, mp: 20, cd: 24, req: 42, el: 'wind', fx: 'status/haste' },
    { id: 'sb_due4', name: 'Execution Burst', t: 'aoe', m: 4.8, ml: .56, r: 135, mp: 42, cd: 9, req: 45, el: 'phys', fx: 'impacts/crit-hit' },
  ],
  arcane: [
    { id: 'sb_arc1', name: 'Arcane Lance', t: 'proj', m: 2.1, ml: .25, mp: 16, cd: 1.8, req: 35, el: 'arcane', pierce: 4, fx: 'projectiles/laser-bolt', hitFx: 'arcane/mana-burst' },
    { id: 'sb_arc2', name: 'Mana Nova', t: 'nova', m: 2.4, ml: .28, r: 165, mp: 26, cd: 5.5, req: 38, el: 'arcane', fx: 'arcane/mana-burst' },
    { id: 'sb_arc3', name: 'Arcane Shield', t: 'buff', buff: { def: 45, mp: 120 }, bl: 10, dur: 20, mp: 24, cd: 26, req: 42, el: 'arcane', fx: 'arcane/magic-circle-cast' },
    { id: 'sb_arc4', name: 'Starfall Pillar', t: 'aoe', m: 4.9, ml: .58, r: 165, mp: 48, cd: 9.5, req: 45, el: 'arcane', fx: 'arcane/star-fall' },
  ],
  elemental: [
    { id: 'sb_ele1', name: 'Frost Bolt', t: 'proj', m: 1.9, ml: .22, mp: 14, cd: 1.5, req: 35, el: 'cold', slow: 1, fx: 'ice/ice-lance', hitFx: 'ice/ice-shatter' },
    { id: 'sb_ele2', name: 'Frost Pillar', t: 'aoe', m: 2.8, ml: .32, r: 140, mp: 28, cd: 5.5, req: 38, el: 'cold', slow: 1, fx: 'ice/icicle-fall' },
    { id: 'sb_ele3', name: 'Flame Aura', t: 'buff', buff: { fire: 40, cold: 40 }, bl: 8, dur: 20, mp: 24, cd: 26, req: 42, el: 'fire', fx: 'fire/fire-ring' },
    { id: 'sb_ele4', name: 'Inferno Burst', t: 'aoe', m: 5.0, ml: .60, r: 170, mp: 50, cd: 10, req: 45, el: 'fire', dot: 1, fx: 'fire/fire-tornado' },
  ],
  necromancer: [
    { id: 'sb_nec1', name: 'Soul Bolt', t: 'proj', m: 1.95, ml: .23, mp: 15, cd: 1.6, req: 35, el: 'shadow', fx: 'projectiles/plasma-shot', hitFx: 'shadow/dark-explosion' },
    { id: 'sb_nec2', name: 'Soul Pillar', t: 'aoe', m: 2.7, ml: .31, r: 145, mp: 28, cd: 5.5, req: 38, el: 'shadow', slow: 1, fx: 'shadow/shadow-tendrils' },
    { id: 'sb_nec3', name: 'Dark Pact', t: 'buff', buff: { atk: 42, crit: 12 }, bl: 7, dur: 18, mp: 22, cd: 24, req: 42, el: 'shadow', fx: 'shadow/curse' },
    { id: 'sb_nec4', name: 'Death Nova', t: 'nova', m: 4.6, ml: .54, r: 180, mp: 46, cd: 9.5, req: 45, el: 'shadow', dot: 1, fx: 'shadow/dark-explosion' },
  ],
  shadow: [
    { id: 'sb_shd1', name: 'Shadow Rend', t: 'melee', hits: 2, m: 1.75, ml: .22, mp: 13, cd: 1.9, req: 35, el: 'shadow', fx: 'melee/claw-swipe' },
    { id: 'sb_shd2', name: 'Phantom Fan', t: 'multi', n: 5, m: 1.1, ml: .14, mp: 20, cd: 3.5, req: 38, el: 'shadow', fx: 'projectiles/energy-disc', hitFx: 'impacts/hit-spark' },
    { id: 'sb_shd3', name: 'Umbral Veil', t: 'buff', buff: { speed: 35, dodge: 20 }, bl: 3, dur: 16, mp: 20, cd: 24, req: 42, el: 'shadow', fx: 'shadow/shadow-flames' },
    { id: 'sb_shd4', name: 'Eclipse Burst', t: 'aoe', m: 4.8, ml: .56, r: 145, mp: 44, cd: 9, req: 45, el: 'shadow', fx: 'shadow/eclipse' },
  ],
  poison: [
    { id: 'sb_psn1', name: 'Venom Strike', t: 'melee', hits: 2, m: 1.5, ml: .18, mp: 12, cd: 1.8, req: 35, el: 'poison', dot: 1, fx: 'melee/dagger-flurry' },
    { id: 'sb_psn2', name: 'Venom Volley', t: 'multi', n: 5, m: 1.0, ml: .13, mp: 20, cd: 3.5, req: 38, el: 'poison', dot: 1, fx: 'projectiles/plasma-shot', hitFx: 'nature/acid-splash' },
    { id: 'sb_psn3', name: 'Toxic Coating', t: 'buff', buff: { atk: 32, aspd: 25 }, bl: 5, dur: 20, mp: 20, cd: 24, req: 42, el: 'poison', fx: 'status/poisoned' },
    { id: 'sb_psn4', name: 'Plague Burst', t: 'aoe', m: 4.5, ml: .52, r: 165, mp: 44, cd: 9, req: 45, el: 'poison', dot: 1, fx: 'nature/poison-cloud' },
  ],
  holy: [
    { id: 'sb_hly1', name: 'Holy Smite', t: 'proj', m: 1.9, ml: .22, mp: 14, cd: 1.6, req: 35, el: 'holy', fx: 'projectiles/laser-bolt', hitFx: 'holy/smite' },
    { id: 'sb_hly2', name: 'Judgment Pillar', t: 'aoe', m: 2.9, ml: .34, r: 145, mp: 28, cd: 5.5, req: 38, el: 'holy', fx: 'holy/holy-pillar' },
    { id: 'sb_hly3', name: 'Divine Grace', t: 'heal', m: .42, ml: .05, mp: 30, cd: 12, req: 42, el: 'holy', fx: 'holy/resurrection' },
    { id: 'sb_hly4', name: 'Sanctuary Nova', t: 'nova', m: 4.4, ml: .50, r: 175, mp: 46, cd: 9.5, req: 45, el: 'holy', fx: 'holy/sunburst' },
  ],
  support: [
    { id: 'sb_sup1', name: 'Spark Bolt', t: 'proj', m: 1.8, ml: .21, mp: 13, cd: 1.5, req: 35, el: 'bolt', pierce: 2, fx: 'projectiles/laser-bolt', hitFx: 'lightning/zap-hit' },
    { id: 'sb_sup2', name: 'Thunder Pillar', t: 'aoe', m: 2.7, ml: .32, r: 145, mp: 26, cd: 5.5, req: 38, el: 'bolt', fx: 'lightning/lightning-strike' },
    { id: 'sb_sup3', name: 'Wind Blessing', t: 'buff', buff: { aspd: 30, speed: 30 }, bl: 4, dur: 20, mp: 24, cd: 24, req: 42, el: 'bolt', fx: 'lightning/charge-up' },
    { id: 'sb_sup4', name: 'Revitalize Pulse', t: 'heal', m: .48, ml: .06, mp: 34, cd: 14, req: 45, el: 'bolt', fx: 'holy/heal-aoe' },
  ],
  darkpriest: [
    { id: 'sb_dkp1', name: 'Crimson Lash', t: 'melee', hits: 2, m: 1.65, ml: .20, mp: 14, cd: 2.0, req: 35, el: 'blood', fx: 'melee/whip-crack' },
    { id: 'sb_dkp2', name: 'Abyssal Nova', t: 'nova', m: 2.4, ml: .28, r: 160, mp: 26, cd: 5.5, req: 38, el: 'shadow', slow: 1, fx: 'shadow/black-hole' },
    { id: 'sb_dkp3', name: 'Blood Ritual', t: 'heal', m: .38, ml: .05, mp: 26, cd: 11, req: 42, el: 'blood', fx: 'shadow/life-steal' },
    { id: 'sb_dkp4', name: 'Cursed Burst', t: 'aoe', m: 4.7, ml: .55, r: 160, mp: 46, cd: 9.5, req: 45, el: 'shadow', dot: 1, fx: 'shadow/soul-drain' },
  ],
};
