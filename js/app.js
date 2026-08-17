/**
 * Aplicação principal — Site público Forno & Lenha
 */
const App = (() => {
  let data = null;
  let activeCategory = null;

  function init() {
    data = DataStore.getAll();
    renderAll();
    bindEvents();
    startStatusUpdater();

    window.addEventListener('dataUpdated', (e) => {
      data = e.detail;
      renderAll();
    });

    window.addEventListener('storage', () => {
      data = DataStore.getAll();
      renderAll();
    });
  }

  function renderAll() {
    renderRestaurantInfo();
    renderDaysList();
    renderStatusBadge();
    renderMenu();
    renderGallery();
    renderContact();
    updateDeliveryButton();
  }

  function renderRestaurantInfo() {
    setText('[data-field="restaurant.name"]', data.restaurant.name);
    setText('[data-field="restaurant.tagline"]', data.restaurant.tagline);
    setText('[data-field="restaurant.welcomeMessage"]', data.restaurant.welcomeMessage);

    const periods = HoursService.formatPeriods(data.hours.periods);
    setText('[data-field="hours-display"]', periods);
    setText('[data-field="contact-hours"]', `Todos os dias: ${periods}`);
  }

  function renderDaysList() {
    const list = document.getElementById('days-list');
    if (!list) return;

    const status = HoursService.getDayStatus(data);
    const order = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];

    list.innerHTML = order.map((key) => {
      const day = status[key];
      const isOpen = day.open;
      return `
        <li class="${isOpen ? 'open' : 'closed'}">
          <span class="day-dot ${isOpen ? 'open' : 'closed'}"></span>
          ${day.label}: ${isOpen ? 'aberto' : 'fechado'}
        </li>
      `;
    }).join('');
  }

  function renderStatusBadge() {
    const badge = document.getElementById('status-badge');
    if (!badge) return;

    const isOpen = HoursService.isOpenNow(data);
    badge.className = `status-badge ${isOpen ? 'open' : 'closed'}`;
    badge.querySelector('.status-text').textContent = isOpen
      ? 'Aberto agora — faça seu pedido!'
      : 'Fechado no momento';
  }

  function updateDeliveryButton() {
    const btn = document.getElementById('btn-delivery');
    if (!btn) return;

    const isOpen = HoursService.isOpenNow(data);
    btn.classList.toggle('disabled', !isOpen);
  }

  function renderMenu() {
    const tabs = document.getElementById('menu-tabs');
    const grid = document.getElementById('menu-grid');
    if (!tabs || !grid) return;

    const categories = data.menu.categories;
    if (!activeCategory && categories.length) {
      activeCategory = categories[0].id;
    }

    tabs.innerHTML = categories.map((cat) => `
      <button
        class="menu-tab ${cat.id === activeCategory ? 'active' : ''}"
        data-category="${cat.id}"
        role="tab"
        aria-selected="${cat.id === activeCategory}">
        ${cat.name}
      </button>
    `).join('');

    const currentCat = categories.find((c) => c.id === activeCategory);
    if (!currentCat) {
      grid.innerHTML = '<p>Nenhum item no cardápio.</p>';
      return;
    }

    grid.innerHTML = currentCat.items.map((item, i) => `
      <article class="menu-item" style="animation-delay: ${i * 0.08}s">
        <div class="menu-item-image-wrap">
          <img class="menu-item-image" src="${item.image}" alt="${item.name}" loading="lazy">
        </div>
        <div class="menu-item-body">
          <h3 class="menu-item-name">${item.name}</h3>
          <p class="menu-item-desc">${item.description}</p>
          <span class="menu-item-price">${item.price.toFixed(2).replace('.', ',')}</span>
        </div>
      </article>
    `).join('');
  }

  function renderGallery() {
    const grid = document.getElementById('gallery-grid');
    if (!grid) return;

    grid.innerHTML = data.gallery.map((item, i) => `
      <div class="gallery-item" data-index="${i}" style="animation-delay: ${i * 0.1}s">
        <img src="${item.image}" alt="${item.title}" loading="lazy">
        <div class="gallery-overlay">
          <h3>${item.title}</h3>
          <p>${item.description}</p>
        </div>
      </div>
    `).join('');
  }

  function renderContact() {
    setText('[data-field="contact.address"]', data.contact.address);
    setText('[data-field="contact.whatsappDisplay"]', data.contact.whatsappDisplay);

    const whatsappLink = document.getElementById('contact-whatsapp');
    if (whatsappLink) {
      whatsappLink.href = `https://wa.me/${data.contact.whatsapp}`;
      whatsappLink.textContent = data.contact.whatsappDisplay;
    }

    const orderLink = document.getElementById('whatsapp-order-link');
    if (orderLink) {
      const msg = encodeURIComponent('Olá! Gostaria de fazer um pedido no Forno & Lenha.');
      orderLink.href = `https://wa.me/${data.contact.whatsapp}?text=${msg}`;
    }

    const floatLink = document.getElementById('whatsapp-float');
    if (floatLink) {
      const msg = encodeURIComponent('Olá! Gostaria de falar com o Forno & Lenha.');
      floatLink.href = `https://wa.me/${data.contact.whatsapp}?text=${msg}`;
    }

    const mapIframe = document.getElementById('map-iframe');
    if (mapIframe && data.contact.mapEmbed) {
      mapIframe.src = data.contact.mapEmbed;
    }
  }

  function bindEvents() {
    const btnDelivery = document.getElementById('btn-delivery');
    if (btnDelivery) {
      btnDelivery.addEventListener('click', handleDeliveryClick);
    }

    document.getElementById('menu-tabs')?.addEventListener('click', (e) => {
      const tab = e.target.closest('.menu-tab');
      if (!tab) return;
      activeCategory = tab.dataset.category;
      renderMenu();
    });

    document.getElementById('gallery-grid')?.addEventListener('click', (e) => {
      const item = e.target.closest('.gallery-item');
      if (!item) return;
      openLightbox(parseInt(item.dataset.index, 10));
    });

    document.getElementById('lightbox')?.addEventListener('click', (e) => {
      if (e.target.classList.contains('lightbox') || e.target.classList.contains('lightbox-close')) {
        closeLightbox();
      }
    });

    document.querySelectorAll('.modal-close, .modal-close-btn, .modal-backdrop').forEach((el) => {
      el.addEventListener('click', closeModals);
    });

    document.getElementById('reservation-form')?.addEventListener('submit', handleReservation);

    document.querySelectorAll('a[href^="#"]').forEach((link) => {
      link.addEventListener('click', (e) => {
        const target = document.querySelector(link.getAttribute('href'));
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: 'smooth' });
        }
      });
    });

    const dateInput = document.getElementById('res-date');
    if (dateInput) {
      const today = new Date().toISOString().split('T')[0];
      dateInput.min = today;
    }
  }

  function handleDeliveryClick() {
    data = DataStore.getAll();
    const isOpen = HoursService.isOpenNow(data);

    if (isOpen) {
      openModal('modal-delivery');
    } else {
      const msg = document.getElementById('closed-message');
      const hoursText = document.getElementById('modal-hours-text');
      if (msg) msg.textContent = HoursService.getClosedMessage(data);
      if (hoursText) hoursText.textContent = HoursService.formatPeriods(data.hours.periods);
      openModal('modal-closed');
    }
  }

  function handleReservation(e) {
    e.preventDefault();
    const form = e.target;
    const messageEl = document.getElementById('reservation-message');

    const reservation = {
      name: form.name.value.trim(),
      phone: form.phone.value.trim(),
      guests: parseInt(form.guests.value, 10),
      date: form.date.value,
      time: form.time.value,
    };

    if (!reservation.name || !reservation.phone || !reservation.date || !reservation.time) {
      showFormMessage(messageEl, 'Preencha todos os campos.', 'error');
      return;
    }

    const resDate = new Date(reservation.date + 'T' + reservation.time);
    const dayKey = HoursService.getDayKey(resDate);

    if (!data.hours.days[dayKey]) {
      showFormMessage(messageEl, 'Não abrimos nesse dia da semana. Terça-feira estamos fechados.', 'error');
      return;
    }

    DataStore.addReservation(reservation);
    showFormMessage(messageEl, 'Reserva enviada com sucesso! Entraremos em contato para confirmar.', 'success');
    form.reset();
  }

  function showFormMessage(el, text, type) {
    if (!el) return;
    el.textContent = text;
    el.className = `form-message ${type}`;
  }

  function openModal(id) {
    const modal = document.getElementById(id);
    if (modal) {
      modal.classList.add('active');
      modal.setAttribute('aria-hidden', 'false');
    }
  }

  function closeModals() {
    document.querySelectorAll('.modal.active').forEach((modal) => {
      modal.classList.remove('active');
      modal.setAttribute('aria-hidden', 'true');
    });
  }

  function openLightbox(index) {
    const item = data.gallery[index];
    if (!item) return;

    const lightbox = document.getElementById('lightbox');
    const img = document.getElementById('lightbox-image');
    const caption = document.getElementById('lightbox-caption');

    img.src = item.image;
    img.alt = item.title;
    caption.innerHTML = `<strong>${item.title}</strong><br>${item.description}`;
    lightbox.classList.add('active');
    lightbox.setAttribute('aria-hidden', 'false');
  }

  function closeLightbox() {
    const lightbox = document.getElementById('lightbox');
    lightbox.classList.remove('active');
    lightbox.setAttribute('aria-hidden', 'true');
  }

  function startStatusUpdater() {
    setInterval(() => {
      renderStatusBadge();
      updateDeliveryButton();
    }, 60000);
  }

  function setText(selector, text) {
    document.querySelectorAll(selector).forEach((el) => {
      el.textContent = text;
    });
  }

  document.addEventListener('DOMContentLoaded', init);

  return { init, renderAll };
})();
