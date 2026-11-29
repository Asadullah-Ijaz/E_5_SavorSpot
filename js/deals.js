/**
 * SavorSpot — Deals Page (pages/deals.html) Script
 * Handles:
 *  1. Curated Tasting Bundles & Privilege Deals catalog with occasion filtering
 *  2. Shared localStorage cart state ("savorCart") integration for bundle additions
 *  3. Live #navCartCount badge & slide-over #savorCart drawer with +/- qty & PKR 4,500 delivery progress
 *  4. Responsive mobile navigation drawer, desktop "More" dropdown, toast alerts, & storage sync
 */

(() => {
  "use strict";

  const CART_STORAGE_KEY = "savorCart";
  const FREE_DELIVERY_THRESHOLD = 4500;

  /**
   * Builds a bespoke obsidian-and-gold SVG illustration data URI for deals
   * that benefit from an editorial emblem presentation.
   */
  function createDealIllustration(monogram, subtitle) {
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 480 300" width="480" height="300">
      <defs>
        <radialGradient id="dealGrad" cx="50%" cy="42%" r="62%">
          <stop offset="0%" stop-color="#2b2119"/>
          <stop offset="58%" stop-color="#15100d"/>
          <stop offset="100%" stop-color="#0a0807"/>
        </radialGradient>
      </defs>
      <rect width="480" height="300" fill="url(#dealGrad)"/>
      <rect x="18" y="18" width="444" height="264" rx="10" fill="none" stroke="#d4af37" stroke-opacity="0.24" stroke-width="1"/>
      <circle cx="240" cy="142" r="76" stroke="#d4af37" stroke-opacity="0.34" stroke-width="1.2"/>
      <circle cx="240" cy="142" r="58" stroke="#e7c68e" stroke-opacity="0.62" stroke-width="1" stroke-dasharray="4 5"/>
      <text x="240" y="153" text-anchor="middle" fill="#e7c68e" font-family="Georgia, serif" font-size="34" font-style="italic">${monogram}</text>
      <text x="240" y="246" text-anchor="middle" fill="#c5b8a8" font-family="sans-serif" font-size="11" letter-spacing="3">${subtitle.toUpperCase()}</text>
    </svg>`;

    return `data:image/svg+xml;charset=UTF-8,${encodeURIComponent(svg)}`;
  }

  /** Curated SavorSpot Islamabad Tasting Bundles */
  const TASTING_DEALS = [
    {
      id: "deal-midday-espresso-lunch",
      name: "The Midday Espresso Lunch",
      occasion: "Islamabad Lunch",
      guestsLabel: "1–2 Guests • 1:00 PM – 4:30 PM",
      badge: "Lunch Privilege",
      featured: false,
      originalPrice: 11500,
      dealPrice: 9200,
      image: "images/dish-duck-magret.jpg",
      previewSrc: "../images/dish-duck-magret.jpg",
      summary:
        "A composed F-6 Markaz midday table uniting our crisp Arabica-glazed duck magret, smoked burrata starter, and botanical espresso tonics.",
      items: [
        "1× Espresso-Glazed Duck Magret",
        "1× Olive-Wood Smoked Burrata & Fig",
        "2× Smoked Rosemary Espresso Tonic",
        "1× Margalla Burnt Honey Panna Cotta"
      ]
    },
    {
      id: "deal-candlelit-date-night",
      name: "Margalla Candlelit Date Night",
      occasion: "Date Night",
      guestsLabel: "2 Guests • Salon or Thermal Dispatch",
      badge: "Most Popular",
      featured: true,
      originalPrice: 20100,
      dealPrice: 16500,
      image: "images/dish-lamb-rack.jpg",
      previewSrc: "../images/dish-lamb-rack.jpg",
      summary:
        "Our signature evening progression for two, pairing Salt Range lamb rack and Gilgit saffron sea bass with truffle tartlets and Valrhona chocolate.",
      items: [
        "1× Wood-Fired Salt Range Lamb Rack",
        "1× Gilgit Saffron & White Miso Sea Bass",
        "1× Black Truffle & Swat Morel Tartlet",
        "1× 70% Valrhona & Hazelnut Torte",
        "2× Gilgit Saffron & Damask Rose Spritz"
      ]
    },
    {
      id: "deal-obsidian-group-feast",
      name: "Obsidian Hearth Feast for Four",
      occasion: "Group Feast",
      guestsLabel: "4 Guests • Celebratory Spread",
      badge: "Group Feast",
      featured: true,
      originalPrice: 39650,
      dealPrice: 31900,
      image: "images/hero-feast.jpg",
      previewSrc: "../images/hero-feast.jpg",
      summary:
        "Built for family celebrations and Islamabad evening gatherings—four wood-fired signature mains anchored by artisan small plates and patisserie.",
      items: [
        "2× Wood-Fired Salt Range Lamb Rack",
        "1× Hearth-Charred Ribeye & Marrow Jus",
        "1× Espresso-Glazed Duck Magret",
        "2× Small Plates (Smoked Burrata & Beef Carpaccio)",
        "2× Patisserie Desserts & 4× Botanical Pairings"
      ]
    },
    {
      id: "deal-roastery-patisserie-duo",
      name: "Roastery & Patisserie Salon Duo",
      occasion: "Date Night",
      guestsLabel: "2 Guests • Dessert & Coffee Pairing",
      badge: "Evening Pairing",
      featured: false,
      originalPrice: 6600,
      dealPrice: 5350,
      image: "images/dish-valrhona-torte.jpg",
      previewSrc: "../images/dish-valrhona-torte.jpg",
      summary:
        "An indulgent late-evening finale featuring warm Valrhona chocolate torte, saffron mille-feuille, and single-origin Arabica pour-overs.",
      items: [
        "1× 70% Valrhona & Hazelnut Torte",
        "1× Saffron & Pistachio Mille-Feuille",
        "2× Obsidian Reserve Pour-Over & Truffle"
      ]
    },
    {
      id: "deal-chefs-tasting-duo",
      name: "Chef's Hearth & Ribeye Tasting",
      occasion: "Date Night",
      guestsLabel: "2 Guests • Prime Cut Progression",
      badge: "Chef's Reserve",
      featured: false,
      originalPrice: 17850,
      dealPrice: 14500,
      image: "images/ambiance-dining.jpg",
      previewSrc: "../images/ambiance-dining.jpg",
      summary:
        "Centered on our 28-day dry-aged prime ribeye with bone marrow jus, preceded by charred octopus and tenderloin carpaccio.",
      items: [
        "1× Hearth-Charred Ribeye & Marrow Jus",
        "1× Charred Octopus & Rose Harissa",
        "1× Seared Beef Carpaccio & Black Garlic",
        "1× Saffron & Pistachio Mille-Feuille",
        "2× Smoked Rosemary Espresso Tonic"
      ]
    },
    {
      id: "deal-boardroom-luncheon",
      name: "F-6 Boardroom Executive Feast",
      occasion: "Islamabad Lunch",
      guestsLabel: "4–6 Guests • Thermal Stoneware Box",
      badge: "Corporate Lunch",
      featured: false,
      originalPrice: 39750,
      dealPrice: 32500,
      image: "images/ambiance-dining.jpg",
      previewSrc: createDealIllustration("VI", "F-6 Executive • Boardroom Feast"),
      summary:
        "Dispatched across Islamabad in heated obsidian vessels for diplomatic lunches, client briefings, and executive team tables.",
      items: [
        "2× Espresso-Glazed Duck Magret",
        "2× Gilgit Saffron & White Miso Sea Bass",
        "2× Olive-Wood Smoked Burrata & Fig",
        "3× Margalla Burnt Honey Panna Cotta",
        "4× Obsidian Reserve Pour-Over & Truffle"
      ]
    }
  ];

  // State
  let activeOccasion = "All";

  // Cached DOM References
  const siteHeader = document.getElementById("site-header");
  const filterPillsContainer = document.getElementById("deals-filter-pills");
  const resultsCountEl = document.getElementById("deals-results-count");
  const dealsGrid = document.getElementById("deals-grid");

  const navMoreToggle = document.getElementById("nav-more-toggle");
  const navMoreMenu = document.getElementById("nav-more-menu");

  const cartToggleBtn = document.getElementById("cart-toggle-btn");
  const cartCloseBtn = document.getElementById("cart-close-btn");
  const cartDrawer = document.getElementById("savorCart");
  const cartBackdrop = document.getElementById("cart-backdrop");
  const cartItemsContainer = document.getElementById("cart-items-container");
  const cartCountBadge = document.getElementById("navCartCount");
  const cartSubtotalEl = document.getElementById("cart-subtotal");
  const cartDeliveryBox = document.getElementById("cart-delivery-box");
  const cartDeliveryNote = document.getElementById("cart-delivery-note");
  const cartDeliveryProgress = document.getElementById("cart-delivery-progress");
  const cartCheckoutBtn = document.getElementById("cart-checkout-btn");
  const cartClearBtn = document.getElementById("cart-clear-btn");

  const mobileMenuToggle = document.getElementById("mobile-menu-toggle");
  const mobileNavDrawer = document.getElementById("mobile-nav-drawer");
  const mobileNavBackdrop = document.getElementById("mobile-nav-backdrop");
  const mobileNavClose = document.getElementById("mobile-nav-close");

  const toastContainer = document.getElementById("toast-container");
  const footerYear = document.getElementById("footer-year");

  /* ------------------------------------------------------------------------
     Utilities
     ------------------------------------------------------------------------ */
  function formatPKR(amount) {
    return `PKR ${Number(amount || 0).toLocaleString("en-PK")}`;
  }

  function escapeHTML(str) {
    return String(str)
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  /* ------------------------------------------------------------------------
     Deals Filtering & Rendering
     ------------------------------------------------------------------------ */
  function getFilteredDeals() {
    if (activeOccasion === "All") {
      return TASTING_DEALS;
    }
    if (activeOccasion === "Group Feast") {
      return TASTING_DEALS.filter(
        (deal) => deal.occasion === "Group Feast" || deal.id === "deal-boardroom-luncheon"
      );
    }
    return TASTING_DEALS.filter((deal) => deal.occasion === activeOccasion);
  }

  function renderDealsGrid() {
    if (!dealsGrid) return;

    const filtered = getFilteredDeals();

    if (resultsCountEl) {
      const noun = filtered.length === 1 ? "bundle" : "bundles";
      if (activeOccasion === "All") {
        resultsCountEl.innerHTML = `Showing all <strong>${filtered.length}</strong> curated tasting ${noun}`;
      } else {
        resultsCountEl.innerHTML = `Showing <strong>${filtered.length}</strong> ${escapeHTML(activeOccasion)} ${noun}`;
      }
    }

    dealsGrid.innerHTML = filtered
      .map((deal, index) => {
        const savingsAmount = deal.originalPrice - deal.dealPrice;
        const savingsPercent = Math.round((savingsAmount / deal.originalPrice) * 100);
        const delayMs = Math.min(index * 45, 240);
        const featuredClass = deal.featured ? " is-featured" : "";

        const breakdownMarkup = deal.items
          .map((itemText) => `<li>${escapeHTML(itemText)}</li>`)
          .join("");

        return `
          <article class="deal-card${featuredClass}" data-deal-id="${escapeHTML(deal.id)}" style="animation-delay: ${delayMs}ms">
            <div class="deal-media">
              <img
                src="${escapeHTML(deal.previewSrc)}"
                alt="${escapeHTML(deal.name)} — ${escapeHTML(deal.occasion)}"
                class="deal-img"
                loading="lazy"
                onerror="this.parentElement.classList.add('is-fallback'); this.remove();"
              >
              <div class="deal-media-scrim" aria-hidden="true"></div>
              <div class="deal-fallback" aria-hidden="true"><span>${escapeHTML(deal.badge)}</span></div>
              <div class="deal-badges">
                <span class="deal-badge">${escapeHTML(deal.badge)}</span>
                <span class="deal-savings-pill">Save ${savingsPercent}%</span>
              </div>
            </div>

            <div class="deal-body">
              <p class="deal-occasion">${escapeHTML(deal.guestsLabel)}</p>
              <h3 class="deal-title">${escapeHTML(deal.name)}</h3>
              <p class="deal-summary">${escapeHTML(deal.summary)}</p>

              <div class="deal-breakdown">
                <span class="deal-breakdown-label">Included Tasting Progression</span>
                <ul class="deal-breakdown-list">
                  ${breakdownMarkup}
                </ul>
              </div>

              <div class="deal-footer">
                <div class="deal-pricing-row">
                  <div class="deal-price-stack">
                    <del class="deal-price-original" aria-label="Original price ${formatPKR(deal.originalPrice)}">${formatPKR(deal.originalPrice)}</del>
                    <span class="deal-price-current">${formatPKR(deal.dealPrice)}</span>
                  </div>
                  <span class="deal-savings-note">Save ${formatPKR(savingsAmount)}</span>
                </div>

                <button type="button" class="add-bundle-btn" data-add-deal-id="${escapeHTML(deal.id)}">
                  <svg viewBox="0 0 20 20" width="15" height="15" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true">
                    <path d="M10 4v12M4 10h12" stroke-linecap="round"/>
                  </svg>
                  <span>Add Bundle to Bag</span>
                </button>
              </div>
            </div>
          </article>
        `;
      })
      .join("");
  }

  function setOccasion(nextOccasion) {
    activeOccasion = nextOccasion;
    if (filterPillsContainer) {
      filterPillsContainer.querySelectorAll(".deals-filter-pill").forEach((pill) => {
        const isSelected = pill.dataset.occasion === nextOccasion;
        pill.classList.toggle("is-active", isSelected);
        pill.setAttribute("aria-pressed", String(isSelected));
      });
    }
    renderDealsGrid();
  }

  /* ------------------------------------------------------------------------
     Cart State (Shared localStorage: "savorCart")
     ------------------------------------------------------------------------ */
  function readCart() {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) return [];
      return parsed.filter(
        (item) =>
          item &&
          typeof item.id === "string" &&
          typeof item.name === "string" &&
          Number.isFinite(Number(item.price)) &&
          Number(item.quantity) > 0
      );
    } catch {
      return [];
    }
  }

  function writeCart(cart) {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      showToast("Unable to save your dining bag to local storage.", "info");
    }
    renderCart();
  }

  function addDealToCart(dealId, triggerButton) {
    const deal = TASTING_DEALS.find((entry) => entry.id === dealId);
    if (!deal) return;

    const cart = readCart();
    const existing = cart.find((item) => item.id === deal.id);

    if (existing) {
      existing.quantity += 1;
    } else {
      cart.push({
        id: deal.id,
        name: deal.name,
        category: `${deal.badge} Bundle`,
        price: deal.dealPrice,
        originalPrice: deal.originalPrice,
        image: deal.image,
        quantity: 1
      });
    }

    writeCart(cart);
    bumpCartBadge();

    const savings = deal.originalPrice - deal.dealPrice;
    showToast(`Added "${deal.name}" (${formatPKR(deal.dealPrice)} • Save ${formatPKR(savings)}) to your dining bag.`);

    if (triggerButton) {
      const labelSpan = triggerButton.querySelector("span");
      triggerButton.classList.add("is-added");
      if (labelSpan) labelSpan.textContent = "Bundle Added";
      window.setTimeout(() => {
        triggerButton.classList.remove("is-added");
        if (labelSpan) labelSpan.textContent = "Add Bundle to Bag";
      }, 950);
    }
  }

  function updateItemQuantity(itemId, delta) {
    const cart = readCart();
    const targetIndex = cart.findIndex((item) => item.id === itemId);
    if (targetIndex === -1) return;

    const target = cart[targetIndex];
    const nextQty = Number(target.quantity) + delta;

    if (nextQty <= 0) {
      cart.splice(targetIndex, 1);
      writeCart(cart);
      showToast(`Removed "${target.name}" from your dining bag.`, "info");
      return;
    }

    target.quantity = nextQty;
    writeCart(cart);
  }

  function removeItemFromCart(itemId) {
    const cart = readCart();
    const target = cart.find((item) => item.id === itemId);
    const updated = cart.filter((item) => item.id !== itemId);
    writeCart(updated);
    if (target) {
      showToast(`Removed "${target.name}" from your dining bag.`, "info");
    }
  }

  function clearCart() {
    const cart = readCart();
    if (cart.length === 0) {
      showToast("Your dining bag is already empty.", "info");
      return;
    }
    writeCart([]);
    showToast("Your dining bag has been cleared.", "info");
  }

  function bumpCartBadge() {
    if (!cartCountBadge) return;
    cartCountBadge.classList.remove("is-bumped");
    void cartCountBadge.offsetWidth;
    cartCountBadge.classList.add("is-bumped");
    window.setTimeout(() => {
      cartCountBadge.classList.remove("is-bumped");
    }, 260);
  }

  /* ------------------------------------------------------------------------
     Render Cart Drawer (#savorCart) & Delivery Progress
     ------------------------------------------------------------------------ */
  function renderCart() {
    const cart = readCart();
    const totalCount = cart.reduce((sum, item) => sum + Number(item.quantity), 0);
    const subtotal = cart.reduce(
      (sum, item) => sum + Number(item.price) * Number(item.quantity),
      0
    );

    if (cartCountBadge) {
      cartCountBadge.textContent = String(totalCount);
    }

    if (cartSubtotalEl) {
      cartSubtotalEl.textContent = formatPKR(subtotal);
    }

    if (cartDeliveryBox && cartDeliveryNote && cartDeliveryProgress) {
      const progressPct = Math.min(100, Math.round((subtotal / FREE_DELIVERY_THRESHOLD) * 100));
      cartDeliveryProgress.style.width = `${progressPct}%`;

      if (subtotal >= FREE_DELIVERY_THRESHOLD) {
        cartDeliveryNote.textContent =
          "Complimentary insulated Islamabad delivery unlocked for this order.";
        cartDeliveryBox.classList.add("is-unlocked");
      } else if (subtotal > 0) {
        const remaining = FREE_DELIVERY_THRESHOLD - subtotal;
        cartDeliveryNote.textContent = `Add ${formatPKR(remaining)} more for complimentary Islamabad delivery (PKR 4,500+).`;
        cartDeliveryBox.classList.remove("is-unlocked");
      } else {
        cartDeliveryNote.textContent =
          "Complimentary insulated dispatch in Islamabad on orders of PKR 4,500+.";
        cartDeliveryBox.classList.remove("is-unlocked");
      }
    }

    if (!cartItemsContainer) return;

    if (cart.length === 0) {
      cartItemsContainer.innerHTML = `
        <div class="cart-empty">
          <div class="cart-empty-icon" aria-hidden="true">
            <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5">
              <path d="M6 7h12l1 13H5L6 7z"/>
              <path d="M9 7a3 3 0 0 1 6 0"/>
            </svg>
          </div>
          <h3>Your bag is awaiting selection</h3>
          <p>Choose any Tasting Bundle or explore our seasonal plates for insulated dispatch.</p>
          <a class="btn btn-secondary" href="menu.html">Explore Full Menu</a>
        </div>
      `;
      return;
    }

    cartItemsContainer.innerHTML = cart
      .map((item) => {
        const lineTotal = Number(item.price) * Number(item.quantity);
        return `
          <div class="cart-item" data-cart-id="${escapeHTML(item.id)}">
            <div class="cart-item-info">
              <span class="cart-item-cat">${escapeHTML(item.category || "Tasting Bundle")}</span>
              <h3 class="cart-item-name">${escapeHTML(item.name)}</h3>
              <span class="cart-item-unit">${formatPKR(item.price)} each</span>
            </div>
            <div class="cart-item-controls">
              <div class="qty-stepper" aria-label="Quantity controls for ${escapeHTML(item.name)}">
                <button type="button" class="qty-btn" data-qty-action="dec" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity of ${escapeHTML(item.name)}">&minus;</button>
                <span class="qty-value">${Number(item.quantity)}</span>
                <button type="button" class="qty-btn" data-qty-action="inc" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity of ${escapeHTML(item.name)}">+</button>
              </div>
              <div class="cart-item-bottom">
                <span class="cart-line-total">${formatPKR(lineTotal)}</span>
                <button type="button" class="cart-remove-btn" data-remove-id="${escapeHTML(item.id)}">Remove</button>
              </div>
            </div>
          </div>
        `;
      })
      .join("");
  }

  /* ------------------------------------------------------------------------
     Drawer, Dropdown & Mobile Menu Controls
     ------------------------------------------------------------------------ */
  function closeMoreDropdown() {
    if (!navMoreToggle || !navMoreMenu) return;
    navMoreToggle.setAttribute("aria-expanded", "false");
    navMoreMenu.hidden = true;
  }

  function openCartDrawer() {
    if (!cartDrawer || !cartBackdrop) return;
    closeMoreDropdown();
    closeMobileMenu(false);
    cartBackdrop.hidden = false;
    cartDrawer.hidden = false;
    requestAnimationFrame(() => {
      cartDrawer.classList.add("is-open");
    });
    document.body.classList.add("drawer-open");
    if (cartToggleBtn) cartToggleBtn.setAttribute("aria-expanded", "true");
    if (cartCloseBtn) cartCloseBtn.focus();
  }

  function closeCartDrawer(restoreFocus = true) {
    if (!cartDrawer || !cartBackdrop || cartDrawer.hidden) return;
    cartDrawer.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    if (cartToggleBtn) cartToggleBtn.setAttribute("aria-expanded", "false");
    window.setTimeout(() => {
      cartDrawer.hidden = true;
      cartBackdrop.hidden = true;
    }, 320);
    if (restoreFocus && cartToggleBtn) cartToggleBtn.focus();
  }

  function openMobileMenu() {
    if (!mobileNavDrawer || !mobileNavBackdrop) return;
    closeMoreDropdown();
    closeCartDrawer(false);
    mobileNavBackdrop.hidden = false;
    mobileNavDrawer.hidden = false;
    requestAnimationFrame(() => {
      mobileNavDrawer.classList.add("is-open");
    });
    document.body.classList.add("drawer-open");
    if (mobileMenuToggle) mobileMenuToggle.setAttribute("aria-expanded", "true");
    if (mobileNavClose) mobileNavClose.focus();
  }

  function closeMobileMenu(restoreFocus = true) {
    if (!mobileNavDrawer || !mobileNavBackdrop || mobileNavDrawer.hidden) return;
    mobileNavDrawer.classList.remove("is-open");
    document.body.classList.remove("drawer-open");
    if (mobileMenuToggle) mobileMenuToggle.setAttribute("aria-expanded", "false");
    window.setTimeout(() => {
      mobileNavDrawer.hidden = true;
      mobileNavBackdrop.hidden = true;
    }, 320);
    if (restoreFocus && mobileMenuToggle) mobileMenuToggle.focus();
  }

  /* ------------------------------------------------------------------------
     Toast Notifications
     ------------------------------------------------------------------------ */
  function showToast(message, variant = "gold") {
    if (!toastContainer) return;

    const toast = document.createElement("div");
    toast.className = `toast toast--${variant}`;
    toast.setAttribute("role", "status");

    const dot = document.createElement("span");
    dot.className = "toast-dot";
    dot.setAttribute("aria-hidden", "true");

    const text = document.createElement("span");
    text.textContent = message;

    toast.append(dot, text);
    toastContainer.appendChild(toast);

    window.setTimeout(() => {
      toast.classList.add("is-leaving");
      window.setTimeout(() => {
        toast.remove();
      }, 240);
    }, 3000);
  }

  /* ------------------------------------------------------------------------
     Event Listeners
     ------------------------------------------------------------------------ */
  function bindEvents() {
    window.addEventListener(
      "scroll",
      () => {
        if (!siteHeader) return;
        siteHeader.classList.toggle("is-scrolled", window.scrollY > 24);
      },
      { passive: true }
    );

    // Desktop "More" dropdown toggle
    if (navMoreToggle && navMoreMenu) {
      navMoreToggle.addEventListener("click", (event) => {
        event.stopPropagation();
        const isOpen = navMoreToggle.getAttribute("aria-expanded") === "true";
        navMoreToggle.setAttribute("aria-expanded", String(!isOpen));
        navMoreMenu.hidden = isOpen;
      });

      document.addEventListener("click", (event) => {
        if (!navMoreMenu.hidden && !event.target.closest(".nav-dropdown")) {
          closeMoreDropdown();
        }
      });
    }

    // Occasion filter pills
    if (filterPillsContainer) {
      filterPillsContainer.addEventListener("click", (event) => {
        const pill = event.target.closest(".deals-filter-pill");
        if (!pill || !pill.dataset.occasion) return;
        setOccasion(pill.dataset.occasion);
      });
    }

    // Add Bundle to Bag delegation on deals grid
    if (dealsGrid) {
      dealsGrid.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-add-deal-id]");
        if (!btn) return;
        addDealToCart(btn.dataset.addDealId, btn);
      });
    }

    // Cart Drawer interactions
    if (cartToggleBtn) {
      cartToggleBtn.addEventListener("click", openCartDrawer);
    }
    if (cartCloseBtn) {
      cartCloseBtn.addEventListener("click", () => closeCartDrawer(true));
    }
    if (cartBackdrop) {
      cartBackdrop.addEventListener("click", () => closeCartDrawer(true));
    }

    if (cartItemsContainer) {
      cartItemsContainer.addEventListener("click", (event) => {
        const qtyBtn = event.target.closest("[data-qty-action]");
        if (qtyBtn) {
          const delta = qtyBtn.dataset.qtyAction === "inc" ? 1 : -1;
          updateItemQuantity(qtyBtn.dataset.id, delta);
          return;
        }

        const removeBtn = event.target.closest("[data-remove-id]");
        if (removeBtn) {
          removeItemFromCart(removeBtn.dataset.removeId);
        }
      });
    }

    if (cartClearBtn) {
      cartClearBtn.addEventListener("click", clearCart);
    }

    if (cartCheckoutBtn) {
      cartCheckoutBtn.addEventListener("click", () => {
        const cart = readCart();
        if (cart.length === 0) {
          showToast("Add at least one tasting bundle or dish before proceeding to checkout.", "info");
          return;
        }
        window.location.href = "checkout.html";
      });
    }

    // Mobile Menu interactions
    if (mobileMenuToggle) {
      mobileMenuToggle.addEventListener("click", () => {
        const isOpen = mobileMenuToggle.getAttribute("aria-expanded") === "true";
        if (isOpen) {
          closeMobileMenu(true);
        } else {
          openMobileMenu();
        }
      });
    }
    if (mobileNavClose) {
      mobileNavClose.addEventListener("click", () => closeMobileMenu(true));
    }
    if (mobileNavBackdrop) {
      mobileNavBackdrop.addEventListener("click", () => closeMobileMenu(true));
    }

    document.querySelectorAll(".mobile-nav-link").forEach((link) => {
      link.addEventListener("click", () => closeMobileMenu(false));
    });

    // Global Escape key handler
    document.addEventListener("keydown", (event) => {
      if (event.key !== "Escape") return;
      closeMoreDropdown();
      if (cartDrawer && !cartDrawer.hidden) closeCartDrawer(true);
      if (mobileNavDrawer && !mobileNavDrawer.hidden) closeMobileMenu(true);
    });

    // Sync bag across tabs/pages
    window.addEventListener("storage", (event) => {
      if (event.key === CART_STORAGE_KEY) {
        renderCart();
      }
    });
  }

  /* ------------------------------------------------------------------------
     Initialize
     ------------------------------------------------------------------------ */
  function init() {
    if (footerYear) {
      footerYear.textContent = String(new Date().getFullYear());
    }
    renderDealsGrid();
    renderCart();
    bindEvents();
  }

  document.addEventListener("DOMContentLoaded", init);
})();
