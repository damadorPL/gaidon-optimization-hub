// Shared header, readiness banner, and preset/stance/projection control box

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
  const canTranscend = p.ascension_lvl >= curMaxAsc && p.transcendence_lvl < curMaxTrans;
  const canApotheosize = p.transcendence_lvl >= curMaxTrans && p.apotheosis_lvl < curMaxApo;
  const canParagon = paragonLvl < curMaxParagon && p.apotheosis_lvl >= curMaxApo;
  const unspentAp = S.apotheosis?.unspent_points || 0;
  const pillsRow1 = [
    {
      label: 'Ascension',
      val: `${p.ascension_lvl.toLocaleString()}/${curMaxAsc.toLocaleString()}`,
      warn: canTranscend,
      tip: canTranscend ? 'Manual step ready: Ascension cap reached — ready to Transcend!' : `Next Transcendence at Ascension ${curMaxAsc.toLocaleString()}`
    },
    {
      label: 'Transcendence',
      val: `${p.transcendence_lvl.toLocaleString()}/${curMaxTrans.toLocaleString()}`,
      warn: canApotheosize,
      tip: canApotheosize ? 'Manual step ready: Max Transcendence reached — ready to Apotheosize!' : `Max Transcendence for current Apotheosis Lv.${p.apotheosis_lvl}`
    },
    {
      label: 'Apotheosis',
      val: `${p.apotheosis_lvl}/${curMaxApo}${p.apotheosis_lvl >= curMaxApo ? ' (Max)' : ''}${unspentAp > 0 ? ` • +${unspentAp} AP` : ''}`,
      warn: canApotheosize || canParagon || unspentAp > 0,
      tip: canApotheosize
        ? 'Manual step ready: Ready to Apotheosize!'
        : (canParagon ? 'Manual step ready: Max Apotheosis reached — ready to Awaken Paragon!' : (unspentAp > 0 ? `${unspentAp} unspent Apotheosis points` : `Max Apotheosis for Paragon Lv.${paragonLvl}`))
    },
    {
      label: 'Paragon',
      val: `${paragonLvl}/${curMaxParagon}`,
      warn: canParagon,
      tip: canParagon ? 'Manual step ready: Ready to Awaken next Paragon level!' : `Max Paragon from Celestium floor (${curMaxParagon})`
    },
    { label: 'Relic Frags', val: (p.relic_fragments || 0).toLocaleString() }
  ];
  const pillsRow2 = [
    { label: 'Berserker', val: `${discLvl('0')}/${maxDiscLvl}` },
    { label: 'Elementalist', val: `${discLvl('1')}/${maxDiscLvl}` },
    { label: 'Pioneer', val: `${discLvl('2')}/${maxDiscLvl}` },
    { label: 'Druid', val: `${discLvl('3')}/${maxDiscLvl}` }
  ];
  const renderPill = x => `<div class="pill ${x.warn ? 'warn' : ''}"${x.tip ? ` title="${escapeHtml(x.tip)}"` : ''}>${x.label}: <strong>${x.val}</strong></div>`;
  document.getElementById('header-pills').innerHTML =
    `<div class="pill-subrow">${pillsRow1.map(renderPill).join('')}</div>` +
    `<div class="pill-subrow">${pillsRow2.map(renderPill).join('')}</div>`;
}


function renderReadinessPanel(conds) {
  const ct = S.progression.celestium_tower || {};
  const curFloor = ct.current_floor || 0;
  const hiFloor = ct.highest_cleared_floor || curFloor;
  const favLvl = ct.favour_level || 0;
  const kpm = ct.kpm || 0;
  const tb = S.trials_boons || {};
  const bLvl = id => tb.boons?.[id]?.level || 0;
  const empSet = new Set(tb.empowered || []);
  const empMultFav = getEmpoweredBoonStrength().total;
  const fEmp = id => empSet.has(id) ? empMultFav : 1;
  const curFavPct = Math.round(15 * bLvl('06') * fEmp('06') + 3 * (bLvl('07') * fEmp('07') + bLvl('08') * fEmp('08') + bLvl('09') * fEmp('09') + bLvl('10') * fEmp('10')));
  const curCurses = ['07', '08', '09', '10'].filter(id => bLvl(id) > 0).length;
  const unlockedEmpCount = Object.values(tb.empowered_slots || {}).filter(v => v && v.unlocked).length;
  const pushCfg = getTargetBoonsConfig(new Set(['divinity_dps', 'floor_2400']), buildStance, tb.total || 90, liveCurseBugMode);
  const pushTargetEmp = (pushCfg.empPriority || []).slice(0, unlockedEmpCount);
  const trialsReady = Boolean(pushCfg.tgtMap) && curCurses === 0 &&
    Object.entries(pushCfg.tgtMap).every(([id, tgt]) => bLvl(id) >= tgt) &&
    pushTargetEmp.every(id => empSet.has(id));

  const activeAtkBuckets = ['25', '07', '02'].filter(id => currentEssSet.has(id)).length;
  const activeCritPets = ['100', '116', '132', '148'].filter(id => currentPetSet.has(id)).length;
  const hasAllAtkBuckets = activeAtkBuckets === 3;
  const hasCritPets = activeCritPets === 4;
  const doomedReady = hasAllAtkBuckets && hasCritPets;

  const readyCraftCount = (S.crafting_status?.craftable_gems || []).filter(g => !g.owned && g.can_craft_now).length;
  const missingCraftCount = (S.crafting_status?.craftable_gems || []).filter(g => !g.owned).length;

  const hasCombatCond = conds.has('hero_dps') || conds.has('doomed_spire') || conds.has('boss_dmg') || conds.has('divinity_dps') || conds.has('floor_2400');
  const dpsGain = computeProjectedDpsGain(conds);
  const bannerIsOptimal = hasCombatCond ? dpsGain.isOptimal : dpsGain.swapCount === 0;
  const bannerFactors = hasCombatCond ? dpsGain.factors : dpsGain.swapFactors;
  const multStr = !hasCombatCond
    ? (bannerIsOptimal ? 'Optimal' : `${dpsGain.swapCount} Swap(s)`)
    : (bannerIsOptimal
      ? '1.0× (Optimal)'
      : `~${dpsGain.mult >= 100 ? Math.round(dpsGain.mult).toLocaleString() : dpsGain.mult.toFixed(1)}×`);
  const dpsBannerTitle = hasCombatCond
    ? 'Projected Combat DPS Gain (8-Bucket Formula • attribute.gdc)'
    : 'Selected Farming / Progression Preset Status';
  const dpsBannerHtml = `
    <div class="dps-banner ${bannerIsOptimal ? '' : 'pending'}">
      <div>
        <div class="step-num" style="margin-bottom:4px;">${dpsBannerTitle}</div>
        <div style="font-size:0.84rem;color:var(--text);">
          ${bannerIsOptimal
            ? 'All proposed Essences &amp; Pets for your selected conditions are already active.'
            : (hasCombatCond
              ? 'Estimated multiplicative Attack × Crit boost from proposed Essence &amp; Pet swaps:'
              : 'Proposed Essence &amp; Pet swaps to maximize your selected farming/progression goals:')}
        </div>
        ${bannerFactors.length
          ? `<div class="chip-list" style="margin-top:6px;">${bannerFactors.map(f => `<span class="chip chip-add">${escapeHtml(f)}</span>`).join('')}</div>`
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
  const pushEmpHint = pushTargetEmp.join('/') || '05/02/04';
  let trialsCardStatus = trialsReady
    ? `YES — Push Ready (${stanceLabel})`
    : `NO — Allocate & Empower ${pushEmpHint}`;
  let trialsCardOk = trialsReady;
  let trialsCardDetail = trialsReady
    ? `Cur: F${curFloor.toLocaleString()} (${kpm} KPM • 0 Curses) • Favour ${favLvl}/40 (${stanceLabel} mode).`
    : `Cur: F${curFloor.toLocaleString()} (${kpm} KPM • ${curCurses} Curses) • Target Empowered: ${pushEmpHint} (0 curses).`;

  if (conds.has('favour_xp') && !conds.has('floor_2400')) {
    const hasArchonEss = currentEssSet.has('30');
    const hasArchonGems = currentGemSet.has('44') && currentGemSet.has('45');
    trialsCardOk = hasArchonEss && hasArchonGems;
    trialsCardStatus = `Favour XP Preset (${hasArchonEss && hasArchonGems ? 'Core Active' : 'Missing Archon'})`;
    const optFarm = computeOptimalFarmFloor(conds, buildStance);
    trialsCardDetail = `Now: F${curFloor.toLocaleString()} (${(kpm / 60).toFixed(2)} KPS • +${curFavPct}% Boon Favour • ${curCurses} Curses) → Optimal: F${optFarm.best.fl.toLocaleString()} (${optFarm.best.kps.toFixed(2)} KPS • ${fmtInGameVal(optFarm.best.xpPerSec, false)} XP/s • ${optFarm.best.survLabel}) • Favour ${favLvl}/40 • Emp. Lv.${tb.empower?.level || 0}/50.`;
  }

  const doomedSim = computeDoomedSpireOptimalLevel();
  const doomedBestWt = doomedSim.best?.wt ?? 0;
  const doomedOneShotWt = doomedSim.bestOneShot?.wt;
  const doomedSimStr = doomedOneShotWt !== undefined && doomedOneShotWt >= 0
    ? `Best WT ${doomedBestWt} (1-shot ≤ WT ${doomedOneShotWt})`
    : `Best WT ${doomedBestWt} (${doomedSim.best?.survLabel || 'Check stats'})`;

  const mapId = String(S.progression.map_id || '56');
  const onFastMap = ['54', '55', '56', '57'].includes(mapId) && (S.progression.world_tier || 0) >= 69;
  const festivalTargeting = conds.has('festival_tokens');
  const goalCardTitle = festivalTargeting ? 'Festival Token Farm (WT 69 • 14-Spawn) ★' : 'Selected Preset & Account Goals';
  const goalCardStatus = festivalTargeting
    ? (onFastMap && bannerIsOptimal
      ? `OPTIMAL — Map ${mapId} (${MAP_NAMES[mapId] || mapId}) WT ${S.progression.world_tier}/69`
      : `Missing ${!onFastMap ? 'Map 54–57 WT 69' : (hasCombatCond ? `~${fmtMult(dpsGain.mult)} DPS` : `${dpsGain.swapCount} Swap(s)`)}`)
    : (bannerIsOptimal
      ? `Preset Optimal (${hasCombatCond ? '1.0×' : 'Ready'}) • WT ${S.progression.world_tier}/69`
      : (hasCombatCond ? `Missing ~${fmtMult(dpsGain.mult)} for Preset` : `${dpsGain.swapCount} Essence/Pet Swap(s) for Preset`));
  const goalCardOk = festivalTargeting ? (onFastMap && bannerIsOptimal) : bannerIsOptimal;
  const pProg = S.progression || {};
  const apoLvl = pProg.apotheosis_lvl || 0;
  const transLvl = pProg.transcendence_lvl || 0;
  const ascLvl = pProg.ascension_lvl || 0;
  const paraLvl = S.apotheosis?.paragon_level || 0;
  const maxPara = 5 + Math.floor(hiFloor / 200);
  const maxApo = 75 + 15 * paraLvl;
  const maxTrans = 50 + 6 * apoLvl;
  const maxAsc = 30 * (transLvl + 1);
  const manualActions = [
    (ascLvl >= maxAsc && transLvl < maxTrans) ? 'Transcend Ready' : null,
    (transLvl >= maxTrans && apoLvl < maxApo) ? 'Apotheosize Ready' : null,
    (apoLvl >= maxApo && paraLvl < maxPara) ? 'Awaken Paragon Ready' : null,
    (S.apotheosis?.unspent_points || 0) > 0 ? `${S.apotheosis.unspent_points} Unspent AP` : null,
    Math.max(0, (tb.total || 0) - (tb.spent || 0)) > 0 ? `${(tb.total || 0) - (tb.spent || 0)} Unspent Boon pts` : null
  ].filter(Boolean);

  const goalCardDetail = festivalTargeting
    ? `Now: Map ${mapId} (${MAP_NAMES[mapId] || mapId}) WT ${S.progression.world_tier}/69 (14 spawn, +14 WT69/drop). Passive Heroes (Merlin/Venus/Fallen Reclaimed R5) + Druid's Bounty (50% 2x cap) active • ${weeklyEventActive ? 'Weekly Event (2× Festival Tokens) ON' : 'Weekly Event (2×) OFF'}.`
    : `Craftable Gems: ${readyCraftCount} ready (${missingCraftCount} unowned) • Relic Frags: ${(pProg.relic_fragments || 0).toLocaleString()} • Manual Steps: ${manualActions.length ? manualActions.join(', ') : 'None pending'}`;

  const onslaughtRows = S.progression.onslaught_tiers || [];
  const onslaughtTiers = onslaughtRows.map(o => o.tier).filter(Boolean);
  const onslaughtMaxRank = onslaughtRows.reduce((m, o) => Math.max(m, o.rank || 0), 0);
  const onslaughtRange = onslaughtTiers.length
    ? `${onslaughtMaxRank ? `Rank ${onslaughtMaxRank} • ` : ''}Tier ${Math.min(...onslaughtTiers).toLocaleString()}–${Math.max(...onslaughtTiers).toLocaleString()}`
    : 'Not Synced';
  const missingBossParts = [
    !currentEssSet.has('09') ? 'Vyrmor Dominance' : null,
    !currentPetSet.has('86') ? 'Ragnarok' : null,
    !currentGemSet.has('30') ? 'Bossbane' : null
  ].filter(Boolean);

  const trialsCardTitle = (conds.has('favour_xp') && !conds.has('floor_2400'))
    ? `Celestium Trials — Favour XP (Cur ${curFloor.toLocaleString()} • Best ${hiFloor.toLocaleString()})`
    : `Trial Floor 2,400 (Cur ${curFloor.toLocaleString()} • Best ${hiFloor.toLocaleString()})`;

  const cards = [
    {
      title: `Doomed Spire (Map 58 • Lvl 535k) ${doomedTargeting ? '★' : ''}`,
      status: doomedReady ? `DPS Active • ${doomedSimStr}` : `NO — Missing ~${fmtMult(doomedGain.mult)} DPS`,
      ok: doomedReady,
      detail: doomedReady
        ? `${doomedSimStr} • 3/3 Atk Buckets • 4/4 Crit Pets active. Add HP/Level if taking heavy hits.`
        : `${doomedSimStr} • ${activeAtkBuckets}/3 Atk Buckets • ${activeCritPets}/4 Crit Pets. Missing: ${doomedGain.factors.slice(0, 3).join(', ') || 'Attack/Crit swaps'}.`
    },
    {
      title: `${trialsCardTitle} ${trialsTargeting ? '★' : ''}`,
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
          <label class="preset-pill ${liveCurseBugMode ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;" title="v0.9.8950 EA engine quirk (Celestium.gd:112): enemy_stats.clear() runs inside the boon loop, so only the highest-numbered leveled boon applies its enemy penalty (e.g. Boon 10 wipes 07/08/09; Boon 11 >= 1 wipes all curses). OFF = intended curse penalties.">
            <input type="checkbox" id="chk-live-curse-bug-shared" ${liveCurseBugMode ? 'checked' : ''} />
            <span>Live v0.9.8950 Curse Bug</span>
          </label>
          <div class="stance-toggle">
            <span class="meta" style="padding:0 6px;font-size:0.75rem;" title="Controls how Build Optimizer (Steps 1–6) scores owned items, currently reachable upgrades, or max-potential items">Projection:</span>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'current' ? 'active' : ''}" data-upmode="current" title="Score only currently owned items weighted by their current level/rarity/count, with only current Affix/Suffix rerolls">Current</button>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'reachable' ? 'active' : ''}" data-upmode="reachable" title="Include craft-ready Gems and Relics upgraded up to your Celestium floor-gated Tier/Floor cap (Mausoleum.gd), keeping actual Relic rarity">Reachable</button>
            <button class="stance-btn upgrade-mode-btn ${upgradeMode === 'max_potential' ? 'active' : ''}" data-upmode="max_potential" title="Include all obtainable unowned Essences/Gems/Relics (excludes unobtainable Relic 22) and max T14 / R6 / F2,400 upgrades">Max Potential</button>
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
  document.getElementById('chk-live-curse-bug-shared').addEventListener('change', e => {
    saveLiveCurseBugMode(e.target.checked);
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

