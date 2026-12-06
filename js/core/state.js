// Live save references, active loadout sets, and persisted UI state

let S = window.GAIADON_SUMMARY;
const T = window.GAIADON_TABLES;


let currentEssSet, currentGemSet, currentPetSet, currentHeroSet, currentRelicSet;
function recomputeSets() {
  currentEssSet = new Set(S.current_loadout.essences_empowered.map(e => e.essence_id));
  currentGemSet = new Set(S.current_loadout.gems_equipped.map(g => g.gem_id));
  currentPetSet = new Set(S.current_loadout.pets_active.map(p => p.id));
  currentHeroSet = new Set(S.current_loadout.heroes_active.map(h => h.id));
  currentRelicSet = new Set(S.current_loadout.relics_equipped.map(r => r.instance_id));
}
recomputeSets();


const CUSTOM_PRESETS_KEY = 'gaiadon_custom_presets';
function loadCustomPresets() {
  try {
    const raw = localStorage.getItem(CUSTOM_PRESETS_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}
function saveCustomPresets(list) {
  localStorage.setItem(CUSTOM_PRESETS_KEY, JSON.stringify(list));
}

function loadAppliedMap() {
  try {
    const raw = localStorage.getItem('gaiadon_applied');
    const parsed = raw ? JSON.parse(raw) : {};
    return (parsed && typeof parsed === 'object' && !Array.isArray(parsed)) ? parsed : {};
  } catch {
    return {};
  }
}
let sheetFilterQuery = '';
const expandedOptimalRows = new Set();
let liveSyncState = { status: '', cls: '' };


let selectedConditions = (() => {
  try {
    const raw = JSON.parse(localStorage.getItem('gaiadon_conditions') || 'null');
    const valid = Array.isArray(raw) ? raw.filter(k => CONDITIONS[k]) : [];
    if (valid.length) return new Set(valid);
  } catch {}
  return new Set(['hero_dps', 'doomed_spire', 'boss_dmg']);
})();
function saveSelectedConditions() {
  localStorage.setItem('gaiadon_conditions', JSON.stringify([...selectedConditions]));
}
const savedStance = localStorage.getItem('gaiadon_stance');
let buildStance = ['survivability', 'balanced', 'glass_cannon'].includes(savedStance) ? savedStance : 'survivability';
let weeklyEventActive = localStorage.getItem('gaiadon_weekly_event') === '1';
function saveWeeklyEvent(val) {
  weeklyEventActive = Boolean(val);
  localStorage.setItem('gaiadon_weekly_event', weeklyEventActive ? '1' : '0');
}
let liveCurseBugMode = localStorage.getItem('gaiadon_live_curse_bug') === '1';
function saveLiveCurseBugMode(val) {
  liveCurseBugMode = Boolean(val);
  localStorage.setItem('gaiadon_live_curse_bug', liveCurseBugMode ? '1' : '0');
}
const savedUpgradeMode = localStorage.getItem('gaiadon_upgrade_mode');
let upgradeMode = ['current', 'reachable', 'max_potential'].includes(savedUpgradeMode)
  ? savedUpgradeMode
  : (localStorage.getItem('gaiadon_project_upgraded') === '1' ? 'max_potential' : 'current');
function saveUpgradeMode(val) {
  upgradeMode = ['current', 'reachable', 'max_potential'].includes(val) ? val : 'current';
  localStorage.setItem('gaiadon_upgrade_mode', upgradeMode);
}

