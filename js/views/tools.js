// Bucket Lab & Inventory, Craftable Gems Tracker, and Game Guide tab views

function renderCalc() {
  const html = `
    <div class="grid">
      <div class="card">
        <h2>8-Bucket Stat Multiplier Calculator <span class="count">attribute.gdc formula</span></h2>
        <p class="meta">Shows why adding % to an empty bucket (e.g., Gemcraft or Mastery) multiplies your total Attack far more than adding to an already-huge bucket.</p>
        <div class="calc-grid">
          <div class="calc-field"><label>Primary (Base)</label><input type="text" inputmode="decimal" id="b-base" value="1000" placeholder="e.g. 1000 or 1.05e80" /></div>
          <div class="calc-field"><label>Bonus (Modifier %)</label><input type="text" inputmode="decimal" id="b-mod" value="5000" /></div>
          <div class="calc-field"><label>Multiplier (×, in-game Total; 1 = ×1)</label><input type="text" inputmode="decimal" id="b-mult" value="11" /></div>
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
    const bMultVal = v('b-mult');
    const total = v('b-base')
      * (1 + v('b-mod') / 100)
      * (bMultVal > 0 ? bMultVal : 1)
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
  const empInfo = getEmpoweredBoonStrength();
  const empMult = empInfo.total.toFixed(1);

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
              <tr><td>1</td><td><strong>Primary (t0)</strong></td><td class="meta">Base stats, Relics, Heroes, Essences (29/30), Favour, Achievements</td></tr>
              <tr><td>2</td><td><strong>Bonus (t1)</strong></td><td class="meta">Essences (02/27/28), Trials Boons, Gems (44/45), Pets, Medallions, Equipment</td></tr>
              <tr><td>3</td><td><strong>Multiplier (t2)</strong></td><td class="meta">Khael'dar Fury (07), Drakulya (14), Pets (102/118/134/150), Divinity DR Overcap</td></tr>
              <tr><td>4</td><td><strong>Mastery (t3)</strong></td><td class="meta">Myrralin Power (25), Pets (157/164/167/168), Overcaps (Atk Spd / Enemy HP)</td></tr>
              <tr><td>5</td><td><strong>Apotheosis (t4)</strong></td><td class="meta">Berserker, Elementalist, Pioneer, Druid skill trees</td></tr>
              <tr><td>6</td><td><strong>Gemcraft (t5)</strong></td><td class="meta">Unique &amp; Set Gems (Bloodforce, Deadeye, Primal Convergence, etc.)</td></tr>
              <tr><td>7</td><td><strong>Taverncraft (t6)</strong></td><td class="meta">Reserved / Tavern synergies</td></tr>
              <tr><td>8</td><td><strong>Soulcraft (t7)</strong></td><td class="meta">Mausoleum Relic Base, Affix &amp; Suffix stats</td></tr>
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
          <li class="slot-item"><div><strong>Empowered Boons</strong><div class="meta">Multiplies Boon stats &amp; Curse penalties by 1.5 + 0.5 × Empower Lv + Archon's Covenant 2-pc (1 × (Rarity + 1))</div></div><span class="badge equip">${empMult}× (Lv.${empLvl}${empInfo.archonActive ? ` +${empInfo.archonBonus}` : ''})</span></li>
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

