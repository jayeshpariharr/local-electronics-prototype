/**
 * Cellio Consumer — Native Environment & Shared Backend Integration
 *
 * Modes: demo | development | staging | production
 * Rule: Live modes (development/staging/production) NEVER silently fall back to fake demo data.
 * Integrates directly into existing PDP (#detailShopsAnchor), Find My Phone modal (#reqModal),
 * and Search discovery — ZERO floating prototype panels.
 */
(function () {
  const qs = new URLSearchParams(window.location.search);
  const envFromUrl = qs.get('env');
  if (envFromUrl && ['demo', 'development', 'staging', 'production'].includes(envFromUrl)) {
    try { localStorage.setItem('cellio_env', envFromUrl); } catch { /* ignore */ }
  }

  const ENV_DEFAULTS = {
    demo: '',
    development: 'http://localhost:4000/api/v1',
    staging: 'https://staging-api.cellio.example/api/v1',
    production: 'https://api.cellio.example/api/v1',
  };

  function getEnv() {
    try {
      const saved = localStorage.getItem('cellio_env');
      if (saved && Object.prototype.hasOwnProperty.call(ENV_DEFAULTS, saved)) return saved;
    } catch { /* ignore */ }
    return (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') ? 'development' : 'demo';
  }

  function getApiBase() {
    try {
      const custom = localStorage.getItem('cellio_api_base');
      if (custom) return custom.replace(/\/$/, '');
    } catch { /* ignore */ }
    return ENV_DEFAULTS[getEnv()] || '';
  }

  const ENV = getEnv();
  const API_BASE = getApiBase();
  const isLiveMode = ENV !== 'demo' && Boolean(API_BASE);
  let sessionToken = null;
  try { sessionToken = localStorage.getItem('cellio_consumer_token'); } catch { /* ignore */ }

  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const inr = (paise) => `₹${Math.round((Number(paise) || 0) / 100).toLocaleString('en-IN')}`;

  async function apiRequest(path, { method = 'GET', body, headers } = {}) {
    if (!API_BASE) throw new Error('API URL not configured for current environment.');
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 5000);
    try {
      const res = await fetch(`${API_BASE}${path}`, {
        method,
        signal: ctrl.signal,
        headers: {
          'Content-Type': 'application/json',
          ...(sessionToken ? { Authorization: `Bearer ${sessionToken}` } : {}),
          ...(headers || {}),
        },
        ...(body !== undefined ? { body: JSON.stringify(body) } : {}),
      });
      const json = await res.json().catch(() => ({ ok: false, error: 'Invalid server response' }));
      if (!res.ok || !json.ok) {
        const err = new Error(json.error || `HTTP ${res.status}`);
        err.status = res.status;
        throw err;
      }
      return json.data;
    } finally {
      clearTimeout(timer);
    }
  }

  function renderErrorState(container, message, onRetry) {
    container.innerHTML = `
      <div class="rounded-2xl border border-[#FECACA] bg-[#FEF2F2] p-4 text-xs text-[#991B1B] flex flex-wrap items-center justify-between gap-3">
        <div><strong>Could not reach Cellio server.</strong> ${esc(message)}</div>
        <button type="button" data-cellio-retry class="px-3 py-1.5 rounded-lg bg-[#C93636] text-white font-bold cursor-pointer">Retry</button>
      </div>
    `;
    container.querySelector('[data-cellio-retry]')?.addEventListener('click', onRetry);
  }

  // Dynamically map ANY consumer product title to a canonical backend product ID when available
  let canonicalCache = null;
  async function findCanonicalProductForTitle(title) {
    if (!isLiveMode) return null;
    if (!canonicalCache) {
      try {
        canonicalCache = await apiRequest('/b2c/listings?grouped=true');
      } catch {
        return null;
      }
    }
    const norm = String(title || '').toLowerCase();
    return canonicalCache.find((c) => norm.includes(String(c.modelName || '').toLowerCase())) || null;
  }

  // 1. INTEGRATE CONSOLIDATED MULTI-SELLER OFFERS INSIDE ACTUAL PDP (#detailShopsAnchor)
  async function enhanceProductDetailOffers(title) {
    // New Multi-Merchant Shopping Experience (multi-merchant-pdp.js) owns #detailShopsAnchor cleanly.
    if (window.CellioMultiMerchant) return;
    const hostId = 'cellioLiveOffersBlock';
    const anchor = document.getElementById('detailShopsAnchor');
    if (!anchor || !isLiveMode) return;
    let block = document.getElementById(hostId);
    if (!block) {
      block = document.createElement('div');
      block.id = hostId;
      block.className = 'space-y-3';
      const list = document.getElementById('detailShopsList');
      anchor.insertBefore(block, list);
    }

    const match = await findCanonicalProductForTitle(title);
    if (!match) {
      block.innerHTML = '';
      return;
    }

    const load = async (sort = 'best_value') => {
      try {
        const data = await apiRequest(`/b2c/products/${encodeURIComponent(match.productId)}/offers?sort=${encodeURIComponent(sort)}`);
        const s = data.summaries || {};
        const cards = [
          ['Best Value', s.bestValue, 'border-[#1458DD] bg-[#EFF5FF]', 'best_value'],
          ['Lowest Total Price', s.lowestTotalPrice, 'border-[#16865B] bg-[#ECFDF5]', 'lowest_price'],
          ['Fastest Delivery', s.fastestDelivery, 'border-[#FFB800] bg-[#FFF3D1]', 'fastest_delivery'],
        ].filter(([, o]) => o);

        block.innerHTML = `
          <div class="rounded-2xl bg-white border border-[#E2E8F0] p-4 space-y-3">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div>
                <div class="text-sm font-extrabold text-[#172033]">${esc(match.brand)} ${esc(match.modelName)} — ${esc(data.totalOffers)} Seller Offers Consolidated</div>
                <div class="text-xs text-[#64748B]">Compare verified local offers before reserving. Sponsored promotions stay separate.</div>
              </div>
              <select data-offer-sort class="h-9 px-2.5 rounded-xl border border-[#CBD5E1] text-xs font-bold bg-white">
                <option value="best_value" ${sort === 'best_value' ? 'selected' : ''}>Sort: Best Value</option>
                <option value="lowest_price" ${sort === 'lowest_price' ? 'selected' : ''}>Sort: Lowest Total Price</option>
                <option value="fastest_delivery" ${sort === 'fastest_delivery' ? 'selected' : ''}>Sort: Fastest Delivery</option>
                <option value="nearest" ${sort === 'nearest' ? 'selected' : ''}>Sort: Nearest</option>
              </select>
            </div>
            <div class="grid sm:grid-cols-3 gap-2.5">
              ${cards.map(([lbl, o, cls, mode]) => `
                <div class="rounded-2xl border-2 ${cls} p-3 space-y-1 text-xs">
                  <div class="text-[10px] font-extrabold uppercase text-[#172033]">${esc(lbl)}</div>
                  <div class="text-lg font-extrabold text-[#172033] tabular-nums">${inr(o.totalPayablePaise)}</div>
                  <div class="text-[#334155]">~${esc(o.deliveryEtaMins)} min • ${esc(o.distanceKm)} km</div>
                  <div class="font-semibold text-[#475569] truncate">${esc(o.sellerLabel)}</div>
                  <button type="button" data-pdp-buy="${esc(mode)}" class="w-full mt-1 h-9 rounded-xl bg-[#1458DD] hover:bg-[#103FA3] text-white font-extrabold cursor-pointer">Buy Now &amp; Reserve</button>
                </div>
              `).join('')}
            </div>
            <div data-pdp-buy-msg class="hidden rounded-xl px-3 py-2 text-xs font-bold"></div>
            <details class="rounded-xl border border-[#E2E8F0] p-3 text-xs">
              <summary class="font-extrabold text-[#172033] cursor-pointer">View all ${esc(data.totalOffers)} offers</summary>
              <div class="mt-2 max-h-64 overflow-y-auto divide-y divide-[#F1F5F9]">
                ${data.offers.map((o, i) => `
                  <div class="py-2 flex flex-wrap items-center justify-between gap-2">
                    <div><strong>#${i + 1} ${esc(o.sellerLabel)}</strong> <span class="text-[#64748B]">• ${esc(o.localityId)}</span></div>
                    <div class="font-bold tabular-nums">${inr(o.totalPayablePaise)} • ${esc(o.deliveryEtaMins)} min • Score ${esc(o.rankScore)}</div>
                  </div>
                `).join('')}
              </div>
            </details>
          </div>
        `;

        block.querySelector('[data-offer-sort]')?.addEventListener('change', (e) => load(e.target.value));
        block.querySelectorAll('[data-pdp-buy]').forEach((btn) => {
          btn.addEventListener('click', async () => {
            const msgEl = block.querySelector('[data-pdp-buy-msg]');
            msgEl.classList.remove('hidden');
            try {
              if (!sessionToken) {
                const login = await apiRequest('/auth/login', {
                  method: 'POST',
                  body: { email: 'buyer@cellio.demo', password: 'CellioDemo!2026' },
                });
                sessionToken = login.token;
                try { localStorage.setItem('cellio_consumer_token', sessionToken); } catch { /* ignore */ }
              }
              const res = await apiRequest('/b2c/buy-now', {
                method: 'POST',
                headers: { 'Idempotency-Key': `pdp-${match.productId}-${Date.now()}` },
                body: { productId: match.productId, preference: btn.dataset.pdpBuy },
              });
              msgEl.className = 'rounded-xl px-3 py-2 text-xs font-bold bg-[#ECFDF5] border border-[#6EE7B7] text-[#16865B]';
              msgEl.textContent = `Confirmed reservation ${res.reservation.code} at ${inr(res.reservation.lockedPricePaise)} with ${res.recommendedOffer.sellerLabel}.`;
            } catch (err) {
              msgEl.className = 'rounded-xl px-3 py-2 text-xs font-bold bg-[#FEF2F2] border border-[#FECACA] text-[#991B1B]';
              msgEl.textContent = `Reservation failed: ${err.message}. Please retry.`;
            }
          });
        });
      } catch (err) {
        renderErrorState(block, err.message, () => load(sort));
      }
    };

    await load('best_value');
  }

  // 2. HOOK EXISTING PRODUCT DETAIL OPENER WITHOUT BREAKING EXISTING DEMO FLOW
  function patchOpenDetail() {
    if (typeof window.openDetail !== 'function') return;
    const orig = window.openDetail;
    window.openDetail = function (kind, id) {
      orig(kind, id);
      if (isLiveMode) {
        setTimeout(() => {
          const title = document.getElementById('detailName')?.textContent || document.querySelector('#viewDetail h1')?.textContent || '';
          enhanceProductDetailOffers(title);
        }, 40);
      }
    };
  }

  // 3. HOOK EXISTING "FIND MY PHONE" MODAL (#reqForm) -> /api/v1/b2c/find-it-for-me
  function patchRequestModal() {
    const form = document.getElementById('reqForm');
    if (!form || !isLiveMode) return;
    form.addEventListener('submit', async (e) => {
      const model = document.getElementById('reqModel')?.value.trim();
      const notes = document.getElementById('reqNotes')?.value.trim();
      if (!model) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      const errEl = document.getElementById('reqErr');
      const msgEl = document.getElementById('reqMsg');
      errEl?.classList.add('hidden');
      msgEl?.classList.add('hidden');
      try {
        if (!sessionToken) {
          const login = await apiRequest('/auth/login', {
            method: 'POST',
            body: { email: 'buyer@cellio.demo', password: 'CellioDemo!2026' },
          });
          sessionToken = login.token;
        }
        const created = await apiRequest('/b2c/find-it-for-me', {
          method: 'POST',
          body: {
            productQuery: notes ? `${model} (${notes})` : model,
            localityId: document.getElementById('zoneSelect')?.value || 'gunjan',
            urgency: /urgent|today/i.test(notes || '') ? 'urgent_1h' : 'same_day',
          },
        });
        if (msgEl) {
          msgEl.textContent = `Request ${created.id} sent to nearby verified shops.`;
          msgEl.classList.remove('hidden');
        }
      } catch (err) {
        if (errEl) {
          errEl.textContent = `Could not submit request: ${err.message}. Your details are preserved — please retry.`;
          errEl.classList.remove('hidden');
        }
      }
    }, true);
  }

  window.CellioRuntime = { env: ENV, apiBase: API_BASE, isLiveMode, apiRequest };

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => { patchOpenDetail(); patchRequestModal(); });
  } else {
    patchOpenDetail();
    patchRequestModal();
  }
})();
