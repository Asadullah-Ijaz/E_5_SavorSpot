/* ==========================================================================
   SavorSpot — Contact, Location, FAQ & Shared Cart Sync (js/contact.js)
   ========================================================================== */

(() => {
  "use strict";

  const STORAGE_KEYS = {
    CART: "savorCart",
    INQUIRIES: "savorInquiries"
  };

  const TOPIC_DESKS = {
    "Private Events": "Private Salon Director · events@savorspot.pk",
    "Feedback": "Executive Chef & Floor Lead · concierge@savorspot.pk",
    "Catering": "Catering & Roastery Desk · events@savorspot.pk",
    "General Inquiry": "F-6 Concierge Desk · concierge@savorspot.pk"
  };

  let toastTimer = null;

  function safeReadStorage(key, fallback = []) {
    try {
      const raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : fallback;
    } catch {
      return fallback;
    }
  }

  function safeWriteStorage(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch {
      return false;
    }
  }

  function escapeHtml(str) {
    return String(str ?? "")
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function showToast(message, variant = "default") {
    const toast = document.getElementById("savorToast");
    if (!toast) return;
    toast.textContent = message;
    toast.classList.remove("is-error", "is-visible");
    if (variant === "error") {
      toast.classList.add("is-error");
    }
    void toast.offsetWidth;
    toast.classList.add("is-visible");

    window.clearTimeout(toastTimer);
    toastTimer = window.setTimeout(() => {
      toast.classList.remove("is-visible");
    }, 3400);
  }

  function formatPkr(amount) {
    const num = Number(amount) || 0;
    return `Rs. ${num.toLocaleString("en-PK")}`;
  }

  async function copyToClipboard(text, successMessage, fallbackMessage) {
    try {
      await navigator.clipboard.writeText(text);
      showToast(successMessage);
    } catch {
      showToast(fallbackMessage || text);
    }
  }

  /* --------------------------------------------------------------------------
     Mobile Navigation Toggle
     -------------------------------------------------------------------------- */
  function initMobileNav() {
    const navToggle = document.getElementById("navToggle");
    const siteNav = document.getElementById("siteNav");
    if (!navToggle || !siteNav) return;

    navToggle.addEventListener("click", () => {
      const isOpen = siteNav.classList.toggle("is-open");
      navToggle.setAttribute("aria-expanded", String(isOpen));
    });

    siteNav.querySelectorAll("a").forEach((link) => {
      link.addEventListener("click", () => {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
      });
    });

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && siteNav.classList.contains("is-open")) {
        siteNav.classList.remove("is-open");
        navToggle.setAttribute("aria-expanded", "false");
        navToggle.focus();
      }
    });
  }

  /* --------------------------------------------------------------------------
     Shared #savorCart Drawer & localStorage("savorCart") Sync
     -------------------------------------------------------------------------- */
  function normalizeCartItem(item, index) {
    const qty = Number(item.quantity ?? item.qty ?? item.count ?? 1);
    const price = Number(item.price ?? item.unitPrice ?? 0);
    return {
      ...item,
      id: item.id ?? `item-${index}`,
      name: item.name || item.title || "SavorSpot Selection",
      price: Number.isFinite(price) && price >= 0 ? price : 0,
      quantity: Number.isFinite(qty) && qty > 0 ? Math.floor(qty) : 1
    };
  }

  function getCart() {
    return safeReadStorage(STORAGE_KEYS.CART, []).map(normalizeCartItem);
  }

  function saveCart(cart) {
    safeWriteStorage(STORAGE_KEYS.CART, cart);
    renderCart();
  }

  function renderCart() {
    const cart = getCart();
    const countEl = document.getElementById("cartCount");
    const badgeEls = document.querySelectorAll("[data-cart-count]");
    const container = document.getElementById("cartItemsContainer");
    const subtotalEl = document.getElementById("cartSubtotal");
    const clearBtn = document.getElementById("clearCartBtn");

    const totalQty = cart.reduce((sum, item) => sum + item.quantity, 0);
    const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

    if (countEl) countEl.textContent = String(totalQty);
    badgeEls.forEach((el) => {
      el.textContent = String(totalQty);
    });
    if (subtotalEl) subtotalEl.textContent = formatPkr(subtotal);
    if (clearBtn) clearBtn.disabled = cart.length === 0;

    if (!container) return;

    if (cart.length === 0) {
      container.innerHTML = `
        <div class="cart-empty">
          <p>Your cart is currently empty.</p>
          <p>Explore our espresso bar, wood-fired mains, or curated dining deals to start an order.</p>
        </div>
      `;
      return;
    }

    container.innerHTML = cart
      .map(
        (item, index) => `
          <div class="cart-item" data-cart-index="${index}">
            <div>
              <p class="cart-item-title">${escapeHtml(item.name)}</p>
              <p class="cart-item-price">${formatPkr(item.price)} &times; ${item.quantity}</p>
            </div>
            <div class="cart-item-controls">
              <button type="button" class="qty-btn" data-cart-action="decrease" data-index="${index}" aria-label="Decrease quantity of ${escapeHtml(item.name)}">-</button>
              <span class="qty-value">${item.quantity}</span>
              <button type="button" class="qty-btn" data-cart-action="increase" data-index="${index}" aria-label="Increase quantity of ${escapeHtml(item.name)}">+</button>
              <button type="button" class="cart-remove-btn" data-cart-action="remove" data-index="${index}" aria-label="Remove ${escapeHtml(item.name)}">Remove</button>
            </div>
          </div>
        `
      )
      .join("");
  }

  function initCartDrawer() {
    const cartDrawer = document.getElementById("savorCart");
    const cartToggle = document.getElementById("cartToggle");
    const closeCartBtn = document.getElementById("closeCartBtn");
    const backdrop = document.getElementById("cartBackdrop");
    const itemsContainer = document.getElementById("cartItemsContainer");
    const clearCartBtn = document.getElementById("clearCartBtn");

    if (!cartDrawer || !cartToggle) return;

    const openDrawer = () => {
      renderCart();
      cartDrawer.classList.add("is-open");
      cartDrawer.setAttribute("aria-hidden", "false");
      cartToggle.setAttribute("aria-expanded", "true");
      if (backdrop) backdrop.hidden = false;
      cartDrawer.focus();
    };

    const closeDrawer = () => {
      cartDrawer.classList.remove("is-open");
      cartDrawer.setAttribute("aria-hidden", "true");
      cartToggle.setAttribute("aria-expanded", "false");
      if (backdrop) backdrop.hidden = true;
      cartToggle.focus();
    };

    cartToggle.addEventListener("click", openDrawer);
    if (closeCartBtn) closeCartBtn.addEventListener("click", closeDrawer);
    if (backdrop) backdrop.addEventListener("click", closeDrawer);

    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape" && cartDrawer.classList.contains("is-open")) {
        closeDrawer();
      }
    });

    if (itemsContainer) {
      itemsContainer.addEventListener("click", (event) => {
        const btn = event.target.closest("[data-cart-action]");
        if (!btn) return;
        const index = Number(btn.dataset.index);
        const action = btn.dataset.cartAction;
        const cart = getCart();
        if (!cart[index]) return;

        if (action === "increase") {
          cart[index].quantity += 1;
          saveCart(cart);
          showToast(`Updated ${cart[index].name} quantity.`);
        } else if (action === "decrease") {
          if (cart[index].quantity > 1) {
            cart[index].quantity -= 1;
            saveCart(cart);
            showToast(`Updated ${cart[index].name} quantity.`);
          } else {
            const removed = cart.splice(index, 1)[0];
            saveCart(cart);
            showToast(`Removed ${removed.name} from cart.`);
          }
        } else if (action === "remove") {
          const removed = cart.splice(index, 1)[0];
          saveCart(cart);
          showToast(`Removed ${removed.name} from cart.`);
        }
      });
    }

    if (clearCartBtn) {
      clearCartBtn.addEventListener("click", () => {
        saveCart([]);
        showToast("Order cart cleared.");
      });
    }

    window.addEventListener("storage", (event) => {
      if (event.key === STORAGE_KEYS.CART) {
        renderCart();
      } else if (event.key === STORAGE_KEYS.INQUIRIES) {
        renderSavedInquiries();
      }
    });

    renderCart();
  }

  /* --------------------------------------------------------------------------
     Quick Concierge Copy Buttons
     -------------------------------------------------------------------------- */
  function initQuickCopyActions() {
    const copyAddressBtn = document.getElementById("copyAddressBtn");
    const copyPhoneBtn = document.getElementById("copyPhoneBtn");

    if (copyAddressBtn) {
      copyAddressBtn.addEventListener("click", () => {
        copyToClipboard(
          "Plot 14, Street 7, F-6 Markaz (Super Market), Islamabad 44000",
          "Copied F-6 Markaz street address.",
          "Address: Plot 14, Street 7, F-6 Markaz, Islamabad"
        );
      });
    }

    if (copyPhoneBtn) {
      copyPhoneBtn.addEventListener("click", () => {
        copyToClipboard(
          "+92 51 282 4419",
          "Copied concierge number +92 51 282 4419.",
          "Concierge: +92 51 282 4419"
        );
      });
    }
  }

  /* --------------------------------------------------------------------------
     Contact Inquiry Form, Validation & Confirmation State
     -------------------------------------------------------------------------- */
  function generateInquiryReference() {
    const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
    let suffix = "";
    for (let i = 0; i < 6; i += 1) {
      suffix += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    return `SS-INQ-${suffix}`;
  }

  function setFieldValidity(input, errorEl, message) {
    if (!input || !errorEl) return true;
    if (message) {
      input.classList.add("is-invalid");
      input.classList.remove("is-valid");
      errorEl.textContent = message;
      return false;
    }
    input.classList.remove("is-invalid");
    if (String(input.value).trim() !== "") {
      input.classList.add("is-valid");
    } else {
      input.classList.remove("is-valid");
    }
    errorEl.textContent = "";
    return true;
  }

  function validateField(fieldName, elements) {
    switch (fieldName) {
      case "contactName": {
        const val = elements.contactName.value.trim();
        if (val.length < 2) {
          return setFieldValidity(
            elements.contactName,
            elements.contactNameError,
            "Please enter your full name (at least 2 characters)."
          );
        }
        return setFieldValidity(elements.contactName, elements.contactNameError, "");
      }

      case "contactEmail": {
        const val = elements.contactEmail.value.trim();
        const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
        if (!emailPattern.test(val)) {
          return setFieldValidity(
            elements.contactEmail,
            elements.contactEmailError,
            "Please enter a valid email address so we can reply."
          );
        }
        return setFieldValidity(elements.contactEmail, elements.contactEmailError, "");
      }

      case "contactTopic": {
        if (!elements.contactTopic.value) {
          return setFieldValidity(
            elements.contactTopic,
            elements.contactTopicError,
            "Please select an inquiry topic."
          );
        }
        return setFieldValidity(elements.contactTopic, elements.contactTopicError, "");
      }

      case "contactMessage": {
        const val = elements.contactMessage.value.trim();
        if (val.length < 12) {
          return setFieldValidity(
            elements.contactMessage,
            elements.contactMessageError,
            "Please share a few details (at least 12 characters)."
          );
        }
        return setFieldValidity(elements.contactMessage, elements.contactMessageError, "");
      }

      default:
        return true;
    }
  }

  function formatTimestamp(isoString) {
    if (!isoString) return "";
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return "";
    return date.toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit"
    });
  }

  function renderSavedInquiries() {
    const listEl = document.getElementById("savedInquiriesList");
    const countBadge = document.getElementById("savedInquiriesCount");
    if (!listEl) return;

    const inquiries = safeReadStorage(STORAGE_KEYS.INQUIRIES, []);
    if (countBadge) countBadge.textContent = String(inquiries.length);

    if (inquiries.length === 0) {
      listEl.innerHTML = '<p class="empty-saved-state">No inquiries submitted from this device yet.</p>';
      return;
    }

    listEl.innerHTML = inquiries
      .map(
        (item) => `
          <div class="saved-item" data-ticket="${escapeHtml(item.reference)}">
            <div class="saved-item-top">
              <span class="saved-item-ref">${escapeHtml(item.reference)}</span>
              <span class="saved-item-topic">${escapeHtml(item.topic)}</span>
            </div>
            <div class="saved-item-meta">
              <strong>${escapeHtml(item.name)}</strong> &middot; ${escapeHtml(item.email)}
            </div>
            <div class="saved-item-meta">
              ${escapeHtml(item.message.length > 96 ? `${item.message.slice(0, 93)}...` : item.message)}
            </div>
            <div class="saved-item-meta">
              Sent ${escapeHtml(formatTimestamp(item.createdAt))}
            </div>
            <div class="saved-item-actions">
              <button type="button" class="btn-remove-inquiry" data-remove-ticket="${escapeHtml(item.reference)}">
                Remove Log
              </button>
            </div>
          </div>
        `
      )
      .join("");
  }

  function initContactForm() {
    const form = document.getElementById("contactForm");
    if (!form) return;

    const elements = {
      contactName: document.getElementById("contactName"),
      contactNameError: document.getElementById("contactNameError"),
      contactEmail: document.getElementById("contactEmail"),
      contactEmailError: document.getElementById("contactEmailError"),
      contactTopic: document.getElementById("contactTopic"),
      contactTopicError: document.getElementById("contactTopicError"),
      contactMessage: document.getElementById("contactMessage"),
      contactMessageError: document.getElementById("contactMessageError"),
      messageCount: document.getElementById("messageCount")
    };

    const confirmation = {
      card: document.getElementById("contactConfirmation"),
      title: document.getElementById("confirmationTitle"),
      status: document.getElementById("confirmationStatus"),
      reference: document.getElementById("inquiryReference"),
      note: document.getElementById("confirmationMessage"),
      sender: document.getElementById("summarySender"),
      email: document.getElementById("summaryEmail"),
      topic: document.getElementById("summaryTopic"),
      desk: document.getElementById("summaryDesk"),
      message: document.getElementById("summaryMessage"),
      actions: document.getElementById("confirmationActions"),
      copyTicketBtn: document.getElementById("copyTicketBtn"),
      newInquiryBtn: document.getElementById("newInquiryBtn")
    };

    let isConfirmedState = false;
    let lastTicketRef = "";

    const updatePreviewCard = () => {
      if (isConfirmedState) return;
      const name = elements.contactName.value.trim();
      const email = elements.contactEmail.value.trim();
      const topic = elements.contactTopic.value;
      const message = elements.contactMessage.value.trim();

      confirmation.sender.textContent = name || "Not entered yet";
      confirmation.email.textContent = email || "Email pending";
      confirmation.topic.textContent = topic || "Select an inquiry topic";
      confirmation.desk.textContent = TOPIC_DESKS[topic] || "F-6 Concierge Desk";
      confirmation.message.textContent = message || "Your message preview appears here";
    };

    const resetToPreviewMode = () => {
      isConfirmedState = false;
      lastTicketRef = "";
      confirmation.card.classList.remove("is-confirmed");
      confirmation.title.textContent = "Inquiry Preview";
      confirmation.status.textContent = "Ready to Send";
      confirmation.status.className = "status-pill status-pill--preview";
      confirmation.reference.textContent = "Pending Submission";
      confirmation.note.textContent =
        "Complete the form to preview your routing details. Once submitted, your inquiry ticket is confirmed immediately.";
      if (confirmation.actions) confirmation.actions.hidden = true;
      updatePreviewCard();
    };

    ["contactName", "contactEmail", "contactTopic", "contactMessage"].forEach((name) => {
      const input = elements[name];
      if (!input) return;

      const eventType = input.tagName === "SELECT" ? "change" : "input";
      input.addEventListener(eventType, () => {
        if (isConfirmedState) resetToPreviewMode();
        if (name === "contactMessage" && elements.messageCount) {
          elements.messageCount.textContent = `${elements.contactMessage.value.length} / 600`;
        }
        if (input.classList.contains("is-invalid")) {
          validateField(name, elements);
        }
        updatePreviewCard();
      });

      input.addEventListener("blur", () => {
        validateField(name, elements);
      });
    });

    form.addEventListener("reset", () => {
      window.setTimeout(() => {
        Object.keys(elements).forEach((key) => {
          if (elements[key]?.classList) {
            elements[key].classList.remove("is-invalid", "is-valid");
          }
          if (key.endsWith("Error") && elements[key]) {
            elements[key].textContent = "";
          }
        });
        if (elements.messageCount) elements.messageCount.textContent = "0 / 600";
        resetToPreviewMode();
      }, 0);
    });

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      const fieldOrder = ["contactName", "contactEmail", "contactTopic", "contactMessage"];
      const results = fieldOrder.map((name) => validateField(name, elements));
      const firstInvalidIndex = results.indexOf(false);

      if (firstInvalidIndex !== -1) {
        const invalidFieldName = fieldOrder[firstInvalidIndex];
        elements[invalidFieldName]?.focus();
        showToast("Please complete the highlighted inquiry fields.", "error");
        return;
      }

      const inquiry = {
        reference: generateInquiryReference(),
        name: elements.contactName.value.trim(),
        email: elements.contactEmail.value.trim(),
        topic: elements.contactTopic.value,
        desk: TOPIC_DESKS[elements.contactTopic.value] || "F-6 Concierge Desk",
        message: elements.contactMessage.value.trim(),
        createdAt: new Date().toISOString()
      };

      const existing = safeReadStorage(STORAGE_KEYS.INQUIRIES, []);
      existing.unshift(inquiry);
      safeWriteStorage(STORAGE_KEYS.INQUIRIES, existing);

      isConfirmedState = true;
      lastTicketRef = inquiry.reference;

      confirmation.card.classList.add("is-confirmed");
      confirmation.title.textContent = "Inquiry Received";
      confirmation.status.textContent = "Dispatched";
      confirmation.status.className = "status-pill status-pill--confirmed";
      confirmation.reference.textContent = inquiry.reference;
      confirmation.note.textContent = `Thank you, ${inquiry.name}. Our ${inquiry.topic.toLowerCase()} team in F-6 Markaz has logged your message and typically replies within 4 business hours.`;
      confirmation.sender.textContent = inquiry.name;
      confirmation.email.textContent = inquiry.email;
      confirmation.topic.textContent = inquiry.topic;
      confirmation.desk.textContent = inquiry.desk;
      confirmation.message.textContent = inquiry.message;
      if (confirmation.actions) confirmation.actions.hidden = false;

      renderSavedInquiries();
      confirmation.card.scrollIntoView({ behavior: "smooth", block: "nearest" });
      showToast(`Inquiry sent! Reference ${inquiry.reference} logged.`);
    });

    if (confirmation.copyTicketBtn) {
      confirmation.copyTicketBtn.addEventListener("click", () => {
        if (!lastTicketRef) return;
        copyToClipboard(
          lastTicketRef,
          `Copied ticket ID ${lastTicketRef}.`,
          `Ticket ID: ${lastTicketRef}`
        );
      });
    }

    if (confirmation.newInquiryBtn) {
      confirmation.newInquiryBtn.addEventListener("click", () => {
        form.reset();
        elements.contactName.focus();
      });
    }

    const savedList = document.getElementById("savedInquiriesList");
    if (savedList) {
      savedList.addEventListener("click", (event) => {
        const removeBtn = event.target.closest("[data-remove-ticket]");
        if (!removeBtn) return;
        const ticket = removeBtn.getAttribute("data-remove-ticket");
        const updated = safeReadStorage(STORAGE_KEYS.INQUIRIES, []).filter(
          (item) => item.reference !== ticket
        );
        safeWriteStorage(STORAGE_KEYS.INQUIRIES, updated);
        renderSavedInquiries();
        showToast(`Removed inquiry ${ticket} from local activity.`);
      });
    }

    updatePreviewCard();
    renderSavedInquiries();
  }

  /* --------------------------------------------------------------------------
     FAQ Accordion Toggles
     -------------------------------------------------------------------------- */
  function initFaqAccordion() {
    const faqItems = Array.from(document.querySelectorAll(".faq-item"));
    if (faqItems.length === 0) return;

    faqItems.forEach((item) => {
      const trigger = item.querySelector(".faq-trigger");
      const panelId = trigger?.getAttribute("aria-controls");
      const panel = panelId ? document.getElementById(panelId) : null;
      if (!trigger || !panel) return;

      trigger.addEventListener("click", () => {
        const willExpand = trigger.getAttribute("aria-expanded") !== "true";
        trigger.setAttribute("aria-expanded", String(willExpand));
        item.classList.toggle("is-open", willExpand);
        panel.hidden = !willExpand;
      });
    });
  }

  document.addEventListener("DOMContentLoaded", () => {
    const yearEl = document.getElementById("footerYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());

    initMobileNav();
    initCartDrawer();
    initQuickCopyActions();
    initContactForm();
    initFaqAccordion();
  });
})();
