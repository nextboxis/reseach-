/**
 * KINETIC // SUPPLY — Storefront & Browser DevTools Learning Sandbox
 * ============================================================================
 * Designed for hands-on exploration of every Browser DevTools panel:
 *  1. Elements   -> Semantic DOM, data-* attributes, hidden comments & CSS rules
 *  2. Styles     -> CSS Custom Properties (:root), CSS Grid, Flexbox & :hover
 *  3. Console    -> Structured logs, console.table(), and window.kineticDebug
 *  4. Network    -> Real fetch() GET 200, POST 201 payloads, custom headers & 404s
 *  5. Sources    -> Clean functions + toggleable Bug Mode in calculateCartTotals()
 *  6. Application-> localStorage, sessionStorage, and first-party Cookies
 *  7. Performance-> User Timing API performance.mark() / performance.measure()
 */

"use strict";

/* --------------------------------------------------------------------------
   1. Currency & Storage Constants
   -------------------------------------------------------------------------- */
const STORAGE_KEYS = {
  CART: "kinetic_cart",
  WISHLIST: "kinetic_wishlist",
  THEME: "kinetic_theme",
  MISSIONS: "kinetic_lab_missions",
  RECENT_VIEWS: "kinetic_recent_views",
  PROMO: "kinetic_active_promo",
  CURRENCY_COOKIE: "kinetic_currency"
};

const CURRENCY_RATES = {
  USD: { symbol: "$", rate: 1, locale: "en-US" },
  EUR: { symbol: "€", rate: 0.92, locale: "de-DE" },
  INR: { symbol: "₹", rate: 84.0, locale: "en-IN" }
};

/* Inline fallback data only used if index.html is opened via file:// without HTTP */
const FALLBACK_CATALOG = {
  freeShippingThreshold: 200,
  products: [
    {
      id: "ks-kbd-01",
      sku: "KS-75-CNC",
      name: "Field-75 CNC Mechanical Keyboard",
      category: "Keyboards",
      price: 229,
      compareAtPrice: 269,
      rating: 4.9,
      reviews: 184,
      stock: 14,
      badge: "Flagship",
      featured: true,
      artwork: "keyboard",
      shortDesc: "Gasket-mounted 6063 aluminum 75% keyboard with hot-swap tactile switches and rotary encoder.",
      specs: { Chassis: "CNC 6063 Anodized Aluminum", Firmware: "QMK & VIA Open-Source" },
      variants: ["Tactile Panda", "Linear Oil King"]
    }
  ]
};

/* --------------------------------------------------------------------------
   2. Application State
   -------------------------------------------------------------------------- */
const state = {
  products: [],
  freeShippingThreshold: 200,
  filters: {
    category: "All",
    search: "",
    maxPrice: 350,
    inStockOnly: false,
    wishlistOnly: false,
    sort: "featured"
  },
  currency: "USD",
  theme: "light",
  cart: [],
  wishlist: [],
  recentViews: [],
  activePromo: null,
  completedMissions: {},
  buggyPriceMode: false
};

/* --------------------------------------------------------------------------
   3. Architectural Hardware SVG Schematics
   -------------------------------------------------------------------------- */
function getSchematicSVG(type) {
  const accent = "var(--accent)";
  const schematics = {
    keyboard: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.6">
        <rect x="14" y="22" width="212" height="86" rx="5" stroke-width="2"/>
        <rect x="22" y="30" width="196" height="70" rx="2" stroke-opacity="0.45"/>
        <circle cx="204" cy="40" r="7" stroke="${accent}" stroke-width="2"/>
        <line x1="204" y1="34" x2="204" y2="40" stroke="${accent}" stroke-width="2"/>
        <!-- Keycap Matrix -->
        <g stroke-opacity="0.85">
          <rect x="26" y="34" width="14" height="12" rx="1.5"/>
          <rect x="44" y="34" width="14" height="12" rx="1.5" stroke="${accent}"/>
          <rect x="62" y="34" width="14" height="12" rx="1.5"/>
          <rect x="80" y="34" width="14" height="12" rx="1.5"/>
          <rect x="98" y="34" width="14" height="12" rx="1.5"/>
          <rect x="116" y="34" width="14" height="12" rx="1.5"/>
          <rect x="134" y="34" width="14" height="12" rx="1.5"/>
          <rect x="152" y="34" width="14" height="12" rx="1.5"/>
          <rect x="170" y="34" width="20" height="12" rx="1.5"/>

          <rect x="26" y="50" width="20" height="12" rx="1.5"/>
          <rect x="50" y="50" width="14" height="12" rx="1.5"/>
          <rect x="68" y="50" width="14" height="12" rx="1.5"/>
          <rect x="86" y="50" width="14" height="12" rx="1.5"/>
          <rect x="104" y="50" width="14" height="12" rx="1.5"/>
          <rect x="122" y="50" width="14" height="12" rx="1.5"/>
          <rect x="140" y="50" width="14" height="12" rx="1.5"/>
          <rect x="158" y="50" width="14" height="12" rx="1.5"/>
          <rect x="176" y="50" width="14" height="12" rx="1.5"/>
          <rect x="196" y="52" width="16" height="12" rx="1.5"/>

          <rect x="26" y="66" width="24" height="12" rx="1.5"/>
          <rect x="54" y="66" width="14" height="12" rx="1.5"/>
          <rect x="72" y="66" width="14" height="12" rx="1.5"/>
          <rect x="90" y="66" width="14" height="12" rx="1.5"/>
          <rect x="108" y="66" width="14" height="12" rx="1.5"/>
          <rect x="126" y="66" width="14" height="12" rx="1.5"/>
          <rect x="144" y="66" width="14" height="12" rx="1.5"/>
          <rect x="162" y="66" width="28" height="12" rx="1.5" stroke="${accent}"/>
          <rect x="196" y="66" width="16" height="12" rx="1.5"/>

          <rect x="26" y="82" width="18" height="12" rx="1.5"/>
          <rect x="48" y="82" width="18" height="12" rx="1.5"/>
          <rect x="70" y="82" width="76" height="12" rx="1.5"/>
          <rect x="150" y="82" width="18" height="12" rx="1.5"/>
          <rect x="174" y="82" width="18" height="12" rx="1.5"/>
          <rect x="196" y="82" width="16" height="12" rx="1.5"/>
        </g>
      </svg>`,
    headphones: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M64 78V62a56 56 0 0 1 112 0v16" stroke-width="2.2"/>
        <path d="M72 62a48 48 0 0 1 96 0" stroke-opacity="0.45" stroke-dasharray="4 3"/>
        <rect x="48" y="68" width="22" height="44" rx="8" stroke-width="2"/>
        <rect x="170" y="68" width="22" height="44" rx="8" stroke-width="2"/>
        <line x1="59" y1="76" x2="59" y2="104" stroke="${accent}" stroke-width="2"/>
        <line x1="181" y1="76" x2="181" y2="104" stroke="${accent}" stroke-width="2"/>
        <rect x="70" y="74" width="8" height="32" rx="2"/>
        <rect x="162" y="74" width="8" height="32" rx="2"/>
      </svg>`,
    dac: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="36" y="34" width="168" height="66" rx="5" stroke-width="2"/>
        <circle cx="120" cy="67" r="22" stroke-width="2"/>
        <circle cx="120" cy="67" r="27" stroke="${accent}" stroke-dasharray="3 4"/>
        <line x1="120" y1="67" x2="132" y2="55" stroke="${accent}" stroke-width="2.2"/>
        <circle cx="62" cy="67" r="6"/>
        <circle cx="178" cy="67" r="8"/>
        <circle cx="178" cy="67" r="3" fill="currentColor"/>
      </svg>`,
    lamp: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="32" y="28" width="176" height="12" rx="3" stroke-width="2"/>
        <rect x="106" y="22" width="28" height="24" rx="3"/>
        <path d="M46 42L24 106h192L194 42" stroke="${accent}" stroke-opacity="0.55" stroke-dasharray="4 4"/>
        <circle cx="120" cy="96" r="14" stroke-width="2"/>
        <circle cx="120" cy="96" r="4" stroke="${accent}"/>
      </svg>`,
    trackball: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="64" y="20" width="112" height="92" rx="18" stroke-width="2"/>
        <circle cx="120" cy="62" r="28" stroke="${accent}" stroke-width="2.2"/>
        <circle cx="120" cy="62" r="34" stroke-opacity="0.45" stroke-dasharray="3 3"/>
        <path d="M108 46a20 20 0 0 1 22 6" stroke="${accent}" stroke-opacity="0.7"/>
        <line x1="76" y1="94" x2="164" y2="94" stroke-opacity="0.5"/>
      </svg>`,
    macropad: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.7">
        <rect x="68" y="14" width="104" height="102" rx="5" stroke-width="2"/>
        <rect x="78" y="22" width="54" height="20" rx="2" stroke="${accent}"/>
        <circle cx="148" cy="32" r="9" stroke-width="2"/>
        <g>
          <rect x="78" y="50" width="24" height="18" rx="2"/>
          <rect x="108" y="50" width="24" height="18" rx="2"/>
          <rect x="138" y="50" width="24" height="18" rx="2"/>
          <rect x="78" y="72" width="24" height="18" rx="2"/>
          <rect x="108" y="72" width="24" height="18" rx="2" stroke="${accent}"/>
          <rect x="138" y="72" width="24" height="18" rx="2"/>
          <rect x="78" y="94" width="84" height="14" rx="2"/>
        </g>
      </svg>`,
    microphone: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.8">
        <rect x="100" y="18" width="40" height="66" rx="20" stroke-width="2"/>
        <line x1="100" y1="44" x2="140" y2="44" stroke="${accent}"/>
        <path d="M86 56v6a34 34 0 0 0 68 0v-6"/>
        <line x1="120" y1="96" x2="120" y2="114" stroke-width="2"/>
        <line x1="92" y1="114" x2="148" y2="114" stroke-width="2.4"/>
      </svg>`,
    cable: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.8">
        <path d="M24 65h28" stroke-width="2.2"/>
        <rect x="52" y="57" width="28" height="16" rx="2" stroke="${accent}" stroke-width="2"/>
        <path d="M80 65c4-18 12-18 16 0s12 18 16 0 12-18 16 0 12 18 16 0 12-18 16 0 12 18 16 0h40" stroke-width="2"/>
        <rect x="196" y="59" width="18" height="12" rx="2"/>
      </svg>`,
    desklamp: `
      <svg class="product-svg" viewBox="0 0 240 130" fill="none" stroke="currentColor" stroke-width="1.8">
        <line x1="68" y1="112" x2="140" y2="112" stroke-width="3"/>
        <circle cx="88" cy="108" r="5"/>
        <line x1="88" y1="103" x2="68" y2="54" stroke-width="2"/>
        <circle cx="68" cy="54" r="5" stroke="${accent}"/>
        <line x1="68" y1="54" x2="136" y2="26" stroke-width="2"/>
        <path d="M132 22l38 14-12 18-36-14z" stroke="${accent}" stroke-width="2"/>
      </svg>`
  };
  return schematics[type] || schematics.keyboard;
}

/* --------------------------------------------------------------------------
   4. Cookie & Storage Helpers (Inspect in DevTools -> Application Tab)
   -------------------------------------------------------------------------- */
function setCookie(name, value, days = 7) {
  const maxAge = days * 24 * 60 * 60;
  document.cookie = `${encodeURIComponent(name)}=${encodeURIComponent(value)}; path=/; max-age=${maxAge}; SameSite=Lax`;
}

function getCookie(name) {
  const prefix = `${encodeURIComponent(name)}=`;
  const parts = document.cookie ? document.cookie.split("; ") : [];
  for (const part of parts) {
    if (part.startsWith(prefix)) {
      return decodeURIComponent(part.slice(prefix.length));
    }
  }
  return null;
}

function readJSONStorage(storage, key, fallback) {
  try {
    const raw = storage.getItem(key);
    return raw ? JSON.parse(raw) : fallback;
  } catch (err) {
    console.warn(`[Storage] Failed reading ${key}:`, err);
    return fallback;
  }
}

function writeJSONStorage(storage, key, value) {
  try {
    storage.setItem(key, JSON.stringify(value));
  } catch (err) {
    console.warn(`[Storage] Failed writing ${key}:`, err);
  }
}

function hydratePersistedState() {
  state.cart = readJSONStorage(localStorage, STORAGE_KEYS.CART, []);
  state.wishlist = readJSONStorage(localStorage, STORAGE_KEYS.WISHLIST, []);
  state.theme = localStorage.getItem(STORAGE_KEYS.THEME) || "light";
  state.completedMissions = readJSONStorage(localStorage, STORAGE_KEYS.MISSIONS, {});
  state.recentViews = readJSONStorage(sessionStorage, STORAGE_KEYS.RECENT_VIEWS, []);
  state.activePromo = readJSONStorage(sessionStorage, STORAGE_KEYS.PROMO, null);

  const savedCurrency = getCookie(STORAGE_KEYS.CURRENCY_COOKIE);
  if (savedCurrency && CURRENCY_RATES[savedCurrency]) {
    state.currency = savedCurrency;
  } else {
    setCookie(STORAGE_KEYS.CURRENCY_COOKIE, state.currency);
  }
}

/* --------------------------------------------------------------------------
   5. Currency Formatting
   -------------------------------------------------------------------------- */
function formatMoney(usdAmount) {
  const cfg = CURRENCY_RATES[state.currency] || CURRENCY_RATES.USD;
  if (typeof usdAmount === "string") {
    // Used deliberately during Mission #5 Buggy Price Mode so the string bug is visible!
    return `${cfg.symbol}${usdAmount}`;
  }
  const converted = usdAmount * cfg.rate;
  return new Intl.NumberFormat(cfg.locale, {
    style: "currency",
    currency: state.currency,
    minimumFractionDigits: state.currency === "INR" ? 0 : 2,
    maximumFractionDigits: state.currency === "INR" ? 0 : 2
  }).format(converted);
}

/* --------------------------------------------------------------------------
   6. Network Telemetry & API Calls (Inspect in DevTools -> Network Tab)
   -------------------------------------------------------------------------- */
function updateNetworkPill(label, isOk = true) {
  const pill = document.getElementById("network-status-pill");
  if (!pill) return;
  pill.textContent = label;
  pill.classList.toggle("status-ok", isOk);
  pill.classList.toggle("status-err", !isOk);
}

async function fetchCatalogData(triggerReason = "init") {
  const t0 = performance.now();
  const url = `./data/products.json?trigger=${encodeURIComponent(triggerReason)}&category=${encodeURIComponent(state.filters.category)}`;

  try {
    const response = await fetch(url, {
      headers: {
        Accept: "application/json",
        "X-Client-View": "kinetic-storefront"
      }
    });
    const elapsed = (performance.now() - t0).toFixed(1);

    if (!response.ok) {
      updateNetworkPill(`HTTP ${response.status} · ${elapsed}ms`, false);
      throw new Error(`Catalog HTTP ${response.status}`);
    }

    const payload = await response.json();
    state.products = payload.products || [];
    state.freeShippingThreshold = payload.freeShippingThreshold || 200;

    updateNetworkPill(`GET ${response.status} OK · ${elapsed}ms`, true);
    console.info(
      `%c[Network]%c Loaded ${state.products.length} products from ${url} in ${elapsed}ms`,
      "color:#166534;font-weight:bold",
      "color:inherit"
    );

    updateCategoryCounts();
    renderCatalog();
    renderCart();
  } catch (err) {
    console.warn("[Network] Falling back to inline catalog (are you on file://? Run server.py for HTTP!):", err.message);
    state.products = FALLBACK_CATALOG.products;
    updateNetworkPill("OFFLINE FALLBACK", false);
    updateCategoryCounts();
    renderCatalog();
    renderCart();
  }
}

/* --------------------------------------------------------------------------
   7. Filtering, Sorting & Rendering Product Grid
   -------------------------------------------------------------------------- */
function getFilteredProducts() {
  const q = state.filters.search.trim().toLowerCase();

  const filtered = state.products.filter((product) => {
    if (state.filters.category !== "All" && product.category !== state.filters.category) {
      return false;
    }
    if (product.price > state.filters.maxPrice) {
      return false;
    }
    if (state.filters.inStockOnly && product.stock <= 0) {
      return false;
    }
    if (state.filters.wishlistOnly && !state.wishlist.includes(product.id)) {
      return false;
    }
    if (q) {
      const haystack = `${product.name} ${product.sku} ${product.category} ${product.shortDesc}`.toLowerCase();
      if (!haystack.includes(q)) return false;
    }
    return true;
  });

  filtered.sort((a, b) => {
    switch (state.filters.sort) {
      case "price-asc":
        return a.price - b.price;
      case "price-desc":
        return b.price - a.price;
      case "rating-desc":
        return b.rating - a.rating;
      case "name-asc":
        return a.name.localeCompare(b.name);
      case "featured":
      default:
        return Number(b.featured) - Number(a.featured);
    }
  });

  return filtered;
}

function updateCategoryCounts() {
  const counts = { All: state.products.length };
  for (const p of state.products) {
    counts[p.category] = (counts[p.category] || 0) + 1;
  }
  document.querySelectorAll("[data-count-for]").forEach((el) => {
    const key = el.getAttribute("data-count-for");
    el.textContent = counts[key] ?? 0;
  });
}

function getStockBadgeHTML(stock) {
  if (stock <= 0) {
    return `<span class="stock-pill out-stock">SOLD OUT</span>`;
  }
  if (stock <= 4) {
    return `<span class="stock-pill low-stock">LOW STOCK: ${stock} LEFT</span>`;
  }
  return `<span class="stock-pill in-stock">IN STOCK (${stock})</span>`;
}

function renderFilterChips() {
  const container = document.getElementById("active-filter-chips");
  const chips = [];

  if (state.filters.category !== "All") {
    chips.push(`Category: ${state.filters.category}`);
  }
  if (state.filters.search) {
    chips.push(`Query: "${state.filters.search}"`);
  }
  if (state.filters.maxPrice < 350) {
    chips.push(`Max: $${state.filters.maxPrice}`);
  }
  if (state.filters.inStockOnly) {
    chips.push("In-Stock Only");
  }
  if (state.filters.wishlistOnly) {
    chips.push("Wishlist Saved");
  }

  container.innerHTML = chips.map((c) => `<span class="chip">${escapeHTML(c)}</span>`).join("");
}

function renderCatalog() {
  performance.mark("kinetic:render-start");

  const grid = document.getElementById("product-grid");
  const emptyState = document.getElementById("empty-state");
  const countText = document.getElementById("results-count-text");

  const matches = getFilteredProducts();
  countText.textContent = `Showing ${matches.length} of ${state.products.length} instruments`;
  renderFilterChips();

  if (matches.length === 0) {
    grid.innerHTML = "";
    emptyState.hidden = false;
    return;
  }

  emptyState.hidden = true;
  grid.innerHTML = matches
    .map((product) => {
      const isSaved = state.wishlist.includes(product.id);
      const isOut = product.stock <= 0;
      const badgeClass = product.badge === "Low Stock" || product.badge === "Sold Out" ? "badge-warn" : "";

      return `
        <article
          class="product-card"
          data-product-id="${product.id}"
          data-sku="${product.sku}"
          data-category="${product.category}"
          data-base-price="${product.price}"
          data-stock="${product.stock}"
        >
          <div class="card-media">
            <div class="card-badges">
              ${product.badge ? `<span class="product-badge ${badgeClass}">${escapeHTML(product.badge)}</span>` : ""}
            </div>
            <button
              type="button"
              class="wishlist-btn ${isSaved ? "is-saved" : ""}"
              data-wishlist-toggle="${product.id}"
              aria-label="${isSaved ? "Remove from wishlist" : "Save to wishlist"}"
              aria-pressed="${isSaved}"
            >
              <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                <path d="M12 20.5s-7.5-4.6-9.5-9.3A5.4 5.4 0 0 1 12 6a5.4 5.4 0 0 1 9.5 5.2c-2 4.7-9.5 9.3-9.5 9.3z"></path>
              </svg>
            </button>
            ${getSchematicSVG(product.artwork)}
          </div>

          <div class="card-body">
            <div class="card-meta-top">
              <span class="mono-tag">${escapeHTML(product.sku)} &bull; ${escapeHTML(product.category)}</span>
              <span class="card-rating" title="${product.rating} out of 5 stars">&#9733; ${product.rating} (${product.reviews})</span>
            </div>

            <h3 class="card-title">${escapeHTML(product.name)}</h3>
            <p class="card-desc">${escapeHTML(product.shortDesc)}</p>

            <div class="card-price-row">
              <div class="price-group">
                <span class="price-current">${formatMoney(product.price)}</span>
                ${product.compareAtPrice ? `<span class="price-compare">${formatMoney(product.compareAtPrice)}</span>` : ""}
              </div>
              ${getStockBadgeHTML(product.stock)}
            </div>

            <div class="card-actions">
              <button type="button" class="btn btn-sm btn-outline" data-quick-view="${product.id}">
                Specs
              </button>
              <button
                type="button"
                class="btn btn-sm btn-primary"
                data-add-cart="${product.id}"
                ${isOut ? "disabled" : ""}
              >
                ${isOut ? "Out of Stock" : "Add to Cart"}
              </button>
            </div>
          </div>
        </article>
      `;
    })
    .join("");

  performance.mark("kinetic:render-end");
  performance.measure("kinetic:catalog-render", "kinetic:render-start", "kinetic:render-end");
}

/* --------------------------------------------------------------------------
   8. Cart Math & Breakpoint Target (DevTools Mission #5!)
   -------------------------------------------------------------------------- */
function calculateCartTotals() {
  let subtotal = 0;

  for (const item of state.cart) {
    // =======================================================================
    // [DEVTOOLS MISSION #5 — SET A BREAKPOINT ON THE NEXT LINE IN SOURCES!]
    // When "Inject Price Calculation Bug" is enabled in the DevTools Lab:
    // `unitPrice` is coerced to a String ("229"), so `subtotal + lineTotal`
    // concatenates strings ("022911791") instead of adding numbers!
    // Check `Scope -> Local` in DevTools to inspect `typeof unitPrice`.
    // =======================================================================
    const unitPrice = state.buggyPriceMode ? String(item.price) : Number(item.price);
    const lineTotal = state.buggyPriceMode ? unitPrice + item.qty : unitPrice * item.qty;
    subtotal = subtotal + lineTotal;
  }

  if (state.buggyPriceMode && state.cart.length > 0) {
    return {
      subtotal,
      discount: 0,
      shipping: 18,
      tax: "NaN_ERR",
      total: subtotal + "18"
    };
  }

  let discount = 0;
  if (state.activePromo && subtotal > 0) {
    if (subtotal >= (state.activePromo.minOrder || 0)) {
      if (state.activePromo.type === "percent") {
        discount = +(subtotal * (state.activePromo.value / 100)).toFixed(2);
      } else if (state.activePromo.type === "fixed") {
        discount = Math.min(subtotal, state.activePromo.value);
      }
    }
  }

  const discountedSubtotal = Math.max(0, subtotal - discount);
  const shipping = subtotal === 0 || discountedSubtotal >= state.freeShippingThreshold ? 0 : 18;
  const tax = +(discountedSubtotal * 0.08).toFixed(2);
  const total = +(discountedSubtotal + shipping + tax).toFixed(2);

  return { subtotal, discount, shipping, tax, total };
}

function addToCart(productId, selectedVariant = null, qtyToAdd = 1) {
  const product = state.products.find((p) => p.id === productId);
  if (!product || product.stock <= 0) return;

  const variant = selectedVariant || (product.variants && product.variants[0]) || "Standard";
  const existing = state.cart.find((item) => item.id === product.id && item.variant === variant);

  if (existing) {
    if (existing.qty + qtyToAdd > product.stock) {
      console.warn(`[Inventory] Cannot exceed available stock (${product.stock}) for ${product.sku}`);
      showToast(`Max available stock (${product.stock}) reached for ${product.sku}`);
      return;
    }
    existing.qty += qtyToAdd;
  } else {
    state.cart.push({
      id: product.id,
      sku: product.sku,
      name: product.name,
      price: product.price,
      variant,
      qty: qtyToAdd
    });
  }

  writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
  renderCart(true);
  showToast(`Added ${product.name} (${variant}) to cart`);
}

function updateCartItemQty(index, delta) {
  const item = state.cart[index];
  if (!item) return;

  const product = state.products.find((p) => p.id === item.id);
  const maxStock = product ? product.stock : 99;
  const nextQty = item.qty + delta;

  if (nextQty <= 0) {
    state.cart.splice(index, 1);
  } else if (nextQty <= maxStock) {
    item.qty = nextQty;
  } else {
    console.warn(`[Inventory] Stock limit (${maxStock}) hit for ${item.sku}`);
    showToast(`Only ${maxStock} units in stock`);
    return;
  }

  writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
  renderCart();
}

function renderCart(animateBadge = false) {
  const totalItems = state.cart.reduce((sum, item) => sum + item.qty, 0);
  const totals = calculateCartTotals();

  // DOM Mutation Breakpoint Target (#cart-count-badge — Mission #7!)
  const badge = document.getElementById("cart-count-badge");
  badge.textContent = String(totalItems);
  if (animateBadge) {
    badge.classList.remove("badge-bump");
    void badge.offsetWidth;
    badge.classList.add("badge-bump");
  }

  document.getElementById("header-cart-total").textContent = formatMoney(totals.total);
  document.getElementById("cart-bug-banner").hidden = !state.buggyPriceMode;

  // Shipping Progress Meter
  const numericSub = typeof totals.subtotal === "number" ? totals.subtotal : 0;
  const remaining = Math.max(0, state.freeShippingThreshold - numericSub);
  const pct = Math.min(100, (numericSub / state.freeShippingThreshold) * 100);
  document.getElementById("shipping-progress-fill").style.width = `${pct}%`;
  document.getElementById("shipping-progress-text").textContent =
    remaining === 0 && totalItems > 0
      ? "FREE EXPRESS SHIPPING UNLOCKED"
      : `Add ${formatMoney(remaining)} more for FREE express shipping`;

  // Cart Items List
  const listEl = document.getElementById("cart-items-list");
  const emptyEl = document.getElementById("cart-empty-msg");
  const checkoutBtn = document.getElementById("toggle-checkout-btn");

  emptyEl.hidden = state.cart.length > 0;
  checkoutBtn.disabled = state.cart.length === 0;

  listEl.innerHTML = state.cart
    .map(
      (item, idx) => `
      <li class="cart-item" data-cart-sku="${escapeHTML(item.sku)}">
        <div>
          <p class="cart-item-title">${escapeHTML(item.name)}</p>
          <p class="cart-item-meta">${escapeHTML(item.sku)} &bull; ${escapeHTML(item.variant)}</p>
          <div class="qty-stepper" aria-label="Quantity controls">
            <button type="button" class="qty-btn" data-cart-idx="${idx}" data-cart-delta="-1" aria-label="Decrease quantity">&minus;</button>
            <span class="qty-val">${item.qty}</span>
            <button type="button" class="qty-btn" data-cart-idx="${idx}" data-cart-delta="1" aria-label="Increase quantity">+</button>
          </div>
        </div>
        <div class="cart-item-right">
          <span class="mono-price">${formatMoney(item.price * item.qty)}</span>
          <button type="button" class="link-btn" data-cart-remove="${idx}">Remove</button>
        </div>
      </li>
    `
    )
    .join("");

  // Summary Totals
  document.getElementById("summary-subtotal").textContent = formatMoney(totals.subtotal);
  const discountRow = document.getElementById("summary-discount-row");
  if (totals.discount > 0 && state.activePromo) {
    discountRow.hidden = false;
    document.getElementById("summary-promo-code").textContent = state.activePromo.code;
    document.getElementById("summary-discount").textContent = `-${formatMoney(totals.discount)}`;
  } else {
    discountRow.hidden = true;
  }

  document.getElementById("summary-shipping").textContent =
    totals.shipping === 0 && totalItems > 0 ? "FREE" : formatMoney(totals.shipping);
  document.getElementById("summary-tax").textContent =
    typeof totals.tax === "number" ? formatMoney(totals.tax) : String(totals.tax);
  document.getElementById("summary-total").textContent = formatMoney(totals.total);
}

/* --------------------------------------------------------------------------
   9. Promo Validation (Fetches ./data/promos.json over HTTP)
   -------------------------------------------------------------------------- */
async function handlePromoSubmit(codeRaw) {
  const code = codeRaw.trim().toUpperCase();
  const feedback = document.getElementById("promo-feedback");
  if (!code) return;

  const t0 = performance.now();
  try {
    const res = await fetch(`./data/promos.json?validate=${encodeURIComponent(code)}`);
    const elapsed = (performance.now() - t0).toFixed(1);
    updateNetworkPill(`GET ${res.status} PROMO · ${elapsed}ms`, res.ok);

    const data = await res.json();
    const match = (data.promos || []).find((p) => p.code === code);

    if (!match) {
      state.activePromo = null;
      sessionStorage.removeItem(STORAGE_KEYS.PROMO);
      feedback.textContent = `Invalid promo code "${code}". Hint: Inspect HTML comments!`;
      feedback.className = "promo-feedback is-err";
      renderCart();
      return;
    }

    state.activePromo = match;
    writeJSONStorage(sessionStorage, STORAGE_KEYS.PROMO, match);
    feedback.textContent = `Applied ${match.code}: ${match.description}`;
    feedback.className = "promo-feedback is-ok";
    console.info(`[Promo] Activated code ${match.code}`, match);
    renderCart();
  } catch (err) {
    feedback.textContent = "Network error validating promo code.";
    feedback.className = "promo-feedback is-err";
  }
}

/* --------------------------------------------------------------------------
   10. Quick-View Modal & SessionStorage Recent Views
   -------------------------------------------------------------------------- */
function openQuickView(productId) {
  const product = state.products.find((p) => p.id === productId);
  if (!product) return;

  // Record in sessionStorage (DevTools Mission #6!)
  state.recentViews = [
    { id: product.id, sku: product.sku, name: product.name },
    ...state.recentViews.filter((item) => item.id !== product.id)
  ].slice(0, 4);
  writeJSONStorage(sessionStorage, STORAGE_KEYS.RECENT_VIEWS, state.recentViews);
  renderRecentlyViewed();

  const modal = document.getElementById("quick-view-modal");
  document.getElementById("modal-product-sku").textContent = `SPEC SHEET // ${product.sku}`;

  const specsRows = Object.entries(product.specs || {})
    .map(([k, v]) => `<tr><th scope="row">${escapeHTML(k)}</th><td>${escapeHTML(v)}</td></tr>`)
    .join("");

  const variantsHTML = (product.variants || ["Standard"])
    .map(
      (v, i) =>
        `<button type="button" class="variant-pill ${i === 0 ? "active" : ""}" data-modal-variant="${escapeHTML(v)}">${escapeHTML(v)}</button>`
    )
    .join("");

  document.getElementById("modal-content").innerHTML = `
    <div class="modal-grid">
      <div class="modal-art-box">
        ${getSchematicSVG(product.artwork)}
      </div>
      <div>
        <span class="mono-tag">${escapeHTML(product.category)} &bull; &#9733; ${product.rating}</span>
        <h2 id="modal-product-title" style="margin:6px 0 8px;font-family:var(--font-display)">${escapeHTML(product.name)}</h2>
        <p style="margin:0 0 12px;color:var(--text-secondary);font-size:14px">${escapeHTML(product.shortDesc)}</p>
        <div style="display:flex;align-items:center;gap:12px;margin-bottom:14px">
          <span class="price-current">${formatMoney(product.price)}</span>
          ${getStockBadgeHTML(product.stock)}
        </div>

        <span class="mono-xs">CONFIGURATION VARIANT:</span>
        <div class="variant-pills" id="modal-variant-group">
          ${variantsHTML}
        </div>

        <table class="specs-table" aria-label="Technical specifications">
          <tbody>${specsRows}</tbody>
        </table>

        <button
          type="button"
          id="modal-add-cart-btn"
          class="btn btn-primary btn-block"
          data-modal-product="${product.id}"
          ${product.stock <= 0 ? "disabled" : ""}
        >
          ${product.stock <= 0 ? "Currently Sold Out" : "Add Configuration to Cart"}
        </button>
      </div>
    </div>
  `;

  modal.showModal();
}

function renderRecentlyViewed() {
  const box = document.getElementById("recently-viewed-box");
  const list = document.getElementById("recently-viewed-list");
  if (state.recentViews.length === 0) {
    box.hidden = true;
    return;
  }
  box.hidden = false;
  list.innerHTML = state.recentViews
    .map(
      (item) => `
      <li>
        <button type="button" class="recent-item-btn" data-quick-view="${item.id}">
          <span>${escapeHTML(item.name)}</span>
          <span class="mono-tag">${escapeHTML(item.sku)}</span>
        </button>
      </li>
    `
    )
    .join("");
}

/* --------------------------------------------------------------------------
   11. Wishlist & Theme Toggles
   -------------------------------------------------------------------------- */
function toggleWishlist(productId) {
  const idx = state.wishlist.indexOf(productId);
  if (idx >= 0) {
    state.wishlist.splice(idx, 1);
  } else {
    state.wishlist.push(productId);
  }
  writeJSONStorage(localStorage, STORAGE_KEYS.WISHLIST, state.wishlist);
  document.getElementById("wishlist-count-badge").textContent = String(state.wishlist.length);
  renderCatalog();
}

function applyTheme(theme) {
  state.theme = theme;
  document.documentElement.setAttribute("data-theme", theme);
  localStorage.setItem(STORAGE_KEYS.THEME, theme);
  const label = document.getElementById("theme-icon-label");
  if (label) {
    label.textContent = theme === "dark" ? "LIGHT" : "DARK";
  }
}

/* --------------------------------------------------------------------------
   12. Drawers & Checkout Submission
   -------------------------------------------------------------------------- */
function setDrawerOpen(drawerId, triggerBtnId, isOpen) {
  const drawer = document.getElementById(drawerId);
  const trigger = document.getElementById(triggerBtnId);
  const backdrop = document.getElementById("drawer-backdrop");

  // Close the other drawer if opening one
  if (isOpen) {
    document.querySelectorAll(".drawer.is-open").forEach((d) => {
      if (d.id !== drawerId) d.classList.remove("is-open");
    });
  }

  drawer.classList.toggle("is-open", isOpen);
  drawer.setAttribute("aria-hidden", String(!isOpen));
  if (trigger) trigger.setAttribute("aria-expanded", String(isOpen));

  const anyOpen = document.querySelectorAll(".drawer.is-open").length > 0;
  backdrop.hidden = !anyOpen;
}

async function handleCheckoutSubmit(event) {
  event.preventDefault();
  const errBox = document.getElementById("checkout-error-msg");
  const receiptBox = document.getElementById("order-receipt-box");
  const form = event.currentTarget;

  const fullName = document.getElementById("cust-name").value.trim();
  const email = document.getElementById("cust-email").value.trim();
  const address = document.getElementById("cust-address").value.trim();
  const carrier = document.getElementById("cust-shipping-method").value;
  const cardLast4 = document.getElementById("cust-card").value.trim();

  if (!fullName || !email.includes("@") || !address || !/^\d{4}$/.test(cardLast4)) {
    errBox.textContent = "Complete all dispatch fields and enter a 4-digit test card number (e.g. 4242).";
    errBox.hidden = false;
    return;
  }

  errBox.hidden = true;
  const totals = calculateCartTotals();
  const orderPayload = {
    orderId: `KS-${Date.now().toString().slice(-6)}`,
    customer: { fullName, email, address },
    carrier,
    cardLast4,
    currency: state.currency,
    items: state.cart,
    totals,
    submittedAt: new Date().toISOString()
  };

  // Transmit real POST request so learner can inspect Request Payload in Network tab!
  const t0 = performance.now();
  let serverOrderRes = null;
  let serverStatus = 201;
  try {
    const res = await fetch("./api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload)
    });
    serverStatus = res.status;
    const elapsed = (performance.now() - t0).toFixed(1);
    updateNetworkPill(`POST ${res.status} · ${elapsed}ms`, res.ok || res.status === 501);
    serverOrderRes = await res.json().catch(() => null);
  } catch (netErr) {
    console.info("[Checkout] Simulated order locally:", netErr.message);
  }

  // CyberSec Topic 01: Hardened Server Rejects Tampered Client Prices (HTTP 422)!
  if (serverStatus === 422 && serverOrderRes) {
    errBox.textContent = `BLUE TEAM SHIELD (HTTP 422): ${serverOrderRes.message}`;
    errBox.hidden = false;
    console.error("[Blue Team Shield] 422 Price Tampering Blocked:", serverOrderRes);
    showToast("HTTP 422: Server blocked tampered cart price!");
    return;
  }

  let flagBannerHTML = "";
  if (serverOrderRes && serverOrderRes.flag) {
    if (typeof window.recordCyberFlag === "function") {
      window.recordCyberFlag(serverOrderRes.flag);
    }
    flagBannerHTML = `<p style="margin:6px 0 0;padding:6px 8px;background:var(--accent-soft);border:1px solid var(--accent);font-family:var(--font-mono);font-size:12px"><strong>RED TEAM PWNED:</strong> Server trusted tampered price! Captured <code>${escapeHTML(serverOrderRes.flag)}</code></p>`;
  }

  console.group(`%c[Order Confirmed] ${orderPayload.orderId}`, "color:#166534;font-weight:bold");
  console.log("Dispatch Payload:", orderPayload);
  if (serverOrderRes) console.log("Server Response:", serverOrderRes);
  console.table(orderPayload.items);
  console.groupEnd();

  receiptBox.hidden = false;
  receiptBox.innerHTML = `
    <p class="mono-tag" style="color:var(--status-ok)">DISPATCH AUTHORIZED // ${escapeHTML(orderPayload.orderId)}</p>
    <p style="margin:6px 0"><strong>Thank you, ${escapeHTML(fullName)}!</strong> Your order total of <strong>${formatMoney(totals.total)}</strong> was transmitted. Inspect <strong>Network &rarr; orders</strong> and <strong>Console</strong> to review the JSON payload.</p>
    ${flagBannerHTML}
  `;

  state.cart = [];
  writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
  form.reset();
  form.hidden = true;
  renderCart();
}

/* --------------------------------------------------------------------------
   13. DevTools Learning Lab Actions & Console Helper (`window.kineticDebug`)
   -------------------------------------------------------------------------- */
function syncMissionProgressUI() {
  const boxes = document.querySelectorAll("[data-mission-id]");
  let doneCount = 0;
  boxes.forEach((cb) => {
    const id = cb.getAttribute("data-mission-id");
    cb.checked = Boolean(state.completedMissions[id]);
    if (cb.checked) doneCount++;
  });
  document.getElementById("lab-completed-count").textContent = `${doneCount} / ${boxes.length} Completed`;
}

function registerConsolePlayground() {
  window.kineticDebug = {
    help() {
      console.group("%cKINETIC // SUPPLY — DevTools Console Commands", "color:#D9381E;font-weight:bold;font-size:13px");
      console.log("kineticDebug.inspectState()  -> View live JS application state object");
      console.log("kineticDebug.table()         -> Print full catalog as an interactive table");
      console.log("kineticDebug.giveFreebie()   -> Inject a $0 prototype macro pad into your cart");
      console.log("kineticDebug.trigger404()    -> Fire a broken 404 fetch request for Network inspection");
      console.log("kineticDebug.resetAll()      -> Clear localStorage, sessionStorage & cookies");
      console.groupEnd();
      return "Ready! Try running kineticDebug.table()";
    },
    inspectState() {
      return structuredClone ? structuredClone(state) : state;
    },
    table() {
      console.table(
        state.products.map(({ sku, name, category, price, stock, rating }) => ({
          sku,
          name,
          category,
          priceUSD: price,
          stock,
          rating
        }))
      );
      return `Logged ${state.products.length} products.`;
    },
    giveFreebie() {
      state.cart.push({
        id: "ks-proto-dev",
        sku: "KS-DEV-00",
        name: "DevTools Hacker Edition Keycap (Secret)",
        price: 0,
        variant: "Console Injection",
        qty: 1
      });
      writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
      renderCart(true);
      showToast("Console Hack: Added free DevTools Keycap to cart!");
      return "Added KS-DEV-00 ($0.00) to cart!";
    },
    async trigger404() {
      const t0 = performance.now();
      const res = await fetch("./api/deprecated-vip-inventory.json?debug=true");
      const elapsed = (performance.now() - t0).toFixed(1);
      updateNetworkPill(`GET ${res.status} ERR · ${elapsed}ms`, false);
      console.error(`[Network 404 Demo] Request to ${res.url} failed with HTTP ${res.status}`);
      return res.status;
    },
    resetAll() {
      localStorage.clear();
      sessionStorage.clear();
      setCookie(STORAGE_KEYS.CURRENCY_COOKIE, "USD", -1);
      location.reload();
    }
  };

  console.log(
    "%c KINETIC//SUPPLY %c DevTools Sandbox Ready! Type %ckineticDebug.help()%c in Console.",
    "background:#D9381E;color:#fff;font-weight:bold;padding:2px 6px;border-radius:2px",
    "color:inherit",
    "font-family:monospace;font-weight:bold;color:#D9381E",
    "color:inherit"
  );
}

/* --------------------------------------------------------------------------
   14. Utilities & Event Listeners
   -------------------------------------------------------------------------- */
function escapeHTML(str) {
  return String(str ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function showToast(message) {
  const container = document.getElementById("toast-container");
  const toast = document.createElement("div");
  toast.className = "toast";
  toast.textContent = message;
  container.appendChild(toast);
  setTimeout(() => {
    toast.remove();
  }, 3000);
}

function resetAllFilters() {
  state.filters = {
    category: "All",
    search: "",
    maxPrice: 350,
    inStockOnly: false,
    wishlistOnly: false,
    sort: "featured"
  };
  document.getElementById("search-input").value = "";
  document.getElementById("clear-search-btn").hidden = true;
  document.getElementById("price-range-input").value = "350";
  document.getElementById("price-range-output").textContent = "$350";
  document.getElementById("in-stock-only").checked = false;
  document.getElementById("sort-select").value = "featured";
  document.getElementById("wishlist-filter-btn").setAttribute("aria-pressed", "false");

  document.querySelectorAll(".category-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.category === "All");
  });
  renderCatalog();
}

function bindEvents() {
  // Search Input
  const searchInput = document.getElementById("search-input");
  const clearSearchBtn = document.getElementById("clear-search-btn");

  document.getElementById("search-form").addEventListener("submit", (e) => e.preventDefault());

  searchInput.addEventListener("input", () => {
    state.filters.search = searchInput.value;
    clearSearchBtn.hidden = searchInput.value.length === 0;
    renderCatalog();
  });

  clearSearchBtn.addEventListener("click", () => {
    searchInput.value = "";
    state.filters.search = "";
    clearSearchBtn.hidden = true;
    renderCatalog();
    searchInput.focus();
  });

  // Currency Cookie Select
  const currencySelect = document.getElementById("currency-select");
  currencySelect.value = state.currency;
  currencySelect.addEventListener("change", () => {
    state.currency = currencySelect.value;
    setCookie(STORAGE_KEYS.CURRENCY_COOKIE, state.currency);
    console.info(`[Cookie] Updated ${STORAGE_KEYS.CURRENCY_COOKIE}=${state.currency}`);
    renderCatalog();
    renderCart();
    showToast(`Currency set to ${state.currency} (cookie saved)`);
  });

  // Theme Toggle
  document.getElementById("theme-toggle-btn").addEventListener("click", () => {
    applyTheme(state.theme === "dark" ? "light" : "dark");
  });

  // Wishlist Filter
  const wishFilterBtn = document.getElementById("wishlist-filter-btn");
  wishFilterBtn.addEventListener("click", () => {
    state.filters.wishlistOnly = !state.filters.wishlistOnly;
    wishFilterBtn.setAttribute("aria-pressed", String(state.filters.wishlistOnly));
    renderCatalog();
  });

  // Category Navigation
  document.getElementById("category-nav").addEventListener("click", (e) => {
    const btn = e.target.closest(".category-btn");
    if (!btn) return;
    state.filters.category = btn.dataset.category;
    document.querySelectorAll(".category-btn").forEach((b) => b.classList.toggle("active", b === btn));
    fetchCatalogData(`category-${state.filters.category.toLowerCase()}`);
  });

  // Price Slider & In-Stock Checkbox & Sort
  const priceInput = document.getElementById("price-range-input");
  const priceOutput = document.getElementById("price-range-output");
  priceInput.addEventListener("input", () => {
    state.filters.maxPrice = Number(priceInput.value);
    priceOutput.textContent = `$${priceInput.value}`;
    renderCatalog();
  });

  document.getElementById("in-stock-only").addEventListener("change", (e) => {
    state.filters.inStockOnly = e.target.checked;
    renderCatalog();
  });

  document.getElementById("sort-select").addEventListener("change", (e) => {
    state.filters.sort = e.target.value;
    renderCatalog();
  });

  document.getElementById("reset-filters-btn").addEventListener("click", resetAllFilters);
  document.getElementById("empty-reset-btn").addEventListener("click", resetAllFilters);
  document.getElementById("reload-catalog-btn").addEventListener("click", () => fetchCatalogData("manual-refresh"));

  // Hero & Secret Flash Banner Buttons
  document.getElementById("hero-shop-featured-btn").addEventListener("click", () => openQuickView("ks-kbd-01"));
  document.getElementById("hero-open-lab-btn").addEventListener("click", () => {
    setDrawerOpen("devtools-lab-drawer", "devtools-lab-btn", true);
  });

  document.getElementById("copy-secret-code-btn").addEventListener("click", () => {
    document.getElementById("promo-input").value = "DOMHACKER40";
    handlePromoSubmit("DOMHACKER40");
    setDrawerOpen("cart-drawer", "cart-open-btn", true);
    showToast("Secret code DOMHACKER40 applied!");
  });

  // Delegated Product Clicks (Quick View, Add to Cart, Wishlist)
  document.body.addEventListener("click", (e) => {
    const qvBtn = e.target.closest("[data-quick-view]");
    if (qvBtn) {
      openQuickView(qvBtn.getAttribute("data-quick-view"));
      return;
    }

    const addBtn = e.target.closest("[data-add-cart]");
    if (addBtn) {
      addToCart(addBtn.getAttribute("data-add-cart"));
      return;
    }

    const wishBtn = e.target.closest("[data-wishlist-toggle]");
    if (wishBtn) {
      toggleWishlist(wishBtn.getAttribute("data-wishlist-toggle"));
      return;
    }
  });

  // Modal Interactions
  const modal = document.getElementById("quick-view-modal");
  document.getElementById("modal-close-btn").addEventListener("click", () => modal.close());
  modal.addEventListener("click", (e) => {
    if (e.target === modal) modal.close();

    const varBtn = e.target.closest("[data-modal-variant]");
    if (varBtn) {
      modal.querySelectorAll(".variant-pill").forEach((b) => b.classList.toggle("active", b === varBtn));
    }

    const modalAdd = e.target.closest("#modal-add-cart-btn");
    if (modalAdd) {
      const activeVar = modal.querySelector(".variant-pill.active");
      addToCart(modalAdd.getAttribute("data-modal-product"), activeVar ? activeVar.dataset.modalVariant : null);
      modal.close();
    }
  });

  // Drawers Open/Close
  document.getElementById("cart-open-btn").addEventListener("click", () => {
    setDrawerOpen("cart-drawer", "cart-open-btn", true);
  });
  document.getElementById("cart-close-btn").addEventListener("click", () => {
    setDrawerOpen("cart-drawer", "cart-open-btn", false);
  });
  document.getElementById("devtools-lab-btn").addEventListener("click", () => {
    const isOpen = document.getElementById("devtools-lab-drawer").classList.contains("is-open");
    setDrawerOpen("devtools-lab-drawer", "devtools-lab-btn", !isOpen);
  });
  document.getElementById("lab-close-btn").addEventListener("click", () => {
    setDrawerOpen("devtools-lab-drawer", "devtools-lab-btn", false);
  });
  document.getElementById("drawer-backdrop").addEventListener("click", () => {
    setDrawerOpen("cart-drawer", "cart-open-btn", false);
    setDrawerOpen("devtools-lab-drawer", "devtools-lab-btn", false);
    setDrawerOpen("cyber-lab-drawer", "cyber-lab-btn", false);
  });

  // Cart Quantity & Clear & Promo & Checkout
  document.getElementById("cart-items-list").addEventListener("click", (e) => {
    const qtyBtn = e.target.closest("[data-cart-delta]");
    if (qtyBtn) {
      updateCartItemQty(Number(qtyBtn.dataset.cartIdx), Number(qtyBtn.dataset.cartDelta));
      return;
    }
    const rmBtn = e.target.closest("[data-cart-remove]");
    if (rmBtn) {
      state.cart.splice(Number(rmBtn.dataset.cartRemove), 1);
      writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
      renderCart();
    }
  });

  document.getElementById("clear-cart-btn").addEventListener("click", () => {
    state.cart = [];
    writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
    renderCart();
  });

  document.getElementById("promo-form").addEventListener("submit", (e) => {
    e.preventDefault();
    handlePromoSubmit(document.getElementById("promo-input").value);
  });

  document.getElementById("toggle-checkout-btn").addEventListener("click", () => {
    const form = document.getElementById("checkout-form");
    document.getElementById("order-receipt-box").hidden = true;
    form.hidden = !form.hidden;
  });

  document.getElementById("checkout-form").addEventListener("submit", handleCheckoutSubmit);

  // DevTools Lab Controls
  document.querySelector(".lab-missions").addEventListener("change", (e) => {
    if (e.target.matches("[data-mission-id]")) {
      const id = e.target.getAttribute("data-mission-id");
      state.completedMissions[id] = e.target.checked;
      writeJSONStorage(localStorage, STORAGE_KEYS.MISSIONS, state.completedMissions);
      syncMissionProgressUI();
    }
  });

  document.getElementById("lab-highlight-box-btn").addEventListener("click", () => {
    const active = document.body.classList.toggle("xray-box-model");
    showToast(active ? "Box-Model X-Ray ON" : "Box-Model X-Ray OFF");
  });

  document.getElementById("lab-log-table-btn").addEventListener("click", () => {
    window.kineticDebug.table();
    showToast("Logged console.table() — check Console tab!");
  });

  document.getElementById("lab-log-group-btn").addEventListener("click", () => {
    console.group("%c[DevTools Lab] Store State Snapshot", "color:#D9381E;font-weight:bold");
    console.info("Active Filters:", state.filters);
    console.info("Cart Items:", state.cart);
    console.info("Currency Cookie:", getCookie(STORAGE_KEYS.CURRENCY_COOKIE));
    console.warn("Sample Warning: Stock < 4 items:", state.products.filter((p) => p.stock > 0 && p.stock < 4));
    console.groupEnd();
    showToast("Logged grouped snapshot to Console!");
  });

  document.getElementById("lab-net-200-btn").addEventListener("click", () => {
    fetchCatalogData("devtools-lab-200");
    showToast("Sent GET 200 fetch — inspect Network tab!");
  });

  document.getElementById("lab-net-post-btn").addEventListener("click", async () => {
    const t0 = performance.now();
    try {
      const res = await fetch("./api/cart-telemetry", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "X-DevTools-Mission": "Mission-04-POST"
        },
        body: JSON.stringify({
          cartCount: state.cart.length,
          currency: state.currency,
          timestamp: Date.now()
        })
      });
      const elapsed = (performance.now() - t0).toFixed(1);
      updateNetworkPill(`POST ${res.status} · ${elapsed}ms`, res.ok);
      showToast(`Sent POST request (HTTP ${res.status}) — check Network!`);
    } catch (err) {
      showToast("POST failed — ensure local HTTP server is running");
    }
  });

  document.getElementById("lab-net-404-btn").addEventListener("click", async () => {
    await window.kineticDebug.trigger404();
    showToast("Triggered HTTP 404 — look for red row in Network tab!");
  });

  document.getElementById("lab-bug-mode-toggle").addEventListener("change", (e) => {
    state.buggyPriceMode = e.target.checked;
    renderCart();
    if (state.buggyPriceMode) {
      console.warn(
        "[Bug Mode ON] String concatenation bug injected into calculateCartTotals()! Open Sources -> app.js to debug."
      );
      showToast("Bug Mode ON! Open cart & Sources -> app.js");
    } else {
      showToast("Bug Mode OFF — cart math restored");
    }
  });

  document.getElementById("lab-dump-storage-btn").addEventListener("click", () => {
    console.group("%c[Application Storage Dump]", "color:#166534;font-weight:bold");
    console.log("localStorage:", { ...localStorage });
    console.log("sessionStorage:", { ...sessionStorage });
    console.log("document.cookie:", document.cookie);
    console.groupEnd();
    showToast("Dumped storage keys to Console!");
  });

  document.getElementById("lab-perf-mark-btn").addEventListener("click", () => {
    console.time("kinetic:25x-catalog-benchmark");
    performance.mark("kinetic:bench-start");
    for (let i = 0; i < 25; i++) {
      renderCatalog();
    }
    performance.mark("kinetic:bench-end");
    performance.measure("kinetic:catalog-benchmark", "kinetic:bench-start", "kinetic:bench-end");
    console.timeEnd("kinetic:25x-catalog-benchmark");
    showToast("Completed 25x render benchmark (see Console & Performance)!");
  });
}

/* --------------------------------------------------------------------------
   15. Bootstrap Storefront
   -------------------------------------------------------------------------- */
function initStorefront() {
  hydratePersistedState();
  applyTheme(state.theme);

  document.getElementById("wishlist-count-badge").textContent = String(state.wishlist.length);
  document.getElementById("hero-schematic-art").innerHTML = getSchematicSVG("keyboard");
  if (state.activePromo) {
    document.getElementById("promo-input").value = state.activePromo.code;
  }

  renderRecentlyViewed();
  syncMissionProgressUI();
  registerConsolePlayground();
  bindEvents();
  initCyberSecurityLab();
  fetchCatalogData("initial-boot");
}

/* ==========================================================================
   16. Web Cybersecurity Red vs. Blue Lab (8 OWASP CTF Topics + cyberDebug)
   ========================================================================== */

// [CYBER MISSION #7 RECON TARGET — NEVER HARDCODE SECRETS IN FRONTEND JS!]
// Bug hunters use DevTools `Ctrl + Shift + F` across Sources to spot leaked keys:
const LEGACY_PAYMENT_TELEMETRY_CONFIG = {
  env: "staging-eu-west",
  STRIPE_STAGE_SECRET_KEY: "sk_test_51KineticStageLeak9941A",
  internalWebhookFlag: "FLAG{NEVER_SHIP_SECRETS_IN_JS}"
};

const CYBER_FLAG_SLOTS = {
  "FLAG{NEVER_TRUST_CLIENT_PRICES}": { slot: "f1", title: "01: Client Price Tampering" },
  "FLAG{XSS_DOM_INJECTION_PWNED}": { slot: "f2", title: "02: Stored XSS Injection" },
  "FLAG{JWT_ADMIN_ROLE_FORGED}": { slot: "f3", title: "03: JWT Admin Role Forgery" },
  "FLAG{IDOR_BOLA_ORDER_LEAKED}": { slot: "f4", title: "04: IDOR / BOLA Order Leak" },
  "FLAG{SQLI_PARAMETERIZE_QUERIES}": { slot: "f5", title: "05: SQL Injection Dump" },
  "FLAG{RATE_LIMIT_YOUR_ENDPOINTS}": { slot: "f6", title: "06: VIP PIN Brute-Force" },
  ["FLAG{" + "NEVER_SHIP_SECRETS_IN_JS}"]: { slot: "f7", title: "07: Hardcoded JS Secret" },
  "FLAG{HARDEN_HTTP_SECURITY_HEADERS}": { slot: "f8", title: "08: HTTP Security Headers A+" }
};

const CYBER_FLAGS_STORAGE_KEY = "kinetic_cyber_flags";

const cyberState = {
  mode: "vulnerable",
  capturedFlags: {},
  forgedBearerToken: null
};

function b64UrlEncodeStr(str) {
  return btoa(str).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

function b64UrlDecodeStr(seg) {
  const padded = seg.replace(/-/g, "+").replace(/_/g, "/") + "===".slice((seg.length + 3) % 4);
  return atob(padded);
}

function recordCyberFlag(flagStr, showFeedback = true) {
  const clean = String(flagStr || "").trim();
  const meta = CYBER_FLAG_SLOTS[clean];
  const fb = document.getElementById("cyber-flag-feedback");
  if (!meta) {
    if (showFeedback && fb) {
      fb.textContent = `Unknown flag "${clean}". Format looks like FLAG{...}`;
      fb.className = "promo-feedback is-err";
    }
    return false;
  }

  const isNew = !cyberState.capturedFlags[meta.slot];
  cyberState.capturedFlags[meta.slot] = clean;
  writeJSONStorage(localStorage, CYBER_FLAGS_STORAGE_KEY, cyberState.capturedFlags);
  syncCyberScoreboardUI();

  if (fb && showFeedback) {
    fb.textContent = `CAPTURED [${meta.slot.toUpperCase()}] — ${meta.title}!`;
    fb.className = "promo-feedback is-ok";
  }
  if (isNew) {
    console.info(`%c[CTF FLAG CAPTURED]%c ${clean} (${meta.title})`, "background:#166534;color:#fff;font-weight:bold;padding:2px 6px", "color:inherit");
    showToast(`FLAG CAPTURED: ${meta.title}!`);
  }
  return true;
}
window.recordCyberFlag = recordCyberFlag;

function syncCyberScoreboardUI() {
  const count = Object.keys(cyberState.capturedFlags).length;
  const countEl = document.getElementById("cyber-flag-count");
  const headerBadge = document.getElementById("cyber-header-badge");
  if (countEl) countEl.textContent = `${count} / 8`;
  if (headerBadge) headerBadge.textContent = `${count}/8`;

  document.querySelectorAll("[data-flag-slot]").forEach((chip) => {
    const slot = chip.getAttribute("data-flag-slot");
    chip.classList.toggle("is-captured", Boolean(cyberState.capturedFlags[slot]));
  });
}

function updateCyberModeUI(mode) {
  cyberState.mode = mode;
  const isHard = mode === "hardened";

  const vulnBtn = document.getElementById("cyber-mode-vuln-btn");
  const hardBtn = document.getElementById("cyber-mode-hard-btn");
  const desc = document.getElementById("cyber-mode-desc");
  const headerBtn = document.getElementById("cyber-lab-btn");
  const dot = document.getElementById("cyber-header-dot");

  if (vulnBtn) vulnBtn.classList.toggle("active-vuln", !isHard);
  if (hardBtn) hardBtn.classList.toggle("active-hard", isHard);
  if (headerBtn) headerBtn.classList.toggle("is-hardened", isHard);
  if (dot) dot.classList.toggle("is-hard", isHard);

  if (desc) {
    desc.textContent = isHard
      ? "HARDENED SHIELD ACTIVE: Server enforces SKU prices (422), HTML escaping + CSP, HS256 HttpOnly JWTs, BOLA checks (403), parameterized SQL (?), and 429 rate limits!"
      : "VULNERABLE MODE ACTIVE: Server trusts client prices, raw innerHTML, unsigned alg:none JWTs, unowned order IDs, raw SQL concatenation, and unlimited PIN bursts!";
  }
}

async function setServerSecurityMode(nextMode) {
  try {
    const res = await fetch("./api/security/mode", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ mode: nextMode })
    });
    const data = await res.json();
    updateCyberModeUI(data.mode || nextMode);
    await loadCyberReviews();
    showToast(nextMode === "hardened" ? "Blue Team HARDENED SHIELD activated!" : "Red Team VULNERABLE MODE activated!");
  } catch (err) {
    console.warn("[CyberLab] Could not switch server mode:", err);
  }
}

// Global callback triggered when an injected XSS payload runs in Vulnerable Mode!
window.cyberCaptureXSS = function () {
  const xssFlag = "FLAG{XSS_DOM_INJECTION_PWNED}";
  console.warn("[XSS EXECUTED!] Arbitrary JavaScript ran from an unescaped product review!");
  recordCyberFlag(xssFlag);
};

async function loadCyberReviews() {
  const box = document.getElementById("cyber-reviews-box");
  if (!box) return;
  try {
    const res = await fetch("./api/reviews?productId=ks-kbd-01");
    const data = await res.json();
    const reviews = data.reviews || [];

    if (cyberState.mode === "vulnerable") {
      // INTENTIONALLY VULNERABLE DOM SINK (`innerHTML` without escaping `r.comment`)
      box.innerHTML = reviews
        .map((r) => `<div class="review-entry"><strong>${escapeHTML(r.author)}:</strong> ${r.comment}</div>`)
        .join("");
    } else {
      // HARDENED BLUE-TEAM SINK (Escapes all HTML special characters safely!)
      box.innerHTML = reviews
        .map((r) => `<div class="review-entry"><strong>${escapeHTML(r.author)}:</strong> ${escapeHTML(r.comment)}</div>`)
        .join("");
    }
  } catch (_) {
    box.textContent = "Start server.py to test live Stored XSS vs CSP.";
  }
}

function showCodeOut(id, objOrStr) {
  const el = document.getElementById(id);
  if (!el) return;
  el.hidden = false;
  el.textContent = typeof objOrStr === "string" ? objOrStr : JSON.stringify(objOrStr, null, 2);
}

function registerCyberConsoleToolkit() {
  window.cyberDebug = {
    help() {
      console.group("%cKINETIC // CYBERSEC LAB — Console Attack & Audit Toolkit", "color:#166534;font-weight:bold;font-size:13px");
      console.log("cyberDebug.decodeJWT()      -> Read & decode kinetic_jwt cookie header/payload");
      console.log("cyberDebug.forgeAdminJWT()  -> Craft unsigned alg:'none' admin JWT token");
      console.log("cyberDebug.bruteForcePin()  -> Run fast 00-49 PIN burst against /api/vip-pin");
      console.log("cyberDebug.auditHeaders()   -> Inspect live HTTP security response headers");
      console.log("cyberDebug.resetFlags()     -> Reset captured CTF flags to 0/8");
      console.groupEnd();
      return "CyberSec Console Toolkit ready!";
    },
    decodeJWT() {
      const raw = getCookie("kinetic_jwt") || cyberState.forgedBearerToken;
      if (!raw) {
        console.warn("No kinetic_jwt visible to document.cookie! (Did you login, or is HttpOnly blocking JS access in Hardened Mode?)");
        return null;
      }
      const [h, p, s] = raw.split(".");
      const decoded = {
        header: JSON.parse(b64UrlDecodeStr(h)),
        payload: JSON.parse(b64UrlDecodeStr(p)),
        signature: s || "(EMPTY — UNSIGNED!)"
      };
      console.table(decoded.payload);
      return decoded;
    },
    forgeAdminJWT() {
      const forgedHeader = b64UrlEncodeStr(JSON.stringify({ alg: "none", typ: "JWT" }));
      const forgedPayload = b64UrlEncodeStr(
        JSON.stringify({ user: "alex_shopper", role: "admin", iat: Math.floor(Date.now() / 1000) })
      );
      const forged = `${forgedHeader}.${forgedPayload}.`;
      cyberState.forgedBearerToken = forged;
      document.cookie = `kinetic_jwt=${forged}; path=/; SameSite=Lax`;
      console.warn("[Red Team] Forged alg:'none' admin JWT:", forged);
      return forged;
    },
    async bruteForcePin() {
      console.info("[Brute-Force] Testing 2-digit VIP PINs 00..49 against POST /api/vip-pin...");
      for (let i = 0; i < 50; i++) {
        const pin = String(i).padStart(2, "0");
        const res = await fetch("./api/vip-pin", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin })
        });
        const data = await res.json();
        if (res.status === 200 && data.flag) {
          recordCyberFlag(data.flag);
          showCodeOut("cyber-pin-output", { attempt: i + 1, crackedPin: pin, response: data });
          return data;
        }
        if (res.status === 429) {
          console.error(`[Blue Team Shield] HTTP 429 Rate Limit hit on attempt #${i + 1}!`, data);
          showCodeOut("cyber-pin-output", {
            blockedAtAttempt: i + 1,
            httpStatus: 429,
            retryAfterHeader: res.headers.get("Retry-After"),
            response: data
          });
          return data;
        }
      }
      return "PIN not in 00..49";
    },
    async auditHeaders() {
      const res = await fetch("./api/security/audit-headers");
      const headerRows = [];
      for (const key of [
        "content-security-policy",
        "x-frame-options",
        "x-content-type-options",
        "referrer-policy",
        "access-control-allow-origin",
        "x-powered-by"
      ]) {
        headerRows.push({ header: key, value: res.headers.get(key) || "(MISSING)" });
      }
      console.table(headerRows);
      const data = await res.json();
      if (data.flag) recordCyberFlag(data.flag);
      showCodeOut("cyber-headers-output", data);
      return data;
    },
    resetFlags() {
      cyberState.capturedFlags = {};
      localStorage.removeItem(CYBER_FLAGS_STORAGE_KEY);
      syncCyberScoreboardUI();
      return "Reset CTF scoreboard to 0 / 8.";
    }
  };
}

async function initCyberSecurityLab() {
  cyberState.capturedFlags = readJSONStorage(localStorage, CYBER_FLAGS_STORAGE_KEY, {});
  syncCyberScoreboardUI();
  registerCyberConsoleToolkit();

  // Sync current server security mode
  try {
    const res = await fetch("./api/security/mode");
    if (res.ok) {
      const data = await res.json();
      updateCyberModeUI(data.mode || "vulnerable");
    }
  } catch (_) {}

  loadCyberReviews();

  // Open / Close Cyber Lab Drawer
  document.getElementById("cyber-lab-btn").addEventListener("click", () => {
    const isOpen = document.getElementById("cyber-lab-drawer").classList.contains("is-open");
    setDrawerOpen("cyber-lab-drawer", "cyber-lab-btn", !isOpen);
  });
  document.getElementById("cyber-close-btn").addEventListener("click", () => {
    setDrawerOpen("cyber-lab-drawer", "cyber-lab-btn", false);
  });

  // Master Mode Toggle
  document.getElementById("cyber-mode-vuln-btn").addEventListener("click", () => setServerSecurityMode("vulnerable"));
  document.getElementById("cyber-mode-hard-btn").addEventListener("click", () => setServerSecurityMode("hardened"));

  // Manual Flag Submit Form
  document.getElementById("cyber-flag-form").addEventListener("submit", (e) => {
    e.preventDefault();
    const input = document.getElementById("cyber-flag-input");
    if (recordCyberFlag(input.value, true)) {
      input.value = "";
    }
  });

  // Topic 01: Quick-Tamper Cart Item to $1.00 in LocalStorage
  document.getElementById("cyber-tamper-cart-btn").addEventListener("click", () => {
    if (state.cart.length === 0) {
      addToCart("ks-kbd-01");
    }
    state.cart[0].price = 1.0;
    writeJSONStorage(localStorage, STORAGE_KEYS.CART, state.cart);
    renderCart(true);
    setDrawerOpen("cart-drawer", "cart-open-btn", true);
    document.getElementById("checkout-form").hidden = false;
    showToast("Tampered cart item to $1.00 in LocalStorage! Fill Checkout to test server.");
  });

  // Topic 02: Stored XSS Reviews
  document.getElementById("cyber-xss-prefill-btn").addEventListener("click", () => {
    document.getElementById("cyber-xss-input").value = '<img src="x" onerror="window.cyberCaptureXSS()"> Great keyboard!';
  });

  document.getElementById("cyber-xss-post-btn").addEventListener("click", async () => {
    const input = document.getElementById("cyber-xss-input");
    const comment = input.value.trim();
    if (!comment) return;
    await fetch("./api/reviews", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ productId: "ks-kbd-01", author: "red_team", comment })
    });
    input.value = "";
    await loadCyberReviews();
  });

  // Topic 03: JWT Login, Forgery & Admin Vault
  document.getElementById("cyber-jwt-login-btn").addEventListener("click", async () => {
    cyberState.forgedBearerToken = null;
    const res = await fetch("./api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ username: "alex_shopper" })
    });
    const data = await res.json();
    showCodeOut("cyber-jwt-output", data);
    showToast(data.httpOnlyCookie ? "Logged in (HttpOnly JWT set)" : "Logged in (inspect kinetic_jwt cookie!)");
  });

  document.getElementById("cyber-jwt-forge-btn").addEventListener("click", () => {
    const forged = window.cyberDebug.forgeAdminJWT();
    showCodeOut("cyber-jwt-output", {
      action: "FORGED_ADMIN_JWT",
      header: { alg: "none", typ: "JWT" },
      payload: { user: "alex_shopper", role: "admin" },
      token: forged,
      nextStep: "Click '3. Open Admin Vault' to send this forged token!"
    });
    showToast("Forged alg:'none' admin JWT!");
  });

  document.getElementById("cyber-jwt-vault-btn").addEventListener("click", async () => {
    const headers = {};
    if (cyberState.forgedBearerToken) {
      headers.Authorization = `Bearer ${cyberState.forgedBearerToken}`;
    }
    const res = await fetch("./api/admin/vault", { headers });
    const data = await res.json();
    updateNetworkPill(`GET ${res.status} VAULT`, res.ok);
    if (data.flag) recordCyberFlag(data.flag);
    showCodeOut("cyber-jwt-output", { httpStatus: res.status, ...data });
  });

  // Topic 04: IDOR Order Lookup
  document.getElementById("cyber-idor-btn").addEventListener("click", async () => {
    const id = document.getElementById("cyber-idor-input").value.trim() || "1004";
    const res = await fetch(`./api/orders/${encodeURIComponent(id)}`);
    const data = await res.json();
    updateNetworkPill(`GET ${res.status} ORDER`, res.ok);
    const rawStr = JSON.stringify(data);
    if (rawStr.includes("FLAG{IDOR_BOLA_ORDER_LEAKED}")) {
      recordCyberFlag("FLAG{IDOR_BOLA_ORDER_LEAKED}");
    }
    showCodeOut("cyber-idor-output", { httpStatus: res.status, ...data });
  });

  // Topic 05: SQL Injection Warehouse Search
  document.getElementById("cyber-sqli-prefill-btn").addEventListener("click", () => {
    document.getElementById("cyber-sqli-input").value = "' OR 1=1 --";
  });

  document.getElementById("cyber-sqli-btn").addEventListener("click", async () => {
    const q = document.getElementById("cyber-sqli-input").value;
    const res = await fetch(`./api/warehouse/search?q=${encodeURIComponent(q)}`);
    const data = await res.json();
    updateNetworkPill(`GET ${res.status} SQL`, res.ok);
    if (JSON.stringify(data).includes("FLAG{SQLI_PARAMETERIZE_QUERIES}")) {
      recordCyberFlag("FLAG{SQLI_PARAMETERIZE_QUERIES}");
    }
    showCodeOut("cyber-sqli-output", { httpStatus: res.status, ...data });
  });

  // Topic 06: 50-PIN Brute-Force Burst vs 429 Rate Limit
  document.getElementById("cyber-pin-burst-btn").addEventListener("click", () => {
    window.cyberDebug.bruteForcePin();
  });

  // Topic 08: HTTP Security Headers & CORS Audit
  document.getElementById("cyber-headers-btn").addEventListener("click", () => {
    window.cyberDebug.auditHeaders();
  });
}

document.addEventListener("DOMContentLoaded", initStorefront);
