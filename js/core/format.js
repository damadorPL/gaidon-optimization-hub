// Formatting, escaping, rarity color, and in-game shorthand value helpers

function escapeHtml(str) {
  return String(str).replace(/[&<>"']/g, ch => ({ '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;' }[ch]));
}


function fmtRarityHtml(name, rarity, isPet = false) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const map = isPet ? PET_TIER_COLORS : RELIC_RARITY_COLORS;
  const col = map[rarity ?? 0] || '#ffffff';
  return `<span style="color:${col};">${esc(name)}</span>`;
}

function fmtRelic(r) {
  const base = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
  const af = r.affix && r.affix !== 'NONE' ? `${r.affix[0] + r.affix.slice(1).toLowerCase()} ` : '';
  const sf = r.suffix && r.suffix !== 'NONE' ? ` of ${r.suffix[0] + r.suffix.slice(1).toLowerCase()}` : '';
  return `${af}${base}${sf} (T${r.tier} F${r.floor})`;
}

function fmtRelicHtml(r) {
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const base = RELIC_NAMES[r.relic_id] || `Relic ${r.relic_id}`;
  const af = r.affix && r.affix !== 'NONE' ? `${r.affix[0] + r.affix.slice(1).toLowerCase()}` : '';
  const sf = r.suffix && r.suffix !== 'NONE' ? `of ${r.suffix[0] + r.suffix.slice(1).toLowerCase()}` : '';
  const rarCol = RELIC_RARITY_COLORS[r.rarity ?? 0] || '#ffffff';
  const parts = [];
  if (af) parts.push(`<span style="color:#d4943c;">${esc(af)}</span>`);
  parts.push(`<span style="color:${rarCol};">${esc(base)}</span>`);
  if (sf) parts.push(`<span style="color:#8a7fc8;">${esc(sf)}</span>`);
  parts.push(`<span class="meta">(T${r.tier} F${r.floor})</span>`);
  return parts.join(' ');
}


function formatStat(s) {
  const m = String(s).match(/^([A-Z0-9_]+)(?:\(([^)]+)\))?$/);
  if (!m) return s;
  const fallback = m[1].replace(/_/g, ' ').toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
  const name = STAT_DISPLAY[m[1]] || fallback;
  const b = m[2] && BUCKET_DISPLAY[m[2]] ? ` (${BUCKET_DISPLAY[m[2]]})` : '';
  return name + b;
}


function renderChips(items, cls = 'chip-muted') {
  const arr = Array.isArray(items) ? items : String(items).split(', ').filter(Boolean);
  if (!arr.length || (arr.length === 1 && arr[0] === 'None')) return '<span class="meta">None</span>';
  return '<div class="chip-list">' + arr.map(x => `<span class="chip ${cls}">${x}</span>`).join('') + '</div>';
}


function parseInGameVal(raw) {
  const s = String(raw || '').trim().toLowerCase().replace(/%/g, '').replace(/,/g, '');
  const m = s.match(/^([+-]?\d*\.?\d+(?:e[+-]?\d+)?)([kmbt])?$/i);
  if (!m) return NaN;
  const mul = { k: 1e3, m: 1e6, b: 1e9, t: 1e12 }[m[2]] || 1;
  return parseFloat(m[1]) * mul;
}

function fmtInGameVal(val, isPct) {
  if (!Number.isFinite(val)) return '—';
  let str;
  if (Math.abs(val) >= 1e9) str = val.toExponential(2).replace('e+', 'e');
  else if (Math.abs(val) >= 1e6) str = `${(val / 1e6).toFixed(2)}m`;
  else if (Math.abs(val) >= 1e3) str = `${(val / 1e3).toFixed(2)}k`;
  else str = Number.isInteger(val) ? String(val) : val.toFixed(2).replace(/\.00$/, '');
  return str + (isPct ? '%' : '');
}

