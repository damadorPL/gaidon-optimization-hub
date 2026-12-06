// Stat weighting, cap detection, gem set scoring, essence/pet scoring, and DPS gain estimator

let _divCapCacheKey = null;
let _divCapCacheVal = { atkSpdCapped: false, regenCapped: false };
function getDivinityCapFlags() {
  const key = (S?.generated_at || '') + '|' + (S?.current_loadout?.relics_equipped || []).map(r => r.instance_id).join(',');
  if (key === _divCapCacheKey) return _divCapCacheVal;
  _divCapCacheKey = key;
  try {
    const base = computeLiveCelestiumBaseline();
    const rawAtkSpd = (1 + Math.max(0, (base.divLevel || 1) - 1) * 0.002) * (1 + (base.divAtkSpdBase || 0) / 100);
    _divCapCacheVal = {
      atkSpdCapped: rawAtkSpd >= 12.0, // comfortably above 8.0/s cap (Divinities.gd:268)
      regenCapped: (base.divRegenRaw || 0) >= 35 // comfortably above 25% cap (constants.gd:959)
    };
  } catch {
    _divCapCacheVal = { atkSpdCapped: false, regenCapped: false };
  }
  return _divCapCacheVal;
}

function scoreStatTag(statStr, conds, stance = buildStance) {
  let s = 0;
  const w = (surv, bal, gc) => stance === 'glass_cannon' ? gc : (stance === 'balanced' ? bal : surv);
  const heroOn = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg');
  const divOn = conds.has('divinity_dps') || conds.has('floor_2400');
  const celOn = divOn || conds.has('favour_xp') || conds.has('relic_drops');
  const caps = celOn ? getDivinityCapFlags() : null;

  if (heroOn) {
    if (/^ATTACK(\(|$)/.test(statStr)) s += w(10, 11, 12);
    if (/^ATTACK\((t[2357]|MULTIPLIER|MASTERY|GEMCRAFT|SOULCRAFT)\)/.test(statStr)) s += w(6, 7, 7);
    if (/ATTACK_PER_LEVEL/.test(statStr)) s += w(8, 9, 9);
    if (/ALL_ELEMENT_DAMAGE|ALL_ELE_DMG/.test(statStr)) s += w(11, 12, 12);
    if (/^CRIT_RATE(\(|$)/.test(statStr)) s += w(9, 10, 10);
    if (/^CRIT_DAMAGE(\(|$)/.test(statStr)) s += w(9, 10, 10);
    if (/ATTACK_SPEED/.test(statStr)) s += w(5, 6, 6);
    if (/ELEMENT_FIRE_DAMAGE|ELEMENT_SHADOW_DAMAGE/.test(statStr)) s += conds.has('doomed_spire') ? 6 : 4;
    if (/ELEMENT_WATER_DAMAGE/.test(statStr)) s += conds.has('doomed_spire') ? 1 : 4;
    if (/ELEMENT_NATURE_DAMAGE/.test(statStr)) s += 4;
    if (/ALL_ELEMENT_PENETRATION|ELEMENT_.*_PENETRATION/.test(statStr)) s += 6;
    if (/ENEMY_HP_REDUCTION/.test(statStr)) s += 8;
    if (/KILL_COUNT_BONUS/.test(statStr)) s += 4;
    if (/^(HP|HP_PER_LEVEL|DAMAGE_REDUCTION|LIFE_LEECH_CHANCE|HEAL_ON_LEVEL|ALL_ELEMENT_RESISTANCE)(\(|$)/.test(statStr)) {
      s += w(conds.has('doomed_spire') ? 12 : 8, conds.has('doomed_spire') ? 8 : 4, -2);
    }
  }
  if (conds.has('boss_dmg')) {
    if (/BOSS_DAMAGE/.test(statStr)) s += w(14, 15, 16);
    if (/BOSS_TOKEN_BONUS/.test(statStr)) s += 8;
  }
  if (divOn) {
    if (/DIVINITY_HP|DIVINITY_DMG_REDUCTION/.test(statStr)) s += w(17, 11, 2);
    if (/DIVINITY_LIFESTEAL/.test(statStr)) s += caps.regenCapped ? w(3, 2, 0) : w(14, 9, 2);
    if (/DIVINITY_ATTACK|DIVINITY_CRIT_DMG|^DIVINITY_CRIT(\(|$)/.test(statStr)) s += w(12, 14, 16);
    if (/DIVINITY_ATK_SPD/.test(statStr)) s += caps.atkSpdCapped ? w(2, 2, 2) : w(10, 11, 12);
    if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 16;
  }
  if (conds.has('favour_xp')) {
    if (/FAVOUR_XP_BONUS/.test(statStr)) s += 26;
    if (/EMPOWERED_BOON_XP/.test(statStr)) s += 12;
    if (!divOn) {
      if (/DIVINITY_HP|DIVINITY_DMG_REDUCTION/.test(statStr)) s += w(15, 11, 2);
      if (/DIVINITY_LIFESTEAL/.test(statStr)) s += caps.regenCapped ? w(2, 1, 0) : w(12, 7, 2);
      if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 16;
      if (/DIVINITY_ATTACK|DIVINITY_CRIT_DMG|^DIVINITY_CRIT(\(|$)/.test(statStr)) s += w(6, 9, 13);
      if (/DIVINITY_ATK_SPD/.test(statStr)) s += caps.atkSpdCapped ? w(1, 1, 2) : w(5, 7, 9);
    }
  }
  if (conds.has('medallion_xp') && /MEDALLION_XP_BONUS/.test(statStr)) s += 24;
  if (conds.has('craft_xp') && /CRAFTING_XP_BONUS|CRAFTING_CRIT_CHANCE/.test(statStr)) s += 24;
  if (conds.has('gold_loom') && /GOLD_BONUS|GOLD_CRIT_RATE|ENEMY_LEVEL_GOLD_BONUS|LOOM_OUTPUT_BONUS|DOUBLE_GOLD_CHANCE|FLAT_GOLD_BONUS/.test(statStr)) s += 22;
  if (conds.has('corruption') && /CORRUPTION_XP_BONUS|CORRUPTED_ESSENCE_BONUS|CORRUPTED_PET_STAT_BONUS|CORRUPTED_HERO_STAT_BONUS/.test(statStr)) s += 22;
  if (conds.has('xp_farm') && /^(XP_BONUS|DOUBLE_XP_CHANCE|ALL_DISCIPLINE_XP|BERSERKER_XP|ELEMENTALIST_XP|PIONEER_XP|DRUID_XP|RAGE_XP_BONUS|CHARACTER_MAX_LEVEL_BONUS)(\(|$)/.test(statStr)) s += 20;
  if (conds.has('apotheosis_lvl')) {
    if (/ALL_DISCIPLINE_XP/.test(statStr)) s += 28;
    if (/BERSERKER_XP|ELEMENTALIST_XP|PIONEER_XP|DRUID_XP/.test(statStr)) s += 24;
    if (/KILL_COUNT_BONUS|WAVE_INSTANT_KILL|ENEMY_DENSITY_BONUS|^ATTACK_SPEED(\(|$)/.test(statStr)) s += 14;
    if (/DEMON_TIME_BONUS|TITAN_TIME_BONUS|INCURSION_TITAN_STREAK_REDUCE/.test(statStr)) s += 10;
    if (!conds.has('boss_dmg') && /BOSS_DAMAGE/.test(statStr)) s += 6;
  }
  if (conds.has('pet_cards')) {
    if (/PET_CARD_DROP_COUNT_BONUS|PET_CARD_DROP_CHANCE_BONUS|PET_CARD_QUANTITY|PET_CARD_CHANCE|PET_CARD_BONUS_LEVELS|DOUBLE_PET_LEVELUP_CHANCE/.test(statStr)) s += 26;
    if (/CORRUPTED_PET_STAT_BONUS/.test(statStr)) s += 16;
  }
  if (conds.has('relic_drops')) {
    if (/CELESTIUM_ITEM_DROPPED_FLOOR_BONUS/.test(statStr)) s += 28;
    if (/TRIAL_MARKS/.test(statStr)) s += 22;
    if (!divOn && !conds.has('favour_xp')) {
      if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 16;
      if (/DIVINITY_ATTACK|DIVINITY_CRIT_DMG|^DIVINITY_CRIT(\(|$)/.test(statStr)) s += w(10, 12, 14);
      if (/DIVINITY_HP|DIVINITY_DMG_REDUCTION/.test(statStr)) s += w(14, 10, 2);
      if (/DIVINITY_ATK_SPD/.test(statStr)) s += caps.atkSpdCapped ? 2 : 10;
    }
  }
  if (conds.has('incursion')) {
    if (/INCURSION_POINT_BONUS|INCURSION_TITAN_STREAK_REDUCE/.test(statStr)) s += 26;
    if (/BOSS_TOKEN_BONUS/.test(statStr)) s += 16;
    if (!conds.has('boss_dmg') && /BOSS_DAMAGE/.test(statStr)) s += 14;
  }
  if (conds.has('gem_dust')) {
    if (/GEM_DUST_BONUS_CHANCE|GEM_DUST_BONUS_AMOUNT/.test(statStr)) s += 26;
    if (/RESOURCE_DROP_BONUS|RESOURCE_CHANCE_BONUS|RESOURCE_DROP_QUANTITY|RESOURCE_DROP_CHANCE/.test(statStr)) s += 20;
    if (!conds.has('kill_speed') && /KILL_COUNT_BONUS|^ATTACK_SPEED(\(|$)|ENEMY_DENSITY_BONUS/.test(statStr)) s += 10;
  }
  if (conds.has('kill_speed')) {
    if (/KILL_COUNT_BONUS|WAVE_INSTANT_KILL|SLAY_CHANCE|SPLASH_DAMAGE|ENEMY_DENSITY_BONUS/.test(statStr)) s += 26;
    if (/^ATTACK_SPEED(\(|$)/.test(statStr)) s += 18;
  }
  if (conds.has('festival_tokens')) {
    if (/FESTIVAL_TOKEN/.test(statStr)) s += 28;
    if (/DOUBLE_EVENT_TOKEN_CHANCE/.test(statStr)) s += 26;
    if (/^ATTACK_SPEED(\(|$)/.test(statStr)) s += 22;
    if (/SLAY_CHANCE|SPLASH_DAMAGE|ENEMY_DENSITY_BONUS|WAVE_INSTANT_KILL/.test(statStr)) s += 20;
    if (!conds.has('kill_speed') && /KILL_COUNT_BONUS/.test(statStr)) s += 16;
    if (/MAX_WORLD_TIER/.test(statStr)) s += 12;
    if (!heroOn && /^(ATTACK|ALL_ELEMENT_DAMAGE|ALL_ELE_DMG|CRIT_RATE|CRIT_DAMAGE)(\(|$)/.test(statStr)) s += 6;
  }

  // Global cross-cutting multipliers verified in game_src:
  // 1) EMPOWERED_ESSENCE_BONUS amplifies all 9 active Empowered Essences (essence.gd:182-186)
  if (/EMPOWERED_ESSENCE_BONUS/.test(statStr)) {
    const hasFarmEss = conds.has('medallion_xp') || conds.has('craft_xp') || conds.has('gold_loom') || conds.has('corruption') || conds.has('pet_cards') || conds.has('incursion') || conds.has('kill_speed');
    if (celOn) s += 14;
    else if (heroOn) s += 12;
    else if (hasFarmEss) s += 10;
  }
  // 2) ACHIEVEMENT_MASTERY boosts all achievement combat/progression bonuses
  if (/ACHIEVEMENT_MASTERY/.test(statStr) && (heroOn || celOn)) s += 10;
  // 3) Overworld farming speed synergy (more kills/sec = more Medallion XP, Gold, Corruption, Char XP)
  const overworldFarm = conds.has('medallion_xp') || conds.has('gold_loom') || conds.has('corruption') || conds.has('xp_farm');
  if (overworldFarm && !conds.has('kill_speed') && !conds.has('festival_tokens') && !conds.has('apotheosis_lvl')) {
    if (/KILL_COUNT_BONUS|^ATTACK_SPEED(\(|$)|ENEMY_DENSITY_BONUS|SLAY_CHANCE|WAVE_INSTANT_KILL/.test(statStr)) s += 6;
  }
  return s;
}

function computeGemSetBonusMap(conds, stance = buildStance) {
  const bonusByGem = {};
  for (const setObj of Object.values(T.gem_sets || {})) {
    const gems = setObj.gems || [];
    if (!gems.length) continue;
    let totalSetScore = 0;
    for (const st of (setObj.stats || [])) {
      const name = T.stat_names?.[st.stat] || String(st.stat);
      const tag = `${name}(t${st.stat_type ?? 0})`;
      const s = scoreStatTag(tag, conds, stance);
      if (s > 0) totalSetScore += s;
    }
    if (totalSetScore <= 0) continue;
    const perGem = Math.min(28, Math.max(4, totalSetScore * (2.2 / Math.max(2, gems.length)) * 0.8));
    for (const gid of gems) {
      bonusByGem[gid] = (bonusByGem[gid] || 0) + perGem;
    }
  }
  return bonusByGem;
}

function scoreTopEssences(conds) {
  const ownedIds = new Set(S.owned_inventory.essences.map(e => e.id));
  const extra = upgradeMode === 'max_potential'
    ? Object.entries(T.essences || {}).filter(([id]) => !ownedIds.has(id)).map(([id, e]) => ({
        id,
        name: e.name || `Essence ${id}`,
        stats: (e.stats || []).map(st => T.stat_names?.[st] || String(st)),
        _unowned: true
      }))
    : [];
  return [...S.owned_inventory.essences, ...extra].map(e => {
    let sc = e.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    if ((conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg')) && ['25','07','02'].includes(e.id)) sc += 4;
    if (upgradeMode === 'current' && !e._unowned && sc > 0) {
      sc += (e.rarity || 0) * 0.25 + Math.log10(Math.max(1, e.count || 1)) * 0.1;
    }
    return { ...e, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentEssSet.has(b.id)) - Number(currentEssSet.has(a.id)))).slice(0, 9);
}

function scoreTopPets(conds) {
  const col = S.owned_inventory?.pets_collected;
  const heroOn = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg');
  return PET_POOL
    .filter(p => !col || upgradeMode === 'max_potential' || Boolean(col[p.id]))
    .map(p => {
      const info = col?.[p.id];
      const unowned = Boolean(col && !info);
      let sc = p.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0) + (heroOn && p.id === '86' ? 3 : 0);
      if (upgradeMode === 'current' && info && sc > 0) sc += (info.rarity || 0) * 0.25 + (info.level || 0) * 0.005;
      return { ...p, _unowned: unowned, _info: info, sc };
    })
    .sort((a, b) => (b.sc - a.sc) || (Number(currentPetSet.has(b.id)) - Number(currentPetSet.has(a.id))))
    .slice(0, 14);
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


function computeProjectedDpsGain(conds) {
  const effectiveConds = conds && conds.size ? conds : new Set(['hero_dps']);
  const topEss = scoreTopEssences(effectiveConds);
  const topPet = scoreTopPets(effectiveConds);
  const wantEss = new Set(topEss.map(e => e.id));
  const wantPet = new Set(topPet.map(p => p.id));

  const addEss = topEss.filter(e => !currentEssSet.has(e.id));
  const addPet = topPet.filter(p => !currentPetSet.has(p.id));
  const swapCount = addEss.length + addPet.length;
  const swapFactors = [
    ...addEss.map(e => `+Ess: ${e.name} (${e.stats.slice(0, 2).map(formatStat).join(', ')})`),
    ...addPet.map(p => `+Pet: ${p.name} (${p.tags.slice(0, 2).map(formatStat).join(', ')})`)
  ];

  const factors = [];
  let mult = 1;

  // 8-bucket multiplicative Attack & Crit/Elemental Essence swaps (symmetric gain/loss)
  const essBuckets = [
    { id: '25', label: 'Mastery Atk (Myrralin)', factor: 4.0 },
    { id: '07', label: "Multiplier Atk (Khael'dar)", factor: 3.5 },
    { id: '02', label: 'Bonus Atk (Aegaryn)', factor: 2.0 },
    { id: '23', label: 'Atk/Level (Torvath)', factor: 1.5 },
    { id: '09', label: 'Boss Dmg (Vyrmor)', factor: 1.8 },
    { id: '21', label: 'All-Ele (Vaeralyn)', factor: 1.6 },
    { id: '03', label: 'Crit Rate (Sharuun)', factor: 1.4 },
    { id: '04', label: "Crit Dmg (Zyrrak's)", factor: 1.4 }
  ];
  for (const b of essBuckets) {
    if (!currentEssSet.has(b.id) && wantEss.has(b.id)) {
      mult *= b.factor;
      factors.push(`+${b.label}: ~${b.factor}×`);
    } else if (currentEssSet.has(b.id) && !wantEss.has(b.id)) {
      mult /= b.factor;
      factors.push(`−${b.label}: ÷${b.factor}×`);
    }
  }

  // T5 Crit Pets (100, 116, 132, 148)
  const gainedCritPets = ['100','116','132','148'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length;
  const lostCritPets = ['100','116','132','148'].filter(id => currentPetSet.has(id) && !wantPet.has(id)).length;
  const netCritPets = gainedCritPets - lostCritPets;
  if (netCritPets !== 0) {
    const critPetFactor = Math.pow(1.5625, Math.abs(netCritPets));
    if (netCritPets > 0) {
      mult *= critPetFactor;
      factors.push(`+${netCritPets} T5 Crit Pets: ~${critPetFactor.toFixed(1)}×`);
    } else {
      mult /= critPetFactor;
      factors.push(`${netCritPets} T5 Crit Pets: ÷${critPetFactor.toFixed(1)}×`);
    }
  }

  // Ragnarok (86)
  if (!currentPetSet.has('86') && wantPet.has('86')) {
    mult *= 1.44;
    factors.push('+Ragnarok (Atk/Crit/Boss): ~1.44×');
  } else if (currentPetSet.has('86') && !wantPet.has('86')) {
    mult /= 1.44;
    factors.push('−Ragnarok (Atk/Crit/Boss): ÷1.44×');
  }

  // Mastery Attack Pets (157, 164, 167)
  const gainedMastPets = ['157','164','167'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length;
  const lostMastPets = ['157','164','167'].filter(id => currentPetSet.has(id) && !wantPet.has(id)).length;
  const netMastPets = gainedMastPets - lostMastPets;
  if (netMastPets !== 0) {
    const mastPetFactor = Math.pow(1.3, Math.abs(netMastPets));
    if (netMastPets > 0) {
      mult *= mastPetFactor;
      factors.push(`+${netMastPets} Mastery Atk Pets: ~${mastPetFactor.toFixed(1)}×`);
    } else {
      mult /= mastPetFactor;
      factors.push(`${netMastPets} Mastery Atk Pets: ÷${mastPetFactor.toFixed(1)}×`);
    }
  }

  return { mult, factors, isOptimal: factors.length === 0, swapCount, swapFactors };
}

