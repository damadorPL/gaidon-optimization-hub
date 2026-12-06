function scoreStatTag(statStr, conds, stance = buildStance) {
  let s = 0;
  const w = (surv, bal, gc) => stance === 'glass_cannon' ? gc : (stance === 'balanced' ? bal : surv);
  const heroOn = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg');
  if (heroOn) {
    if (/^ATTACK(\(|$)/.test(statStr)) s += w(10, 11, 12);
    if (/^ATTACK\((t[123]|MULTIPLIER|SOULCRAFT)\)/.test(statStr)) s += w(6, 7, 7);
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
      s += w(conds.has('doomed_spire') ? 10 : 7, conds.has('doomed_spire') ? 4 : 2, -6);
    }
  }
  if (conds.has('boss_dmg') && /BOSS_DAMAGE/.test(statStr)) s += w(14, 15, 16);
  const divOn = conds.has('divinity_dps') || conds.has('floor_2400');
  if (divOn) {
    if (/DIVINITY_ATTACK/.test(statStr)) s += w(14, 15, 16);
    if (/DIVINITY_HP|DIVINITY_DMG_REDUCTION|DIVINITY_LIFESTEAL/.test(statStr)) s += w(13, 8, 2);
    if (/DIVINITY_CRIT_DMG/.test(statStr)) s += w(12, 13, 14);
    if (/^DIVINITY_CRIT(\(|$)/.test(statStr)) s += w(11, 12, 13);
    if (/DIVINITY_ATK_SPD/.test(statStr)) s += w(10, 11, 12);
    if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 13;
  }
  if (conds.has('favour_xp')) {
    if (/FAVOUR_XP_BONUS/.test(statStr)) s += 20;
    if (/EMPOWERED_BOON_XP/.test(statStr)) s += 10;
    if (!divOn) {
      if (/DIVINITY_HP/.test(statStr)) s += w(13, 8, 3);
      if (/DIVINITY_DMG_REDUCTION|DIVINITY_LIFESTEAL/.test(statStr)) s += w(12, 7, 2);
      if (/EMPOWERED_BOON_STRENGTH/.test(statStr)) s += 10;
      if (/DIVINITY_ATTACK/.test(statStr)) s += w(8, 10, 12);
    }
  }
  if (conds.has('medallion_xp') && /MEDALLION_XP_BONUS/.test(statStr)) s += 18;
  if (conds.has('craft_xp') && /CRAFTING_XP_BONUS|CRAFTING_CRIT_CHANCE/.test(statStr)) s += 18;
  if (conds.has('gold_loom') && /GOLD_BONUS|GOLD_CRIT_RATE|ENEMY_LEVEL_GOLD_BONUS|LOOM_OUTPUT_BONUS/.test(statStr)) s += 16;
  if (conds.has('corruption') && /CORRUPTION_XP_BONUS|CORRUPTED_ESSENCE_BONUS|CORRUPTED_PET_STAT_BONUS|CORRUPTED_HERO_STAT_BONUS/.test(statStr)) s += 16;
  if (conds.has('xp_farm') && /^(XP_BONUS|DOUBLE_XP_CHANCE|ALL_DISCIPLINE_XP|BERSERKER_XP|ELEMENTALIST_XP|PIONEER_XP|DRUID_XP|RAGE_XP_BONUS|CHARACTER_MAX_LEVEL_BONUS)(\(|$)/.test(statStr)) s += 15;
  if (conds.has('apotheosis_lvl')) {
    if (/ALL_DISCIPLINE_XP/.test(statStr)) s += 22;
    if (/BERSERKER_XP|ELEMENTALIST_XP|PIONEER_XP|DRUID_XP/.test(statStr)) s += 20;
    if (/KILL_COUNT_BONUS|WAVE_INSTANT_KILL|ENEMY_DENSITY_BONUS|^ATTACK_SPEED(\(|$)/.test(statStr)) s += 10;
  }
  if (conds.has('pet_cards')) {
    if (/PET_CARD_QUANTITY|PET_CARD_CHANCE|PET_CARD_BONUS_LEVELS|DOUBLE_PET_LEVELUP_CHANCE/.test(statStr)) s += 20;
    if (/CORRUPTED_PET_STAT_BONUS/.test(statStr)) s += 14;
  }
  if (conds.has('relic_drops')) {
    if (/CELESTIUM_ITEM_DROPPED_FLOOR_BONUS/.test(statStr)) s += 22;
    if (/TRIAL_MARKS/.test(statStr)) s += 18;
    if (/DIVINITY_ATTACK|DIVINITY_ATK_SPD/.test(statStr)) s += 10;
  }
  if (conds.has('incursion')) {
    if (/INCURSION_POINT_BONUS|INCURSION_TITAN_STREAK_REDUCE/.test(statStr)) s += 20;
    if (/BOSS_DAMAGE|BOSS_TOKEN_BONUS/.test(statStr)) s += 14;
  }
  if (conds.has('gem_dust')) {
    if (/GEM_DUST_BONUS_CHANCE|GEM_DUST_BONUS_AMOUNT/.test(statStr)) s += 20;
    if (/RESOURCE_DROP_QUANTITY|RESOURCE_DROP_CHANCE|LOOTBOX_DROP_CHANCE/.test(statStr)) s += 16;
  }
  if (conds.has('kill_speed')) {
    if (/KILL_COUNT_BONUS|WAVE_INSTANT_KILL|SLAY_CHANCE|SPLASH_DAMAGE|ENEMY_DENSITY_BONUS/.test(statStr)) s += 18;
    if (/^ATTACK_SPEED(\(|$)/.test(statStr)) s += 14;
  }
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
    return { ...e, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentEssSet.has(b.id)) - Number(currentEssSet.has(a.id)))).slice(0, 9);
}

function scoreTopPets(conds) {
  const col = S.owned_inventory?.pets_collected;
  return PET_POOL
    .filter(p => !col || upgradeMode === 'max_potential' || Boolean(col[p.id]))
    .map(p => {
      const info = col?.[p.id];
      const unowned = Boolean(col && !info);
      let sc = p.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0) + (p.id === '86' ? 3 : 0);
      if (upgradeMode === 'current' && info) sc += (info.rarity || 0) * 0.25 + (info.level || 0) * 0.005;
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

function computeMultiConditionRows(conds) {
  if (conds.size === 0) conds = new Set(['hero_dps']);
  const rows = [];
  const fmtList = arr => arr.length ? arr.join(', ') : 'None';
  const keyTag = [...conds].sort().join('+') + ':' + buildStance + (upgradeMode !== 'current' ? ':' + upgradeMode : '');

  const BUCKET_TIER_MAP = {
    t6: 'Primary', BASE: 'Primary',
    t0: 'Bonus', MODIFIER: 'Bonus',
    t1: 'Multiplier', MULTIPLIER: 'Multiplier',
    t2: 'Mastery', MASTERY: 'Mastery',
    t3: 'Gemcraft', GEMCRAFT: 'Gemcraft',
    t4: 'Taverncraft', TAVERNCRAFT: 'Taverncraft',
    t5: 'Soulcraft', SOULCRAFT: 'Soulcraft'
  };
  const extractBucketTier = tag => {
    const m = String(tag).match(/\(([^)]+)\)$/);
    return (m && BUCKET_TIER_MAP[m[1]]) || 'Bonus';
  };
  const baseStatName = tag => formatStat(String(tag).replace(/\([^)]*\)$/, ''));
  const overallStatCounts = {};
  const netStatDelta = {};
  const bucketCounts = {};
  const bucketDelta = {};
  const statSystemSources = {};
  const addBucket = (map, stat, tier, delta) => {
    if (!map[stat]) map[stat] = {};
    map[stat][tier] = (map[stat][tier] || 0) + delta;
  };
  const countStat = (tag, forcedTier, systemName, itemLabel) => {
    const k = baseStatName(tag);
    const tier = forcedTier || extractBucketTier(tag);
    overallStatCounts[k] = (overallStatCounts[k] || 0) + 1;
    addBucket(bucketCounts, k, tier, 1);
    if (systemName) {
      if (!statSystemSources[k]) statSystemSources[k] = {};
      if (!statSystemSources[k][systemName]) statSystemSources[k][systemName] = {};
      if (!statSystemSources[k][systemName][tier]) statSystemSources[k][systemName][tier] = [];
      statSystemSources[k][systemName][tier].push(itemLabel || systemName);
    }
  };
  for (const e of S.current_loadout.essences_empowered) {
    (S.owned_inventory.essences.find(x => x.id === e.essence_id)?.stats || []).forEach(t => countStat(t, null, 'Essences', e.name));
  }
  for (const g of S.current_loadout.gems_equipped) {
    (S.owned_inventory.gems.find(x => x.gem_id === g.gem_id)?.stats || []).forEach(t => countStat(t, null, 'Gems', g.name));
  }
  for (const p of S.current_loadout.pets_active) {
    (PET_POOL.find(x => x.id === p.id)?.tags || []).forEach(t => countStat(t, null, 'Pets', p.name));
  }
  for (const h of S.current_loadout.heroes_active) {
    (HERO_POOL.find(x => x.id === h.id)?.tags || []).forEach(t => countStat(t, null, 'Heroes', h.name));
  }
  for (const r of S.current_loadout.relics_equipped) {
    const rLabel = fmtRelic(r);
    [...(r.base_stats || []), ...(r.affix_stats || []), ...(r.suffix_stats || [])].forEach(t => countStat(t, null, 'Relics', rLabel));
  }
  const boonStatKeys = { '01':['DIVINITY_ATTACK'], '02':['DIVINITY_HP'], '03':['DIVINITY_CRIT'], '04':['DIVINITY_CRIT_DMG'], '05':['DIVINITY_DMG_REDUCTION'], '06':['FAVOUR_XP_BONUS'], '07':['FAVOUR_XP_BONUS'], '08':['FAVOUR_XP_BONUS'], '09':['FAVOUR_XP_BONUS'], '10':['FAVOUR_XP_BONUS'], '11':['CELESTIUM_ITEM_DROPPED_FLOOR_BONUS'] };
  for (const [bId, info] of Object.entries(S.trials_boons?.boons || {})) {
    if ((info?.level || 0) > 0 && boonStatKeys[bId]) {
      const bName = `${T.boons?.[bId]?.name || `Boon ${bId}`} (Lv.${info.level}${info.empowered ? ' Emp' : ''})`;
      boonStatKeys[bId].forEach(t => countStat(t, null, 'Trials Boons', bName));
    }
  }
  for (const [dId, disc] of Object.entries(S.apotheosis?.disciplines || {})) {
    const tDisc = T.apotheosis?.[dId];
    for (const [sId, sk] of Object.entries(disc.skills || {})) {
      const stId = tDisc?.skills?.[sId]?.stat;
      if ((sk?.level || 0) > 0 && stId !== undefined) {
        const skName = `${tDisc?.name || `Disc ${dId}`}: ${tDisc?.skills?.[sId]?.name || `Skill ${sId}`} (Lv.${sk.level})`;
        countStat(T.stat_names?.[stId] || String(stId), 'Apotheosis', 'Apotheosis', skName);
      }
    }
  }

  const buildStatDeltaHtml = (gainedTags, lostTags, label = 'Stat Changes (% to Overall)', baseCounts = overallStatCounts) => {
    const delta = {};
    for (const t of gainedTags) { const k = baseStatName(t); delta[k] = (delta[k] || 0) + 1; }
    for (const t of lostTags) { const k = baseStatName(t); delta[k] = (delta[k] || 0) - 1; }
    if (baseCounts === overallStatCounts) {
      for (const [k, v] of Object.entries(delta)) netStatDelta[k] = (netStatDelta[k] || 0) + v;
      for (const t of gainedTags) addBucket(bucketDelta, baseStatName(t), extractBucketTier(t), 1);
      for (const t of lostTags) addBucket(bucketDelta, baseStatName(t), extractBucketTier(t), -1);
    }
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
  const essColMap = Object.fromEntries((S.owned_inventory?.essences || []).map(e => [e.id, e]));
  const curEssArr = S.current_loadout.essences_empowered.map(e => e.name);
  const dropEssObjs = S.current_loadout.essences_empowered.filter(e => !wantEss.has(e.essence_id));
  const dropEss = dropEssObjs.map(e => e.name);
  const addEssObjs = top9Ess.filter(e => !currentEssSet.has(e.id));
  const addEss = addEssObjs.map(e => `${e.name}${e._unowned ? ' [UNOWNED]' : ''} (${e.stats.map(formatStat).join(', ')})`);
  const essGained = addEssObjs.flatMap(e => e.stats);
  const essLost = dropEssObjs
    .flatMap(e => (essColMap[e.essence_id]?.stats || []));
  const essChipHtml = (e, id, cls) => `<span class="chip ${cls}">${fmtRarityHtml(e.name, essColMap[id]?.rarity ?? e.rarity ?? 0)}</span>`;
  const addEssChipsHtml = addEssObjs.length
    ? `<div class="chip-list">${addEssObjs.map(e => `<span class="chip chip-add">${fmtRarityHtml(e.name, e.rarity ?? essColMap[e.id]?.rarity ?? 0)}${e._unowned ? ' [UNOWNED]' : ''} <span class="meta">(${e.stats.map(formatStat).join(', ')})</span></span>`).join('')}</div>`
    : '';
  rows.push({
    step: 'Step 1', id: `ess-${keyTag}`, system: 'Empowered Essences (9)',
    current: curEssArr.join(', '), currentArr: curEssArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.essences_empowered.map(e => essChipHtml(e, e.essence_id, 'chip-muted')).join('')}</div>`,
    remove: fmtList(dropEss), removeArr: dropEss,
    removeHtml: dropEssObjs.length ? `<div class="chip-list">${dropEssObjs.map(e => essChipHtml(e, e.essence_id, 'chip-drop')).join('')}</div>` : null,
    equip: fmtList(addEss), equipArr: addEss,
    equipHtml: addEss.length ? addEssChipsHtml + buildStatDeltaHtml(essGained, essLost) : null,
    status: addEss.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addEss.length === 0 ? 'Already Optimal — all 9 best Essences active' : `${addEss.length} swap(s): ${summarizeTagDelta(essGained, essLost)} — Helps: multiplies separate Attack/Crit/All-Ele buckets`
  });

  // Step 2: Score owned Gems (plus craftable gems in reachable / max_potential) -> top 12
  const craftableUnowned = upgradeMode === 'current'
    ? []
    : (S.crafting_status?.craftable_gems || [])
        .filter(g => !g.owned && (upgradeMode === 'max_potential' || g.can_craft_now))
        .map(g => ({ ...g, _craftable: true }));
  const gemPool = [...S.owned_inventory.gems, ...craftableUnowned];
  const gemScored = gemPool.map(g => {
    let sc = g.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    if (['21','22','23','24','25'].includes(g.gem_id)) sc += conds.has('corruption') ? 22 : 8;
    if (['42','43'].includes(g.gem_id)) sc += conds.has('xp_farm') ? 20 : 7;
    if (['44','45'].includes(g.gem_id) && (conds.has('divinity_dps') || conds.has('floor_2400') || conds.has('favour_xp'))) sc += 20;
    if (['37','40'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg'))) sc += 12;
    return { ...g, sc };
  }).sort((a, b) => (b.sc - a.sc) || (Number(currentGemSet.has(b.gem_id)) - Number(currentGemSet.has(a.gem_id))));
  const top12Gems = gemScored.slice(0, 12);
  const wantGem = new Set(top12Gems.map(g => g.gem_id));
  const gemColMap = Object.fromEntries((S.owned_inventory?.gems || []).map(g => [g.gem_id, g]));
  const curGemArr = S.current_loadout.gems_equipped.map(g => g.name);
  const dropGemObjs = S.current_loadout.gems_equipped.filter(g => !wantGem.has(g.gem_id));
  const dropGem = dropGemObjs.map(g => g.name);
  const addGemObjs = top12Gems.filter(g => !currentGemSet.has(g.gem_id));
  const addGem = addGemObjs.map(g => {
    const tag = g._craftable
      ? (g.can_craft_now ? ' [CRAFT READY]' : ' [CRAFT LOCKED]')
      : (upgradeMode !== 'current' && ((g.level || 0) < 350 || (g.rarity || 0) < 6) ? ` [Lvl ${g.level || 1} R${g.rarity || 0}→Max]` : '');
    return `${g.name}${tag} (${g.stats.map(formatStat).join(', ')})`;
  });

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
  const gemChipHtml = (g, cls) => `<span class="chip ${cls}">${fmtRarityHtml(g.name, gemColMap[g.gem_id]?.rarity ?? g.rarity ?? 0)}</span>`;
  const addGemChipsHtml = addGemObjs.length
    ? `<div class="chip-list">${addGemObjs.map(g => {
        const tag = g._craftable
          ? (g.can_craft_now ? ' [CRAFT READY]' : ' [CRAFT LOCKED]')
          : (upgradeMode !== 'current' && ((g.level || 0) < 350 || (g.rarity || 0) < 6) ? ` [Lvl ${g.level || 1} R${g.rarity || 0}→Max]` : '');
        return `<span class="chip chip-add">${fmtRarityHtml(g.name, g.rarity ?? gemColMap[g.gem_id]?.rarity ?? 0)}${tag} <span class="meta">(${g.stats.map(formatStat).join(', ')})</span></span>`;
      }).join('')}</div>`
    : '';
  const gemEquipHtml = addGemChipsHtml + (optimalCraftTargets.length
    ? `<div class="chip-list" style="margin-top:6px;">${optimalCraftTargets.map(g =>
        `<span class="badge bucket">CRAFT FOR OPTIMAL: ${g.name} ${g.can_craft_now ? '(READY)' : '(NEED PREREQ)'}</span>`
      ).join('')}</div>`
    : '') + (addGem.length ? buildStatDeltaHtml(gemGained, gemLost) : '');

  rows.push({
    step: 'Step 2', id: `gem-${keyTag}`, system: 'Active Gems (12)',
    current: curGemArr.join(', '), currentArr: curGemArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.gems_equipped.map(g => gemChipHtml(g, 'chip-muted')).join('')}</div>`,
    remove: fmtList(dropGem), removeArr: dropGem,
    removeHtml: dropGemObjs.length ? `<div class="chip-list">${dropGemObjs.map(g => gemChipHtml(g, 'chip-drop')).join('')}</div>` : null,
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
  const pCol = S.owned_inventory?.pets_collected || {};
  const curPetArr = S.current_loadout.pets_active.map(p => p.name);
  const dropPetObjs = S.current_loadout.pets_active.filter(p => !wantPet.has(p.id));
  const dropPet = dropPetObjs.map(p => p.name);
  const addPetObjs = top14Pets.filter(p => !currentPetSet.has(p.id));
  const addPet = addPetObjs.map(p => {
    const tag = p._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && p._info && (p._info.rarity < 5 || p._info.level < 200) ? ` [R${p._info.rarity} Lvl ${p._info.level}→Max]` : '');
    return `${p.name}${tag} (${p.tags.slice(0,2).map(formatStat).join(', ')})`;
  });
  const petGained = addPetObjs.flatMap(p => p.tags);
  const petLost = dropPetObjs
    .flatMap(p => (PET_POOL.find(x => x.id === p.id)?.tags || []));
  const petChipHtml = (p, cls) => `<span class="chip ${cls}">${fmtRarityHtml(p.name, pCol[p.id]?.rarity ?? p.rarity ?? 0, true)}</span>`;
  const addPetChipsHtml = addPetObjs.length
    ? `<div class="chip-list">${addPetObjs.map(p => {
        const tag = p._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && p._info && (p._info.rarity < 5 || p._info.level < 200) ? ` [R${p._info.rarity} Lvl ${p._info.level}→Max]` : '');
        return `<span class="chip chip-add">${fmtRarityHtml(p.name, p._info?.rarity ?? 0, true)}${tag} <span class="meta">(${p.tags.slice(0,2).map(formatStat).join(', ')})</span></span>`;
      }).join('')}</div>`
    : '';
  rows.push({
    step: 'Step 3', id: `pet-${keyTag}`, system: 'Active Pets (14)',
    current: curPetArr.join(', '), currentArr: curPetArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.pets_active.map(p => petChipHtml(p, 'chip-muted')).join('')}</div>`,
    remove: fmtList(dropPet), removeArr: dropPet,
    removeHtml: dropPetObjs.length ? `<div class="chip-list">${dropPetObjs.map(p => petChipHtml(p, 'chip-drop')).join('')}</div>` : null,
    equip: fmtList(addPet), equipArr: addPet,
    equipHtml: addPet.length ? addPetChipsHtml + buildStatDeltaHtml(petGained, petLost) : null,
    status: addPet.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addPet.length === 0 ? 'Already Optimal — all 14 best Pets active' : `${addPet.length} swap(s): ${summarizeTagDelta(petGained, petLost)} — Helps: boosts multi-crits & All-Element damage vs utility pets`
  });

  // Step 4: Score Heroes -> top 8
  const hCol = S.owned_inventory?.heroes_collected;
  const heroScored = HERO_POOL
    .filter(h => !hCol || upgradeMode === 'max_potential' || Boolean(hCol[h.id]))
    .map(h => {
      const info = hCol?.[h.id];
      const unowned = Boolean(hCol && !info);
      let sc = h.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0) + (['03','04','14','11','06'].includes(h.id) ? 3 : 0);
      if (upgradeMode === 'current' && info) sc += (info.rarity || 0) * 0.25;
      return { ...h, _unowned: unowned, _info: info, sc };
    })
    .sort((a, b) => (b.sc - a.sc) || (Number(currentHeroSet.has(b.id)) - Number(currentHeroSet.has(a.id))));
  const top8Heroes = heroScored.slice(0, 8);
  const wantHero = new Set(top8Heroes.map(h => h.id));
  const curHeroArr = S.current_loadout.heroes_active.map(h => h.name);
  const dropHeroObjs = S.current_loadout.heroes_active.filter(h => !wantHero.has(h.id));
  const dropHero = dropHeroObjs.map(h => h.name);
  const addHeroObjs = top8Heroes.filter(h => !currentHeroSet.has(h.id));
  const addHero = addHeroObjs.map(h => {
    const maxR = h.maxRarity ?? 4;
    const tag = h._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && h._info && h._info.rarity < maxR ? ` [R${h._info.rarity}→R${maxR}]` : '');
    return `${h.name}${tag} (${h.tags.map(formatStat).join(', ')})`;
  });
  const heroGained = addHeroObjs.flatMap(h => h.tags);
  const heroLost = dropHeroObjs
    .flatMap(h => (HERO_POOL.find(x => x.id === h.id)?.tags || []));
  const heroChipHtml = (h, cls) => `<span class="chip ${cls}">${fmtRarityHtml(h.name, hCol?.[h.id]?.rarity ?? h.rarity ?? 0)}</span>`;
  const addHeroChipsHtml = addHeroObjs.length
    ? `<div class="chip-list">${addHeroObjs.map(h => {
        const maxR = h.maxRarity ?? 4;
        const tag = h._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && h._info && h._info.rarity < maxR ? ` [R${h._info.rarity}→R${maxR}]` : '');
        return `<span class="chip chip-add">${fmtRarityHtml(h.name, h._info?.rarity ?? 0)}${tag} <span class="meta">(${h.tags.map(formatStat).join(', ')})</span></span>`;
      }).join('')}</div>`
    : '';
  rows.push({
    step: 'Step 4', id: `hero-${keyTag}`, system: 'Active Heroes (8)',
    current: curHeroArr.join(', '), currentArr: curHeroArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.heroes_active.map(h => heroChipHtml(h, 'chip-muted')).join('')}</div>`,
    remove: fmtList(dropHero), removeArr: dropHero,
    removeHtml: dropHeroObjs.length ? `<div class="chip-list">${dropHeroObjs.map(h => heroChipHtml(h, 'chip-drop')).join('')}</div>` : null,
    equip: fmtList(addHero), equipArr: addHero,
    equipHtml: addHero.length ? addHeroChipsHtml + buildStatDeltaHtml(heroGained, heroLost) : null,
    status: addHero.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addHero.length === 0 ? 'Already Optimal — all 8 best Heroes active' : `${addHero.length} swap(s): ${summarizeTagDelta(heroGained, heroLost)} — Helps: swaps XP/Loom heroes for Attack Speed & raw Attack`
  });

  // Step 5: Score Relics (current, reachable floor-gated, or max_potential T14/R6/F2400) -> top 12
  const RELIC_TIER_DROP_FLOOR = { 1:1, 2:25, 3:75, 4:150, 5:250, 6:350, 7:500, 8:700, 9:900, 10:1100, 11:1300, 12:1500, 13:1800, 14:2200 };
  const getTierFromFloor = fl => {
    let t = 1;
    for (let i = 1; i <= 14; i++) if (fl >= RELIC_TIER_DROP_FLOOR[i]) t = i;
    return t;
  };
  const hiCleared = S.progression?.celestium_tower?.highest_cleared_floor || 0;
  const hiTier = getTierFromFloor(hiCleared);
  const possibleTier = Math.min(14, hiTier + 1);
  const possibleFloor = possibleTier >= 14 ? 2400 : (RELIC_TIER_DROP_FLOOR[possibleTier + 1] || 2400);

  const bestInPool = (poolNames, statMap, tier = 14) => {
    let best = null;
    for (const n of (poolNames || [])) {
      const all = statMap?.[n] || [];
      const stats = tier >= 5 ? all : all.slice(0, 1);
      const sc = stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
      if (!best || sc > best.sc) best = { raw: n, name: n[0] + n.slice(1).toLowerCase(), stats, sc };
    }
    return best;
  };
  const ownedRelicIds = new Set(S.owned_inventory.relics.map(r => r.relic_id));
  const UNOWNED_RELIC_BASE = {
    '22': ['DIVINITY_ATTACK(MODIFIER)', 'DIVINITY_HP(MODIFIER)', 'DIVINITY_CRIT(BASE)', 'FAVOUR_XP_BONUS(MODIFIER)']
  };
  const extraRelics = upgradeMode === 'max_potential'
    ? Object.keys(T.relic_pools || {}).filter(rid => !ownedRelicIds.has(rid)).map(rid => {
        const pool = T.relic_pools[rid];
        const bestAf = bestInPool(pool?.affixes, T.relic_affixes, 14);
        const bestSf = bestInPool(pool?.suffixes, T.relic_suffixes, 14);
        return {
          instance_id: `unowned_${rid}`,
          relic_id: rid,
          rarity: 6,
          tier: 14,
          floor: 2400,
          affix: bestAf?.raw || 'NONE',
          suffix: bestSf?.raw || 'NONE',
          base_stats: UNOWNED_RELIC_BASE[rid] || [],
          affix_stats: bestAf?.stats || [],
          suffix_stats: bestSf?.stats || [],
          _unowned: true
        };
      })
    : [];
  const relicScored = [...S.owned_inventory.relics, ...extraRelics].map(r => {
    const pool = T.relic_pools?.[r.relic_id];
    let sc;
    if (upgradeMode !== 'current' && pool) {
      const projT = upgradeMode === 'max_potential' ? 14 : Math.max(r.tier || 0, possibleTier);
      const projF = upgradeMode === 'max_potential' ? 2400 : Math.max(r.floor || 0, possibleFloor);
      const bestAf = bestInPool(pool.affixes, T.relic_affixes, projT);
      const bestSf = bestInPool(pool.suffixes, T.relic_suffixes, projT);
      const maxStats = [...r.base_stats, ...(bestAf?.stats || r.affix_stats), ...(bestSf?.stats || r.suffix_stats)];
      sc = maxStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
      sc += 6 * 6 + projT * 2 + projF * 0.003;
    } else {
      const allStats = [...r.base_stats, ...r.affix_stats, ...r.suffix_stats];
      sc = allStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
      sc += (r.rarity || 0) * 6 + (r.tier || 0) * 2 + (r.floor || 0) * 0.003;
    }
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
  const dropRelicObjs = S.current_loadout.relics_equipped.filter(r => !wantRelic.has(r.instance_id));
  const dropRelic = dropRelicObjs.map(fmtRelic);
  const addRelicObjs = top12Relics.filter(r => !currentRelicSet.has(r.instance_id));
  const addRelic = addRelicObjs.map(r => {
    if (!r._unowned) return fmtRelic(r);
    const afName = r.affix && r.affix !== 'NONE' ? r.affix[0] + r.affix.slice(1).toLowerCase() : 'None';
    const sfName = r.suffix && r.suffix !== 'NONE' ? r.suffix[0] + r.suffix.slice(1).toLowerCase() : 'None';
    return `${RELIC_NAMES[r.relic_id] || 'Relic ' + r.relic_id} [UNOWNED • T14/F2400 • Affix: ${afName}, Suffix: ${sfName}]`;
  });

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
  const perRelicRolls = [];
  const perRelicRollsHtml = [];
  const rollGained = [], rollLost = [];
  let totalRollFrags = 0;
  for (const r of top12Relics) {
    const pool = T.relic_pools?.[r.relic_id];
    if (!pool) continue;
    const baseName = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
    const effTier = upgradeMode === 'max_potential' ? 14 : (upgradeMode === 'reachable' ? Math.max(r.tier || 0, possibleTier) : r.tier);
    const curAfSc = (r.affix_stats || []).reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const curSfSc = (r.suffix_stats || []).reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const bestAf = bestInPool(pool.affixes, T.relic_affixes, effTier);
    const bestSf = bestInPool(pool.suffixes, T.relic_suffixes, effTier);
    const changes = [];
    const changesHtml = [];
    if (bestAf && bestAf.sc > curAfSc && bestAf.raw !== r.affix) {
      const curAf = r.affix === 'NONE' ? 'None' : r.affix[0] + r.affix.slice(1).toLowerCase();
      changes.push(`Affix: ${curAf} → ${bestAf.name} (20k)`);
      changesHtml.push(`Affix: <span style="color:#d4943c;">${curAf}</span> → <span style="color:#d4943c;">${bestAf.name}</span> (20k)`);
      totalRollFrags += 20000;
      rollGained.push(...bestAf.stats);
      rollLost.push(...(r.affix_stats || []));
    }
    if (bestSf && bestSf.sc > curSfSc && bestSf.raw !== r.suffix) {
      const curSf = r.suffix === 'NONE' ? 'None' : r.suffix[0] + r.suffix.slice(1).toLowerCase();
      changes.push(`Suffix: ${curSf} → ${bestSf.name} (25k)`);
      changesHtml.push(`Suffix: <span style="color:#8a7fc8;">${curSf}</span> → <span style="color:#8a7fc8;">${bestSf.name}</span> (25k)`);
      totalRollFrags += 25000;
      rollGained.push(...bestSf.stats);
      rollLost.push(...(r.suffix_stats || []));
    }
    if (changes.length) {
      perRelicRolls.push(`${baseName} (T${r.tier}): ${changes.join(', ')}`);
      perRelicRollsHtml.push(`${fmtRarityHtml(baseName, r.rarity ?? 0)} <span class="meta">(T${r.tier})</span>: ${changesHtml.join(', ')}`);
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

  const targetTierCap = upgradeMode === 'max_potential' ? 14 : possibleTier;
  const targetFloorCap = upgradeMode === 'max_potential' ? 2400 : possibleFloor;
  const upgradePriorities = top12Relics
    .filter(r => !r._unowned && (r.rarity < 6 || r.tier < 14 || r.floor < 2400))
    .map(r => {
      const needs = [];
      let fragCost = 0;
      if (r.rarity < 6) needs.push(`Rarity R${r.rarity}→R6 (Kills)`);
      if (r.tier < targetTierCap) {
        const tc = tierCostRange(r.tier, targetTierCap);
        fragCost += tc;
        needs.push(`Tier T${r.tier}→T${targetTierCap} (${tc.toLocaleString()} frags)`);
      }
      const nextLockedTier = Math.max(r.tier, targetTierCap);
      if (nextLockedTier < 14) {
        needs.push(`Tier T${nextLockedTier}/T14 [LOCKED: Clear F${RELIC_TIER_DROP_FLOOR[nextLockedTier] || 2200}]`);
      }
      if (r.floor < targetFloorCap) {
        const fc = floorCostRange(r.floor, targetFloorCap);
        fragCost += fc;
        needs.push(`Floor ${r.floor}→${targetFloorCap} (${fc.toLocaleString()} frags)`);
      }
      const nextLockedFloor = Math.max(r.floor, targetFloorCap);
      if (nextLockedFloor < 2400) {
        needs.push(`Floor ${nextLockedFloor}/2400 [LOCKED: Clear F${possibleFloor}]`);
      }
      if (fragCost > 0) needs.push(`Total: ${fragCost.toLocaleString()} frags`);
      const roiScore = r.sc + (r.rarity || 0) * 2 + (14 - r.tier) * 2;
      return { r, needs, fragCost, roiScore };
    })
    .sort((a, b) => b.roiScore - a.roiScore);
  const upgradePriorityStrings = upgradePriorities
    .map((x, idx) => `#${idx + 1} ${fmtRelic(x.r)} [${x.needs.join(', ')}]`);

  const relicOptimal = addRelic.length === 0 && perRelicRolls.length === 0;
  const relicEquipPlain = relicOptimal
    ? 'None'
    : `${fmtList(addRelic)} || BiS Affixes: ${bisAffixStr} || BiS Suffixes: ${bisSuffixStr}` +
      (perRelicRolls.length ? ` || Roll on Current/Top12: ${perRelicRolls.join(' | ')}` : '');
  const relicGained = top12Relics.filter(r => !currentRelicSet.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const relicLost = S.current_loadout.relics_equipped.filter(r => !wantRelic.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const relicSwapDeltaHtml = addRelic.length ? buildStatDeltaHtml(relicGained, relicLost) : '';
  const postAllSourcesCounts = { ...overallStatCounts };
  for (const [k, v] of Object.entries(netStatDelta)) {
    postAllSourcesCounts[k] = Math.max(0, (postAllSourcesCounts[k] || 0) + v);
  }
  const addRelicChipsHtml = addRelicObjs.length
    ? `<div class="chip-list">${addRelicObjs.map((r, i) => `<span class="chip chip-add">${r._unowned ? escapeHtml(addRelic[i]) : fmtRelicHtml(r)}</span>`).join('')}</div>`
    : '';
  const relicEquipHtml = relicOptimal
    ? null
    : addRelicChipsHtml +
      relicSwapDeltaHtml +
      `<div>
        <div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Affixes</span></div>
        <div class="chip-list">${topAffixes.map(a => `<span class="chip chip-add"><strong style="color:#d4943c;">${a.name}</strong> <span class="meta">${a.stats.map(formatStat).join(', ')}</span></span>`).join('')}</div></div>
        <div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Suffixes</span></div>
        <div class="chip-list">${topSuffixes.map(s => `<span class="chip chip-add"><strong style="color:#8a7fc8;">${s.name}</strong> <span class="meta">${s.stats.map(formatStat).join(', ')}</span></span>`).join('')}</div></div>
        ${perRelicRollsHtml.length ? `<div class="sub-section"><div class="sub-header"><span class="badge equip">Proposed Relic Rolls (${totalRollFrags.toLocaleString()} frags • Owned: ${ownedFrags.toLocaleString()})</span></div><div class="chip-list">${perRelicRollsHtml.map(x => `<span class="chip chip-add">${x}</span>`).join('')}</div>${buildStatDeltaHtml(rollGained, rollLost, 'Stat Changes After Affix/Suffix Rolls (% to Overall)', postAllSourcesCounts)}</div>` : ''}
      </div>`;

  rows.push({
    step: 'Step 5', id: `relic-${keyTag}`, system: 'Mausoleum Relics (12)',
    current: `${S.current_loadout.relics_equipped.length} equipped`,
    currentArr: S.current_loadout.relics_equipped.map(fmtRelic),
    currentHtml: `<div class="chip-list">${S.current_loadout.relics_equipped.map(r => `<span class="chip chip-muted">${fmtRelicHtml(r)}</span>`).join('')}</div>`,
    remove: fmtList(dropRelic), removeArr: dropRelic,
    removeHtml: dropRelicObjs.length ? `<div class="chip-list">${dropRelicObjs.map(r => `<span class="chip chip-drop">${fmtRelicHtml(r)}</span>`).join('')}</div>` : null,
    equip: relicEquipPlain, equipArr: relicOptimal ? ['None'] : addRelic, equipHtml: relicEquipHtml,
    status: relicOptimal ? 'OPTIMAL' : 'CHANGE',
    impact: relicOptimal ? 'Already Optimal — best 12 Relics & legal Affixes/Suffixes' : `${addRelic.length} relic swap(s) • ${perRelicRolls.length} relic(s) have better legal Affix/Suffix rolls — Helps: adds Soulcraft Attack/Crit/Boss stats`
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

  let { tgtMap, empPriority, boonImpact } = getTargetBoonsConfig(conds, buildStance, totalPts || 90);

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
      const dHp = (tgtMap['02'] || 0) - bLvl('02');
      const dCritDmg = (tgtMap['04'] || 0) - bLvl('04');
      const dCrit = (tgtMap['03'] || 0) - bLvl('03');
      const dDr = (tgtMap['05'] || 0) - bLvl('05');
      const dFav = ((tgtMap['06'] || 0) - bLvl('06')) * 15 + (((tgtMap['07']||0)+(tgtMap['08']||0)+(tgtMap['09']||0)+(tgtMap['10']||0)) - (bLvl('07')+bLvl('08')+bLvl('09')+bLvl('10'))) * 3;
      const dHpCurse = ((tgtMap['07'] || 0) - bLvl('07')) * 10;
      if (dAtk !== 0) dParts.push(`Divinity Atk ${dAtk > 0 ? '+' : ''}${dAtk * 10}%`);
      if (dHp !== 0) dParts.push(`Divinity HP ${dHp > 0 ? '+' : ''}${dHp * 10}%`);
      if (dCritDmg !== 0) dParts.push(`Divinity Crit Dmg ${dCritDmg > 0 ? '+' : ''}${dCritDmg * 10}%`);
      if (dCrit !== 0) dParts.push(`Divinity Crit ${dCrit > 0 ? '+' : ''}${dCrit * 2}%`);
      if (dDr !== 0) dParts.push(`Divinity DR ${dDr > 0 ? '+' : ''}${dDr * 3}%`);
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
      '10': [['Favour XP', 3, true], ['Enemy Atk Spd Penalty', 1.5, false]],
      '11': [['Relic Dropped Floor', 1, true]]
    };
    const empMult = 1.5 + 0.5 * (tb.empower?.level || 0);
    const curEmpRaw = new Set(tb.empowered || []);
    const curBoonTotals = {}, tgtBoonTotals = {}, isGoodStat = {};
    for (const [id, effs] of Object.entries(boonStatEffects)) {
      const c = bLvl(id) * (curEmpRaw.has(id) ? empMult : 1);
      const t = (tgtMap[id] || 0) * (targetEmp.includes(id) ? empMult : 1);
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

    boonBisArr = boonStatus === 'OPTIMAL' ? ['None'] : [...bisBoonsList, ...bisEmpList.map(x => `Empower: ${x}`)];
    boonEquipHtml = boonStatus === 'OPTIMAL'
      ? null
      : (needsRespec ? `<div style="margin-bottom:8px;"><span class="badge drop">RESPEC NEEDED</span></div>` : '') +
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

  rows.statSummary = { overallStatCounts, netStatDelta, bucketCounts, bucketDelta, statSystemSources };
  const petUpgrades = top14Pets
    .filter(p => p._unowned || (p._info && (p._info.rarity < 5 || p._info.level < 200 || p._info.corruption < 650)))
    .map(p => ({
      id: p.id, name: p.name, unowned: !!p._unowned,
      rarity: p._info?.rarity ?? 0, level: p._info?.level ?? 0, corruption: p._info?.corruption ?? 0,
      active: currentPetSet.has(p.id)
    }));
  const heroUpgrades = top8Heroes
    .filter(h => {
      const maxR = h.maxRarity ?? 4;
      return h._unowned || (h._info && (h._info.rarity < maxR || h._info.corruption < 650));
    })
    .map(h => ({
      id: h.id, name: h.name, unowned: !!h._unowned,
      rarity: h._info?.rarity ?? 0, maxRarity: h.maxRarity ?? 4, corruption: h._info?.corruption ?? 0,
      active: currentHeroSet.has(h.id)
    }));
  const gemUpgrades = top12Gems
    .filter(g => g._craftable || (g.level || 0) < 350 || (g.rarity || 0) < 6)
    .map(g => ({
      gem_id: g.gem_id, name: g.name, craftable: !!g._craftable, can_craft_now: !!g.can_craft_now,
      level: g.level || 0, rarity: g.rarity || 0, equipped: currentGemSet.has(g.gem_id)
    }));
  rows.upgradeSummary = { upgradePriorities, upgradePriorityStrings, perRelicRolls, perRelicRollsHtml, totalRollFrags, ownedFrags, possibleTier, possibleFloor, hiCleared, petUpgrades, heroUpgrades, gemUpgrades };
  return rows;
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
  if ((conds.has('divinity_dps') || conds.has('floor_2400')) && conds.has('favour_xp')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['01',20],['04',20],['03',15],['06',15],['07',10],['08',10],['07',15],['08',15],['09',15],['10',15],['11',15],['02',20]], totalPts);
      empPriority = ['01', '06', '04', '03'];
      boonImpact = 'Glass Cannon: Max Divinity DPS + Favour XP';
    } else if (stance === 'balanced') {
      tgtMap = allocateBoons([['01',18],['04',17],['03',15],['02',15],['06',15],['07',10],['01',20],['04',20],['02',20],['07',15],['05',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['01', '06', '02', '04'];
      boonImpact = 'Balanced: Divinity DPS + Divine Vitality + Favour XP';
    } else {
      tgtMap = allocateBoons([['01',15],['04',15],['02',20],['05',15],['06',15],['07',10],['01',20],['04',20],['03',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['02', '06', '01', '05'];
      boonImpact = 'Survivability: Empowered Divine Vitality + Celestial Armor + Favour XP';
    }
  } else if (conds.has('favour_xp')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['01',20],['04',20],['03',15],['02',20],['11',15]], totalPts);
      empPriority = ['06', '01', '07', '04'];
      boonImpact = 'Glass Cannon Favour XP (+405% Favour XP + Divine Power 01)';
    } else if (stance === 'balanced') {
      tgtMap = allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['02',8],['01',7],['02',15],['01',15],['04',20],['03',15],['02',20],['01',20],['05',15]], totalPts);
      empPriority = ['06', '02', '01', '07'];
      boonImpact = 'Balanced Favour XP (+405% Favour XP + split Divine Power 01 & Divine Vitality 02)';
    } else {
      tgtMap = allocateBoons([['06',15],['07',15],['08',15],['09',15],['10',15],['02',20],['05',15],['01',20],['04',20],['03',15],['11',15]], totalPts);
      empPriority = ['06', '02', '07', '05'];
      boonImpact = 'Survivability Favour XP (+405% Favour XP + Divine Vitality HP to tank Curses 09/10)';
    }
  } else if (conds.has('divinity_dps') || conds.has('floor_2400')) {
    if (stance === 'glass_cannon') {
      tgtMap = allocateBoons([['01',20],['03',15],['04',20],['02',20],['11',15],['05',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['01', '04', '03', '02'];
      boonImpact = 'Glass Cannon Floor Push: Pure Divinity Atk/Crit/CritDmg Empowered (01/04/03)';
    } else if (stance === 'balanced') {
      tgtMap = allocateBoons([['01',20],['03',15],['04',20],['02',20],['05',15],['11',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['01', '04', '02', '05'];
      boonImpact = 'Balanced Floor Push: Empowered 01/04/02 + Celestial Armor';
    } else {
      tgtMap = allocateBoons([['01',20],['03',15],['04',20],['02',20],['05',15],['11',15],['06',15],['07',15],['08',15],['09',15],['10',15]], totalPts);
      empPriority = ['01', '02', '04', '05'];
      boonImpact = 'Survivability Floor Push: Zero curses + Empowered Divine Vitality (25%/s regen) + Celestial Armor';
    }
  }
  return { tgtMap, empPriority, boonImpact };
}

/**
 * Models Celestium Trials survivability, KPS, and Favour XP/sec across 50-floor breakpoints.
 * Uses exact .gd formulas: enemy_level_scale=1.2, HP=1.018^lvl, Atk=1.01^lvl, atk_spd_cap=8.0.
 */
function computeOptimalFarmFloor(conds, stance = buildStance) {
  const ct = S.progression.celestium_tower || {};
  const tb = S.trials_boons || {};
  const hi = ct.highest_cleared_floor || ct.current_floor || 1;
  const anchorFloor = ct.current_floor || hi;
  const anchorKpm = Math.max(1, ct.kpm || 1);

  const FLOOR_SCALE = Math.pow(1.01, 1.2);  // Celestium.gd:11,220 (ATTACK_LEVEL_GROWTH=1.01, enemy_level_scale=1.2 -> ~1.012012/floor)
  const HP_SCALE = Math.pow(1.018, 1.2);    // Celestium.gd:10,220 (HP_LEVEL_GROWTH=1.018, enemy_level_scale=1.2 -> ~1.021639/floor)
  const ATK_SPD_CAP = 8.0;                  // Divinities.gd:312 (atk_spd_cap = 8.0)
  const OVERHEAD_DELAY = 0.1334;            // projectile/frame overhead (~161 KPM 1-shot cap at 7 enemies/wave)
  const spawnDelayForFloor = fl => (0.8 / Math.min(7, 2 + Math.floor(Math.max(0, fl - 1) / 100))) + OVERHEAD_DELAY; // Celestium.gd:207-215, constants.gd:48
  const SPAWN_DELAY = spawnDelayForFloor(anchorFloor);
  const ANCHOR_SURV_MARGIN = 1.05;
  const empMult = 1.5 + 0.5 * (tb.empower?.level || 0); // game_data.gd:554 (1.5 base) + Celestium.gd:26,84 (+0.5/empower_lvl)

  const unlockedEmpCount = Object.values(tb.empowered_slots || {}).filter(v => v && v.unlocked).length;
  const { tgtMap, empPriority } = getTargetBoonsConfig(conds, stance);
  const boonMap = tgtMap || Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const empSet = tgtMap
    ? new Set(empPriority.slice(0, unlockedEmpCount))
    : new Set(tb.empowered || []);

  const CORR_BONUS = { 0: 1.0, 1: 1.5, 2: 2.0, 3: 2.5 }; // Mausoleum.gd:59-64 (corruption bonus on frozen stats)
  const drRelicPct = (S.owned_inventory?.relics || []).reduce((sum, r) => {
    if (!r.equipped) return sum;
    const hasDr = [...(r.base_stats || []), ...(r.affix_stats || []), ...(r.suffix_stats || [])]
      .some(st => String(st.stat || st).includes('DIVINITY_DMG_REDUCTION'));
    return sum + (hasDr ? 6 * (CORR_BONUS[r.corruption ?? 0] || 1) : 0);
  }, 0);
  const baseDr = (2 + drRelicPct) / 100; // game_data.gd:551 (2% base) + relics_data.gd:808 (6% frozen per relic)

  const evalBuildStats = (bMap, eSet) => {
    const b = id => bMap[id] || 0;
    const isE = id => eSet.has(id);
    const divAtk = 1 + 0.10 * b('01') * (isE('01') ? empMult : 1);
    const divCrit = 0.50 + 0.02 * b('03') * (isE('03') ? empMult : 1);
    const divCritDmg = 2.0 + 0.10 * b('04') * (isE('04') ? empMult : 1);
    const dps = divCrit > 1.0 ? (divAtk * divCrit * divCritDmg) : (divAtk * (1 + divCrit * (divCritDmg - 1))); // Divinities.gd:296-299 multi-crit
    const curseEhp = ((1 + 0.10 * b('07') * (isE('07') ? empMult : 1)) + (1 + 0.10 * b('08') * (isE('08') ? empMult : 1))) / 2;

    const hpMult = 1 + 0.10 * b('02') * (isE('02') ? empMult : 1);
    const dr = Math.min(0.60, baseDr * (1 + 0.03 * b('05') * (isE('05') ? empMult : 1))); // constants.gd:960 (60% cap), celestium_data.gd:120 (MODIFIER)
    const playerEhp = hpMult / (1 - dr);
    const curseDmg = (1 + 0.05 * b('09') * (isE('09') ? empMult : 1)) * (1 + 0.015 * b('10') * (isE('10') ? empMult : 1)); // celestium_data.gd:171,184
    const favourBonusPct =
      15 * b('06') * (isE('06') ? empMult : 1) +
      3 * (
        b('07') * (isE('07') ? empMult : 1) +
        b('08') * (isE('08') ? empMult : 1) +
        b('09') * (isE('09') ? empMult : 1) +
        b('10') * (isE('10') ? empMult : 1)
      );
    return { dps, curseEhp, playerEhp, curseDmg, favourBonusPct };
  };

  const curBoons = Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const curEmp = new Set(tb.empowered || []);
  const anchorStats = evalBuildStats(curBoons, curEmp);
  const targetStats = evalBuildStats(boonMap, empSet);

  const anchorHits = Math.max(1.0, (60 / anchorKpm - SPAWN_DELAY) * ATK_SPD_CAP);
  const relDps = targetStats.dps / anchorStats.dps;
  const relCurseEhp = targetStats.curseEhp / anchorStats.curseEhp;
  const survAnchorFloor = Math.max(hi, anchorFloor);
  const anchorSurv = anchorStats.playerEhp / anchorStats.curseDmg;
  const targetSurv = targetStats.playerEhp / targetStats.curseDmg;
  const relSurv = (targetSurv / anchorSurv) * ANCHOR_SURV_MARGIN;
  const favourMult = 1 + targetStats.favourBonusPct / 100;
  const weeklyMult = weeklyEventActive ? 2 : 1;

  const candidates = [];
  let best = null;
  for (let fl = 50; fl <= 2400; fl += 50) {
    const baseXp = 1 + Math.floor(fl / 50);
    const survRatio = relSurv / Math.pow(FLOOR_SCALE, fl - survAnchorFloor);
    const survives = survRatio >= 1.0;
    const survLabel = !survives
      ? `Dies ${survRatio.toFixed(2)}×`
      : (survRatio >= 1.25 ? `Safe ${survRatio.toFixed(1)}×` : `Tight ${survRatio.toFixed(2)}×`);
    const hitsToKill = anchorHits * Math.pow(HP_SCALE, fl - anchorFloor) * relCurseEhp / relDps;
    const effHits = Math.max(1.0, hitsToKill);
    const kps = survives ? (1 / (spawnDelayForFloor(fl) + effHits / ATK_SPD_CAP)) : 0;
    const xpPerSec = baseXp * favourMult * kps * weeklyMult;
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
    const critPetFactor = Math.pow(1.5625, newCritPets.length);
    mult *= critPetFactor;
    factors.push(`+${newCritPets.length} T5 Crit Pets: ~${critPetFactor.toFixed(1)}×`);
  }

  // Ragnarok (86)
  if (!currentPetSet.has('86') && wantPet.has('86')) {
    mult *= 1.44;
    factors.push('Ragnarok (Atk/Crit/Boss): ~1.44×');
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
