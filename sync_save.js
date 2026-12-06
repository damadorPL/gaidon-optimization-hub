const fs = require('fs');
const os = require('os');
const path = require('path');
const crypto = require('crypto');
const http = require('http');

const USER_DATA_DIR = process.env.APPDATA || (
  process.platform === 'darwin'
    ? path.join(os.homedir(), 'Library', 'Application Support')
    : process.platform === 'win32'
      ? path.join(os.homedir(), 'AppData', 'Roaming')
      : (process.env.XDG_DATA_HOME || path.join(os.homedir(), '.local', 'share'))
);

const GODOT_DIR_NAME = process.platform === 'linux' ? 'godot' : 'Godot';

const DEFAULT_SAVE_BIN_PATH = path.join(
  USER_DATA_DIR,
  GODOT_DIR_NAME,
  'app_userdata',
  'Gaiadon- Eternal Quest',
  'savedata.bin'
);
const ROOT_DIR = __dirname;
const DATA_DIR = path.join(ROOT_DIR, 'data');
const SAVE_CONFIG_PATH = path.join(DATA_DIR, 'save_config.json');

function stripQuotes(p) {
  const s = String(p || '').trim();
  if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) {
    return s.slice(1, -1).trim();
  }
  return s;
}

function resolveSaveBinPath(inputPath) {
  let cleaned = stripQuotes(inputPath);
  if (!cleaned) return null;
  if (cleaned === '~') {
    cleaned = os.homedir();
  } else if (cleaned.startsWith('~/') || cleaned.startsWith('~\\')) {
    cleaned = path.join(os.homedir(), cleaned.slice(2));
  }
  const resolved = path.resolve(cleaned);
  if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
    return resolved;
  }
  const candidates = [
    path.join(resolved, 'savedata.bin'),
    path.join(resolved, 'Gaiadon- Eternal Quest', 'savedata.bin'),
    path.join(resolved, 'app_userdata', 'Gaiadon- Eternal Quest', 'savedata.bin'),
    path.join(resolved, 'Godot', 'app_userdata', 'Gaiadon- Eternal Quest', 'savedata.bin'),
    path.join(resolved, 'godot', 'app_userdata', 'Gaiadon- Eternal Quest', 'savedata.bin'),
  ];
  for (const cand of candidates) {
    if (fs.existsSync(cand) && fs.statSync(cand).isFile()) {
      return cand;
    }
  }
  return resolved.toLowerCase().endsWith('.bin') ? resolved : path.join(resolved, 'savedata.bin');
}

function getCliSaveArg() {
  const args = process.argv.slice(2);
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === '--save-dir' || a === '--save-path') {
      return args[i + 1] || null;
    }
    if (a.startsWith('--save-dir=')) return a.slice('--save-dir='.length);
    if (a.startsWith('--save-path=')) return a.slice('--save-path='.length);
  }
  return null;
}

function loadConfiguredSavePath() {
  const cliArg = getCliSaveArg();
  if (cliArg) return resolveSaveBinPath(cliArg);
  const envPath = process.env.GAIADON_SAVE_PATH || process.env.GAIADON_SAVE_DIR;
  if (envPath) return resolveSaveBinPath(envPath);
  try {
    if (fs.existsSync(SAVE_CONFIG_PATH)) {
      const cfg = JSON.parse(fs.readFileSync(SAVE_CONFIG_PATH, 'utf8'));
      if (cfg && cfg.savePath) return resolveSaveBinPath(cfg.savePath);
    }
  } catch {}
  return DEFAULT_SAVE_BIN_PATH;
}

function persistSavePath(savePath) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
  fs.writeFileSync(SAVE_CONFIG_PATH, JSON.stringify({ savePath }, null, 2));
}

function clearPersistedSavePath() {
  if (fs.existsSync(SAVE_CONFIG_PATH)) fs.unlinkSync(SAVE_CONFIG_PATH);
}

let currentSaveBinPath = loadConfiguredSavePath();

function decryptGdec(buf, pass = 'LibraryWorldRender') {
  if (buf.subarray(0, 4).toString('ascii') !== 'GDEC') {
    throw new Error('Not a valid GDEC file');
  }
  const md5Expected = buf.subarray(4, 20);
  const origLen = Number(buf.readBigUInt64LE(20));
  const iv = buf.subarray(28, 44);
  const enc = buf.subarray(44);
  const keyHex = crypto.createHash('md5').update(pass, 'utf8').digest('hex');
  const decipher = crypto.createDecipheriv('aes-256-cfb', Buffer.from(keyHex, 'ascii'), iv);
  decipher.setAutoPadding(false);
  const dec = Buffer.concat([decipher.update(enc), decipher.final()]).subarray(0, origLen);
  const md5Actual = crypto.createHash('md5').update(dec).digest();
  if (!md5Actual.equals(md5Expected)) {
    throw new Error('Save MD5 mismatch');
  }
  return dec;
}

function decodeVariantStream(buf) {
  let pos = 0;
  const u32 = () => { const v = buf.readUInt32LE(pos); pos += 4; return v; };
  const i32 = () => { const v = buf.readInt32LE(pos); pos += 4; return v; };
  const i64 = () => { const v = Number(buf.readBigInt64LE(pos)); pos += 8; return v; };
  const f32 = () => { const v = buf.readFloatLE(pos); pos += 4; return v; };
  const f64 = () => { const v = buf.readDoubleLE(pos); pos += 8; return v; };
  const readStr = () => {
    const len = u32();
    const s = buf.subarray(pos, pos + len).toString('utf8');
    pos += len + ((4 - (len % 4)) % 4);
    return s;
  };
  const readVar = () => {
    const hdr = u32(), type = hdr & 0xFFFF, flags = hdr >>> 16;
    switch (type) {
      case 0: return null;
      case 1: return u32() !== 0;
      case 2: return (flags & 1) ? i64() : i32();
      case 3: return (flags & 1) ? f64() : f32();
      case 4: case 21: return readStr();
      case 5: return (flags & 1) ? [f64(), f64()] : [f32(), f32()];
      case 6: return [i32(), i32()];
      case 7: return [f32(), f32(), f32(), f32()];
      case 27: {
        const cnt = u32() & 0x7FFFFFFF, obj = {};
        for (let i = 0; i < cnt; i++) obj[String(readVar())] = readVar();
        return obj;
      }
      case 28: {
        const cnt = u32() & 0x7FFFFFFF, arr = [];
        for (let i = 0; i < cnt; i++) arr.push(readVar());
        return arr;
      }
      case 29: { const l = u32(); pos += l + ((4 - (l % 4)) % 4); return `<PackedByteArray:${l}>`; }
      case 30: { const l = u32(), a = []; for (let i = 0; i < l; i++) a.push(i32()); return a; }
      case 31: { const l = u32(), a = []; for (let i = 0; i < l; i++) a.push(i64()); return a; }
      case 32: { const l = u32(), a = []; for (let i = 0; i < l; i++) a.push(f32()); return a; }
      case 33: { const l = u32(), a = []; for (let i = 0; i < l; i++) a.push(f64()); return a; }
      case 34: { const l = u32(), a = []; for (let i = 0; i < l; i++) a.push(readStr()); return a; }
      default: throw new Error(`Unsupported Variant type ${type}`);
    }
  };
  return readVar();
}

function buildSummary(d, tables, prevSummary) {
  const toBig = arr => {
    if (!Array.isArray(arr)) return arr || 0;
    const v = arr[1] > 308 ? Number.MAX_VALUE : arr[0] * Math.pow(10, arr[1]);
    return Number.isFinite(v) ? v : Number.MAX_VALUE;
  };
  const eqGemIds = new Set(Object.values(d.gems.active_gems).map(x => String(x.gem_idx)));
  const eqRelicIds = new Set(Object.values(d.mausoleum.equipped_relics));
  const empEssMap = {};
  for (const [slot, info] of Object.entries(d.essences.empowered_slots)) {
    if (info.slotted_essence) empEssMap[info.slotted_essence] = slot;
  }

  const AFFIX_NAMES = [
    'BLAZING','TIDAL','VERDANT','UMBRAL','SAVAGE','ANCIENT','CORRUPTED','EMPOWERED',
    'ARCANE','INFERNAL','CELESTIAL','VICIOUS','WRATHFUL','FORSAKEN','TRAILBLAZER','RAGING',
    'FERAL','PRISMATIC','DISCIPLINED','RUNIC','RELENTLESS','GILDED','SOULBOUND','TOWERING',
    'SWIFT','RUTHLESS','RADIANT'
  ];
  const SUFFIX_NAMES = [
    'SLAUGHTER','DRUID','STORMS','HUNT','ETERNITY','VOID','FORTUNE','DOMINION',
    'ELEMENTALIST','PRECISION','BERSERKER','CONQUEST','WEAVER','TAINTED','ASCENSION','PIONEER',
    'FLAMES','TIDE','SHADOWS','DIVINITY','ELDERS','FURY','DISCIPLE','EMPOWERMENT',
    'MIGHT','FORGE','ETERNAL'
  ];

  // Update crafting_status ownership from live save while keeping recipe metadata
  const ownedGemIds = new Set(Object.values(d.gems.inventory).map(g => g.gem_id));
  const collectedRecipes = new Set(d.crafting.collected_recipes || []);
  const gemcutterLvl = d.crafting.crafters?.['1']?.level || 0;
  const craftableGems = (prevSummary?.crafting_status?.craftable_gems || []).map(cg => {
    const owned = ownedGemIds.has(cg.gem_id);
    const unlocked = cg.recipe_id ? collectedRecipes.has(cg.recipe_id) : false;
    let canCraftNow = !owned && unlocked && gemcutterLvl >= (cg.crafter_level_req || 0);
    const mats = (cg.mats || []).map(m => {
      let have = 0;
      if (m.name.startsWith('Gem:')) {
        const lvlMatch = m.name.match(/\(Lvl\s+(\d+)\)/i);
        const reqLvl = lvlMatch ? Number(lvlMatch[1]) : 15;
        const found = Object.values(d.gems.inventory).find(x => x.gem_id === m.item && x.level >= reqLvl);
        have = found ? 1 : 0;
      } else {
        const inv = d.inventory[String(m.item)];
        have = inv ? toBig(inv.amt) : 0;
      }
      const ok = have >= m.need;
      if (!ok) canCraftNow = false;
      return { ...m, have, ok };
    });
    return { ...cg, owned, recipe_unlocked: unlocked, can_craft_now: canCraftNow, mats };
  });

  return {
    generated_at: new Date().toISOString(),
    save_version: d.version,
    progression: {
      ascension_lvl: d.ascension_lvl,
      transcendence_lvl: d.transcendence_lvl,
      apotheosis_lvl: d.apotheosis_lvl,
      transcendence_sacrifice: d.ascension?.sacrifice?.transcendence?.level || 0,
      map_id: d.location.last_map_id,
      world_tier: d.location.world_tier,
      fame_level: d.fame.level,
      relic_fragments: d.inventory?.['260'] ? Math.round(toBig(d.inventory['260'].amt)) : 0,
      divinity_01: d.celestium.divinities['01'],
      vestiges: d.mausoleum?.vestiges || {},
      celestium_tower: {
        current_floor: d.celestium.towers?.['01']?.current_floor || 0,
        highest_floor: d.celestium.towers?.['01']?.highest_floor || 0,
        highest_cleared_floor: d.celestium.towers?.['01']?.highest_cleared_floor || 0,
        is_farming: Boolean(d.celestium.towers?.['01']?.is_farming),
        favour_level: d.celestium.towers?.['01']?.favour?.level || 0,
        favour_stats: Object.fromEntries(
          Object.entries(d.celestium.towers?.['01']?.favour?.stats || {}).map(([stId, types]) => [
            stId,
            Object.fromEntries(Object.entries(types || {}).map(([tId, val]) => [tId, toBig(val)]))
          ])
        ),
        kpm: d.celestium.towers?.['01']?.kpm?.current?.kpm || 0,
        kpm_floor: d.celestium.towers?.['01']?.kpm?.current?.floor ?? -1,
        kpm_prev: d.celestium.towers?.['01']?.kpm?.prev || { floor: -1, kpm: 0 }
      },
      onslaught_tiers: Object.entries(d.world_events?.onslaught || {}).map(([id, o]) => ({ id, rank: o.rank || 0, tier: o.tier || 0 })),
      festival_active_potion: d.festival?.active_potion || {}
    },
    apotheosis: {
      total_points: d.apotheosis.total_points,
      assigned_points: Object.values(d.apotheosis.disciplines).reduce((a, b) => a + b.points, 0),
      unspent_points: d.apotheosis.total_points - Object.values(d.apotheosis.disciplines).reduce((a, b) => a + b.points, 0),
      paragon_level: d.apotheosis.paragon.level,
      disciplines: d.apotheosis.disciplines
    },
    trials_boons: d.trials.boons,
    current_loadout: {
      essences_empowered: Object.entries(d.essences.empowered_slots || {})
        .filter(([, info]) => info && info.slotted_essence)
        .map(([slot, info]) => ({
          slot,
          essence_id: info.slotted_essence,
          name: tables.essences[info.slotted_essence]?.name || '',
          count: d.essences.essences[info.slotted_essence]?.count || 0
        })),
      gems_equipped: Object.entries(d.gems.active_gems || {})
        .filter(([, info]) => info && d.gems.inventory[String(info.gem_idx)])
        .map(([slot, info]) => {
          const g = d.gems.inventory[String(info.gem_idx)];
          const meta = tables.gems[g.gem_id];
          return { slot, gem_idx: info.gem_idx, gem_id: g.gem_id, name: meta?.name, level: g.level, rarity: g.rarity };
        }),
      heroes_active: (d.fame.active_heroes || []).map(id => ({ id, name: tables.hero_names[id] || id, rarity: d.fame.collected_heroes[id]?.rarity })),
      pets_active: (d.pets.active_pets || []).map(id => ({ id, name: tables.pet_names?.[id] || prevSummary?.current_loadout?.pets_active?.find(p => p.id === id)?.name || id })),
      relics_equipped: Object.entries(d.mausoleum.equipped_relics || {})
        .filter(([, rid]) => rid && d.mausoleum.relics[rid])
        .map(([slot, rid]) => {
          const r = d.mausoleum.relics[rid];
          const af = r.affix >= 0 ? AFFIX_NAMES[r.affix] : 'NONE';
          const sf = r.suffix >= 0 ? SUFFIX_NAMES[r.suffix] : 'NONE';
          return {
            slot, instance_id: rid, relic_id: r.relic_id, tier: r.tier, rarity: r.rarity, floor: r.floor,
            corruption: r.corruption ?? 0,
            affix: af, suffix: sf,
            base_stats: tables.relic_base[r.relic_id] || [],
            affix_stats: tables.relic_affixes[af] || [],
            suffix_stats: tables.relic_suffixes[sf] || []
          };
        })
    },
    owned_inventory: {
      essences: Object.entries(d.essences.essences).map(([id, e]) => ({
        id, name: tables.essences[id]?.name, count: e.count, rarity: e.rarity,
        empowered_slot: empEssMap[id] || null,
        stats: (tables.essences[id]?.stats || []).map(s => `${tables.stat_names[s.stat] || s.stat}(t${s.stat_type})`)
      })),
      gems: Object.entries(d.gems.inventory).map(([idx, g]) => ({
        idx, gem_id: g.gem_id, name: tables.gems[g.gem_id]?.name, level: g.level, rarity: g.rarity,
        equipped: eqGemIds.has(String(idx)),
        stats: (tables.gems[g.gem_id]?.stats || []).map(s => `${tables.stat_names[s.stat] || s.stat}(t${s.stat_type})`)
      })),
      pets_collected: Object.fromEntries(Object.entries(d.pets?.collected_pets || {}).map(([id, p]) => [id, { level: p.level || 0, rarity: p.rarity || 0, corruption: p.corruption || 0 }])),
      heroes_collected: Object.fromEntries(Object.entries(d.fame?.collected_heroes || {}).map(([id, h]) => [id, { rarity: h.rarity || 0, corruption: h.corruption || 0 }])),
      relics: Object.entries(d.mausoleum.relics).map(([id, r]) => {
        const af = r.affix >= 0 ? AFFIX_NAMES[r.affix] : 'NONE';
        const sf = r.suffix >= 0 ? SUFFIX_NAMES[r.suffix] : 'NONE';
        return {
          instance_id: id, relic_id: r.relic_id, tier: r.tier, rarity: r.rarity, floor: r.floor,
          corruption: r.corruption ?? 0,
          equipped: eqRelicIds.has(id),
          affix: af, suffix: sf,
          base_stats: tables.relic_base[r.relic_id] || [],
          affix_stats: tables.relic_affixes[af] || [],
          suffix_stats: tables.relic_suffixes[sf] || []
        };
      })
    },
    crafting_status: { gemcutter_level: gemcutterLvl, craftable_gems: craftableGems },
    doomed_spire_info: prevSummary?.doomed_spire_info
  };
}

function syncFromData(d, writeRawJson = true) {
  const tables = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'game_tables.json'), 'utf8'));
  const summaryPath = path.join(DATA_DIR, 'savedata_summary.json');
  const prevSummary = fs.existsSync(summaryPath) ? JSON.parse(fs.readFileSync(summaryPath, 'utf8')) : null;
  const summary = buildSummary(d, tables, prevSummary);
  if (writeRawJson) fs.writeFileSync(path.join(DATA_DIR, 'savedata.json'), JSON.stringify(d, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'savedata_summary.json'), JSON.stringify(summary, null, 2));
  fs.writeFileSync(path.join(DATA_DIR, 'bundle.js'), `window.GAIADON_SUMMARY = ${JSON.stringify(summary)};\nwindow.GAIADON_TABLES = ${JSON.stringify(tables)};\n`);
  return summary;
}

function syncOnce() {
  const raw = fs.readFileSync(currentSaveBinPath);
  const dec = decryptGdec(raw);
  const d = decodeVariantStream(dec.subarray(4));
  return syncFromData(d, true);
}

function syncFromSavedJson() {
  const d = JSON.parse(fs.readFileSync(path.join(DATA_DIR, 'savedata.json'), 'utf8'));
  return syncFromData(d, false);
}

if (process.argv.includes('--serve')) {
  const PORT = Number(process.env.PORT) || 8765;
  const MIME = { '.html': 'text/html', '.js': 'application/javascript', '.css': 'text/css', '.json': 'application/json', '.csv': 'text/csv', '.md': 'text/markdown' };
  const sseClients = new Set();

  function broadcastSse(payload) {
    const msg = `data: ${JSON.stringify(payload)}\n\n`;
    for (const client of sseClients) {
      try {
        client.write(msg);
      } catch {
        sseClients.delete(client);
      }
    }
  }

  let watchTimer = null;
  let activeWatcher = null;
  function startWatcher() {
    if (activeWatcher) {
      try { activeWatcher.close(); } catch {}
      activeWatcher = null;
    }
    if (watchTimer) {
      clearTimeout(watchTimer);
      watchTimer = null;
    }
    const saveDir = path.dirname(currentSaveBinPath);
    const saveFile = path.basename(currentSaveBinPath);
    if (!fs.existsSync(saveDir)) {
      console.log(`Save directory not found: ${saveDir}`);
      console.log('Use "Set Save Folder" in the UI (or pass --save-dir <path>) to point to your savedata.bin location.');
      return;
    }
    try {
      activeWatcher = fs.watch(saveDir, (evt, fname) => {
        if (fname && fname !== saveFile) return;
        if (watchTimer) clearTimeout(watchTimer);
        watchTimer = setTimeout(() => {
          watchTimer = null;
          if (!fs.existsSync(currentSaveBinPath)) return;
          try {
            const summary = syncOnce();
            console.log('Save file changed, synced:', summary.generated_at);
            broadcastSse({ type: 'save_updated', summary });
          } catch (e) {
            console.error('Auto-sync failed:', e.message);
          }
        }, 500);
      });
      console.log(`Watching save file: ${currentSaveBinPath}`);
    } catch (e) {
      console.error('Failed to watch save file:', e.message);
    }
  }
  startWatcher();

  function readJsonBody(req) {
    return new Promise((resolve, reject) => {
      let raw = '';
      req.on('data', chunk => {
        raw += chunk;
        if (raw.length > 65536) {
          reject(new Error('Request body too large'));
          req.destroy();
        }
      });
      req.on('end', () => {
        try {
          resolve(raw ? JSON.parse(raw) : {});
        } catch {
          reject(new Error('Invalid JSON body'));
        }
      });
      req.on('error', reject);
    });
  }

  function savePathInfo() {
    return {
      savePath: currentSaveBinPath,
      saveDir: path.dirname(currentSaveBinPath),
      exists: fs.existsSync(currentSaveBinPath),
      isCustom: currentSaveBinPath !== DEFAULT_SAVE_BIN_PATH,
      defaultSavePath: DEFAULT_SAVE_BIN_PATH,
    };
  }

  const server = http.createServer(async (req, res) => {
    const reqPath = req.url.split('?')[0];
    if (req.method === 'GET' && reqPath === '/api/events') {
      res.writeHead(200, {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        'Connection': 'keep-alive',
      });
      res.write(': connected\n\n');
      sseClients.add(res);
      req.on('close', () => sseClients.delete(res));
      return;
    }
    if (req.method === 'GET' && reqPath === '/api/save-path') {
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ ok: true, ...savePathInfo() }));
      return;
    }
    if (req.method === 'POST' && reqPath === '/api/save-path') {
      try {
        const body = await readJsonBody(req);
        if (body.reset) {
          clearPersistedSavePath();
          currentSaveBinPath = DEFAULT_SAVE_BIN_PATH;
          startWatcher();
          let summary = null;
          if (fs.existsSync(currentSaveBinPath)) {
            summary = syncOnce();
            broadcastSse({ type: 'save_updated', summary });
          }
          res.writeHead(200, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: true, ...savePathInfo(), summary }));
          return;
        }
        const resolved = resolveSaveBinPath(body.path);
        if (!resolved) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({ ok: false, error: 'Please enter a directory or file path.' }));
          return;
        }
        if (!fs.existsSync(resolved) || !fs.statSync(resolved).isFile()) {
          res.writeHead(400, { 'Content-Type': 'application/json' });
          res.end(JSON.stringify({
            ok: false,
            code: 'SAVE_NOT_FOUND',
            resolvedPath: resolved,
            error: `Could not find savedata.bin at: ${resolved}`,
          }));
          return;
        }
        persistSavePath(resolved);
        currentSaveBinPath = resolved;
        startWatcher();
        const summary = syncOnce();
        broadcastSse({ type: 'save_updated', summary });
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, ...savePathInfo(), summary }));
      } catch (e) {
        res.writeHead(400, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
      return;
    }
    if (reqPath === '/api/reload') {
      if (!fs.existsSync(currentSaveBinPath)) {
        res.writeHead(404, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({
          ok: false,
          code: 'SAVE_NOT_FOUND',
          ...savePathInfo(),
          error: `Save file not found at: ${currentSaveBinPath}`,
        }));
        return;
      }
      try {
        const summary = syncOnce();
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: true, summary }));
      } catch (e) {
        res.writeHead(500, { 'Content-Type': 'application/json' });
        res.end(JSON.stringify({ ok: false, error: e.message }));
      }
      return;
    }
    const urlPath = reqPath === '/' ? '/index.html' : reqPath;
    const filePath = path.resolve(ROOT_DIR, '.' + urlPath);
    if (!filePath.startsWith(ROOT_DIR + path.sep) || !fs.existsSync(filePath) || !fs.statSync(filePath).isFile()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    const ext = path.extname(filePath);
    res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(res);
  });
  server.listen(PORT, '127.0.0.1', () => {
    console.log(`Gaiadon Optimization Hub running at http://127.0.0.1:${PORT}/`);
    console.log('Click "Reload Live Save" in the UI anytime to pull latest savedata.bin!');
  });
} else if (process.argv.includes('--from-json')) {
  const s = syncFromSavedJson();
  console.log('Rebuilt summary from savedata.json:', s.generated_at, 'Floor:', s.progression.celestium_tower.current_floor, 'Highest:', s.progression.celestium_tower.highest_floor, 'Relic[0] corr:', s.current_loadout.relics_equipped[0]?.corruption);
} else {
  if (!fs.existsSync(currentSaveBinPath)) {
    console.error(`Save file not found at: ${currentSaveBinPath}`);
    console.error('Pass --save-dir <directory> or run "node sync_save.js --serve" and use "Set Save Folder" in the UI.');
    process.exit(1);
  }
  const s = syncOnce();
  console.log('Synced live save:', s.generated_at, 'Map:', s.progression.map_id, 'Apo unspent:', s.apotheosis.unspent_points);
}
