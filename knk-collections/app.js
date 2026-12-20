/* =========================================================
   KNK COLLECTIONS — Storefront & Social Redirect Logic
   Plain HTML, CSS & Vanilla JavaScript
   ========================================================= */

(function () {
  'use strict';

  const config = window.BRAND_CONFIG || {};
  const pieces = window.COLLECTION_PIECES || [];
  const categories = window.COLLECTION_CATEGORIES || ['All'];

  const state = {
    activeCategory: 'All',
    selectedPiece: null,
    modalSize: null,
    modalColor: null
  };

  const el = {
    header: document.getElementById('siteHeader'),
    filterPills: document.getElementById('filterPills'),
    productGrid: document.getElementById('productGrid'),
    resultsCount: document.getElementById('resultsCount'),
    navCountBadge: document.getElementById('navCountBadge'),
    overlay: document.getElementById('overlay'),
    mobileMenuBtn: document.getElementById('mobileMenuBtn'),
    mobileDrawer: document.getElementById('mobileDrawer'),
    mobileDrawerClose: document.getElementById('mobileDrawerClose'),
    productModal: document.getElementById('productModal'),
    productModalClose: document.getElementById('productModalClose'),
    productModalContent: document.getElementById('productModalContent'),
    infoModal: document.getElementById('infoModal'),
    infoModalClose: document.getElementById('infoModalClose'),
    infoModalTitle: document.getElementById('infoModalTitle'),
    infoModalBody: document.getElementById('infoModalBody')
  };

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, (m) => ({
      '&': '&amp;',
      '<': '&lt;',
      '>': '&gt;',
      '"': '&quot;',
      "'": '&#39;'
    }[m]));
  }

  function formatNaira(amount) {
    return '\u20A6' + Number(amount).toLocaleString('en-NG');
  }

  function buildWhatsAppUrl(customMessage) {
    const num = String(config.whatsappNumber || '').replace(/[^\d]/g, '');
    const msg = customMessage || config.whatsappPrefill || 'Hello KNK Collections! I would love to place an order.';
    return `https://wa.me/${num}?text=${encodeURIComponent(msg)}`;
  }

  function hydrateBrandLinks() {
    document.querySelectorAll('[data-brand-name]').forEach((node) => {
      node.textContent = config.name || 'KNK COLLECTIONS';
    });
    document.querySelectorAll('[data-brand-location]').forEach((node) => {
      node.textContent = (config.location || 'Cherry Hills Plaza, Utako, Abuja, Nigeria').toUpperCase();
    });
    document.querySelectorAll('[data-ig-handle]').forEach((node) => {
      node.textContent = config.instagramHandle || '@knk.collections';
    });
    document.querySelectorAll('[data-wa-display]').forEach((node) => {
      node.textContent = config.whatsappDisplay || '0809 313 9507';
    });
    document.querySelectorAll('[data-instagram-link]').forEach((link) => {
      link.setAttribute('href', config.instagramUrl || 'https://instagram.com/knk.collections');
    });
    document.querySelectorAll('[data-whatsapp-link]').forEach((link) => {
      link.setAttribute('href', buildWhatsAppUrl());
    });
    if (el.navCountBadge) {
      el.navCountBadge.textContent = String(pieces.length);
    }
  }

  function getPieceById(id) {
    return pieces.find((p) => p.id === id);
  }

  // Layer Management
  function closeAllLayers() {
    el.mobileDrawer.classList.remove('open');
    el.mobileDrawer.setAttribute('aria-hidden', 'true');
    el.mobileMenuBtn.setAttribute('aria-expanded', 'false');

    el.productModal.hidden = true;
    el.infoModal.hidden = true;

    el.overlay.classList.remove('visible');
    document.body.classList.remove('no-scroll');
    setTimeout(() => {
      if (
        !el.mobileDrawer.classList.contains('open') &&
        el.productModal.hidden &&
        el.infoModal.hidden
      ) {
        el.overlay.hidden = true;
      }
    }, 260);
  }

  function showOverlay() {
    el.overlay.hidden = false;
    requestAnimationFrame(() => el.overlay.classList.add('visible'));
    document.body.classList.add('no-scroll');
  }

  function openModal(modalEl) {
    closeAllLayers();
    showOverlay();
    modalEl.hidden = false;
  }

  // Filter Pills & Collection Grid
  function renderFilterPills() {
    el.filterPills.innerHTML = categories.map((cat) => `
      <button
        type="button"
        class="filter-pill ${state.activeCategory === cat ? 'active' : ''}"
        role="tab"
        aria-selected="${state.activeCategory === cat}"
        data-category="${escapeHTML(cat)}"
      >${escapeHTML(cat)}</button>
    `).join('');
  }

  function renderCollection() {
    const list = state.activeCategory === 'All'
      ? pieces
      : pieces.filter((p) => p.category === state.activeCategory);

    el.resultsCount.textContent = `${list.length} ${list.length === 1 ? 'PIECE' : 'PIECES'}`;

    el.productGrid.innerHTML = list.map((p, idx) => {
      const swatches = p.colors.map((c) =>
        `<span class="swatch-dot" style="background:${c.hex}" title="${escapeHTML(c.name)}"></span>`
      ).join('');

      const waMsg = `Hello KNK Collections! I'd like to order "${p.name}" (${p.sku}, ${formatNaira(p.price)}). Is it available?`;
      const waHref = buildWhatsAppUrl(waMsg);

      return `
        <article class="product-card" style="animation-delay:${Math.min(idx * 35, 280)}ms">
          <div class="product-media">
            <img src="${p.image}" alt="${escapeHTML(p.name)}" loading="lazy" data-open-piece="${p.id}" />
            ${p.badge ? `<span class="product-badge" data-badge="${escapeHTML(p.badge)}">${escapeHTML(p.badge)}</span>` : ''}
            <div class="quick-inquire-bar">
              <a href="${waHref}" class="quick-wa-btn" target="_blank" rel="noopener noreferrer">
                Order on WhatsApp
              </a>
              <button type="button" class="quick-view-btn" data-open-piece="${p.id}">Details</button>
            </div>
          </div>

          <div class="product-info">
            <div class="product-title-row">
              <button type="button" class="product-name" data-open-piece="${p.id}">${escapeHTML(p.name)}</button>
              <span class="product-price">${formatNaira(p.price)}</span>
            </div>
            <div class="product-meta-row">
              <span class="product-cat">${escapeHTML(p.category)}</span>
              <div class="swatch-row" aria-label="Available colors">${swatches}</div>
            </div>
          </div>
        </article>
      `;
    }).join('');
  }

  // Piece Detail Modal
  function openPieceModal(pieceId) {
    const piece = getPieceById(pieceId);
    if (!piece) return;
    state.selectedPiece = piece;
    state.modalSize = piece.sizes.includes('M') ? 'M' : piece.sizes[0];
    state.modalColor = piece.colors[0].name;
    renderPieceModalContent(piece);
    openModal(el.productModal);
  }

  function renderPieceModalContent(piece) {
    const colorsHTML = piece.colors.map((c) => `
      <button
        type="button"
        class="color-btn ${state.modalColor === c.name ? 'selected' : ''}"
        data-modal-color="${escapeHTML(c.name)}"
        title="${escapeHTML(c.name)}"
        aria-label="Color ${escapeHTML(c.name)}"
      >
        <span style="background:${c.hex}"></span>
      </button>
    `).join('');

    const sizesHTML = piece.sizes.map((s) => `
      <button
        type="button"
        class="size-btn ${state.modalSize === s ? 'selected' : ''}"
        data-modal-size="${escapeHTML(s)}"
      >${escapeHTML(s)}</button>
    `).join('');

    const waMsg = `Hello KNK Collections! I'd like to order "${piece.name}" (${piece.sku}) in Color: ${state.modalColor}, Size: ${state.modalSize} (${formatNaira(piece.price)}).`;
    const waHref = buildWhatsAppUrl(waMsg);

    el.productModalContent.innerHTML = `
      <div class="modal-product-media">
        <img src="${piece.image}" alt="${escapeHTML(piece.name)}" />
      </div>
      <div class="modal-product-info">
        <span class="mono modal-sku">${escapeHTML(piece.sku)} · ${escapeHTML(piece.category)}</span>
        <h2 id="modalProductTitle">${escapeHTML(piece.name)}</h2>
        <p class="modal-price">${formatNaira(piece.price)}</p>
        <p class="modal-desc">${escapeHTML(piece.description)}</p>

        <div class="option-block">
          <div class="option-block-label mono">
            <span>Color</span>
            <strong>${escapeHTML(state.modalColor)}</strong>
          </div>
          <div class="color-picker-row">${colorsHTML}</div>
        </div>

        <div class="option-block">
          <div class="option-block-label mono">
            <span>Size</span>
            <strong>${escapeHTML(state.modalSize)}</strong>
          </div>
          <div class="size-picker-row">${sizesHTML}</div>
        </div>

        <div class="modal-cta-col">
          <a href="${waHref}" class="btn btn-primary btn-block" target="_blank" rel="noopener noreferrer">
            Order via WhatsApp &rarr;
          </a>
          <a href="${escapeHTML(config.instagramUrl || 'https://instagram.com/knk.collections')}" class="btn btn-outline btn-block" target="_blank" rel="noopener noreferrer">
            DM on Instagram (${escapeHTML(config.instagramHandle || '@knk.collections')})
          </a>
        </div>

        <div class="spec-list">
          <div><strong>FIT</strong><span>${escapeHTML(piece.fit)}</span></div>
          <div><strong>FABRIC</strong><span>${escapeHTML(piece.fabric)}</span></div>
        </div>
      </div>
    `;
  }

  // Client Care Info Modal
  const INFO_CONTENT = {
    sizing: {
      title: 'Size Guide',
      html: `
        <p>Not sure which size fits best? Message us on WhatsApp (<strong>+234 809 313 9507</strong>) and we will measure the exact piece for you before dispatch.</p>
        <table>
          <thead><tr><th>SIZE</th><th>UK</th><th>BUST (IN)</th><th>WAIST (IN)</th></tr></thead>
          <tbody>
            <tr><td>S</td><td>8</td><td>33-34</td><td>26-27</td></tr>
            <tr><td>M</td><td>10-12</td><td>35-37</td><td>28-30</td></tr>
            <tr><td>L</td><td>14</td><td>38-40</td><td>31-33</td></tr>
            <tr><td>XL</td><td>16-18</td><td>41-43</td><td>34-37</td></tr>
          </tbody>
        </table>
      `
    },
    shipping: {
      title: 'Delivery & Walk-In Pickup',
      html: `
        <p><strong>Same-Day Abuja Delivery:</strong> Orders confirmed on WhatsApp are dispatched the same day across Abuja.</p>
        <p><strong>Nationwide &amp; Worldwide:</strong> Fast tracked courier delivery across Nigeria and internationally.</p>
        <p><strong>Walk-In Boutique:</strong> Cherry Hills Plaza, Utako, Abuja, Nigeria.</p>
      `
    },
    returns: {
      title: 'Exchanges & Garment Care',
      html: `
        <p>What you see in our store is 100% what you get. Unworn items with tags intact can be exchanged within <strong>48 hours</strong> of delivery by replying in your WhatsApp order chat.</p>
        <p>For delicate mesh, sequin, and silk pieces, hand wash cold or dry clean.</p>
      `
    }
  };

  function openInfoModal(key) {
    const data = INFO_CONTENT[key];
    if (!data) return;
    el.infoModalTitle.textContent = data.title;
    el.infoModalBody.innerHTML = data.html;
    openModal(el.infoModal);
  }

  function setCategory(cat, shouldScroll = false) {
    state.activeCategory = categories.includes(cat) ? cat : 'All';
    renderFilterPills();
    renderCollection();
    if (shouldScroll) {
      document.getElementById('collection').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function bindEvents() {
    window.addEventListener('scroll', () => {
      el.header.classList.toggle('scrolled', window.scrollY > 12);
    }, { passive: true });

    el.filterPills.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-category]');
      if (!btn) return;
      setCategory(btn.dataset.category);
    });

    document.addEventListener('click', (e) => {
      const scrollFilter = e.target.closest('[data-scroll-filter]');
      if (scrollFilter) {
        e.preventDefault();
        closeAllLayers();
        setCategory(scrollFilter.dataset.scrollFilter, true);
        return;
      }

      const openPiece = e.target.closest('[data-open-piece]');
      if (openPiece) {
        openPieceModal(openPiece.dataset.openPiece);
        return;
      }

      const infoTrigger = e.target.closest('[data-open-info]');
      if (infoTrigger) {
        e.preventDefault();
        openInfoModal(infoTrigger.dataset.openInfo);
        return;
      }

      const colorBtn = e.target.closest('[data-modal-color]');
      if (colorBtn && state.selectedPiece) {
        state.modalColor = colorBtn.dataset.modalColor;
        renderPieceModalContent(state.selectedPiece);
        return;
      }

      const sizeBtn = e.target.closest('[data-modal-size]');
      if (sizeBtn && state.selectedPiece) {
        state.modalSize = sizeBtn.dataset.modalSize;
        renderPieceModalContent(state.selectedPiece);
      }
    });

    el.mobileMenuBtn.addEventListener('click', () => {
      closeAllLayers();
      showOverlay();
      el.mobileDrawer.classList.add('open');
      el.mobileDrawer.setAttribute('aria-hidden', 'false');
      el.mobileMenuBtn.setAttribute('aria-expanded', 'true');
    });

    el.mobileDrawerClose.addEventListener('click', closeAllLayers);
    el.productModalClose.addEventListener('click', closeAllLayers);
    el.infoModalClose.addEventListener('click', closeAllLayers);
    el.overlay.addEventListener('click', closeAllLayers);

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllLayers();
    });
  }

  hydrateBrandLinks();
  renderFilterPills();
  renderCollection();
  bindEvents();
})();
