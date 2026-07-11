import { 
  getClients, 
  getVisits, 
  getClientZones, 
  updateZoneStatus, 
  getSettings,
  deleteClient,
  deleteVisit
} from './db.js';

// Format date to DD.MM.YYYY
export function formatDate(dateString) {
  if (!dateString) return '—';
  const parts = dateString.split('-');
  if (parts.length === 3) {
    return `${parts[2]}.${parts[1]}.${parts[0]}`;
  }
  const date = new Date(dateString);
  if (isNaN(date.getTime())) return dateString;
  const d = String(date.getDate()).padStart(2, '0');
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const y = date.getFullYear();
  return `${d}.${m}.${y}`;
}

// Format currency
export function formatMoney(amount) {
  return typeof amount === 'number' 
    ? `${amount.toLocaleString('ru-RU')} грн` 
    : '0 грн';
}

// Refresh all UI elements
export async function updateUI() {
  // Show loaders in tables
  showTableLoaders();
  
  try {
    await Promise.all([
      renderDashboard(),
      renderClients(),
      renderVisits(),
      renderAnesthesia(),
      populateClientDropdowns()
    ]);
  } catch (err) {
    console.error('Ошибка обновления интерфейса:', err.message);
  }
}

function showTableLoaders() {
  const tableIds = ['dashboard-recent-visits', 'clients-list-tbody', 'visits-list-tbody', 'anesthesia-list-tbody'];
  tableIds.forEach(id => {
    const el = document.getElementById(id);
    if (el) {
      const colCount = el.closest('table')?.querySelectorAll('thead th')?.length || 5;
      el.innerHTML = `<tr><td colspan="${colCount}" style="text-align: center; color: var(--text-muted); padding: 20px;">
        <span class="loading-spinner">Загрузка данных...</span>
      </td></tr>`;
    }
  });
}

// 1. DASHBOARD
async function renderDashboard() {
  const visits = await getVisits();
  const clients = await getClients();
  const settings = await getSettings();
  
  const today = new Date('2026-06-29'); // Set to mock date as per current time in metadata
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth(); // 0-indexed

  // Filters for current month
  const currentMonthVisits = visits.filter(v => {
    const vDate = new Date(v.date);
    return vDate.getFullYear() === currentYear && vDate.getMonth() === currentMonth;
  });

  // Today's visits
  const todayString = '2026-06-29'; // mock today's date
  const todayVisits = visits.filter(v => v.date === todayString);

  // Stats Calculations (Current month)
  const monthlyRevenue = currentMonthVisits.reduce((sum, v) => sum + (v.paidAmount || 0), 0);
  const monthlyAnesthesiaCost = currentMonthVisits.reduce((sum, v) => sum + (v.anesthesiaCost || 0), 0);
  const monthlyAdditionalSalesCost = currentMonthVisits.reduce((sum, v) => {
    return sum + (v.needleCost || 0) + (v.filmCost || 0) + (v.anestheticCost || 0) + (v.lotionsSpraysCost || 0);
  }, 0);
  const monthlyNetProfit = monthlyRevenue - monthlyAnesthesiaCost - monthlyAdditionalSalesCost;
  const monthlyDurationMin = currentMonthVisits.reduce((sum, v) => sum + (v.duration || 0), 0);
  const monthlyHours = parseFloat((monthlyDurationMin / 60).toFixed(1));
  const avgCheck = currentMonthVisits.length > 0 
    ? Math.round(monthlyRevenue / currentMonthVisits.length) 
    : 0;

  // Render Stats
  document.getElementById('stat-revenue-month').textContent = formatMoney(monthlyRevenue);
  document.getElementById('stat-net-profit').textContent = formatMoney(monthlyNetProfit);
  document.getElementById('stat-hours').textContent = `${monthlyHours} ч`;
  document.getElementById('stat-avg-check').textContent = formatMoney(avgCheck);
  
  // Dashboard sidebar insights
  // 1. Average hourly income (all time to make it stable)
  const totalRevenue = visits.reduce((sum, v) => sum + (v.paidAmount || 0), 0);
  const totalDurationMin = visits.reduce((sum, v) => sum + (v.duration || 0), 0);
  const totalHours = totalDurationMin / 60;
  const hourlyIncome = totalHours > 0 ? Math.round(totalRevenue / totalHours) : 0;
  document.getElementById('metric-hourly-income').textContent = `${hourlyIncome.toLocaleString('ru-RU')} грн/ч`;

  // 2. Anesthetic grams consumed this month
  const monthlyAnestheticGrams = currentMonthVisits.reduce((sum, v) => sum + (v.anesthesiaWeight || 0), 0);
  document.getElementById('metric-anesthetic-month').textContent = `${monthlyAnestheticGrams.toFixed(1)} г`;

  // 3. Today's revenue
  const todayRevenue = todayVisits.reduce((sum, v) => sum + (v.paidAmount || 0), 0);
  document.getElementById('metric-revenue-today').textContent = formatMoney(todayRevenue);

  // Render Recent Visits Table (Max 5)
  const recentVisits = [...visits].sort((a, b) => new Date(b.date) - new Date(a.date)).slice(0, 5);
  const recentVisitsTbody = document.getElementById('dashboard-recent-visits');
  recentVisitsTbody.innerHTML = '';

  if (recentVisits.length === 0) {
    recentVisitsTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Посещений пока нет. Нажмите "Добавить визит"</td></tr>`;
  } else {
    recentVisits.forEach(v => {
      const client = clients.find(c => c.id === v.clientId) || { name: 'Неизвестный' };
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDate(v.date)}</td>
        <td><strong class="client-link" data-id="${v.clientId}" style="color: var(--accent-secondary); cursor: pointer;">${client.name}</strong></td>
        <td><span class="badge badge-info">${v.zone}</span></td>
        <td>${v.duration} мин</td>
        <td>${formatMoney(v.cost)}</td>
        <td><span class="badge ${v.paidAmount >= v.cost ? 'badge-success' : 'badge-warning'}">${formatMoney(v.paidAmount)}</span></td>
      `;
      recentVisitsTbody.appendChild(tr);
    });
  }

  // Render Idle Clients (>60 days)
  const idleClientsDiv = document.getElementById('dashboard-idle-clients');
  idleClientsDiv.innerHTML = '';

  const idleList = [];
  clients.forEach(client => {
    const clientVisits = visits.filter(v => v.clientId === client.id);
    let lastVisitDate = null;
    
    if (clientVisits.length > 0) {
      clientVisits.sort((a, b) => new Date(b.date) - new Date(a.date));
      lastVisitDate = new Date(clientVisits[0].date);
    } else if (client.firstVisitDate) {
      lastVisitDate = new Date(client.firstVisitDate);
    }

    if (lastVisitDate) {
      const diffTime = Math.abs(today - lastVisitDate);
      const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
      
      if (diffDays > 60) {
        idleList.push({
          client,
          days: diffDays,
          lastDate: lastVisitDate
        });
      }
    }
  });

  idleList.sort((a, b) => b.days - a.days);

  if (idleList.length === 0) {
    idleClientsDiv.innerHTML = `<div style="text-align: center; color: var(--text-muted); padding: 15px; font-size: 0.9rem;">Все клиенты активны! 👍</div>`;
  } else {
    idleList.forEach(item => {
      const row = document.createElement('div');
      row.className = 'metric-row';
      row.innerHTML = `
        <div class="metric-info">
          <strong class="client-link" data-id="${item.client.id}" style="color: var(--accent-secondary); cursor: pointer; font-size: 0.9rem;">${item.client.name}</strong>
          <span class="metric-sub">Не было ${item.days} дней</span>
        </div>
        <span class="badge badge-danger">${formatDate(item.client.firstVisitDate)}</span>
      `;
      idleClientsDiv.appendChild(row);
    });
  }

  // Hook up client click handlers
  document.querySelectorAll('.client-link').forEach(el => {
    el.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = el.getAttribute('data-id');
      showClientDetails(id);
    });
  });
}

// 2. CLIENTS LIST
export async function renderClients(filterText = '') {
  const clients = await getClients();
  const tbody = document.getElementById('clients-list-tbody');
  tbody.innerHTML = '';

  const query = filterText.toLowerCase().trim();
  const filtered = clients.filter(c => 
    c.name.toLowerCase().includes(query) || 
    c.phone.toLowerCase().includes(query) ||
    (c.instagram && c.instagram.toLowerCase().includes(query))
  );

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Клиенты не найдены</td></tr>`;
    return;
  }

  filtered.sort((a, b) => {
    if (a.status === b.status) {
      return a.name.localeCompare(b.name);
    }
    return a.status === 'active' ? -1 : 1;
  });

  filtered.forEach(c => {
    const tr = document.createElement('tr');
    tr.style.cursor = 'pointer';
    tr.innerHTML = `
      <td><strong>${c.name}</strong></td>
      <td>${c.phone || '—'}</td>
      <td>${c.instagram ? `@${c.instagram}` : '—'}</td>
      <td>${formatDate(c.firstVisitDate)}</td>
      <td>
        <span class="badge ${c.status === 'active' ? 'badge-success' : 'badge-danger'}">
          ${c.status === 'active' ? 'Активный' : 'Неактивный'}
        </span>
      </td>
      <td>
        <button class="btn btn-secondary btn-sm edit-client-btn" data-id="${c.id}" style="margin-right: 6px;">Ред.</button>
        <button class="btn btn-danger btn-sm delete-client-btn" data-id="${c.id}">Удалить</button>
      </td>
    `;
    
    tr.addEventListener('click', (e) => {
      if (e.target.classList.contains('btn') || e.target.closest('.btn')) {
        return;
      }
      showClientDetails(c.id);
    });

    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.edit-client-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      openClientModal(id);
    });
  });

  tbody.querySelectorAll('.delete-client-btn').forEach(btn => {
    btn.addEventListener('click', async (e) => {
      e.stopPropagation();
      const id = btn.getAttribute('data-id');
      const client = clients.find(c => c.id === id);
      if (confirm(`Вы уверены, что хотите удалить клиента "${client.name}"? Все его посещения также будут удалены.`)) {
        btn.disabled = true;
        await deleteClient(id);
        await updateUI();
      }
    });
  });
}

// 3. VISITS LIST
export async function renderVisits(filterText = '') {
  const visits = await getVisits();
  const clients = await getClients();
  const tbody = document.getElementById('visits-list-tbody');
  tbody.innerHTML = '';

  visits.sort((a, b) => new Date(b.date) - new Date(a.date));

  const query = filterText.toLowerCase().trim();
  const filtered = visits.filter(v => {
    const client = clients.find(c => c.id === v.clientId) || { name: '' };
    return client.name.toLowerCase().includes(query) || v.zone.toLowerCase().includes(query);
  });

  if (filtered.length === 0) {
    tbody.innerHTML = `<tr><td colspan="10" style="text-align: center; color: var(--text-muted);">Посещения не найдены</td></tr>`;
    return;
  }

  filtered.forEach(v => {
    const client = clients.find(c => c.id === v.clientId) || { name: 'Неизвестный' };
    const tr = document.createElement('tr');
    
    // Additional Sales string
    const salesItems = [];
    if (v.needleSold) salesItems.push('Иголка');
    if (v.filmSold) salesItems.push('Пленка');
    if (v.anestheticSold) salesItems.push('Анестетик');
    if (v.lotionsSpraysSold) salesItems.push('Лосьоны/спреи');
    const salesText = salesItems.length > 0 ? salesItems.join(', ') : '—';

    tr.innerHTML = `
      <td>${formatDate(v.date)}</td>
      <td><strong class="client-link" data-id="${v.clientId}" style="color: var(--accent-secondary); cursor: pointer;">${client.name}</strong></td>
      <td><span class="badge badge-info">${v.zone}</span></td>
      <td>${v.duration} мин</td>
      <td>${formatMoney(v.cost)}</td>
      <td>${v.anesthesiaUsed ? `<span class="badge badge-warning">${v.anesthesiaType || 'B-Cain'}: ${v.anesthesiaWeight} г (${formatMoney(v.anesthesiaCost)})</span>` : '—'}</td>
      <td><span style="font-size: 0.9rem;">${salesText}</span></td>
      <td><span class="badge ${v.paidAmount >= v.cost ? 'badge-success' : 'badge-warning'}">${formatMoney(v.paidAmount)}</span></td>
      <td>${v.paymentMethod}</td>
      <td>
        <button class="btn btn-secondary btn-sm edit-visit-btn" data-id="${v.id}" style="margin-right: 6px;">Ред.</button>
        <button class="btn btn-danger btn-sm delete-visit-btn" data-id="${v.id}">Удалить</button>
      </td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.client-link').forEach(el => {
    el.addEventListener('click', () => {
      showClientDetails(el.getAttribute('data-id'));
    });
  });

  tbody.querySelectorAll('.edit-visit-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      openVisitModal(btn.getAttribute('data-id'));
    });
  });

  tbody.querySelectorAll('.delete-visit-btn').forEach(btn => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-id');
      if (confirm('Удалить эту запись о посещении?')) {
        btn.disabled = true;
        await deleteVisit(id);
        await updateUI();
      }
    });
  });
}

// 4. ANESTHESIA LOGS
async function renderAnesthesia() {
  const allVisits = await getVisits();
  const visits = allVisits.filter(v => v.anesthesiaUsed);
  const clients = await getClients();
  const tbody = document.getElementById('anesthesia-list-tbody');
  tbody.innerHTML = '';

  visits.sort((a, b) => new Date(b.date) - new Date(a.date));

  const today = new Date('2026-06-29');
  const currentYear = today.getFullYear();
  const currentMonth = today.getMonth();
  
  const currentMonthAnesthesiaVisits = visits.filter(v => {
    const vDate = new Date(v.date);
    return vDate.getFullYear() === currentYear && vDate.getMonth() === currentMonth;
  });

  const totalGrams = currentMonthAnesthesiaVisits.reduce((sum, v) => sum + (v.anesthesiaWeight || 0), 0);
  const totalCost = currentMonthAnesthesiaVisits.reduce((sum, v) => sum + (v.anesthesiaCost || 0), 0);

  document.getElementById('stat-anesthesia-total-grams').textContent = `${totalGrams.toFixed(1)} г`;
  document.getElementById('stat-anesthesia-total-cost').textContent = formatMoney(totalCost);

  if (visits.length === 0) {
    tbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">Расход анестетика пока не зафиксирован</td></tr>`;
    return;
  }

  visits.forEach(v => {
    const client = clients.find(c => c.id === v.clientId) || { name: 'Неизвестный' };
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${formatDate(v.date)}</td>
      <td><strong class="client-link" data-id="${v.clientId}" style="color: var(--accent-secondary); cursor: pointer;">${client.name}</strong></td>
      <td><span class="badge badge-warning">${v.anesthesiaType || 'B-Cain'}</span></td>
      <td><strong>${v.anesthesiaWeight} г</strong></td>
      <td>${formatMoney(v.anesthesiaCost)}</td>
      <td><span class="badge badge-info">${v.zone}</span></td>
    `;
    tbody.appendChild(tr);
  });

  tbody.querySelectorAll('.client-link').forEach(el => {
    el.addEventListener('click', () => {
      showClientDetails(el.getAttribute('data-id'));
    });
  });
}

// 5. DROPDOWN POPULATOR FOR VISITS FORM
async function populateClientDropdowns() {
  const clients = await getClients();
  const select = document.getElementById('visit-client-select');
  select.innerHTML = '<option value="" disabled selected>-- Выберите клиента --</option>';

  const sorted = [...clients].sort((a, b) => {
    if (a.status === b.status) {
      return a.name.localeCompare(b.name);
    }
    return a.status === 'active' ? -1 : 1;
  });

  sorted.forEach(c => {
    const opt = document.createElement('option');
    opt.value = c.id;
    opt.textContent = `${c.name} (${c.status === 'active' ? 'актив.' : 'неактив.'})`;
    select.appendChild(opt);
  });
}

// 6. CLIENT PROFILE DETAIL VIEW
export async function showClientDetails(clientId) {
  const clients = await getClients();
  const visits = await getVisits();
  
  const client = clients.find(c => c.id === clientId);
  if (!client) return;

  const modal = document.getElementById('client-details-modal');
  
  // Set meta values
  document.getElementById('detail-name').textContent = client.name;
  document.getElementById('detail-phone').textContent = client.phone || 'не указан';
  document.getElementById('detail-instagram').textContent = client.instagram ? `@${client.instagram}` : 'не указан';
  document.getElementById('detail-first-visit').textContent = formatDate(client.firstVisitDate);
  
  const statusBadge = document.getElementById('detail-status-badge');
  statusBadge.innerHTML = `<span class="badge ${client.status === 'active' ? 'badge-success' : 'badge-danger'}">${client.status === 'active' ? 'Активный' : 'Неактивный'}</span>`;

  const initials = client.name.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase();
  document.getElementById('detail-avatar').textContent = initials || '?';

  configureDriveLink('detail-drive-before', client.driveBefore);
  configureDriveLink('detail-drive-3m', client.drive3Months);
  configureDriveLink('detail-drive-6m', client.drive6Months);

  // Client Zones Table
  const zones = await getClientZones(clientId);
  const zonesTbody = document.getElementById('detail-zones-tbody');
  zonesTbody.innerHTML = '';

  if (zones.length === 0) {
    zonesTbody.innerHTML = `<tr><td colspan="3" style="text-align: center; color: var(--text-muted);">Зоны пока не зафиксированы</td></tr>`;
  } else {
    zones.forEach(z => {
      const tr = document.createElement('tr');
      const statusClass = z.status === 'В работе' ? 'badge-info' : 'badge-success';
      
      tr.innerHTML = `
        <td><strong>${z.zone}</strong></td>
        <td>${formatDate(z.startDate)}</td>
        <td>
          <span class="badge ${statusClass} badge-clickable detail-zone-status" data-zone="${z.zone}" data-status="${z.status}">
            ${z.status} ⇄
          </span>
        </td>
      `;
      zonesTbody.appendChild(tr);
    });

    zonesTbody.querySelectorAll('.detail-zone-status').forEach(badge => {
      badge.addEventListener('click', async () => {
        const zone = badge.getAttribute('data-zone');
        const currentStatus = badge.getAttribute('data-status');
        const newStatus = currentStatus === 'В работе' ? 'Завершено' : 'В работе';
        
        badge.textContent = '... ⇄';
        await updateZoneStatus(clientId, zone, newStatus);
        await showClientDetails(clientId);
      });
    });
  }

  // Client Visits History Table
  const clientVisits = visits.filter(v => v.clientId === clientId).sort((a, b) => new Date(b.date) - new Date(a.date));
  const visitsTbody = document.getElementById('detail-visits-tbody');
  visitsTbody.innerHTML = '';

  if (clientVisits.length === 0) {
    visitsTbody.innerHTML = `<tr><td colspan="6" style="text-align: center; color: var(--text-muted);">История посещений пуста</td></tr>`;
  } else {
    clientVisits.forEach(v => {
      const tr = document.createElement('tr');
      tr.innerHTML = `
        <td>${formatDate(v.date)}</td>
        <td><span class="badge badge-info">${v.zone}</span></td>
        <td>${v.duration} мин</td>
        <td>${formatMoney(v.cost)}</td>
        <td>${v.anesthesiaUsed ? `${v.anesthesiaWeight} г` : '—'}</td>
        <td><span class="badge ${v.paidAmount >= v.cost ? 'badge-success' : 'badge-warning'}">${formatMoney(v.paidAmount)}</span></td>
      `;
      visitsTbody.appendChild(tr);
    });
  }

  const editBtn = document.getElementById('detail-edit-client');
  const deleteBtn = document.getElementById('detail-delete-client');
  
  const newEditBtn = editBtn.cloneNode(true);
  editBtn.replaceWith(newEditBtn);
  newEditBtn.addEventListener('click', () => {
    modal.classList.remove('active');
    openClientModal(clientId);
  });

  const newDeleteBtn = deleteBtn.cloneNode(true);
  deleteBtn.replaceWith(newDeleteBtn);
  newDeleteBtn.addEventListener('click', async () => {
    if (confirm(`Вы уверены, что хотите удалить клиента "${client.name}"? Все его посещения также будут удалены.`)) {
      newDeleteBtn.disabled = true;
      await deleteClient(clientId);
      modal.classList.remove('active');
      await updateUI();
    }
  });

  modal.classList.add('active');
}

function configureDriveLink(elementId, url) {
  const el = document.getElementById(elementId);
  if (url) {
    el.href = url;
    el.classList.remove('empty');
    el.style.pointerEvents = 'auto';
    el.style.opacity = '1';
  } else {
    el.removeAttribute('href');
    el.classList.add('empty');
    el.style.pointerEvents = 'none';
    el.style.opacity = '0.4';
  }
}

// 7. CLIENT FORM MODAL
export async function openClientModal(clientId = null) {
  const modal = document.getElementById('client-modal');
  const form = document.getElementById('client-form');
  const title = document.getElementById('client-modal-title');
  
  form.reset();
  
  if (clientId) {
    const clients = await getClients();
    const client = clients.find(c => c.id === clientId);
    if (!client) return;

    title.textContent = 'Редактировать клиента';
    document.getElementById('client-id').value = client.id;
    document.getElementById('client-name').value = client.name;
    document.getElementById('client-phone').value = client.phone;
    document.getElementById('client-instagram').value = client.instagram;
    document.getElementById('client-first-visit').value = client.firstVisitDate;
    document.getElementById('client-status').value = client.status;
    document.getElementById('client-drive-before').value = client.driveBefore;
    document.getElementById('client-drive-3m').value = client.drive3Months;
    document.getElementById('client-drive-6m').value = client.drive6Months;
  } else {
    title.textContent = 'Новый клиент';
    document.getElementById('client-id').value = '';
    document.getElementById('client-status').value = 'active';
    document.getElementById('client-first-visit').value = new Date().toISOString().split('T')[0];
  }

  modal.classList.add('active');
}

// 8. VISIT FORM MODAL
export async function openVisitModal(visitId = null) {
  const modal = document.getElementById('visit-modal');
  const form = document.getElementById('visit-form');
  const title = document.getElementById('visit-modal-title');
  const anesthesiaSection = document.getElementById('anesthesia-details-section');

  form.reset();
  anesthesiaSection.style.display = 'none';

  await populateClientDropdowns();

  // Load prices dynamically into labels
  const settings = await getSettings();
  document.getElementById('label-needle-price').textContent = `(${settings.needlePrice} ${settings.currency})`;
  document.getElementById('label-film-price').textContent = `(${settings.filmPrice} ${settings.currency})`;
  document.getElementById('label-anesthetic-price').textContent = `(${settings.anestheticPrice} ${settings.currency})`;
  document.getElementById('label-lotions-sprays-price').textContent = `(${settings.lotionsSpraysPrice} ${settings.currency})`;

  if (visitId) {
    const visits = await getVisits();
    const visit = visits.find(v => v.id === visitId);
    if (!visit) return;

    title.textContent = 'Редактировать визит';
    document.getElementById('visit-id').value = visit.id;
    document.getElementById('visit-client-select').value = visit.clientId;
    document.getElementById('visit-date').value = visit.date;
    document.getElementById('visit-zone').value = visit.zone;
    document.getElementById('visit-duration').value = visit.duration;
    document.getElementById('visit-cost').value = visit.cost;
    document.getElementById('visit-paid').value = visit.paidAmount;
    document.getElementById('visit-payment-method').value = visit.paymentMethod;
    
    const anesthesiaCheck = document.getElementById('visit-anesthesia-used');
    anesthesiaCheck.checked = visit.anesthesiaUsed;
    if (visit.anesthesiaUsed) {
      anesthesiaSection.style.display = 'block';
      document.getElementById('visit-anesthesia-type').value = visit.anesthesiaType || 'B-Cain';
      document.getElementById('visit-anesthesia-weight').value = visit.anesthesiaWeight;
      document.getElementById('visit-anesthesia-cost').value = visit.anesthesiaCost;
    }

    // Set additional sales checkboxes
    document.getElementById('visit-needle-sold').checked = !!visit.needleSold;
    document.getElementById('visit-film-sold').checked = !!visit.filmSold;
    document.getElementById('visit-anesthetic-sold').checked = !!visit.anestheticSold;
    document.getElementById('visit-lotions-sprays-sold').checked = !!visit.lotionsSpraysSold;
  } else {
    title.textContent = 'Новый визит';
    document.getElementById('visit-id').value = '';
    document.getElementById('visit-date').value = new Date().toISOString().split('T')[0];
    document.getElementById('visit-payment-method').value = 'Перевод';
    
    // Clear additional sales checkboxes
    document.getElementById('visit-needle-sold').checked = false;
    document.getElementById('visit-film-sold').checked = false;
    document.getElementById('visit-anesthetic-sold').checked = false;
    document.getElementById('visit-lotions-sprays-sold').checked = false;
  }

  // Update recommended total
  await recalcVisitTotalCost();

  modal.classList.add('active');
}

// 9. RECALCULATE VISIT TOTAL RECOMMENDATION
export async function recalcVisitTotalCost() {
  const settings = await getSettings();
  const procedureCost = parseFloat(document.getElementById('visit-cost').value || 0);
  
  let total = procedureCost;
  
  if (document.getElementById('visit-needle-sold').checked) {
    total += settings.needlePrice;
  }
  if (document.getElementById('visit-film-sold').checked) {
    total += settings.filmPrice;
  }
  if (document.getElementById('visit-anesthetic-sold').checked) {
    total += settings.anestheticPrice;
  }
  if (document.getElementById('visit-lotions-sprays-sold').checked) {
    total += settings.lotionsSpraysPrice;
  }
  
  document.getElementById('visit-calculated-total-cost').textContent = `${Math.round(total)} ${settings.currency}`;
}
