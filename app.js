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

const saveDirModal = document.getElementById('save-dir-modal');
const saveDirInput = document.getElementById('save-dir-input');
const saveDirCurrent = document.getElementById('save-dir-current');
const saveDirError = document.getElementById('save-dir-error');

function showSaveDirError(msg) {
  if (!msg) {
    saveDirError.textContent = '';
    saveDirError.classList.add('hidden');
  } else {
    saveDirError.textContent = msg;
    saveDirError.classList.remove('hidden');
  }
}

function closeSaveDirModal() {
  saveDirModal.classList.add('hidden');
  showSaveDirError('');
}

async function openSaveDirModal(initialError = '') {
  if (location.protocol === 'file:') {
    alert('Setting a live save folder requires running start_hub.bat (local server on http://127.0.0.1:8765/).');
    return;
  }
  showSaveDirError(initialError);
  saveDirCurrent.textContent = 'Checking current save path...';
  saveDirModal.classList.remove('hidden');
  try {
    const res = await fetch('/api/save-path');
    const info = await res.json();
    if (info.ok) {
      const statusLabel = info.exists ? 'Found' : 'Not found';
      const sourceLabel = info.isCustom ? 'Custom' : 'Default';
      saveDirCurrent.textContent = `Current (${sourceLabel}, ${statusLabel}): ${info.savePath}`;
      if (!saveDirInput.value || initialError) {
        saveDirInput.value = info.saveDir || '';
      }
    }
  } catch {
    saveDirCurrent.textContent = 'Could not reach local server. Make sure start_hub.bat is running.';
  }
  setTimeout(() => { saveDirInput.focus(); saveDirInput.select(); }, 20);
}

async function applySaveDir(payload) {
  showSaveDirError('');
  try {
    const res = await fetch('/api/save-path', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    if (!data.ok) {
      showSaveDirError(data.error || 'Could not find savedata.bin in that directory.');
      return;
    }
    if (data.summary) {
      S = data.summary;
      recomputeSets();
    }
    liveSyncState = data.exists
      ? { status: 'Auto-Sync: Live', cls: '' }
      : { status: 'Save Not Found — Set Folder', cls: 'error' };
    refreshActiveTab();
    closeSaveDirModal();
  } catch {
    showSaveDirError('Failed to contact local server. Make sure start_hub.bat is running.');
  }
}

document.getElementById('btn-set-save-dir').addEventListener('click', () => openSaveDirModal());
document.getElementById('btn-save-dir-close').addEventListener('click', closeSaveDirModal);
document.getElementById('btn-save-dir-cancel').addEventListener('click', closeSaveDirModal);
document.getElementById('btn-save-dir-apply').addEventListener('click', () => {
  applySaveDir({ path: saveDirInput.value });
});
document.getElementById('btn-save-dir-reset').addEventListener('click', () => {
  saveDirInput.value = '';
  applySaveDir({ reset: true });
});
saveDirInput.addEventListener('keydown', e => {
  if (e.key === 'Enter') {
    e.preventDefault();
    applySaveDir({ path: saveDirInput.value });
  }
});
saveDirModal.addEventListener('click', e => {
  if (e.target === saveDirModal) closeSaveDirModal();
});
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && !saveDirModal.classList.contains('hidden')) closeSaveDirModal();
});
document.getElementById('save-meta').addEventListener('click', e => {
  if (e.target.closest('.live-sync-ind.error')) openSaveDirModal();
});

document.getElementById('btn-reload-live').addEventListener('click', async () => {
  let res;
  let data;
  try {
    res = await fetch('/api/reload');
    data = await res.json();
  } catch (err) {
    alert('Live reload requires running start_hub.bat (local server on http://127.0.0.1:8765/).\nOr use "Load JSON Save" to load data/savedata_summary.json.');
    return;
  }
  if (!data.ok) {
    if (data.code === 'SAVE_NOT_FOUND') {
      openSaveDirModal(data.error || 'Could not find savedata.bin at the default location.');
      return;
    }
    alert('Reload failed: ' + (data.error || 'Unknown error'));
    return;
  }
  S = data.summary;
  recomputeSets();
  refreshActiveTab();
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
  es.onopen = async () => {
    try {
      const res = await fetch('/api/save-path');
      const info = await res.json();
      if (info.ok && !info.exists) {
        liveSyncState = { status: 'Save Not Found — Set Folder', cls: 'error' };
        initHeader();
        return;
      }
    } catch {}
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
