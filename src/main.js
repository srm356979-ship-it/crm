import './style.css';
import { 
  initDB, 
  getSettings, 
  saveSettings, 
  addClient, 
  updateClient, 
  addVisit, 
  updateVisit,
  exportDatabase,
  importDatabase
} from './db.js';
import { 
  updateUI, 
  renderClients, 
  renderVisits, 
  openClientModal, 
  openVisitModal,
  recalcVisitTotalCost
} from './ui.js';

// Initialize App
document.addEventListener('DOMContentLoaded', async () => {
  // Init data and rendering
  await initDB();
  await updateUI();
  setupEventListeners();
  await loadSettingsUI();
});

// Setup Settings Values
async function loadSettingsUI() {
  const settings = await getSettings();
  const ids = {
    'settings-cost-per-gram': settings.anesthesiaCostPerGram,
    'settings-cost-per-gram-bcain': settings.anesthesiaCostPerGram_BCain,
    'settings-cost-per-gram-septanest': settings.anesthesiaCostPerGram_Septanest,
    'settings-needle-cost': settings.needleCost,
    'settings-needle-price': settings.needlePrice,
    'settings-film-cost': settings.filmCost,
    'settings-film-price': settings.filmPrice,
    'settings-anesthetic-cost': settings.anestheticCost,
    'settings-anesthetic-price': settings.anestheticPrice,
    'settings-lotions-sprays-cost': settings.lotionsSpraysCost,
    'settings-lotions-sprays-price': settings.lotionsSpraysPrice
  };

  for (const [id, val] of Object.entries(ids)) {
    const input = document.getElementById(id);
    if (input) {
      input.value = val;
    }
  }
}

// Global Event Listeners
function setupEventListeners() {
  
  // 1. NAVIGATION TAB SWITCHING
  const tabButtons = document.querySelectorAll('.tab-btn');
  const tabContents = document.querySelectorAll('.tab-content');

  tabButtons.forEach(btn => {
    btn.addEventListener('click', async () => {
      const targetTab = btn.getAttribute('data-tab');
      
      // Toggle active buttons
      tabButtons.forEach(b => b.classList.remove('active'));
      btn.classList.add('active');

      // Toggle active contents
      tabContents.forEach(content => {
        if (content.id === targetTab) {
          content.classList.add('active');
        } else {
          content.classList.remove('active');
        }
      });

      // Specific tab re-renders
      await updateUI();
    });
  });

  // 2. SEARCH CLIENTS & VISITS
  const searchClientsInput = document.getElementById('search-clients');
  if (searchClientsInput) {
    searchClientsInput.addEventListener('input', async (e) => {
      await renderClients(e.target.value);
    });
  }

  const searchVisitsInput = document.getElementById('search-visits');
  if (searchVisitsInput) {
    searchVisitsInput.addEventListener('input', async (e) => {
      await renderVisits(e.target.value);
    });
  }

  // 3. OPEN MODALS BUTTONS
  const addClientBtn = document.getElementById('btn-add-client');
  if (addClientBtn) {
    addClientBtn.addEventListener('click', () => openClientModal());
  }

  const addVisitBtn = document.getElementById('btn-add-visit');
  if (addVisitBtn) {
    addVisitBtn.addEventListener('click', () => openVisitModal());
  }

  const quickAddVisitBtn = document.getElementById('btn-quick-add-visit');
  if (quickAddVisitBtn) {
    quickAddVisitBtn.addEventListener('click', () => openVisitModal());
  }

  // 4. CLOSE MODALS
  const modals = document.querySelectorAll('.modal');
  modals.forEach(modal => {
    // Close on X click
    const closeX = modal.querySelector('.close-btn');
    if (closeX) {
      closeX.addEventListener('click', () => modal.classList.remove('active'));
    }

    // Close on Cancel click
    const cancelBtn = modal.querySelector('.close-modal-btn');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', (e) => {
        e.preventDefault();
        modal.classList.remove('active');
      });
    }

    // Close on clicking backdrop
    modal.addEventListener('click', (e) => {
      if (e.target === modal) {
        modal.classList.remove('active');
      }
    });
  });

  // 5. CLIENT MODAL FORM SUBMIT
  const saveClientBtn = document.getElementById('btn-save-client-submit');
  if (saveClientBtn) {
    saveClientBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const form = document.getElementById('client-form');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      saveClientBtn.disabled = true;
      saveClientBtn.textContent = 'Сохранение...';

      const clientId = document.getElementById('client-id').value;
      const clientData = {
        name: document.getElementById('client-name').value,
        phone: document.getElementById('client-phone').value,
        instagram: document.getElementById('client-instagram').value,
        firstVisitDate: document.getElementById('client-first-visit').value,
        status: document.getElementById('client-status').value,
        driveBefore: document.getElementById('client-drive-before').value,
        drive3Months: document.getElementById('client-drive-3m').value,
        drive6Months: document.getElementById('client-drive-6m').value,
      };

      try {
        if (clientId) {
          clientData.id = clientId;
          await updateClient(clientData);
        } else {
          await addClient(clientData);
        }
        document.getElementById('client-modal').classList.remove('active');
        await updateUI();
      } catch (err) {
        alert('Ошибка при сохранении клиента: ' + err.message);
      } finally {
        saveClientBtn.disabled = false;
        saveClientBtn.textContent = 'Сохранить';
      }
    });
  }

  // 6. VISIT FORM MODAL: ANESTHESIA TOGGLE & AUTOCOST
  const anesthesiaCheckbox = document.getElementById('visit-anesthesia-used');
  const anesthesiaDetails = document.getElementById('anesthesia-details-section');
  const anesthesiaWeightInput = document.getElementById('visit-anesthesia-weight');
  const anesthesiaCostInput = document.getElementById('visit-anesthesia-cost');
  const anesthesiaTypeSelect = document.getElementById('visit-anesthesia-type');

  if (anesthesiaCheckbox) {
    anesthesiaCheckbox.addEventListener('change', async () => {
      if (anesthesiaCheckbox.checked) {
        anesthesiaDetails.style.display = 'block';
        await recalcAnesthesiaCost();
      } else {
        anesthesiaDetails.style.display = 'none';
        anesthesiaWeightInput.value = '';
        anesthesiaCostInput.value = '';
      }
    });
  }

  if (anesthesiaWeightInput) {
    anesthesiaWeightInput.addEventListener('input', recalcAnesthesiaCost);
  }
  if (anesthesiaTypeSelect) {
    anesthesiaTypeSelect.addEventListener('change', recalcAnesthesiaCost);
  }

  async function recalcAnesthesiaCost() {
    const settings = await getSettings();
    const grams = parseFloat(anesthesiaWeightInput.value || 0);
    const type = anesthesiaTypeSelect?.value || 'B-Cain';
    
    let costPerGram = settings.anesthesiaCostPerGram_BCain;
    if (type === 'Septanest') {
      costPerGram = settings.anesthesiaCostPerGram_Septanest;
    }
    anesthesiaCostInput.value = Math.round(grams * costPerGram);
  }

  // Recalc total cost listeners
  const costInputEl = document.getElementById('visit-cost');
  if (costInputEl) {
    costInputEl.addEventListener('input', recalcVisitTotalCost);
  }

  const additionalCheckboxes = [
    'visit-needle-sold',
    'visit-film-sold',
    'visit-anesthetic-sold',
    'visit-lotions-sprays-sold'
  ];

  additionalCheckboxes.forEach(id => {
    const checkbox = document.getElementById(id);
    if (checkbox) {
      checkbox.addEventListener('change', recalcVisitTotalCost);
    }
  });

  const totalsRecBox = document.getElementById('visit-totals-recommendation');
  if (totalsRecBox) {
    totalsRecBox.addEventListener('click', () => {
      const recCostElement = document.getElementById('visit-calculated-total-cost');
      if (recCostElement) {
        const val = parseInt(recCostElement.textContent || 0, 10);
        if (!isNaN(val)) {
          document.getElementById('visit-paid').value = val;
        }
      }
    });
  }

  // 7. VISIT FORM SUBMIT
  const saveVisitBtn = document.getElementById('btn-save-visit-submit');
  if (saveVisitBtn) {
    saveVisitBtn.addEventListener('click', async (e) => {
      e.preventDefault();
      const form = document.getElementById('visit-form');
      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      saveVisitBtn.disabled = true;
      saveVisitBtn.textContent = 'Сохранение...';

      const visitId = document.getElementById('visit-id').value;
      const visitData = {
        clientId: document.getElementById('visit-client-select').value,
        date: document.getElementById('visit-date').value,
        zone: document.getElementById('visit-zone').value,
        duration: document.getElementById('visit-duration').value,
        cost: document.getElementById('visit-cost').value,
        anesthesiaUsed: anesthesiaCheckbox.checked,
        anesthesiaWeight: anesthesiaWeightInput.value,
        anesthesiaCost: anesthesiaCostInput.value,
        anesthesiaType: document.getElementById('visit-anesthesia-type').value,
        needleSold: document.getElementById('visit-needle-sold').checked,
        filmSold: document.getElementById('visit-film-sold').checked,
        anestheticSold: document.getElementById('visit-anesthetic-sold').checked,
        lotionsSpraysSold: document.getElementById('visit-lotions-sprays-sold').checked,
        paidAmount: document.getElementById('visit-paid').value,
        paymentMethod: document.getElementById('visit-payment-method').value,
      };

      try {
        if (visitId) {
          visitData.id = visitId;
          await updateVisit(visitData);
        } else {
          await addVisit(visitData);
        }
        document.getElementById('visit-modal').classList.remove('active');
        await updateUI();
      } catch (err) {
        alert('Ошибка при сохранении посещения: ' + err.message);
      } finally {
        saveVisitBtn.disabled = false;
        saveVisitBtn.textContent = 'Сохранить';
      }
    });
  }

  // 8. SETTINGS SAVE
  const saveSettingsBtn = document.getElementById('btn-save-settings');
  if (saveSettingsBtn) {
    saveSettingsBtn.addEventListener('click', async () => {
      saveSettingsBtn.disabled = true;
      try {
        const settings = {
          anesthesiaCostPerGram: parseFloat(document.getElementById('settings-cost-per-gram')?.value || 100),
          anesthesiaCostPerGram_BCain: parseFloat(document.getElementById('settings-cost-per-gram-bcain')?.value || 100),
          anesthesiaCostPerGram_Septanest: parseFloat(document.getElementById('settings-cost-per-gram-septanest')?.value || 120),
          needleCost: parseFloat(document.getElementById('settings-needle-cost')?.value || 20),
          needlePrice: parseFloat(document.getElementById('settings-needle-price')?.value || 50),
          filmCost: parseFloat(document.getElementById('settings-film-cost')?.value || 10),
          filmPrice: parseFloat(document.getElementById('settings-film-price')?.value || 30),
          anestheticCost: parseFloat(document.getElementById('settings-anesthetic-cost')?.value || 150),
          anestheticPrice: parseFloat(document.getElementById('settings-anesthetic-price')?.value || 400),
          lotionsSpraysCost: parseFloat(document.getElementById('settings-lotions-sprays-cost')?.value || 80),
          lotionsSpraysPrice: parseFloat(document.getElementById('settings-lotions-sprays-price')?.value || 200),
          currency: 'грн'
        };
        await saveSettings(settings);
        alert('Настройки успешно сохранены!');
        await updateUI();
      } catch (err) {
        alert('Ошибка при сохранении настроек: ' + err.message);
      } finally {
        saveSettingsBtn.disabled = false;
      }
    });
  }

  // 9. DATABASE EXPORT
  const exportBtn = document.getElementById('btn-export-db');
  if (exportBtn) {
    exportBtn.addEventListener('click', async () => {
      exportBtn.disabled = true;
      try {
        const dataStr = await exportDatabase();
        const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
        
        const exportFileDefaultName = `crm_supabase_backup_${new Date().toISOString().split('T')[0]}.json`;
        
        const linkElement = document.createElement('a');
        linkElement.setAttribute('href', dataUri);
        linkElement.setAttribute('download', exportFileDefaultName);
        linkElement.click();
      } catch (err) {
        alert('Ошибка экспорта: ' + err.message);
      } finally {
        exportBtn.disabled = false;
      }
    });
  }

  // 10. DATABASE IMPORT
  const triggerImportBtn = document.getElementById('btn-trigger-import');
  const importFileInput = document.getElementById('db-import-file');

  if (triggerImportBtn && importFileInput) {
    triggerImportBtn.addEventListener('click', () => {
      importFileInput.click();
    });

    importFileInput.addEventListener('change', (e) => {
      const file = e.target.files[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = async (event) => {
        triggerImportBtn.disabled = true;
        try {
          const result = await importDatabase(event.target.result);
          if (result.success) {
            alert('База данных успешно импортирована в Supabase!');
            await updateUI();
            await loadSettingsUI();
          } else {
            alert('Ошибка при импорте базы данных: ' + result.error);
          }
        } catch (err) {
          alert('Ошибка при импорте: ' + err.message);
        } finally {
          triggerImportBtn.disabled = false;
        }
      };
      reader.readAsText(file);
      importFileInput.value = '';
    });
  }

  // 11. DATABASE RESET
  const resetBtn = document.getElementById('btn-reset-db');
  if (resetBtn) {
    resetBtn.addEventListener('click', async () => {
      if (confirm('Вы уверены? Это действие очистит таблицы в Supabase и заполнит их демонстрационными данными.')) {
        resetBtn.disabled = true;
        try {
          await initDB(true);
          await updateUI();
          await loadSettingsUI();
          alert('База данных Supabase очищена и заполнена демо-данными.');
        } catch (err) {
          alert('Ошибка сброса: ' + err.message);
        } finally {
          resetBtn.disabled = false;
        }
      }
    });
  }
}
