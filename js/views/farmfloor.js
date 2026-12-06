// Optimal Floor Farm tab view (Celestium Trials + Doomed Spire)

function renderFarmFloor() {
  const ct = S.progression.celestium_tower || {};
  const curFloor = ct.current_floor || 0;
  const hiFloor = ct.highest_cleared_floor || curFloor;
  const maxUnlocked = Math.max(ct.highest_floor || 0, Math.min(2400, hiFloor + 1), curFloor || 1);
  const favLvl = ct.favour_level || 0;
  const kpm = ct.kpm || 0;
  const kpmFloor = ct.kpm_floor > 0 ? ct.kpm_floor : curFloor;
  const empInfo = getEmpoweredBoonStrength();
  const empStrDesc = empInfo.archonActive
    ? `${empInfo.total.toFixed(1)}× (1.5 + ${empInfo.empowerBonus.toFixed(1)} Lv.${S.trials_boons?.empower?.level || 0} + ${empInfo.archonBonus} Archon 2-pc)`
    : `${empInfo.total.toFixed(1)}× (1.5 + ${empInfo.empowerBonus.toFixed(1)} Lv.${S.trials_boons?.empower?.level || 0})`;

  const pushWorth = computePushWorthiness(buildStance, liveCurseBugMode);
  const pureOpt = pushWorth.pureOpt;
  const hybridOpt = pushWorth.hybridOpt;
  const curSteps = computeCurrentFloorSteps(liveCurseBugMode);
  const doomedOpt = computeDoomedSpireOptimalLevel();

  const renderBpCard = (title, opt, desc) => {
    const cs = opt.combatStats;
    const c = cs.curses || { hp: 0, shield: 0, atk: 0, atkSpd: 0 };
    const curseLine = `Active Curses (${opt.useLiveCurseBug ? 'v0.9.8950 Bug' : 'Intended'}): HP <strong>+${Math.round(c.hp)}%</strong> • Shield <strong>+${Math.round(c.shield)}%</strong> • Atk <strong>+${Math.round(c.atk)}%</strong> • Atk Spd <strong>+${c.atkSpd.toFixed(1)}%</strong>`;
    const pushNote = opt.bestUncapped && opt.bestUncapped.fl > opt.best.fl
      ? `<div class="meta" style="margin-top:4px;color:var(--accent);">Worth Pushing: <strong>F${opt.bestUncapped.fl.toLocaleString()}</strong> viable once unlocked (<strong>+${opt.pushGainPct.toFixed(1)}% XP/s</strong> • ${fmtInGameVal(opt.bestUncapped.xpPerSec, false)} XP/s • ${opt.bestUncapped.survLabel})</div>`
      : `<div class="meta" style="margin-top:4px;color:var(--green);">At true uncapped XP/s peak (<strong>F${opt.best.fl.toLocaleString()}</strong>)</div>`;
    const baseXpDesc = 'Base XP = <strong>1 + floor(Floor / 50)</strong> + <strong>Expected Affix Bonus</strong> (includes floor scaling + sequential 1–5 enemy affix roll chance [10%–55% by floor] × floor-weighted rarity tier [1–7]; multiplied by Favour Total × KPS × Weekly 2× for XP/sec)';
    return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <h2 style="margin:0;">${title}</h2>
          <div class="meta">${desc}</div>
          <div class="meta">${baseXpDesc}</div>
          <div class="meta">Projected Zarethion: HP <strong>${fmtInGameVal(cs.totHp, false)}</strong> (DR Overcap <strong>${cs.drOvercapHpMult.toFixed(2)}×</strong> • Regen ${cs.divRegenPct}%/s) • Hit Dmg <strong>${fmtInGameVal(cs.avgHitDmg, false)}</strong> • Boon Favour <strong>+${Math.round(opt.boonFavourPct).toLocaleString()}%</strong></div>
          <div class="meta">${curseLine}</div>
          ${pushNote}
        </div>
        <span class="badge keep" title="Maximizes (1 + floor/50 + expected affix XP) × exact Favour XP multiplier × KPS across survivable unlocked 50-floor breakpoints">Best: Floor ${opt.best.fl.toLocaleString()}</span>
      </div>
      <div class="table-wrap">
        <table class="bp-table">
          <thead>
            <tr>
              <th title="Celestium Trials floor (LOCKED = above your current max unlocked floor)">Floor</th>
              <th title="1 + floor(Fl/50) + expected enemy affix rarity bonus (Celestium.gd:259-265)">Base XP</th>
              <th title="Total FAVOUR_XP_BONUS attribute (Relics/Essence 30 BASE × Gem 44/Archon/Boons MODIFIER)">Favour Total</th>
              <th title="Kills per second (and kills per minute), capped by Divinity Attack Speed (max 8.0/s) and 0.8s wave spawn delay">KPS (KPM)</th>
              <th title="Projected Favour XP/sec: Base XP × Favour Total × KPS × Weekly 2×">Favour XP / sec</th>
              <th title="Projected Empower Boon XP/hr from EMPOWERED affix kills: KPS × Emp. Spawn × Avg Rarity Tier × Empower XP Bonus">Empower XP / hr</th>
              <th title="Wave survival chance & margin: min(HP Regen / Wave Incoming DPS, Max HP / Wave Volley) including EMPOWERED/Berserker/Bomber affix spikes">Survivability</th>
              <th title="Favour XP/sec percentage difference compared to the Best unlocked floor">vs Best</th>
            </tr>
          </thead>
          <tbody>
            ${opt.breakpoints.map(bp => {
              const pctStr = bp.step === 0 ? '0%' : `${bp.pctVsBest >= 0 ? '+' : ''}${bp.pctVsBest.toFixed(1)}%`;
              const isWorthPush = !bp.unlocked && bp.survives && bp.pctVsBest > 0.05;
              const bestTag = bp.step === 0 ? `<span class="badge keep" style="font-size:0.65rem;white-space:nowrap;">BEST</span>` : '';
              const lockTag = !bp.unlocked
                ? `<span class="badge drop" style="font-size:0.65rem;white-space:nowrap;">LOCKED</span>${isWorthPush ? `<span class="badge keep" style="font-size:0.65rem;white-space:nowrap;" title="Survivable once unlocked (+${bp.pctVsBest.toFixed(1)}% XP/s vs current Best)">WORTH PUSHING</span>` : ''}`
                : '';
              return `<tr>
                <td><div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;"><strong style="white-space:nowrap;">F${bp.fl.toLocaleString()}</strong>${bestTag}${lockTag}</div></td>
                <td title="Floor: ${bp.floorXp} + Affix avg: +${bp.affixXp.toFixed(2)}">${bp.baseXp.toFixed(1)}</td>
                <td>+${fmtInGameVal(opt.favourBonusPct, true)}${weeklyEventActive ? ' ×2' : ''}</td>
                <td>${bp.kps.toFixed(2)} (${Math.round(bp.kps * 60)} KPM)</td>
                <td><strong style="color:${bp.step === 0 ? 'var(--green)' : (isWorthPush ? 'var(--accent)' : (!bp.survives || !bp.unlocked ? 'var(--red)' : 'var(--text)'))};">${fmtInGameVal(bp.xpPerSec, false)}</strong></td>
                <td title="${bp.empXpPerSec.toFixed(4)} Empower XP/s (${bp.empXpPerKill.toFixed(4)} avg/kill)">${fmtInGameVal(bp.empXpPerHr, false)}/hr</td>
                <td><span class="chip ${bp.survives ? (bp.survRatio >= 1.25 ? 'chip-add' : 'chip-muted') : 'chip-drop'}" style="white-space:nowrap;">${bp.survLabel}</span></td>
                <td class="meta" style="white-space:nowrap;">${pctStr}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  };

  const renderCurrentFloorCard = () => {
    const cs = curSteps.combatStats;
    const c = cs.curses || { hp: 0, shield: 0, atk: 0, atkSpd: 0 };
    const tb = S.trials_boons || {};
    const empLvl = tb.empower?.level || 0;
    const empList = Array.from(curSteps.empSet || []);
    const empNames = empList.length
      ? empList.map(id => T.boons?.[id]?.name || `Boon ${id}`).join(', ')
      : 'None';
    const curseLine = `Active Curses (${curSteps.useLiveCurseBug ? 'v0.9.8950 Bug' : 'Intended'}): HP <strong>+${Math.round(c.hp)}%</strong> • Shield <strong>+${Math.round(c.shield)}%</strong> • Atk <strong>+${Math.round(c.atk)}%</strong> • Atk Spd <strong>+${c.atkSpd.toFixed(1)}%</strong>`;
    return `
    <div class="card" style="margin-top:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <h2 style="margin:0;">Current Floor Farming</h2>
          <div class="meta">Uses your <strong>actual equipped Boons</strong> (${tb.spent || 0}/${tb.total || 0} pts • Empowered: ${empNames}) &amp; actual farming floor <strong>F${curSteps.curFloor.toLocaleString()}</strong></div>
          <div class="meta">Empower Boon Lv.<strong>${empLvl}/50</strong> (+${curSteps.empBoonXpPct.toFixed(1)}% Empower XP from Astral Heart) • Favour Total <strong>+${fmtInGameVal(curSteps.favourBonusPct, true)}</strong>${weeklyEventActive ? ' ×2 Weekly' : ''}</div>
          <div class="meta">${curseLine}</div>
        </div>
        <span class="badge keep" title="Your actual current Celestium farming floor from live save">Current: F${curSteps.curFloor.toLocaleString()}</span>
      </div>
      <div class="table-wrap">
        <table class="bp-table">
          <thead>
            <tr>
              <th title="Actual Celestium farming floor and ±10 steps up to ±50">Floor</th>
              <th title="Sequential per-affix roll chance and max affixes per normal enemy (Celestium.gd:368-396, celestium_data.gd:229-236)">Affix Spawn</th>
              <th title="Exact probability per normal enemy of rolling the EMPOWERED affix (weight 3/38)">Emp. Spawn</th>
              <th title="Kills per second (and kills per minute), capped by Divinity Attack Speed (max 8.0/s) and 0.8s wave spawn delay">KPS (KPM)</th>
              <th title="Projected Favour XP/sec using your current equipped Boons and Favour Total">Favour XP / sec</th>
              <th title="Projected Empower Boon XP/hr from EMPOWERED affix kills: KPS × Emp. Spawn × Avg Rarity Tier × Empower XP Bonus">Empower XP / hr</th>
              <th title="Wave survival chance & margin: min(HP Regen / Wave Incoming DPS, Max HP / Wave Volley) including EMPOWERED/Berserker/Bomber affix spikes">Survivability</th>
              <th title="Favour XP/sec percentage difference compared to your actual current farming floor">vs Current</th>
            </tr>
          </thead>
          <tbody>
            ${curSteps.rows.map(r => {
              const pctStr = r.offset === 0 ? '0%' : `${r.pctVsCur >= 0 ? '+' : ''}${r.pctVsCur.toFixed(1)}%`;
              const curTag = r.offset === 0 ? `<span class="badge keep" style="font-size:0.65rem;white-space:nowrap;">CURRENT</span>` : '';
              const lockTag = !r.unlocked ? `<span class="badge drop" style="font-size:0.65rem;white-space:nowrap;">LOCKED</span>` : '';
              return `<tr>
                <td><div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;"><strong style="white-space:nowrap;">F${r.fl.toLocaleString()}</strong>${curTag}${lockTag}</div></td>
                <td>${r.affixRollChancePct.toFixed(0)}% (×${r.affixMaxCount})</td>
                <td><strong>${r.empSpawnPct.toFixed(2)}%</strong></td>
                <td>${r.kps.toFixed(2)} (${Math.round(r.kps * 60)} KPM)</td>
                <td title="Base XP: ${r.baseXp.toFixed(1)} (Floor ${r.floorXp} + Affix +${r.affixXp.toFixed(2)})"><strong style="color:${r.offset === 0 ? 'var(--green)' : (!r.survives || !r.unlocked ? 'var(--red)' : 'var(--text)')};">${fmtInGameVal(r.xpPerSec, false)}</strong></td>
                <td title="${r.empXpPerSec.toFixed(4)} Empower XP/s (${r.empXpPerKill.toFixed(4)} avg/kill)">${fmtInGameVal(r.empXpPerHr, false)}/hr</td>
                <td><span class="chip ${r.survives ? (r.survRatio >= 1.25 ? 'chip-add' : 'chip-muted') : 'chip-drop'}" style="white-space:nowrap;">${r.survLabel}</span></td>
                <td class="meta" style="white-space:nowrap;">${pctStr}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  };

  const renderDoomedSpireCard = () => {
    const hs = doomedOpt.heroStats;
    const b = doomedOpt.best;
    const oneShotNote = doomedOpt.bestOneShot && doomedOpt.bestOneShot.wt !== b.wt
      ? `<div class="meta" style="margin-top:4px;color:var(--accent);">Highest 1-Shot WT: <strong>WT ${doomedOpt.bestOneShot.wt}</strong> (Lvl ${fmtInGameVal(doomedOpt.bestOneShot.lvl, false)})</div>`
      : '';
    return `
    <div class="card" style="margin-top:16px;">
      <div style="display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:10px;">
        <div>
          <h2 style="margin:0;">Doomed Spire (Map 58 • Water)</h2>
          <div class="meta">Current Hero Stats (Character Stats baselines) • Base Lvl 535k × (1 + 2×WT)</div>
          <div class="meta">Hero: HP <strong>${fmtInGameVal(hs.hp, false)}</strong> (DR ${hs.dr}%) • Hit Dmg <strong>${hs.hitDmgStr}</strong> • DPS <strong>${hs.dpsStr}</strong> (${hs.atkSpd}/s) • Enemy HP Red ${hs.enemyHpRed}%</div>
          ${oneShotNote}
        </div>
        <span class="badge keep" title="Highest survivable World Tier maximizing (1 + WT) × KPS across WT 0..${doomedOpt.maxWt}">Best: WT ${b.wt} (Lvl ${fmtInGameVal(b.lvl, false)})</span>
      </div>
      <div class="table-wrap">
        <table class="bp-table">
          <thead>
            <tr>
              <th title="World Tier (0–69)">WT</th>
              <th title="535,000 × (1 + 2 × WT) per location_data.gd">Map Level</th>
              <th title="Effective Normal Enemy HP after Enemy HP Reduction (utils.gd:450)">Enemy HP</th>
              <th title="Hits to kill a normal enemy and time-to-kill (TTK)">Hits / TTK</th>
              <th title="Kills per second (and kills per minute) on Map 58">KPS (KPM)</th>
              <th title="Hero survival margin against Map 58 incoming enemy DPS">Survivability</th>
              <th title="Kill efficiency percentage difference compared to the Best World Tier">vs Best</th>
            </tr>
          </thead>
          <tbody>
            ${doomedOpt.breakpoints.map(bp => {
              const pctStr = bp.step === 0 ? '0%' : `${bp.pctVsBest >= 0 ? '+' : ''}${bp.pctVsBest.toFixed(1)}%`;
              const bestTag = bp.step === 0 ? `<span class="badge keep" style="font-size:0.65rem;white-space:nowrap;">BEST</span>` : '';
              const ttkStr = bp.hitsToKill <= 1.0
                ? '<span class="chip chip-add">1-shot</span>'
                : (Number.isFinite(bp.hitsToKill) && bp.hitsToKill < 1e6
                    ? `${bp.hitsToKill >= 100 ? Math.round(bp.hitsToKill).toLocaleString() : bp.hitsToKill.toFixed(1)} (${bp.ttk.toFixed(2)}s)`
                    : '<span class="meta">Too tanky</span>');
              return `<tr>
                <td><div style="display:flex;flex-wrap:wrap;align-items:center;gap:4px;"><strong style="white-space:nowrap;">WT ${bp.wt}</strong>${bestTag}</div></td>
                <td><strong>${fmtInGameVal(bp.lvl, false)}</strong></td>
                <td>${bp.effHpStr}</td>
                <td>${ttkStr}</td>
                <td>${bp.kps.toFixed(2)} (${Math.round(bp.kps * 60)} KPM)</td>
                <td><span class="chip ${bp.survives ? (bp.survRatio >= 1.25 ? 'chip-add' : 'chip-muted') : 'chip-drop'}" style="white-space:nowrap;">${bp.survLabel}</span></td>
                <td class="meta" style="white-space:nowrap;">${pctStr}</td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>
    </div>`;
  };

  const renderPushBanner = () => {
    const pw = pushWorth;
    const badgeCls = pw.status === 'WORTH_PUSHING' ? 'keep' : (pw.status === 'CAPPED' ? 'drop' : 'bucket');
    const pureMsg = pw.pureHasGain
      ? `Pure Favour XP: <strong style="color:var(--accent);">F${pw.pureOpt.bestUncapped.fl.toLocaleString()}</strong> (<strong>+${pw.pureOpt.pushGainPct.toFixed(1)}% XP/s</strong>)`
      : `Pure Favour XP: <strong>At Peak</strong> (F${pw.pureOpt.best.fl.toLocaleString()})`;
    const hybridMsg = pw.hybridHasGain
      ? `Hybrid: <strong style="color:var(--accent);">F${pw.hybridOpt.bestUncapped.fl.toLocaleString()}</strong> (<strong>+${pw.hybridOpt.pushGainPct.toFixed(1)}% XP/s</strong>)`
      : `Hybrid: <strong>At Peak</strong> (F${pw.hybridOpt.best.fl.toLocaleString()})`;
    const gateMsg = pw.nextGate
      ? (pw.reachesNextGate
          ? `Relic Gate: <strong style="color:var(--green);">T${pw.nextGate[0]} @ F${pw.nextGate[1].toLocaleString()} reachable</strong> (Push ceiling <strong>F${pw.pushMaxFl.toLocaleString()}</strong>)`
          : `Relic Gate: T${pw.nextGate[0]} @ F${pw.nextGate[1].toLocaleString()} (Push ceiling <strong>F${pw.pushMaxFl.toLocaleString()}</strong>)`)
      : `Relic Gate: <strong>Max T14 unlocked</strong> (Push ceiling <strong>F${pw.pushMaxFl.toLocaleString()}</strong>)`;
    return `
    <div class="alert-banner" style="margin-bottom:14px;display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;">
      <div>
        <strong>Push Detection (vs Unlocked F${pw.maxUnlocked.toLocaleString()}):</strong>
        ${pureMsg} • ${hybridMsg} • ${gateMsg}
      </div>
      <span class="badge ${badgeCls}">${pw.label}</span>
    </div>`;
  };

  const modeRows = ['survivability', 'balanced', 'glass_cannon'].map(st => {
    const p = computeOptimalFarmFloor(new Set(['favour_xp']), st, liveCurseBugMode);
    const h = computeOptimalFarmFloor(new Set(['favour_xp', 'divinity_dps']), st, liveCurseBugMode);
    const label = st === 'survivability' ? 'Survivability' : (st === 'balanced' ? 'Balanced' : 'Glass Cannon');
    const pPush = p.bestUncapped && p.bestUncapped.fl > p.best.fl ? ` <span class="meta" style="color:var(--accent);">(Push → F${p.bestUncapped.fl.toLocaleString()} +${p.pushGainPct.toFixed(1)}%)</span>` : '';
    const hPush = h.bestUncapped && h.bestUncapped.fl > h.best.fl ? ` <span class="meta" style="color:var(--accent);">(Push → F${h.bestUncapped.fl.toLocaleString()} +${h.pushGainPct.toFixed(1)}%)</span>` : '';
    return `<tr>
      <td><strong>${label}${st === buildStance ? ' ★' : ''}</strong></td>
      <td><strong>F${p.best.fl.toLocaleString()}</strong> (${fmtInGameVal(p.best.xpPerSec, false)} XP/s • ${p.best.kps.toFixed(2)} KPS • ${p.best.survLabel})${pPush}</td>
      <td><strong>F${h.best.fl.toLocaleString()}</strong> (${fmtInGameVal(h.best.xpPerSec, false)} XP/s • ${h.best.kps.toFixed(2)} KPS • ${h.best.survLabel})${hPush}</td>
    </tr>`;
  }).join('');

  const missingDataWarn = !pureOpt.hasFullCelestiumData
    ? `<div class="alert-banner" style="margin-bottom:14px;border-color:rgba(245,158,11,0.6);"><strong>Sync Update Needed:</strong> Your loaded summary is missing <code>vestiges</code> or relic <code>corruption</code> fields. Restart <code>start_hub.bat</code> and click <strong>Reload Live Save</strong> so exact Divinity HP/Attack/DR Overcap stats populate.</div>`
    : '';

  document.getElementById('app-content').innerHTML = `
    ${missingDataWarn}
    <div class="alert-banner" style="margin-bottom:14px;">
      <strong>Live Celestium Anchor (First-Principles .gd Model):</strong>
      Floor <strong>${curFloor.toLocaleString()}</strong> (Best Cleared <strong>${hiFloor.toLocaleString()}</strong> • Max Unlocked <strong>${maxUnlocked.toLocaleString()}</strong>) •
      <strong>${kpm} KPM</strong>${kpmFloor !== curFloor ? ` (at F${kpmFloor.toLocaleString()})` : ''} •
      Favour <strong>${favLvl}/40</strong> •
      Empowered Strength <strong>${empStrDesc}</strong> •
      Curse Model: <strong>${liveCurseBugMode ? 'Live v0.9.8950 Bug (Celestium.gd:112)' : 'Intended (All Curses Active)'}</strong>.
    </div>
    ${renderPushBanner()}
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
          <label class="preset-pill ${liveCurseBugMode ? 'active' : ''}" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;" title="v0.9.8950 EA engine quirk (Celestium.gd:112): enemy_stats.clear() runs inside the boon loop, so only the highest-numbered leveled boon applies its enemy penalty (e.g. Boon 10 wipes 07/08/09; Boon 11 >= 1 wipes all curses). OFF = intended curse penalties.">
            <input type="checkbox" id="chk-live-curse-bug" ${liveCurseBugMode ? 'checked' : ''} />
            <span>Live v0.9.8950 Curse Bug</span>
          </label>
        </div>
        <span class="meta">Breakpoints: ±3 around Best unlocked 50-floor step (max F${maxUnlocked.toLocaleString()})</span>
      </div>
    </div>
    <div class="grid">
      ${renderBpCard('Max Favour XP (Pure)', pureOpt, 'Sacred Devotion + 4 Curses • Maximum Favour XP/sec')}
      ${renderBpCard('Max Favour XP + Divinity DPS', hybridOpt, 'Sacred Devotion + DR Overcap / Divinity DPS • Higher floor push')}
    </div>
    ${renderCurrentFloorCard()}
    ${renderDoomedSpireCard()}
    <div class="card" style="margin-top:16px;">
      <h2 style="margin-top:0;">All Modes Comparison</h2>
      <div class="table-wrap">
        <table class="bp-table">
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
  document.getElementById('chk-live-curse-bug').addEventListener('change', e => {
    saveLiveCurseBugMode(e.target.checked);
    renderFarmFloor();
  });
}

