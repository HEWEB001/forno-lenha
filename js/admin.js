/**
 * Painel Administrativo — Forno & Lenha
 */
const AdminPanel = (() => {
  let data = null;
  let currentPanel = 'dashboard';
  let selectedCategory = null;

  const PANEL_TITLES = {
    dashboard: 'Dashboard',
    restaurant: 'Restaurante',
    hours: 'Horários',
    menu: 'Cardápio',
    gallery: 'Galeria',
    contact: 'Contato',
    reservations: 'Reservas',
    texts: 'Textos',
  };

  function init() {
    if (!AuthService.requireAuth()) return;

    data = DataStore.getAll();
    const session = AuthService.getSession();
    if (session) {
      document.getElementById('admin-username').textContent = session.username;
    }

    bindNavigation();
    bindForms();
    bindToolbar();
    renderAll();
  }

  function renderAll() {
    data = DataStore.getAll();
    renderDashboard();
    renderRestaurantForm();
    renderHoursForm();
    renderMenuPanel();
    renderGalleryPanel();
    renderContactForm();
    renderReservations();
    renderTextsForm();
  }

  /* --- Navigation --- */
  function bindNavigation() {
    document.querySelectorAll('.nav-item').forEach((btn) => {
      btn.addEventListener('click', () => switchPanel(btn.dataset.panel));
    });

    document.getElementById('btn-logout')?.addEventListener('click', () => {
      AuthService.logout();
      window.location.href = 'login.html';
    });

    document.getElementById('sidebar-toggle')?.addEventListener('click', () => {
      document.getElementById('sidebar').classList.toggle('open');
    });
  }

  function switchPanel(panel) {
    currentPanel = panel;
    document.querySelectorAll('.nav-item').forEach((b) => {
      b.classList.toggle('active', b.dataset.panel === panel);
    });
    document.querySelectorAll('.panel').forEach((p) => {
      p.classList.toggle('active', p.id === `panel-${panel}`);
    });
    document.getElementById('panel-title').textContent = PANEL_TITLES[panel] || panel;
    document.getElementById('sidebar').classList.remove('open');
  }

  /* --- Dashboard --- */
  function renderDashboard() {
    const menuCount = data.menu.categories.reduce((sum, c) => sum + c.items.length, 0);
    document.getElementById('stat-menu-items').textContent = menuCount;
    document.getElementById('stat-gallery').textContent = data.gallery.length;

    const pending = data.reservations.filter((r) => r.status === 'pending').length;
    document.getElementById('stat-reservations').textContent = pending;

    const isOpen = HoursService.isOpenNow(data);
    document.getElementById('stat-status').textContent = isOpen ? 'Aberto' : 'Fechado';
    document.getElementById('stat-status-icon').textContent = isOpen ? '🟢' : '🔴';
  }

  /* --- Restaurant --- */
  function renderRestaurantForm() {
    document.getElementById('rest-name').value = data.restaurant.name;
    document.getElementById('rest-tagline').value = data.restaurant.tagline;
    document.getElementById('rest-welcome').value = data.restaurant.welcomeMessage;
  }

  function bindForms() {
    document.getElementById('form-restaurant')?.addEventListener('submit', (e) => {
      e.preventDefault();
      DataStore.updateRestaurant({
        name: document.getElementById('rest-name').value,
        tagline: document.getElementById('rest-tagline').value,
        welcomeMessage: document.getElementById('rest-welcome').value,
      });
      showFeedback('feedback-restaurant', 'Restaurante atualizado!', 'success');
      renderDashboard();
    });

    document.getElementById('form-hours')?.addEventListener('submit', (e) => {
      e.preventDefault();
      saveHours();
    });

    document.getElementById('form-contact')?.addEventListener('submit', (e) => {
      e.preventDefault();
      DataStore.updateContact({
        whatsapp: document.getElementById('contact-whatsapp').value,
        whatsappDisplay: document.getElementById('contact-whatsapp-display').value,
        address: document.getElementById('contact-address').value,
        email: document.getElementById('contact-email').value,
        mapEmbed: document.getElementById('contact-map').value,
      });
      showFeedback('feedback-contact', 'Contato atualizado!', 'success');
    });

    document.getElementById('form-texts')?.addEventListener('submit', (e) => {
      e.preventDefault();
      DataStore.updateTexts({
        deliveryClosedMessage: document.getElementById('text-delivery-closed').value,
        deliveryOpenMessage: document.getElementById('text-delivery-open').value,
      });
      showFeedback('feedback-texts', 'Textos atualizados!', 'success');
    });

    document.getElementById('btn-add-period')?.addEventListener('click', () => {
      data.hours.periods.push({ start: '12:00', end: '15:00' });
      renderPeriodsList();
    });

    document.getElementById('btn-add-holiday')?.addEventListener('click', () => {
      const date = document.getElementById('holiday-date').value;
      const reason = document.getElementById('holiday-reason').value;
      if (!date) return;
      DataStore.addHoliday(date, reason || 'Folga');
      data = DataStore.getAll();
      renderHolidaysList();
      document.getElementById('holiday-date').value = '';
      document.getElementById('holiday-reason').value = '';
    });
  }

  /* --- Hours --- */
  function renderHoursForm() {
    renderPeriodsList();
    renderDaysCheckboxes();
    renderHolidaysList();
  }

  function renderPeriodsList() {
    const container = document.getElementById('periods-list');
    container.innerHTML = data.hours.periods.map((p, i) => `
      <div class="period-row" data-index="${i}">
        <input type="time" value="${p.start}" class="period-start">
        <span>às</span>
        <input type="time" value="${p.end}" class="period-end">
        <button type="button" class="btn-delete btn-sm remove-period" data-index="${i}">Remover</button>
      </div>
    `).join('');

    container.querySelectorAll('.remove-period').forEach((btn) => {
      btn.addEventListener('click', () => {
        data.hours.periods.splice(parseInt(btn.dataset.index, 10), 1);
        renderPeriodsList();
      });
    });
  }

  function renderDaysCheckboxes() {
    const container = document.getElementById('days-checkboxes');
    const order = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    container.innerHTML = order.map((key) => `
      <label class="day-checkbox">
        <input type="checkbox" data-day="${key}" ${data.hours.days[key] ? 'checked' : ''}>
        ${data.hours.dayLabels[key]}
      </label>
    `).join('');
  }

  function renderHolidaysList() {
    const container = document.getElementById('holidays-list');
    const holidays = data.hours.holidays || [];
    if (!holidays.length) {
      container.innerHTML = '<p class="empty-message" style="padding:0.5rem">Nenhum feriado cadastrado.</p>';
      return;
    }
    container.innerHTML = holidays.map((h) => `
      <div class="holiday-item">
        <span>${formatDate(h.date)} — ${h.reason}</span>
        <button type="button" class="remove-holiday" data-date="${h.date}">Remover</button>
      </div>
    `).join('');

    container.querySelectorAll('.remove-holiday').forEach((btn) => {
      btn.addEventListener('click', () => {
        DataStore.removeHoliday(btn.dataset.date);
        data = DataStore.getAll();
        renderHolidaysList();
      });
    });
  }

  function saveHours() {
    const periods = [];
    document.querySelectorAll('.period-row').forEach((row) => {
      periods.push({
        start: row.querySelector('.period-start').value,
        end: row.querySelector('.period-end').value,
      });
    });

    const days = {};
    document.querySelectorAll('#days-checkboxes input').forEach((cb) => {
      days[cb.dataset.day] = cb.checked;
    });

    DataStore.updateHours({ periods, days });
    data = DataStore.getAll();
    showFeedback('feedback-hours', 'Horários salvos!', 'success');
    renderDashboard();
  }

  /* --- Menu --- */
  function renderMenuPanel() {
    const select = document.getElementById('menu-category-select');
    const categories = data.menu.categories;

    if (!selectedCategory && categories.length) {
      selectedCategory = categories[0].id;
    }

    select.innerHTML = categories.map((c) =>
      `<option value="${c.id}" ${c.id === selectedCategory ? 'selected' : ''}>${c.name}</option>`
    ).join('');

    const category = categories.find((c) => c.id === selectedCategory);
    const tbody = document.getElementById('menu-table-body');

    if (!category || !category.items.length) {
      tbody.innerHTML = '<tr><td colspan="5" style="text-align:center;color:var(--admin-muted)">Nenhum item nesta categoria.</td></tr>';
      return;
    }

    tbody.innerHTML = category.items.map((item) => `
      <tr data-id="${item.id}">
        <td><img src="${item.image}" alt="${item.name}" class="table-thumb"></td>
        <td>${item.name}</td>
        <td>${truncate(item.description, 60)}</td>
        <td>R$ ${item.price.toFixed(2).replace('.', ',')}</td>
        <td class="table-actions">
          <button class="btn-edit" data-action="edit" data-id="${item.id}">Editar</button>
          <button class="btn-delete" data-action="delete" data-id="${item.id}">Excluir</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.action === 'edit') {
          openMenuItemModal(btn.dataset.id);
        } else {
          if (confirm('Excluir este item do cardápio?')) {
            DataStore.deleteMenuItem(selectedCategory, btn.dataset.id);
            renderAll();
          }
        }
      });
    });
  }

  function openMenuItemModal(itemId) {
    const category = data.menu.categories.find((c) => c.id === selectedCategory);
    const item = itemId ? category.items.find((i) => i.id === itemId) : null;
    const isNew = !item;

    showModal(
      isNew ? 'Novo Item do Cardápio' : 'Editar Item',
      `
        <div class="form-group">
          <label>Nome</label>
          <input type="text" id="modal-item-name" value="${item?.name || ''}">
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <textarea id="modal-item-desc" rows="3">${item?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label>Preço (R$)</label>
          <input type="number" id="modal-item-price" step="0.01" min="0" value="${item?.price || ''}">
        </div>
        <div class="form-group">
          <label>URL da Foto</label>
          <input type="url" id="modal-item-image" value="${item?.image || ''}">
        </div>
      `,
      () => {
        const newItem = {
          name: document.getElementById('modal-item-name').value,
          description: document.getElementById('modal-item-desc').value,
          price: parseFloat(document.getElementById('modal-item-price').value) || 0,
          image: document.getElementById('modal-item-image').value,
        };

        if (!newItem.name) return;

        if (isNew) {
          DataStore.addMenuItem(selectedCategory, newItem);
        } else {
          DataStore.updateMenuItem(selectedCategory, itemId, newItem);
        }
        closeModal();
        renderAll();
      }
    );
  }

  /* --- Gallery --- */
  function renderGalleryPanel() {
    const grid = document.getElementById('admin-gallery-grid');
    grid.innerHTML = data.gallery.map((item) => `
      <div class="admin-gallery-item" data-id="${item.id}">
        <img src="${item.image}" alt="${item.title}">
        <div class="admin-gallery-item-info">
          <h4>${item.title}</h4>
          <p>${truncate(item.description, 50)}</p>
          <div class="admin-gallery-actions">
            <button class="btn-edit btn-sm" data-action="edit" data-id="${item.id}">Editar</button>
            <button class="btn-delete btn-sm" data-action="delete" data-id="${item.id}">Excluir</button>
          </div>
        </div>
      </div>
    `).join('');

    grid.querySelectorAll('[data-action]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (btn.dataset.action === 'edit') {
          openGalleryModal(btn.dataset.id);
        } else {
          if (confirm('Remover esta foto da galeria?')) {
            DataStore.deleteGalleryItem(btn.dataset.id);
            renderAll();
          }
        }
      });
    });
  }

  function openGalleryModal(itemId) {
    const item = itemId ? data.gallery.find((g) => g.id === itemId) : null;
    const isNew = !item;

    showModal(
      isNew ? 'Nova Foto' : 'Editar Foto',
      `
        <div class="form-group">
          <label>Título</label>
          <input type="text" id="modal-gal-title" value="${item?.title || ''}">
        </div>
        <div class="form-group">
          <label>Descrição</label>
          <textarea id="modal-gal-desc" rows="2">${item?.description || ''}</textarea>
        </div>
        <div class="form-group">
          <label>URL da Imagem</label>
          <input type="url" id="modal-gal-image" value="${item?.image || ''}">
        </div>
        <div class="form-group">
          <label>Categoria</label>
          <select id="modal-gal-category">
            <option value="ambiente" ${item?.category === 'ambiente' ? 'selected' : ''}>Ambiente</option>
            <option value="mesas" ${item?.category === 'mesas' ? 'selected' : ''}>Mesas</option>
            <option value="churrasqueira" ${item?.category === 'churrasqueira' ? 'selected' : ''}>Churrasqueira</option>
            <option value="forno" ${item?.category === 'forno' ? 'selected' : ''}>Forno a Lenha</option>
            <option value="area" ${item?.category === 'area' ? 'selected' : ''}>Área Externa</option>
          </select>
        </div>
      `,
      () => {
        const newItem = {
          title: document.getElementById('modal-gal-title').value,
          description: document.getElementById('modal-gal-desc').value,
          image: document.getElementById('modal-gal-image').value,
          category: document.getElementById('modal-gal-category').value,
        };

        if (!newItem.title || !newItem.image) return;

        if (isNew) {
          DataStore.addGalleryItem(newItem);
        } else {
          DataStore.updateGalleryItem(itemId, newItem);
        }
        closeModal();
        renderAll();
      }
    );
  }

  /* --- Contact --- */
  function renderContactForm() {
    document.getElementById('contact-whatsapp').value = data.contact.whatsapp;
    document.getElementById('contact-whatsapp-display').value = data.contact.whatsappDisplay;
    document.getElementById('contact-address').value = data.contact.address;
    document.getElementById('contact-email').value = data.contact.email || '';
    document.getElementById('contact-map').value = data.contact.mapEmbed;
  }

  /* --- Reservations --- */
  function renderReservations() {
    const tbody = document.getElementById('reservations-table-body');
    const emptyMsg = document.getElementById('no-reservations');
    const reservations = data.reservations;

    if (!reservations.length) {
      tbody.innerHTML = '';
      emptyMsg.style.display = 'block';
      return;
    }

    emptyMsg.style.display = 'none';
    tbody.innerHTML = reservations.map((r) => `
      <tr data-id="${r.id}">
        <td>${r.name}</td>
        <td>${r.phone}</td>
        <td>${r.guests}</td>
        <td>${formatDate(r.date)}</td>
        <td>${r.time}</td>
        <td>
          <select class="status-select" data-id="${r.id}">
            <option value="pending" ${r.status === 'pending' ? 'selected' : ''}>Pendente</option>
            <option value="confirmed" ${r.status === 'confirmed' ? 'selected' : ''}>Confirmada</option>
            <option value="cancelled" ${r.status === 'cancelled' ? 'selected' : ''}>Cancelada</option>
          </select>
        </td>
        <td class="table-actions">
          <button class="btn-delete" data-action="delete-res" data-id="${r.id}">Excluir</button>
        </td>
      </tr>
    `).join('');

    tbody.querySelectorAll('.status-select').forEach((sel) => {
      sel.addEventListener('change', () => {
        DataStore.updateReservation(sel.dataset.id, { status: sel.value });
        renderDashboard();
      });
    });

    tbody.querySelectorAll('[data-action="delete-res"]').forEach((btn) => {
      btn.addEventListener('click', () => {
        if (confirm('Excluir esta reserva?')) {
          DataStore.deleteReservation(btn.dataset.id);
          renderAll();
        }
      });
    });
  }

  /* --- Texts --- */
  function renderTextsForm() {
    document.getElementById('text-delivery-closed').value = data.texts.deliveryClosedMessage;
    document.getElementById('text-delivery-open').value = data.texts.deliveryOpenMessage;
  }

  /* --- Toolbar --- */
  function bindToolbar() {
    document.getElementById('menu-category-select')?.addEventListener('change', (e) => {
      selectedCategory = e.target.value;
      renderMenuPanel();
    });

    document.getElementById('btn-add-menu-item')?.addEventListener('click', () => {
      openMenuItemModal(null);
    });

    document.getElementById('btn-add-gallery')?.addEventListener('click', () => {
      openGalleryModal(null);
    });
  }

  /* --- Modal --- */
  function showModal(title, bodyHTML, onSave) {
    const modal = document.getElementById('admin-modal');
    document.getElementById('modal-title').textContent = title;

    document.getElementById('modal-body').innerHTML = bodyHTML + `
      <div class="admin-modal-footer" style="padding:1rem 0 0;margin-top:1rem;border-top:1px solid var(--admin-border)">
        <button class="btn btn-secondary" id="modal-cancel">Cancelar</button>
        <button class="btn btn-primary" id="modal-save">Salvar</button>
      </div>
    `;

    modal.classList.add('active');
    modal.setAttribute('aria-hidden', 'false');

    document.getElementById('modal-cancel').addEventListener('click', closeModal);
    document.getElementById('modal-save').addEventListener('click', onSave);
    modal.querySelector('.admin-modal-close').onclick = closeModal;
    modal.querySelector('.admin-modal-backdrop').onclick = closeModal;
  }

  function closeModal() {
    const modal = document.getElementById('admin-modal');
    modal.classList.remove('active');
    modal.setAttribute('aria-hidden', 'true');
  }

  /* --- Helpers --- */
  function showFeedback(id, message, type) {
    const el = document.getElementById(id);
    if (el) {
      el.textContent = message;
      el.className = `form-feedback ${type}`;
      setTimeout(() => { el.textContent = ''; }, 3000);
    }
  }

  function truncate(str, len) {
    if (!str) return '';
    return str.length > len ? str.substring(0, len) + '...' : str;
  }

  function formatDate(dateStr) {
    if (!dateStr) return '';
    const [y, m, d] = dateStr.split('-');
    return `${d}/${m}/${y}`;
  }

  document.addEventListener('DOMContentLoaded', init);

  return { init, renderAll };
})();
