// Multi-condition 6-step loadout optimizer (Essences, Gems, Pets, Heroes, Relics, Trials Boons)

const _OPT_BUCKET_TIER_MAP = {
  t0: 'Primary', BASE: 'Primary',
  t1: 'Bonus', MODIFIER: 'Bonus',
  t2: 'Multiplier', MULTIPLIER: 'Multiplier',
  t3: 'Mastery', MASTERY: 'Mastery',
  t4: 'Apotheosis', APOTHEOSIS: 'Apotheosis',
  t5: 'Gemcraft', GEMCRAFT: 'Gemcraft',
  t6: 'Taverncraft', TAVERNCRAFT: 'Taverncraft',
  t7: 'Soulcraft', SOULCRAFT: 'Soulcraft'
};

const _OPT_RELIC_TIER_DROP_FLOOR = {
  1: 1, 2: 25, 3: 75, 4: 150, 5: 250, 6: 350, 7: 500,
  8: 700, 9: 900, 10: 1100, 11: 1300, 12: 1500, 13: 1800, 14: 2200
};

const _OPT_RELIC_CORR_BONUS = { 0: 1.0, 1: 1.5, 2: 2.0, 3: 2.5 }; // Mausoleum.gd:59-64

const _OPT_BOON_NAMES = {
  '01': 'Divine Power', '02': 'Divine Vitality', '03': 'Heavenly Precision', '04': 'Heavenly Wrath',
  '05': 'Celestial Armor', '06': 'Sacred Devotion', '07': 'Trial of Enduring Foes', '08': 'Trial of Unyielding Iron',
  '09': 'Trial of Enraging Ferocity', '10': 'Trial of Unholy Swiftness', '11': 'Divine Discovery'
};

const _OPT_BOON_STAT_EFFECTS = {
  '01': [['Divinity Attack', 10, true, true]],
  '02': [['Divinity HP', 10, true, true]],
  '03': [['Divinity Crit Rate', 2, true, true]],
  '04': [['Divinity Crit Damage', 10, true, true]],
  '05': [['Divinity Dmg Reduction', 3, true, true]],
  '06': [['Favour XP', 15, true, true]],
  '07': [['Favour XP', 3, true, true], ['Enemy HP Penalty', 10, false, true]],
  '08': [['Favour XP', 3, true, true], ['Enemy Shield Penalty', 10, false, true]],
  '09': [['Favour XP', 3, true, true], ['Enemy Attack Penalty', 5, false, true]],
  '10': [['Favour XP', 3, true, true], ['Enemy Atk Spd Penalty', 1.5, false, true]],
  '11': [['Relic Dropped Floor', 1, true, false]]
};

function _fmtStepList(arr) {
  return arr.length ? arr.join(', ') : 'None';
}

function createStatBucketTracker() {
  const extractBucketTier = tag => {
    const m = String(tag).match(/\(([^)]+)\)$/);
    return (m && _OPT_BUCKET_TIER_MAP[m[1]]) || 'Bonus';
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
    getRelicActiveStats(r, r.tier).forEach(t => countStat(t, null, 'Relics', rLabel));
  }
  const boonStatKeys = {
    '01': ['DIVINITY_ATTACK(MODIFIER)'], '02': ['DIVINITY_HP(MODIFIER)'], '03': ['DIVINITY_CRIT(MODIFIER)'],
    '04': ['DIVINITY_CRIT_DMG(MODIFIER)'], '05': ['DIVINITY_DMG_REDUCTION(MODIFIER)'],
    '06': ['FAVOUR_XP_BONUS(MODIFIER)'], '07': ['FAVOUR_XP_BONUS(MODIFIER)'], '08': ['FAVOUR_XP_BONUS(MODIFIER)'],
    '09': ['FAVOUR_XP_BONUS(MODIFIER)'], '10': ['FAVOUR_XP_BONUS(MODIFIER)'],
    '11': ['CELESTIUM_ITEM_DROPPED_FLOOR_BONUS(BASE)']
  };
  for (const [bId, info] of Object.entries(S.trials_boons?.boons || {})) {
    if ((info?.level || 0) > 0 && boonStatKeys[bId]) {
      const bName = `${T.boons?.[bId]?.name || T.boon_info?.[bId]?.name || `Boon ${bId}`} (Lv.${info.level}${info.empowered ? ' Emp' : ''})`;
      boonStatKeys[bId].forEach(t => countStat(t, null, 'Trials Boons', bName));
    }
  }
  for (const [dId, disc] of Object.entries(S.apotheosis?.disciplines || {})) {
    const tDisc = T.apotheosis?.[dId];
    for (const [sId, sk] of Object.entries(disc.skills || {})) {
      const skMeta = tDisc?.skills?.[sId];
      const stId = skMeta?.stat;
      if ((sk?.level || 0) > 0 && stId !== undefined) {
        const skName = `${tDisc?.name || `Disc ${dId}`}: ${skMeta?.name || `Skill ${sId}`} (Lv.${sk.level})`;
        const tier = skMeta?.stat_type !== undefined ? (_OPT_BUCKET_TIER_MAP['t' + skMeta.stat_type] || 'Apotheosis') : 'Apotheosis';
        countStat(T.stat_names?.[stId] || String(stId), tier, 'Apotheosis', skName);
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

  return { overallStatCounts, netStatDelta, bucketCounts, bucketDelta, statSystemSources, buildStatDeltaHtml };
}

function buildEssenceStep(conds, keyTag, tracker) {
  const top9Ess = scoreTopEssences(conds);
  const wantEss = new Set(top9Ess.map(e => e.id));
  const essColMap = Object.fromEntries((S.owned_inventory?.essences || []).map(e => [e.id, e]));
  const curEssArr = S.current_loadout.essences_empowered.map(e => e.name);
  const dropEssObjs = S.current_loadout.essences_empowered.filter(e => !wantEss.has(e.essence_id));
  const dropEss = dropEssObjs.map(e => e.name);
  const addEssObjs = top9Ess.filter(e => !currentEssSet.has(e.id));
  const addEss = addEssObjs.map(e => `${e.name}${e._unowned ? ' [UNOWNED]' : ''} (${e.stats.map(formatStat).join(', ')})`);
  const essGained = addEssObjs.flatMap(e => e.stats);
  const essLost = dropEssObjs.flatMap(e => (essColMap[e.essence_id]?.stats || []));
  const essChipHtml = (e, id, cls) => `<span class="chip ${cls}">${fmtRarityHtml(e.name, essColMap[id]?.rarity ?? e.rarity ?? 0)}</span>`;
  const addEssChipsHtml = addEssObjs.length
    ? `<div class="chip-list">${addEssObjs.map(e => `<span class="chip chip-add">${fmtRarityHtml(e.name, e.rarity ?? essColMap[e.id]?.rarity ?? 0)}${e._unowned ? ' [UNOWNED]' : ''} <span class="meta">(${e.stats.map(formatStat).join(', ')})</span></span>`).join('')}</div>`
    : '';
  return {
    step: 'Step 1', id: `ess-${keyTag}`, system: 'Empowered Essences (9)',
    current: curEssArr.join(', '), currentArr: curEssArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.essences_empowered.map(e => essChipHtml(e, e.essence_id, 'chip-muted')).join('')}</div>`,
    remove: _fmtStepList(dropEss), removeArr: dropEss,
    removeHtml: dropEssObjs.length ? `<div class="chip-list">${dropEssObjs.map(e => essChipHtml(e, e.essence_id, 'chip-drop')).join('')}</div>` : null,
    equip: _fmtStepList(addEss), equipArr: addEss,
    equipHtml: addEss.length ? addEssChipsHtml + tracker.buildStatDeltaHtml(essGained, essLost) : null,
    status: addEss.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addEss.length === 0 ? 'Already Optimal — all 9 best Essences active' : `${addEss.length} swap(s): ${summarizeTagDelta(essGained, essLost)} — Helps: multiplies separate Attack/Crit/All-Ele buckets`
  };
}

function buildGemStep(conds, keyTag, tracker) {
  const craftableUnowned = upgradeMode === 'current'
    ? []
    : (S.crafting_status?.craftable_gems || [])
        .filter(g => !g.owned && (upgradeMode === 'max_potential' || g.can_craft_now))
        .map(g => ({ ...g, _craftable: true }));
  const gemPool = [...S.owned_inventory.gems, ...craftableUnowned];
  const gemSetBonus = computeGemSetBonusMap(conds);
  const gemScored = gemPool.map(g => {
    let sc = g.stats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0) + (gemSetBonus[g.gem_id] || 0);
    if (upgradeMode === 'current' && !g._craftable && sc > 0) sc += (g.rarity || 0) * 0.25 + (g.level || 0) * 0.005;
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
      (['27', '30', '31'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg'))) ||
      (['38', '39'].includes(g.gem_id) && (conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('corruption'))) ||
      (g.gem_id === '06' && conds.has('medallion_xp')) ||
      (g.gem_id === '04' && conds.has('corruption')) ||
      (g.gem_id === '07' && conds.has('gold_loom'))
    )
  );
  const gemGained = top12Gems.filter(g => !currentGemSet.has(g.gem_id)).flatMap(g => g.stats);
  const gemLost = S.current_loadout.gems_equipped.filter(g => !wantGem.has(g.gem_id))
    .flatMap(g => (S.owned_inventory.gems.find(x => x.gem_id === g.gem_id)?.stats || []));
  const gemEquipPlain = _fmtStepList(addGem) + (optimalCraftTargets.length ? ` | Craft for Optimal: ${optimalCraftTargets.map(g => g.name).join(', ')}` : '');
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
    : '') + (addGem.length ? tracker.buildStatDeltaHtml(gemGained, gemLost) : '');

  const row = {
    step: 'Step 2', id: `gem-${keyTag}`, system: 'Active Gems (12)',
    current: curGemArr.join(', '), currentArr: curGemArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.gems_equipped.map(g => gemChipHtml(g, 'chip-muted')).join('')}</div>`,
    remove: _fmtStepList(dropGem), removeArr: dropGem,
    removeHtml: dropGemObjs.length ? `<div class="chip-list">${dropGemObjs.map(g => gemChipHtml(g, 'chip-drop')).join('')}</div>` : null,
    equip: gemEquipPlain, equipHtml: gemEquipHtml,
    status: (addGem.length === 0 && optimalCraftTargets.length === 0) ? 'OPTIMAL' : 'CHANGE',
    impact: (addGem.length === 0 && optimalCraftTargets.length === 0) ? 'Already Optimal — all 12 best Gems equipped' : (() => {
      const craftNote = optimalCraftTargets.length ? ` • Craft ${optimalCraftTargets.length} set gem(s) for BiS` : '';
      return `${addGem.length} swap(s): ${summarizeTagDelta(gemGained, gemLost)}${craftNote} — Helps: replaces Gold/Utility with Gemcraft DPS & set bonuses`;
    })()
  };
  return { row, top12Gems };
}

function buildPetStep(conds, keyTag, tracker) {
  const top14Pets = scoreTopPets(conds);
  const wantPet = new Set(top14Pets.map(p => p.id));
  const pCol = S.owned_inventory?.pets_collected || {};
  const curPetArr = S.current_loadout.pets_active.map(p => p.name);
  const dropPetObjs = S.current_loadout.pets_active.filter(p => !wantPet.has(p.id));
  const dropPet = dropPetObjs.map(p => p.name);
  const addPetObjs = top14Pets.filter(p => !currentPetSet.has(p.id));
  const addPet = addPetObjs.map(p => {
    const tag = p._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && p._info && (p._info.rarity < 5 || p._info.level < 200) ? ` [R${p._info.rarity} Lvl ${p._info.level}→Max]` : '');
    return `${p.name}${tag} (${p.tags.slice(0, 2).map(formatStat).join(', ')})`;
  });
  const petGained = addPetObjs.flatMap(p => p.tags);
  const petLost = dropPetObjs.flatMap(p => (PET_POOL.find(x => x.id === p.id)?.tags || []));
  const petChipHtml = (p, cls) => `<span class="chip ${cls}">${fmtRarityHtml(p.name, pCol[p.id]?.rarity ?? p.rarity ?? 0, true)}</span>`;
  const addPetChipsHtml = addPetObjs.length
    ? `<div class="chip-list">${addPetObjs.map(p => {
        const tag = p._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && p._info && (p._info.rarity < 5 || p._info.level < 200) ? ` [R${p._info.rarity} Lvl ${p._info.level}→Max]` : '');
        return `<span class="chip chip-add">${fmtRarityHtml(p.name, p._info?.rarity ?? 0, true)}${tag} <span class="meta">(${p.tags.slice(0, 2).map(formatStat).join(', ')})</span></span>`;
      }).join('')}</div>`
    : '';
  const row = {
    step: 'Step 3', id: `pet-${keyTag}`, system: 'Active Pets (14)',
    current: curPetArr.join(', '), currentArr: curPetArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.pets_active.map(p => petChipHtml(p, 'chip-muted')).join('')}</div>`,
    remove: _fmtStepList(dropPet), removeArr: dropPet,
    removeHtml: dropPetObjs.length ? `<div class="chip-list">${dropPetObjs.map(p => petChipHtml(p, 'chip-drop')).join('')}</div>` : null,
    equip: _fmtStepList(addPet), equipArr: addPet,
    equipHtml: addPet.length ? addPetChipsHtml + tracker.buildStatDeltaHtml(petGained, petLost) : null,
    status: addPet.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addPet.length === 0 ? 'Already Optimal — all 14 best Pets active' : `${addPet.length} swap(s): ${summarizeTagDelta(petGained, petLost)} — Helps: boosts multi-crits & All-Element damage vs utility pets`
  };
  return { row, top14Pets };
}

function buildHeroStep(conds, keyTag, tracker) {
  const hCol = S.owned_inventory?.heroes_collected;
  const heroOnForTie = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg');
  const heroScored = HERO_POOL
    .filter(h => !hCol || upgradeMode === 'max_potential' || Boolean(hCol[h.id]))
    .map(h => {
      const info = hCol?.[h.id];
      const unowned = Boolean(hCol && !info);
      let sc = h.tags.reduce((sum, t) => sum + scoreStatTag(t, conds), 0) + (heroOnForTie && ['03', '04', '14', '11', '06'].includes(h.id) ? 3 : 0);
      if (upgradeMode === 'current' && info && sc > 0) sc += (info.rarity || 0) * 0.25;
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
  const heroLost = dropHeroObjs.flatMap(h => (HERO_POOL.find(x => x.id === h.id)?.tags || []));
  const heroChipHtml = (h, cls) => `<span class="chip ${cls}">${fmtRarityHtml(h.name, hCol?.[h.id]?.rarity ?? h.rarity ?? 0)}</span>`;
  const addHeroChipsHtml = addHeroObjs.length
    ? `<div class="chip-list">${addHeroObjs.map(h => {
        const maxR = h.maxRarity ?? 4;
        const tag = h._unowned ? ' [UNOWNED]' : (upgradeMode !== 'current' && h._info && h._info.rarity < maxR ? ` [R${h._info.rarity}→R${maxR}]` : '');
        return `<span class="chip chip-add">${fmtRarityHtml(h.name, h._info?.rarity ?? 0)}${tag} <span class="meta">(${h.tags.map(formatStat).join(', ')})</span></span>`;
      }).join('')}</div>`
    : '';
  const row = {
    step: 'Step 4', id: `hero-${keyTag}`, system: 'Active Heroes (8)',
    current: curHeroArr.join(', '), currentArr: curHeroArr,
    currentHtml: `<div class="chip-list">${S.current_loadout.heroes_active.map(h => heroChipHtml(h, 'chip-muted')).join('')}</div>`,
    remove: _fmtStepList(dropHero), removeArr: dropHero,
    removeHtml: dropHeroObjs.length ? `<div class="chip-list">${dropHeroObjs.map(h => heroChipHtml(h, 'chip-drop')).join('')}</div>` : null,
    equip: _fmtStepList(addHero), equipArr: addHero,
    equipHtml: addHero.length ? addHeroChipsHtml + tracker.buildStatDeltaHtml(heroGained, heroLost) : null,
    status: addHero.length === 0 ? 'OPTIMAL' : 'CHANGE',
    impact: addHero.length === 0 ? 'Already Optimal — all 8 best Heroes active' : `${addHero.length} swap(s): ${summarizeTagDelta(heroGained, heroLost)} — Helps: swaps XP/Loom heroes for Attack Speed & raw Attack`
  };
  return { row, top8Heroes };
}

function buildRelicStep(conds, keyTag, tracker) {
  const getTierFromFloor = fl => {
    let t = 1;
    for (let i = 1; i <= 14; i++) if (fl >= _OPT_RELIC_TIER_DROP_FLOOR[i]) t = i;
    return t;
  };
  const hiCleared = S.progression?.celestium_tower?.highest_cleared_floor || 0;
  const hiTier = getTierFromFloor(hiCleared);
  const possibleTier = Math.min(14, hiTier + 1); // Mausoleum.gd:687
  const possibleFloor = hiTier >= 14 ? 2400 : (_OPT_RELIC_TIER_DROP_FLOOR[hiTier + 1] || 2400); // Mausoleum.gd:720,810-812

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
    ? Object.keys(T.relic_pools || {}).filter(rid => !ownedRelicIds.has(rid) && rid !== '22').map(rid => { // Relic 22 min_floor=2500 is unreachable in F2,400 cap (relics_data.gd:463)
        const pool = T.relic_pools[rid];
        const bestAf = bestInPool(pool?.affixes, T.relic_affixes, 14);
        const bestSf = bestInPool(pool?.suffixes, T.relic_suffixes, 14);
        return {
          instance_id: `unowned_${rid}`, relic_id: rid, rarity: 6, tier: 14, floor: 2400,
          affix: bestAf?.raw || 'NONE', suffix: bestSf?.raw || 'NONE',
          base_stats: UNOWNED_RELIC_BASE[rid] || [], affix_stats: bestAf?.stats || [], suffix_stats: bestSf?.stats || [],
          corruption: 3, _unowned: true, _unobtainable: rid === '22'
        };
      })
    : [];

  const relicScored = [...S.owned_inventory.relics, ...extraRelics].map(r => {
    const pool = T.relic_pools?.[r.relic_id];
    const corrMult = _OPT_RELIC_CORR_BONUS[r.corruption ?? 0] || 1.0;
    let sc;
    if (upgradeMode !== 'current' && pool) {
      const projT = upgradeMode === 'max_potential' ? 14 : Math.max(r.tier || 0, possibleTier);
      const projF = upgradeMode === 'max_potential' ? 2400 : Math.max(r.floor || 0, possibleFloor);
      const bestAf = bestInPool(pool.affixes, T.relic_affixes, projT);
      const bestSf = bestInPool(pool.suffixes, T.relic_suffixes, projT);
      const activeBase = getRelicBaseStatsForTier(r.relic_id, r.base_stats, projT);
      const maxStats = [...activeBase, ...(bestAf?.stats || r.affix_stats), ...(bestSf?.stats || r.suffix_stats)];
      const projR = upgradeMode === 'max_potential' ? 6 : (r.rarity || 0);
      sc = maxStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0) * (1 + (corrMult - 1) * 0.35);
      sc += projR * 6 + projT * 2 + projF * 0.003;
    } else {
      const allStats = getRelicActiveStats(r, r.tier);
      sc = allStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0) * (1 + (corrMult - 1) * 0.35);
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
    const statusTag = r._unobtainable ? 'UNOBTAINABLE • F2500' : 'UNOWNED';
    return `${RELIC_NAMES[r.relic_id] || 'Relic ' + r.relic_id} [${statusTag} • T14/F2400 • Affix: ${afName}, Suffix: ${sfName}]`;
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
  const rollByRelicId = new Map();
  const rollGained = [], rollLost = [];
  let totalRollFrags = 0;
  for (const r of top12Relics) {
    const pool = T.relic_pools?.[r.relic_id];
    if (!pool) continue;
    const baseName = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
    const effTier = upgradeMode === 'max_potential' ? 14 : (upgradeMode === 'reachable' ? Math.max(r.tier || 0, possibleTier) : r.tier);
    const curAfStats = (r.tier || 1) >= 5 ? (r.affix_stats || []) : (r.affix_stats || []).slice(0, 1);
    const curSfStats = (r.tier || 1) >= 5 ? (r.suffix_stats || []) : (r.suffix_stats || []).slice(0, 1);
    const curAfSc = curAfStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const curSfSc = curSfStats.reduce((sum, st) => sum + scoreStatTag(st, conds), 0);
    const bestAf = bestInPool(pool.affixes, T.relic_affixes, effTier);
    const bestSf = bestInPool(pool.suffixes, T.relic_suffixes, effTier);
    const changes = [], changesHtml = [];
    const stepItems = [];
    let rollFragCost = 0;
    const corrMultRoll = _OPT_RELIC_CORR_BONUS[r.corruption ?? 0] || 1.0;
    const corrScale = 1 + (corrMultRoll - 1) * 0.35;
    if (bestAf && bestAf.sc > curAfSc && bestAf.raw !== r.affix) {
      const curAf = r.affix === 'NONE' ? 'None' : r.affix[0] + r.affix.slice(1).toLowerCase();
      changes.push(`Affix: ${curAf} → ${bestAf.name} (20k)`);
      changesHtml.push(`Affix: <span style="color:#d4943c;">${curAf}</span> → <span style="color:#d4943c;">${bestAf.name}</span> (20k)`);
      stepItems.push({
        plain: `Affix: ${curAf} → ${bestAf.name} (20,000 frags)`,
        html: `Affix: <span style="color:#d4943c;">${escapeHtml(curAf)}</span> → <span style="color:#d4943c;">${escapeHtml(bestAf.name)}</span> (20,000 frags)`,
        roi: ((bestAf.sc - curAfSc) * corrScale) / 20
      });
      rollFragCost += 20000;
      totalRollFrags += 20000;
      rollGained.push(...bestAf.stats);
      rollLost.push(...(r.affix_stats || []));
    }
    if (bestSf && bestSf.sc > curSfSc && bestSf.raw !== r.suffix) {
      const curSf = r.suffix === 'NONE' ? 'None' : r.suffix[0] + r.suffix.slice(1).toLowerCase();
      changes.push(`Suffix: ${curSf} → ${bestSf.name} (25k)`);
      changesHtml.push(`Suffix: <span style="color:#8a7fc8;">${curSf}</span> → <span style="color:#8a7fc8;">${bestSf.name}</span> (25k)`);
      stepItems.push({
        plain: `Suffix: ${curSf} → ${bestSf.name} (25,000 frags)`,
        html: `Suffix: <span style="color:#8a7fc8;">${escapeHtml(curSf)}</span> → <span style="color:#8a7fc8;">${escapeHtml(bestSf.name)}</span> (25,000 frags)`,
        roi: ((bestSf.sc - curSfSc) * corrScale) / 25
      });
      rollFragCost += 25000;
      totalRollFrags += 25000;
      rollGained.push(...bestSf.stats);
      rollLost.push(...(r.suffix_stats || []));
    }
    if (changes.length) {
      perRelicRolls.push(`${baseName} (T${r.tier}): ${changes.join(', ')}`);
      perRelicRollsHtml.push(`${fmtRarityHtml(baseName, r.rarity ?? 0)} <span class="meta">(T${r.tier})</span>: ${changesHtml.join(', ')}`);
      rollByRelicId.set(r.instance_id, { stepItems, fragCost: rollFragCost });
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
    .filter(r => !r._unowned && (r.rarity < 6 || r.tier < 14 || r.floor < 2400 || rollByRelicId.has(r.instance_id)))
    .map(r => {
      const fragSteps = [];
      const passiveSteps = [];
      const lockedSteps = [];
      let fragCost = 0;
      const baseSc = Math.max(1, r.sc || 1);

      if (r.tier < targetTierCap) {
        const tc = tierCostRange(r.tier, targetTierCap);
        fragCost += tc;
        const tierGain = baseSc * 0.12 * (targetTierCap - r.tier);
        fragSteps.push({
          plain: `Tier T${r.tier}→T${targetTierCap} (${tc.toLocaleString()} frags)`,
          html: escapeHtml(`Tier T${r.tier}→T${targetTierCap} (${tc.toLocaleString()} frags)`),
          roi: tierGain / Math.max(1, tc / 1000)
        });
      }
      if (r.floor < targetFloorCap) {
        const fc = floorCostRange(r.floor, targetFloorCap);
        fragCost += fc;
        const curFMult = 1 + ((r.floor || 1) / 100) * 0.08;
        const tgtFMult = 1 + (targetFloorCap / 100) * 0.08;
        const floorGain = baseSc * ((tgtFMult / curFMult) - 1);
        fragSteps.push({
          plain: `Floor ${r.floor}→${targetFloorCap} (${fc.toLocaleString()} frags)`,
          html: escapeHtml(`Floor ${r.floor}→${targetFloorCap} (${fc.toLocaleString()} frags)`),
          roi: floorGain / Math.max(1, fc / 1000)
        });
      }
      const rollInfo = rollByRelicId.get(r.instance_id);
      if (rollInfo) {
        fragSteps.push(...rollInfo.stepItems);
        fragCost += rollInfo.fragCost;
      }

      fragSteps.sort((a, b) => b.roi - a.roi);

      if (r.rarity < 6) {
        const p = `Rarity R${r.rarity}→R6 (Kills)`;
        passiveSteps.push({ plain: p, html: escapeHtml(p) });
      }
      const nextLockedTier = Math.max(r.tier, targetTierCap);
      if (nextLockedTier < 14) {
        const p = `Tier T${nextLockedTier}/T14 [LOCKED: Clear F${_OPT_RELIC_TIER_DROP_FLOOR[nextLockedTier] || 2200}]`;
        lockedSteps.push({ plain: p, html: escapeHtml(p) });
      }
      const nextLockedFloor = Math.max(r.floor, targetFloorCap);
      if (nextLockedFloor < 2400) {
        const p = `Floor ${nextLockedFloor}/2400 [LOCKED: Clear F${possibleFloor}]`;
        lockedSteps.push({ plain: p, html: escapeHtml(p) });
      }

      const ordered = [...fragSteps, ...passiveSteps, ...lockedSteps];
      const needs = ordered.map(s => s.plain);
      const needsHtml = ordered.map(s => s.html);
      if (fragCost > 0) needs.push(`Total: ${fragCost.toLocaleString()} frags`);
      const bestStepRoi = fragSteps.length ? fragSteps[0].roi : 0;
      const roiScore = bestStepRoi * 100 + baseSc * 0.01;
      return { r, needs, needsHtml, fragCost, roiScore };
    })
    .sort((a, b) => b.roiScore - a.roiScore);
  const upgradePriorityStrings = upgradePriorities.map((x, idx) => `#${idx + 1} ${fmtRelic(x.r)} [${x.needs.join(', ')}]`);

  const relicOptimal = addRelic.length === 0 && perRelicRolls.length === 0;
  const relicEquipPlain = relicOptimal
    ? 'None'
    : `${_fmtStepList(addRelic)} || BiS Affixes: ${bisAffixStr} || BiS Suffixes: ${bisSuffixStr}` +
      (perRelicRolls.length ? ` || Roll on Current/Top12: ${perRelicRolls.join(' | ')}` : '');
  const relicGained = top12Relics.filter(r => !currentRelicSet.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const relicLost = S.current_loadout.relics_equipped.filter(r => !wantRelic.has(r.instance_id)).flatMap(r => [...r.base_stats, ...r.affix_stats, ...r.suffix_stats]);
  const relicSwapDeltaHtml = addRelic.length
    ? tracker.buildStatDeltaHtml(relicGained, relicLost, perRelicRollsHtml.length ? 'Step 1: Relic Swap Delta (Before Rolls)' : 'Stat Changes (% to Overall)')
    : '';
  const postSwapRollDeltaHtml = perRelicRollsHtml.length
    ? (addRelic.length
        ? tracker.buildStatDeltaHtml([...relicGained, ...rollGained], [...relicLost, ...rollLost], 'Step 2: Net After Swap + Rolls (vs Current)', { ...tracker.overallStatCounts })
        : tracker.buildStatDeltaHtml(rollGained, rollLost, 'Stat Changes After Affix/Suffix Rolls (vs Current)', { ...tracker.overallStatCounts }))
    : '';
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
        ${perRelicRollsHtml.length ? `<div class="sub-section"><div class="sub-header"><span class="badge equip">Proposed Relic Rolls (${totalRollFrags.toLocaleString()} frags • Owned: ${ownedFrags.toLocaleString()})</span></div><div class="chip-list">${perRelicRollsHtml.map(x => `<span class="chip chip-add">${x}</span>`).join('')}</div>${postSwapRollDeltaHtml}</div>` : ''}
      </div>`;

  const row = {
    step: 'Step 5', id: `relic-${keyTag}`, system: 'Mausoleum Relics (12)',
    current: `${S.current_loadout.relics_equipped.length} equipped`,
    currentArr: S.current_loadout.relics_equipped.map(fmtRelic),
    currentHtml: `<div class="chip-list">${S.current_loadout.relics_equipped.map(r => `<span class="chip chip-muted">${fmtRelicHtml(r)}</span>`).join('')}</div>`,
    remove: _fmtStepList(dropRelic), removeArr: dropRelic,
    removeHtml: dropRelicObjs.length ? `<div class="chip-list">${dropRelicObjs.map(r => `<span class="chip chip-drop">${fmtRelicHtml(r)}</span>`).join('')}</div>` : null,
    equip: relicEquipPlain, equipArr: relicOptimal ? ['None'] : addRelic, equipHtml: relicEquipHtml,
    status: relicOptimal ? 'OPTIMAL' : 'CHANGE',
    impact: relicOptimal ? 'Already Optimal — best 12 Relics & legal Affixes/Suffixes' : `${addRelic.length} relic swap(s) • ${perRelicRolls.length} relic(s) have better legal Affix/Suffix rolls — Helps: adds Soulcraft Attack/Crit/Boss stats`
  };
  return { row, upgradePriorities, upgradePriorityStrings, perRelicRolls, perRelicRollsHtml, totalRollFrags, ownedFrags, possibleTier, possibleFloor, hiCleared };
}

const _OPT_BOON_EFFECTS = {
  '01': { desc: '+10% Divinity Attack / lvl (max 20)', per: 10, unit: '% Div Attack' },
  '02': { desc: '+10% Divinity HP / lvl (max 20)', per: 10, unit: '% Div HP' },
  '03': { desc: '+2% Divinity Crit Rate / lvl (max 15)', per: 2, unit: '% Div Crit Rate' },
  '04': { desc: '+10% Divinity Crit Damage / lvl (max 20)', per: 10, unit: '% Div Crit Dmg' },
  '05': { desc: '+3% Divinity Dmg Reduction / lvl (max 15; >60% overcaps to HP Mult)', per: 3, unit: '% Div DR' },
  '06': { desc: '+15% Favour XP / lvl (max 15)', per: 15, unit: '% Favour XP' },
  '07': { desc: '+3% Favour XP / lvl • Curse: +10% Enemy HP / lvl (max 15)', per: 3, unit: '% Favour XP', cursePer: 10, curseUnit: '% Enemy HP' },
  '08': { desc: '+3% Favour XP / lvl • Curse: +10% Enemy Shield / lvl (max 15)', per: 3, unit: '% Favour XP', cursePer: 10, curseUnit: '% Enemy Shield' },
  '09': { desc: '+3% Favour XP / lvl • Curse: +5% Enemy Attack / lvl (max 15)', per: 3, unit: '% Favour XP', cursePer: 5, curseUnit: '% Enemy Atk' },
  '10': { desc: '+3% Favour XP / lvl • Curse: +1.5% Enemy Atk Spd / lvl (max 15)', per: 3, unit: '% Favour XP', cursePer: 1.5, curseUnit: '% Enemy Atk Spd' },
  '11': { desc: '+1 Relic Dropped Floor / lvl (max 15; >=1 wipes lower curses under Live Bug)', per: 1, unit: ' Relic Dropped Floor' }
};

function buildBoonStep(conds, keyTag) {
  const tb = S.trials_boons || {};
  const totalPts = tb.total || 0;
  const spentPts = tb.spent || 0;
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const empMult = getEmpoweredBoonStrength().total;
  const empSlotEntries = Object.entries(tb.empowered_slots || {}).sort((a, b) => a[0].localeCompare(b[0]));
  const unlockedEmpSlots = empSlotEntries.filter(([, v]) => v && v.unlocked);
  const unlockedEmpCount = unlockedEmpSlots.length;
  const curEmpRawSet = new Set(tb.empowered || []);

  const boonTip = (id, lvl, isEmp) => {
    const meta = _OPT_BOON_EFFECTS[id];
    if (!meta) return _OPT_BOON_NAMES[id] || id;
    const mult = isEmp ? empMult : 1;
    const totalVal = Math.round(lvl * meta.per * mult * 10) / 10;
    const curseStr = meta.cursePer ? ` | Curse: +${Math.round(lvl * meta.cursePer * mult * 10) / 10}${meta.curseUnit}` : '';
    const empStr = isEmp ? ` (${empMult.toFixed(1)}× Empowered)` : '';
    return lvl > 0
      ? `Lv.${lvl}${empStr}: +${totalVal}${meta.unit}${curseStr} — ${meta.desc}`
      : meta.desc;
  };

  const curBoonsArr = Object.entries(_OPT_BOON_NAMES)
    .filter(([id]) => bLvl(id) > 0)
    .map(([id, name]) => `${name}: ${bLvl(id)}`);
  unlockedEmpSlots.forEach(([slotId, info]) => {
    curBoonsArr.push(`Emp Slot ${slotId}: ${_OPT_BOON_NAMES[info.boon] || info.boon || 'Empty'}`);
  });
  const curBoonsChips = [
    ...Object.entries(_OPT_BOON_NAMES)
      .filter(([id]) => bLvl(id) > 0)
      .map(([id, name]) => `<span class="chip chip-muted" title="${escapeHtml(boonTip(id, bLvl(id), curEmpRawSet.has(id)))}">${escapeHtml(`${name}: ${bLvl(id)}`)}</span>`),
    ...unlockedEmpSlots.map(([slotId, info]) => {
      const bId = info.boon;
      const tip = bId ? boonTip(bId, bLvl(bId), true) : 'Empty Empowered Boon slot';
      return `<span class="chip chip-muted" title="${escapeHtml(tip)}">${escapeHtml(`Emp Slot ${slotId}: ${_OPT_BOON_NAMES[bId] || bId || 'Empty'}`)}</span>`;
    })
  ];
  const curBoonsHtml = curBoonsChips.length ? `<div class="chip-list">${curBoonsChips.join('')}</div>` : '<span class="meta">None</span>';

  let { tgtMap, empPriority, boonImpact } = getTargetBoonsConfig(conds, buildStance, totalPts || 90, liveCurseBugMode);
  const boonRemoveArr = [];
  let boonBisArr = [];
  let boonEquipHtml = null;
  let boonStatus = 'OPTIMAL';

  if (tgtMap) {
    let needsRespec = false;
    for (const [id, name] of Object.entries(_OPT_BOON_NAMES)) {
      const cur = bLvl(id);
      const tgt = tgtMap[id] || 0;
      if (cur > tgt) {
        needsRespec = true;
        boonRemoveArr.push(`${name} (${cur} → ${tgt})`);
      }
    }
    const bisBoonsList = Object.entries(tgtMap).map(([id, tgt]) => `${_OPT_BOON_NAMES[id]} (${tgt})${bLvl(id) === tgt ? ' ✓' : ''}`);
    const curEmpSet = new Set(unlockedEmpSlots.map(([, info]) => info.boon).filter(Boolean));
    const targetEmp = empPriority.filter(id => (tgtMap[id] || 0) > 0).slice(0, unlockedEmpCount);
    for (const id of curEmpSet) {
      if (!targetEmp.includes(id)) boonRemoveArr.push(`Un-empower: ${_OPT_BOON_NAMES[id] || id}`);
    }
    const bisEmpList = targetEmp.map(id => `${_OPT_BOON_NAMES[id]}${curEmpSet.has(id) ? ' ✓' : ''}`);
    const empMult = getEmpoweredBoonStrength().total;
    const curEmpRaw = new Set(tb.empowered || []);

    const allBoonsMatch = Object.entries(tgtMap).every(([id, tgt]) => bLvl(id) === tgt);
    const allEmpMatch = targetEmp.every(id => curEmpSet.has(id));
    boonStatus = (!needsRespec && allBoonsMatch && allEmpMatch) ? 'OPTIMAL' : 'CHANGE';
    if (boonStatus === 'OPTIMAL') {
      boonImpact = 'Already Optimal — all Boons & Empowered slots match target';
    } else {
      const effCur = id => bLvl(id) * (curEmpRaw.has(id) ? empMult : 1);
      const effTgt = id => (tgtMap[id] || 0) * (targetEmp.includes(id) ? empMult : 1);
      const dParts = [];
      const dAtk = Math.round((effTgt('01') - effCur('01')) * 10);
      const dHp = Math.round((effTgt('02') - effCur('02')) * 10);
      const dCritDmg = Math.round((effTgt('04') - effCur('04')) * 10);
      const dCrit = Math.round((effTgt('03') - effCur('03')) * 2);
      const dDr = Math.round((effTgt('05') - effCur('05')) * 3);
      const dFav = Math.round((effTgt('06') - effCur('06')) * 15 + ((effTgt('07') + effTgt('08') + effTgt('09') + effTgt('10')) - (effCur('07') + effCur('08') + effCur('09') + effCur('10'))) * 3);
      const curHpCurseWiped = liveCurseBugMode && ['08', '09', '10', '11'].some(id => bLvl(id) > 0);
      const tgtHpCurseWiped = liveCurseBugMode && ['08', '09', '10', '11'].some(id => (tgtMap[id] || 0) > 0);
      const dHpCurse = Math.round(((tgtHpCurseWiped ? 0 : effTgt('07')) - (curHpCurseWiped ? 0 : effCur('07'))) * 10);
      const dDisc = Math.round(effTgt('11') - effCur('11'));
      if (dAtk !== 0) dParts.push(`Divinity Atk ${dAtk > 0 ? '+' : ''}${dAtk}%`);
      if (dHp !== 0) dParts.push(`Divinity HP ${dHp > 0 ? '+' : ''}${dHp}%`);
      if (dCritDmg !== 0) dParts.push(`Divinity Crit Dmg ${dCritDmg > 0 ? '+' : ''}${dCritDmg}%`);
      if (dCrit !== 0) dParts.push(`Divinity Crit ${dCrit > 0 ? '+' : ''}${dCrit}%`);
      if (dDr !== 0) dParts.push(`Divinity DR ${dDr > 0 ? '+' : ''}${dDr}%`);
      if (dFav !== 0) dParts.push(`Favour XP ${dFav > 0 ? '+' : ''}${dFav}%`);
      if (dDisc !== 0) dParts.push(`Relic Floor ${dDisc > 0 ? '+' : ''}${dDisc}`);
      if (dHpCurse !== 0) dParts.push(`Enemy HP ${dHpCurse > 0 ? '+' : ''}${dHpCurse}%`);
      if (!allEmpMatch) dParts.push(`Empowered slots updated (${empMult.toFixed(1)}×)`);
      boonImpact = dParts.join(' • ') || 'Reallocate Boon points';
    }

    const isCurseWiped = (id, getLvl) => {
      if (!liveCurseBugMode) return false;
      const idx = ['07', '08', '09', '10'].indexOf(id);
      if (idx < 0) return false;
      return ['08', '09', '10', '11'].slice(idx).some(hi => getLvl(hi) > 0);
    };
    const curBoonTotals = {}, tgtBoonTotals = {}, isGoodStat = {}, isPctStat = {};
    for (const [id, effs] of Object.entries(_OPT_BOON_STAT_EFFECTS)) {
      const c = bLvl(id) * (curEmpRaw.has(id) ? empMult : 1);
      const t = (tgtMap[id] || 0) * (targetEmp.includes(id) ? empMult : 1);
      const cCurse = isCurseWiped(id, bLvl) ? 0 : c;
      const tCurse = isCurseWiped(id, k => tgtMap[k] || 0) ? 0 : t;
      for (const [st, perLvl, goodPos, isPct] of effs) {
        curBoonTotals[st] = (curBoonTotals[st] || 0) + (goodPos ? c : cCurse) * perLvl;
        tgtBoonTotals[st] = (tgtBoonTotals[st] || 0) + (goodPos ? t : tCurse) * perLvl;
        isGoodStat[st] = goodPos;
        isPctStat[st] = isPct;
      }
    }
    const celBase = computeLiveCelestiumBaseline();
    const nonBoonModMap = {
      'Divinity Attack': celBase.divAtkMod, 'Divinity HP': celBase.divHpMod,
      'Divinity Crit Rate': 0, 'Divinity Crit Damage': 0, 'Divinity Dmg Reduction': 0,
      'Favour XP': celBase.favourMod,
      'Enemy HP Penalty': 0, 'Enemy Shield Penalty': 0, 'Enemy Attack Penalty': 0, 'Enemy Atk Spd Penalty': 0
    };
    const boonDeltaChips = Object.keys(curBoonTotals).map(st => {
      const cur = Math.round(curBoonTotals[st] * 10) / 10;
      const next = Math.round(tgtBoonTotals[st] * 10) / 10;
      const net = Math.round((next - cur) * 10) / 10;
      if (net === 0) return '';
      const unit = isPctStat[st] ? '%' : '';
      let pctStr;
      if (!isPctStat[st]) {
        pctStr = cur === 0 ? 'NEW' : `${net > 0 ? '+' : ''}${((net / cur) * 100).toFixed(0)}%`;
      } else if (st === 'Divinity Dmg Reduction' && celBase.divDrBase > 60) {
        const curHpMult = 1 + Math.max(0, celBase.divDrBase * (1 + cur / 100) - 60) * 0.01;
        const nextHpMult = 1 + Math.max(0, celBase.divDrBase * (1 + next / 100) - 60) * 0.01;
        pctStr = `${(nextHpMult / curHpMult).toFixed(2)}× HP Mult via DR overcap`;
      } else {
        const curTotal = 100 + (nonBoonModMap[st] || 0) + cur;
        const overallPct = (net / curTotal) * 100;
        pctStr = `${overallPct > 0 ? '+' : ''}${overallPct.toFixed(1)}% overall`;
      }
      const isCurseStat = !isGoodStat[st];
      const useBugChip = liveCurseBugMode && isCurseStat;
      const cls = useBugChip ? 'chip-bug' : ((isGoodStat[st] ? net > 0 : net < 0) ? 'chip-add' : 'chip-drop');
      const star = useBugChip ? '*' : '';
      const tip = useBugChip ? ' title="Affected by Live v0.9.8950 Curse Bug (Celestium.gd:112): lower curses wiped by higher leveled boon"' : '';
      return `<span class="chip ${cls}"${tip}>${star}${st}: ${net > 0 ? '+' : ''}${net}${unit} (${cur}${unit}→${next}${unit}, ${pctStr})</span>`;
    }).filter(Boolean).join('');
    const curWipedNames = liveCurseBugMode
      ? ['07', '08', '09', '10'].filter(id => bLvl(id) > 0 && isCurseWiped(id, bLvl)).map(id => _OPT_BOON_NAMES[id])
      : [];
    const tgtWipedNames = liveCurseBugMode
      ? ['07', '08', '09', '10'].filter(id => (tgtMap[id] || 0) > 0 && isCurseWiped(id, k => tgtMap[k] || 0)).map(id => _OPT_BOON_NAMES[id])
      : [];
    const bugExplainHtml = liveCurseBugMode
      ? `<div class="meta" style="margin-top:6px;color:#fbbf24;">* <strong>Live Curse Bug ON</strong> (Celestium.gd:112): Only the highest leveled boon (07–11) keeps its enemy curse.${curWipedNames.length ? ` Current wiped (0%): ${curWipedNames.join(', ')}.` : ''}${tgtWipedNames.length ? ` Target wiped (0%): ${tgtWipedNames.join(', ')}.` : ''}${(tgtMap['11'] || 0) >= 1 ? ' Boon 11 ≥ 1 wipes all curses.' : ''}</div>`
      : '';
    const boonDeltaHtml = boonDeltaChips
      ? `<div class="sub-section"><div class="sub-header"><span class="badge bucket">Boon Stat Changes (Overall Impact)</span></div><div class="chip-list">${boonDeltaChips}</div>${bugExplainHtml}</div>`
      : '';

    const bisBoonsHtml = `<div class="chip-list">${Object.entries(tgtMap).map(([id, tgt]) => {
      const txt = `${_OPT_BOON_NAMES[id]} (${tgt})${bLvl(id) === tgt ? ' ✓' : ''}`;
      const effTip = boonTip(id, tgt, targetEmp.includes(id));
      const isBugAffected = liveCurseBugMode && (
        (id === '11' && tgt >= 1) ||
        (['07', '08', '09', '10'].includes(id) && tgt > 0 && isCurseWiped(id, k => tgtMap[k] || 0))
      );
      if (isBugAffected) {
        const bugTip = id === '11'
          ? 'Live Curse Bug: Divine Discovery ≥ 1 wipes all enemy curses (07–10)'
          : 'Live Curse Bug: Enemy curse wiped by a higher-numbered leveled boon';
        return `<span class="chip chip-bug" title="${escapeHtml(`${bugTip} | ${effTip}`)}">* ${escapeHtml(txt)}</span>`;
      }
      return `<span class="chip chip-add" title="${escapeHtml(effTip)}">${escapeHtml(txt)}</span>`;
    }).join('')}</div>`;
    const bisEmpHtml = targetEmp.length
      ? `<div class="chip-list">${targetEmp.map(id => {
          const txt = `${_OPT_BOON_NAMES[id]}${curEmpSet.has(id) ? ' ✓' : ''}`;
          return `<span class="chip chip-add" title="${escapeHtml(boonTip(id, tgtMap[id] || 0, true))}">${escapeHtml(txt)}</span>`;
        }).join('')}</div>`
      : '<span class="meta">None</span>';
    const bugBannerHtml = liveCurseBugMode
      ? `<div style="margin-bottom:8px;display:flex;align-items:center;flex-wrap:wrap;gap:6px;"><span class="badge bug">* LIVE v0.9.8950 CURSE BUG ON</span><span class="meta" style="color:#fde68a;">* = affected by curse-clear bug</span></div>`
      : '';

    boonBisArr = boonStatus === 'OPTIMAL' ? ['None'] : [...bisBoonsList, ...bisEmpList.map(x => `Empower: ${x}`)];
    boonEquipHtml = boonStatus === 'OPTIMAL'
      ? (liveCurseBugMode ? `${bugBannerHtml}<div class="meta" style="color:#34d399;">All Boons &amp; Empowered slots match target.</div>${bugExplainHtml}` : null)
      : bugBannerHtml +
        (needsRespec ? `<div style="margin-bottom:8px;"><span class="badge drop">RESPEC NEEDED</span></div>` : '') +
        `<div class="sub-section"><div class="sub-header"><span class="badge equip">BiS Boons (${totalPts} pts)</span></div>${bisBoonsHtml}</div>` +
        `<div class="sub-section"><div class="sub-header"><span class="badge bucket">BiS Empowered (${unlockedEmpCount})</span></div>${bisEmpHtml}</div>` +
        boonDeltaHtml;
  }

  return {
    step: 'Step 6', id: `boon-${keyTag}`,
    system: `Trials Boons (${spentPts}/${totalPts} pts • ${unlockedEmpCount} Emp)`,
    current: curBoonsArr.join(', '), currentArr: curBoonsArr, currentHtml: curBoonsHtml,
    remove: _fmtStepList(boonRemoveArr), removeArr: boonRemoveArr,
    equip: tgtMap ? _fmtStepList(boonBisArr) : 'N/A (no Celestium condition checked)',
    equipArr: tgtMap ? boonBisArr : ['N/A (no Celestium condition checked)'],
    equipHtml: boonEquipHtml,
    status: boonStatus,
    impact: boonImpact
  };
}

function computeMultiConditionRows(conds) {
  if (conds.size === 0) conds = new Set(['hero_dps']);
  const keyTag = [...conds].sort().join('+') + ':' + buildStance + (upgradeMode !== 'current' ? ':' + upgradeMode : '') + (liveCurseBugMode ? ':cursebug' : '');
  const tracker = createStatBucketTracker();

  const essRow = buildEssenceStep(conds, keyTag, tracker);
  const { row: gemRow, top12Gems } = buildGemStep(conds, keyTag, tracker);
  const { row: petRow, top14Pets } = buildPetStep(conds, keyTag, tracker);
  const { row: heroRow, top8Heroes } = buildHeroStep(conds, keyTag, tracker);
  const relicRes = buildRelicStep(conds, keyTag, tracker);
  const boonRow = buildBoonStep(conds, keyTag);

  const rows = [essRow, gemRow, petRow, heroRow, relicRes.row, boonRow];
  rows.statSummary = {
    overallStatCounts: tracker.overallStatCounts,
    netStatDelta: tracker.netStatDelta,
    bucketCounts: tracker.bucketCounts,
    bucketDelta: tracker.bucketDelta,
    statSystemSources: tracker.statSystemSources
  };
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
  rows.upgradeSummary = {
    upgradePriorities: relicRes.upgradePriorities,
    upgradePriorityStrings: relicRes.upgradePriorityStrings,
    perRelicRolls: relicRes.perRelicRolls,
    perRelicRollsHtml: relicRes.perRelicRollsHtml,
    totalRollFrags: relicRes.totalRollFrags,
    ownedFrags: relicRes.ownedFrags,
    possibleTier: relicRes.possibleTier,
    possibleFloor: relicRes.possibleFloor,
    hiCleared: relicRes.hiCleared,
    petUpgrades, heroUpgrades, gemUpgrades
  };
  return rows;
}
