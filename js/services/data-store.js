/**
 * Camada de persistência de dados.
 * Atualmente usa localStorage; preparada para substituição por API REST.
 */
const DataStore = (() => {
  const STORAGE_KEY = 'forno_lenha_data';
  const API_BASE = '/api'; // Futuro endpoint do backend

  function deepClone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  function getDefaultData() {
    return deepClone(DEFAULT_DATA);
  }

  function load() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        return mergeWithDefaults(parsed);
      }
    } catch (e) {
      console.warn('Erro ao carregar dados, usando padrão:', e);
    }
    return getDefaultData();
  }

  function mergeWithDefaults(stored) {
    const defaults = getDefaultData();
    return {
      ...defaults,
      ...stored,
      restaurant: { ...defaults.restaurant, ...stored.restaurant },
      hours: {
        ...defaults.hours,
        ...stored.hours,
        days: { ...defaults.hours.days, ...(stored.hours?.days || {}) },
        dayLabels: { ...defaults.hours.dayLabels, ...(stored.hours?.dayLabels || {}) },
      },
      contact: { ...defaults.contact, ...stored.contact },
      menu: stored.menu || defaults.menu,
      gallery: stored.gallery || defaults.gallery,
      reservations: stored.reservations || defaults.reservations,
      texts: { ...defaults.texts, ...(stored.texts || {}) },
    };
  }

  function save(data) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    window.dispatchEvent(new CustomEvent('dataUpdated', { detail: data }));
  }

  function getAll() {
    return load();
  }

  function update(partial) {
    const current = load();
    const updated = { ...current, ...partial };
    save(updated);
    return updated;
  }

  function updateRestaurant(data) {
    const current = load();
    current.restaurant = { ...current.restaurant, ...data };
    save(current);
    return current;
  }

  function updateHours(data) {
    const current = load();
    current.hours = { ...current.hours, ...data };
    save(current);
    return current;
  }

  function updateContact(data) {
    const current = load();
    current.contact = { ...current.contact, ...data };
    save(current);
    return current;
  }

  function updateTexts(data) {
    const current = load();
    current.texts = { ...current.texts, ...data };
    save(current);
    return current;
  }

  /* --- Cardápio --- */
  function getMenu() {
    return load().menu;
  }

  function addMenuItem(categoryId, item) {
    const current = load();
    const category = current.menu.categories.find((c) => c.id === categoryId);
    if (!category) return null;
    item.id = item.id || 'item_' + Date.now();
    category.items.push(item);
    save(current);
    return item;
  }

  function updateMenuItem(categoryId, itemId, updates) {
    const current = load();
    const category = current.menu.categories.find((c) => c.id === categoryId);
    if (!category) return null;
    const index = category.items.findIndex((i) => i.id === itemId);
    if (index === -1) return null;
    category.items[index] = { ...category.items[index], ...updates };
    save(current);
    return category.items[index];
  }

  function deleteMenuItem(categoryId, itemId) {
    const current = load();
    const category = current.menu.categories.find((c) => c.id === categoryId);
    if (!category) return false;
    category.items = category.items.filter((i) => i.id !== itemId);
    save(current);
    return true;
  }

  function addCategory(category) {
    const current = load();
    category.id = category.id || 'cat_' + Date.now();
    category.items = category.items || [];
    current.menu.categories.push(category);
    save(current);
    return category;
  }

  /* --- Galeria --- */
  function getGallery() {
    return load().gallery;
  }

  function addGalleryItem(item) {
    const current = load();
    item.id = item.id || 'g_' + Date.now();
    current.gallery.push(item);
    save(current);
    return item;
  }

  function updateGalleryItem(id, updates) {
    const current = load();
    const index = current.gallery.findIndex((g) => g.id === id);
    if (index === -1) return null;
    current.gallery[index] = { ...current.gallery[index], ...updates };
    save(current);
    return current.gallery[index];
  }

  function deleteGalleryItem(id) {
    const current = load();
    current.gallery = current.gallery.filter((g) => g.id !== id);
    save(current);
    return true;
  }

  /* --- Reservas --- */
  function getReservations() {
    return load().reservations;
  }

  function addReservation(reservation) {
    const current = load();
    reservation.id = 'res_' + Date.now();
    reservation.createdAt = new Date().toISOString();
    reservation.status = 'pending';
    current.reservations.push(reservation);
    save(current);
    return reservation;
  }

  function updateReservation(id, updates) {
    const current = load();
    const index = current.reservations.findIndex((r) => r.id === id);
    if (index === -1) return null;
    current.reservations[index] = { ...current.reservations[index], ...updates };
    save(current);
    return current.reservations[index];
  }

  function deleteReservation(id) {
    const current = load();
    current.reservations = current.reservations.filter((r) => r.id !== id);
    save(current);
    return true;
  }

  /* --- Feriados --- */
  function addHoliday(date, reason) {
    const current = load();
    if (!current.hours.holidays) current.hours.holidays = [];
    current.hours.holidays.push({ date, reason });
    save(current);
    return current.hours.holidays;
  }

  function removeHoliday(date) {
    const current = load();
    current.hours.holidays = (current.hours.holidays || []).filter((h) => h.date !== date);
    save(current);
    return current.hours.holidays;
  }

  function resetToDefaults() {
    localStorage.removeItem(STORAGE_KEY);
    const data = getDefaultData();
    save(data);
    return data;
  }

  /* --- Futuro: métodos para API --- */
  async function syncFromAPI() {
    // try {
    //   const response = await fetch(`${API_BASE}/restaurant`);
    //   const data = await response.json();
    //   save(data);
    //   return data;
    // } catch (e) {
    //   console.warn('API indisponível, usando localStorage');
    //   return load();
    // }
    return load();
  }

  async function pushToAPI() {
    // const data = load();
    // await fetch(`${API_BASE}/restaurant`, {
    //   method: 'PUT',
    //   headers: { 'Content-Type': 'application/json' },
    //   body: JSON.stringify(data),
    // });
    return load();
  }

  return {
    getAll,
    load,
    save,
    update,
    updateRestaurant,
    updateHours,
    updateContact,
    updateTexts,
    getMenu,
    addMenuItem,
    updateMenuItem,
    deleteMenuItem,
    addCategory,
    getGallery,
    addGalleryItem,
    updateGalleryItem,
    deleteGalleryItem,
    getReservations,
    addReservation,
    updateReservation,
    deleteReservation,
    addHoliday,
    removeHoliday,
    resetToDefaults,
    syncFromAPI,
    pushToAPI,
  };
})();
