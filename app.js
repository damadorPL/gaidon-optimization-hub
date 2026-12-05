let S = window.GAIADON_SUMMARY;
const T = window.GAIADON_TABLES;

const RELIC_NAMES = {
  '01': "Seraph's Remnant", '02': 'Sacrificial Altar', '03': 'Limbo Lantern', '04': 'Cursed Grasp',
  '05': 'Avarice Coin', '06': 'Frozen Horn', '07': 'Bound Wraith', '08': "Nature's Eye",
  '09': "Starweaver's Quill", '10': 'Fractured Seal', '11': 'Infernal Coil', '12': "Fate's Gamble",
  '13': 'Chained Scripture', '14': "Coven's Last Relic", '15': 'Dominion Crown', '16': 'Forgotten Veil',
  '17': 'Thunder Relic', '18': 'Crimson Crescent', '19': 'Forbidden Harvest', '20': 'Eternal Coil',
  '21': 'Celestial Arbiter', '22': "Winter's Embrace"
};

function fmtRelic(r) {
  const base = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
  const af = r.affix && r.affix !== 'NONE' ? `${r.affix[0] + r.affix.slice(1).toLowerCase()} ` : '';
  const sf = r.suffix && r.suffix !== 'NONE' ? ` of ${r.suffix[0] + r.suffix.slice(1).toLowerCase()}` : '';
  return `${af}${base}${sf} (T${r.tier} F${r.floor})`;
}


const MAP_NAMES = {
  '54': 'Gloomspire', '55': 'Cinderfall Keep', '56': 'Blightwood Grove',
  '57': 'Abyssal Trench', '58': 'Doomed Spire'
};

const STAT_DISPLAY = {
  HP: 'Max Health', ATTACK: 'Attack', ATTACK_SPEED: 'Attack Speed', CRIT_RATE: 'Crit Rate',
  CRIT_DAMAGE: 'Crit Damage', GOLD_BONUS: 'Gold Bonus', KILL_COUNT_BONUS: 'Kill Count',
  XP_BONUS: 'XP Bonus', GOLD_CRIT_RATE: 'Gold Crit Rate', ELITE_SPAWN_RATE: 'Elite Chance',
  CHAMPION_SPAWN_RATE: 'Champion Chance', ENEMY_HP_REDUCTION: 'Enemy HP Reduction',
  BOSS_DAMAGE: 'Boss Damage', BOSS_TOKEN_BONUS: 'Boss Token', '42': 'Boss Token', SKILL_COOLDOWN: 'Skill Cooldown', SLAY_CHANCE: 'Slay Chance',
  SPLASH_DAMAGE: 'Splash Damage', CORRUPTED_ESSENCE_BONUS: 'Corrupted Essence',
  CORRUPTED_PET_STAT_BONUS: 'Corrupted Pet Stat', CORRUPTED_HERO_STAT_BONUS: 'Corrupted Hero Stat',
  CORRUPTION_XP_BONUS: 'Corruption XP', ELEMENT_FIRE_DAMAGE: 'Fire Damage',
  ELEMENT_WATER_DAMAGE: 'Water Damage', ELEMENT_NATURE_DAMAGE: 'Nature Damage',
  ELEMENT_SHADOW_DAMAGE: 'Shadow Damage', ALL_ELEMENT_DAMAGE: 'All Element Damage',
  ALL_ELE_DMG: 'All Element Damage', ALL_ELEMENT_PENETRATION: 'All Element Penetration',
  RAGE_XP_BONUS: 'Rage XP', ATTACK_PER_LEVEL: 'Attack/Level', HP_PER_LEVEL: 'Health/Level',
  EMPOWERED_ESSENCE_BONUS: 'Empowered Essence', BERSERKER_XP: 'Berserker XP',
  ELEMENTALIST_XP: 'Elementalist XP', PIONEER_XP: 'Pioneer XP', DRUID_XP: 'Druid XP',
  ALL_DISCIPLINE_XP: 'All Discipline XP', DIVINITY_ATTACK: 'Divinity Attack',
  DIVINITY_HP: 'Divinity HP', DIVINITY_CRIT: 'Divinity Crit Rate',
  DIVINITY_CRIT_DMG: 'Divinity Crit Damage', DIVINITY_ATK_SPD: 'Divinity Attack Speed',
  FAVOUR_XP_BONUS: 'Favour XP', TRIAL_MARKS_BONUS: 'Trial Marks',
  DIVINITY_LIFESTEAL: 'Divinity Lifesteal', DIVINITY_DMG_REDUCTION: 'Divinity Dmg Reduction',
  EMPOWERED_BOON_STRENGTH: 'Empowered Boon Strength', ACHIEVEMENT_MASTERY: 'Achievement Mastery',
  EMPOWERED_BOON_XP: 'Empowered Boon XP', DOUBLE_XP_CHANCE: 'Double XP Chance',
  ENEMY_LEVEL_GOLD_BONUS: 'Enemy Level Gold', KEEP_LEVELS_ON_ASCENSION: 'Starting Level',
  CHARACTER_MAX_LEVEL_BONUS: 'Max Level', NERF: 'Nerf', REDUCE_SKILL_ISSUE: 'Nerf Bringer Buff',
  INCURSION_POINT_BONUS: 'Incursion Points', MEDALLION_XP_BONUS: 'Medallion XP', GEM_DUST_BONUS_AMOUNT: 'Gem Dust Amount',
  CRAFTING_XP_BONUS: 'Crafting XP', LOOM_OUTPUT_BONUS: 'Corrupted Loom',
  SKILL_POINTS_PER_CYCLE: 'Skillpoints/Cycle', PET_CARD_BONUS_LEVELS: 'Pet Bonus Level',
  PET_CARD_DROP_COUNT_BONUS: 'Pet Card Quantity', PET_CARD_DROP_CHANCE_BONUS: 'Pet Card Chance',
  RESOURCE_DROP_BONUS: 'Res. Quantity', RESOURCE_CHANCE_BONUS: 'Res. Chance',
  SKILL_TRAINER_TIME_REDUCTION: 'Skill Trainer Time Reduc.', BOOK_SKILL_LEVEL_BONUS: 'Skill Level',
  LIFE_LEECH_CHANCE: 'Life Steal Chance', MAX_WORLD_TIER: 'Max World Tier',
  CRAFTING_CRIT_CHANCE: 'Crafting Crit Chance', KEEP_ASCENSION_ON_TRANSCEND: 'Starting Ascension',
  CORRUPTED_DOMAIN_COST_REDUCTION: 'Domain Cost Reduction', ENEMY_DENSITY_BONUS: 'Enemy Density',
  MAX_EQUIPMENT_LEVEL: 'Max Equipment Level', EQUIPMENT_COST_REDUCTION: 'Equip. OoM Reduction',
  GEM_DUST_BONUS_CHANCE: 'Gem Dust Chance', CELESTIUM_ITEM_DROPPED_FLOOR_BONUS: 'Relic Dropped Floor',
  FESTIVAL_TOKEN: 'Festival Token Chance', DOUBLE_EVENT_TOKEN_CHANCE: '2x Festival Token',
  ELEMENT_FIRE_PENETRATION: 'Fire Penetration', ELEMENT_WATER_PENETRATION: 'Water Penetration',
  ELEMENT_NATURE_PENETRATION: 'Nature Penetration', ELEMENT_SHADOW_PENETRATION: 'Shadow Penetration',
  INCURSION_TITAN_STREAK_REDUCE: 'Incursion Titan Streak Reduc.', DOUBLE_PET_LEVELUP_CHANCE: '2x Pet Level-Up Chance'
};
const BUCKET_DISPLAY = { t0: 'Modifier', t1: 'Multiplier', t2: 'Mastery', t3: 'Gemcraft', t4: 'Taverncraft', t5: 'Soulcraft', t6: 'Base', BASE: 'Base', MODIFIER: 'Modifier', MULTIPLIER: 'Multiplier', MASTERY: 'Mastery', GEMCRAFT: 'Gemcraft', TAVERNCRAFT: 'Taverncraft', SOULCRAFT: 'Soulcraft' };

function formatStat(s) {
  const m = String(s).match(/^([A-Z0-9_]+)(?:\(([^)]+)\))?$/);
  if (!m) return s;
  const fallback = m[1].replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const name = STAT_DISPLAY[m[1]] || fallback;
  const b = m[2] && BUCKET_DISPLAY[m[2]] ? ` (${BUCKET_DISPLAY[m[2]]})` : '';
  return name + b;
}

let currentEssSet, currentGemSet, currentPetSet, currentHeroSet, currentRelicSet;
function recomputeSets() {
  currentEssSet = new Set(S.current_loadout.essences_empowered.map(e => e.essence_id));
  currentGemSet = new Set(S.current_loadout.gems_equipped.map(g => g.gem_id));
  currentPetSet = new Set(S.current_loadout.pets_active.map(p => p.id));
  currentHeroSet = new Set(S.current_loadout.heroes_active.map(h => h.id));
  currentRelicSet = new Set(S.current_loadout.relics_equipped.map(r => r.instance_id));
}
recomputeSets();

const SETUPS = {
  trials: {
    title: 'Celestium Trials — Floor 2,400 Push (Trial of Veyloris)',
    banner: '<strong>Floor 2,400 Push (Current: Floor 2,119 / 2,400 Max • Favour 30/40):</strong> You currently have <strong>0/20 Divine Power</strong>, <strong>0/15 Heavenly Precision</strong>, <strong>0/20 Heavenly Wrath</strong>, <strong>25 unspent Boon points</strong>, and Curse <strong>Trial of Enduring Foes (+150% Enemy HP)</strong> active. Reallocating Boons + Empowering Divine Power / Heavenly Wrath / Heavenly Precision will push you toward Floor 2,400.',
    boons: [
      { id: '01', name: 'Divine Power', lvl: '20 / 20', emp: true, desc: '+200% Divinity Attack (Empowered!)' },
      { id: '04', name: 'Heavenly Wrath', lvl: '20 / 20', emp: true, desc: '+200% Divinity Crit Damage (Empowered!)' },
      { id: '03', name: 'Heavenly Precision', lvl: '15 / 15', emp: true, desc: '+30% Divinity Crit Rate (Empowered!)' },
      { id: '02', name: 'Divine Vitality', lvl: '20 / 20', emp: false, desc: '+200% Divinity HP' },
      { id: '05', name: 'Celestial Armor', lvl: '15 / 15', emp: false, desc: '+45% Divinity Damage Reduction' },
      { id: '07', name: 'Trial of Enduring Foes (Curse)', lvl: '0 / 15 (Drop!)', emp: false, desc: 'Currently 15/15 (+150% Enemy HP) — turn off for DPS push' }
    ],
    essences: [
      { id: '27', name: 'Might of Valhalla', note: 'DIVINITY_ATTACK (Multiplier)' },
      { id: '28', name: 'Blood of Valhalla', note: 'DIVINITY_HP (Multiplier)' },
      { id: '29', name: "Eldryn's Protection", note: 'DIVINITY_DMG_REDUCTION' },
      { id: '30', name: "Archon's Boon", note: 'FAVOUR_XP_BONUS' },
      { id: '25', name: 'Myrralin Power', note: 'ATTACK (Gemcraft)' },
      { id: '07', name: "Khael'dar Fury", note: 'ATTACK (Mastery)' },
      { id: '21', name: 'Vaeralyn Unity', note: 'ALL_ELEMENT_DAMAGE' },
      { id: '03', name: 'Sharuun Precision', note: 'CRIT_RATE' },
      { id: '04', name: "Zyrrak's Wrath", note: 'CRIT_DAMAGE' }
    ],
    gems: [
      { id: '44', name: "Divinity's Embrace", note: "Archon's Covenant (Divinity Atk + Favour XP)" },
      { id: '45', name: 'Astral Heart', note: "Archon's Covenant 2-pc (Empowered Boon Strength!)" },
      { id: '21', name: 'Wansifu, The Parasite', note: '5-pc Shard of Fallen Beasts' },
      { id: '22', name: "Shikao's Hunger", note: '5-pc Shard of Fallen Beasts' },
      { id: '23', name: "Clytaemestra's Whisper", note: '5-pc Shard of Fallen Beasts' },
      { id: '24', name: "Denori's Fury", note: '5-pc Shard of Fallen Beasts' },
      { id: '25', name: "Fen's Pact", note: '5-pc Shard of Fallen Beasts' },
      { id: '42', name: 'Eternal Chronicle', note: '2-pc Legacy of the eternal (Ach. Mastery)' },
      { id: '43', name: 'Echoes of Glory', note: '2-pc Legacy of the eternal' },
      { id: '26', name: 'Bloodforce', note: 'ATTACK + ATTACK_PER_LEVEL (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'CRIT_RATE + CRIT_DAMAGE (Soulcraft)' },
      { id: '36', name: 'Ironheart', note: 'ATTACK_PER_LEVEL + HP_PER_LEVEL (Soulcraft)' }
    ],
    relicsNote: 'Keep your current 12 Divinity-focused relics equipped (Forgotten Veil, Thunder Relic, Nature\'s Eye, Fate\'s Gamble, Forbidden Harvest, Seraph\'s Remnant, Limbo Lantern, Infernal Coil, Eternal Coil, Frozen Horn, Avarice Coin, Dominion Crown).',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  bosses: {
    title: 'Doomed Spire (Map 58) & Bosses DPS (Boss Hunt / Titans)',
    banner: '<strong>Map 58 — Doomed Spire (Lvl 535,000 | Abyssal Tidal Legion / Water Faction | 3 enemies/wave):</strong> Jump from Map 56 (Lvl 335,000) to Doomed Spire requires pure burst DPS. Empower <strong>25 Myrralin Power (Gemcraft)</strong>, <strong>07 Khael\'dar Fury (Mastery)</strong>, <strong>02 Aegaryn Might (Multiplier)</strong>, and <strong>09 Vyrmor Dominance (Boss Dmg)</strong>; swap in your 4 inactive Crit T5 pets (<strong>100, 116, 132, 148</strong>) + <strong>86 Ragnarok</strong>; equip <strong>26 Bloodforce</strong>, <strong>28 Deadeye</strong>, and <strong>37+40 Primal Convergence</strong> (plus craft <strong>27 Ironwill + 30 Bossbane</strong> for 4-pc Warlord\'s Legacy!).',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'ATTACK — GEMCRAFT bucket (536k owned)' },
      { id: '07', name: "Khael'dar Fury", note: 'ATTACK — MASTERY bucket (1.15M owned)' },
      { id: '02', name: 'Aegaryn Might', note: 'ATTACK — MULTIPLIER bucket (1.19M owned)' },
      { id: '23', name: 'Torvath Strength', note: 'ATTACK_PER_LEVEL (567k owned)' },
      { id: '21', name: 'Vaeralyn Unity', note: 'ALL_ELEMENT_DAMAGE (4x value)' },
      { id: '03', name: 'Sharuun Precision', note: 'CRIT_RATE (multi-crit scaling)' },
      { id: '04', name: "Zyrrak's Wrath", note: 'CRIT_DAMAGE' },
      { id: '09', name: 'Vyrmor Dominance', note: 'BOSS_DAMAGE (1.16M owned)' },
      { id: '17', name: 'Fyralis Flame', note: 'ELEMENT_FIRE_DAMAGE (or 20 Shadow)' }
    ],
    gems: [
      { id: '21', name: 'Wansifu, The Parasite', note: '5-pc Shard of Fallen Beasts' },
      { id: '22', name: "Shikao's Hunger", note: '5-pc Shard of Fallen Beasts' },
      { id: '23', name: "Clytaemestra's Whisper", note: '5-pc Shard of Fallen Beasts' },
      { id: '24', name: "Denori's Fury", note: '5-pc Shard of Fallen Beasts' },
      { id: '25', name: "Fen's Pact", note: '5-pc Shard of Fallen Beasts' },
      { id: '42', name: 'Eternal Chronicle', note: '2-pc Legacy of the eternal (Ach. Mastery)' },
      { id: '43', name: 'Echoes of Glory', note: '2-pc Legacy of the eternal' },
      { id: '37', name: 'Infernal Edge', note: '2-pc Primal Convergence (All Ele Soulcraft!)' },
      { id: '40', name: 'Blackpulse', note: '2-pc Primal Convergence (Shadow + HP/Lvl)' },
      { id: '26', name: 'Bloodforce', note: 'ATTACK + ATTACK_PER_LEVEL (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'CRIT_RATE + CRIT_DAMAGE (Soulcraft)' },
      { id: '36', name: 'Ironheart', note: 'ATTACK_PER_LEVEL + HP_PER_LEVEL (Soulcraft)' }
    ],
    relicsNote: 'Swap 3 pure-Divinity relics (Towering Seraph\'s Remnant of Disciple [T14 F2400], Empowered Fate\'s Gamble of Eternal [T13 F1623], Towering Avarice Coin of Empowerment [T14 F2400]) for unequipped Soulcraft DPS relics in your bag: Soulbound Fractured Seal of Slaughter [T13 F1350] (Attack), Infernal Crimson Crescent [T13 F1974] (Attack Speed + Boss Dmg), Relentless Celestial Arbiter of Conquest [T13 F2023] (Attack Speed + Attack/Lvl).',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  campaign: {
    title: 'Campaign / Wave Farming DPS (Map 56, WT 69)',
    banner: '<strong>Wave Farming Optimization:</strong> Same multiplicative Attack/Crit/All-Ele core as Bosses, swapping Boss Damage essence for a second Elemental Damage essence (or keeping XP heroes <strong>02 Mystia / 08 Ser Galahad</strong> if leveling). All Apotheosis disciplines are already <strong>maxed</strong> at Paragon 15.',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'ATTACK — GEMCRAFT bucket' },
      { id: '07', name: "Khael'dar Fury", note: 'ATTACK — MASTERY bucket' },
      { id: '02', name: 'Aegaryn Might', note: 'ATTACK — MULTIPLIER bucket' },
      { id: '23', name: 'Torvath Strength', note: 'ATTACK_PER_LEVEL' },
      { id: '21', name: 'Vaeralyn Unity', note: 'ALL_ELEMENT_DAMAGE' },
      { id: '03', name: 'Sharuun Precision', note: 'CRIT_RATE' },
      { id: '04', name: "Zyrrak's Wrath", note: 'CRIT_DAMAGE' },
      { id: '17', name: 'Fyralis Flame', note: 'ELEMENT_FIRE_DAMAGE' },
      { id: '20', name: 'Umbralyn Shadows', note: 'ELEMENT_SHADOW_DAMAGE' }
    ],
    gems: [
      { id: '21', name: 'Wansifu, The Parasite', note: '5-pc Shard of Fallen Beasts' },
      { id: '22', name: "Shikao's Hunger", note: '5-pc Shard of Fallen Beasts' },
      { id: '23', name: "Clytaemestra's Whisper", note: '5-pc Shard of Fallen Beasts' },
      { id: '24', name: "Denori's Fury", note: '5-pc Shard of Fallen Beasts' },
      { id: '25', name: "Fen's Pact", note: '5-pc Shard of Fallen Beasts' },
      { id: '42', name: 'Eternal Chronicle', note: '2-pc Legacy of the eternal' },
      { id: '43', name: 'Echoes of Glory', note: '2-pc Legacy of the eternal' },
      { id: '37', name: 'Infernal Edge', note: '2-pc Primal Convergence' },
      { id: '40', name: 'Blackpulse', note: '2-pc Primal Convergence' },
      { id: '26', name: 'Bloodforce', note: 'ATTACK + ATTACK_PER_LEVEL' },
      { id: '28', name: 'Deadeye', note: 'CRIT_RATE + CRIT_DAMAGE' },
      { id: '36', name: 'Ironheart', note: 'ATTACK_PER_LEVEL + HP_PER_LEVEL' }
    ],
    relicsNote: 'Same Soulcraft DPS relics as Bosses: swap Towering Seraph\'s Remnant of Disciple, Empowered Fate\'s Gamble of Eternal, Towering Avarice Coin of Empowerment for Soulbound Fractured Seal of Slaughter, Infernal Crimson Crescent, Relentless Celestial Arbiter of Conquest.',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','168'],
    heroes: ['03','04','06','11','14','17','02','08']
  }
};

const PET_NOTES = {
  '100': 'Malphas — Crit Damage + Crit Rate',
  '116': 'Volcanis — Crit Damage + Crit Rate',
  '132': 'Grimvine — Crit Damage + Crit Rate',
  '148': 'Oceanus — Crit Damage + Crit Rate',
  '86': 'Ragnarok — Attack + Crit Damage + Boss Damage',
  '99': 'Baelrith — Attack + All Ele Dmg x2 + Shadow Dmg',
  '115': 'Scaldrax — Attack + All Ele Dmg x2 + Fire Dmg',
  '131': 'Scorpulon — Attack + All Ele Dmg x2 + Nature Dmg',
  '147': 'Inkstorm Enforcer — Attack + All Ele Dmg x2 + Water Dmg',
  '155': 'Malakar — Fire/Shadow/Water Mult + All Ele Mult',
  '156': 'Eldertide Sentinel — Nature/Water/Fire Mult',
  '157': 'Sir Denori of Doom — Attack Gemcraft + All Ele Mastery',
  '164': 'Cindralis — Fire Dmg Gemcraft + Attack Gemcraft',
  '167': 'Thrynn — Nature Dmg Gemcraft + Attack Gemcraft + Boss Dmg',
  '168': 'Dragoonus — Crit Rate Gemcraft + Atk Spd Mult (skip if AtkSpd >= 11)'
};

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
}

const CUSTOM_PRESETS_KEY = 'gaiadon_custom_presets';
function loadCustomPresets() {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveCustomPresets(list) {
  localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(list));
}

function loadAppliedMap() {
  try {
    const raw = localStorage.getItem('gaiadon_applied');
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch {
    return {};
  }
}
let sheetFilterQuery = '';
let liveSyncState = { status: '', cls: '' };

function initHeader() {
  const p = S.progression;
  const ct = p.celestium_tower || {};
  const floorStr = ct.current_floor ? ` • Trial Floor ${ct.current_floor.toLocaleString()}/2,400` : '';
  const metaText = `Save ${S.save_version} • ${MAP_NAMES[p.map_id] || ("Map " + p.map_id)} • World Tier ${p.world_tier} • Zarethion, The God-Scaled (Lvl ${p.divinity_01.level}, Rank ${p.divinity_01.rank}${floorStr})`;
  const syncHtml = liveSyncState.status
    ? `<span class="live-sync-ind ${liveSyncState.cls}"><span class="live-sync-dot"></span>${escapeHtml(liveSyncState.status)}</span>`
    : '';
  document.getElementById('save-meta').innerHTML = escapeHtml(metaText) + syncHtml;
  const unspentBoons = (S.trials_boons.total || 0) - (S.trials_boons.spent || 0);
  const pills = [
    { label: 'Ascension', val: p.ascension_lvl.toLocaleString() },
    { label: 'Transcendence', val: p.transcendence_lvl.toLocaleString() },
    { label: 'Apotheosis', val: `${p.apotheosis_lvl}${p.apotheosis_lvl >= 300 ? ' (Maxed)' : ''}` },
    { label: 'Paragon', val: S.apotheosis.paragon_level },
    { label: 'Relic Frags', val: (p.relic_fragments || 0).toLocaleString() },
    { label: 'Unspent Boon Pts', val: unspentBoons, warn: unspentBoons > 0 }
  ];
  document.getElementById('header-pills').innerHTML = pills
    .map(x => `<div class="pill ${x.warn ? 'warn' : ''}">${x.label}: <strong>${x.val}</strong></div>`)
    .join('');
}

function renderSetup(key) {
  const cfg = SETUPS[key];
  let html = `<div class="alert-banner">${cfg.banner}</div>`;
  html += `<div class="grid">`;

  if (cfg.boons) {
    html += `<div class="card"><h2>Trials Boons & Empowered Slots <span class="count">90 pts</span></h2><ul class="slot-list">`;
    for (const b of cfg.boons) {
      const badge = b.emp ? `<span class="badge equip">EMPOWER</span>` : (b.id === '07' ? `<span class="badge drop">DISABLE</span>` : `<span class="badge keep">MAX</span>`);
      html += `<li class="slot-item"><div><strong>${b.name}</strong><div class="meta">${b.desc}</div></div><div style="display:flex;gap:6px;align-items:center;"><span class="meta">${b.lvl}</span>${badge}</div></li>`;
    }
    html += `</ul></div>`;
  }

  // Essences
  html += `<div class="card"><h2>Empowered Essences <span class="count">9 slots</span></h2><ul class="slot-list">`;
  for (const e of cfg.essences) {
    const isKeep = currentEssSet.has(e.id);
    html += `<li class="slot-item"><div><strong>${e.name}</strong><div class="meta">${e.note}</div></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Gems
  html += `<div class="card"><h2>Equipped Gems <span class="count">12 slots</span></h2><ul class="slot-list">`;
  for (const g of cfg.gems) {
    const isKeep = currentGemSet.has(g.id);
    html += `<li class="slot-item"><div><strong>${g.name}</strong><div class="meta">${g.note}</div></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Pets
  html += `<div class="card"><h2>Active Pets <span class="count">14 slots</span></h2><ul class="slot-list">`;
  for (const pid of cfg.pets) {
    const isKeep = currentPetSet.has(pid);
    html += `<li class="slot-item"><div><strong>${PET_NOTES[pid] || pid}</strong></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Heroes
  html += `<div class="card"><h2>Active Heroes <span class="count">8 slots (12,13,15,18,19,20 passive)</span></h2><ul class="slot-list">`;
  for (const hid of cfg.heroes) {
    const isKeep = currentHeroSet.has(hid);
    html += `<li class="slot-item"><div><strong>${T.hero_names[hid] || hid}</strong></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Relics & Apotheosis
  html += `<div class="card"><h2>Relics & Apotheosis</h2>
    <p style="font-size:0.88rem;color:var(--text);margin-top:0;"><strong>Mausoleum Relics (12 slots):</strong> ${cfg.relicsNote}</p>
    <p style="font-size:0.88rem;color:var(--text);"><strong>Apotheosis (Maxed at Paragon ${S.apotheosis.paragon_level}):</strong> All 4 disciplines are <code>perma_active</code> and all skills are at max level for your current Paragon level (${S.apotheosis.unspent_points.toLocaleString()} overflow points cannot be spent).</p>
  </div>`;

  html += `</div>`;
  document.getElementById('app-content').innerHTML = html;
}

const CONDITIONS = {
  hero_dps: { label: 'Hero DPS (Attack / Crit / All-Ele)', desc: 'All-bucket Attack, Crit Rate/Dmg, All-Element' },
  doomed_spire: { label: 'Doomed Spire (Map 58 • Water)', desc: 'Lvl 535k burst, avoids Water resistance' },
  boss_dmg: { label: 'Bosses & Onslaught (Demon/Titan)', desc: 'Maximizes Boss Damage + single-target burst' },
  divinity_dps: { label: 'Divinity DPS (Celestium Trials)', desc: 'Divinity Atk/Crit/CritDmg + Boons' },
  floor_2400: { label: 'Trial Floor 2,400 Push (Max Floor)', desc: 'Zero curses, max Divinity DPS + survivability' },
  favour_xp: { label: 'Max Favour XP (Trials Leveling)', desc: 'Sacred Devotion + Curses + Archon Boon' },
  medallion_xp: { label: 'Max Medallion XP', desc: 'Medallion XP essences, pets, relics & gems' },
  craft_xp: { label: 'Max Crafting / Gemcutter XP', desc: 'Crafting XP essences, pets & relics' },
  gold_loom: { label: 'Max Gold & Corrupted Loom', desc: 'Gold Crit, Enemy Lvl Gold & Loom Output' },
  corruption: { label: 'Max Corruption & Essence', desc: 'Corruption XP, Corrupted Essence & Shard set' },
  xp_farm: { label: 'Max Character XP & Discipline XP', desc: 'XP Bonus, Double XP, XP Heroes & Discipline XP' },
  festival_tokens: { label: 'Max Festival Tokens (WT 69 Speed Farm)', desc: 'Maps 54–57 (14-spawn) + Atk Spd 11/s + 1-shot DPS + Mothership Buff 02 (2× Festive Tokens)' }
};

const QUICK_PRESETS = [
  { id: 'doomed', label: 'Doomed Spire DPS', conds: ['hero_dps', 'doomed_spire', 'boss_dmg'] },
  { id: 'onslaught', label: 'Onslaught / Boss DPS', conds: ['hero_dps', 'boss_dmg'] },
  { id: 'floor2400', label: 'Trial Floor 2,400', conds: ['divinity_dps', 'floor_2400'] },
  { id: 'favour', label: 'Max Favour XP', conds: ['favour_xp', 'divinity_dps'] },
  { id: 'medallion', label: 'Max Medallion XP', conds: ['medallion_xp'] },
  { id: 'craft', label: 'Max Gemcutter / Craft XP', conds: ['craft_xp'] },
  { id: 'gold', label: 'Max Gold & Loom', conds: ['gold_loom'] },
  { id: 'corrupt', label: 'Max Corruption XP', conds: ['corruption'] },
  { id: 'charxp', label: 'Max Char & Discipline XP', conds: ['xp_farm'] },
  { id: 'festival', label: 'Max Festival Tokens', conds: ['festival_tokens', 'hero_dps'] }
];

const PET_POOL = [
  { id: '100', name: 'Malphas', tags: ['CRIT_RATE','CRIT_DAMAGE','CORRUPTED_ESSENCE_BONUS'] },
  { id: '116', name: 'Volcanis', tags: ['CRIT_RATE','CRIT_DAMAGE','CORRUPTED_ESSENCE_BONUS'] },
  { id: '132', name: 'Grimvine', tags: ['CRIT_RATE','CRIT_DAMAGE','CORRUPTED_ESSENCE_BONUS'] },
  { id: '148', name: 'Oceanus', tags: ['CRIT_RATE','CRIT_DAMAGE','CORRUPTED_ESSENCE_BONUS'] },
  { id: '86',  name: 'Ragnarok', tags: ['ATTACK','CRIT_DAMAGE','BOSS_DAMAGE'] },
  { id: '99',  name: 'Baelrith', tags: ['ATTACK','ALL_ELEMENT_DAMAGE','ELEMENT_SHADOW_DAMAGE'] },
  { id: '115', name: 'Scaldrax', tags: ['ATTACK','ALL_ELEMENT_DAMAGE','ELEMENT_FIRE_DAMAGE'] },
  { id: '131', name: 'Scorpulon', tags: ['ATTACK','ALL_ELEMENT_DAMAGE','ELEMENT_NATURE_DAMAGE'] },
  { id: '147', name: 'Inkstorm Enforcer', tags: ['ATTACK','ALL_ELEMENT_DAMAGE','ELEMENT_WATER_DAMAGE'] },
  { id: '155', name: 'Malakar', tags: ['ALL_ELEMENT_DAMAGE','ELEMENT_FIRE_DAMAGE','ELEMENT_SHADOW_DAMAGE','ELEMENT_WATER_DAMAGE'] },
  { id: '156', name: 'Eldertide Sentinel', tags: ['ELEMENT_NATURE_DAMAGE','ELEMENT_WATER_DAMAGE','ELEMENT_FIRE_DAMAGE','CORRUPTION_XP_BONUS','RAGE_XP_BONUS','MEDALLION_XP_BONUS'] },
  { id: '157', name: 'Sir Denori of Doom', tags: ['ATTACK(t3)','ALL_ELEMENT_DAMAGE','INCURSION_POINT_BONUS'] },
  { id: '164', name: 'Cindralis', tags: ['ATTACK(t3)','ELEMENT_FIRE_DAMAGE','CORRUPTED_ESSENCE_BONUS','MEDALLION_XP_BONUS','INCURSION_POINT_BONUS'] },
  { id: '167', name: 'Thrynn', tags: ['ATTACK(t3)','ELEMENT_NATURE_DAMAGE','BOSS_DAMAGE','GOLD_CRIT_RATE'] },
  { id: '168', name: 'Dragoonus, Lord of Poor Decisions', tags: ['CRIT_RATE(t3)','ATTACK_SPEED','ELEMENT_FIRE_DAMAGE','LOOM_OUTPUT_BONUS'] },
  { id: '151', name: 'Clytaemestra, The Ancient', tags: ['ATTACK_PER_LEVEL','CORRUPTION_XP_BONUS','INCURSION_POINT_BONUS','KILL_COUNT_BONUS'] },
  { id: '153', name: 'Shikao, The Sa(d)ge', tags: ['ALL_ELEMENT_DAMAGE','MEDALLION_XP_BONUS','CRAFTING_XP_BONUS'] },
  { id: '160', name: 'Fen the Devourer', tags: ['ALL_ELEMENT_DAMAGE','CORRUPTION_XP_BONUS','MEDALLION_XP_BONUS','KILL_COUNT_BONUS'] },
  { id: '162', name: 'Wansifu, Master of Madness', tags: ['ATTACK_PER_LEVEL','BOSS_DAMAGE','XP_BONUS','CORRUPTION_XP_BONUS','GOLD_CRIT_RATE'] },
  { id: '165', name: 'Abyros', tags: ['ELEMENT_WATER_DAMAGE','KILL_COUNT_BONUS','CHARACTER_MAX_LEVEL_BONUS'] },
  { id: '166', name: 'Vorgrath', tags: ['ELEMENT_SHADOW_DAMAGE','CORRUPTION_XP_BONUS','CORRUPTED_ESSENCE_BONUS','INCURSION_POINT_BONUS'] },
  { id: '150', name: 'Tidewalker', tags: ['ATTACK(t2)','XP_BONUS','CHARACTER_MAX_LEVEL_BONUS'] },
  { id: '102', name: 'Morgath', tags: ['ATTACK(t2)','XP_BONUS','CHARACTER_MAX_LEVEL_BONUS'] },
  { id: '118', name: 'Tormentus', tags: ['ATTACK(t2)','XP_BONUS','CHARACTER_MAX_LEVEL_BONUS'] },
  { id: '134', name: 'Medusa', tags: ['ATTACK(t2)','XP_BONUS','CHARACTER_MAX_LEVEL_BONUS'] }
];

const HERO_POOL = [
  { id: '03', name: 'Seraphine', tags: ['ATTACK','CRIT_RATE'] },
  { id: '04', name: 'Valor', tags: ['ATTACK','CRIT_DAMAGE'] },
  { id: '05', name: 'Shadowstrike', tags: ['ATTACK'] },
  { id: '06', name: 'Whisperblade', tags: ['ATTACK'] },
  { id: '07', name: 'Raven', tags: ['ATTACK','GOLD_BONUS'] },
  { id: '02', name: 'Mystia', tags: ['ATTACK','XP_BONUS'] },
  { id: '08', name: 'Ser Galahad', tags: ['ATTACK','XP_BONUS'] },
  { id: '09', name: 'Thron Stoneforge', tags: ['ATTACK','LOOM_OUTPUT_BONUS'] },
  { id: '10', name: 'Eva Frostbinder', tags: ['ATTACK'] },
  { id: '11', name: 'Zephyr', tags: ['ATTACK','CORRUPTED_HERO_STAT_BONUS'] },
  { id: '14', name: 'Drakulya', tags: ['ATTACK(t1)','ELEMENT_SHADOW_DAMAGE','KILL_COUNT_BONUS'] },
  { id: '17', name: 'Overclocked Titan', tags: ['ATTACK_SPEED'] }
];

let selectedConditions = new Set(['hero_dps', 'doomed_spire', 'boss_dmg']);
let buildStance = localStorage.getItem('gaiadon_stance') || 'survivability';

function scoreStatTag(statStr, conds, stance = buildStance) {
  let s = 0;
  const isGC = stance === 'glass_cannon';
  const heroOn = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg');
  if (heroOn) {
    if (/^ATTACK(\(|$)/.test(statStr)) s += isGC ? 12 : 10;
    if (/^ATTACK\((t[123]|MULTIPLIER|SOULCRAFT)\)/.test(statStr)) s += isGC ? 7 : 6;
    if (/ATTACK_PER_LEVEL/.test(statStr)) s += isGC ? 9 : 8;
    if (/ALL_ELEMENT_DAMAGE|ALL_ELE_DMG/.test(statStr)) s += isGC ? 12 : 11;
    if (/^CRIT_RATE(\(|$)/.test(statStr)) s += isGC ? 10 : 9;
    if (/^CRIT_DAMAGE(\(|$)/.test(statStr)) s += isGC ? 10 : 9;
    if (/ATTACK_SPEED/.test(statStr)) s += isGC ? 6 : 5;
    if (/ELEMENT_FIRE_DAMAGE|ELEMENT_SHADOW_DAMAGE/.test(statStr)) s += conds.has('doomed_spire') ? 6 : 4;
    if (/ELEMENT_WATER_DAMAGE/.test(statStr)) s += conds.has('doomed_spire') ? 1 : 4;
    if (/ELEMENT_NATURE_DAMAGE/.test(statStr)) s += 4;
    if (/ALL_ELEMENT_PENETRATION|ELEMENT_.*_PENETRATION/.test(statStr)) s += 6;
    if (/ENEMY_HP_REDUCTION/.test(statStr)) s += 8;
    if (/KILL_COUNT_BONUS/.test(statStr)) s += 4;
    if (/^(HP|HP_PER_LEVEL|DAMAGE_REDUCTION|LIFE_LEECH_CHANCE|HEAL_ON_LEVEL|ALL_ELEMENT_RESISTANCE)(\(|$)/.test(statStr)) {
      s += isGC ? -6 : (conds.has('doomed_spire') ? 10 : 7);
    }
  }
  if (conds.has('boss_dmg') && /BOSS_DAMAGE/.test(statStr)) s += isGC ? 16 : 14;
  if (conds.has('divinity_dps') || conds.has('floor_2400')) {
    if (/DIVINITY_ATTACK/.test(statStr)) s += isGC ? 16 : 14;
    if (/DIVINITY_HP|DIVINITY_DMG_REDUCTION|DIVINITY_LIFESTEAL/.test(statStr)) s += isGC ? 2 : 13;
    if (/DIVINITY_CRIT_DMG/.test(statStr)) s += isGC ? 14 : 12;
    if (/^DIVINITY_CRIT(\(|$)/.test(statStr)) s += isGC ? 13 : 11;
    if (/DIVINITY_ATK_SPD/.test(statStr)) s += isGC ? 12 : 10;
    if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 13;
  }
  if (conds.has('favour_xp')) {
    if (/FAVOUR_XP_BONUS/.test(statStr)) s += 16;
    if (/DIVINITY_HP/.test(statStr)) s += isGC ? 3 : 13;
    if (/DIVINITY_DMG_REDUCTION|DIVINITY_LIFESTEAL/.test(statStr)) s += isGC ? 2 : 12;
    if (/EMPOWERED_BOON_XP|EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 10;
    if (/DIVINITY_ATTACK/.test(statStr)) s += isGC ? 12 : 8;
  }
  if (conds.has('medallion_xp') && /MEDALLION_XP_BONUS/.test(statStr)) s += 18;
  if (conds.has('craft_xp') && /CRAFTING_XP_BONUS|CRAFTING_CRIT_CHANCE/.test(statStr)) s += 18;
  if (conds.has('gold_loom') && /GOLD_BONUS|GOLD_CRIT_RATE|ENEMY_LEVEL_GOLD_BONUS|LOOM_OUTPUT_BONUS/.test(statStr)) s += 16;
  if (conds.has('corruption') && /CORRUPTION_XP_BONUS|CORRUPTED_ESSENCE_BONUS|CORRUPTED_PET_STAT_BONUS|CORRUPTED_HERO_STAT_BONUS/.test(statStr)) s += 16;
  if (conds.has('xp_farm') && /^(XP_BONUS|DOUBLE_XP_CHANCE|ALL_DISCIPLINE_XP|BERSERKER_XP|ELEMENTALIST_XP|PIONEER_XP|DRUID_XP|RAGE_XP_BONUS|CHARACTER_MAX_LEVEL_BONUS)(\(|$)/.test(statStr)) s += 15;
  if (conds.has('festival_tokens')) {
    if (/FESTIVAL_TOKEN/.test(statStr)) s += 20;
    if (/DOUBLE_EVENT_TOKEN_CHANCE/.test(statStr)) s += 18;
    if (/^ATTACK_SPEED(\(|$)/.test(statStr)) s += 16;
    if (/SLAY_CHANCE|SPLASH_DAMAGE|ENEMY_DENSITY_BONUS|WAVE_INSTANT_KILL/.test(statStr)) s += 15;
    if (/MAX_WORLD_TIER/.test(statStr)) s += 10;
    if (/^(ATTACK|ALL_ELEMENT_DAMAGE|ALL_ELE_DMG|CRIT_RATE|CRIT_DAMAGE)(\(|$)/.test(statStr)) s += 6;
  }
  return s;
}


function renderChips(items, cls = 'chip-muted') {
  const arr = Array.isArray(items) ? items : String(items).split(', ').filter(Boolean);
  if (!arr.length || (arr.length === 1 && arr[0] === 'None')) return '<span class="meta">None</span>';
  return '<div class="chip-list">' + arr.map(x => `<span class="chip ${cls}">${x}</span>`).join('') + '</div>';
}

function scoreTopEssences(conds) {
  return S.owned_inventory.essences.map(e => {
    let sc = e.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    if ((conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg')) && ['25','07','02'].includes(e.id)) sc += 4;
    return { ...e, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentEssSet.has(b.id)) - Number(currentEssSet.has(a.id)))).slice(0, 9);
}

function scoreTopPets(conds) {
  return PET_POOL.map(p => ({
    ...p,
    sc: p.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0)
  })).sort((a, b) => (b.sc - a.sc) || (Number(currentPetSet.has(b.id)) - Number(currentPetSet.has(a.id)))).slice(0, 14);
}


function summarizeTagDelta(gainedTags, lostTags) {
  const uniq = arr => [...new Set(arr.map(formatStat))];
  const g = uniq(gainedTags).slice(0, 4);
  const l = uniq(lostTags).slice(0, 3);
  const parts = [];
  if (g.length) parts.push('+' + g.join(', +'));
  if (l.length) parts.push('−' + l.join(', −'));
  return parts.join(' | ') || 'No stat change';
}

function computeMultiConditionRows(conds) {
  if (conds.size === 0) conds = new Set(['hero_dps']);
  const rows = [];
  const fmtList = arr => arr.length ? arr.join(', ') : 'None';
  const keyTag = [...conds].sort().join('+') + ':' + buildStance;

  const baseStatName = tag => formatStat(String(tag).replace(/\([^)]*\)$/, ''));
  const overallStatCounts = {};
  const countStat = tag => { const k = baseStatName(tag); overallStatCounts[k] = (overallStatCounts[k] || 0) + 1; };
  for (const e of S.current_loadout.essences_empowered) {
    (S.owned_inventory.essences.find(x => x.id === e.essence_id)?.stats || []).forEach(countStat);
  }
  for (const g of S.current_loadout.gems_equipped) {
    (S.owned_inventory.gems.find(x => x.gem_id === g.gem_id)?.stats || []).forEach(countStat);
  }
  for (const p of S.current_loadout.pets_active) {
    (PET_POOL.find(x => x.id === p.id)?.tags || []).forEach(countStat);
  }
  for (const h of S.current_loadout.heroes_active) {
    (HERO_POOL.find(x => x.id === h.id)?.tags || []).forEach(countStat);
  }
  for (const r of S.current_loadout.relics_equipped) {
    [...(r.base_stats || []), ...(r.affix_stats || []), ...(r.suffix_stats || [])].forEach(countStat);
  }
  const boonStatKeys = { '01':['DIVINITY_ATTACK'], '02':['DIVINITY_HP'], '03':['DIVINITY_CRIT'], '04':['DIVINITY_CRIT_DMG'], '05':['DIVINITY_DMG_REDUCTION'], '06':['FAVOUR_XP_BONUS'], '07':['FAVOUR_XP_BONUS'], '08':['FAVOUR_XP_BONUS'], '09':['FAVOUR_XP_BONUS'], '10':['FAVOUR_XP_BONUS'], '11':['CELESTIUM_ITEM_DROPPED_FLOOR_BONUS'] };
  for (const [bId, info] of Object.entries(S.trials_boons?.boons || {})) {
    if ((info?.level || 0) > 0 && boonStatKeys[bId]) boonStatKeys[bId].forEach(countStat);
  }
  for (const [dId, disc] of Object.entries(S.apotheosis?.disciplines || {})) {
    const tDisc = T.apotheosis?.[dId];
    for (const [sId, sk] of Object.entries(disc.skills || {})) {
      const stId = tDisc?.skills?.[sId]?.stat;
      if ((sk?.level || 0) > 0 && stId !== undefined) countStat(T.stat_names?.[stId] || String(stId));
    }
  }

  const buildStatDeltaHtml = (gainedTags, lostTags, label = 'Stat Changes (% to Overall)', baseCounts = overallStatCounts) => {
    const delta = {};
    for (const t of gainedTags) { const k = baseStatName(t); delta[k] = (delta[k] || 0) + 1; }
    for (const t of lostTags) { const k = baseStatName(t); delta[k] = (delta[k] || 0) - 1; }
    const entries = Object.entries(delta)
      .filter(([, v]) => v !== 0)
      .sort((a, b) => (b[1] > 0) - (a[1] > 0) || Math.abs(b[1]) - Math.abs(a[1]));
    if (!entries.length) return '';
    const chips = entries.map(([name, net]) => {
      const cur = baseCounts[name] || 0;
      const next = Math.max(0, cur + net);
      const pctStr = cur === 0 ? 'NEW' : `${net > 0 ? '+' : ''}${((net / cur) * 100).toFixed(0)}% overall`;
      return `<span class="chip ${net > 0 ? 'chip-add' : 'chip-drop'}">${name}: ${net > 0 ? '+' : ''}${net} (${cur}→${next}, ${pctStr})</span>`;
    }).join('');
    return `<div class="sub-section"><div class="sub-header"><span class="badge bucket">${label}</span></div><div class="chip-list">${chips}</div></div>`;
  };

  // Step 1: Score all owned Essences -> top 9
  const top9Ess = scoreTopEssences(conds);
  const wantEss = new Set(top9Ess.map(e => e.id));
  const curEssArr = S.current_loadout.essences_empowered.map(e => e.name);
  const dropEss = S.current_loadout.essences_empowered.filter(e => !wantEss.has(e.essence_id)).map(e => e.name);
  const addEss = top9Ess.filter(e => !currentEssSet.has(e.id)).map(e => `${e.name} (${e.stats.map(formatStat).join(', ')})`);
  const essGained = top9Ess.filter(e => !currentEssSet.has(e.id)).flatMap(e => e.stats);
  const essLost = S.current_loadout.essences_empowered.filter(e => !wantEss.has(e.essence_id))
    .flatMap(e => (S.owned_inventory.essences.find(x => x.id === e.essence_id)?.stats || []));
  rows.push({
    step: 'Step 1', id: `ess-${keyTag}`, system: 'Empowered Essences (9)',
    current: curEssArr.join(', '), currentArr: curEssArr,
    remove: fmtList(dropEss), removeArr: dropEss,
    equip: fmtList(addEss), equipArr: addEss,
    equipHtml: addEss.length ? renderChips(addEss, 'chip-add') + buildStatDeltaHtml(essGained, essLost) : null,
    status: addEss.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addEss.length === 0 ? 'Already Optimal — all 9 best Essences active' : `${addEss.length} swap(s): ${summarizeTagDelta(essGained, essLost)} — Helps: multiplies separate Attack/Crit/All-Ele buckets`
  });

  // Step 2: Score owned Gems -> top 12 + highlight craftable gems for optimal
  const gemScored = S.owned_inventory.gems.map(g => {
    let sc = g.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    if (['21','22','23','24','25'].includes(g.gem_id)) sc += conds.has('corruption') ? 22 : 8;
    if (['42','43'].includes(g.gem_id)) sc += conds.has('xp_farm') ? 20 : 7;
    if (['44','45'].includes(g.gem_id) && (conds.has('divinity_dps') || conds.has('floor_2400') || conds.has('favour_xp'))) sc += 20;
    if (['37','40'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg'))) sc += 12;
    return { ...g, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentGemSet.has(b.gem_id)) - Number(currentGemSet.has(a.gem_id))));
  const top12Gems = gemScored.slice(0, 12);
  const wantGem = new Set(top12Gems.map(g => g.gem_id));
  const curGemArr = S.current_loadout.gems_equipped.map(g => g.name);
  const dropGem = S.current_loadout.gems_equipped.filter(g => !wantGem.has(g.gem_id)).map(g => g.name);
  const addGem = top12Gems.filter(g => !currentGemSet.has(g.gem_id)).map(g => `${g.name} (${g.stats.map(formatStat).join(', ')})`);

  const optimalCraftTargets = (S.crafting_status?.craftable_gems || []).filter(g =>
    !g.owned && (
      (['27','30','31'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg'))) ||
      (['38','39'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('corruption'))) ||
      (g.gem_id === '06' && conds.has('medallion_xp')) ||
      (g.gem_id === '04' && conds.has('corruption')) ||
      (g.gem_id === '07' && conds.has('gold_loom'))
    )
  );
  const gemGained = top12Gems.filter(g => !currentGemSet.has(g.gem_id)).flatMap(g => g.stats);
  const gemLost = S.current_loadout.gems_equipped.filter(g => !wantGem.has(g.gem_id))
    .flatMap(g => (S.owned_inventory.gems.find(x => x.gem_id === g.gem_id)?.stats || []));
  const gemEquipPlain = fmtList(addGem) + (optimalCraftTargets.length ? ` | Craft for Optimal: ${optimalCraftTargets.map(g => g.name).join(', ')}` : '');
  const gemEquipHtml = renderChips(addGem, 'chip-add') + (optimalCraftTargets.length
    ? `<div class="chip-list" style="margin-top:6px;">${optimalCraftTargets.map(g =>
        `<span class="badge bucket">CRAFT FOR OPTIMAL: ${g.name} ${g.can_craft_now ? '(READY)' : '(NEED PREREQ)'}</span>`
      ).join('')}</div>`
    : '') + (addGem.length ? buildStatDeltaHtml(gemGained, gemLost) : '');

  rows.push({
    step: 'Step 2', id: `gem-${keyTag}`, system: 'Active Gems (12)',
    current: curGemArr.join(', '), currentArr: curGemArr,
    remove: fmtList(dropGem), removeArr: dropGem,
    equip: gemEquipPlain, equipHtml: gemEquipHtml,
    status: (addGem.length === 0 && optimalCraftTargets.length === 0) ? 'OPTIMAL' : 'CHANGE',
    impact: (addGem.length === 0 && optimalCraftTargets.length === 0) ? 'Already Optimal — all 12 best Gems equipped' : (() => {
      const craftNote = optimalCraftTargets.length ? ` • Craft ${optimalCraftTargets.length} set gem(s) for BiS` : '';
      return `${addGem.length} swap(s): ${summarizeTagDelta(gemGained, gemLost)}${craftNote} — Helps: replaces Gold/Utility with Soulcraft DPS & set bonuses`;
    })()
  });

  // Step 3: Score Pets -> top 14
  const top14Pets = scoreTopPets(conds);
  const wantPet = new Set(top14Pets.map(p => p.id));
  const curPetArr = S.current_loadout.pets_active.map(p => p.name);
  const dropPet = S.current_loadout.pets_active.filter(p => !wantPet.has(p.id)).map(p => p.name);
  const addPet = top14Pets.filter(p => !currentPetSet.has(p.id)).map(p => `${p.name} (${p.tags.slice(0,2).map(formatStat).join(', ')})`);
  const petGained = top14Pets.filter(p => !currentPetSet.has(p.id)).flatMap(p => p.tags);
  const petLost = S.current_loadout.pets_active.filter(p => !wantPet.has(p.id))
    .flatMap(p => (PET_POOL.find(x => x.id === p.id)?.tags || []));
  rows.push({
    step: 'Step 3', id: `pet-${keyTag}`, system: 'Active Pets (14)',
    current: curPetArr.join(', '), currentArr: curPetArr,
    remove: fmtList(dropPet), removeArr: dropPet,
    equip: fmtList(addPet), equipArr: addPet,
    equipHtml: addPet.length ? renderChips(addPet, 'chip-add') + buildStatDeltaHtml(petGained, petLost) : null,
    status: addPet.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addPet.length === 0 ? 'Already Optimal — all 14 best Pets active' : `${addPet.length} swap(s): ${summarizeTagDelta(petGained, petLost)} — Helps: boosts multi-crits & All-Element damage vs utility pets`
  });

  // Step 4: Score Heroes -> top 8
  const heroScored = HERO_POOL.map(h => ({
    ...h,
    sc: h.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0) + (['03','04','14','11','06'].includes(h.id) ? 3 : 0)
  })).sort((a, b) => (b.sc - a.sc) || (Number(currentHeroSet.has(b.id)) - Number(currentHeroSet.has(a.id))));
  const top8Heroes = heroScored.slice(0, 8);
  const wantHero = new Set(top8Heroes.map(h => h.id));
  const curHeroArr = S.current_loadout.heroes_active.map(h => h.name);
  const dropHero = S.current_loadout.heroes_active.filter(h => !wantHero.has(h.id)).map(h => h.name);
  const addHero = top8Heroes.filter(h => !currentHeroSet.has(h.id)).map(h => `${h.name} (${h.tags.map(formatStat).join(', ')})`);
  const heroGained = top8Heroes.filter(h => !currentHeroSet.has(h.id)).flatMap(h => h.tags);
  const heroLost = S.current_loadout.heroes_active.filter(h => !wantHero.has(h.id))
    .flatMap(h => (HERO_POOL.find(x => x.id === h.id)?.tags || []));
  rows.push({
    step: 'Step 4', id: `hero-${keyTag}`, system: 'Active Heroes (8)',
    current: curHeroArr.join(', '), currentArr: curHeroArr,
    remove: fmtList(dropHero), removeArr: dropHero,
    equip: fmtList(addHero), equipArr: addHero,
    equipHtml: addHero.length ? renderChips(addHero, 'chip-add') + buildStatDeltaHtml(heroGained, heroLost) : null,
    status: addHero.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addHero.length === 0 ? 'Already Optimal — all 8 best Heroes active' : `${addHero.length} swap(s): ${summarizeTagDelta(heroGained, heroLost)} — Helps: swaps XP/Loom heroes for Attack Speed & raw Attack`
  });

  // Step 5: Score all owned Relics -> top 12 (unique relic_id) + BiS Affixes/Suffixes for selected conditions
  const relicScored = S.owned_inventory.relics.map(r => {
    const allStats = [...r.base_stats, ...r.affix_stats, ...r.suffix_stats];
    let sc = allStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    sc += (r.rarity || 0) * 6 + (r.tier || 0) * 2 + (r.floor || 0) * 0.003;
    return { ...r, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentRelicSet.has(b.instance_id)) - Number(currentRelicSet.has(a.instance_id))));
  const seenRelicIds = new Set();
  const top12Relics = [];
  for (const r of relicScored) {
    if (seenRelicIds.has(r.relic_id)) continue;
    seenRelicIds.add(r.relic_id);
    top12Relics.push(r);
    if (top12Relics.length >= 12) break;
  }
  const wantRelic = new Set(top12Relics.map(r => r.instance_id));
  const dropRelic = S.current_loadout.relics_equipped.filter(r => !wantRelic.has(r.instance_id)).map(fmtRelic);
  const addRelic = top12Relics.filter(r => !currentRelicSet.has(r.instance_id)).map(fmtRelic);

  const scoreModPool = pool => Object.entries(pool || {})
    .filter(([name]) => !/^\d+$/.test(name))
    .map(([name, stats]) => ({
      name: name[0] + name.slice(1).toLowerCase(),
      stats,
      sc: (stats || []).reduce((sum, st) => sum + scoreStatTag(st, conds), 0)
    }))
    .filter(x => x.sc > 0)
    .sort((a, b) => b.sc - a.sc)
    .slice(0, 3);
  const topAffixes = scoreModPool(T.relic_affixes);
  const topSuffixes = scoreModPool(T.relic_suffixes);
  const bisAffixStr = topAffixes.map(a => `${a.name} (${a.stats.map(formatStat).join(', ')})`).join(' | ');
  const bisSuffixStr = topSuffixes.map(s => `${s.name} (${s.stats.map(formatStat).join(', ')})`).join(' | ');
  const bestInPool = (poolNames, statMap) => {
    let best = null;
    for (const n of (poolNames || [])) {
      const stats = statMap?.[n] || [];
      const sc = stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
      if (!best || sc > best.sc) best = { raw: n, name: n[0] + n.slice(1).toLowerCase(), stats, sc };
    }
    return best;
  };
  const perRelicRolls = [];
  const rollGained = [], rollLost = [];
  let totalRollFrags = 0;
  for (const r of top12Relics) {
    const pool = T.relic_pools?.[r.relic_id];
    if (!pool) continue;
    const baseName = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
    const curAfSc = (r.affix_stats || []).reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const curSfSc = (r.suffix_stats || []).reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const bestAf = bestInPool(pool.affixes, T.relic_affixes);
    const bestSf = bestInPool(pool.suffixes, T.relic_suffixes);
    const changes = [];
    if (bestAf && bestAf.sc > curAfSc && bestAf.raw !== r.affix) {
      changes.push(`Affix: ${r.affix === 'NONE' ? 'None' : r.affix[0] + r.affix.slice(1).toLowerCase()} → ${bestAf.name} (20k)`);
      totalRollFrags += 20000;
      rollGained.push(...bestAf.stats);
      rollLost.push(...(r.affix_stats || []));
    }
    if (bestSf && bestSf.sc > curSfSc && bestSf.raw !== r.suffix) {
      changes.push(`Suffix: ${r.suffix === 'NONE' ? 'None' : r.suffix[0] + r.suffix.slice(1).toLowerCase()} → ${bestSf.name} (25k)`);
      totalRollFrags += 25000;
      rollGained.push(...bestSf.stats);
      rollLost.push(...(r.suffix_stats || []));
    }
    if (changes.length) {
      perRelicRolls.push(`${baseName} (T${r.tier}): ${changes.join(', ')}`);
    }
  }

  const tierCostRange = (curT, maxT = 14) => {
    let sum = 0;
    for (let t = curT + 1; t <= maxT; t++) sum += 30 * t * t;
    return sum;
  };
  const floorCostRange = (curF, maxF = 2400) => {
    let sum = 0;
    for (let f = curF + 1; f <= maxF; f++) sum += Math.floor(f * 0.5);
    return sum;
  };
  const ownedFrags = S.progression?.relic_fragments || 0;

  const upgradePriorities = top12Relics
    .filter(r => r.rarity < 6 || r.tier < 14 || r.floor < 2400)
    .map(r => {
      const needs = [];
      let fragCost = 0;
      if (r.rarity < 6) needs.push(`Rarity R${r.rarity}→R6 (Kills)`);
      if (r.tier < 14) {
        const tc = tierCostRange(r.tier, 14);
        fragCost += tc;
        needs.push(`Tier T${r.tier}→T14 (${tc.toLocaleString()} frags)`);
      }
      if (r.floor < 2400) {
        const fc = floorCostRange(r.floor, 2400);
        fragCost += fc;
        needs.push(`Floor ${r.floor}→2400 (${fc.toLocaleString()} frags)`);
      }
      if (fragCost > 0) needs.push(`Total: ${fragCost.toLocaleString()} frags`);
      const roiScore = r.sc + (r.rarity || 0) * 2 + (14 - r.tier) * 2;
      return { r, needs, roiScore };
    })
    .sort((a, b) => b.roiScore - a.roiScore)
    .slice(0, 5)
    .map((x, idx) => `#${idx + 1} ${fmtRelic(x.r)} [${x.needs.join(', ')}]`);

  const relicEquipPlain = `${fmtList(addRelic)} || BiS Affixes: ${bisAffixStr} || BiS Suffixes: ${bisSuffixStr}` +
    (perRelicRolls.length ? ` || Roll on Current/Top12: ${perRelicRolls.join(' | ')}` : '') +
    (upgradePriorities.length ? ` || Upgrade Priority: ${upgradePriorities.join(' | ')}` : '');
  const relicGained = top12Relics.filter(r => !currentRelicSet.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const relicLost = S.current_loadout.relics_equipped.filter(r => !wantRelic.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const postRelicCounts = { ...overallStatCounts };
  for (const t of relicGained) { const k = baseStatName(t); postRelicCounts[k] = (postRelicCounts[k] || 0) + 1; }
  for (const t of relicLost) { const k = baseStatName(t); postRelicCounts[k] = Math.max(0, (postRelicCounts[k] || 0) - 1); }
  const relicEquipHtml = renderChips(addRelic, 'chip-add') +
    (addRelic.length ? buildStatDeltaHtml(relicGained, relicLost) : '') +
    `<div>
      <div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Affixes</span></div>
      <div class="chip-list">${topAffixes.map(a => `<span class="chip chip-add"><strong>${a.name}</strong> <span class="meta">${a.stats.map(formatStat).join(', ')}</span></span>`).join('')}</div></div>
      <div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Suffixes</span></div>
      <div class="chip-list">${topSuffixes.map(s => `<span class="chip chip-add"><strong>${s.name}</strong> <span class="meta">${s.stats.map(formatStat).join(', ')}</span></span>`).join('')}</div></div>
      ${perRelicRolls.length ? `<div class="sub-section"><div class="sub-header"><span class="badge equip">Proposed Relic Rolls (${totalRollFrags.toLocaleString()} frags • Owned: ${ownedFrags.toLocaleString()})</span></div><div class="chip-list">${perRelicRolls.map(x => `<span class="chip chip-add">${x}</span>`).join('')}</div>${buildStatDeltaHtml(rollGained, rollLost, 'Stat Changes After Affix/Suffix Rolls (% to Overall)', postRelicCounts)}</div>` : ''}
      ${upgradePriorities.length ? `<div class="sub-section"><div class="sub-header"><span class="badge keep">Upgrade Priority (Owned: ${ownedFrags.toLocaleString()} frags)</span></div><div class="chip-list">${upgradePriorities.map(x => `<span class="chip chip-add">${x}</span>`).join('')}</div></div>` : ''}
    </div>`;

  rows.push({
    step: 'Step 5', id: `relic-${keyTag}`, system: 'Mausoleum Relics (12)',
    current: `${S.current_loadout.relics_equipped.length} equipped`, currentArr: S.current_loadout.relics_equipped.map(fmtRelic),
    remove: fmtList(dropRelic), removeArr: dropRelic,
    equip: relicEquipPlain, equipHtml: relicEquipHtml,
    status: (addRelic.length === 0 && perRelicRolls.length === 0) ? 'OPTIMAL' : 'CHANGE',
    impact: (addRelic.length === 0 && perRelicRolls.length === 0) ? 'Already Optimal — best 12 Relics & legal Affixes/Suffixes' : `${addRelic.length} relic swap(s) • ${perRelicRolls.length} relic(s) have better legal Affix/Suffix rolls — Helps: adds Soulcraft Attack/Crit/Boss stats`
  });

  // Step 6: Trials Boons (dynamic points & unlocked empowered slots)
  const tb = S.trials_boons || {};
  const totalPts = tb.total || 0;
  const spentPts = tb.spent || 0;
  const unspentBoon = totalPts - spentPts;
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const boonNames = { '01':'Divine Power','02':'Divine Vitality','03':'Heavenly Precision','04':'Heavenly Wrath','05':'Celestial Armor','06':'Sacred Devotion','07':'Trial of Enduring Foes','08':'Trial of Unyielding Iron','09':'Trial of Enraging Ferocity','10':'Trial of Unholy Swiftness','11':'Divine Discovery' };
  const empSlotEntries = Object.entries(tb.empowered_slots || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const unlockedEmpSlots = empSlotEntries.filter(([, v]) => v && v.unlocked);
  const unlockedEmpCount = unlockedEmpSlots.length;
  const totalEmpSlots = empSlotEntries.length || 4;

  const curBoonsArr = Object.entries(boonNames)
    .filter(([id]) => bLvl(id) > 0)
    .map(([id, name]) => `${name}: ${bLvl(id)}`);
  unlockedEmpSlots.forEach(([slotId, info]) => {
    curBoonsArr.push(`Emp Slot ${slotId}: ${boonNames[info.boon] || info.boon || 'Empty'}`);
  });

  let { tgtMap, empPriority, boonImpact } = getTargetBoonsConfig(conds, buildStance);

  let boonRemoveArr = [];
  let boonBisArr = [];
  let boonEquipHtml = null;
  let boonStatus = 'OPTIMAL';

  if (tgtMap) {
    for (const [id, name] of Object.entries(boonNames)) {
      const cur = bLvl(id);
      const tgt = tgtMap[id] || 0;
      if (cur > tgt) boonRemoveArr.push(`${name} (${cur})`);
    }
    const bisBoonsList = Object.entries(tgtMap).map(([id, tgt]) => {
      const ok = bLvl(id) === tgt;
      return `${boonNames[id]} (${tgt})${ok ? ' ✓' : ''}`;
    });
    const curEmpSet = new Set(unlockedEmpSlots.map(([, info]) => info.boon).filter(Boolean));
    const targetEmp = empPriority.slice(0, unlockedEmpCount);
    const bisEmpList = targetEmp.map(id => `${boonNames[id]}${curEmpSet.has(id) ? ' ✓' : ''}`);

    const needsRespec = boonRemoveArr.length > 0;
    const allBoonsMatch = Object.entries(tgtMap).every(([id, tgt]) => bLvl(id) === tgt);
    const allEmpMatch = targetEmp.every(id => curEmpSet.has(id));
    boonStatus = (!needsRespec && allBoonsMatch && allEmpMatch) ? 'OPTIMAL' : 'CHANGE';
    if (boonStatus === 'OPTIMAL') {
      boonImpact = 'Already Optimal — all Boons & Empowered slots match target';
    } else {
      const dParts = [];
      const dAtk = (tgtMap['01'] || 0) - bLvl('01');
      const dCritDmg = (tgtMap['04'] || 0) - bLvl('04');
      const dCrit = (tgtMap['03'] || 0) - bLvl('03');
      const dFav = ((tgtMap['06'] || 0) - bLvl('06')) * 15 + (((tgtMap['07']||0)+(tgtMap['08']||0)+(tgtMap['09']||0)+(tgtMap['10']||0)) - (bLvl('07')+bLvl('08')+bLvl('09')+bLvl('10'))) * 3;
      const dHpCurse = ((tgtMap['07'] || 0) - bLvl('07')) * 10;
      if (dAtk !== 0) dParts.push(`Divinity Atk ${dAtk > 0 ? '+' : ''}${dAtk * 10}%`);
      if (dCritDmg !== 0) dParts.push(`Divinity Crit Dmg ${dCritDmg > 0 ? '+' : ''}${dCritDmg * 10}%`);
      if (dCrit !== 0) dParts.push(`Divinity Crit ${dCrit > 0 ? '+' : ''}${dCrit * 2}%`);
      if (dFav !== 0) dParts.push(`Favour XP ${dFav > 0 ? '+' : ''}${dFav}%`);
      if (dHpCurse !== 0) dParts.push(`Enemy HP ${dHpCurse > 0 ? '+' : ''}${dHpCurse}%`);
      if (!allEmpMatch) dParts.push(`Empowered slots updated`);
      boonImpact = dParts.join(' • ') || 'Reallocate Boon points';
    }

    const boonStatEffects = {
      '01': [['Divinity Attack', 10, true]],
      '02': [['Divinity HP', 10, true]],
      '03': [['Divinity Crit Rate', 2, true]],
      '04': [['Divinity Crit Damage', 10, true]],
      '05': [['Divinity Dmg Reduction', 3, true]],
      '06': [['Favour XP', 15, true]],
      '07': [['Favour XP', 3, true], ['Enemy HP Penalty', 10, false]],
      '08': [['Favour XP', 3, true], ['Enemy Shield Penalty', 10, false]],
      '09': [['Favour XP', 3, true], ['Enemy Attack Penalty', 5, false]],
      '10': [['Favour XP', 3, true], ['Enemy Atk Spd Penalty', 5, false]],
      '11': [['Relic Dropped Floor', 1, true]]
    };
    const curBoonTotals = {}, tgtBoonTotals = {}, isGoodStat = {};
    for (const [id, effs] of Object.entries(boonStatEffects)) {
      const c = bLvl(id), t = tgtMap[id] || 0;
      for (const [st, perLvl, goodPos] of effs) {
        curBoonTotals[st] = (curBoonTotals[st] || 0) + c * perLvl;
        tgtBoonTotals[st] = (tgtBoonTotals[st] || 0) + t * perLvl;
        isGoodStat[st] = goodPos;
      }
    }
    const boonDeltaChips = Object.keys(curBoonTotals).map(st => {
      const cur = curBoonTotals[st], next = tgtBoonTotals[st], net = next - cur;
      if (net === 0) return '';
      const pctStr = cur === 0 ? 'NEW' : `${net > 0 ? '+' : ''}${((net / cur) * 100).toFixed(0)}% total`;
      const cls = (isGoodStat[st] ? net > 0 : net < 0) ? 'chip-add' : 'chip-drop';
      return `<span class="chip ${cls}">${st}: ${net > 0 ? '+' : ''}${net}% (${cur}%→${next}%, ${pctStr})</span>`;
    }).filter(Boolean).join('');
    const boonDeltaHtml = boonDeltaChips
      ? `<div class="sub-section"><div class="sub-header"><span class="badge bucket">Stat Changes (% to Total)</span></div><div class="chip-list">${boonDeltaChips}</div></div>`
      : '';

    boonBisArr = [...bisBoonsList, ...bisEmpList.map(x => `Empower: ${x}`)];
    boonEquipHtml =
      (needsRespec ? `<div style="margin-bottom:8px;"><span class="badge drop">RESPEC NEEDED</span></div>` : '') +
      (conds.has('favour_xp') ? (() => {
        const opt = computeOptimalFarmFloor(conds, buildStance);
        const best = opt.best;
        const bpChips = opt.breakpoints.map(bp => {
          const lbl = bp.step === 0 ? 'BEST' : (bp.step > 0 ? `+${bp.step}` : `${bp.step}`);
          const pctStr = bp.step === 0 ? '0%' : `${bp.pctVsBest >= 0 ? '+' : ''}${bp.pctVsBest.toFixed(1)}%`;
          const cls = bp.step === 0 ? 'chip-add' : (!bp.survives ? 'chip-drop' : 'chip-muted');
          return `<span class="chip ${cls}" style="width:fit-content;"><strong>${lbl}</strong> F${bp.fl.toLocaleString()} — ${bp.xpPerSec.toFixed(0)} XP/s (${bp.kps.toFixed(2)} KPS • ${bp.baseXp} base XP • ${bp.survLabel} • ${pctStr})</span>`;
        });
        return `<div style="margin-bottom:10px;">
          <div class="sub-header"><span class="badge keep">Optimal Farm Floor: ${best.fl.toLocaleString()}</span> <span class="meta">${best.xpPerSec.toFixed(0)} XP/s (${best.kps.toFixed(2)} KPS • ${best.baseXp} base XP/kill • +${opt.favourBonusPct}% Favour • ${best.survLabel})</span></div>
          <div style="display:flex;flex-direction:column;gap:5px;">${bpChips.join('')}</div>
        </div>`;
      })() : '') +
      `<div class="sub-section"><div class="sub-header"><span class="badge equip">BiS Boons (${totalPts} pts)</span></div>${renderChips(bisBoonsList, 'chip-add')}</div>` +
      `<div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Empowered (${unlockedEmpCount})</span></div>${renderChips(bisEmpList, 'chip-add')}</div>` +
      boonDeltaHtml;
  }

  rows.push({
    step: 'Step 6', id: `boon-${keyTag}`,
    system: `Trials Boons (${spentPts}/${totalPts} pts • ${unlockedEmpCount} Emp)`,
    current: curBoonsArr.join(', '), currentArr: curBoonsArr,
    remove: fmtList(boonRemoveArr), removeArr: boonRemoveArr,
    equip: tgtMap ? fmtList(boonBisArr) : 'N/A (no Celestium condition checked)',
    equipArr: tgtMap ? boonBisArr : ['N/A (no Celestium condition checked)'],
    equipHtml: boonEquipHtml,
    status: boonStatus,
    impact: boonImpact
  });

  // Step 7: Score all missing Craftable Gems against checked conditions
  const missingCraftGems = (S.crafting_status?.craftable_gems || [])
    .filter(g => !g.owned)
    .map(g => {
      let sc = g.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
      if (['27','30'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg'))) sc += 14;
      if (g.gem_id === '31' && (conds.has('boss_dmg') || conds.has('doomed_spire') || conds.has('hero_dps'))) sc += 12;
      if (['38','39'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire'))) sc += 10;
      if (g.gem_id === '06' && conds.has('medallion_xp')) sc += 16;
      if (g.gem_id === '04' && conds.has('corruption')) sc += 14;
      if (g.gem_id === '07' && conds.has('gold_loom')) sc += 14;
      if (g.can_craft_now && sc > 0) sc += 3;
      return { ...g, sc };
    })
    .filter(g => g.sc > 0)
    .sort((a, b) => b.sc - a.sc);

  const topCraftPlain = missingCraftGems.slice(0, 8).map(g => {
    const tag = g.can_craft_now
      ? '[CRAFT NOW]'
      : `[Need: ${g.mats.filter(m => !m.ok).map(m => m.name).join(' + ') || 'Recipe/Lvl'}]`;
    const setNote = g.set_name ? ` • ${g.set_name}` : '';
    return `${g.name} (${g.stats.map(formatStat).join(', ')}${setNote}) ${tag}`;
  });
  const topCraftHtml = missingCraftGems.slice(0, 8).map(g => {
    const isSetCore = ['27','30','31','38','39'].includes(g.gem_id);
    const statusBadge = g.can_craft_now
      ? '<span class="badge equip">CRAFT NOW</span>'
      : `<span class="badge drop">Need: ${g.mats.filter(m => !m.ok).map(m => m.name).join(' + ') || 'Recipe/Lvl'}</span>`;
    const setBadge = g.set_name ? ` <span class="badge ${isSetCore ? 'bucket' : 'keep'}">${g.set_name}</span>` : '';
    return `<div style="margin-bottom:5px;"><strong>${g.name}</strong> <span class="meta">(${g.stats.map(formatStat).join(', ')})</span> ${setBadge} ${statusBadge}</div>`;
  }).join('');

  rows.push({
    step: 'Step 7', id: `craft-${keyTag}`, system: 'Gems to Craft (Gemcutter)',
    current: `${S.owned_inventory.gems.length} owned • ${missingCraftGems.length} relevant missing`,
    remove: 'None',
    equip: topCraftPlain.length ? topCraftPlain.join(' | ') : 'All relevant gems for selected conditions are already owned',
    equipHtml: topCraftHtml || 'All relevant gems for selected conditions are already owned',
    status: topCraftPlain.length ? 'CHANGE' : 'OPTIMAL',
    impact: topCraftPlain.length === 0 ? 'All relevant gems for selected conditions already owned' : (() => {
      const ready = missingCraftGems.filter(g => g.can_craft_now).length;
      const needPrereq = missingCraftGems.length - ready;
      const topNames = missingCraftGems.slice(0, 3).map(g => g.name).join(', ');
      return `${ready} ready to craft now • ${needPrereq} need prerequisite gem/recipe — Top targets: ${topNames}`;
    })()
  });

  return rows;
}

function getTargetBoonsConfig(conds, stance = buildStance) {
  let tgtMap = null;
  let empPriority = [];
  let boonImpact = 'Only affects Celestium Trials';
  const isGC = stance === 'glass_cannon';
  if ((conds.has('divinity_dps') || conds.has('floor_2400')) && conds.has('favour_xp')) {
    if (isGC) {
      tgtMap = { '01':20, '04':20, '03':15, '06':15, '07':10, '08':10 };
      empPriority = ['01', '06', '04', '03'];
      boonImpact = 'Glass Cannon: Max Divinity DPS + Favour XP';
    } else {
      tgtMap = { '01':15, '04':15, '02':20, '05':15, '06':15, '07':10 };
      empPriority = ['02', '06', '01', '05'];
      boonImpact = 'Survivability: Empowered Divine Vitality + Celestial Armor + Favour XP';
    }
  } else if (conds.has('favour_xp')) {
    if (isGC) {
      tgtMap = { '06':15, '07':15, '08':15, '09':15, '10':15, '01':15 };
      empPriority = ['06', '01', '07', '04'];
      boonImpact = 'Glass Cannon Favour XP (+405% Favour XP + Divine Power 01)';
    } else {
      tgtMap = { '06':15, '07':15, '08':15, '09':15, '10':15, '02':15 };
      empPriority = ['06', '02', '07', '05'];
      boonImpact = 'Survivability Favour XP (+405% Favour XP + Divine Vitality HP to tank Curses 09/10)';
    }
  } else if (conds.has('divinity_dps') || conds.has('floor_2400')) {
    if (isGC) {
      tgtMap = { '01':20, '03':15, '04':20, '02':20, '11':15 };
      empPriority = ['01', '04', '03', '02'];
      boonImpact = 'Glass Cannon Floor Push: Pure Divinity Atk/Crit/CritDmg Empowered (01/04/03)';
    } else {
      tgtMap = { '01':20, '03':15, '04':20, '02':20, '05':15 };
      empPriority = ['01', '02', '04', '05'];
      boonImpact = 'Survivability Floor Push: Zero curses + Empowered Divine Vitality (25%/s regen) + Celestial Armor';
    }
  }
  return { tgtMap, empPriority, boonImpact };
}

/**
 * Models Celestium Trials survivability, KPS, and Favour XP/sec across 50-floor breakpoints.
 * Anchored to savedata KPM/floor and highest_cleared_floor; uses inferred 1.016/floor scaling.
 */
function computeOptimalFarmFloor(conds, stance = buildStance) {
  const ct = S.progression.celestium_tower || {};
  const tb = S.trials_boons || {};
  const hi = ct.highest_cleared_floor || ct.current_floor || 2118;
  const anchorFloor = ct.current_floor || hi;
  const anchorKpm = Math.max(1, ct.kpm || 144);

  const FLOOR_SCALE = 1.016;
  const HP_SCALE = 1.008; // Calibrated to F1950 (~155-161 KPM) vs F2050 (151 KPM screenshot)
  const ATK_SPD_CAP = 11.0;
  const SPAWN_DELAY = 0.2818; // Trials single-target spawn/respawn cap (~161 KPM / 2.68 KPS max; no full-board 1-shot)
  const PUSH_EHP_BASE = 4.2;

  const unlockedEmpCount = Object.values(tb.empowered_slots || {}).filter(v => v && v.unlocked).length;
  const { tgtMap, empPriority } = getTargetBoonsConfig(conds, stance);
  const boonMap = tgtMap || Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const empSet = tgtMap
    ? new Set(empPriority.slice(0, unlockedEmpCount))
    : new Set(tb.empowered || []);

  const evalBuildStats = (bMap, eSet) => {
    const b = id => bMap[id] || 0;
    const isE = id => eSet.has(id);
    const divAtk = 1 + 0.10 * b('01') * (isE('01') ? 1.5 : 1);
    const divCrit = 0.50 + 0.02 * b('03') * (isE('03') ? 1.5 : 1);
    const divCritDmg = 2.0 + 0.10 * b('04') * (isE('04') ? 1.5 : 1);
    const dps = divAtk * (1 + divCrit * (divCritDmg - 1));
    const curseEhp = ((1 + 0.10 * b('07') * (isE('07') ? 1.5 : 1)) + (1 + 0.10 * b('08') * (isE('08') ? 1.5 : 1))) / 2;

    const hpMult = 1 + 0.10 * b('02') * (isE('02') ? 1.5 : 1);
    const dr = Math.min(0.85, 0.03 * b('05') * (isE('05') ? 1.5 : 1));
    const regen = isE('02') ? 1.35 : 1.0;
    const playerEhp = (hpMult / (1 - dr)) * regen;
    const curseDmg = (1 + 0.05 * b('09') * (isE('09') ? 1.5 : 1)) * (1 + 0.05 * b('10') * (isE('10') ? 1.5 : 1));
    const favourBonusPct = 15 * b('06') + 3 * (b('07') + b('08') + b('09') + b('10'));
    return { dps, curseEhp, playerEhp, curseDmg, favourBonusPct };
  };

  const curBoons = Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const curEmp = new Set(tb.empowered || []);
  const anchorStats = evalBuildStats(curBoons, curEmp);
  const targetStats = evalBuildStats(boonMap, empSet);

  // Near the ~161 KPM 1-shot cap, KPM saturates and hides overkill; calibrate to F2050 @ 151 KPM (~1.27 hits)
  const anchorHits = (anchorKpm >= 155 && anchorFloor <= 2050)
    ? 1.27 * Math.pow(HP_SCALE, anchorFloor - 2050)
    : Math.max(1.0, (60 / anchorKpm - SPAWN_DELAY) * ATK_SPD_CAP);
  const relDps = targetStats.dps / anchorStats.dps;
  const relCurseEhp = targetStats.curseEhp / anchorStats.curseEhp;
  const relSurv = targetStats.playerEhp / PUSH_EHP_BASE;
  const favourMult = 1 + targetStats.favourBonusPct / 100;

  const candidates = [];
  let best = null;
  for (let fl = 50; fl <= 2400; fl += 50) {
    const baseXp = 1 + Math.floor(fl / 50);
    const survRatio = relSurv / (Math.pow(FLOOR_SCALE, fl - hi) * targetStats.curseDmg);
    const survives = survRatio >= 1.0;
    const survLabel = !survives
      ? `Dies ${survRatio.toFixed(2)}×`
      : (survRatio >= 1.25 ? `Safe ${survRatio.toFixed(1)}×` : `Tight ${survRatio.toFixed(2)}×`);
    const hitsToKill = anchorHits * Math.pow(HP_SCALE, fl - anchorFloor) * relCurseEhp / relDps;
    const effHits = Math.max(1.0, hitsToKill);
    const kps = survives ? (1 / (SPAWN_DELAY + effHits / ATK_SPD_CAP)) : 0;
    const xpPerSec = baseXp * favourMult * kps;
    const row = { fl, baseXp, survRatio, survives, survLabel, hitsToKill, kps, xpPerSec };
    candidates.push(row);
    if (!best || row.xpPerSec > best.xpPerSec) best = row;
  }

  const bestIdx = candidates.findIndex(r => r.fl === best.fl);
  const breakpoints = [];
  for (let step = -3; step <= 3; step++) {
    const idx = bestIdx + step;
    if (idx < 0 || idx >= candidates.length) continue;
    const r = candidates[idx];
    const pctVsBest = best.xpPerSec > 0 ? (((r.xpPerSec - best.xpPerSec) / best.xpPerSec) * 100) : 0;
    breakpoints.push({ ...r, step, pctVsBest });
  }

  return { best, breakpoints, favourBonusPct: targetStats.favourBonusPct, favourMult };
}

function computeProjectedDpsGain(conds) {
  const effectiveConds = conds && conds.size ? conds : new Set(['hero_dps']);
  const wantEss = new Set(scoreTopEssences(effectiveConds).map(e => e.id));
  const wantPet = new Set(scoreTopPets(effectiveConds).map(p => p.id));

  const factors = [];
  let mult = 1;

  // 8-bucket multiplicative Attack & Crit/Elemental Essence swaps
  const essBuckets = [
    { id: '25', label: 'Gemcraft Atk (Myrralin)', factor: 4.0 },
    { id: '07', label: "Mastery Atk (Khael'dar)", factor: 3.5 },
    { id: '02', label: 'Multiplier Atk (Aegaryn)', factor: 3.5 },
    { id: '23', label: 'Atk/Level (Torvath)', factor: 1.5 },
    { id: '09', label: 'Boss Dmg (Vyrmor)', factor: 1.8 },
    { id: '21', label: 'All-Ele (Vaeralyn)', factor: 1.6 },
    { id: '03', label: 'Crit Rate (Sharuun)', factor: 1.4 },
    { id: '04', label: "Crit Dmg (Zyrrak's)", factor: 1.4 }
  ];
  for (const b of essBuckets) {
    if (!currentEssSet.has(b.id) && wantEss.has(b.id)) {
      mult *= b.factor;
      factors.push(`${b.label}: ~${b.factor}×`);
    }
  }

  // T5 Crit Pets (100, 116, 132, 148)
  const newCritPets = ['100','116','132','148'].filter(id => !currentPetSet.has(id) && wantPet.has(id));
  if (newCritPets.length > 0) {
    const critPetFactor = Math.pow(1.55, newCritPets.length);
    mult *= critPetFactor;
    factors.push(`+${newCritPets.length} T5 Crit Pets: ~${critPetFactor.toFixed(1)}×`);
  }

  // Ragnarok (86)
  if (!currentPetSet.has('86') && wantPet.has('86')) {
    mult *= 1.45;
    factors.push('Ragnarok (Atk/Crit/Boss): ~1.45×');
  }

  // Gemcraft Attack Pets (157, 164, 167)
  const newGemPets = ['157','164','167'].filter(id => !currentPetSet.has(id) && wantPet.has(id));
  if (newGemPets.length > 0) {
    const gemPetFactor = Math.pow(1.3, newGemPets.length);
    mult *= gemPetFactor;
    factors.push(`+${newGemPets.length} Gemcraft Atk Pets: ~${gemPetFactor.toFixed(1)}×`);
  }

  return { mult, factors, isOptimal: factors.length === 0 };
}

function renderReadinessPanel(conds) {
  const ct = S.progression.celestium_tower || {};
  const curFloor = ct.current_floor || 0;
  const favLvl = ct.favour_level || 0;
  const kpm = ct.kpm || 0;
  const tb = S.trials_boons || {};
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const curse07 = bLvl('07');
  const empSet = new Set(tb.empowered || []);
  const divBoonsReady = bLvl('01') >= 20 && bLvl('03') >= 15 && bLvl('04') >= 20 && curse07 === 0 && ['01','03','04'].every(id => empSet.has(id));

  const hasAllAtkBuckets = currentEssSet.has('25') && currentEssSet.has('07') && currentEssSet.has('02');
  const hasCritPets = ['100','116','132','148'].every(id => currentPetSet.has(id));
  const doomedReady = hasAllAtkBuckets && hasCritPets;
  const divSurvReady = bLvl('01') >= 20 && bLvl('02') >= 20 && bLvl('03') >= 15 && bLvl('04') >= 20 && bLvl('05') >= 15 && curse07 === 0 && empSet.has('02');

  const readyCraftCount = (S.crafting_status?.craftable_gems || []).filter(g => !g.owned && g.can_craft_now).length;
  const missingCraftCount = (S.crafting_status?.craftable_gems || []).filter(g => !g.owned).length;

  const hasCombatCond = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg') || conds.has('divinity_dps') || conds.has('floor_2400');
  const dpsGain = computeProjectedDpsGain(conds);
  const multStr = !hasCombatCond
    ? (dpsGain.isOptimal ? 'Optimal' : `${dpsGain.factors.length} Swap(s)`)
    : (dpsGain.isOptimal
      ? '1.0× (Optimal)'
      : `~${dpsGain.mult >= 100 ? Math.round(dpsGain.mult).toLocaleString() : dpsGain.mult.toFixed(1)}×`);
  const dpsBannerTitle = hasCombatCond
    ? 'Projected Combat DPS Gain (8-Bucket Formula • attribute.gdc)'
    : 'Selected Farming / Progression Preset Status';
  const dpsBannerHtml = `
    <div class="dps-banner ${dpsGain.isOptimal ? '' : 'pending'}">
      <div>
        <div class="step-num" style="margin-bottom:4px;">${dpsBannerTitle}</div>
        <div style="font-size:0.84rem;color:var(--text);">
          ${dpsGain.isOptimal
            ? 'All proposed Essences &amp; Pets for your selected conditions are already active.'
            : (hasCombatCond
              ? 'Estimated multiplicative Attack × Crit boost from proposed Essence &amp; Pet swaps:'
              : 'Proposed Essence &amp; Pet swaps to maximize your selected farming/progression goals:')}
        </div>
        ${dpsGain.factors.length
          ? `<div class="chip-list" style="margin-top:6px;">${dpsGain.factors.map(f => `<span class="chip chip-add">${escapeHtml(f)}</span>`).join('')}</div>`
          : ''}
      </div>
      <div class="dps-banner-mult">${multStr}</div>
    </div>`;

  const doomedGain = computeProjectedDpsGain(new Set(['hero_dps', 'doomed_spire', 'boss_dmg']));
  const bossGain = computeProjectedDpsGain(new Set(['hero_dps', 'boss_dmg']));
  const doomedTargeting = conds.has('doomed_spire') || conds.has('hero_dps');
  const trialsTargeting = conds.has('divinity_dps') || conds.has('floor_2400') || conds.has('favour_xp');
  const fmtMult = m => m >= 100 ? `${Math.round(m).toLocaleString()}×` : `${m.toFixed(1)}×`;

  const stanceLabel = buildStance === 'glass_cannon' ? 'Glass Cannon' : 'Survivability';
  const trialsReady = buildStance === 'glass_cannon' ? divBoonsReady : divSurvReady;
  let trialsCardStatus = trialsReady
    ? `YES — Push Ready (${stanceLabel})`
    : (buildStance === 'glass_cannon' ? 'NO — Allocate 01/03/04 Boons' : 'NO — Empower Divine Vitality');
  let trialsCardOk = trialsReady;
  let trialsCardDetail = trialsReady
    ? `At ${kpm} KPM (${stanceLabel} mode) with zero curses.`
    : (buildStance === 'glass_cannon'
      ? `At ${kpm} KPM • Max & Empower Divine Power + Heavenly Wrath + Heavenly Precision (zero curses).`
      : `At ${kpm} KPM • Empower Divine Power + Divine Vitality + Heavenly Wrath (01/04/03 gets 1-shot at F2120+).`);

  if (conds.has('favour_xp') && !conds.has('floor_2400')) {
    const hasArchonEss = currentEssSet.has('30');
    const hasArchonGems = currentGemSet.has('44') && currentGemSet.has('45');
    trialsCardOk = hasArchonEss && hasArchonGems;
    trialsCardStatus = `Favour XP Preset (${hasArchonEss && hasArchonGems ? 'Core Active' : 'Missing Archon'})`;
    const favDesc = conds.has('divinity_dps')
      ? (buildStance === 'glass_cannon' ? 'Sacred Devotion + 2 Curses (+285% Favour XP)' : 'Sacred Devotion + 1 Curse (+255% Favour XP)')
      : 'Sacred Devotion + 4 Curses (+405% Favour XP)';
    const optFarm = computeOptimalFarmFloor(conds, buildStance);
    trialsCardDetail = `Farm Floor ${optFarm.best.fl.toLocaleString()} (${optFarm.best.kps.toFixed(2)} KPS • ${optFarm.best.xpPerSec.toFixed(0)} XP/s • ${optFarm.best.survLabel}) • Favour ${favLvl}/40 • ${favDesc}.`;
  }

  const mapId = String(S.progression.map_id || '56');
  const onFastMap = ['54', '55', '56', '57'].includes(mapId) && (S.progression.world_tier || 0) >= 69;
  const festivalTargeting = conds.has('festival_tokens');
  const goalCardTitle = festivalTargeting ? 'Festival Token Farm (WT 69 • 14-Spawn) ★' : 'Selected Preset & Account Goals';
  const goalCardStatus = festivalTargeting
    ? (onFastMap && dpsGain.isOptimal ? `OPTIMAL — Map ${mapId} (${MAP_NAMES[mapId] || mapId}) WT ${S.progression.world_tier}/69` : `Missing ${!onFastMap ? 'Map 54–57 WT 69' : `~${fmtMult(dpsGain.mult)} DPS`}`)
    : (dpsGain.isOptimal ? `Preset Optimal (1.0×) • WT ${S.progression.world_tier}/69` : `Missing ~${fmtMult(dpsGain.mult)} for Preset`);
  const goalCardOk = festivalTargeting ? (onFastMap && dpsGain.isOptimal) : dpsGain.isOptimal;
  const activePotion = S.progression?.festival_active_potion || S.festival?.active_potion || {};
  const hasMothershipBuff = Boolean(activePotion && Object.keys(activePotion).length > 0);
  const goalCardDetail = festivalTargeting
    ? `Maps 54–57 (14 spawn, +14 WT69 bonus/drop) > Celestium. Passive Heroes (Merlin/Venus/Fallen Reclaimed R5) + Druid's Bounty (50% 2x cap) active${hasMothershipBuff ? ' • Mothership Buff 02 (2× Festive Tokens) active' : ''}.`
    : `Favour ${favLvl}/40 • All 4 Apotheosis Trees Maxed (Paragon ${S.apotheosis.paragon_level}) • Craftable Gems: ${readyCraftCount}/${missingCraftCount} READY`;

  const cards = [
    {
      title: `Doomed Spire (Map 58 • Lvl 535k) ${doomedTargeting ? '★' : ''}`,
      status: doomedReady ? 'TEST PUSH — DPS Active' : `NO — Missing ~${fmtMult(doomedGain.mult)} DPS`,
      ok: doomedReady,
      detail: doomedReady
        ? 'All 3 Attack buckets + 4 T5 Crit pets active. Add HP/Level (Ironheart/Vylkyr) if taking heavy hits.'
        : `Missing: ${doomedGain.factors.slice(0, 3).join(', ') || 'Attack/Crit swaps'}. ${doomedTargeting ? 'Included in current preset proposals.' : 'Select "Doomed Spire DPS" preset to fix.'}`
    },
    {
      title: `Trial Floor 2,400 (${curFloor.toLocaleString()} / 2,400) ${trialsTargeting ? '★' : ''}`,
      status: trialsCardStatus,
      ok: trialsCardOk,
      detail: trialsCardDetail
    },
    {
      title: `Onslaught Bosses (Tier 242–2,000+) ${conds.has('boss_dmg') ? '★' : ''}`,
      status: bossGain.isOptimal ? 'OPTIMAL — BiS Boss DPS' : `Missing ~${fmtMult(bossGain.mult)} Boss DPS`,
      ok: bossGain.isOptimal,
      detail: bossGain.isOptimal
        ? 'All Attack buckets, Crit pets & Boss Damage active for next tier push.'
        : `Missing: ${bossGain.factors.slice(0, 3).join(', ') || 'Boss/Crit swaps'} + Vyrmor Dominance / Ragnarok / Bossbane.`
    },
    {
      title: goalCardTitle,
      status: goalCardStatus,
      ok: goalCardOk,
      detail: goalCardDetail
    }
  ];

  return dpsBannerHtml + `<div class="cond-grid" style="margin-bottom:16px;">
    ${cards.map(c => `
      <div class="step-box" style="border-color:${c.ok ? 'rgba(16,185,129,0.45)' : 'rgba(245,158,11,0.45)'};">
        <div class="step-num" style="color:${c.ok ? 'var(--green)' : 'var(--accent)'};">${c.title}</div>
        <div style="font-size:0.95rem;font-weight:700;margin-bottom:4px;color:${c.ok ? 'var(--green)' : 'var(--accent)'};">${c.status}</div>
        <div class="meta">${c.detail}</div>
      </div>
    `).join('')}
  </div>`;
}

function renderSheet() {
  const rows = computeMultiConditionRows(selectedConditions);
  const doneMap = loadAppliedMap();
  const changeRows = rows.filter(r => r.status === 'CHANGE');
  const appliedCount = changeRows.filter(r => doneMap[r.id]).length;
  const pendingCount = changeRows.length - appliedCount;
  const pct = changeRows.length ? Math.round((appliedCount / changeRows.length) * 100) : 100;
  const customPresets = loadCustomPresets();
  const matchesConds = arr => Array.isArray(arr) && arr.length === selectedConditions.size && arr.every(k => selectedConditions.has(k));

  let html = renderReadinessPanel(selectedConditions) + `
    <div class="step-box" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div class="step-num" style="margin:0;">Quick Presets • Or Mix Any Conditions Below</div>
        <div class="stance-toggle">
          <span class="meta" style="padding:0 6px;font-size:0.75rem;">Mode:</span>
          <button class="stance-btn ${buildStance === 'glass_cannon' ? 'active' : ''}" data-stance="glass_cannon">Glass Cannon</button>
          <button class="stance-btn ${buildStance === 'survivability' ? 'active' : ''}" data-stance="survivability">Survivability</button>
        </div>
        <div style="font-size:0.84rem;color:var(--text);">
          Pending swaps: <strong style="color:var(--accent);">${pendingCount}</strong> (${appliedCount}/${changeRows.length} applied) • Save: <code>${S.generated_at.slice(0,19)}</code>
        </div>
      </div>
      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;align-items:center;">
        ${QUICK_PRESETS.map(pr => `<button class="preset-pill preset-btn ${matchesConds(pr.conds) ? 'active' : ''}" data-preset="${pr.id}">${pr.label}</button>`).join('')}
        ${customPresets.map(cp => `
          <span class="custom-preset-wrap">
            <button class="preset-pill preset-btn custom-preset-btn ${matchesConds(cp.conds) && (!cp.stance || cp.stance === buildStance) ? 'active' : ''}" data-custom-preset="${escapeHtml(cp.id)}">${escapeHtml(cp.label)}</button>
            <button class="custom-preset-del" data-del-preset="${escapeHtml(cp.id)}" title="Remove preset">×</button>
          </span>
        `).join('')}
        <div style="display:inline-flex;gap:5px;align-items:center;margin-left:auto;">
          <input type="text" id="custom-preset-name" placeholder="Custom preset name..." style="padding:5px 9px;font-size:0.8rem;width:155px;" />
          <button class="btn" id="btn-save-preset" style="padding:6px 10px;font-size:0.8rem;">Save Custom Preset</button>
        </div>
      </div>
      <div class="cond-grid">
        ${Object.entries(CONDITIONS).map(([k, c]) => {
          const active = selectedConditions.has(k);
          return `<label class="cond-chip ${active ? 'active' : ''}">
            <input type="checkbox" class="cond-chk" value="${k}" ${active ? 'checked' : ''} />
            <div><strong>${c.label}</strong><div class="meta">${c.desc}</div></div>
          </label>`;
        }).join('')}
      </div>
      <div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>
    </div>
    <div class="controls">
      <input type="text" id="sheet-filter" value="${escapeHtml(sheetFilterQuery)}" placeholder="Filter steps (e.g. Gems, Pets, Boons, CHANGE)..." style="min-width:240px;" />
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === '' ? 'active' : ''}" data-qf="">All</button>
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === 'change' ? 'active' : ''}" data-qf="change">Pending Only</button>
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === 'optimal' ? 'active' : ''}" data-qf="optimal">Optimal Only</button>
      <button class="btn" id="btn-export-csv">Export Multi-Condition Sheet (CSV)</button>
      <button class="btn btn-secondary" id="btn-reset-checks">Reset Checkmarks</button>
    </div>
    <div class="table-wrap">
      <table id="opt-table">
        <thead>
          <tr>
            <th>Done</th>
            <th>Step</th>
            <th>System</th>
            <th>Status</th>
            <th>Current Save</th>
            <th>Remove / Unequip</th>
            <th>Proposed Change (Equip / Upgrade)</th>
            <th>Impact</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            const checked = !!doneMap[r.id];
            const effStatus = r.status === 'OPTIMAL' ? 'OPTIMAL' : (checked ? 'APPLIED' : 'CHANGE');
            const badge = r.status === 'OPTIMAL'
              ? '<span class="badge keep">OPTIMAL</span>'
              : (checked ? '<span class="badge keep">APPLIED</span>' : '<span class="badge equip">CHANGE</span>');
            return `<tr data-status="${effStatus.toLowerCase()}" class="${checked ? 'row-applied' : ''}">
              <td><input type="checkbox" class="apply-chk" data-id="${r.id}" ${checked ? 'checked' : ''} /></td>
              <td><span class="badge bucket">${r.step}</span></td>
              <td><strong>${r.system}</strong></td>
              <td>${badge}</td>
              <td>${renderChips(r.currentArr || r.current, 'chip-muted')}</td>
              <td>${renderChips(r.removeArr || r.remove, 'chip-drop')}</td>
              <td>${r.equipHtml || renderChips(r.equipArr || r.equip, 'chip-add')}</td>
              <td class="meta">${r.impact}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
  document.getElementById('app-content').innerHTML = html;

  document.querySelectorAll('.stance-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      buildStance = btn.dataset.stance;
      localStorage.setItem('gaiadon_stance', buildStance);
      renderSheet();
    });
  });
  document.querySelectorAll('.preset-btn[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pr = QUICK_PRESETS.find(x => x.id === btn.dataset.preset);
      if (pr) { selectedConditions = new Set(pr.conds); renderSheet(); }
    });
  });
  document.querySelectorAll('.custom-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cp = loadCustomPresets().find(x => x.id === btn.dataset.customPreset);
      const valid = Array.isArray(cp?.conds) ? cp.conds.filter(k => CONDITIONS[k]) : [];
      if (cp && valid.length) {
        selectedConditions = new Set(valid);
        if (cp.stance === 'glass_cannon' || cp.stance === 'survivability') {
          buildStance = cp.stance;
          localStorage.setItem('gaiadon_stance', buildStance);
        }
        renderSheet();
      }
    });
  });
  document.querySelectorAll('.custom-preset-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = loadCustomPresets().filter(x => x.id !== btn.dataset.delPreset);
      saveCustomPresets(next);
      renderSheet();
    });
  });
  const saveCustomPreset = () => {
    const input = document.getElementById('custom-preset-name');
    const label = input.value.trim();
    if (!label) { input.focus(); return; }
    const list = loadCustomPresets();
    const conds = [...selectedConditions];
    const existing = list.find(x => x.label.toLowerCase() === label.toLowerCase());
    if (existing) {
      existing.label = label;
      existing.conds = conds;
      existing.stance = buildStance;
    } else {
      list.push({ id: `cp_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`, label, conds, stance: buildStance });
    }
    saveCustomPresets(list);
    renderSheet();
  };
  document.getElementById('btn-save-preset').addEventListener('click', saveCustomPreset);
  document.getElementById('custom-preset-name').addEventListener('keydown', e => {
    if (e.key === 'Enter') { e.preventDefault(); saveCustomPreset(); }
  });
  document.querySelectorAll('.cond-chk').forEach(chk => {
    chk.addEventListener('change', e => {
      if (e.target.checked) selectedConditions.add(e.target.value);
      else if (selectedConditions.size > 1) selectedConditions.delete(e.target.value);
      else e.target.checked = true;
      renderSheet();
    });
  });
  const applyFilter = q => {
    const lq = q.trim().toLowerCase();
    const isStatusFilter = lq === 'change' || lq === 'applied' || lq === 'optimal';
    for (const tr of document.querySelectorAll('#opt-table tbody tr')) {
      const show = isStatusFilter
        ? tr.dataset.status === lq
        : tr.textContent.toLowerCase().includes(lq);
      tr.style.display = show ? '' : 'none';
    }
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.qf === lq);
    });
  };
  applyFilter(sheetFilterQuery);
  document.getElementById('sheet-filter').addEventListener('input', e => {
    sheetFilterQuery = e.target.value;
    applyFilter(sheetFilterQuery);
  });
  document.querySelectorAll('.quick-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sheetFilterQuery = btn.dataset.qf;
      renderSheet();
    });
  });
  document.querySelectorAll('.apply-chk').forEach(chk => {
    chk.addEventListener('change', e => {
      const m = loadAppliedMap();
      m[e.target.dataset.id] = e.target.checked;
      localStorage.setItem('gaiadon_applied', JSON.stringify(m));
      renderSheet();
    });
  });
  document.getElementById('btn-reset-checks').addEventListener('click', () => {
    localStorage.removeItem('gaiadon_applied');
    renderSheet();
  });
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      ['Mode','Save Timestamp','Step','System','Status','Current Save','Remove','Proposed Change','Impact'].map(esc).join(','),
      ...rows.map(r => {
        const effStatus = r.status === 'OPTIMAL' ? 'OPTIMAL' : (doneMap[r.id] ? 'APPLIED' : 'CHANGE');
        return [buildStance, S.generated_at, r.step, r.system, effStatus, r.current, r.remove, r.equip, r.impact].map(esc).join(',');
      })
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gaiadon_${buildStance}_${[...selectedConditions].join('_')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}


function renderCalc() {
  const html = `
    <div class="grid">
      <div class="card">
        <h2>8-Bucket Stat Multiplier Calculator <span class="count">attribute.gdc formula</span></h2>
        <p class="meta">Shows why adding % to an empty bucket (e.g., Gemcraft or Mastery) multiplies your total Attack far more than adding to an already-huge bucket.</p>
        <div class="calc-grid">
          <div class="calc-field"><label>BASE</label><input type="number" id="b-base" value="1000" /></div>
          <div class="calc-field"><label>MODIFIER (%)</label><input type="number" id="b-mod" value="5000" /></div>
          <div class="calc-field"><label>MULTIPLIER (x)</label><input type="number" id="b-mult" value="10" /></div>
          <div class="calc-field"><label>MASTERY (%)</label><input type="number" id="b-mast" value="200" /></div>
          <div class="calc-field"><label>APOTHEOSIS (%)</label><input type="number" id="b-apo" value="500" /></div>
          <div class="calc-field"><label>GEMCRAFT (%)</label><input type="number" id="b-gem" value="100" /></div>
          <div class="calc-field"><label>TAVERNCRAFT (%)</label><input type="number" id="b-tav" value="100" /></div>
          <div class="calc-field"><label>SOULCRAFT (%)</label><input type="number" id="b-soul" value="500" /></div>
        </div>
        <div class="calc-result" id="calc-out"></div>
      </div>

      <div class="card">
        <h2>Owned Relics Audit <span class="count">${S.owned_inventory.relics.length} in bag</span></h2>
        <ul class="slot-list slot-list--scroll">
          ${S.owned_inventory.relics.map(r => `
            <li class="slot-item">
              <div>
                <strong>${fmtRelic(r)}</strong> <span class="meta">(R${r.rarity})</span>
                <div class="meta">Base: ${r.base_stats.map(formatStat).join(', ')}</div>
                <div class="meta">Affix ${r.affix}: ${r.affix_stats.map(formatStat).join(', ') || 'None'} | Suffix ${r.suffix}: ${r.suffix_stats.map(formatStat).join(', ') || 'None'}</div>
              </div>
              <span class="badge ${r.equipped ? 'keep' : 'bucket'}">${r.equipped ? 'EQUIPPED' : 'BAG'}</span>
            </li>`).join('')}
        </ul>
      </div>
    </div>`;
  document.getElementById('app-content').innerHTML = html;

  const updateCalc = () => {
    const v = id => parseFloat(document.getElementById(id).value) || 0;
    const total = v('b-base')
      * (1 + v('b-mod') / 100)
      * (1 + v('b-mult'))
      * (1 + v('b-mast') / 100)
      * (1 + v('b-apo') / 100)
      * (1 + v('b-gem') / 100)
      * (1 + v('b-tav') / 100)
      * (1 + v('b-soul') / 100);
    document.getElementById('calc-out').innerHTML = `Total Multiplier Output: <strong>${total.toExponential(3)}</strong>`;
  };
  for (const id of ['b-base','b-mod','b-mult','b-mast','b-apo','b-gem','b-tav','b-soul']) {
    document.getElementById(id).addEventListener('input', updateCalc);
  }
  updateCalc();
}

function renderCraft() {
  const cs = S.crafting_status || { gemcutter_level: 0, craftable_gems: [] };
  const missing = cs.craftable_gems.filter(g => !g.owned);
  const readyCount = missing.filter(g => g.can_craft_now).length;
  const RARITY_NAMES = ['Common','Uncommon','Rare','Epic','Legendary','Mythic','Divine','Ethereal','Cosmic'];
  const ownedById = {};
  for (const og of (S.owned_inventory.gems || [])) ownedById[og.gem_id] = og;

  let html = `
    <div class="alert-banner">
      <strong>Gemcutter Level ${cs.gemcutter_level} • ${S.owned_inventory.gems.length} Owned • ${missing.length} Missing (${readyCount} Craftable Right Now):</strong>
      ${readyCount ? `Ready to craft now: <strong>${missing.filter(g => g.can_craft_now).slice(0, 6).map(g => g.name).join(', ')}</strong>${readyCount > 6 ? ` (+${readyCount - 6} more)` : ''}.` : 'All unlocked recipes crafted!'}
    </div>
    <div class="controls">
      <select id="craft-filter">
        <option value="all">All Gems (${cs.craftable_gems.length})</option>
        <option value="missing">Missing Gems Only (${missing.length})</option>
        <option value="ready">Craftable Now (${readyCount})</option>
        <option value="owned">Owned Gems Only (${S.owned_inventory.gems.length})</option>
      </select>
      <input type="text" id="craft-search" placeholder="Search gem name, set, level, or stat..." style="min-width:260px;" />
    </div>
    <div class="table-wrap">
      <table id="craft-table">
        <thead>
          <tr><th>Gem</th><th>Set</th><th>Level / Req</th><th>Stats</th><th>Status</th><th>Materials (Have / Need)</th></tr>
        </thead>
        <tbody></tbody>
      </table>
    </div>`;
  document.getElementById('app-content').innerHTML = html;

  const draw = () => {
    const mode = document.getElementById('craft-filter').value;
    const q = document.getElementById('craft-search').value.toLowerCase();
    const list = cs.craftable_gems.filter(g => {
      if (mode === 'missing' && g.owned) return false;
      if (mode === 'owned' && !g.owned) return false;
      if (mode === 'ready' && !g.can_craft_now) return false;
      if (q && !`${g.gem_id} ${g.name} ${g.set_name || ''} ${g.stats.join(' ')}`.toLowerCase().includes(q)) return false;
      return true;
    });
    document.querySelector('#craft-table tbody').innerHTML = list.map(g => {
      const og = ownedById[g.gem_id];
      const lvlHtml = og
        ? `<strong>Lvl ${og.level}</strong> <span class="meta">(${RARITY_NAMES[og.rarity] || 'R' + og.rarity})</span>${og.equipped ? ' <span class="badge keep">EQUIPPED</span>' : ''}`
        : `<span class="meta">Not Owned</span>${g.crafter_level_req ? `<div class="meta" style="color:${cs.gemcutter_level >= g.crafter_level_req ? 'var(--green)' : 'var(--red)'}">Gemcutter Lvl ${g.crafter_level_req}</div>` : ''}`;
      const status = g.owned
        ? '<span class="badge keep">OWNED</span>'
        : (g.can_craft_now
          ? '<span class="badge equip">CRAFT NOW</span>'
          : (!g.recipe_unlocked
            ? '<span class="badge bucket">RECIPE LOCKED</span>'
            : (g.crafter_level_req && cs.gemcutter_level < g.crafter_level_req
              ? `<span class="badge drop">NEED LVL ${g.crafter_level_req}</span>`
              : '<span class="badge drop">NEED MATS</span>')));
      const fmtMat = n => n >= 1e5 ? n.toExponential(2) : Number(n).toLocaleString();
      const matsHtml = g.mats.length
        ? g.mats.map(m => `<div class="meta" style="color:${m.ok ? 'var(--green)' : 'var(--red)'}">${m.name}: ${fmtMat(m.have)} / ${fmtMat(m.need)}</div>`).join('')
        : '<span class="meta">No recipe (drop/chest)</span>';
      return `<tr>
        <td><strong>${g.name}</strong></td>
        <td>${g.set_name || '<span class="meta">—</span>'}</td>
        <td>${lvlHtml}</td>
        <td>${g.stats.map(formatStat).join(', ')}</td>
        <td>${status}</td>
        <td>${matsHtml}</td>
      </tr>`;
    }).join('');
  };
  document.getElementById('craft-filter').addEventListener('change', draw);
  document.getElementById('craft-search').addEventListener('input', draw);
  draw();
}

document.getElementById('tabs').addEventListener('click', e => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const tab = btn.dataset.tab;
  if (tab === 'sheet') renderSheet();
  else if (tab === 'calc') renderCalc();
  else if (tab === 'craft') renderCraft();
  else renderSetup(tab);
});

function refreshActiveTab() {
  const active = document.querySelector('.tab-btn.active')?.dataset.tab || 'bosses';
  initHeader();
  if (active === 'sheet') renderSheet();
  else if (active === 'calc') renderCalc();
  else if (active === 'craft') renderCraft();
  else renderSetup(active);
}

document.getElementById('btn-reload-live').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/reload');
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Reload failed');
    S = data.summary;
    recomputeSets();
    refreshActiveTab();
  } catch (err) {
    alert('Live reload requires running start_hub.bat (local server on http://127.0.0.1:8765/).\nOr use "Load JSON Save" to load data/savedata_summary.json.');
  }
});

document.getElementById('file-load-json').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed.current_loadout || !parsed.progression) {
      throw new Error('Please select a savedata_summary.json file.');
    }
    S = parsed;
    recomputeSets();
    refreshActiveTab();
  } catch (err) {
    alert('Failed to load JSON: ' + err.message);
  } finally {
    e.target.value = '';
  }
});

function initAutoSyncSSE() {
  if (location.protocol === 'file:' || typeof EventSource === 'undefined') return;
  liveSyncState = { status: 'Auto-Sync: Connecting...', cls: 'connecting' };
  initHeader();
  const es = new EventSource('/api/events');
  es.onopen = () => {
    liveSyncState = { status: 'Auto-Sync: Live', cls: '' };
    initHeader();
  };
  es.addEventListener('save_updated', e => {
    try {
      const payload = JSON.parse(e.data);
      const summary = payload.summary || payload;
      if (!summary || !summary.current_loadout || !summary.progression) return;
      S = summary;
      recomputeSets();
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      liveSyncState = { status: `Auto-Sync: Updated ${ts}`, cls: '' };
      refreshActiveTab();
    } catch (err) {
      console.error('SSE save_updated parse error:', err);
    }
  });
  es.onerror = () => {
    liveSyncState = { status: 'Auto-Sync: Reconnecting...', cls: 'error' };
    initHeader();
  };
}

initHeader();
renderSetup('bosses');
initAutoSyncSSE();
