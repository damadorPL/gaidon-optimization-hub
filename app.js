document.getElementById('tabs').addEventListener('click', e => {
  const btn = e.target.closest('.tab-btn');
  if (!btn) return;
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  btn.classList.add('active');
  const tab = btn.dataset.tab;
  localStorage.setItem('gaiadon_active_tab', tab);
  if (tab === 'sheet') renderSheet();
  else if (tab === 'character') renderCharacter();
  else if (tab === 'farmfloor') renderFarmFloor();
  else if (tab === 'upgrades') renderUpgrades();
  else if (tab === 'calc') renderCalc();
  else if (tab === 'craft') renderCraft();
  else if (tab === 'guide') renderGuide();
  else renderSetup();
});

function refreshActiveTab() {
  const active = document.querySelector('.tab-btn.active')?.dataset.tab || 'sheet';
  initHeader();
  if (active === 'sheet') renderSheet();
  else if (active === 'character') renderCharacter();
  else if (active === 'farmfloor') renderFarmFloor();
  else if (active === 'upgrades') renderUpgrades();
  else if (active === 'calc') renderCalc();
  else if (active === 'craft') renderCraft();
  else if (active === 'guide') renderGuide();
  else renderSetup();
}

document.getElementById('btn-reload-live').addEventListener('click', async () => {
  try {
    const res = await fetch('/api/reload');
    const data = await res.json();
    if (!data.ok) throw new Error(data.error || 'Reload failed');
    S = data.summary;
    recomputeSets();
    refreshActiveTab();
  } catch (err) {
    alert('Live reload requires running start_hub.bat (local server on http://127.0.0.1:8765/).\nOr use "Load JSON Save" to load data/savedata_summary.json.');
  }
});

document.getElementById('file-load-json').addEventListener('change', async (e) => {
  const file = e.target.files[0];
  if (!file) return;
  try {
    const parsed = JSON.parse(await file.text());
    if (!parsed.current_loadout || !parsed.progression) {
      throw new Error('Please select a savedata_summary.json file.');
    }
    S = parsed;
    recomputeSets();
    refreshActiveTab();
  } catch (err) {
    alert('Failed to load JSON: ' + err.message);
  } finally {
    e.target.value = '';
  }
});

function initAutoSyncSSE() {
  if (location.protocol === 'file:' || typeof EventSource === 'undefined') return;
  liveSyncState = { status: 'Auto-Sync: Connecting...', cls: 'connecting' };
  initHeader();
  const es = new EventSource('/api/events');
  es.onopen = () => {
    liveSyncState = { status: 'Auto-Sync: Live', cls: '' };
    initHeader();
  };
  es.addEventListener('save_updated', e => {
    try {
      const payload = JSON.parse(e.data);
      const summary = payload.summary || payload;
      if (!summary || !summary.current_loadout || !summary.progression) return;
      S = summary;
      recomputeSets();
      const ts = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      liveSyncState = { status: `Auto-Sync: Updated ${ts}`, cls: '' };
      refreshActiveTab();
    } catch (err) {
      console.error('SSE save_updated parse error:', err);
    }
  });
  es.onerror = () => {
    liveSyncState = { status: 'Auto-Sync: Reconnecting...', cls: 'error' };
    initHeader();
  };
}

const savedTab = localStorage.getItem('gaiadon_active_tab');
const initialTabBtn = savedTab && document.querySelector(`.tab-btn[data-tab="${savedTab}"]`);
if (initialTabBtn) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
  initialTabBtn.classList.add('active');
}
refreshActiveTab();
initAutoSyncSSE();
