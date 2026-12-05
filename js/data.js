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
      { id: '27', name: 'Might of Valhalla', note: 'Divinity Attack (Multiplier)' },
      { id: '28', name: 'Blood of Valhalla', note: 'Divinity HP (Multiplier)' },
      { id: '29', name: "Eldryn's Protection", note: 'Divinity DR' },
      { id: '30', name: "Archon's Boon", note: 'Favour XP' },
      { id: '25', name: 'Myrralin Power', note: 'Attack (Gemcraft)' },
      { id: '07', name: "Khael'dar Fury", note: 'Attack (Mastery)' },
      { id: '21', name: 'Vaeralyn Unity', note: 'All Element Damage' },
      { id: '03', name: 'Sharuun Precision', note: 'Crit Rate' },
      { id: '04', name: "Zyrrak's Wrath", note: 'Crit Damage' }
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
      { id: '26', name: 'Bloodforce', note: 'Attack + Attack / Level (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'Crit Rate + Crit Damage (Soulcraft)' },
      { id: '36', name: 'Ironheart', note: 'Attack / Level + HP / Level (Soulcraft)' }
    ],
    relicsNote: 'Keep your current 12 Divinity-focused relics equipped (Forgotten Veil, Thunder Relic, Nature\'s Eye, Fate\'s Gamble, Forbidden Harvest, Seraph\'s Remnant, Limbo Lantern, Infernal Coil, Eternal Coil, Frozen Horn, Avarice Coin, Dominion Crown).',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  onslaught: {
    title: 'Endless Onslaught (Single-Target Demon / Titan Bosses)',
    banner: '<strong>Endless Onslaught:</strong> Single-target Demon / Titan boss fights.',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'Attack — Gemcraft bucket' },
      { id: '07', name: "Khael'dar Fury", note: 'Attack — Mastery bucket' },
      { id: '02', name: 'Aegaryn Might', note: 'Attack — Multiplier bucket' },
      { id: '23', name: 'Torvath Strength', note: 'Attack / Level' },
      { id: '21', name: 'Vaeralyn Unity', note: 'All Element Damage (4x value)' },
      { id: '03', name: 'Sharuun Precision', note: 'Crit Rate (multi-crit scaling)' },
      { id: '04', name: "Zyrrak's Wrath", note: 'Crit Damage' },
      { id: '09', name: 'Vyrmor Dominance', note: 'Boss Damage (100% active vs Demon/Titan)' },
      { id: '17', name: 'Fyralis Flame', note: 'Fire Damage (or 20 Shadow)' }
    ],
    gems: [
      { id: '21', name: 'Wansifu, The Parasite', note: '5-pc Shard of Fallen Beasts' },
      { id: '22', name: "Shikao's Hunger", note: '5-pc Shard of Fallen Beasts' },
      { id: '23', name: "Clytaemestra's Whisper", note: '5-pc Shard of Fallen Beasts' },
      { id: '24', name: "Denori's Fury", note: '5-pc Shard of Fallen Beasts' },
      { id: '25', name: "Fen's Pact", note: '5-pc Shard of Fallen Beasts' },
      { id: '42', name: 'Eternal Chronicle', note: '2-pc Legacy of the eternal (Ach. Mastery)' },
      { id: '43', name: 'Echoes of Glory', note: '2-pc Legacy of the eternal' },
      { id: '27', name: 'Ironwill', note: "Warlord's Legacy (Boss Dmg + HP)" },
      { id: '30', name: 'Bossbane', note: "Warlord's Legacy (Boss Dmg Soulcraft)" },
      { id: '26', name: 'Bloodforce', note: 'Attack + Attack / Level (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'Crit Rate + Crit Damage (Soulcraft)' },
      { id: '37', name: 'Infernal Edge', note: 'All Element Damage (Soulcraft)' }
    ],
    relicsNote: 'Use Soulcraft Attack / Crit / Boss Damage relics.',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  bosses: {
    title: 'Doomed Spire (Map 58) & Bosses DPS (Boss Hunt / Titans)',
    banner: '<strong>Map 58 — Doomed Spire (Lvl 535,000 | Abyssal Tidal Legion / Water Faction | 3 enemies/wave):</strong> Jump from Map 56 (Lvl 335,000) to Doomed Spire requires pure burst DPS. Empower <strong>25 Myrralin Power (Gemcraft)</strong>, <strong>07 Khael\'dar Fury (Mastery)</strong>, <strong>02 Aegaryn Might (Multiplier)</strong>, and <strong>09 Vyrmor Dominance (Boss Dmg)</strong>; swap in your 4 inactive Crit T5 pets (<strong>100, 116, 132, 148</strong>) + <strong>86 Ragnarok</strong>; equip <strong>26 Bloodforce</strong>, <strong>28 Deadeye</strong>, and <strong>37+40 Primal Convergence</strong> (plus craft <strong>27 Ironwill + 30 Bossbane</strong> for 4-pc Warlord\'s Legacy!).',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'Attack — Gemcraft bucket' },
      { id: '07', name: "Khael'dar Fury", note: 'Attack — Mastery bucket' },
      { id: '02', name: 'Aegaryn Might', note: 'Attack — Multiplier bucket' },
      { id: '23', name: 'Torvath Strength', note: 'Attack / Level' },
      { id: '21', name: 'Vaeralyn Unity', note: 'All Element Damage (4x value)' },
      { id: '03', name: 'Sharuun Precision', note: 'Crit Rate (multi-crit scaling)' },
      { id: '04', name: "Zyrrak's Wrath", note: 'Crit Damage' },
      { id: '09', name: 'Vyrmor Dominance', note: 'Boss Damage' },
      { id: '17', name: 'Fyralis Flame', note: 'Fire Damage (or 20 Shadow)' }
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
      { id: '26', name: 'Bloodforce', note: 'Attack + Attack / Level (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'Crit Rate + Crit Damage (Soulcraft)' },
      { id: '36', name: 'Ironheart', note: 'Attack / Level + HP / Level (Soulcraft)' }
    ],
    relicsNote: 'Swap 3 pure-Divinity relics (Towering Seraph\'s Remnant of Disciple [T14 F2400], Empowered Fate\'s Gamble of Eternal [T13 F1623], Towering Avarice Coin of Empowerment [T14 F2400]) for unequipped Soulcraft DPS relics in your bag: Soulbound Fractured Seal of Slaughter [T13 F1350] (Attack), Infernal Crimson Crescent [T13 F1974] (Attack Speed + Boss Dmg), Relentless Celestial Arbiter of Conquest [T13 F2023] (Attack Speed + Attack/Lvl).',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  onslaught: {
    title: 'Endless Onslaught (Single-Target Demon / Titan Bosses)',
    banner: '<strong>Endless Onslaught:</strong> Single-target Demon / Titan boss fights.',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'Attack — Gemcraft bucket' },
      { id: '07', name: "Khael'dar Fury", note: 'Attack — Mastery bucket' },
      { id: '02', name: 'Aegaryn Might', note: 'Attack — Multiplier bucket' },
      { id: '23', name: 'Torvath Strength', note: 'Attack / Level' },
      { id: '21', name: 'Vaeralyn Unity', note: 'All Element Damage (4x value)' },
      { id: '03', name: 'Sharuun Precision', note: 'Crit Rate (multi-crit scaling)' },
      { id: '04', name: "Zyrrak's Wrath", note: 'Crit Damage' },
      { id: '09', name: 'Vyrmor Dominance', note: 'Boss Damage (100% active vs Demon/Titan)' },
      { id: '17', name: 'Fyralis Flame', note: 'Fire Damage (or 20 Shadow)' }
    ],
    gems: [
      { id: '21', name: 'Wansifu, The Parasite', note: '5-pc Shard of Fallen Beasts' },
      { id: '22', name: "Shikao's Hunger", note: '5-pc Shard of Fallen Beasts' },
      { id: '23', name: "Clytaemestra's Whisper", note: '5-pc Shard of Fallen Beasts' },
      { id: '24', name: "Denori's Fury", note: '5-pc Shard of Fallen Beasts' },
      { id: '25', name: "Fen's Pact", note: '5-pc Shard of Fallen Beasts' },
      { id: '42', name: 'Eternal Chronicle', note: '2-pc Legacy of the eternal (Ach. Mastery)' },
      { id: '43', name: 'Echoes of Glory', note: '2-pc Legacy of the eternal' },
      { id: '27', name: 'Ironwill', note: "Warlord's Legacy (Boss Dmg + HP)" },
      { id: '30', name: 'Bossbane', note: "Warlord's Legacy (Boss Dmg Soulcraft)" },
      { id: '26', name: 'Bloodforce', note: 'Attack + Attack / Level (Soulcraft)' },
      { id: '28', name: 'Deadeye', note: 'Crit Rate + Crit Damage (Soulcraft)' },
      { id: '37', name: 'Infernal Edge', note: 'All Element Damage (Soulcraft)' }
    ],
    relicsNote: 'Use Soulcraft Attack / Crit / Boss Damage relics.',
    pets: ['100','116','132','148','86','99','115','131','147','155','156','157','164','167'],
    heroes: ['03','04','06','11','14','17','10','05']
  },
  campaign: {
    title: 'Campaign / Wave Farming DPS (Map 56, WT 69)',
    banner: '<strong>Wave Farming Optimization:</strong> Same multiplicative Attack/Crit/All-Ele core as Bosses, swapping Boss Damage essence for a second Elemental Damage essence (or keeping XP heroes <strong>02 Mystia / 08 Ser Galahad</strong> if leveling). All Apotheosis disciplines are already <strong>maxed</strong> at Paragon 15.',
    essences: [
      { id: '25', name: 'Myrralin Power', note: 'Attack — Gemcraft bucket' },
      { id: '07', name: "Khael'dar Fury", note: 'Attack — Mastery bucket' },
      { id: '02', name: 'Aegaryn Might', note: 'Attack — Multiplier bucket' },
      { id: '23', name: 'Torvath Strength', note: 'Attack / Level' },
      { id: '21', name: 'Vaeralyn Unity', note: 'All Element Damage' },
      { id: '03', name: 'Sharuun Precision', note: 'Crit Rate' },
      { id: '04', name: "Zyrrak's Wrath", note: 'Crit Damage' },
      { id: '17', name: 'Fyralis Flame', note: 'Fire Damage' },
      { id: '20', name: 'Umbralyn Shadows', note: 'Shadow Damage' }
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
      { id: '26', name: 'Bloodforce', note: 'Attack + Attack / Level' },
      { id: '28', name: 'Deadeye', note: 'Crit Rate + Crit Damage' },
      { id: '36', name: 'Ironheart', note: 'Attack / Level + HP / Level' }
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
const expandedOptimalRows = new Set();
let liveSyncState = { status: '', cls: '' };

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
  apotheosis_lvl: { label: 'Max Apotheosis Levels (Discipline XP)', desc: 'All Discipline XP, 4-Tree XP & Kill Speed' },
  pet_cards: { label: 'Pet Cards & Leveling', desc: 'Pet Card Qty/Chance, Bonus Levels & 2x Pet Lvl' },
  relic_drops: { label: 'Relic Drops & Fragments', desc: 'Relic Dropped Floor, Trial Marks & Divinity Speed' },
  incursion: { label: 'Incursion & Titan Farm', desc: 'Incursion Points, Titan Streak & Boss Damage' },
  gem_dust: { label: 'Gem Dust & Resources', desc: 'Gem Dust Chance/Amt, Resource Drop & Lootbox' },
  kill_speed: { label: 'Relic Rarity / Kill Speed', desc: 'Kill Count, Instant Kill, Slay, Splash & Atk Spd' },
  festival_tokens: { label: 'Max Festival Tokens (WT 69 Speed Farm)', desc: 'Maps 54–57 (14-spawn) + Atk Spd 11/s + 1-shot DPS + Mothership Buff 02 (2× Festive Tokens)' }
};

const QUICK_PRESETS = [
  { id: 'doomed', label: 'Doomed Spire DPS', conds: ['hero_dps', 'doomed_spire', 'boss_dmg'] },
  { id: 'onslaught', label: 'Onslaught / Boss DPS', conds: ['hero_dps', 'boss_dmg'] },
  { id: 'floor2400', label: 'Trial Floor 2,400', conds: ['divinity_dps', 'floor_2400'] },
  { id: 'favour', label: 'Max Favour XP', conds: ['favour_xp', 'divinity_dps'] },
  { id: 'favour_pure', label: 'Max Favour XP (Pure)', conds: ['favour_xp'] },
  { id: 'medallion', label: 'Max Medallion XP', conds: ['medallion_xp'] },
  { id: 'craft', label: 'Max Gemcutter / Craft XP', conds: ['craft_xp'] },
  { id: 'gold', label: 'Max Gold & Loom', conds: ['gold_loom'] },
  { id: 'corrupt', label: 'Max Corruption XP', conds: ['corruption'] },
  { id: 'charxp', label: 'Max Char & Discipline XP', conds: ['xp_farm'] },
  { id: 'apolvl', label: 'Max Apotheosis Levels', conds: ['apotheosis_lvl', 'hero_dps'] },
  { id: 'pet_cards', label: 'Pet Cards & Leveling', conds: ['pet_cards', 'hero_dps'] },
  { id: 'relic_drops', label: 'Relic Drops & Fragments', conds: ['relic_drops', 'divinity_dps'] },
  { id: 'incursion', label: 'Incursion & Titan Farm', conds: ['incursion', 'boss_dmg', 'hero_dps'] },
  { id: 'gem_dust', label: 'Gem Dust & Resources', conds: ['gem_dust', 'hero_dps'] },
  { id: 'kill_speed', label: 'Relic Rarity / Kill Speed', conds: ['kill_speed', 'hero_dps'] },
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

let selectedConditions = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem('gaiadon_conditions') || 'null');
    const valid = Array.isArray(raw) ? raw.filter(k => CONDITIONS[k]) : [];
    if (valid.length) return new Set(valid);
  } catch {}
  return new Set(['hero_dps', 'doomed_spire', 'boss_dmg']);
})();
function saveSelectedConditions() {
  localStorage.setItem('gaiadon_conditions', JSON.stringify([...selectedConditions]));
}
const savedStance = localStorage.getItem('gaiadon_stance');
let buildStance = ['survivability', 'balanced', 'glass_cannon'].includes(savedStance) ? savedStance : 'survivability';
let weeklyEventActive = localStorage.getItem('gaiadon_weekly_event') === '1';
function saveWeeklyEvent(val) {
  weeklyEventActive = Boolean(val);
  localStorage.setItem('gaiadon_weekly_event', weeklyEventActive ? '1' : '0');
}
const savedUpgradeMode = localStorage.getItem('gaiadon_upgrade_mode');
let upgradeMode = ['current', 'reachable', 'max_potential'].includes(savedUpgradeMode)
  ? savedUpgradeMode
  : (localStorage.getItem('gaiadon_project_upgraded') === '1' ? 'max_potential' : 'current');
function saveUpgradeMode(val) {
  upgradeMode = ['current', 'reachable', 'max_potential'].includes(val) ? val : 'current';
  localStorage.setItem('gaiadon_upgrade_mode', upgradeMode);
}

function renderChips(items, cls = 'chip-muted') {
  const arr = Array.isArray(items) ? items : String(items).split(', ').filter(Boolean);
  if (!arr.length || (arr.length === 1 && arr[0] === 'None')) return '<span class="meta">None</span>';
  return '<div class="chip-list">' + arr.map(x => `<span class="chip ${cls}">${x}</span>`).join('') + '</div>';
}

const CHARACTER_BASELINE_DEFAULT = {
  offense: [
    { key: 'attack', label: 'Attack', def: '1.05e80', statKeys: ['Attack'], isPct: false },
    { key: 'atk_lvl', label: 'Attack/Level', def: '3.49e18', statKeys: ['Attack/Level'], isPct: false },
    { key: 'atk_spd', label: 'Attack Speed', def: '11', statKeys: ['Attack Speed'], isPct: false, cap: 11 },
    { key: 'crit_rate', label: 'Critical Rate', def: '1.28e15%', statKeys: ['Crit Rate'], isPct: true },
    { key: 'crit_dmg', label: 'Critical Damage', def: '3.53e22%', statKeys: ['Crit Damage'], isPct: true },
    { key: 'enemy_hp_red', label: 'Enemy HP Reduction', def: '50%', statKeys: ['Enemy HP Reduction'], isPct: true, cap: 50 },
    { key: 'boss_dmg', label: 'Boss Damage', def: '1.29e17%', statKeys: ['Boss Damage'], isPct: true },
    { key: 'fire_dmg', label: 'Fire Damage', def: '6.95e31%', statKeys: ['Fire Damage', 'All Element Damage'], isPct: true },
    { key: 'water_dmg', label: 'Water Damage', def: '—', statKeys: ['Water Damage', 'All Element Damage'], isPct: true },
    { key: 'nature_dmg', label: 'Nature Damage', def: '—', statKeys: ['Nature Damage', 'All Element Damage'], isPct: true },
    { key: 'shadow_dmg', label: 'Shadow Damage', def: '—', statKeys: ['Shadow Damage', 'All Element Damage'], isPct: true },
    { key: 'all_ele_dmg', label: 'All Element Damage', def: '—', statKeys: ['All Element Damage'], isPct: true },
    { key: 'fire_pen', label: 'Fire Penetration', def: '—', statKeys: ['Fire Penetration', 'All Element Penetration'], isPct: true },
    { key: 'water_pen', label: 'Water Penetration', def: '—', statKeys: ['Water Penetration', 'All Element Penetration'], isPct: true },
    { key: 'nature_pen', label: 'Nature Penetration', def: '—', statKeys: ['Nature Penetration', 'All Element Penetration'], isPct: true },
    { key: 'shadow_pen', label: 'Shadow Penetration', def: '—', statKeys: ['Shadow Penetration', 'All Element Penetration'], isPct: true },
    { key: 'all_ele_pen', label: 'Elemental Penetration', def: '2.38m%', statKeys: ['All Element Penetration'], isPct: true },
    { key: 'slay_chance', label: 'Slay Chance (Instant Kill)', def: '—', statKeys: ['Slay Chance'], isPct: true },
    { key: 'splash_dmg', label: 'Splash Damage', def: '—', statKeys: ['Splash Damage'], isPct: true },
    { key: 'skill_cd', label: 'Skill Cooldown', def: '—', statKeys: ['Skill Cooldown'], isPct: true }
  ],
  defense: [
    { key: 'hp', label: 'Max Health', def: '2.35e61', statKeys: ['Max Health'], isPct: false },
    { key: 'hp_lvl', label: 'Health/Level', def: '6.65e21', statKeys: ['Health/Level'], isPct: false },
    { key: 'dr', label: 'Damage Reduction', def: '15%', statKeys: ['Damage Reduction'], isPct: true, cap: 50 },
    { key: 'fire_res', label: 'Fire Resistance', def: '1.16m%', statKeys: ['Fire Resistance', 'All Element Resistance'], isPct: true },
    { key: 'water_res', label: 'Water Resistance', def: '1.16m%', statKeys: ['Water Resistance', 'All Element Resistance'], isPct: true },
    { key: 'nature_res', label: 'Nature Resistance', def: '1.16m%', statKeys: ['Nature Resistance', 'All Element Resistance'], isPct: true },
    { key: 'shadow_res', label: 'Shadow Resistance', def: '1.16m%', statKeys: ['Shadow Resistance', 'All Element Resistance'], isPct: true },
    { key: 'ele_res', label: 'Elemental Resistance', def: '8.15m%', statKeys: ['All Element Resistance'], isPct: true },
    { key: 'life_leech', label: 'Life Steal Chance', def: '—', statKeys: ['Life Steal Chance'], isPct: true }
  ],
  utility: [
    { key: 'xp_bonus', label: 'XP Bonus', def: '—', statKeys: ['XP Bonus'], isPct: true },
    { key: 'double_xp', label: 'Double XP Chance', def: '—', statKeys: ['Double XP Chance'], isPct: true },
    { key: 'char_max_lvl', label: 'Max Level', def: '—', statKeys: ['Max Level'], isPct: false },
    { key: 'start_lvl', label: 'Starting Level', def: '—', statKeys: ['Starting Level'], isPct: false },
    { key: 'start_asc', label: 'Starting Ascension', def: '—', statKeys: ['Starting Ascension'], isPct: false },
    { key: 'berserker_xp', label: 'Berserker XP', def: '—', statKeys: ['Berserker XP', 'All Discipline XP'], isPct: true },
    { key: 'elementalist_xp', label: 'Elementalist XP', def: '—', statKeys: ['Elementalist XP', 'All Discipline XP'], isPct: true },
    { key: 'pioneer_xp', label: 'Pioneer XP', def: '—', statKeys: ['Pioneer XP', 'All Discipline XP'], isPct: true },
    { key: 'druid_xp', label: 'Druid XP', def: '—', statKeys: ['Druid XP', 'All Discipline XP'], isPct: true },
    { key: 'all_disc_xp', label: 'All Discipline XP', def: '—', statKeys: ['All Discipline XP'], isPct: true },
    { key: 'rage_xp', label: 'Rage XP', def: '—', statKeys: ['Rage XP'], isPct: true },
    { key: 'gold_bonus', label: 'Gold Bonus', def: '—', statKeys: ['Gold Bonus'], isPct: true },
    { key: 'gold_crit', label: 'Gold Crit Rate', def: '—', statKeys: ['Gold Crit Rate'], isPct: true },
    { key: 'enemy_lvl_gold', label: 'Enemy Level Gold', def: '—', statKeys: ['Enemy Level Gold'], isPct: true },
    { key: 'kill_count', label: 'Kill Count', def: '—', statKeys: ['Kill Count'], isPct: true },
    { key: 'elite_spawn', label: 'Elite Chance', def: '—', statKeys: ['Elite Chance'], isPct: true },
    { key: 'champ_spawn', label: 'Champion Chance', def: '—', statKeys: ['Champion Chance'], isPct: true },
    { key: 'enemy_density', label: 'Enemy Density', def: '—', statKeys: ['Enemy Density'], isPct: false },
    { key: 'max_wt', label: 'Max World Tier', def: '—', statKeys: ['Max World Tier'], isPct: false },
    { key: 'res_qty', label: 'Resource Quantity', def: '—', statKeys: ['Res. Quantity'], isPct: true },
    { key: 'res_chance', label: 'Resource Drop Chance', def: '25.9%', statKeys: ['Res. Chance'], isPct: true },
    { key: 'boss_token', label: 'Boss Token', def: '—', statKeys: ['Boss Token'], isPct: true },
    { key: 'festival_token', label: 'Festival Token Chance', def: '—', statKeys: ['Festival Token Chance'], isPct: true, cap: 500 },
    { key: 'double_event_token', label: '2x Festival Token', def: '—', statKeys: ['2x Festival Token'], isPct: true, cap: 50 },
    { key: 'gem_dust_chance', label: 'Gem Dust Chance', def: '—', statKeys: ['Gem Dust Chance'], isPct: true },
    { key: 'gem_dust_amt', label: 'Gem Dust Amount', def: '—', statKeys: ['Gem Dust Amount'], isPct: true },
    { key: 'medallion_xp', label: 'Medallion XP', def: '—', statKeys: ['Medallion XP'], isPct: true },
    { key: 'crafting_xp', label: 'Crafting XP', def: '—', statKeys: ['Crafting XP'], isPct: true },
    { key: 'crafting_crit', label: 'Crafting Crit Chance', def: '—', statKeys: ['Crafting Crit Chance'], isPct: true },
    { key: 'equip_cost_red', label: 'Equip. OoM Reduction', def: '—', statKeys: ['Equip. OoM Reduction'], isPct: false },
    { key: 'max_equip_lvl', label: 'Max Equipment Level', def: '—', statKeys: ['Max Equipment Level'], isPct: false },
    { key: 'corruption_xp', label: 'Corruption XP', def: '—', statKeys: ['Corruption XP'], isPct: true },
    { key: 'loom_output', label: 'Corrupted Loom', def: '—', statKeys: ['Corrupted Loom'], isPct: true },
    { key: 'domain_cost_red', label: 'Domain Cost Reduction', def: '—', statKeys: ['Domain Cost Reduction'], isPct: true },
    { key: 'corr_essence', label: 'Corrupted Essence', def: '1.85e38%', statKeys: ['Corrupted Essence'], isPct: true },
    { key: 'corr_hero_stat', label: 'Corrupted Hero Stat', def: '—', statKeys: ['Corrupted Hero Stat'], isPct: true },
    { key: 'emp_essence', label: 'Empowered Essence', def: '—', statKeys: ['Empowered Essence'], isPct: true },
    { key: 'skill_pts_cycle', label: 'Skillpoints/Cycle', def: '—', statKeys: ['Skillpoints/Cycle'], isPct: false },
    { key: 'skill_trainer_red', label: 'Skill Trainer Time Reduc.', def: '—', statKeys: ['Skill Trainer Time Reduc.'], isPct: true },
    { key: 'book_skill_lvl', label: 'Skill Level', def: '—', statKeys: ['Skill Level'], isPct: false },
    { key: 'incursion_pts', label: 'Incursion Points', def: '—', statKeys: ['Incursion Points'], isPct: true },
    { key: 'incursion_streak', label: 'Incursion Titan Streak Reduc.', def: '—', statKeys: ['Incursion Titan Streak Reduc.'], isPct: false },
    { key: 'achiev_mastery', label: 'Achievement Mastery', def: '—', statKeys: ['Achievement Mastery'], isPct: true },
    { key: 'nerf', label: 'Nerf', def: '—', statKeys: ['Nerf'], isPct: true },
    { key: 'nerf_bringer', label: 'Nerf Bringer Buff', def: '—', statKeys: ['Nerf Bringer Buff'], isPct: true }
  ],
  celestium: [
    { key: 'div_atk', label: 'Divinity Attack', def: '—', statKeys: ['Divinity Attack'], isPct: true },
    { key: 'div_atk_spd', label: 'Divinity Attack Speed', def: '—', statKeys: ['Divinity Attack Speed'], isPct: false, cap: 8 },
    { key: 'div_crit', label: 'Divinity Crit Rate', def: '—', statKeys: ['Divinity Crit Rate'], isPct: true },
    { key: 'div_crit_dmg', label: 'Divinity Crit Damage', def: '—', statKeys: ['Divinity Crit Damage'], isPct: true },
    { key: 'div_hp', label: 'Divinity HP', def: '—', statKeys: ['Divinity HP'], isPct: true },
    { key: 'div_dr', label: 'Divinity Dmg Reduction', def: '—', statKeys: ['Divinity Dmg Reduction'], isPct: true, cap: 60 },
    { key: 'div_lifesteal', label: 'Divinity Lifesteal', def: '—', statKeys: ['Divinity Lifesteal'], isPct: true },
    { key: 'favour_xp', label: 'Favour XP', def: '—', statKeys: ['Favour XP'], isPct: true },
    { key: 'trial_marks', label: 'Trial Marks', def: '—', statKeys: ['Trial Marks'], isPct: true },
    { key: 'relic_drop_floor', label: 'Relic Dropped Floor', def: '—', statKeys: ['Relic Dropped Floor'], isPct: false },
    { key: 'emp_boon_str', label: 'Empowered Boon Strength', def: '—', statKeys: ['Empowered Boon Strength'], isPct: true },
    { key: 'emp_boon_xp', label: 'Empowered Boon XP', def: '—', statKeys: ['Empowered Boon XP'], isPct: true }
  ],
  pets: [
    { key: 'pet_bonus_lvl', label: 'Pet Bonus Level', def: '—', statKeys: ['Pet Bonus Level'], isPct: false },
    { key: 'pet_card_qty', label: 'Pet Card Quantity', def: '—', statKeys: ['Pet Card Quantity'], isPct: true },
    { key: 'pet_card_chance', label: 'Pet Card Chance', def: '—', statKeys: ['Pet Card Chance'], isPct: true },
    { key: 'double_pet_lvl', label: '2x Pet Level-Up Chance', def: '—', statKeys: ['2x Pet Level-Up Chance'], isPct: true },
    { key: 'corr_pet_stat', label: 'Corrupted Pet Stat', def: '—', statKeys: ['Corrupted Pet Stat'], isPct: true }
  ]
};

function parseInGameVal(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/%/g, '').replace(/,/g, '');
  const m = s.match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)([kmbt])?$/i);
  if (!m) return NaN;
  const mul = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[2]] || 1;
  return parseFloat(m[1]) * mul;
}

function fmtInGameVal(val, isPct) {
  if (!Number.isFinite(val)) return '—';
  let str;
  if (Math.abs(val) >= 1e9) str = val.toExponential(2).replace('e+', 'e');
  else if (Math.abs(val) >= 1e6) str = `${(val / 1e6).toFixed(2)}m`;
  else if (Math.abs(val) >= 1e3) str = `${(val / 1e3).toFixed(2)}k`;
  else str = Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.00$/, '');
  return str + (isPct ? '%' : '');
}
