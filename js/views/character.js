// Character Stats & 8-Bucket Projection tab view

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
  const applySym = (key, hasCur, hasWant, factor) => {
    if (!hasCur && hasWant) bucketMult[key] *= factor;
    else if (hasCur && !hasWant) bucketMult[key] /= factor;
  };
  applySym('attack', currentEssSet.has('25'), wantEss.has('25'), 4.0);
  applySym('attack', currentEssSet.has('07'), wantEss.has('07'), 3.5);
  applySym('attack', currentEssSet.has('02'), wantEss.has('02'), 2.0);
  applySym('atk_lvl', currentEssSet.has('23'), wantEss.has('23'), 1.5);
  applySym('boss_dmg', currentEssSet.has('09'), wantEss.has('09'), 1.8);
  for (const ek of ['all_ele_dmg', 'fire_dmg', 'water_dmg', 'nature_dmg', 'shadow_dmg']) {
    applySym(ek, currentEssSet.has('21'), wantEss.has('21'), 1.6);
  }
  applySym('crit_rate', currentEssSet.has('03'), wantEss.has('03'), 1.4);
  applySym('crit_dmg', currentEssSet.has('04'), wantEss.has('04'), 1.4);
  const netCritPets = ['100','116','132','148'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length -
    ['100','116','132','148'].filter(id => currentPetSet.has(id) && !wantPet.has(id)).length;
  if (netCritPets !== 0) {
    bucketMult.crit_rate *= Math.pow(1.25, netCritPets);
    bucketMult.crit_dmg *= Math.pow(1.25, netCritPets);
  }
  applySym('attack', currentPetSet.has('86'), wantPet.has('86'), 1.2);
  applySym('boss_dmg', currentPetSet.has('86'), wantPet.has('86'), 1.2);
  const netMastPets = ['157','164','167'].filter(id => !currentPetSet.has(id) && wantPet.has(id)).length -
    ['157','164','167'].filter(id => currentPetSet.has(id) && !wantPet.has(id)).length;
  if (netMastPets !== 0) bucketMult.attack *= Math.pow(1.3, netMastPets);

  const tb = S.trials_boons || {};
  const curBoonMap = Object.fromEntries(Object.entries(tb.boons || {}).map(([k, v]) => [k, v?.level || 0]));
  const curEmpSet = new Set(tb.empowered || []);
  const curCelSim = createCelestiumFloorEvaluator(curBoonMap, curEmpSet, liveCurseBugMode);
  const celBase = curCelSim.base;
  const zStats = curCelSim.targetStats;
  const zBoonVal = (id, per) => (curBoonMap[id] || 0) * per * (curEmpSet.has(id) ? celBase.empStr : 1);
  const hiCleared = S.progression?.celestium_tower?.highest_cleared_floor || S.progression?.celestium_tower?.current_floor || 0;
  const liveSaveDefaults = {
    div_atk: fmtInGameVal(celBase.divAtkBase * (1 + (celBase.divAtkMod + zBoonVal('01', 10)) / 100), true),
    div_atk_spd: fmtInGameVal(celBase.divAtkSpdBase, true),
    div_crit: fmtInGameVal(celBase.divCritBase * (1 + zBoonVal('03', 2) / 100), true),
    div_crit_dmg: fmtInGameVal(celBase.divCritDmgBase * (1 + zBoonVal('04', 10) / 100), true),
    div_hp: fmtInGameVal(celBase.divHpBase * (1 + (celBase.divHpMod + zBoonVal('02', 10)) / 100) * zStats.drOvercapHpMult, true),
    div_dr: fmtInGameVal(zStats.drUncapped, true),
    div_lifesteal: fmtInGameVal(celBase.divRegenRaw, true),
    favour_xp: fmtInGameVal(zStats.favourTotalPct, true),
    relic_drop_floor: `${Math.round(zBoonVal('11', 1))}`,
    emp_boon_str: `${celBase.empStr.toFixed(1)}`,
    emp_boon_xp: fmtInGameVal(celBase.empBoonXpPct || 0, true),
    emp_essence: `${celBase.empEssMult.toFixed(2)}`,
    max_paragon: `${5 + Math.floor(hiCleared / 200)}`,
    active_hero_slots: `${S.current_loadout?.heroes_active?.length || 0}`,
    active_pet_slots: `${S.current_loadout?.pets_active?.length || 0}`
  };

  const calcStatRow = item => {
    const baseStr = savedRaw[item.key] ?? (liveSaveDefaults[item.key] ?? item.def);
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
      const ocStr = r.overcap?.bucket === 'Multiplier' ? `+${fmtInGameVal(overcapGain, false)} Mult` : `+${fmtInGameVal(overcapGain, ocIsPct)}`;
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
      const ocStr = r.overcap?.bucket === 'Multiplier' ? `+${fmtInGameVal(overcapGain, false)} Mult` : `+${fmtInGameVal(overcapGain, ocIsPct)}`;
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
          <div class="meta">Divinity Lv.${prog.divinity_01?.level || 0}/${({ 0: 100, 1: 200, 2: 300, 3: 400, 4: 500, 5: 600, 6: 800, 7: 1000, 8: 1200 })[prog.divinity_01?.rank ?? 0] || 600} (Rank ${prog.divinity_01?.rank || 0}/8) • Floor ${(prog.celestium_tower?.current_floor || 0).toLocaleString()}/2,400 (Best ${(prog.celestium_tower?.highest_cleared_floor || 0).toLocaleString()}, Favour ${prog.celestium_tower?.favour_level || 0}/40)</div>
          <div class="meta">Empower Boon Lv.${tb.empower?.level || 0}/50 (${celBase.empStr.toFixed(1)}×) • Relic Frags ${(prog.relic_fragments || 0).toLocaleString()} • Vestiges ${celBase.vestigeMult.toFixed(2)}× • Emp. Ess ${S.current_loadout?.essences_empowered?.length || 0}/9 (${celBase.empEssMult.toFixed(2)}×)</div>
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
      ${renderSection('celestium', 'Celestium', CHARACTER_BASELINE_DEFAULT.celestium, `Zarethion: HP ${fmtInGameVal(zStats.totHp, false)} (DR ${zStats.drCapped.toFixed(0)}%, Overcap ${zStats.drOvercapHpMult.toFixed(2)}×) • Hit ${fmtInGameVal(zStats.avgHitDmg, false)} • Crit ${zStats.totCrit.toFixed(1)}% / ${fmtInGameVal(zStats.totCritDmg, true)} • ${zStats.totAtkSpd.toFixed(2)}/s • Regen ${zStats.divRegenPct}%/s`)}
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

