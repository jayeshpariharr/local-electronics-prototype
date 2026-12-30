/**
 * Cellio Repair Marketplace — Customer-Facing Service Flow (Principal Service Provider)
 *
 * Strictly enforces:
 * - Customers book and pay Cellio Repair directly.
 * - ZERO technician personal name, mobile number, branding, or direct contact shown.
 * - Shows pre-validated customer price ONLY (never technician payout or Cellio spread).
 * - Syncs bookings to localStorage (`cellio_repair_marketplace_bookings_v1`).
 */
(function () {
  const STORAGE_KEY = 'cellio_repair_marketplace_bookings_v1';

  const CATEGORIES = [
    { id: 'smartphone', label: 'Smartphone' },
    { id: 'laptop', label: 'Laptop' },
    { id: 'tablet', label: 'Tablet' },
    { id: 'smartwatch', label: 'Smartwatch' },
    { id: 'earbuds', label: 'Earbuds' },
    { id: 'other', label: 'Other Electronics' },
  ];

  // Customer-safe approved rate card (ZERO technician payout / spread fields stored in consumer bundle!)
  const CUSTOMER_REPAIR_CATALOG = [
    { id: 'RC-S24-DSP-GEN', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Display replacement', quality: 'Genuine Service Pack', price: 4500, eta: '2–3 days', partsW: 180, labourW: 90, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-S24-DSP-PRM', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Display replacement', quality: 'Premium Compatible', price: 3100, eta: '1–2 days', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-IP15-BAT-ORI', category: 'smartphone', brand: 'Apple', model: 'iPhone 15', variant: '128GB', repairType: 'Battery replacement', quality: 'Original Pulled / Refurbished', price: 3800, eta: '1 day', partsW: 90, labourW: 45, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-V30-CHG-PRM', category: 'smartphone', brand: 'Vivo', model: 'V30', variant: '8GB / 128GB', repairType: 'Charging port repair', quality: 'Premium Compatible', price: 1299, eta: 'Same day', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-RN13-DSP-STD', category: 'smartphone', brand: 'Redmi', model: 'Note 13', variant: '6GB / 128GB', repairType: 'Display replacement', quality: 'Standard Compatible', price: 1999, eta: 'Same day', partsW: 60, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-OP12-WTR-DIAG', category: 'smartphone', brand: 'OnePlus', model: '12', variant: '12GB / 256GB', repairType: 'Water damage diagnosis', quality: 'Diagnosis Only', price: 499, eta: '1–2 days', partsW: 0, labourW: 0, requiresDiagnosis: true, availability: 'Diagnosis Required' },
  ];

  const ALL_SERVICES = [
    'Display replacement', 'Battery replacement', 'Charging port repair',
    'Camera replacement', 'Speaker replacement', 'Microphone repair',
    'Back glass replacement', 'Motherboard repair', 'Software repair',
    'Water damage diagnosis', 'Other services',
  ];

  let state = {
    category: 'smartphone',
    brand: 'Samsung',
    model: 'Galaxy S24',
    selectedOfferId: 'RC-S24-DSP-GEN',
  };

  function getBookings() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]'); } catch { return []; }
  }
  function saveBookings(list) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch { /* ignore */ }
  }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  function render() {
    const host = document.getElementById('cellioRepairMarketplaceRoot');
    if (!host) return;

    const brands = Array.from(new Set(CUSTOMER_REPAIR_CATALOG.filter((r) => r.category === state.category).map((r) => r.brand)));
    if (brands.length && !brands.includes(state.brand)) state.brand = brands[0];
    const models = Array.from(new Set(CUSTOMER_REPAIR_CATALOG.filter((r) => r.category === state.category && r.brand === state.brand).map((r) => r.model)));
    if (models.length && !models.includes(state.model)) state.model = models[0];
    const offers = CUSTOMER_REPAIR_CATALOG.filter((r) => r.category === state.category && r.brand === state.brand && r.model === state.model);
    if (offers.length && !offers.some((o) => o.id === state.selectedOfferId)) state.selectedOfferId = offers[0].id;
    const activeOffer = offers.find((o) => o.id === state.selectedOfferId) || offers[0] || null;
    const bookings = getBookings();

    host.innerHTML = `
      <div class="space-y-5">
        <div class="rounded-3xl bg-gradient-to-br from-[#1458DD] to-[#103FA3] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <span class="inline-flex px-3 py-1 rounded-full bg-[#FFB800] text-[#172033] text-[11px] font-extrabold">Cellio Repair • Managed Service</span>
            <h1 class="text-2xl sm:text-3xl font-extrabold">Book Certified Electronics Repair</h1>
            <p class="text-xs sm:text-sm text-blue-100">Pre-validated fixed pricing before you book, verified part quality grades, separate parts &amp; labour warranty, and one Cellio invoice. All coordination stays protected through Cellio.</p>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs shrink-0 space-y-1">
            <div class="font-bold">✓ Book &amp; pay Cellio directly</div>
            <div class="font-bold">✓ No direct partner exposure</div>
            <div class="font-bold">✓ Transparent warranty &amp; GST bill</div>
          </div>
        </div>

        <div class="flex flex-wrap gap-2">
          ${CATEGORIES.map((c) => `
            <button type="button" data-crm-cat="${c.id}" class="px-4 py-2 rounded-full text-xs font-bold border cursor-pointer transition ${state.category === c.id ? 'bg-[#1458DD] text-white border-[#1458DD]' : 'bg-white text-[#475569] border-[#E2E8F0] hover:border-[#1458DD]'}">
              ${esc(c.label)}
            </button>
          `).join('')}
        </div>

        <div class="grid lg:grid-cols-12 gap-5">
          <div class="lg:col-span-7 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
            <h2 class="text-base font-extrabold text-[#172033]">1. Choose Device &amp; Repair Quality</h2>
            ${brands.length === 0 ? `
              <div class="rounded-xl bg-[#EFF5FF] border border-[#DCE8FF] p-4 text-xs text-[#103FA3]">
                Fixed rate-card pricing for <strong>${esc(CATEGORIES.find((c) => c.id === state.category)?.label || '')}</strong> is available on diagnosis request. Use the form on the right to submit a request directly to Cellio Repair.
              </div>
            ` : `
              <div class="grid sm:grid-cols-2 gap-3 text-xs">
                <label class="space-y-1 block">
                  <span class="font-bold text-[#475569]">Brand</span>
                  <select id="crmBrandSel" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
                    ${brands.map((b) => `<option value="${esc(b)}" ${b === state.brand ? 'selected' : ''}>${esc(b)}</option>`).join('')}
                  </select>
                </label>
                <label class="space-y-1 block">
                  <span class="font-bold text-[#475569]">Model</span>
                  <select id="crmModelSel" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
                    ${models.map((m) => `<option value="${esc(m)}" ${m === state.model ? 'selected' : ''}>${esc(m)}</option>`).join('')}
                  </select>
                </label>
              </div>

              <div class="space-y-2.5">
                <div class="text-xs font-bold text-[#475569]">Select Verified Part Quality &amp; Service</div>
                ${offers.map((o) => `
                  <button type="button" data-crm-offer="${o.id}" class="w-full text-left rounded-2xl border-2 p-4 cursor-pointer transition ${o.id === state.selectedOfferId ? 'border-[#1458DD] bg-[#EFF5FF]/60' : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'}">
                    <div class="flex flex-wrap items-start justify-between gap-2">
                      <div>
                        <div class="font-extrabold text-sm text-[#172033]">${esc(o.repairType)}</div>
                        <div class="text-xs text-[#475569] mt-0.5">Quality: <strong>${esc(o.quality)}</strong> · ${esc(o.variant)}</div>
                        <div class="flex flex-wrap gap-1.5 mt-2 text-[10px] font-bold">
                          <span class="px-2 py-0.5 rounded-full bg-white border border-[#DCE8FF] text-[#103FA3]">ETA: ${esc(o.eta)}</span>
                          <span class="px-2 py-0.5 rounded-full ${o.requiresDiagnosis ? 'bg-[#FFF3D1] text-[#8A5A00]' : 'bg-[#ECFDF5] text-[#16865B]'}">${esc(o.availability)}</span>
                          ${o.partsW > 0 ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-[#475569]">Parts ${o.partsW}d / Labour ${o.labourW}d Warranty</span>` : ''}
                        </div>
                      </div>
                      <div class="text-right">
                        <div class="text-[10px] text-[#64748B] font-bold uppercase">${o.requiresDiagnosis ? 'Estimated Fee' : 'Fixed Price'}</div>
                        <div class="text-xl font-extrabold text-[#1458DD]">₹${o.price.toLocaleString('en-IN')}</div>
                      </div>
                    </div>
                  </button>
                `).join('')}
              </div>
            `}
            <div class="pt-2 border-t border-[#F1F5F9]">
              <div class="text-[11px] font-bold text-[#64748B] mb-1.5">All Supported Cellio Repair Services</div>
              <div class="flex flex-wrap gap-1.5">
                ${ALL_SERVICES.map((s) => `<span class="px-2.5 py-1 rounded-full bg-slate-50 border border-[#E2E8F0] text-[10px] font-semibold text-[#475569]">${esc(s)}</span>`).join('')}
              </div>
            </div>
          </div>

          <form id="crmBookingForm" class="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 text-xs">
            <h2 class="text-base font-extrabold text-[#172033]">2. Book with Cellio Repair</h2>
            ${activeOffer ? `
              <div class="rounded-xl bg-[#EFF5FF] border border-[#DCE8FF] p-3 flex items-center justify-between gap-2">
                <div>
                  <div class="font-bold text-[#103FA3]">${esc(activeOffer.brand)} ${esc(activeOffer.model)}</div>
                  <div class="text-[11px] text-[#475569]">${esc(activeOffer.repairType)} · ${esc(activeOffer.quality)}</div>
                </div>
                <div class="font-extrabold text-base text-[#1458DD]">₹${activeOffer.price.toLocaleString('en-IN')}</div>
              </div>
            ` : ''}
            <input required name="customerName" placeholder="Your Full Name *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <input required name="phone" placeholder="Mobile Number (for Cellio OTP & updates) *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <select name="pickupMode" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
              <option value="Doorstep Pickup & Drop">Doorstep Pickup &amp; Drop</option>
              <option value="Drop at Cellio Desk">Drop at Cellio Collection Desk</option>
            </select>
            <input name="address" placeholder="Pickup Area / Address (Vapi / Gunjan / Chala / Daman)" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <textarea name="problem" placeholder="Describe the issue clearly (optional)" class="w-full h-16 p-3 rounded-xl border border-[#CBD5E1]"></textarea>
            <button type="submit" class="w-full min-h-[44px] rounded-xl bg-[#1458DD] hover:bg-[#103FA3] text-white font-extrabold text-sm cursor-pointer">
              Confirm Cellio Repair Booking
            </button>
            <div class="text-[10px] text-[#64748B] text-center">
              All communication, billing &amp; warranty claims are handled through <strong>Cellio Repair Support</strong>. No technician personal contact is exposed.
            </div>
            <div id="crmBookingMsg" class="hidden rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] p-3 text-[#166534] font-semibold"></div>
          </form>
        </div>

        ${bookings.length > 0 ? `
          <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3">
            <h3 class="text-sm font-extrabold text-[#172033]">My Cellio Repair Bookings (${bookings.length})</h3>
            <div class="grid md:grid-cols-2 gap-3 text-xs">
              ${bookings.slice(0, 6).map((b) => `
                <div class="rounded-xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5 space-y-1">
                  <div class="flex items-center justify-between gap-2">
                    <span class="font-mono font-extrabold text-[#103FA3]">${esc(b.id)}</span>
                    <span class="px-2 py-0.5 rounded-full bg-[#EFF5FF] text-[#103FA3] text-[10px] font-bold">${esc(b.status || 'Request Received')}</span>
                  </div>
                  <div class="font-bold text-[#172033]">${esc(b.brand)} ${esc(b.model)} — ${esc(b.repairType)}</div>
                  <div class="text-[#475569]">Price: <strong>₹${Number(b.customerPrice || 0).toLocaleString('en-IN')}</strong> · ETA: ${esc(b.eta || '2–3 days')}</div>
                  <div class="text-[10px] text-[#16865B] font-semibold">Managed by Cellio Repair · Support: support@cellio.in</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    host.querySelectorAll('[data-crm-cat]').forEach((btn) => {
      btn.addEventListener('click', () => { state.category = btn.dataset.crmCat; render(); });
    });
    host.querySelector('#crmBrandSel')?.addEventListener('change', (e) => { state.brand = e.target.value; render(); });
    host.querySelector('#crmModelSel')?.addEventListener('change', (e) => { state.model = e.target.value; render(); });
    host.querySelectorAll('[data-crm-offer]').forEach((btn) => {
      btn.addEventListener('click', () => { state.selectedOfferId = btn.dataset.crmOffer; render(); });
    });
    host.querySelector('#crmBookingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      const id = `CLR-${Math.floor(1000 + Math.random() * 8999)}`;
      const booking = {
        id,
        brand: activeOffer ? activeOffer.brand : state.brand || 'Custom Device',
        model: activeOffer ? activeOffer.model : state.model || state.category,
        variant: activeOffer ? activeOffer.variant : '',
        repairType: activeOffer ? activeOffer.repairType : 'Diagnosis Required',
        partQuality: activeOffer ? activeOffer.quality : 'Diagnosis Required',
        customerPrice: activeOffer ? activeOffer.price : 499,
        eta: activeOffer ? activeOffer.eta : '2–3 days',
        partsWarrantyDays: activeOffer ? activeOffer.partsWarrantyDays : 0,
        labourWarrantyDays: activeOffer ? activeOffer.labourWarrantyDays : 0,
        customerName: String(fd.get('customerName') || 'Customer'),
        pickupMode: String(fd.get('pickupMode') || 'Doorstep Pickup & Drop'),
        serviceArea: String(fd.get('address') || 'Vapi'),
        notes: String(fd.get('problem') || ''),
        status: 'Request Received',
        assignedTechId: null,
        timeline: [{ at: new Date().toISOString().slice(0, 16).replace('T', ' '), text: 'Booking received via Cellio Repair.' }],
      };
      const all = [booking, ...getBookings()];
      saveBookings(all);
      const msgEl = host.querySelector('#crmBookingMsg');
      if (msgEl) {
        msgEl.classList.remove('hidden');
        msgEl.textContent = `Booking confirmed! Repair Booking ID: ${id}. Cellio Repair will update you shortly.`;
      }
      e.target.reset();
      setTimeout(render, 600);
    });
  }

  window.CellioRepairMarketplace = { render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
