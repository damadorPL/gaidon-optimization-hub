// Upgrade Progress tab view (8-Bucket coverage, Relics, Pets, Heroes, Gems)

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
    ['Primary', 'Base stats (t0): Relics, Heroes, Essences (29/30), Achievements, Favour'],
    ['Bonus', 'Additive % (t1): Essences (02/27/28), Trials Boons, Gems (44/45), Pets, Equipment'],
    ['Multiplier', 'Direct × (t2): Khael\'dar Fury (07), Drakulya (14), Pets (102/118/134/150), DR Overcap'],
    ['Mastery', 'Mastery % (t3): Myrralin Power (25), Pets (157/164/167/168), Atk Spd / Enemy HP Overcaps'],
    ['Apotheosis', `Apotheosis % (t4): Discipline skill trees (Paragon ${S.apotheosis?.paragon_level || 0} • ${S.apotheosis?.unspent_points || 0} unspent)`],
    ['Gemcraft', 'Gemcraft % (t5): Unique & Set Gems (Bloodforce, Deadeye, Primal Convergence, etc.)'],
    ['Taverncraft', 'Taverncraft % (t6): Reserved / Tavern synergies'],
    ['Soulcraft', 'Soulcraft % (t7): Mausoleum Relic Base, Affix & Suffix stats']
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
                <td><div class="chip-list">${x.needs.map((n, idx) => n.startsWith('Total:') ? '' : `<span class="chip ${n.includes('LOCKED') ? 'chip-drop' : 'chip-add'}">${x.needsHtml?.[idx] || escapeHtml(n)}</span>`).join('')}</div></td>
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

