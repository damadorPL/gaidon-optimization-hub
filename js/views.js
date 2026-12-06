function initHeader() {
  const p = S.progression;
  const ct = p.celestium_tower || {};
  const DIV_RANK_MAX_LVL = { 0: 100, 1: 200, 2: 300, 3: 400, 4: 500, 5: 600, 6: 800, 7: 1000, 8: 1200 };
  const divMaxLvl = DIV_RANK_MAX_LVL[p.divinity_01?.rank ?? 0] || 600;
  const favStr = ct.favour_level !== undefined ? ` • Favour ${ct.favour_level}/40` : '';
  const floorStr = ct.current_floor ? ` • Trial Floor ${ct.current_floor.toLocaleString()}/2,400` : '';
  const metaText = `Save ${S.save_version} • ${MAP_NAMES[p.map_id] || ("Map " + p.map_id)} • World Tier ${p.world_tier} • Zarethion, The God-Scaled (Lvl ${p.divinity_01.level}/${divMaxLvl}, Rank ${p.divinity_01.rank}/5${favStr}${floorStr})`;
  const syncHtml = liveSyncState.status
    ? `<span class="live-sync-ind ${liveSyncState.cls}"><span class="live-sync-dot"></span>${escapeHtml(liveSyncState.status)}</span>`
    : '';
  document.getElementById('save-meta').innerHTML = escapeHtml(metaText) + syncHtml;
  const hiFloor = ct.highest_cleared_floor || ct.current_floor || 0;
  const paragonLvl = S.apotheosis?.paragon_level || 0;
  const curMaxParagon = 5 + Math.floor(hiFloor / 200);
  const curMaxApo = 75 + 15 * paragonLvl;
  const curMaxTrans = 50 + 6 * p.apotheosis_lvl;
  const curMaxAsc = 30 * (p.transcendence_lvl + 1);
  const maxDiscLvl = 50 + 15 * paragonLvl;
  const discs = S.apotheosis?.disciplines || {};
  const discLvl = id => discs[id]?.level?.level ?? 0;
  const pillsRow1 = [
    { label: 'Ascension', val: `${p.ascension_lvl.toLocaleString()}/${curMaxAsc.toLocaleString()}` },
    { label: 'Transcendence', val: `${p.transcendence_lvl.toLocaleString()}/${curMaxTrans.toLocaleString()}` },
    { label: 'Apotheosis', val: `${p.apotheosis_lvl}/${curMaxApo}${p.apotheosis_lvl >= curMaxApo ? ' (Max)' : ''}` },
    { label: 'Paragon', val: `${paragonLvl}/${curMaxParagon}` },
    { label: 'Relic Frags', val: (p.relic_fragments || 0).toLocaleString() }
  ];
  const pillsRow2 = [
    { label: 'Berserker', val: `${discLvl('0')}/${maxDiscLvl}` },
    { label: 'Elementalist', val: `${discLvl('1')}/${maxDiscLvl}` },
    { label: 'Pioneer', val: `${discLvl('2')}/${maxDiscLvl}` },
    { label: 'Druid', val: `${discLvl('3')}/${maxDiscLvl}` }
  ];
  const renderPill = x => `<div class="pill ${x.warn ? 'warn' : ''}">${x.label}: <strong>${x.val}</strong></div>`;
  document.getElementById('header-pills').innerHTML =
    `<div class="pill-subrow">${pillsRow1.map(renderPill).join('')}</div>` +
    `<div class="pill-subrow">${pillsRow2.map(renderPill).join('')}</div>`;
}

let activeSetupKey = localStorage.getItem('gaiadon_setup_key') || 'bosses';

function renderSetup(key = activeSetupKey) {
  if (!SETUPS[key]) key = 'bosses';
  activeSetupKey = key;
  localStorage.setItem('gaiadon_setup_key', key);
  const cfg = SETUPS[key];
  const ct = S.progression.celestium_tower || {};
  const tb = S.trials_boons || {};
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const empSet = new Set(tb.empowered || []);
  const unspentBoons = (tb.total || 0) - (tb.spent || 0);
  const fmtCount = n => n >= 1e6 ? `${(n / 1e6).toFixed(2)}M` : (n >= 1e3 ? `${Math.round(n / 1e3)}k` : String(n));
  const essCountMap = Object.fromEntries((S.owned_inventory?.essences || []).map(e => [e.id, e.count || 0]));

  const setupCondMap = {
    bosses: new Set(['hero_dps', 'doomed_spire', 'boss_dmg']),
    onslaught: new Set(['hero_dps', 'boss_dmg']),
    trials: new Set(['divinity_dps', 'floor_2400']),
    campaign: new Set(['hero_dps'])
  };
  const liveRows = computeMultiConditionRows(setupCondMap[key]);
  const liveRelicRow = liveRows.find(r => r.step === 'Step 5');

  let liveBanner = cfg.banner;
  if (key === 'trials') {
    const curFl = (ct.current_floor || 0).toLocaleString();
    const hiFl = (ct.highest_cleared_floor || 0).toLocaleString();
    const favLvl = ct.favour_level || 0;
    liveBanner = `<strong>Floor 2,400 Push (Current: Floor ${curFl} • Best ${hiFl} / 2,400 Max • Favour ${favLvl}/40):</strong> You currently have <strong>${bLvl('01')}/20 Divine Power</strong>, <strong>${bLvl('03')}/15 Heavenly Precision</strong>, <strong>${bLvl('04')}/20 Heavenly Wrath</strong>, <strong>${unspentBoons} unspent Boon points</strong>, and Curse <strong>Trial of Enduring Foes (${bLvl('07')}/15)</strong>. Reallocating Boons + Empowering Divine Power / Heavenly Wrath / Heavenly Precision will push you toward Floor 2,400.`;
  } else if (key === 'bosses') {
    const p = S.progression;
    const missingCrit = ['100', '116', '132', '148'].filter(id => !currentPetSet.has(id));
    const hasWarlord = (S.owned_inventory?.gems || []).some(g => g.gem_id === '27') && (S.owned_inventory?.gems || []).some(g => g.gem_id === '30');
    liveBanner = `<strong>Map 58 — Doomed Spire (Lvl 535,000 | Water Faction | 3 enemies/wave):</strong> Currently at <strong>${MAP_NAMES[p.map_id] || ('Map ' + p.map_id)} (WT ${p.world_tier})</strong>. Empower <strong>25 Myrralin Power (Gemcraft)</strong>, <strong>07 Khael'dar Fury (Mastery)</strong>, <strong>02 Aegaryn Might (Multiplier)</strong>, and <strong>09 Vyrmor Dominance (Boss Dmg)</strong>; ${missingCrit.length ? `swap in ${missingCrit.length} inactive Crit T5 pet(s) (${missingCrit.join(', ')})` : 'all 4 Crit T5 pets active'}; ${hasWarlord ? 'Warlord\'s Legacy (27+30) owned' : 'craft 27 Ironwill + 30 Bossbane for 4-pc Warlord\'s Legacy'}.`;
  } else if (key === 'onslaught') {
    const missingCrit = ['100', '116', '132', '148'].filter(id => !currentPetSet.has(id));
    const hasWarlord = (S.owned_inventory?.gems || []).some(g => g.gem_id === '27') && (S.owned_inventory?.gems || []).some(g => g.gem_id === '30');
    liveBanner = `<strong>Endless Onslaught (Bosses 32, 85, 86, 152 • Rank Demon / Titan):</strong> Single-target fights where <strong>Boss Damage</strong> is 100% active and <strong>Splash Damage / Kill Count / Slay Chance</strong> do not apply. ${missingCrit.length ? `Swap in ${missingCrit.length} inactive Crit T5 pet(s) (${missingCrit.join(', ')})` : 'All 4 Crit T5 pets active'}; ${hasWarlord ? 'Warlord\'s Legacy (27+30) owned' : 'craft 27 Ironwill + 30 Bossbane for Boss Damage Soulcraft'}.`;
  } else if (key === 'campaign') {
    const p = S.progression;
    liveBanner = `<strong>Wave Farming Optimization (${MAP_NAMES[p.map_id] || ('Map ' + p.map_id)} • WT ${p.world_tier}):</strong> Same multiplicative Attack/Crit/All-Ele core as Bosses, swapping Boss Damage essence for a second Elemental Damage essence (or keeping XP heroes <strong>02 Mystia / 08 Ser Galahad</strong> if leveling). All Apotheosis disciplines are maxed at <strong>Paragon ${S.apotheosis.paragon_level}</strong>.`;
  }

  const setupTabs = [
    { id: 'bosses', label: 'Doomed Spire & Bosses' },
    { id: 'onslaught', label: 'Endless Onslaught' },
    { id: 'trials', label: 'Celestium Trials (Zarethion)' },
    { id: 'campaign', label: 'Campaign / Wave Farming' }
  ];
  let html = `
    <div style="display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px;">
      ${setupTabs.map(t => `<button class="preset-pill setup-sub-btn ${t.id === key ? 'active' : ''}" data-setup="${t.id}">${t.label}</button>`).join('')}
    </div>
    <div class="alert-banner">${liveBanner}</div>`;
  html += `<div class="grid">`;

  // Essences
  const essRarityMap = Object.fromEntries((S.owned_inventory?.essences || []).map(e => [e.id, e.rarity ?? 0]));
  html += `<div class="card"><h2>Empowered Essences <span class="count">9 slots</span></h2><ul class="slot-list">`;
  for (const e of cfg.essences) {
    const isKeep = currentEssSet.has(e.id);
    const cnt = essCountMap[e.id];
    const cntStr = cnt ? ` • ${fmtCount(cnt)} owned` : '';
    const eName = essRarityMap[e.id] !== undefined ? fmtRarityHtml(e.name, essRarityMap[e.id]) : escapeHtml(e.name);
    html += `<li class="slot-item"><div><strong>${eName}</strong><div class="meta">${e.note}${cntStr}</div></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Gems
  const gemRarityMap = Object.fromEntries((S.owned_inventory?.gems || []).map(g => [g.gem_id, g.rarity ?? 0]));
  html += `<div class="card"><h2>Equipped Gems <span class="count">12 slots</span></h2><ul class="slot-list">`;
  for (const g of cfg.gems) {
    const isKeep = currentGemSet.has(g.id);
    const gName = gemRarityMap[g.id] !== undefined ? fmtRarityHtml(g.name, gemRarityMap[g.id]) : escapeHtml(g.name);
    html += `<li class="slot-item"><div><strong>${gName}</strong><div class="meta">${g.note}</div></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Pets
  const petColMap = S.owned_inventory?.pets_collected || {};
  html += `<div class="card"><h2>Active Pets <span class="count">14 slots</span></h2><ul class="slot-list">`;
  for (const pid of cfg.pets) {
    const isKeep = currentPetSet.has(pid);
    const pLabel = PET_NOTES[pid] || pid;
    const pName = petColMap[pid] ? fmtRarityHtml(pLabel, petColMap[pid].rarity ?? 0, true) : escapeHtml(pLabel);
    html += `<li class="slot-item"><div><strong>${pName}</strong></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Heroes
  const heroColMap = S.owned_inventory?.heroes_collected || {};
  html += `<div class="card"><h2>Active Heroes <span class="count">8 slots (12,13,15,18,19,20 passive)</span></h2><ul class="slot-list">`;
  for (const hid of cfg.heroes) {
    const isKeep = currentHeroSet.has(hid);
    const hLabel = T.hero_names[hid] || hid;
    const hName = heroColMap[hid] ? fmtRarityHtml(hLabel, heroColMap[hid].rarity ?? 0) : escapeHtml(hLabel);
    html += `<li class="slot-item"><div><strong>${hName}</strong></div><span class="badge ${isKeep ? 'keep' : 'equip'}">${isKeep ? 'KEEP' : 'EQUIP'}</span></li>`;
  }
  html += `</ul></div>`;

  // Relics & Apotheosis
  const liveRelicHtml = liveRelicRow
    ? (liveRelicRow.status === 'OPTIMAL'
      ? `Current 12 equipped relics are already optimal (${liveRelicRow.impact}).`
      : `Remove: ${liveRelicRow.remove || 'None'} • Equip: ${liveRelicRow.equipArr?.join(', ') || liveRelicRow.equip || 'None'}`)
    : cfg.relicsNote;
  const setupDiscs = S.apotheosis?.disciplines || {};
  const setupMaxDisc = 50 + 15 * (S.apotheosis?.paragon_level || 0);
  const setupDiscStr = [['0', 'Berserker'], ['1', 'Elementalist'], ['2', 'Pioneer'], ['3', 'Druid']]
    .map(([id, nm]) => `${nm} ${setupDiscs[id]?.level?.level ?? 0}/${setupMaxDisc}`)
    .join(' • ');
  html += `<div class="card"><h2>Relics & Apotheosis</h2>
    <p style="font-size:0.88rem;color:var(--text);margin-top:0;"><strong>Mausoleum Relics (${S.current_loadout.relics_equipped.length}/12 equipped):</strong> ${escapeHtml(liveRelicHtml)}</p>
    <p style="font-size:0.88rem;color:var(--text);"><strong>Apotheosis (Maxed at Paragon ${S.apotheosis.paragon_level}):</strong> All 4 disciplines are <code>perma_active</code> and all skills are at max level for your current Paragon level (${S.apotheosis.unspent_points.toLocaleString()} overflow points cannot be spent).<br><span class="meta">${setupDiscStr}</span></p>
  </div>`;

  if (cfg.boons) {
    html += `<div class="card"><h2>Trials Boons & Empowered Slots <span class="count">${tb.spent || 0}/${tb.total || 0} pts</span></h2><ul class="slot-list">`;
    for (const b of cfg.boons) {
      const cur = bLvl(b.id);
      const isEmp = empSet.has(b.id);
      const targetLvl = b.id === '07' ? 0 : (b.id === '03' || b.id === '05' ? 15 : 20);
      const done = cur === targetLvl && (!b.emp || isEmp);
      const badge = done
        ? `<span class="badge keep">${isEmp ? 'EMPOWERED' : 'KEEP'}</span>`
        : (b.emp ? `<span class="badge equip">EMPOWER</span>` : (b.id === '07' ? `<span class="badge drop">DISABLE</span>` : `<span class="badge equip">MAX</span>`));
      const desc = b.id === '07' ? `Currently ${cur}/15 (+${cur * 10}% Enemy HP) — turn off for DPS push` : b.desc;
      html += `<li class="slot-item"><div><strong>${b.name}</strong><div class="meta">${desc}</div></div><div style="display:flex;gap:6px;align-items:center;"><span class="meta">Cur ${cur} → ${b.lvl}</span>${badge}</div></li>`;
    }
    html += `</ul></div>`;
  }

  html += `</div>`;
  document.getElementById('app-content').innerHTML = html;
  document.querySelectorAll('.setup-sub-btn').forEach(btn => {
    btn.addEventListener('click', () => renderSetup(btn.dataset.setup));
  });
}

function renderReadinessPanel(conds) {
  const ct = S.progression.celestium_tower || {};
  const curFloor = ct.current_floor || 0;
  const hiFloor = ct.highest_cleared_floor || curFloor;
  const favLvl = ct.favour_level || 0;
  const kpm = ct.kpm || 0;
  const tb = S.trials_boons || {};
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const curse07 = bLvl('07');
  const empSet = new Set(tb.empowered || []);
  const empMultFav = 1.5 + 0.5 * (tb.empower?.level || 0);
  const fEmp = id => empSet.has(id) ? empMultFav : 1;
  const curFavPct = Math.round(15 * bLvl('06') * fEmp('06') + 3 * (bLvl('07') * fEmp('07') + bLvl('08') * fEmp('08') + bLvl('09') * fEmp('09') + bLvl('10') * fEmp('10')));
  const curCurses = ['07', '08', '09', '10'].filter(id => bLvl(id) > 0).length;
  const divBoonsReady = bLvl('01') >= 20 && bLvl('03') >= 15 && bLvl('04') >= 20 && curse07 === 0 && ['01','03','04'].every(id => empSet.has(id));

  const activeAtkBuckets = ['25', '07', '02'].filter(id => currentEssSet.has(id)).length;
  const activeCritPets = ['100', '116', '132', '148'].filter(id => currentPetSet.has(id)).length;
  const hasAllAtkBuckets = activeAtkBuckets === 3;
  const hasCritPets = activeCritPets === 4;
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

  const stanceLabel = buildStance === 'glass_cannon' ? 'Glass Cannon' : (buildStance === 'balanced' ? 'Balanced' : 'Survivability');
  const trialsReady = buildStance === 'glass_cannon' ? divBoonsReady : divSurvReady;
  let trialsCardStatus = trialsReady
    ? `YES — Push Ready (${stanceLabel})`
    : (buildStance === 'glass_cannon' ? 'NO — Allocate 01/03/04 Boons' : 'NO — Empower Divine Vitality');
  let trialsCardOk = trialsReady;
  let trialsCardDetail = trialsReady
    ? `Cur: F${curFloor.toLocaleString()} (${kpm} KPM • ${curCurses} Curses) • Favour ${favLvl}/40 (${stanceLabel} mode).`
    : (buildStance === 'glass_cannon'
      ? `Cur: F${curFloor.toLocaleString()} (${kpm} KPM • ${curCurses} Curses) • Max & Empower 01/03/04 Boons (0 curses).`
      : `Cur: F${curFloor.toLocaleString()} (${kpm} KPM • ${curCurses} Curses) • Empower 01/02/04 Boons.`);

  if (conds.has('favour_xp') && !conds.has('floor_2400')) {
    const hasArchonEss = currentEssSet.has('30');
    const hasArchonGems = currentGemSet.has('44') && currentGemSet.has('45');
    trialsCardOk = hasArchonEss && hasArchonGems;
    trialsCardStatus = `Favour XP Preset (${hasArchonEss && hasArchonGems ? 'Core Active' : 'Missing Archon'})`;
    const optFarm = computeOptimalFarmFloor(conds, buildStance);
    trialsCardDetail = `Now: F${curFloor.toLocaleString()} (${(kpm / 60).toFixed(2)} KPS • +${curFavPct}% Favour • ${curCurses} Curses) → Optimal: F${optFarm.best.fl.toLocaleString()} (${optFarm.best.kps.toFixed(2)} KPS • ${optFarm.best.xpPerSec.toFixed(0)} XP/s • ${optFarm.best.survLabel}) • Favour ${favLvl}/40.`;
  }

  const mapId = String(S.progression.map_id || '56');
  const onFastMap = ['54', '55', '56', '57'].includes(mapId) && (S.progression.world_tier || 0) >= 69;
  const festivalTargeting = conds.has('festival_tokens');
  const goalCardTitle = festivalTargeting ? 'Festival Token Farm (WT 69 • 14-Spawn) ★' : 'Selected Preset & Account Goals';
  const goalCardStatus = festivalTargeting
    ? (onFastMap && dpsGain.isOptimal ? `OPTIMAL — Map ${mapId} (${MAP_NAMES[mapId] || mapId}) WT ${S.progression.world_tier}/69` : `Missing ${!onFastMap ? 'Map 54–57 WT 69' : `~${fmtMult(dpsGain.mult)} DPS`}`)
    : (dpsGain.isOptimal ? `Preset Optimal (1.0×) • WT ${S.progression.world_tier}/69` : `Missing ~${fmtMult(dpsGain.mult)} for Preset`);
  const goalCardOk = festivalTargeting ? (onFastMap && dpsGain.isOptimal) : dpsGain.isOptimal;
  const goalCardDetail = festivalTargeting
    ? `Now: Map ${mapId} (${MAP_NAMES[mapId] || mapId}) WT ${S.progression.world_tier}/69 (14 spawn, +14 WT69/drop). Passive Heroes (Merlin/Venus/Fallen Reclaimed R5) + Druid's Bounty (50% 2x cap) active • ${weeklyEventActive ? 'Weekly Event (2× Festival Tokens) ON' : 'Weekly Event (2×) OFF'}.`
    : `Map ${mapId} • WT ${S.progression.world_tier}/69 • Loadout: ${S.current_loadout.essences_empowered.length}/9 Ess, ${S.current_loadout.gems_equipped.length}/12 Gems, ${S.current_loadout.pets_active.length}/14 Pets, ${S.current_loadout.relics_equipped.length}/12 Relics • Paragon ${S.apotheosis.paragon_level} • Craftable Gems: ${readyCraftCount} ready (${missingCraftCount} unowned)`;

  const onslaughtTiers = (S.progression.onslaught_tiers || []).map(o => o.tier).filter(Boolean);
  const onslaughtRange = onslaughtTiers.length
    ? `Tier ${Math.min(...onslaughtTiers).toLocaleString()}–${Math.max(...onslaughtTiers).toLocaleString()}`
    : 'Tier 243–2,000';
  const missingBossParts = [
    !currentEssSet.has('09') ? 'Vyrmor Dominance' : null,
    !currentPetSet.has('86') ? 'Ragnarok' : null,
    !currentGemSet.has('30') ? 'Bossbane' : null
  ].filter(Boolean);

  const cards = [
    {
      title: `Doomed Spire (Map 58 • Lvl 535k) ${doomedTargeting ? '★' : ''}`,
      status: doomedReady ? 'TEST PUSH — DPS Active' : `NO — Missing ~${fmtMult(doomedGain.mult)} DPS`,
      ok: doomedReady,
      detail: doomedReady
        ? `Now: Map ${mapId} • WT ${S.progression.world_tier}/69 • 3/3 Atk Buckets • 4/4 Crit Pets active. Add HP/Level if taking heavy hits.`
        : `Now: Map ${mapId} • WT ${S.progression.world_tier}/69 • ${activeAtkBuckets}/3 Atk Buckets • ${activeCritPets}/4 Crit Pets. Missing: ${doomedGain.factors.slice(0, 3).join(', ') || 'Attack/Crit swaps'}.`
    },
    {
      title: `Trial Floor 2,400 (Cur ${curFloor.toLocaleString()} • Best ${hiFloor.toLocaleString()}) ${trialsTargeting ? '★' : ''}`,
      status: trialsCardStatus,
      ok: trialsCardOk,
      detail: trialsCardDetail
    },
    {
      title: `Onslaught Bosses (${onslaughtRange}) ${conds.has('boss_dmg') ? '★' : ''}`,
      status: bossGain.isOptimal ? 'OPTIMAL — BiS Boss DPS' : `Missing ~${fmtMult(bossGain.mult)} Boss DPS`,
      ok: bossGain.isOptimal,
      detail: bossGain.isOptimal
        ? `All Attack buckets, 4/4 Crit pets & Boss Damage active for ${onslaughtRange} push.`
        : `Now: ${activeAtkBuckets}/3 Atk Buckets • ${activeCritPets}/4 Crit Pets. Missing: ${bossGain.factors.slice(0, 3).join(', ') || 'Boss/Crit swaps'}${missingBossParts.length ? ` • Also swap ${missingBossParts.join(' / ')}` : ''}.`
    },
    {
      title: goalCardTitle,
      status: goalCardStatus,
      ok: goalCardOk,
      detail: goalCardDetail
    }
  ];

  return dpsBannerHtml + `<div class="readiness-grid" style="margin-bottom:16px;">
    ${cards.map(c => `
      <div class="step-box" style="border-color:${c.ok ? 'rgba(16,185,129,0.45)' : 'rgba(245,158,11,0.45)'};">
        <div class="step-num" style="color:${c.ok ? 'var(--green)' : 'var(--accent)'};">${c.title}</div>
        <div style="font-size:0.95rem;font-weight:700;margin-bottom:4px;color:${c.ok ? 'var(--green)' : 'var(--accent)'};">${c.status}</div>
        <div class="meta">${c.detail}</div>
      </div>
    `).join('')}
  </div>`;
}

function renderPresetBoxHtml(rightHtml = '', footerHtml = '') {
  const customPresets = loadCustomPresets();
  const matchesConds = arr => Array.isArray(arr) && arr.length === selectedConditions.size && arr.every(k => selectedConditions.has(k));
  return `
    <div class="step-box" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <div class="step-num" style="margin:0 4px 0 0;">Build Mode, Events &amp; Projection</div>
          <div class="stance-toggle">
            <span class="meta" style="padding:0 6px;font-size:0.75rem;" title="Controls how stat scoring &amp; Trials Boons balance survivability vs pure DPS">Mode:</span>
            <button class="stance-btn ${buildStance === 'survivability' ? 'active' : ''}" data-stance="survivability" title="Prioritizes HP, Damage Reduction, Lifesteal, and Empowered Divine Vitality (02) / Celestial Armor (05) to tank higher floors &amp; Doomed Spire">Survivability</button>
            <button class="stance-btn ${buildStance === 'balanced' ? 'active' : ''}" data-stance="balanced" title="Splits stat weights &amp; Trials Boons between Divinity DPS (01/04) and survivability (02/05)">Balanced</button>
            <button class="stance-btn ${buildStance === 'glass_cannon' ? 'active' : ''}" data-stance="glass_cannon" title="Maximizes pure Attack, Crit, and Divinity DPS (01/03/04), penalizing defensive stats">Glass Cannon</button>
          </div>
          <label class="preset-pill ${weeklyEventActive ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;" title="Simulates server-pushed Weekly Event / Mothership Buffs: 2× Favour XP (Buff 04) and 2× Festival Tokens (Buff 02)">
            <input type="checkbox" id="chk-weekly-event" ${weeklyEventActive ? 'checked' : ''} />
            <span>Weekly Event (2×)</span>
          </label>
          <div class="stance-toggle">
            <span class="meta" style="padding:0 6px;font-size:0.75rem;" title="Controls whether optimizer scores only owned items, currently reachable upgrades, or all theoretical max-potential items">Projection:</span>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'current' ? 'active' : ''}" data-upmode="current" title="Score only currently owned items at their current tier/floor/rarity">Current</button>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'reachable' ? 'active' : ''}" data-upmode="reachable" title="Include craft-ready Gems and Relics upgraded up to your Celestium floor-gated Tier/Floor cap (Mausoleum.gd)">Reachable</button>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'max_potential' ? 'active' : ''}" data-upmode="max_potential" title="Include all unowned Essences/Gems/Relics and max T14 / R6 / F2,400 upgrades regardless of current floor or recipe locks">Max Potential</button>
          </div>
        </div>
        ${rightHtml}
      </div>
    </div>
    <div class="step-box" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div class="step-num" style="margin:0;">Quick Presets • Or Mix Any Conditions Below</div>
      </div>
      <div class="preset-bar">
        ${QUICK_PRESETS.map(pr => `<button class="preset-pill preset-btn ${matchesConds(pr.conds) ? 'active' : ''}" data-preset="${pr.id}" title="Conditions: ${escapeHtml(pr.conds.map(k => CONDITIONS[k]?.label || k).join(' + '))}">${pr.label}</button>`).join('')}
        ${customPresets.map(cp => `
          <span class="custom-preset-wrap">
            <button class="preset-pill preset-btn custom-preset-btn ${matchesConds(cp.conds) && (!cp.stance || cp.stance === buildStance) ? 'active' : ''}" data-custom-preset="${escapeHtml(cp.id)}">${escapeHtml(cp.label)}</button>
            <button class="custom-preset-del" data-del-preset="${escapeHtml(cp.id)}" title="Remove preset">×</button>
          </span>
        `).join('')}
        <div class="custom-preset-save">
          <input type="text" id="custom-preset-name" placeholder="Custom preset name..." />
          <button class="btn" id="btn-save-preset" style="padding:6px 10px;font-size:0.8rem;white-space:nowrap;">Save Custom Preset</button>
        </div>
      </div>
      <div class="cond-grid">
        ${Object.entries(CONDITIONS).map(([k, c]) => {
          const active = selectedConditions.has(k);
          return `<label class="cond-chip ${active ? 'active' : ''}" title="${escapeHtml(c.desc)}">
            <input type="checkbox" class="cond-chk" value="${k}" ${active ? 'checked' : ''} />
            <div><strong>${c.label}</strong><div class="meta cond-desc">${c.desc}</div></div>
          </label>`;
        }).join('')}
      </div>
      ${footerHtml}
    </div>`;
}

function bindPresetBoxEvents(onUpdate) {
  document.getElementById('chk-weekly-event').addEventListener('change', e => {
    saveWeeklyEvent(e.target.checked);
    onUpdate();
  });
  document.querySelectorAll('.upgrade-mode-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      saveUpgradeMode(btn.dataset.upmode);
      onUpdate();
    });
  });
  document.querySelectorAll('.stance-btn[data-stance]').forEach(btn => {
    btn.addEventListener('click', () => {
      buildStance = btn.dataset.stance;
      localStorage.setItem('gaiadon_stance', buildStance);
      onUpdate();
    });
  });
  document.querySelectorAll('.preset-btn[data-preset]').forEach(btn => {
    btn.addEventListener('click', () => {
      const pr = QUICK_PRESETS.find(x => x.id === btn.dataset.preset);
      if (pr) { selectedConditions = new Set(pr.conds); saveSelectedConditions(); onUpdate(); }
    });
  });
  document.querySelectorAll('.custom-preset-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const cp = loadCustomPresets().find(x => x.id === btn.dataset.customPreset);
      const valid = Array.isArray(cp?.conds) ? cp.conds.filter(k => CONDITIONS[k]) : [];
      if (cp && valid.length) {
        selectedConditions = new Set(valid);
        saveSelectedConditions();
        if (['survivability', 'balanced', 'glass_cannon'].includes(cp.stance)) {
          buildStance = cp.stance;
          localStorage.setItem('gaiadon_stance', buildStance);
        }
        onUpdate();
      }
    });
  });
  document.querySelectorAll('.custom-preset-del').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = loadCustomPresets().filter(x => x.id !== btn.dataset.delPreset);
      saveCustomPresets(next);
      onUpdate();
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
    onUpdate();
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
      saveSelectedConditions();
      onUpdate();
    });
  });
}

function renderSheet() {
  const rows = computeMultiConditionRows(selectedConditions);
  const doneMap = loadAppliedMap();
  const changeRows = rows.filter(r => r.status === 'CHANGE');
  const appliedCount = changeRows.filter(r => doneMap[r.id]).length;
  const pendingCount = changeRows.length - appliedCount;
  const pct = changeRows.length ? Math.round((appliedCount / changeRows.length) * 100) : 100;

  let html = renderReadinessPanel(selectedConditions) + renderPresetBoxHtml(
    `<div style="font-size:0.84rem;color:var(--text);">Pending swaps: <strong style="color:var(--accent);">${pendingCount}</strong> (${appliedCount}/${changeRows.length} applied) • Save: <code>${S.generated_at.slice(0,19)}</code></div>`,
    `<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>`
  ) + `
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
            <th title="Mark step as applied locally (saved in browser)">Done</th>
            <th>Step</th>
            <th>System</th>
            <th>Status</th>
            <th title="Currently equipped/active items in your live save">Current Save</th>
            <th title="Items to swap out for the selected preset">Remove / Unequip</th>
            <th title="Recommended replacements, relic rolls, and Trials Boons">Proposed Change (Equip / Upgrade)</th>
            <th title="Summary of stat gains, losses, and floor/XP impact">Impact</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            const checked = !!doneMap[r.id];
            const effStatus = r.status === 'OPTIMAL' ? 'OPTIMAL' : (checked ? 'APPLIED' : 'CHANGE');
            const badge = r.status === 'OPTIMAL'
              ? '<span class="badge keep">OPTIMAL</span>'
              : (checked ? '<span class="badge keep">APPLIED</span>' : '<span class="badge equip">CHANGE</span>');
            const curArr = Array.isArray(r.currentArr) ? r.currentArr : String(r.current || '').split(', ').filter(Boolean);
            const isCollapsible = effStatus === 'OPTIMAL' && curArr.length > 0 && !(curArr.length === 1 && curArr[0] === 'None');
            const isExpanded = expandedOptimalRows.has(r.id);
            const rowCls = [
              checked ? 'row-applied' : '',
              isCollapsible && !isExpanded ? 'row-optimal-collapsed' : ''
            ].filter(Boolean).join(' ');
            const curChipsHtml = r.currentHtml || renderChips(r.currentArr || r.current, 'chip-muted');
            const currentCellHtml = isCollapsible
              ? `<button type="button" class="opt-collapse-toggle" data-id="${r.id}" data-count="${curArr.length}" aria-expanded="${isExpanded}"><span class="opt-collapse-chevron">${isExpanded ? '▾' : '▸'}</span> ${isExpanded ? `Hide ${curArr.length} items` : `${curArr.length} optimal items`}</button><div class="opt-collapsible-chips">${curChipsHtml}</div>`
              : curChipsHtml;
            return `<tr data-status="${effStatus.toLowerCase()}" class="${rowCls}">
              <td><input type="checkbox" class="apply-chk" data-id="${r.id}" ${checked ? 'checked' : ''} /></td>
              <td><span class="badge bucket">${r.step}</span></td>
              <td><strong>${r.system}</strong></td>
              <td>${badge}</td>
              <td>${currentCellHtml}</td>
              <td>${r.removeHtml || renderChips(r.removeArr || r.remove, 'chip-drop')}</td>
              <td>${r.equipHtml || renderChips(r.equipArr || r.equip, 'chip-add')}</td>
              <td class="meta">${r.impact}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
  document.getElementById('app-content').innerHTML = html;

  bindPresetBoxEvents(renderSheet);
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
  document.querySelectorAll('.opt-collapse-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const count = btn.dataset.count;
      const expand = !expandedOptimalRows.has(id);
      if (expand) expandedOptimalRows.add(id);
      else expandedOptimalRows.delete(id);
      const tr = btn.closest('tr');
      if (tr) tr.classList.toggle('row-optimal-collapsed', !expand);
      btn.setAttribute('aria-expanded', String(expand));
      btn.innerHTML = `<span class="opt-collapse-chevron">${expand ? '▾' : '▸'}</span> ${expand ? `Hide ${count} items` : `${count} optimal items`}`;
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
          <div class="calc-field"><label>Primary (Base)</label><input type="text" inputmode="decimal" id="b-base" value="1000" placeholder="e.g. 1000 or 1.05e80" /></div>
          <div class="calc-field"><label>Bonus (Modifier %)</label><input type="text" inputmode="decimal" id="b-mod" value="5000" /></div>
          <div class="calc-field"><label>Multiplier (+dec, 0 = ×1)</label><input type="text" inputmode="decimal" id="b-mult" value="10" /></div>
          <div class="calc-field"><label>Mastery (%)</label><input type="text" inputmode="decimal" id="b-mast" value="200" /></div>
          <div class="calc-field"><label>Apotheosis (%)</label><input type="text" inputmode="decimal" id="b-apo" value="500" /></div>
          <div class="calc-field"><label>Gemcraft (%)</label><input type="text" inputmode="decimal" id="b-gem" value="100" /></div>
          <div class="calc-field"><label>Taverncraft (%)</label><input type="text" inputmode="decimal" id="b-tav" value="100" /></div>
          <div class="calc-field"><label>Soulcraft (%)</label><input type="text" inputmode="decimal" id="b-soul" value="500" /></div>
        </div>
        <div class="calc-result" id="calc-out"></div>
      </div>

      <div class="card">
        <h2>Owned Relics Audit <span class="count">${S.owned_inventory.relics.length} in bag</span></h2>
        <ul class="slot-list slot-list--scroll">
          ${S.owned_inventory.relics.map(r => `
            <li class="slot-item">
              <div>
                <strong>${fmtRelicHtml(r)}</strong> <span class="meta">(R${r.rarity})</span>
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
    const v = id => {
      const n = parseInGameVal(document.getElementById(id).value);
      return Number.isFinite(n) ? n : 0;
    };
    const total = v('b-base')
      * (1 + v('b-mod') / 100)
      * (1 + v('b-mult'))
      * (1 + v('b-mast') / 100)
      * (1 + v('b-apo') / 100)
      * (1 + v('b-gem') / 100)
      * (1 + v('b-tav') / 100)
      * (1 + v('b-soul') / 100);
    const out = Number.isFinite(total)
      ? `${fmtInGameVal(total, false)} <span class="meta">(${total.toExponential(3)})</span>`
      : 'Overflow (Infinity)';
    document.getElementById('calc-out').innerHTML = `Total Multiplier Output: <strong>${out}</strong>`;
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

function renderCharacter() {
  const savedRaw = (() => {
    try { return JSON.parse(localStorage.getItem('gaiadon_char_stats') || '{}'); } catch { return {}; }
  })();
  const savedBuckets = (() => {
    try { return JSON.parse(localStorage.getItem('gaiadon_char_buckets') || '{}'); } catch { return {}; }
  })();
  const expandedStats = (() => {
    try { return JSON.parse(localStorage.getItem('gaiadon_char_expanded') || '{}'); } catch { return {}; }
  })();
  const rows = computeMultiConditionRows(selectedConditions);
  const { overallStatCounts = {}, netStatDelta = {}, bucketCounts = {}, bucketDelta = {}, statSystemSources = {} } = rows.statSummary || {};
  const TIER_ORDER = [
    'Primary', 'Bonus', 'Multiplier', 'Mastery',
    'Apotheosis', 'Gemcraft', 'Taverncraft', 'Soulcraft'
  ];
  const SYSTEM_ORDER = ['Essences', 'Gems', 'Pets', 'Heroes', 'Relics', 'Trials Boons', 'Apotheosis'];
  const dpsGain = computeProjectedDpsGain(selectedConditions);
  const matchesConds = arr => Array.isArray(arr) && arr.length === selectedConditions.size && arr.every(k => selectedConditions.has(k));

  // Map bucket factors from computeProjectedDpsGain onto specific character stats
  const wantEss = new Set(scoreTopEssences(selectedConditions).map(e => e.id));
  const wantPet = new Set(scoreTopPets(selectedConditions).map(p => p.id));
  const bucketMult = {
    attack: 1, atk_lvl: 1, boss_dmg: 1,
    fire_dmg: 1, water_dmg: 1, nature_dmg: 1, shadow_dmg: 1, all_ele_dmg: 1,
    crit_rate: 1, crit_dmg: 1
  };
  if (!currentEssSet.has('25') && wantEss.has('25')) bucketMult.attack *= 4.0;
  if (!currentEssSet.has('07') && wantEss.has('07')) bucketMult.attack *= 3.5;
  if (!currentEssSet.has('02') && wantEss.has('02')) bucketMult.attack *= 3.5;
  if (!currentEssSet.has('23') && wantEss.has('23')) bucketMult.atk_lvl *= 1.5;
  if (!currentEssSet.has('09') && wantEss.has('09')) bucketMult.boss_dmg *= 1.8;
  if (!currentEssSet.has('21') && wantEss.has('21')) {
    bucketMult.all_ele_dmg *= 1.6;
    bucketMult.fire_dmg *= 1.6;
    bucketMult.water_dmg *= 1.6;
    bucketMult.nature_dmg *= 1.6;
    bucketMult.shadow_dmg *= 1.6;
  }
  if (!currentEssSet.has('03') && wantEss.has('03')) bucketMult.crit_rate *= 1.4;
  if (!currentEssSet.has('04') && wantEss.has('04')) bucketMult.crit_dmg *= 1.4;
  const newCritPets = ['100','116','132','148'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length;
  if (newCritPets > 0) {
    bucketMult.crit_rate *= Math.pow(1.25, newCritPets);
    bucketMult.crit_dmg *= Math.pow(1.25, newCritPets);
  }
  if (!currentPetSet.has('86') && wantPet.has('86')) {
    bucketMult.attack *= 1.2;
    bucketMult.boss_dmg *= 1.2;
  }
  const newGemPets = ['157','164','167'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length;
  if (newGemPets > 0) bucketMult.attack *= Math.pow(1.3, newGemPets);

  const calcStatRow = item => {
    const baseStr = savedRaw[item.key] ?? item.def;
    const baseVal = parseInGameVal(baseStr);
    let curSrc = 0, netSrc = 0;
    for (const sk of item.statKeys) {
      curSrc += overallStatCounts[sk] || 0;
      netSrc += netStatDelta[sk] || 0;
    }
    const nextSrc = Math.max(0, curSrc + netSrc);
    let mult = bucketMult[item.key] || 1;
    if (mult === 1 && netSrc !== 0) {
      mult = curSrc > 0 ? Math.max(0.25, nextSrc / curSrc) : Math.pow(1.25, netSrc);
    }
    const rawProjVal = Number.isFinite(baseVal) ? baseVal * mult : NaN;
    let projVal = rawProjVal;
    if (item.cap !== undefined && Number.isFinite(projVal)) {
      if (baseVal >= item.cap && netSrc >= 0) projVal = baseVal;
      else projVal = Math.min(item.cap, projVal);
    }
    let overflowText = '—';
    let overflowCls = 'chip-muted';
    if (item.cap !== undefined && Number.isFinite(rawProjVal)) {
      if (rawProjVal > item.cap * 1.0001) {
        overflowText = `+${fmtInGameVal(rawProjVal - item.cap, item.isPct)} over cap`;
        overflowCls = 'chip-muted';
      } else if (baseVal >= item.cap) {
        overflowText = netSrc > 0 ? `At cap (+${netSrc} src)` : 'At cap';
      }
    } else if (item.key === 'crit_rate' && Number.isFinite(projVal) && projVal >= 100) {
      overflowText = `${fmtInGameVal(projVal / 100, false)}× multi-crit`;
      overflowCls = 'chip-add';
    } else if (item.isPct && Number.isFinite(projVal) && projVal > 100 && /chance|slay|double/i.test(item.label)) {
      overflowText = `+${fmtInGameVal(projVal - 100, true)} >100%`;
      overflowCls = 'chip-muted';
    }
    if (weeklyEventActive && (item.key === 'favour_xp' || item.key === 'festival_token')) {
      overflowText = overflowText === '—' ? 'Weekly Event: 2×' : `${overflowText} • Weekly 2×`;
      overflowCls = 'chip-add';
    }
    const tiers = {};
    for (const tier of TIER_ORDER) {
      let c = 0, d = 0;
      for (const sk of item.statKeys) {
        c += bucketCounts[sk]?.[tier] || 0;
        d += bucketDelta[sk]?.[tier] || 0;
      }
      if (c > 0 || d !== 0) tiers[tier] = { cur: c, delta: d };
    }
    const effMult = (Number.isFinite(baseVal) && baseVal > 0 && Number.isFinite(projVal)) ? (projVal / baseVal) : mult;
    return { ...item, baseStr, baseVal, curSrc, nextSrc, netSrc, tiers, effMult, projVal, rawProjVal, overflowText, overflowCls };
  };

  const renderStatBreakdown = r => {
    const bVals = savedBuckets[r.key] || {};
    const hasCustomBuckets = TIER_ORDER.some(t => (bVals[t] || '').trim() !== '');
    const parseB = (t, defVal) => {
      const raw = (bVals[t] || '').trim();
      if (!raw) return defVal;
      const v = parseInGameVal(raw);
      return Number.isFinite(v) ? v : defVal;
    };
    const bPrimary = parseB('Primary', Number.isFinite(r.baseVal) ? r.baseVal : 0);
    const bBonus = parseB('Bonus', 0);
    const bMult = parseB('Multiplier', 1);
    const bMast = parseB('Mastery', 0);
    const bApo = parseB('Apotheosis', 0);
    const bGem = parseB('Gemcraft', 0);
    const bTav = parseB('Taverncraft', 0);
    const bSoul = parseB('Soulcraft', 0);

    let calcHtml = '';
    if (hasCustomBuckets) {
      const s0 = bPrimary;
      const s1 = s0 * (1 + bBonus / 100);
      const s2 = s1 * (bMult > 0 ? bMult : 1);
      const s3 = s2 * (1 + bMast / 100);
      const s4 = s3 * (1 + bApo / 100);
      const s5 = s4 * (1 + bGem / 100);
      const s6 = s5 * (1 + bTav / 100);
      const s7 = s6 * (1 + bSoul / 100);
      const capped = r.cap !== undefined ? Math.min(r.cap, s7) : s7;
      const overflow = (r.cap !== undefined && s7 > r.cap) ? (s7 - r.cap) : 0;
      const overcapGain = (overflow > 0 && r.overcap) ? overflow * r.overcap.ratio : 0;
      const ocIsPct = r.overcap ? (r.overcap.bucket !== 'Multiplier' && !r.overcap.target.includes('Streak')) : true;
      const ocStr = r.overcap?.bucket === 'Multiplier' ? `${fmtInGameVal(overcapGain, false)}×` : `+${fmtInGameVal(overcapGain, ocIsPct)}`;
      calcHtml = `
        <div class="char-calc-steps">
          <span><strong>8-Bucket Calculation:</strong></span>
          <span>Primary <code>${fmtInGameVal(s0, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bBonus, true)}) = <code>${fmtInGameVal(s1, r.isPct)}</code></span>
          <span>× ${fmtInGameVal(bMult, false)}× = <code>${fmtInGameVal(s2, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bMast, true)}) = <code>${fmtInGameVal(s3, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bApo, true)}) = <code>${fmtInGameVal(s4, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bGem, true)}) = <code>${fmtInGameVal(s5, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bTav, true)}) = <code>${fmtInGameVal(s6, r.isPct)}</code></span>
          <span>× (1 + ${fmtInGameVal(bSoul, true)}) = <strong style="color:var(--accent-2);">${fmtInGameVal(s7, r.isPct)}</strong></span>
          ${r.cap !== undefined ? `<span>→ Capped: <strong style="color:var(--green);">${fmtInGameVal(capped, r.isPct)}</strong>${overflow > 0 ? ` <span class="chip chip-add">Overflow: +${fmtInGameVal(overflow, r.isPct)}</span>` : ''}</span>` : ''}
          ${overcapGain > 0 ? `<span class="chip chip-add">Overcap → ${ocStr} ${r.overcap.target} (${r.overcap.bucket})</span>` : ''}
        </div>`;
    } else {
      const overflow = (r.cap !== undefined && Number.isFinite(r.rawProjVal) && r.rawProjVal > r.cap) ? (r.rawProjVal - r.cap) : 0;
      const overcapGain = (overflow > 0 && r.overcap) ? overflow * r.overcap.ratio : 0;
      const ocIsPct = r.overcap ? (r.overcap.bucket !== 'Multiplier' && !r.overcap.target.includes('Streak')) : true;
      const ocStr = r.overcap?.bucket === 'Multiplier' ? `${fmtInGameVal(overcapGain, false)}×` : `+${fmtInGameVal(overcapGain, ocIsPct)}`;
      calcHtml = `
        <div class="char-calc-steps">
          <span><strong>Preset Projection:</strong></span>
          <span>Baseline <code>${escapeHtml(r.baseStr)}</code></span>
          <span>× Preset Factor <code>${r.effMult.toFixed(2)}×</code></span>
          <span>= <strong style="color:var(--accent-2);">${fmtInGameVal(r.rawProjVal, r.isPct)}</strong></span>
          ${r.cap !== undefined ? `<span>→ Capped: <strong style="color:var(--green);">${fmtInGameVal(r.projVal, r.isPct)}</strong></span>` : ''}
          ${overcapGain > 0 ? `<span class="chip chip-add">Overcap → ${ocStr} ${r.overcap.target} (${r.overcap.bucket})</span>` : ''}
          <span class="meta">(Enter in-game hover bucket values above for exact 8-bucket math)</span>
        </div>`;
    }

    const sysRows = SYSTEM_ORDER.map(sysName => {
      const cells = TIER_ORDER.map(tier => {
        const items = [];
        for (const sk of r.statKeys) {
          const list = statSystemSources[sk]?.[sysName]?.[tier];
          if (list) items.push(...list);
        }
        if (!items.length) return '<td class="meta">—</td>';
        const counts = {};
        items.forEach(n => { counts[n] = (counts[n] || 0) + 1; });
        const summary = Object.entries(counts).map(([n, c]) => c > 1 ? `${escapeHtml(n)} ×${c}` : escapeHtml(n)).join(', ');
        return `<td><span class="chip chip-muted" title="${summary}">${items.length} src</span> <span class="meta">${summary}</span></td>`;
      });
      const hasAny = TIER_ORDER.some(tier => r.statKeys.some(sk => (statSystemSources[sk]?.[sysName]?.[tier]?.length || 0) > 0));
      if (!hasAny) return '';
      return `<tr><td><strong>${sysName}</strong></td>${cells.join('')}</tr>`;
    }).filter(Boolean).join('');

    const capInfo = r.cap !== undefined ? `Capped at <strong>${r.cap}${r.isPct ? '%' : ''}</strong>.` : 'Uncapped.';
    const overcapInfo = r.overcap
      ? ` Values exceeding cap convert to <strong>${r.overcap.target} (${r.overcap.bucket})</strong> at <code>1:${r.overcap.ratio}</code>.`
      : '';

    return `
      <tr class="char-breakdown-row">
        <td colspan="6">
          <div class="char-breakdown-box">
            <div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:8px;align-items:center;">
              <div class="meta">${escapeHtml(r.desc || r.label)} ${capInfo}${overcapInfo}</div>
              <div class="meta">Formula: <code>Primary × (1 + Bonus%) × Multiplier × (1 + Mastery%) × (1 + Apotheosis%) × (1 + Gemcraft%) × (1 + Taverncraft%) × (1 + Soulcraft%)</code></div>
            </div>
            <div class="char-bucket-calc-grid">
              ${TIER_ORDER.map(tier => {
                const t = r.tiers[tier];
                const srcBadge = t ? `${t.cur}${t.delta ? (t.delta > 0 ? `+${t.delta}` : t.delta) : ''} src` : '0 src';
                const ph = tier === 'Multiplier' ? '1' : (tier === 'Primary' ? r.baseStr : '0%');
                return `
                  <div class="char-bucket-cell">
                    <label><span>${tier}</span><span>${srcBadge}</span></label>
                    <input type="text" class="char-bucket-input" data-stat="${r.key}" data-tier="${tier}" value="${escapeHtml(bVals[tier] || '')}" placeholder="${escapeHtml(ph)}" />
                  </div>`;
              }).join('')}
            </div>
            ${calcHtml}
            <div class="table-wrap">
              <table class="char-sys-table">
                <thead>
                  <tr>
                    <th>System</th>
                    ${TIER_ORDER.map(t => `<th>${t}</th>`).join('')}
                  </tr>
                </thead>
                <tbody>
                  ${sysRows || '<tr><td colspan="9" class="meta">No active Essence, Gem, Pet, Hero, Relic, Boon, or Apotheosis sources for this stat in current loadout.</td></tr>'}
                </tbody>
              </table>
            </div>
          </div>
        </td>
      </tr>`;
  };

  const collapsedPanels = (() => {
    try { return JSON.parse(localStorage.getItem('gaiadon_char_panels') || '{}'); } catch { return {}; }
  })();
  const renderSection = (panelId, title, items, subtitle = 'In-Game Panel → Live Preset Projection') => {
    const computed = items.map(calcStatRow);
    const isOpen = collapsedPanels[panelId] !== false;
    return `
      <details class="card char-panel-details" data-panel="${panelId}" ${isOpen ? 'open' : ''}>
        <summary class="char-panel-summary">
          <h2 style="margin:0;display:flex;align-items:center;"><span class="char-panel-chevron">▶</span>${title} <span class="count" style="margin-left:8px;">${items.length}</span></h2>
          <span class="meta">${subtitle}</span>
        </summary>
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>Stat</th>
                <th title="Editable baseline from your in-game Character panel (saved locally; Reset Baselines reloads live save)">In-Game Baseline</th>
                <th title="Active source counts per multiplicative bucket (Essences, Gems, Relics, Apotheosis, Pets, Heroes, Boons)">8-Bucket Sources (Active → Next)</th>
                <th title="Total active sources across all 8 buckets and projected multiplier for the selected preset">Preset Sources (Cur → Next)</th>
                <th title="Estimated in-game stat value after applying the selected preset swaps">Projected Value</th>
                <th title="Excess above stat cap, Multi-Crit tiers (&gt;100% Crit Rate), or Weekly Event 2× bonus">Overflow / Multi-Tier</th>
              </tr>
            </thead>
            <tbody>
              ${computed.map(r => {
                const isUp = r.effMult > 1.005 || (r.netSrc > 0 && r.effMult >= 1);
                const isDown = r.effMult < 0.995 || r.netSrc < 0;
                const cls = isUp ? 'chip-add' : (isDown ? 'chip-drop' : 'chip-muted');
                const multBadge = r.effMult > 1.005
                  ? `~${r.effMult >= 100 ? Math.round(r.effMult).toLocaleString() : r.effMult.toFixed(2)}×`
                  : (r.effMult < 0.995 ? `${r.effMult.toFixed(2)}×` : (r.cap && r.baseVal >= r.cap ? 'Capped' : '1.00×'));
                const srcStr = r.netSrc === 0
                  ? `${r.curSrc} (${multBadge})`
                  : `${r.curSrc}→${r.nextSrc} (${r.netSrc > 0 ? '+' : ''}${r.netSrc}, ${multBadge})`;
                const tierBadges = TIER_ORDER
                  .filter(tier => r.tiers[tier])
                  .map(tier => {
                    const t = r.tiers[tier];
                    const tCls = t.delta > 0 ? 'chip-add' : (t.delta < 0 ? 'chip-drop' : 'chip-muted');
                    const next = Math.max(0, t.cur + t.delta);
                    const dStr = t.delta !== 0 ? `→${next} (${t.delta > 0 ? '+' : ''}${t.delta})` : '';
                    return `<span class="chip ${tCls}" title="${tier} bucket: ${t.cur} active${t.delta ? `, ${t.delta > 0 ? '+' : ''}${t.delta} from preset` : ''}">${tier}: ${t.cur}${dStr}</span>`;
                  }).join(' ') || '<span class="meta">—</span>';
                const capTag = r.cap !== undefined ? ` <span class="meta" style="font-size:0.72rem;">(Cap ${r.cap}${r.isPct ? '%' : ''})</span>` : '';
                const overcapTag = r.overcap ? ` <span class="meta" style="font-size:0.7rem;" title="Overcap converts to ${r.overcap.target} (${r.overcap.bucket}) at 1:${r.overcap.ratio}">↪ ${r.overcap.target}</span>` : '';
                const isExp = !!expandedStats[r.key];
                return `<tr>
                  <td>
                    <button type="button" class="char-expand-btn ${isExp ? 'active' : ''}" data-stat="${r.key}" title="Toggle in-game 8-bucket breakdown &amp; calculation">${isExp ? '▾' : '▸'}</button>
                    <strong>${r.label}</strong>${capTag}${overcapTag}
                  </td>
                  <td><input type="text" class="char-base-input" data-key="${r.key}" value="${escapeHtml(r.baseStr)}" style="width:120px;padding:4px 8px;font-size:0.84rem;font-variant-numeric:tabular-nums;" /></td>
                  <td><div class="chip-list" style="gap:4px;">${tierBadges}</div></td>
                  <td><span class="chip ${cls}">${srcStr}</span></td>
                  <td><strong style="color:${isUp ? 'var(--green)' : (isDown ? 'var(--red)' : 'var(--text)')};font-variant-numeric:tabular-nums;">${fmtInGameVal(r.projVal, r.isPct)}</strong></td>
                  <td>${r.overflowText === '—' ? '<span class="meta">—</span>' : `<span class="chip ${r.overflowCls}" title="Uncapped: ${fmtInGameVal(r.rawProjVal, r.isPct)}">${r.overflowText}</span>`}</td>
                </tr>${isExp ? renderStatBreakdown(r) : ''}`;
              }).join('')}
            </tbody>
          </table>
        </div>
      </details>`;
  };

  const prog = S.progression || {};
  const fameLvl = prog.fame_level || 1;
  const fameTitle = FAME_TITLES[fameLvl] || `Fame ${fameLvl}`;
  const activeHeroes = S.current_loadout?.heroes_active || [];
  const activePetsCount = S.current_loadout?.pets_active?.length || 0;
  const totalStatsCount = Object.values(CHARACTER_BASELINE_DEFAULT).reduce((acc, arr) => acc + arr.length, 0);
  const hiFloor = prog.celestium_tower?.highest_cleared_floor || prog.celestium_tower?.current_floor || 0;
  const paragonLvl = S.apotheosis?.paragon_level || 0;
  const curMaxParagon = 5 + Math.floor(hiFloor / 200);
  const curMaxApo = 75 + 15 * paragonLvl;
  const curMaxTrans = 50 + 6 * (prog.apotheosis_lvl || 0);
  const curMaxAsc = 30 * ((prog.transcendence_lvl || 0) + 1);
  const maxDiscLvl = 50 + 15 * paragonLvl;
  const discs = S.apotheosis?.disciplines || {};
  const discSummary = [['0', 'Berserker'], ['1', 'Elementalist'], ['2', 'Pioneer'], ['3', 'Druid']]
    .map(([id, nm]) => `${nm} ${discs[id]?.level?.level ?? 0}/${maxDiscLvl}`)
    .join(' • ');
  const charInfoCardHtml = `
    <div class="card char-info-card">
      <h2>Character Info <span class="count">In-Game Profile • ${totalStatsCount} Tracked Stats</span></h2>
      <div class="char-info-grid">
        <div class="char-info-box">
          <div class="char-info-label">Fame Rank &amp; Title</div>
          <div class="char-info-val" style="color:var(--accent);">Lv. ${fameLvl}/24 — ${escapeHtml(fameTitle)}</div>
          <div class="meta">Ascension ${(prog.ascension_lvl || 0).toLocaleString()}/${curMaxAsc.toLocaleString()} • Transcendence ${(prog.transcendence_lvl || 0).toLocaleString()}/${curMaxTrans.toLocaleString()} • Apotheosis ${(prog.apotheosis_lvl || 0).toLocaleString()}/${curMaxApo.toLocaleString()} • Paragon ${paragonLvl}/${curMaxParagon}</div>
          <div class="meta">${discSummary}</div>
        </div>
        <div class="char-info-box">
          <div class="char-info-label">Active Heroes (${activeHeroes.length}/8)</div>
          <div class="chip-list" style="gap:4px;margin-top:4px;">
            ${activeHeroes.map(h => {
              const info = S.owned_inventory?.heroes_collected?.[h.id];
              const corr = info?.corruption ? ` • Corr ${info.corruption}` : '';
              return `<span class="chip chip-muted">${fmtRarityHtml(h.name, h.rarity ?? info?.rarity ?? 0)} (R${h.rarity ?? info?.rarity ?? 0}${corr})</span>`;
            }).join('') || '<span class="meta">None equipped</span>'}
          </div>
        </div>
        <div class="char-info-box">
          <div class="char-info-label">World &amp; Celestium</div>
          <div class="char-info-val">WT ${prog.world_tier || 0} • ${escapeHtml(MAP_NAMES[prog.map_id] || `Map ${prog.map_id || '?'}`)}</div>
          <div class="meta">Divinity Lv.${prog.divinity_01?.level || 0}/${({ 0: 100, 1: 200, 2: 300, 3: 400, 4: 500, 5: 600, 6: 800, 7: 1000, 8: 1200 })[prog.divinity_01?.rank ?? 0] || 600} (Rank ${prog.divinity_01?.rank || 0}/5) • Floor ${(prog.celestium_tower?.current_floor || 0).toLocaleString()}/2,400 (Best ${(prog.celestium_tower?.highest_cleared_floor || 0).toLocaleString()}, Favour ${prog.celestium_tower?.favour_level || 0}/40)</div>
        </div>
      </div>
      <div class="char-formula-bar">
        <strong>In-Game Stat Calculation:</strong>
        <code>Uncapped = Primary × (1 + Bonus%) × Multiplier × (1 + Mastery%) × (1 + Apotheosis%) × (1 + Gemcraft%) × (1 + Taverncraft%) × (1 + Soulcraft%)</code>
        • Click <strong>▸</strong> on any stat row below to inspect its <strong>per-system breakdown</strong>, <strong>cap/overcap</strong>, and <strong>8-bucket calculator</strong>.
      </div>
    </div>
  `;

  document.getElementById('app-content').innerHTML = `
    ${renderReadinessPanel(selectedConditions)}
    ${renderPresetBoxHtml(
      `<div style="display:flex;gap:8px;align-items:center;">
        <span class="meta">Projected DPS Gain: <strong style="color:var(--accent);">${dpsGain.isOptimal ? '1.0× (Optimal)' : `~${dpsGain.mult >= 100 ? Math.round(dpsGain.mult).toLocaleString() : dpsGain.mult.toFixed(1)}×`}</strong></span>
        <button class="btn btn-secondary" id="btn-reset-char-stats" title="Restore default in-game baseline stats &amp; bucket inputs" style="padding:5px 10px;font-size:0.78rem;">Reset Baselines</button>
      </div>`
    )}
    ${charInfoCardHtml}
    <div>
      ${renderSection('offense', 'Offense', CHARACTER_BASELINE_DEFAULT.offense)}
    </div>
    <div style="margin-top:16px;">
      ${renderSection('defense', 'Defense', CHARACTER_BASELINE_DEFAULT.defense)}
    </div>
    <div style="margin-top:16px;">
      ${renderSection('celestium', 'Celestium', CHARACTER_BASELINE_DEFAULT.celestium, `Floor ${(S.progression.celestium_tower?.current_floor || 0).toLocaleString()} • Best ${(S.progression.celestium_tower?.highest_cleared_floor || 0).toLocaleString()} • Favour ${S.progression.celestium_tower?.favour_level || 0}/40`)}
    </div>
    <div style="margin-top:16px;">
      ${renderSection('utility', 'Utility & Progression', CHARACTER_BASELINE_DEFAULT.utility)}
    </div>
    <div style="margin-top:16px;">
      ${renderSection('pets', 'Pets', CHARACTER_BASELINE_DEFAULT.pets, `${activePetsCount}/14 Active Pets • Pet Stats &amp; Drop Multipliers`)}
    </div>
  `;

  bindPresetBoxEvents(renderCharacter);
  document.querySelectorAll('.char-panel-details').forEach(det => {
    det.addEventListener('toggle', () => {
      const next = (() => { try { return JSON.parse(localStorage.getItem('gaiadon_char_panels') || '{}'); } catch { return {}; } })();
      next[det.dataset.panel] = det.open;
      localStorage.setItem('gaiadon_char_panels', JSON.stringify(next));
    });
  });
  document.querySelectorAll('.char-expand-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      const next = (() => { try { return JSON.parse(localStorage.getItem('gaiadon_char_expanded') || '{}'); } catch { return {}; } })();
      next[btn.dataset.stat] = !next[btn.dataset.stat];
      localStorage.setItem('gaiadon_char_expanded', JSON.stringify(next));
      renderCharacter();
    });
  });
  document.querySelectorAll('.char-bucket-input').forEach(inp => {
    inp.addEventListener('change', () => {
      const next = (() => { try { return JSON.parse(localStorage.getItem('gaiadon_char_buckets') || '{}'); } catch { return {}; } })();
      if (!next[inp.dataset.stat]) next[inp.dataset.stat] = {};
      next[inp.dataset.stat][inp.dataset.tier] = inp.value.trim();
      localStorage.setItem('gaiadon_char_buckets', JSON.stringify(next));
      renderCharacter();
    });
  });
  document.querySelectorAll('.char-base-input').forEach(inp => {
    inp.addEventListener('change', () => {
      const next = (() => { try { return JSON.parse(localStorage.getItem('gaiadon_char_stats') || '{}'); } catch { return {}; } })();
      next[inp.dataset.key] = inp.value.trim();
      localStorage.setItem('gaiadon_char_stats', JSON.stringify(next));
      renderCharacter();
    });
  });
  document.getElementById('btn-reset-char-stats').addEventListener('click', async () => {
    localStorage.removeItem('gaiadon_char_stats');
    localStorage.removeItem('gaiadon_char_buckets');
    try {
      const res = await fetch('/api/reload');
      const data = await res.json();
      if (data?.ok && data.summary) {
        S = data.summary;
        recomputeSets();
        initHeader();
      }
    } catch {}
    renderCharacter();
  });
}

function renderFarmFloor() {
  const ct = S.progression.celestium_tower || {};
  const curFloor = ct.current_floor || 0;
  const hiFloor = ct.highest_cleared_floor || curFloor;
  const favLvl = ct.favour_level || 0;
  const kpm = ct.kpm || 0;
  const empLvl = S.trials_boons?.empower?.level || 0;
  const empMult = (1.5 + 0.5 * empLvl).toFixed(1);

  const pureOpt = computeOptimalFarmFloor(new Set(['favour_xp']), buildStance);
  const hybridOpt = computeOptimalFarmFloor(new Set(['favour_xp', 'divinity_dps']), buildStance);

  const renderBpCard = (title, opt, desc) => `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <h2 style="margin:0;">${title}</h2>
          <div class="meta">${desc}</div>
        </div>
        <span class="badge keep" title="Maximizes Base Favour XP × Boon Multiplier × KPS across survivable 50-floor breakpoints (Divinity Atk Spd cap 8.0/s + 0.8s wave-spawn delay)">Best: Floor ${opt.best.fl.toLocaleString()}</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Step</th>
              <th>Floor</th>
              <th>Base XP</th>
              <th>Favour Bonus</th>
              <th>KPS (KPM)</th>
              <th>XP / sec</th>
              <th>Survivability</th>
              <th>vs Best</th>
            </tr>
          </thead>
          <tbody>
            ${opt.breakpoints.map(bp => {
              const lbl = bp.step === 0 ? 'BEST' : (bp.step > 0 ? `+${bp.step}` : `${bp.step}`);
              const pctStr = bp.step === 0 ? '0%' : `${bp.pctVsBest >= 0 ? '+' : ''}${bp.pctVsBest.toFixed(1)}%`;
              const badgeCls = bp.step === 0 ? 'keep' : (!bp.survives ? 'drop' : 'bucket');
              return `<tr>
                <td><span class="badge ${badgeCls}">${lbl}</span></td>
                <td><strong>F${bp.fl.toLocaleString()}</strong></td>
                <td>${bp.baseXp}</td>
                <td>+${Math.round(opt.favourBonusPct)}%${weeklyEventActive ? ' ×2' : ''}</td>
                <td>${bp.kps.toFixed(2)} (${Math.round(bp.kps * 60)} KPM)</td>
                <td><strong style="color:${bp.step === 0 ? 'var(--green)' : (!bp.survives ? 'var(--red)' : 'var(--text)')};">${bp.xpPerSec.toFixed(0)}</strong></td>
                <td><span class="chip ${bp.survives ? (bp.survRatio >= 1.25 ? 'chip-add' : 'chip-muted') : 'chip-drop'}">${bp.survLabel}</span></td>
                <td class="meta">${pctStr}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;

  const modeRows = ['survivability', 'balanced', 'glass_cannon'].map(st => {
    const p = computeOptimalFarmFloor(new Set(['favour_xp']), st);
    const h = computeOptimalFarmFloor(new Set(['favour_xp', 'divinity_dps']), st);
    const label = st === 'survivability' ? 'Survivability' : (st === 'balanced' ? 'Balanced' : 'Glass Cannon');
    return `<tr>
      <td><strong>${label}${st === buildStance ? ' ★' : ''}</strong></td>
      <td><strong>F${p.best.fl.toLocaleString()}</strong> (${p.best.xpPerSec.toFixed(0)} XP/s • ${p.best.kps.toFixed(2)} KPS • ${p.best.survLabel})</td>
      <td><strong>F${h.best.fl.toLocaleString()}</strong> (${h.best.xpPerSec.toFixed(0)} XP/s • ${h.best.kps.toFixed(2)} KPS • ${h.best.survLabel})</td>
    </tr>`;
  }).join('');

  document.getElementById('app-content').innerHTML = `
    <div class="alert-banner" style="margin-bottom:14px;">
      <strong>Live Celestium Anchor:</strong>
      Floor <strong>${curFloor.toLocaleString()}</strong> (Best <strong>${hiFloor.toLocaleString()}</strong>) •
      <strong>${kpm} KPM</strong> (${(kpm / 60).toFixed(2)} KPS) •
      Favour <strong>${favLvl}/40</strong> •
      Empowered Strength <strong>${empMult}×</strong> •
      Divinity Atk Spd Cap <strong>8.0/s</strong> (+0.8s wave-spawn delay → ~161 KPM 1-shot cap).
    </div>
    <div class="step-box" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;">
        <div style="display:flex;flex-wrap:wrap;align-items:center;gap:10px;">
          <div class="step-num" style="margin:0 4px 0 0;">Farm Floor Controls</div>
          <div class="stance-toggle">
            <span class="meta" style="padding:0 6px;font-size:0.75rem;">Mode:</span>
            <button class="stance-btn ${buildStance === 'survivability' ? 'active' : ''}" data-stance="survivability">Survivability</button>
            <button class="stance-btn ${buildStance === 'balanced' ? 'active' : ''}" data-stance="balanced">Balanced</button>
            <button class="stance-btn ${buildStance === 'glass_cannon' ? 'active' : ''}" data-stance="glass_cannon">Glass Cannon</button>
          </div>
          <label class="preset-pill ${weeklyEventActive ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;" title="Simulates Weekly Event Mothership Buff 04 (2× Favour XP)">
            <input type="checkbox" id="chk-farm-weekly" ${weeklyEventActive ? 'checked' : ''} />
            <span>Weekly Event (2×)</span>
          </label>
        </div>
        <span class="meta">Breakpoints: ±1 around Best 50-floor step</span>
      </div>
    </div>
    <div class="grid">
      ${renderBpCard('Max Favour XP (Pure)', pureOpt, 'Sacred Devotion + 4 Curses • Maximum Favour XP/sec')}
      ${renderBpCard('Max Favour XP + Divinity DPS', hybridOpt, 'Sacred Devotion + Divinity Attack/Crit • Higher floor push')}
    </div>
    <div class="card" style="margin-top:16px;">
      <h2 style="margin-top:0;">All Modes Comparison</h2>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Mode</th>
              <th>Max Favour XP (Pure)</th>
              <th>Max Favour XP + Divinity DPS</th>
            </tr>
          </thead>
          <tbody>${modeRows}</tbody>
        </table>
      </div>
    </div>
  `;

  document.querySelectorAll('.stance-btn[data-stance]').forEach(btn => {
    btn.addEventListener('click', () => {
      buildStance = btn.dataset.stance;
      localStorage.setItem('gaiadon_stance', buildStance);
      renderFarmFloor();
    });
  });
  document.getElementById('chk-farm-weekly').addEventListener('change', e => {
    saveWeeklyEvent(e.target.checked);
    renderFarmFloor();
  });
}

function renderUpgrades() {
  const rows = computeMultiConditionRows(selectedConditions);
  const upg = rows.upgradeSummary || {};
  const list = upg.upgradePriorities || [];
  const rolls = upg.perRelicRollsHtml || upg.perRelicRolls || [];
  const petUpg = upg.petUpgrades || [];
  const heroUpg = upg.heroUpgrades || [];
  const gemUpg = upg.gemUpgrades || [];
  const ownedFrags = upg.ownedFrags || 0;
  const craftable = (S.crafting_status?.craftable_gems || []).filter(g => !g.owned);

  const allPetsCol = Object.values(S.owned_inventory?.pets_collected || {});
  const petsNeedCorr = allPetsCol.filter(p => (p.corruption || 0) < 650).length;
  const petsNeedLvl = allPetsCol.filter(p => (p.level || 0) < 200 || (p.rarity || 0) < 5).length;
  const allHeroesCol = Object.values(S.owned_inventory?.heroes_collected || {});
  const heroesNeedCorr = allHeroesCol.filter(h => (h.corruption || 0) < 650).length;

  const { bucketCounts = {}, bucketDelta = {} } = rows.statSummary || {};
  const BUCKET_META = [
    ['Primary', 'Base stats: Relics, Heroes, Trials Boons, Achievements'],
    ['Bonus', 'Additive %: Essences, Pets, Medallions, Equipment'],
    ['Multiplier', 'Direct ×: Multiplier Essences (Aegaryn, Valhalla), Pets'],
    ['Mastery', 'Mastery %: Khael\'dar Fury, Legacy Gems, Pet Overcaps'],
    ['Apotheosis', `Apotheosis Trees (Paragon ${S.apotheosis?.paragon_level || 0} • ${S.apotheosis?.unspent_points || 0} unspent)`],
    ['Gemcraft', 'Gemcraft %: Myrralin Power, Pets 157/164/167/168, Gem Levels'],
    ['Taverncraft', 'Taverncraft %: Tavern / Hero & Mastery synergies'],
    ['Soulcraft', 'Soulcraft %: Relic Affixes/Suffixes & Soulcraft Gems']
  ];
  const bucketRowsHtml = BUCKET_META.map(([tier, desc]) => {
    let cur = 0, delta = 0;
    for (const sMap of Object.values(bucketCounts)) cur += sMap[tier] || 0;
    for (const dMap of Object.values(bucketDelta)) delta += dMap[tier] || 0;
    const next = Math.max(0, cur + delta);
    const cls = delta > 0 ? 'chip-add' : (delta < 0 ? 'chip-drop' : 'chip-muted');
    return `<tr>
      <td><strong>${tier}</strong></td>
      <td>${cur}</td>
      <td><span class="chip ${cls}">${cur} → ${next} (${delta > 0 ? '+' : ''}${delta})</span></td>
      <td class="meta">${desc}</td>
    </tr>`;
  }).join('');

  document.getElementById('app-content').innerHTML = `
    ${renderPresetBoxHtml(
      `<div class="meta">Owned Relic Fragments: <strong style="color:var(--accent);">${ownedFrags.toLocaleString()}</strong> • Floor Gate: <strong>Best F${(upg.hiCleared || 0).toLocaleString()}</strong> → ${(upg.possibleTier || 14) >= 14 && (upg.possibleFloor || 2400) >= 2400 ? 'Max <strong>T14 / F2,400</strong>' : `Reachable <strong>T${upg.possibleTier || 14} / F${(upg.possibleFloor || 2400).toLocaleString()}</strong> (Max <strong>T14 / F2,400</strong>)`}</div>`
    )}
    <div class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;">8-Bucket Upgrade Coverage <span class="count">attribute.gd</span></h2>
        <span class="meta">Total active sources &amp; projected changes across all 8 multiplicative buckets</span>
      </div>
      <div class="table-wrap">
        <table>
          <thead><tr><th>Bucket</th><th>Current Sources</th><th>Projected (Preset + Mode)</th><th>Upgrade Levers</th></tr></thead>
          <tbody>${bucketRowsHtml}</tbody>
        </table>
      </div>
    </div>
    <div class="card" style="margin-bottom:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <h2 style="margin:0;">Relic Upgrade Progress <span class="count">${list.length} Top-12 relic(s)</span></h2>
        <span class="meta">Tier: 30×tier² • Floor: floor(f×0.5) • Rarity: Kills</span>
      </div>
      ${list.length ? `
        <div class="table-wrap">
          <table>
            <thead>
              <tr>
                <th>#</th>
                <th>Relic</th>
                <th>Current</th>
                <th>Upgrade Steps &amp; Locks</th>
                <th>Fragment Cost</th>
              </tr>
            </thead>
            <tbody>
              ${list.map((x, i) => `<tr>
                <td><span class="badge bucket">#${i + 1}</span></td>
                <td><strong>${fmtRelicHtml(x.r)}</strong></td>
                <td class="meta">R${x.r.rarity} • T${x.r.tier} • F${x.r.floor}</td>
                <td><div class="chip-list">${x.needs.filter(n => !n.startsWith('Total:')).map(n => `<span class="chip ${n.includes('LOCKED') ? 'chip-drop' : 'chip-add'}">${escapeHtml(n)}</span>`).join('')}</div></td>
                <td><strong>${x.fragCost > 0 ? x.fragCost.toLocaleString() : '0'}</strong></td>
              </tr>`).join('')}
            </tbody>
          </table>
        </div>` : '<p class="meta">All Top 12 Relics are maxed for the selected Projection mode.</p>'}
    </div>
    <div class="grid" style="margin-bottom:16px;">
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h2 style="margin:0;">Pets Leveling &amp; Corruption <span class="count">${petUpg.length} in Top 14</span></h2>
          <span class="meta">${allPetsCol.length ? `${petsNeedLvl} &lt;T5/Lvl200 • ${petsNeedCorr} &lt;Corr 650` : 'Reload Live Save for full pet data'}</span>
        </div>
        ${petUpg.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Pet</th><th>Status</th><th>Needed Upgrades</th></tr></thead>
              <tbody>
                ${petUpg.map(p => {
                  const needs = [];
                  if (p.unowned) needs.push('Unlock Pet');
                  else {
                    if (p.rarity < 5) needs.push(`Tier T${p.rarity}→T5`);
                    if (p.level < 200) needs.push(`Lvl ${p.level}→200`);
                    if (p.corruption < 650) needs.push(`Corr ${p.corruption}→650`);
                  }
                  return `<tr>
                    <td><strong>${fmtRarityHtml(p.name, p.rarity, true)}</strong></td>
                    <td><span class="badge ${p.active ? 'keep' : 'equip'}">${p.active ? 'ACTIVE' : (p.unowned ? 'UNOWNED' : 'BAG')}</span></td>
                    <td><div class="chip-list">${needs.map(n => `<span class="chip chip-add">${n}</span>`).join('')}</div></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>` : '<p class="meta">All Top 14 Pets are at T5 • Lvl 200 • Corruption 650.</p>'}
      </div>
      <div class="card">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <h2 style="margin:0;">Heroes Rarity &amp; Corruption <span class="count">${heroUpg.length} in Top 8</span></h2>
          <span class="meta">${allHeroesCol.length ? `${heroesNeedCorr}/${allHeroesCol.length} &lt;Corr 650` : 'Reload Live Save for full hero data'}</span>
        </div>
        ${heroUpg.length ? `
          <div class="table-wrap">
            <table>
              <thead><tr><th>Hero</th><th>Status</th><th>Needed Upgrades</th></tr></thead>
              <tbody>
                ${heroUpg.map(h => {
                  const needs = [];
                  const maxR = h.maxRarity ?? 4;
                  if (h.unowned) needs.push('Unlock Hero');
                  else {
                    if (h.rarity < maxR) needs.push(`Rarity R${h.rarity}→R${maxR}`);
                    if (h.corruption < 650) needs.push(`Corr ${h.corruption}→650`);
                  }
                  return `<tr>
                    <td><strong>${fmtRarityHtml(h.name, h.rarity)}</strong></td>
                    <td><span class="badge ${h.active ? 'keep' : 'equip'}">${h.active ? 'ACTIVE' : (h.unowned ? 'UNOWNED' : 'BAG')}</span></td>
                    <td><div class="chip-list">${needs.map(n => `<span class="chip chip-add">${n}</span>`).join('')}</div></td>
                  </tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>` : '<p class="meta">All Top 8 Heroes are at their current max in-game Rarity • Corruption 650.</p>'}
      </div>
    </div>
    <div class="grid">
      <div class="card">
        <h2>Proposed Relic Affix/Suffix Rolls <span class="count">${(upg.totalRollFrags || 0).toLocaleString()} frags</span></h2>
        ${rolls.length
          ? `<div class="chip-list">${rolls.map(x => `<span class="chip chip-add">${upg.perRelicRollsHtml ? x : escapeHtml(x)}</span>`).join('')}</div>`
          : '<p class="meta">All Top 12 Relics already have optimal legal Affixes &amp; Suffixes.</p>'}
      </div>
      <div class="card">
        <h2>Gems Leveling &amp; Crafting <span class="count">${gemUpg.length} Top-12 • ${craftable.length} unowned</span></h2>
        ${gemUpg.length
          ? `<div class="chip-list" style="margin-bottom:8px;">${gemUpg.map(g => `<span class="chip ${g.craftable && !g.can_craft_now ? 'chip-muted' : 'chip-add'}">${fmtRarityHtml(g.name, g.rarity)} (${g.craftable ? (g.can_craft_now ? 'CRAFT READY' : 'NEED PREREQ') : `Lvl ${g.level} R${g.rarity}`})</span>`).join('')}</div>`
          : '<p class="meta">All Top 12 Gems are owned and leveled.</p>'}
        ${craftable.length
          ? `<div class="sub-header"><span class="badge bucket">All Unowned Craftable (${craftable.length})</span></div><div class="chip-list">${craftable.map(g => `<span class="chip ${g.can_craft_now ? 'chip-add' : 'chip-muted'}">${escapeHtml(g.name)} (${g.can_craft_now ? 'READY' : 'NEED PREREQ'})</span>`).join('')}</div>`
          : ''}
      </div>
    </div>
  `;

  bindPresetBoxEvents(renderUpgrades);
}

function renderGuide() {
  const p = S.progression || {};
  const ct = p.celestium_tower || {};
  const hiFloor = ct.highest_cleared_floor || ct.current_floor || 0;
  const paragonLvl = S.apotheosis?.paragon_level || 0;
  const curMaxParagon = 5 + Math.floor(hiFloor / 200);
  const curMaxApo = 75 + 15 * paragonLvl;
  const curMaxDisc = 50 + 15 * paragonLvl;
  const curMaxTrans = 50 + 6 * (p.apotheosis_lvl || 0);
  const curMaxAsc = 30 * ((p.transcendence_lvl || 0) + 1);
  const empLvl = S.trials_boons?.empower?.level || 0;
  const empMult = (1.5 + 0.5 * empLvl).toFixed(1);

  document.getElementById('app-content').innerHTML = `
    <div class="alert-banner" style="margin-bottom:16px;">
      <strong>How to Use This Hub:</strong>
      1) Pick your goal &amp; stance (<strong>Survivability / Balanced / Glass Cannon</strong>) in <strong>Optimization Sheet</strong> →
      2) Check fragment costs &amp; relic rolls in <strong>Upgrade Progress</strong> →
      3) Pick your Celestium floor in <strong>Optimal Farm Floor</strong> →
      4) Inspect exact 8-bucket math &amp; overcaps in <strong>Character Stats</strong>.
    </div>

    <div class="grid" style="margin-bottom:16px;">
      <div class="card">
        <h2>1. The 8-Bucket Stat System <span class="count">Attribute.gd</span></h2>
        <div class="char-formula-bar" style="margin:0 0 12px 0;">
          <code>Total = Primary × (1 + Bonus%) × Multiplier × (1 + Mastery%) × (1 + Apotheosis%) × (1 + Gemcraft%) × (1 + Taverncraft%) × (1 + Soulcraft%)</code>
        </div>
        <p class="meta" style="margin-top:0;">Every bucket multiplies the others. Adding +100% to an empty bucket gives <strong>2.0×</strong> total, whereas adding +100% to a bucket already at 1,000% only gives <strong>~1.09×</strong>.</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>#</th><th>Bucket</th><th>Primary Sources</th></tr></thead>
            <tbody>
              <tr><td>1</td><td><strong>Primary</strong></td><td class="meta">Base stats, Relics, Heroes, Trials Boons, Achievements</td></tr>
              <tr><td>2</td><td><strong>Bonus</strong></td><td class="meta">Essences, Pets, Medallions, Equipment</td></tr>
              <tr><td>3</td><td><strong>Multiplier</strong></td><td class="meta">Multiplier Essences (Aegaryn, Valhalla), Pets, Divinity DR Overcap</td></tr>
              <tr><td>4</td><td><strong>Mastery</strong></td><td class="meta">Khael'dar Fury, Legacy Gems, Pet Overcaps (Atk Spd / Enemy HP)</td></tr>
              <tr><td>5</td><td><strong>Apotheosis</strong></td><td class="meta">Berserker, Elementalist, Pioneer, Druid skill trees</td></tr>
              <tr><td>6</td><td><strong>Gemcraft</strong></td><td class="meta">Myrralin Power, Gemcraft Pets (157/164/167/168), Gem Levels</td></tr>
              <tr><td>7</td><td><strong>Taverncraft</strong></td><td class="meta">Tavern / Hero &amp; Mastery synergies</td></tr>
              <tr><td>8</td><td><strong>Soulcraft</strong></td><td class="meta">Relic Affixes/Suffixes &amp; Soulcraft Gems (Primal Convergence, etc.)</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2>2. Caps &amp; Overcap Conversions <span class="count">constants.gd</span></h2>
        <p class="meta" style="margin-top:0;">Several capped stats convert excess points directly into another stat instead of wasting them:</p>
        <div class="table-wrap">
          <table>
            <thead><tr><th>Stat</th><th>Cap</th><th>Overcap Target</th><th>Ratio</th></tr></thead>
            <tbody>
              <tr><td><strong>Attack Speed</strong></td><td>11/s</td><td>Attack (Mastery)</td><td class="meta">+100% per 1/s</td></tr>
              <tr><td><strong>Enemy HP Reduction</strong></td><td>50%</td><td>Attack (Mastery)</td><td class="meta">+0.8% per 1%</td></tr>
              <tr><td><strong>Gold Crit Rate</strong></td><td>30%</td><td>Pet Card Quantity (Bonus)</td><td class="meta">+2.5 per 1%</td></tr>
              <tr><td><strong>Champion Chance</strong></td><td>10%</td><td>Incursion Titan Streak Reduc.</td><td class="meta">0.05 per 1%</td></tr>
              <tr><td><strong>Divinity Dmg Reduction</strong></td><td>60%</td><td>Divinity HP (Multiplier)</td><td class="meta">+0.01× per 1%</td></tr>
            </tbody>
          </table>
        </div>
        <div class="sub-section" style="margin-top:12px;">
          <div class="sub-header"><span class="badge bucket">Multi-Crit (Crit Rate &gt; 100%)</span></div>
          <p class="meta" style="margin:4px 0 0 0;">Above 100% Crit Rate, every 100% guarantees an extra crit hit multiplier per attack (<code>floor(Crit / 100)</code> guaranteed + remainder chance for <code>+1</code>).</p>
        </div>
      </div>
    </div>

    <div class="grid" style="margin-bottom:16px;">
      <div class="card">
        <h2>3. Progression Chain &amp; Live Caps <span class="count">Your Save</span></h2>
        <div class="table-wrap">
          <table>
            <thead><tr><th>System</th><th>In-Game Cap Formula</th><th>Your Current</th><th>Abs. Max</th></tr></thead>
            <tbody>
              <tr><td><strong>Paragon</strong></td><td class="meta">5 + floor(Best Trial Floor / 200)</td><td><strong>${paragonLvl} / ${curMaxParagon}</strong></td><td class="meta">17 (F2,400)</td></tr>
              <tr><td><strong>Apotheosis</strong></td><td class="meta">75 + 15 × Paragon</td><td><strong>${p.apotheosis_lvl || 0} / ${curMaxApo}</strong></td><td class="meta">330</td></tr>
              <tr><td><strong>Disciplines (4)</strong></td><td class="meta">50 + 15 × Paragon</td><td><strong>Max ${curMaxDisc}</strong></td><td class="meta">305</td></tr>
              <tr><td><strong>Transcendence</strong></td><td class="meta">50 + 6 × Apotheosis</td><td><strong>${(p.transcendence_lvl || 0).toLocaleString()} / ${curMaxTrans.toLocaleString()}</strong></td><td class="meta">2,030</td></tr>
              <tr><td><strong>Ascension</strong></td><td class="meta">30 × (Transcendence + 1)</td><td><strong>${(p.ascension_lvl || 0).toLocaleString()} / ${curMaxAsc.toLocaleString()}</strong></td><td class="meta">60,930 (at T2,030)</td></tr>
            </tbody>
          </table>
        </div>
      </div>

      <div class="card">
        <h2>4. Celestium Trials &amp; Optimal Floor <span class="count">Celestium.gd</span></h2>
        <ul class="slot-list">
          <li class="slot-item"><div><strong>Zarethion (Divinity 01)</strong><div class="meta">Rank 4 Virtue max Lv.500 • Rank 5 Dominion max Lv.600 • Atk Spd cap 8.0/s • DR cap 60%</div></div><span class="badge keep">Lv.${p.divinity_01?.level || 0} R${p.divinity_01?.rank || 0}</span></li>
          <li class="slot-item"><div><strong>Favour &amp; Boons</strong><div class="meta">3 Boon pts per Favour level (max Lv.40 = 120 pts) • Base XP = 1 + floor(Floor / 50)</div></div><span class="badge bucket">Favour ${ct.favour_level || 0}/40</span></li>
          <li class="slot-item"><div><strong>Empowered Boons</strong><div class="meta">Multiplies Boon stats &amp; Curse penalties by 1.5 + 0.5 × Empower Lv (max Lv.50 = 26.5×)</div></div><span class="badge equip">${empMult}× (Lv.${empLvl})</span></li>
          <li class="slot-item"><div><strong>Enemy &amp; Wave Scaling</strong><div class="meta">HP ×1.018^1.2/floor (+2.16%) • Atk ×1.01^1.2/floor (+1.20%) • Wave spawn delay 0.8s / min(7, 2 + floor((Fl−1)/100)) (~161 KPM 1-shot cap at F501+)</div></div></li>
        </ul>
      </div>
    </div>

    <div class="grid">
      <div class="card">
        <h2>5. Relics, Pets, Heroes &amp; Gems <span class="count">In-Game Caps &amp; Colors</span></h2>
        <ul class="slot-list">
          <li class="slot-item"><div><strong>Relics (Mausoleum)</strong><div class="meta">Max T14 / F2,400 / R6 Divine • Tier: 30×tier² • Floor: floor(f×0.5) • Affix: 20k / Suffix: 25k • Secondary base stats unlock at T5+</div></div><div class="chip-list">${fmtRelicHtml({ relic_id: '01', affix: 'EMPOWERED', suffix: 'SLAUGHTER', rarity: 6, tier: 14, floor: 2400 })}</div></li>
          <li class="slot-item"><div><strong>Pets</strong><div class="meta">Max T5 (Titan) • Lv.200 • Corr 650 • Passive pet stats apply from bag without equipping</div></div><div class="chip-list"><span class="chip chip-muted">${fmtRarityHtml('Titan Pet', 5, true)}</span><span class="chip chip-muted">${fmtRarityHtml('Demon', 4, true)}</span><span class="chip chip-muted">${fmtRarityHtml('Fiend', 3, true)}</span></div></li>
          <li class="slot-item"><div><strong>Heroes</strong><div class="meta">8 active slots (1 base + 7 Fame) • Corr 650 • Max obtainable: R4 (01–11), R1 (14/17), R0 (16), R5 (Festival passives 12,13,15,18,19,20)</div></div></li>
          <li class="slot-item"><div><strong>Gems</strong><div class="meta">Max R6 (Divine) • Max Lv. 50 × (Rarity + 1) = 350 at Divine</div></div><div class="chip-list"><span class="chip chip-muted">${fmtRarityHtml('Divine Gem', 6)}</span><span class="chip chip-muted">${fmtRarityHtml('Mythic', 5)}</span><span class="chip chip-muted">${fmtRarityHtml('Legendary', 4)}</span></div></li>
        </ul>
      </div>

      <div class="card">
        <h2>6. Farming Quick Reference <span class="count">enemy_data.gd</span></h2>
        <ul class="slot-list">
          <li class="slot-item"><div><strong>Festival Tokens</strong><div class="meta">Farm Normal Maps 54–57 (14 enemies/spawn) at WT 69 for +14 WT bonus/drop (Celestium gives 0 WT bonus). Stacks with Merlin/Venus/Fallen Reclaimed (500% cap), Druid Skill 6 (50% 2× cap), and Mothership Buff 02 (2×).</div></div><span class="badge keep">WT 69 (+14)</span></li>
          <li class="slot-item"><div><strong>Favour XP</strong><div class="meta">Run the highest floor where you 1-shot (~161 KPM) with Sacred Devotion (06) + Curses (07–10) that you safely survive. Use Optimal Farm Floor tab to compare exact XP/sec.</div></div><span class="badge bucket">Celestium</span></li>
          <li class="slot-item"><div><strong>Live Save Sync</strong><div class="meta">Start via <code>start_hub.bat</code> to auto-watch <code>savedata.bin</code> (GDEC AES-256-CFB) and push live updates without refreshing.</div></div><span class="badge equip">SSE Live</span></li>
        </ul>
      </div>
    </div>
  `;
}
