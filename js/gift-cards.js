/* SavorSpot — Digital Gift Cards Interactivity
   Integrates with localStorage ("savorCart") and shared #savorCart drawer */

(function () {
  "use strict";

  const CART_KEY = "savorCart";
  const MIN_CUSTOM_AMOUNT = 1000;
  const MAX_CUSTOM_AMOUNT = 100000;
  const DEFAULT_MESSAGE = "Enjoy an unforgettable evening of wood-fired dining and espresso gastronomy.";

  const THEME_LABELS = {
    "obsidian-gold": "Obsidian Reserve",
    "espresso-roast": "Espresso Velvet",
    "champagne-soir": "Champagne Soirée"
  };

  const state = {
    theme: "obsidian-gold",
    amount: 5000,
    isCustomAmount: false,
    cart: []
  };

  const els = {
    primaryNav: document.getElementById("primaryNav"),
    mobileMenuToggle: document.getElementById("mobileMenuToggle"),
    cartDrawerToggle: document.getElementById("cartDrawerToggle"),
    cartCountBadge: document.getElementById("cartCountBadge"),
    savorCart: document.getElementById("savorCart"),
    cartDrawerBackdrop: document.getElementById("cartDrawerBackdrop"),
    closeCartDrawer: document.getElementById("closeCartDrawer"),
    drawerCartItems: document.getElementById("drawerCartItems"),
    drawerSubtotal: document.getElementById("drawerSubtotal"),

    giftCardForm: document.getElementById("giftCardForm"),
    selectedAmountPill: document.getElementById("selectedAmountPill"),
    customAmountWrap: document.getElementById("customAmountWrap"),
    customAmountInput: document.getElementById("customAmountInput"),

    recipientName: document.getElementById("recipientName"),
    senderName: document.getElementById("senderName"),
    recipientEmail: document.getElementById("recipientEmail"),
    giftOccasion: document.getElementById("giftOccasion"),
    giftMessage: document.getElementById("giftMessage"),
    messageCharCount: document.getElementById("messageCharCount"),
    addGiftCardBtn: document.getElementById("addGiftCardBtn"),

    previewThemeLabel: document.getElementById("previewThemeLabel"),
    giftCardPreview: document.getElementById("giftCardPreview"),
    previewOccasion: document.getElementById("previewOccasion"),
    previewAmount: document.getElementById("previewAmount"),
    previewMessage: document.getElementById("previewMessage"),
    previewRecipient: document.getElementById("previewRecipient"),
    previewSender: document.getElementById("previewSender"),

    toastContainer: document.getElementById("toastContainer")
  };

  function formatPKR(amount) {
    const safe = Math.max(0, Math.round(Number(amount) || 0));
    return "PKR " + safe.toLocaleString("en-PK");
  }

  function escapeHTML(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function readStorageArray(key) {
    try {
      const raw = localStorage.getItem(key);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (err) {
      return [];
    }
  }

  function normalizeCartItem(item, index) {
    return {
      ...item,
      id: String(item.id ?? item.slug ?? `item-${index + 1}`),
      name: String(item.name || item.title || "SavorSpot Selection"),
      category: String(item.category || "F-6 Markaz Kitchen"),
      price: Math.max(0, Number(item.price) || 0),
      quantity: Math.max(1, parseInt(item.quantity ?? item.qty ?? 1, 10) || 1)
    };
  }

  function loadCart() {
    state.cart = readStorageArray(CART_KEY).map(normalizeCartItem);
  }

  function saveCart() {
    try {
      const serialized = state.cart.map((item) => {
        const record = { ...item, quantity: item.quantity };
        if ("qty" in record) record.qty = item.quantity;
        return record;
      });
      localStorage.setItem(CART_KEY, JSON.stringify(serialized));
    } catch (err) {
      showToast("Unable to update bag in browser storage.", "error");
    }
  }

  function updateCartItemQty(itemId, delta) {
    const target = state.cart.find((item) => item.id === itemId);
    if (!target) return;
    const nextQty = target.quantity + delta;
    if (nextQty <= 0) {
      removeCartItem(itemId);
      return;
    }
    target.quantity = nextQty;
    saveCart();
    renderCartDrawer();
  }

  function removeCartItem(itemId) {
    const removed = state.cart.find((item) => item.id === itemId);
    state.cart = state.cart.filter((item) => item.id !== itemId);
    saveCart();
    renderCartDrawer();
    if (removed) {
      showToast(`Removed "${removed.name}" from your bag.`);
    }
  }

  function renderCartDrawer() {
    const totalCount = state.cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = state.cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    els.cartCountBadge.textContent = String(totalCount);
    els.drawerSubtotal.textContent = formatPKR(subtotal);
    els.drawerCartItems.innerHTML = "";

    if (state.cart.length === 0) {
      els.drawerCartItems.innerHTML = `
        <div class="drawer-empty">
          <h3>Your bag is empty</h3>
          <p>Personalize a digital gift card or browse our F-6 Markaz menu.</p>
        </div>
      `;
      return;
    }

    state.cart.forEach((item) => {
      const article = document.createElement("article");
      article.className = "drawer-item";
      article.innerHTML = `
        <div class="drawer-item-thumb">${escapeHTML(item.name.charAt(0).toUpperCase() || "S")}</div>
        <div>
          <h3 class="drawer-item-title">${escapeHTML(item.name)}</h3>
          <p class="drawer-item-meta">${escapeHTML(item.category)} · ${escapeHTML(formatPKR(item.price))}</p>
        </div>
        <div class="drawer-item-controls">
          <span class="drawer-item-price">${escapeHTML(formatPKR(item.price * item.quantity))}</span>
          <div class="qty-bar">
            <button type="button" class="qty-btn" data-action="dec" data-id="${escapeHTML(item.id)}" aria-label="Decrease quantity of ${escapeHTML(item.name)}">&minus;</button>
            <span class="qty-value">${item.quantity}</span>
            <button type="button" class="qty-btn" data-action="inc" data-id="${escapeHTML(item.id)}" aria-label="Increase quantity of ${escapeHTML(item.name)}">+</button>
          </div>
          <button type="button" class="remove-item-btn" data-action="remove" data-id="${escapeHTML(item.id)}">Remove</button>
        </div>
      `;
      els.drawerCartItems.appendChild(article);
    });
  }

  function openCartDrawer() {
    els.savorCart.classList.add("is-open");
    els.savorCart.setAttribute("aria-hidden", "false");
    els.cartDrawerToggle.setAttribute("aria-expanded", "true");
    els.cartDrawerBackdrop.hidden = false;
    els.savorCart.focus();
  }

  function closeCartDrawer() {
    els.savorCart.classList.remove("is-open");
    els.savorCart.setAttribute("aria-hidden", "true");
    els.cartDrawerToggle.setAttribute("aria-expanded", "false");
    els.cartDrawerBackdrop.hidden = true;
  }

  function showToast(message, variant) {
    const toast = document.createElement("div");
    toast.className = "toast" + (variant ? ` is-${variant}` : "");
    toast.textContent = message;
    els.toastContainer.appendChild(toast);
    window.setTimeout(() => toast.remove(), 3500);
  }

  function setFieldError(inputEl, errorId, message) {
    if (inputEl) inputEl.classList.add("is-invalid");
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = message;
  }

  function clearFieldError(inputEl, errorId) {
    if (inputEl) inputEl.classList.remove("is-invalid");
    const errEl = document.getElementById(errorId);
    if (errEl) errEl.textContent = "";
  }

  function getActiveAmount() {
    if (!state.isCustomAmount) return state.amount;
    const raw = parseInt(els.customAmountInput.value, 10);
    return Number.isFinite(raw) ? raw : 0;
  }

  function updatePreview() {
    const themeLabel = THEME_LABELS[state.theme] || "Obsidian Reserve";
    const activeAmount = getActiveAmount();
    const displayAmount = activeAmount > 0 ? formatPKR(activeAmount) : "PKR —";

    els.giftCardPreview.dataset.theme = state.theme;
    els.previewThemeLabel.textContent = themeLabel;
    els.previewAmount.textContent = displayAmount;
    els.selectedAmountPill.textContent = displayAmount;
    els.addGiftCardBtn.textContent = activeAmount > 0
      ? `Add Gift Card to Bag · ${formatPKR(activeAmount)}`
      : "Add Gift Card to Bag";

    const occasion = els.giftOccasion.value || "Chef's Celebration";
    const recipient = els.recipientName.value.trim() || "Honored Guest";
    const sender = els.senderName.value.trim() || "SavorSpot Patron";
    const msg = els.giftMessage.value.trim();

    els.previewOccasion.textContent = occasion;
    els.previewRecipient.textContent = recipient;
    els.previewSender.textContent = sender;
    els.previewMessage.textContent = `“${msg || DEFAULT_MESSAGE}”`;
    els.messageCharCount.textContent = `${els.giftMessage.value.length} / 180`;
  }

  function validateGiftCardForm() {
    let firstInvalid = null;
    const markInvalid = (field, errId, msg) => {
      setFieldError(field, errId, msg);
      if (!firstInvalid) firstInvalid = field;
    };

    const activeAmount = getActiveAmount();
    if (state.isCustomAmount) {
      if (!Number.isFinite(activeAmount) || activeAmount < MIN_CUSTOM_AMOUNT || activeAmount > MAX_CUSTOM_AMOUNT) {
        markInvalid(
          els.customAmountInput,
          "customAmountError",
          `Enter an amount between ${formatPKR(MIN_CUSTOM_AMOUNT)} and ${formatPKR(MAX_CUSTOM_AMOUNT)}.`
        );
      } else {
        clearFieldError(els.customAmountInput, "customAmountError");
      }
    } else {
      clearFieldError(els.customAmountInput, "customAmountError");
    }

    if (els.recipientName.value.trim().length < 2) {
      markInvalid(els.recipientName, "recipientNameError", "Enter the recipient's name (at least 2 characters).");
    } else {
      clearFieldError(els.recipientName, "recipientNameError");
    }

    if (els.senderName.value.trim().length < 2) {
      markInvalid(els.senderName, "senderNameError", "Enter your name (at least 2 characters).");
    } else {
      clearFieldError(els.senderName, "senderNameError");
    }

    const emailVal = els.recipientEmail.value.trim();
    if (emailVal && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailVal)) {
      markInvalid(els.recipientEmail, "recipientEmailError", "Enter a valid recipient email or leave blank.");
    } else {
      clearFieldError(els.recipientEmail, "recipientEmailError");
    }

    if (firstInvalid) {
      firstInvalid.focus();
      showToast("Please complete the highlighted gift card fields.", "error");
      return false;
    }

    return true;
  }

  function handleAddGiftCard(event) {
    event.preventDefault();
    if (!validateGiftCardForm()) return;

    const amount = getActiveAmount();
    const themeLabel = THEME_LABELS[state.theme] || "Obsidian Reserve";
    const recipient = els.recipientName.value.trim();
    const sender = els.senderName.value.trim();
    const recipientEmail = els.recipientEmail.value.trim();
    const occasion = els.giftOccasion.value;
    const message = els.giftMessage.value.trim();

    const itemId = `sav-gift-${state.theme}-${amount}-${Date.now().toString(36)}`;
    const notesParts = [`For ${recipient}`, `From ${sender}`, occasion];
    if (message) notesParts.push(`“${message}”`);

    const giftItem = {
      id: itemId,
      name: `SavorSpot Digital Gift Card (${themeLabel})`,
      category: "Digital Gift Card",
      price: amount,
      quantity: 1,
      notes: notesParts.join(" · "),
      giftMeta: {
        theme: state.theme,
        themeLabel,
        occasion,
        recipientName: recipient,
        recipientEmail,
        senderName: sender,
        message
      }
    };

    state.cart.push(giftItem);
    saveCart();
    renderCartDrawer();
    openCartDrawer();
    showToast(`Added ${formatPKR(amount)} ${themeLabel} Gift Card to your bag.`, "success");
  }

  function bindEvents() {
    els.mobileMenuToggle.addEventListener("click", () => {
      const nextOpen = !els.primaryNav.classList.contains("is-open");
      els.primaryNav.classList.toggle("is-open", nextOpen);
      els.mobileMenuToggle.setAttribute("aria-expanded", String(nextOpen));
    });

    els.cartDrawerToggle.addEventListener("click", openCartDrawer);
    els.closeCartDrawer.addEventListener("click", closeCartDrawer);
    els.cartDrawerBackdrop.addEventListener("click", closeCartDrawer);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && els.savorCart.classList.contains("is-open")) {
        closeCartDrawer();
      }
    });

    els.drawerCartItems.addEventListener("click", (event) => {
      const btn = event.target.closest("button[data-action]");
      if (!btn) return;
      const { action, id } = btn.dataset;
      if (!id) return;
      if (action === "inc") updateCartItemQty(id, 1);
      else if (action === "dec") updateCartItemQty(id, -1);
      else if (action === "remove") removeCartItem(id);
    });

    document.querySelectorAll('input[name="cardTheme"]').forEach((radio) => {
      radio.addEventListener("change", (event) => {
        state.theme = event.target.value;
        document.querySelectorAll(".theme-option").forEach((label) => {
          const r = label.querySelector('input[type="radio"]');
          label.classList.toggle("is-selected", Boolean(r && r.checked));
        });
        updatePreview();
      });
    });

    document.querySelectorAll(".amount-chip").forEach((chip) => {
      chip.addEventListener("click", () => {
        document.querySelectorAll(".amount-chip").forEach((c) => c.classList.remove("is-selected"));
        chip.classList.add("is-selected");

        if (chip.dataset.amount === "custom") {
          state.isCustomAmount = true;
          els.customAmountWrap.hidden = false;
          els.customAmountInput.focus();
        } else {
          state.isCustomAmount = false;
          state.amount = Number(chip.dataset.amount) || 5000;
          els.customAmountWrap.hidden = true;
          clearFieldError(els.customAmountInput, "customAmountError");
        }
        updatePreview();
      });
    });

    [els.customAmountInput, els.recipientName, els.senderName, els.recipientEmail, els.giftMessage].forEach((input) => {
      input.addEventListener("input", updatePreview);
    });
    els.giftOccasion.addEventListener("change", updatePreview);

    els.giftCardForm.addEventListener("submit", handleAddGiftCard);

    window.addEventListener("storage", (event) => {
      if (event.key === CART_KEY) {
        loadCart();
        renderCartDrawer();
      }
    });
  }

  function init() {
    loadCart();
    renderCartDrawer();
    updatePreview();
    bindEvents();
  }

  init();
})();
