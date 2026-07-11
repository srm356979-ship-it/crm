import { createClient } from '@supabase/supabase-js';

// Supabase Credentials
const SUPABASE_URL = 'https://vbawezfdxbtpvgzlbfih.supabase.co';
const SUPABASE_KEY = 'sb_publishable_qFHBxS7VtCQXvsf8AlfAiw_O5tXD4CJ';

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const DEFAULT_SETTINGS = {
  anesthesiaCostPerGram: 100,
  anesthesiaCostPerGram_BCain: 100,
  anesthesiaCostPerGram_Septanest: 120,
  needleCost: 20,
  needlePrice: 50,
  filmCost: 10,
  filmPrice: 30,
  anestheticCost: 150,
  anestheticPrice: 400,
  lotionsSpraysCost: 80,
  lotionsSpraysPrice: 200,
  currency: 'грн'
};

// Realistic Demo Data
const DEMO_CLIENTS = [
  {
    id: 'c1',
    name: 'Анна Петрова',
    phone: '+7 (911) 123-45-67',
    instagram: 'anna_beauty',
    firstVisitDate: '2026-03-01',
    status: 'active',
    driveBefore: 'https://drive.google.com/drive/folders/demo-before-anna',
    drive3Months: 'https://drive.google.com/drive/folders/demo-3m-anna',
    drive6Months: 'https://drive.google.com/drive/folders/demo-6m-anna'
  },
  {
    id: 'c2',
    name: 'Мария Сидорова',
    phone: '+7 (921) 987-65-43',
    instagram: 'masha_style',
    firstVisitDate: '2026-04-12',
    status: 'active',
    driveBefore: 'https://drive.google.com/drive/folders/demo-before-maria',
    drive3Months: '',
    drive6Months: ''
  },
  {
    id: 'c3',
    name: 'Елена Иванова',
    phone: '+7 (905) 555-44-33',
    instagram: 'elena_travel',
    firstVisitDate: '2026-02-10',
    status: 'inactive',
    driveBefore: '',
    drive3Months: '',
    drive6Months: ''
  },
  {
    id: 'c4',
    name: 'Ольга Кузнецова',
    phone: '+7 (916) 111-22-33',
    instagram: 'olga_kuz',
    firstVisitDate: '2026-05-05',
    status: 'active',
    driveBefore: 'https://drive.google.com/drive/folders/demo-before-olga',
    drive3Months: 'https://drive.google.com/drive/folders/demo-3m-olga',
    drive6Months: ''
  }
];

const DEMO_VISITS = [
  {
    id: 'v1',
    clientId: 'c1',
    date: '2026-03-01',
    zone: 'Подмышки',
    duration: 30,
    cost: 1500,
    anesthesiaUsed: true,
    anesthesiaWeight: 2,
    anesthesiaCost: 200,
    paidAmount: 1500,
    paymentMethod: 'Перевод'
  },
  {
    id: 'v2',
    clientId: 'c1',
    date: '2026-04-15',
    zone: 'Бикини',
    duration: 60,
    cost: 3000,
    anesthesiaUsed: false,
    anesthesiaWeight: 0,
    anesthesiaCost: 0,
    paidAmount: 3000,
    paymentMethod: 'Карта'
  },
  {
    id: 'v3',
    clientId: 'c1',
    date: '2026-05-10',
    zone: 'Голени',
    duration: 90,
    cost: 4500,
    anesthesiaUsed: true,
    anesthesiaWeight: 3,
    anesthesiaCost: 300,
    paidAmount: 4500,
    paymentMethod: 'Наличные'
  },
  {
    id: 'v4',
    clientId: 'c2',
    date: '2026-04-12',
    zone: 'Подмышки',
    duration: 25,
    cost: 1300,
    anesthesiaUsed: true,
    anesthesiaWeight: 1.5,
    anesthesiaCost: 150,
    paidAmount: 1300,
    paymentMethod: 'Перевод'
  },
  {
    id: 'v5',
    clientId: 'c3',
    date: '2026-02-10',
    zone: 'Бикини',
    duration: 50,
    cost: 2800,
    anesthesiaUsed: false,
    anesthesiaWeight: 0,
    anesthesiaCost: 0,
    paidAmount: 2800,
    paymentMethod: 'Наличные'
  },
  {
    id: 'v6',
    clientId: 'c4',
    date: '2026-05-05',
    zone: 'Лицо',
    duration: 20,
    cost: 1100,
    anesthesiaUsed: true,
    anesthesiaWeight: 1,
    anesthesiaCost: 100,
    paidAmount: 1100,
    paymentMethod: 'Перевод'
  },
  {
    id: 'v7',
    clientId: 'c4',
    date: '2026-06-15',
    zone: 'Лицо',
    duration: 20,
    cost: 1100,
    anesthesiaUsed: true,
    anesthesiaWeight: 1,
    anesthesiaCost: 100,
    paidAmount: 1100,
    paymentMethod: 'Перевод'
  }
];

// Helper to generate UUID
function generateUUID() {
  return 'epil-' + Math.random().toString(36).substr(2, 9) + '-' + Date.now().toString(36);
}

// Mappers
function mapClientFromDB(c) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone || '',
    instagram: c.instagram || '',
    firstVisitDate: c.first_visit_date,
    status: c.status,
    driveBefore: c.drive_before || '',
    drive3Months: c.drive_3months || '',
    drive6Months: c.drive_6months || ''
  };
}

function mapClientToDB(c) {
  return {
    id: c.id,
    name: c.name,
    phone: c.phone,
    instagram: c.instagram,
    first_visit_date: c.firstVisitDate,
    status: c.status,
    drive_before: c.driveBefore,
    drive_3months: c.drive3Months,
    drive_6months: c.drive6Months
  };
}

function mapVisitFromDB(v) {
  return {
    id: v.id,
    clientId: v.client_id,
    date: v.date,
    zone: v.zone,
    duration: v.duration,
    cost: parseFloat(v.cost || 0),
    anesthesiaUsed: v.anesthesia_used,
    anesthesiaWeight: parseFloat(v.anesthesia_weight || 0),
    anesthesiaCost: parseFloat(v.anesthesia_cost || 0),
    anesthesiaType: v.anesthesia_type || 'B-Cain',
    needleSold: !!v.needle_sold,
    needleCost: parseFloat(v.needle_cost || 0),
    needlePrice: parseFloat(v.needle_price || 0),
    filmSold: !!v.film_sold,
    filmCost: parseFloat(v.film_cost || 0),
    filmPrice: parseFloat(v.film_price || 0),
    anestheticSold: !!v.anesthetic_sold,
    anestheticCost: parseFloat(v.anesthetic_cost || 0),
    anestheticPrice: parseFloat(v.anesthetic_price || 0),
    lotionsSpraysSold: !!v.lotions_sprays_sold,
    lotionsSpraysCost: parseFloat(v.lotions_sprays_cost || 0),
    lotionsSpraysPrice: parseFloat(v.lotions_sprays_price || 0),
    paidAmount: parseFloat(v.paid_amount || 0),
    paymentMethod: v.payment_method
  };
}

function mapVisitToDB(v) {
  return {
    id: v.id,
    client_id: v.clientId,
    date: v.date,
    zone: v.zone,
    duration: v.duration,
    cost: v.cost,
    anesthesia_used: v.anesthesiaUsed,
    anesthesia_weight: v.anesthesiaWeight,
    anesthesia_cost: v.anesthesiaCost,
    anesthesia_type: v.anesthesiaType || null,
    needle_sold: !!v.needleSold,
    needle_cost: v.needleCost || 0,
    needle_price: v.needlePrice || 0,
    film_sold: !!v.filmSold,
    film_cost: v.filmCost || 0,
    film_price: v.filmPrice || 0,
    anesthetic_sold: !!v.anestheticSold,
    anesthetic_cost: v.anestheticCost || 0,
    anesthetic_price: v.anestheticPrice || 0,
    lotions_sprays_sold: !!v.lotionsSpraysSold,
    lotions_sprays_cost: v.lotionsSpraysCost || 0,
    lotions_sprays_price: v.lotionsSpraysPrice || 0,
    paid_amount: v.paidAmount,
    payment_method: v.paymentMethod
  };
}

// Initialise DB & Seed if empty
export async function initDB(forceReset = false) {
  try {
    if (forceReset) {
      await supabase.from('zone_statuses').delete().neq('client_id', '');
      await supabase.from('visits').delete().neq('id', '');
      await supabase.from('clients').delete().neq('id', '');
      await supabase.from('settings').delete().neq('key', '');

      // Seed Settings
      await saveSettings(DEFAULT_SETTINGS);
      // Seed Clients
      await supabase.from('clients').insert(DEMO_CLIENTS.map(mapClientToDB));
      // Seed Visits
      await supabase.from('visits').insert(DEMO_VISITS.map(mapVisitToDB));
      return true;
    }

    // Check if clients count is 0
    const { count, error } = await supabase
      .from('clients')
      .select('*', { count: 'exact', head: true });

    if (error) throw error;

    if (count === 0) {
      // Seed Settings
      await saveSettings(DEFAULT_SETTINGS);
      // Seed Clients
      await supabase.from('clients').insert(DEMO_CLIENTS.map(mapClientToDB));
      // Seed Visits
      await supabase.from('visits').insert(DEMO_VISITS.map(mapVisitToDB));
      return true;
    }
  } catch (err) {
    console.error('Ошибка инициализации/сидинга Supabase:', err.message);
  }
  return false;
}

// Settings Functions
export async function getSettings() {
  try {
    const { data, error } = await supabase.from('settings').select('*');
    if (error) throw error;
    
    const settingsMap = {};
    data.forEach(item => {
      settingsMap[item.key] = item.value;
    });

    return {
      anesthesiaCostPerGram: settingsMap.anesthesiaCostPerGram ? parseFloat(settingsMap.anesthesiaCostPerGram) : DEFAULT_SETTINGS.anesthesiaCostPerGram,
      anesthesiaCostPerGram_BCain: settingsMap.anesthesiaCostPerGram_BCain ? parseFloat(settingsMap.anesthesiaCostPerGram_BCain) : DEFAULT_SETTINGS.anesthesiaCostPerGram_BCain,
      anesthesiaCostPerGram_Septanest: settingsMap.anesthesiaCostPerGram_Septanest ? parseFloat(settingsMap.anesthesiaCostPerGram_Septanest) : DEFAULT_SETTINGS.anesthesiaCostPerGram_Septanest,
      needleCost: settingsMap.needleCost ? parseFloat(settingsMap.needleCost) : DEFAULT_SETTINGS.needleCost,
      needlePrice: settingsMap.needlePrice ? parseFloat(settingsMap.needlePrice) : DEFAULT_SETTINGS.needlePrice,
      filmCost: settingsMap.filmCost ? parseFloat(settingsMap.filmCost) : DEFAULT_SETTINGS.filmCost,
      filmPrice: settingsMap.filmPrice ? parseFloat(settingsMap.filmPrice) : DEFAULT_SETTINGS.filmPrice,
      anestheticCost: settingsMap.anestheticCost ? parseFloat(settingsMap.anestheticCost) : DEFAULT_SETTINGS.anestheticCost,
      anestheticPrice: settingsMap.anestheticPrice ? parseFloat(settingsMap.anestheticPrice) : DEFAULT_SETTINGS.anestheticPrice,
      lotionsSpraysCost: settingsMap.lotionsSpraysCost ? parseFloat(settingsMap.lotionsSpraysCost) : DEFAULT_SETTINGS.lotionsSpraysCost,
      lotionsSpraysPrice: settingsMap.lotionsSpraysPrice ? parseFloat(settingsMap.lotionsSpraysPrice) : DEFAULT_SETTINGS.lotionsSpraysPrice,
      currency: settingsMap.currency || DEFAULT_SETTINGS.currency
    };
  } catch (err) {
    console.error('Ошибка getSettings:', err.message);
    return DEFAULT_SETTINGS;
  }
}

export async function saveSettings(settings) {
  const promises = Object.keys(settings).map(key => {
    return supabase.from('settings').upsert({ 
      key, 
      value: String(settings[key]) 
    });
  });
  await Promise.all(promises);
}

// Client Functions
export async function getClients() {
  const { data, error } = await supabase
    .from('clients')
    .select('*');
  if (error) {
    console.error('Ошибка getClients:', error.message);
    return [];
  }
  return data.map(mapClientFromDB);
}

export async function addClient(clientData) {
  const newClient = {
    id: generateUUID(),
    name: clientData.name || '',
    phone: clientData.phone || '',
    instagram: clientData.instagram || '',
    firstVisitDate: clientData.firstVisitDate || new Date().toISOString().split('T')[0],
    status: clientData.status || 'active',
    driveBefore: clientData.driveBefore || '',
    drive3Months: clientData.drive3Months || '',
    drive6Months: clientData.drive6Months || ''
  };

  const { error } = await supabase
    .from('clients')
    .insert(mapClientToDB(newClient));
    
  if (error) throw error;
  return newClient;
}

export async function updateClient(clientData) {
  const { error } = await supabase
    .from('clients')
    .update(mapClientToDB(clientData))
    .eq('id', clientData.id);

  if (error) throw error;
  return clientData;
}

export async function deleteClient(id) {
  const { error } = await supabase
    .from('clients')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// Visit Functions
export async function getVisits() {
  const { data, error } = await supabase
    .from('visits')
    .select('*');
  if (error) {
    console.error('Ошибка getVisits:', error.message);
    return [];
  }
  return data.map(mapVisitFromDB);
}

export async function addVisit(visitData) {
  const settings = await getSettings();
  
  const anesthesiaUsed = !!visitData.anesthesiaUsed;
  const anesthesiaType = anesthesiaUsed ? (visitData.anesthesiaType || 'B-Cain') : null;
  const anesthesiaWeight = anesthesiaUsed ? parseFloat(visitData.anesthesiaWeight || 0) : 0;
  
  let anesthesiaCostPerGram = settings.anesthesiaCostPerGram_BCain;
  if (anesthesiaType === 'Septanest') {
    anesthesiaCostPerGram = settings.anesthesiaCostPerGram_Septanest;
  }
  const anesthesiaCost = anesthesiaUsed 
    ? (visitData.anesthesiaCost !== undefined && visitData.anesthesiaCost !== '' ? parseFloat(visitData.anesthesiaCost) : anesthesiaWeight * anesthesiaCostPerGram) 
    : 0;

  const needleSold = !!visitData.needleSold;
  const needleCost = needleSold ? (visitData.needleCost !== undefined && visitData.needleCost !== '' ? parseFloat(visitData.needleCost) : settings.needleCost) : 0;
  const needlePrice = needleSold ? (visitData.needlePrice !== undefined && visitData.needlePrice !== '' ? parseFloat(visitData.needlePrice) : settings.needlePrice) : 0;

  const filmSold = !!visitData.filmSold;
  const filmCost = filmSold ? (visitData.filmCost !== undefined && visitData.filmCost !== '' ? parseFloat(visitData.filmCost) : settings.filmCost) : 0;
  const filmPrice = filmSold ? (visitData.filmPrice !== undefined && visitData.filmPrice !== '' ? parseFloat(visitData.filmPrice) : settings.filmPrice) : 0;

  const anestheticSold = !!visitData.anestheticSold;
  const anestheticCost = anestheticSold ? (visitData.anestheticCost !== undefined && visitData.anestheticCost !== '' ? parseFloat(visitData.anestheticCost) : settings.anestheticCost) : 0;
  const anestheticPrice = anestheticSold ? (visitData.anestheticPrice !== undefined && visitData.anestheticPrice !== '' ? parseFloat(visitData.anestheticPrice) : settings.anestheticPrice) : 0;

  const lotionsSpraysSold = !!visitData.lotionsSpraysSold;
  const lotionsSpraysCost = lotionsSpraysSold ? (visitData.lotionsSpraysCost !== undefined && visitData.lotionsSpraysCost !== '' ? parseFloat(visitData.lotionsSpraysCost) : settings.lotionsSpraysCost) : 0;
  const lotionsSpraysPrice = lotionsSpraysSold ? (visitData.lotionsSpraysPrice !== undefined && visitData.lotionsSpraysPrice !== '' ? parseFloat(visitData.lotionsSpraysPrice) : settings.lotionsSpraysPrice) : 0;

  const newVisit = {
    id: generateUUID(),
    clientId: visitData.clientId,
    date: visitData.date || new Date().toISOString().split('T')[0],
    zone: visitData.zone || '',
    duration: parseInt(visitData.duration || 0, 10),
    cost: parseFloat(visitData.cost || 0),
    anesthesiaUsed,
    anesthesiaWeight,
    anesthesiaCost,
    anesthesiaType,
    needleSold,
    needleCost,
    needlePrice,
    filmSold,
    filmCost,
    filmPrice,
    anestheticSold,
    anestheticCost,
    anestheticPrice,
    lotionsSpraysSold,
    lotionsSpraysCost,
    lotionsSpraysPrice,
    paidAmount: parseFloat(visitData.paidAmount || 0),
    paymentMethod: visitData.paymentMethod || 'Перевод'
  };

  const { error } = await supabase
    .from('visits')
    .insert(mapVisitToDB(newVisit));

  if (error) throw error;

  // Auto update client status to active if a visit is added
  const { data: client, error: getErr } = await supabase
    .from('clients')
    .select('status')
    .eq('id', visitData.clientId)
    .single();

  if (!getErr && client && client.status === 'inactive') {
    await supabase
      .from('clients')
      .update({ status: 'active' })
      .eq('id', visitData.clientId);
  }

  return newVisit;
}

export async function updateVisit(visitData) {
  const settings = await getSettings();
  
  // Fetch existing visit to preserve historical prices
  let oldVisit = {};
  try {
    const { data, error } = await supabase
      .from('visits')
      .select('*')
      .eq('id', visitData.id)
      .single();
    if (!error && data) {
      oldVisit = mapVisitFromDB(data);
    }
  } catch (e) {
    console.error('Error fetching old visit:', e.message);
  }

  const anesthesiaUsed = !!visitData.anesthesiaUsed;
  const anesthesiaType = anesthesiaUsed ? (visitData.anesthesiaType || 'B-Cain') : null;
  const anesthesiaWeight = anesthesiaUsed ? parseFloat(visitData.anesthesiaWeight || 0) : 0;
  
  // Anesthesia cost calculation
  let anesthesiaCost = 0;
  if (anesthesiaUsed) {
    if (visitData.anesthesiaCost !== undefined && visitData.anesthesiaCost !== '') {
      anesthesiaCost = parseFloat(visitData.anesthesiaCost);
    } else if (oldVisit.anesthesiaUsed && oldVisit.anesthesiaType === anesthesiaType && oldVisit.anesthesiaWeight === anesthesiaWeight) {
      anesthesiaCost = oldVisit.anesthesiaCost;
    } else {
      let costPerGram = settings.anesthesiaCostPerGram_BCain;
      if (anesthesiaType === 'Septanest') {
        costPerGram = settings.anesthesiaCostPerGram_Septanest;
      }
      anesthesiaCost = anesthesiaWeight * costPerGram;
    }
  }

  const needleSold = !!visitData.needleSold;
  let needleCost = 0;
  let needlePrice = 0;
  if (needleSold) {
    if (oldVisit.needleSold) {
      needleCost = oldVisit.needleCost;
      needlePrice = oldVisit.needlePrice;
    } else {
      needleCost = settings.needleCost;
      needlePrice = settings.needlePrice;
    }
  }

  const filmSold = !!visitData.filmSold;
  let filmCost = 0;
  let filmPrice = 0;
  if (filmSold) {
    if (oldVisit.filmSold) {
      filmCost = oldVisit.filmCost;
      filmPrice = oldVisit.filmPrice;
    } else {
      filmCost = settings.filmCost;
      filmPrice = settings.filmPrice;
    }
  }

  const anestheticSold = !!visitData.anestheticSold;
  let anestheticCost = 0;
  let anestheticPrice = 0;
  if (anestheticSold) {
    if (oldVisit.anestheticSold) {
      anestheticCost = oldVisit.anestheticCost;
      anestheticPrice = oldVisit.anestheticPrice;
    } else {
      anestheticCost = settings.anestheticCost;
      anestheticPrice = settings.anestheticPrice;
    }
  }

  const lotionsSpraysSold = !!visitData.lotionsSpraysSold;
  let lotionsSpraysCost = 0;
  let lotionsSpraysPrice = 0;
  if (lotionsSpraysSold) {
    if (oldVisit.lotionsSpraysSold) {
      lotionsSpraysCost = oldVisit.lotionsSpraysCost;
      lotionsSpraysPrice = oldVisit.lotionsSpraysPrice;
    } else {
      lotionsSpraysCost = settings.lotionsSpraysCost;
      lotionsSpraysPrice = settings.lotionsSpraysPrice;
    }
  }

  const updated = {
    id: visitData.id,
    clientId: visitData.clientId,
    date: visitData.date,
    zone: visitData.zone,
    duration: parseInt(visitData.duration || 0, 10),
    cost: parseFloat(visitData.cost || 0),
    anesthesiaUsed,
    anesthesiaWeight,
    anesthesiaCost,
    anesthesiaType,
    needleSold,
    needleCost,
    needlePrice,
    filmSold,
    filmCost,
    filmPrice,
    anestheticSold,
    anestheticCost,
    anestheticPrice,
    lotionsSpraysSold,
    lotionsSpraysCost,
    lotionsSpraysPrice,
    paidAmount: parseFloat(visitData.paidAmount || 0),
    paymentMethod: visitData.paymentMethod
  };

  const { error } = await supabase
    .from('visits')
    .update(mapVisitToDB(updated))
    .eq('id', visitData.id);

  if (error) throw error;
  return updated;
}

export async function deleteVisit(id) {
  const { error } = await supabase
    .from('visits')
    .delete()
    .eq('id', id);
  if (error) throw error;
}

// Client Zones Calculator
export async function getClientZones(clientId) {
  const { data: visitsData, error: visitsErr } = await supabase
    .from('visits')
    .select('date, zone')
    .eq('client_id', clientId);
    
  if (visitsErr) {
    console.error('Ошибка getClientZones visits:', visitsErr.message);
    return [];
  }
  
  const zonesMap = {};
  visitsData.sort((a, b) => new Date(a.date) - new Date(b.date));
  
  visitsData.forEach(visit => {
    if (!zonesMap[visit.zone]) {
      zonesMap[visit.zone] = {
        zone: visit.zone,
        startDate: visit.date,
        status: 'В работе'
      };
    }
  });

  const { data: statusData, error: statusErr } = await supabase
    .from('zone_statuses')
    .select('zone, status')
    .eq('client_id', clientId);
    
  if (statusErr) {
    console.error('Ошибка getClientZones statuses:', statusErr.message);
    return [];
  }
  
  const customStatuses = {};
  statusData.forEach(item => {
    customStatuses[item.zone] = item.status;
  });

  return Object.keys(zonesMap).map(zoneName => {
    return {
      clientId,
      zone: zoneName,
      startDate: zonesMap[zoneName].startDate,
      status: customStatuses[zoneName] || 'В работе'
    };
  });
}

export async function updateZoneStatus(clientId, zone, status) {
  const { error } = await supabase
    .from('zone_statuses')
    .upsert({
      client_id: clientId,
      zone,
      status
    });
  if (error) throw error;
}

// Export/Import database
export async function exportDatabase() {
  const clients = await getClients();
  const visits = await getVisits();
  const settings = await getSettings();

  const { data: zoneStatuses, error } = await supabase
    .from('zone_statuses')
    .select('*');

  const customZones = {};
  if (!error && zoneStatuses) {
    zoneStatuses.forEach(zs => {
      const key = `epil_crm_zones_status_${zs.client_id}`;
      if (!customZones[key]) {
        customZones[key] = {};
      }
      customZones[key][zs.zone] = zs.status;
    });
  }

  const data = {
    clients,
    visits,
    settings,
    customZones,
    version: '1.0.0',
    exportedAt: new Date().toISOString()
  };

  return JSON.stringify(data, null, 2);
}

export async function importDatabase(jsonString) {
  try {
    const data = JSON.parse(jsonString);
    if (!data.clients || !data.visits) {
      throw new Error('Неверный формат резервной копии');
    }
    
    // Clear current database
    await supabase.from('zone_statuses').delete().neq('client_id', '');
    await supabase.from('visits').delete().neq('id', '');
    await supabase.from('clients').delete().neq('id', '');
    await supabase.from('settings').delete().neq('key', '');

    // Insert Imported settings
    if (data.settings) {
      await saveSettings(data.settings);
    }
    
    // Insert Imported clients
    if (data.clients && data.clients.length > 0) {
      const { error: err } = await supabase
        .from('clients')
        .insert(data.clients.map(mapClientToDB));
      if (err) throw err;
    }

    // Insert Imported visits
    if (data.visits && data.visits.length > 0) {
      const { error: err } = await supabase
        .from('visits')
        .insert(data.visits.map(mapVisitToDB));
      if (err) throw err;
    }

    // Insert zone statuses
    if (data.customZones) {
      const statusesToInsert = [];
      Object.keys(data.customZones).forEach(key => {
        const clientId = key.replace('epil_crm_zones_status_', '');
        const zonesMap = data.customZones[key];
        Object.keys(zonesMap).forEach(zone => {
          statusesToInsert.push({
            client_id: clientId,
            zone,
            status: zonesMap[zone]
          });
        });
      });

      if (statusesToInsert.length > 0) {
        await supabase.from('zone_statuses').insert(statusesToInsert);
      }
    }

    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
}
