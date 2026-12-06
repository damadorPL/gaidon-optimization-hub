// Setup Guides tab view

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
    liveBanner = `<strong>Map 58 — Doomed Spire (Lvl 535,000 | Water Faction | 3 enemies/wave):</strong> Currently at <strong>${MAP_NAMES[p.map_id] || ('Map ' + p.map_id)} (WT ${p.world_tier})</strong>. Empower <strong>25 Myrralin Power (Mastery)</strong>, <strong>07 Khael'dar Fury (Multiplier)</strong>, <strong>02 Aegaryn Might (Bonus)</strong>, and <strong>09 Vyrmor Dominance (Boss Dmg)</strong>; ${missingCrit.length ? `swap in ${missingCrit.length} inactive Crit T5 pet(s) (${missingCrit.join(', ')})` : 'all 4 Crit T5 pets active'}; ${hasWarlord ? 'Warlord\'s Legacy (27+30) owned' : 'craft 27 Ironwill + 30 Bossbane for 4-pc Warlord\'s Legacy'}.`;
  } else if (key === 'onslaught') {
    const missingCrit = ['100', '116', '132', '148'].filter(id => !currentPetSet.has(id));
    const hasWarlord = (S.owned_inventory?.gems || []).some(g => g.gem_id === '27') && (S.owned_inventory?.gems || []).some(g => g.gem_id === '30');
    liveBanner = `<strong>Endless Onslaught (Bosses 32, 85, 86, 152 • Rank Demon / Titan):</strong> Single-target fights where <strong>Boss Damage</strong> is 100% active and <strong>Splash Damage / Kill Count / Slay Chance</strong> do not apply. ${missingCrit.length ? `Swap in ${missingCrit.length} inactive Crit T5 pet(s) (${missingCrit.join(', ')})` : 'All 4 Crit T5 pets active'}; ${hasWarlord ? 'Warlord\'s Legacy (27+30) owned' : 'craft 27 Ironwill + 30 Bossbane for Boss Damage Gemcraft'}.`;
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

