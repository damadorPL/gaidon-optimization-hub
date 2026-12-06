// Celestium Trials combat simulator, boon allocation, relic active stats, and optimal farm floor

function getEmpoweredBoonStrength() {
  const empLvl = S.trials_boons?.empower?.level || 0;
  const eqGems = S.current_loadout?.gems_equipped || [];
  const g44 = eqGems.find(g => g.gem_id === '44');
  const g45 = eqGems.find(g => g.gem_id === '45');
  const archonActive = Boolean(g44 && g45);
  const archonBonus = archonActive ? (Math.min(g44.rarity ?? 0, g45.rarity ?? 0) + 1) : 0; // gems.gd:258 (Archon's Covenant 2-pc)
  const empowerBonus = 0.5 * empLvl; // Celestium.gd:26,84
  return {
    total: 1.5 + empowerBonus + archonBonus, // game_data.gd:554 (1.5 base)
    base: 1.5,
    empowerBonus,
    archonBonus,
    archonActive
  };
}

function getRelicBaseStartTier(relicId, idx) {
  if (relicId === '01') return 1;
  if (relicId === '22') return idx < 2 ? 1 : 5;
  return [1, 2, 3, 5][idx] || 1;
}

function getRelicBaseStatsForTier(relicId, baseStats, tier) {
  const t = tier || 1;
  return (baseStats || []).filter((_, idx) => t >= getRelicBaseStartTier(relicId, idx));
}

function getRelicActiveStats(r, tierOverride = null) {
  const t = tierOverride ?? r.tier ?? 1;
  const base = getRelicBaseStatsForTier(r.relic_id, r.base_stats, t);
  const af = t >= 5 ? (r.affix_stats || []) : (r.affix_stats || []).slice(0, 1);
  const sf = t >= 5 ? (r.suffix_stats || []) : (r.suffix_stats || []).slice(0, 1);
  return [...base, ...af, ...sf];
}

/**
 * Computes exact non-boon Celestium / Divinity stat buckets directly from live save data
 * using exact .gd formulas (Mausoleum.gd, essence.gd, gems.gd, Divinities.gd, Celestium.gd).
 */
function computeLiveCelestiumBaseline() {
  const CORR_BONUS = { 0: 1.0, 1: 1.5, 2: 2.0, 3: 2.5 }; // Mausoleum.gd:59-64
  const RELIC_VAL = {
    'DIVINITY_ATTACK(BASE)': { value: 0.7, tier_incre: 0.7 },
    'DIVINITY_ATTACK(MODIFIER)': { value: 0.01, tier_incre: 0.005 },
    'DIVINITY_HP(BASE)': { value: 0.7, tier_incre: 0.7 },
    'DIVINITY_HP(MODIFIER)': { value: 0.01, tier_incre: 0.005 },
    'DIVINITY_CRIT(BASE)': { value: 0.1, tier_incre: 0.1 },
    'DIVINITY_CRIT_DMG(BASE)': { value: 0.5, tier_incre: 0.5 },
    'DIVINITY_ATK_SPD(BASE)': { value: 0.01, tier_incre: 0.01 },
    'FAVOUR_XP_BONUS(BASE)': { value: 0.01, tier_incre: 0.005 },
    'FAVOUR_XP_BONUS(MODIFIER)': { value: 0.01, tier_incre: 0.003 },
    'DIVINITY_LIFESTEAL(BASE)': { value: 2, frozen: true },
    'DIVINITY_DMG_REDUCTION(BASE)': { value: 6, frozen: true },
    'EMPOWERED_ESSENCE_BONUS(BASE)': { value: 1, frozen: true }
  };

  let vestigeMult = 1.0; // Mausoleum.gd:195-211
  for (const v of Object.values(S.progression?.vestiges || {})) {
    vestigeMult += (v.level * 0.2) * ((v.rank + 1) * 2);
  }

  const R = {};
  const equippedRelics = S.current_loadout?.relics_equipped || [];
  for (const r of equippedRelics) {
    const t = r.tier || 1;
    const floorMult = 1 + ((r.floor || 0) / 100) * 0.08; // Mausoleum.gd:420
    const rarMult = (r.rarity ?? 0) + 1; // Mausoleum.gd:421
    const corrMult = CORR_BONUS[r.corruption ?? 0] || 1.0; // Mausoleum.gd:469
    const entries = [
      ...(r.base_stats || []).map((tag, i) => [tag, getRelicBaseStartTier(r.relic_id, i)]),
      ...(r.affix_stats || []).map((tag, i) => [tag, i === 0 ? 1 : 5]),
      ...(r.suffix_stats || []).map((tag, i) => [tag, i === 0 ? 1 : 5])
    ];
    for (const [tag, startTier] of entries) {
      if (t < startTier) continue;
      const def = RELIC_VAL[tag];
      if (!def) continue;
      const val = def.frozen
        ? def.value * corrMult
        : (def.value + (t - startTier) * (def.tier_incre * 1.2)) * (1 + (startTier - 1) * 0.5) * floorMult * rarMult * vestigeMult * corrMult;
      R[tag] = (R[tag] || 0) + val;
    }
  }

  // EMPOWERED_ESSENCE_BONUS: 2 base + Hero 13 passive + Transcendence Sacrifice + Relics
  const h13 = S.owned_inventory?.heroes_collected?.['13'];
  const h13EmpEss = h13 ? (0.1 + 0.1 * (h13.rarity ?? 0)) : 0; // fame_data.gd:184
  const transSacEmpEss = 0.05 * (S.progression?.transcendence_sacrifice || 0); // ascension.gd:43
  const empEssMult = 2 + h13EmpEss + transSacEmpEss + (R['EMPOWERED_ESSENCE_BONUS(BASE)'] || 0);

  const essMap = Object.fromEntries((S.owned_inventory?.essences || []).map(e => [e.id, e]));
  const toNum = a => Array.isArray(a) ? a[0] * Math.pow(10, a[1]) : (a || 0);
  const essVal = id => {
    const e = essMap[id];
    const meta = T.essences?.[id]?.stats?.[0];
    if (!e || !meta) return 0;
    const base = toNum(meta.value) * ((e.rarity ?? 0) + 1) * (e.count || 0); // essence.gd:182-186 (ADDITIVE)
    return base * (currentEssSet.has(id) ? empEssMult : 1);
  };

  const eqGems = S.current_loadout?.gems_equipped || [];
  const g44 = eqGems.find(g => g.gem_id === '44');
  const g45 = eqGems.find(g => g.gem_id === '45');
  const g44AtkMod = g44 ? (10 + 0.5 * ((g44.level || 1) - 1)) * ((g44.rarity ?? 0) + 1) : 0; // gems.gd:211-213
  const g44FavMod = g44 ? (10 + 1.1 * ((g44.level || 1) - 1)) * ((g44.rarity ?? 0) + 1) : 0;
  const g45HpMod = g45 ? (10 + 0.5 * ((g45.level || 1) - 1)) * ((g45.rarity ?? 0) + 1) : 0;
  const archonFavMod = (g44 && g45) ? 500 * (Math.min(g44.rarity ?? 0, g45.rarity ?? 0) + 1) : 0; // gems.gd:258

  const favStats = S.progression?.celestium_tower?.favour_stats || {};
  const favBase = (id, fallback) => {
    const raw = favStats[id]?.['0'];
    if (raw !== undefined) return toNum(raw);
    return fallback;
  };
  const favLvl = S.progression?.celestium_tower?.favour_level || 0;
  // Exact fallback from celestium_data.gd:44-46 if favour_stats missing from older summary
  const fallbackFavAtk = favLvl > 0 ? favLvl * 20 + 15 * (favLvl * (favLvl - 1) / 2) : 0;
  const fallbackFavHp = favLvl > 0 ? favLvl * 10 + 10 * (favLvl * (favLvl - 1) / 2) : 0;

  const div = S.progression?.divinity_01 || { level: 1, rank: 0 };
  const empInfo = getEmpoweredBoonStrength();

  const hasVestiges = S.progression?.vestiges !== undefined;
  const hasRelicCorr = (S.current_loadout?.relics_equipped || []).every(r => r.corruption !== undefined);

  return {
    divLevel: div.level || 1,
    divRank: div.rank ?? 0,
    vestigeMult,
    hasFullCelestiumData: hasVestiges && hasRelicCorr,
    empEssMult,
    empStr: empInfo.total,
    archonBonus: empInfo.archonBonus,
    divAtkBase: (R['DIVINITY_ATTACK(BASE)'] || 0) + favBase('97', fallbackFavAtk),
    divAtkMod: (R['DIVINITY_ATTACK(MODIFIER)'] || 0) + essVal('27') + g44AtkMod,
    divHpBase: (R['DIVINITY_HP(BASE)'] || 0) + favBase('98', fallbackFavHp),
    divHpMod: (R['DIVINITY_HP(MODIFIER)'] || 0) + essVal('28') + g45HpMod,
    divCritBase: R['DIVINITY_CRIT(BASE)'] || 0,
    divCritDmgBase: (R['DIVINITY_CRIT_DMG(BASE)'] || 0) + favBase('100', fallbackFavAtk),
    divAtkSpdBase: R['DIVINITY_ATK_SPD(BASE)'] || 0,
    divDrBase: 2 + (R['DIVINITY_DMG_REDUCTION(BASE)'] || 0) + essVal('29'), // game_data.gd:551 + relics + Ess 29
    divRegenRaw: 3 + (R['DIVINITY_LIFESTEAL(BASE)'] || 0),
    divRegenPct: Math.min(25, 3 + (R['DIVINITY_LIFESTEAL(BASE)'] || 0)), // game_data.gd:548, constants.gd:959
    favourBase: (R['FAVOUR_XP_BONUS(BASE)'] || 0) + essVal('30'),
    favourMod: (R['FAVOUR_XP_BONUS(MODIFIER)'] || 0) + g44FavMod + archonFavMod
  };
}

function allocateBoons(steps, totalPts) {
  const map = {};
  let rem = Math.max(0, totalPts || 0);
  for (const [id, cap] of steps) {
    if (rem <= 0) break;
    const cur = map[id] || 0;
    const add = Math.min(rem, Math.max(0, cap - cur));
    if (add > 0) {
      map[id] = cur + add;
      rem -= add;
    }
  }
  return map;
}

function getTargetBoonsConfig(conds, stance = buildStance, totalPts = S.trials_boons?.total || 90) {
  let tgtMap = null;
  let empPriority = [];
  let boonImpact = 'Only affects Celestium Trials';
  const base = computeLiveCelestiumBaseline();
  const drOvercapped = base.divDrBase > 60; // When DR > 60%, Boon 05 (15 pts) overcaps into DIVINITY_HP MULTIPLIER!

  if (conds.has('relic_drops')) {
    if (conds.has('favour_xp')) {
      tgtMap = allocateBoons([['11',15],['06',15],['05',15],['04',20],['03',15],['02',20],['01',20],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = drOvercapped ? ['11', '06', '05', '04'] : ['11', '06', '04', '02'];
      boonImpact = 'Relic Drops + Favour XP: Empowered Divine Discovery (11) + Sacred Devotion (06) + Survival/DPS';
    } else if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['11',15],['04',20],['03',15],['01',20],['05',15],['02',20],['06',15]], totalPts);
      empPriority = ['11', '04', '03', '01'];
      boonImpact = 'Glass Cannon Relic Drops: Empowered Divine Discovery (11, +270 Dropped Floor) + 04/03 Divinity Crit';
    } else if (stance === 'balanced') {
      tgtMap = allocateBoons([['11',15],['05',15],['04',20],['03',15],['02',20],['01',20],['06',15]], totalPts);
      empPriority = drOvercapped ? ['11', '05', '04', '03'] : ['11', '04', '02', '03'];
      boonImpact = drOvercapped
        ? 'Balanced Relic Drops: Empowered Divine Discovery (11) + Celestial Armor (05 DR→HP Mult) + Heavenly Wrath (04)'
        : 'Balanced Relic Drops: Empowered Divine Discovery (11) + Heavenly Wrath (04) + Divine Vitality (02)';
    } else {
      tgtMap = allocateBoons([['11',15],['05',15],['02',20],['04',20],['03',15],['01',20],['06',15]], totalPts);
      empPriority = drOvercapped ? ['11', '05', '02', '04'] : ['11', '02', '05', '04'];
      boonImpact = drOvercapped
        ? 'Survivability Relic Drops: Empowered Divine Discovery (11) + 05 (DR→HP Mult) × 02 (Max HP)'
        : 'Survivability Relic Drops: Empowered Divine Discovery (11) + Divine Vitality (02) + Celestial Armor (05)';
    }
  } else if ((conds.has('divinity_dps') || conds.has('floor_2400')) && conds.has('favour_xp')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['04',20],['03',15],['06',15],['01',20],['07',10],['08',10],['07',15],['08',15],['09',15],['10',15],['11',15],['05',15],['02',20]], totalPts);
      empPriority = ['04', '06', '03', '01'];
      boonImpact = 'Glass Cannon: Max Divinity Crit Dmg/Rate (04/03) + Favour XP (06)';
    } else if (stance === 'balanced') {
      tgtMap = drOvercapped
        ? allocateBoons([['05',15],['06',15],['04',20],['03',15],['02',15],['01',20],['02',20],['07',15],['08',15],['09',15],['10',15]], totalPts)
        : allocateBoons([['04',20],['03',15],['06',15],['02',15],['01',20],['02',20],['07',15],['05',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = drOvercapped ? ['05', '06', '04', '03'] : ['04', '06', '02', '03'];
      boonImpact = drOvercapped
        ? 'Balanced: Empowered 05 (DR→HP Mult Overcap) + 06 Favour XP + 04 Crit Dmg (37×)'
        : 'Balanced: Empowered 04 Crit Dmg + 06 Favour XP + 02 Divine Vitality';
    } else {
      tgtMap = drOvercapped
        ? allocateBoons([['05',15],['02',20],['06',15],['04',20],['03',15],['01',20],['07',15],['08',15],['09',15],['10',15]], totalPts)
        : allocateBoons([['02',20],['05',15],['06',15],['04',20],['03',15],['01',20],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = drOvercapped ? ['05', '02', '06', '04'] : ['02', '06', '04', '05'];
      boonImpact = drOvercapped
        ? 'Survivability: Empowered Celestial Armor (05 DR→HP Mult) × Empowered Divine Vitality (02) + Favour XP'
        : 'Survivability: Empowered Divine Vitality + Favour XP + Heavenly Wrath';
    }
  } else if (conds.has('favour_xp')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['04',20],['03',15],['01',20],['05',15],['02',20],['11',15]], totalPts);
      empPriority = ['06', '07', '04', '03'];
      boonImpact = 'Glass Cannon Favour XP (Max Curses + Sacred Devotion + Divinity Crit Dmg/Rate)';
    } else if (stance === 'balanced') {
      tgtMap = drOvercapped
        ? allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['05',15],['04',20],['03',15],['02',20],['01',20],['11',15]], totalPts)
        : allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['04',10],['02',8],['04',20],['02',15],['03',15],['01',20],['02',20],['05',15]], totalPts);
      empPriority = drOvercapped ? ['06', '05', '07', '04'] : ['06', '04', '02', '07'];
      boonImpact = drOvercapped
        ? 'Balanced Favour XP (Max Curses + Empowered 05 DR→HP Mult + 04 Crit Dmg leftover)'
        : 'Balanced Favour XP (Max Curses + split 04 Crit Dmg & 02 Divine Vitality)';
    } else {
      tgtMap = drOvercapped
        ? allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['05',15],['02',20],['04',20],['03',15],['01',20],['11',15]], totalPts)
        : allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['02',20],['05',15],['04',20],['03',15],['01',20],['11',15]], totalPts);
      empPriority = drOvercapped
        ? ((tgtMap['02'] || 0) >= 10 ? ['06', '05', '02', '07'] : ['06', '05', '07', '02'])
        : ['06', '02', '07', '05'];
      boonImpact = drOvercapped
        ? ((tgtMap['02'] || 0) >= 10
            ? 'Survivability Favour XP (Max Curses + Empowered 05 DR→HP Mult Overcap × 02 HP to tank higher floors)'
            : 'Survivability Favour XP (Max Curses + Empowered 05 DR→HP Mult Overcap + Empowered 07 Favour XP)')
        : 'Survivability Favour XP (Max Curses + Divine Vitality HP to tank Curses 09/10)';
    }
  } else if (conds.has('divinity_dps') || conds.has('floor_2400')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['04',20],['03',15],['01',20],['05',15],['02',20],['11',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['04', '03', '01', '05'];
      boonImpact = 'Glass Cannon Floor Push: Pure Divinity CritDmg/Crit/Atk Empowered (04/03/01)';
    } else if (stance === 'balanced') {
      tgtMap = allocateBoons([['05',15],['04',20],['03',15],['02',20],['01',20],['11',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = drOvercapped ? ['05', '04', '03', '02'] : ['04', '02', '03', '05'];
      boonImpact = drOvercapped
        ? 'Balanced Floor Push: Empowered 05 Celestial Armor (DR→HP Mult) + 04/03 Divinity Crit'
        : 'Balanced Floor Push: Empowered 04/02/03 + Celestial Armor';
    } else {
      tgtMap = allocateBoons([['05',15],['02',20],['04',20],['03',15],['01',20],['11',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = drOvercapped ? ['05', '02', '04', '03'] : ['02', '05', '04', '03'];
      boonImpact = drOvercapped
        ? 'Survivability Floor Push: Zero curses + Empowered 05 (DR→HP Mult Overcap) × Empowered 02 (Max HP)'
        : 'Survivability Floor Push: Zero curses + Empowered Divine Vitality + Celestial Armor + Heavenly Wrath';
    }
  }
  return { tgtMap, empPriority, boonImpact };
}

/**
 * First-principles Celestium Trials combat & Favour XP/sec simulator across 50-floor breakpoints.
 * Uses exact .gd formulas:
 *  - Divinities.gd (base stats, multi-crit, 8.0/s atk spd cap)
 *  - Celestium.gd (level = 1 + floor((fl-1)*1.2), HP=110*1.018^lvl, Shield=40*1.018^lvl, Atk=35*1.01^lvl, affix Favour XP)
 *  - overcap.gd / constants.gd (DIVINITY_DMG_REDUCTION > 60% -> +0.01 DIVINITY_HP MULTIPLIER)
 *  - enemy_manager.gd (wave count 2..7, 0.8s wave spawn delay, enemy atk spd 0.9/s, normal waves unshielded unless Ironbound)
 *  - Optional useLiveCurseBug toggle models Celestium.gd:112 where enemy_stats.clear() runs inside the boon loop.
 */
function computeOptimalFarmFloor(conds, stance = buildStance, useLiveCurseBug = liveCurseBugMode) {
  const ct = S.progression.celestium_tower || {};
  const tb = S.trials_boons || {};
  const hiCleared = ct.highest_cleared_floor || ct.current_floor || 1;
  const maxUnlockedFloor = Math.max(ct.highest_floor || 0, Math.min(2400, hiCleared + 1), ct.current_floor || 1);

  const ATK_SPD_CAP = 8.0; // Divinities.gd:312
  const OVERHEAD_DELAY = 0.1334; // projectile/frame overhead (~161 KPM 1-shot cap at 7 enemies/wave)
  const waveCountForFloor = fl => Math.min(7, 2 + Math.floor(Math.max(0, fl - 1) / 100)); // Celestium.gd:207-215
  const spawnDelayForFloor = fl => (0.8 / waveCountForFloor(fl)) + OVERHEAD_DELAY; // constants.gd:48

  const base = computeLiveCelestiumBaseline();
  const empMult = base.empStr;
  const unlockedEmpCount = Object.values(tb.empowered_slots || {}).filter(v => v && v.unlocked).length;
  const { tgtMap, empPriority } = getTargetBoonsConfig(conds, stance);
  const boonMap = tgtMap || Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const empSet = tgtMap
    ? new Set(empPriority.filter(id => (boonMap[id] || 0) > 0).slice(0, unlockedEmpCount))
    : new Set(tb.empowered || []);

  // Compute exact enemy curse modifiers (either intended sum OR live v0.9.8950 Celestium.gd:112 loop-clear bug)
  const evalCursePenalties = (bMap, eSet) => {
    const bVal = (id, per) => (bMap[id] || 0) * per * (eSet.has(id) ? empMult : 1);
    if (useLiveCurseBug) {
      // Celestium.gd:105-118 iterates '01'..'11' and calls enemy_stats.clear() on every leveled boon
      let hp = 0, shield = 0, atk = 0, atkSpd = 0;
      for (const id of ['01','02','03','04','05','06','07','08','09','10','11']) {
        if ((bMap[id] || 0) <= 0) continue;
        hp = 0; shield = 0; atk = 0; atkSpd = 0;
        if (id === '07') hp = bVal('07', 10);
        else if (id === '08') shield = bVal('08', 10);
        else if (id === '09') atk = bVal('09', 5);
        else if (id === '10') atkSpd = bVal('10', 1.5);
      }
      return { hp, shield, atk, atkSpd };
    }
    return {
      hp: bVal('07', 10),
      shield: bVal('08', 10),
      atk: bVal('09', 5),
      atkSpd: bVal('10', 1.5)
    };
  };

  // Evaluate exact Divinity combat stats & Favour XP multiplier for a boon allocation
  const evalBuildStats = (bMap, eSet) => {
    const bVal = (id, per) => (bMap[id] || 0) * per * (eSet.has(id) ? empMult : 1);
    const curses = evalCursePenalties(bMap, eSet);

    const divAtkAttr = base.divAtkBase * (1 + (base.divAtkMod + bVal('01', 10)) / 100);
    const drUncapped = base.divDrBase * (1 + bVal('05', 3) / 100);
    const drCapped = Math.min(60, drUncapped); // constants.gd:960
    const drOvercapHpMult = 1 + Math.max(0, drUncapped - 60) * 0.01; // constants.gd:969, overcap.gd:66
    const divHpAttr = base.divHpBase * (1 + (base.divHpMod + bVal('02', 10)) / 100) * drOvercapHpMult;
    const divCritAttr = base.divCritBase * (1 + bVal('03', 2) / 100);
    const divCritDmgAttr = base.divCritDmgBase * (1 + bVal('04', 10) / 100);

    // DivinitiesData ("01" Zarethion) + Divinities.gd:284-337
    const lvlMinus1 = Math.max(0, base.divLevel - 1);
    const rankPlus1 = base.divRank + 1;
    const totAtk = ((20 + lvlMinus1 * 20) * (rankPlus1 * 1.2)) * (1 + divAtkAttr / 100);
    const totHp = ((1000 + lvlMinus1 * 20) * (rankPlus1 * 1.2)) * (1 + divHpAttr / 100);
    const totCrit = ((3 + lvlMinus1 * 0.2) * (rankPlus1 * 1.0)) * (1 + divCritAttr / 100);
    const totCritDmg = ((50 + lvlMinus1 * 5) * (rankPlus1 * 1.1)) * (1 + divCritDmgAttr / 100);
    const totAtkSpd = Math.min(ATK_SPD_CAP, (1 + lvlMinus1 * 0.002) * (1 + base.divAtkSpdBase / 100));

    // Divinities.gd:292-300 expected damage per hit
    const critMult = totCritDmg / 100 + 1;
    const avgHitDmg = totCrit > 100
      ? totAtk * critMult * (totCrit / 100)
      : totAtk * (1 + (totCrit / 100) * (critMult - 1));

    const boonFavourPct = bVal('06', 15) + bVal('07', 3) + bVal('08', 3) + bVal('09', 3) + bVal('10', 3);
    const favourTotalPct = base.favourBase * (1 + (base.favourMod + boonFavourPct) / 100);
    const favourMult = 1 + favourTotalPct / 100;

    return {
      totAtk, totHp, totCrit, totCritDmg, totAtkSpd, avgHitDmg,
      drUncapped, drCapped, drOvercapHpMult, divRegenPct: base.divRegenPct,
      boonFavourPct, favourTotalPct, favourMult, curses
    };
  };

  // Expected enemy affix count & Favour XP bonus at floor fl (Celestium.gd:368-461, celestium_data.gd:219-236)
  const expectedAffixInfo = fl => {
    let maxAfx = 1, p = 0.10;
    if (fl >= 1600) { maxAfx = 5; p = 0.55; }
    else if (fl >= 900) { maxAfx = 4; p = 0.45; }
    else if (fl >= 300) { maxAfx = 3; p = 0.35; }
    else if (fl >= 150) { maxAfx = 3; p = 0.25; }
    else if (fl >= 50) { maxAfx = 2; p = 0.15; }
    // Loop breaks on first failure (Celestium.gd:379) -> E[count] = sum_{k=1..maxAfx} p^k
    let expCount = 0, pk = p;
    for (let k = 1; k <= maxAfx; k++) { expCount += pk; pk *= p; }
    const fb = Math.min(fl * 0.03, 25.0);
    const weights = [60, 40, 30 + fb, 20 + 0.5 * fb, 12 + 0.25 * fb, 8, 5];
    let wSum = 0, rSum = 0;
    for (let i = 0; i < weights.length; i++) { wSum += weights[i]; rSum += weights[i] * (i + 1); }
    const meanTier = rSum / wSum;
    return { expCount, expFavourXp: expCount * meanTier };
  };

  // Normal enemy rank weighted multipliers (celestium_data.gd:4-6)
  const normalRankMods = fl => {
    if (fl >= 30) return { hp: (100 * 1.0 + 80 * 1.2 + 60 * 1.5) / 240, atk: (100 * 1.0 + 80 * 1.1 + 60 * 1.3) / 240 };
    if (fl >= 5) return { hp: (100 * 1.0 + 80 * 1.2) / 180, atk: (100 * 1.0 + 80 * 1.1) / 180 };
    return { hp: 1.0, atk: 1.0 };
  };

  const targetStats = evalBuildStats(boonMap, empSet);
  const weeklyMult = weeklyEventActive ? 2 : 1;
  const effAtkSpd = Math.max(1.0, targetStats.totAtkSpd);

  const candidates = [];
  let best = null;
  let bestUncapped = null;
  for (let fl = 50; fl <= 2400; fl += 50) {
    const lvl = 1 + Math.floor((fl - 1) * 1.2); // Celestium.gd:221
    const waveCount = waveCountForFloor(fl);
    const afx = expectedAffixInfo(fl);
    const baseXp = 1 + Math.floor(fl / 50) + afx.expFavourXp; // Celestium.gd:259-265
    const rankMods = normalRankMods(fl);

    const eHp = 110 * Math.pow(1.018, lvl) * rankMods.hp * (1 + targetStats.curses.hp / 100);
    // Normal enemies only have shield when rolling DOUBLE_SHIELD (weight 8/38) or as Floor Boss (1 per kills_required)
    const killsReq = 10 + Math.floor((fl - 1) / 5);
    const pShield = Math.min(1, afx.expCount * (8 / 38) + 1 / Math.max(10, killsReq));
    const eShield = pShield * 40 * Math.pow(1.018, lvl) * (1 + targetStats.curses.shield / 100);
    const hitsToKill = (eHp + eShield) / Math.max(1, targetStats.avgHitDmg);
    const effHits = Math.max(1.0, hitsToKill);

    const eAtk = 35 * Math.pow(1.01, lvl) * rankMods.atk * (1 + targetStats.curses.atk / 100);
    const dmgTakenPerHit = eAtk * (1 - targetStats.drCapped / 100);
    const waveIncomingDps = waveCount * dmgTakenPerHit * 0.9 * (1 + targetStats.curses.atkSpd / 100); // enemy_manager.gd:468
    const regenPerSec = targetStats.totHp * (targetStats.divRegenPct / 100); // divinity.gd:331-333
    const sustainRatio = waveIncomingDps > 0 ? (regenPerSec / waveIncomingDps) : 99;
    // Burst guard: must survive at least 3 simultaneous wave volleys to avoid deaths on Berserker/Bomber/Empowered affixes
    const burstRatio = (waveCount * dmgTakenPerHit) > 0 ? (targetStats.totHp / (waveCount * dmgTakenPerHit) / 3.0) : 99;
    const survRatio = Math.min(sustainRatio, burstRatio);
    const survives = survRatio >= 1.0;
    const unlocked = fl <= maxUnlockedFloor;
    const survLabel = !survives
      ? `Dies ${survRatio.toFixed(2)}×`
      : (survRatio >= 1.25 ? `Safe ${survRatio.toFixed(1)}×` : `Tight ${survRatio.toFixed(2)}×`);

    const kps = survives ? (1 / (spawnDelayForFloor(fl) + effHits / effAtkSpd)) : 0;
    const xpPerSec = baseXp * targetStats.favourMult * kps * weeklyMult;
    const row = { fl, lvl, baseXp, floorXp: 1 + Math.floor(fl / 50), affixXp: afx.expFavourXp, survRatio, survives, unlocked, survLabel, hitsToKill, kps, xpPerSec };
    candidates.push(row);

    if (!bestUncapped || row.xpPerSec > bestUncapped.xpPerSec) bestUncapped = row;
    if (unlocked && (!best || row.xpPerSec > best.xpPerSec)) best = row;
  }
  if (!best) best = candidates[0];

  const bestIdx = candidates.findIndex(r => r.fl === best.fl);
  const breakpoints = [];
  for (let step = -3; step <= 3; step++) {
    const idx = bestIdx + step;
    if (idx < 0 || idx >= candidates.length) continue;
    const r = candidates[idx];
    const pctVsBest = best.xpPerSec > 0 ? (((r.xpPerSec - best.xpPerSec) / best.xpPerSec) * 100) : 0;
    breakpoints.push({ ...r, step, pctVsBest });
  }

  return {
    best,
    bestUncapped,
    maxUnlockedFloor,
    breakpoints,
    favourBonusPct: targetStats.favourTotalPct,
    boonFavourPct: targetStats.boonFavourPct,
    favourMult: targetStats.favourMult,
    empStr: empMult,
    useLiveCurseBug,
    hasFullCelestiumData: base.hasFullCelestiumData,
    combatStats: targetStats
  };
}

