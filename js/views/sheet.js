// Optimization Sheet tab view (6-step actionable loadout table + CSV export)

function renderSheet() {
  const rows = computeMultiConditionRows(selectedConditions);
  const doneMap = loadAppliedMap();
  const changeRows = rows.filter(r => r.status === 'CHANGE');
  const appliedCount = changeRows.filter(r => doneMap[r.id]).length;
  const pendingCount = changeRows.length - appliedCount;
  const pct = changeRows.length ? Math.round((appliedCount / changeRows.length) * 100) : 100;

  let html = renderReadinessPanel(selectedConditions) + renderPresetBoxHtml(
    `<div style="font-size:0.84rem;color:var(--text);">Pending swaps: <strong style="color:var(--accent);">${pendingCount}</strong> (${appliedCount}/${changeRows.length} applied) • Save: <code>${S.generated_at.slice(0,19)}</code></div>`,
    `<div class="progress-bar-wrap"><div class="progress-bar-fill" style="width:${pct}%"></div></div>`
  ) + `
    <div class="controls">
      <input type="text" id="sheet-filter" value="${escapeHtml(sheetFilterQuery)}" placeholder="Filter steps (e.g. Gems, Pets, Boons, CHANGE)..." style="min-width:240px;" />
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === '' ? 'active' : ''}" data-qf="">All</button>
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === 'change' ? 'active' : ''}" data-qf="change">Pending Only</button>
      <button class="preset-pill quick-filter-btn ${sheetFilterQuery === 'optimal' ? 'active' : ''}" data-qf="optimal">Optimal Only</button>
      <button class="btn" id="btn-export-csv">Export Multi-Condition Sheet (CSV)</button>
      <button class="btn btn-secondary" id="btn-reset-checks">Reset Checkmarks</button>
    </div>
    <div class="table-wrap">
      <table id="opt-table">
        <thead>
          <tr>
            <th title="Mark step as applied locally (saved in browser)">Done</th>
            <th>Step</th>
            <th>System</th>
            <th>Status</th>
            <th title="Currently equipped/active items in your live save">Current Save</th>
            <th title="Items to swap out for the selected preset">Remove / Unequip</th>
            <th title="Recommended replacements, relic rolls, and Trials Boons">Proposed Change (Equip / Upgrade)</th>
            <th title="Summary of stat gains, losses, and floor/XP impact">Impact</th>
          </tr>
        </thead>
        <tbody>
          ${rows.map(r => {
            const checked = !!doneMap[r.id];
            const effStatus = r.status === 'OPTIMAL' ? 'OPTIMAL' : (checked ? 'APPLIED' : 'CHANGE');
            const badge = r.status === 'OPTIMAL'
              ? '<span class="badge keep">OPTIMAL</span>'
              : (checked ? '<span class="badge keep">APPLIED</span>' : '<span class="badge equip">CHANGE</span>');
            const curArr = Array.isArray(r.currentArr) ? r.currentArr : String(r.current || '').split(', ').filter(Boolean);
            const isCollapsible = effStatus === 'OPTIMAL' && curArr.length > 0 && !(curArr.length === 1 && curArr[0] === 'None');
            const isExpanded = expandedOptimalRows.has(r.id);
            const rowCls = [
              checked ? 'row-applied' : '',
              isCollapsible && !isExpanded ? 'row-optimal-collapsed' : ''
            ].filter(Boolean).join(' ');
            const curChipsHtml = r.currentHtml || renderChips(r.currentArr || r.current, 'chip-muted');
            const currentCellHtml = isCollapsible
              ? `<button type="button" class="opt-collapse-toggle" data-id="${r.id}" data-count="${curArr.length}" aria-expanded="${isExpanded}"><span class="opt-collapse-chevron">${isExpanded ? '▾' : '▸'}</span> ${isExpanded ? `Hide ${curArr.length} items` : `${curArr.length} optimal items`}</button><div class="opt-collapsible-chips">${curChipsHtml}</div>`
              : curChipsHtml;
            return `<tr data-status="${effStatus.toLowerCase()}" class="${rowCls}">
              <td><input type="checkbox" class="apply-chk" data-id="${r.id}" ${checked ? 'checked' : ''} /></td>
              <td><span class="badge bucket">${r.step}</span></td>
              <td><strong>${r.system}</strong></td>
              <td>${badge}</td>
              <td>${currentCellHtml}</td>
              <td>${r.removeHtml || renderChips(r.removeArr || r.remove, 'chip-drop')}</td>
              <td>${r.equipHtml || renderChips(r.equipArr || r.equip, 'chip-add')}</td>
              <td class="meta">${r.impact}</td>
            </tr>`;
          }).join('')}
        </tbody>
      </table>
    </div>`;
  document.getElementById('app-content').innerHTML = html;

  bindPresetBoxEvents(renderSheet);
  const applyFilter = q => {
    const lq = q.trim().toLowerCase();
    const isStatusFilter = lq === 'change' || lq === 'applied' || lq === 'optimal';
    for (const tr of document.querySelectorAll('#opt-table tbody tr')) {
      const show = isStatusFilter
        ? tr.dataset.status === lq
        : tr.textContent.toLowerCase().includes(lq);
      tr.style.display = show ? '' : 'none';
    }
    document.querySelectorAll('.quick-filter-btn').forEach(btn => {
      btn.classList.toggle('active', btn.dataset.qf === lq);
    });
  };
  applyFilter(sheetFilterQuery);
  document.getElementById('sheet-filter').addEventListener('input', e => {
    sheetFilterQuery = e.target.value;
    applyFilter(sheetFilterQuery);
  });
  document.querySelectorAll('.quick-filter-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      sheetFilterQuery = btn.dataset.qf;
      renderSheet();
    });
  });
  document.querySelectorAll('.apply-chk').forEach(chk => {
    chk.addEventListener('change', e => {
      const m = loadAppliedMap();
      m[e.target.dataset.id] = e.target.checked;
      localStorage.setItem('gaiadon_applied', JSON.stringify(m));
      renderSheet();
    });
  });
  document.querySelectorAll('.opt-collapse-toggle').forEach(btn => {
    btn.addEventListener('click', () => {
      const id = btn.dataset.id;
      const count = btn.dataset.count;
      const expand = !expandedOptimalRows.has(id);
      if (expand) expandedOptimalRows.add(id);
      else expandedOptimalRows.delete(id);
      const tr = btn.closest('tr');
      if (tr) tr.classList.toggle('row-optimal-collapsed', !expand);
      btn.setAttribute('aria-expanded', String(expand));
      btn.innerHTML = `<span class="opt-collapse-chevron">${expand ? '▾' : '▸'}</span> ${expand ? `Hide ${count} items` : `${count} optimal items`}`;
    });
  });
  document.getElementById('btn-reset-checks').addEventListener('click', () => {
    localStorage.removeItem('gaiadon_applied');
    renderSheet();
  });
  document.getElementById('btn-export-csv').addEventListener('click', () => {
    const esc = v => `"${String(v).replace(/"/g, '""')}"`;
    const csv = [
      ['Mode','Save Timestamp','Step','System','Status','Current Save','Remove','Proposed Change','Impact'].map(esc).join(','),
      ...rows.map(r => {
        const effStatus = r.status === 'OPTIMAL' ? 'OPTIMAL' : (doneMap[r.id] ? 'APPLIED' : 'CHANGE');
        return [buildStance, S.generated_at, r.step, r.system, effStatus, r.current, r.remove, r.equip, r.impact].map(esc).join(',');
      })
    ].join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `gaiadon_${buildStance}_${[...selectedConditions].join('_')}.csv`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
}

