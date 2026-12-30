/**
 * Cellio Repair Marketplace — Customer-Facing Service Flow (Principal Service Provider)
 *
 * Step-by-step UX:
 *   1. Select Category → Brand → Model
 *   2. Select What Needs Repair (Display, Back Panel, Battery, Port, Camera, etc.) — NO price dumped upfront!
 *   3. Choose Verified Part Quality & view pre-validated Fixed Price (or honest Diagnosis/Quote Required)
 *   4. Book with Cellio Repair (ZERO technician personal name, phone, branding, or payout exposed)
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

  // Clean selectable catalog of everything that can be repaired on a phone/device
  const REPAIR_SERVICES = [
    { id: 'Display replacement', title: 'Display / Screen', sub: 'Cracked glass, touch, lines, blank screen', icon: '📱' },
    { id: 'Back glass replacement', title: 'Back Glass / Panel', sub: 'Broken back panel, housing or frame', icon: '🔲' },
    { id: 'Battery replacement', title: 'Battery', sub: 'Fast drain, swollen or dead battery', icon: '🔋' },
    { id: 'Charging port repair', title: 'Charging Port', sub: 'Not charging, loose USB-C / Lightning', icon: '🔌' },
    { id: 'Camera replacement', title: 'Camera / Lens', sub: 'Blur, crack lens, OIS or focus issue', icon: '📷' },
    { id: 'Speaker replacement', title: 'Speaker / Earpiece', sub: 'Low sound, crackling or no call audio', icon: '🔊' },
    { id: 'Microphone repair', title: 'Microphone', sub: 'Voice not audible on calls or videos', icon: '🎙️' },
    { id: 'Motherboard repair', title: 'Motherboard / IC', sub: 'Dead phone, boot issue, short circuit', icon: '🧩' },
    { id: 'Software repair', title: 'Software / OS', sub: 'Hang, bootloop, flashing or update fix', icon: '⚙️' },
    { id: 'Water damage diagnosis', title: 'Water Damage', sub: 'Liquid spill check & corrosion clean', icon: '💧' },
    { id: 'Buttons & Sensors', title: 'Buttons / SIM / Sensor', sub: 'Power, volume key, fingerprint, tray', icon: '🎛️' },
    { id: 'Other services', title: 'Other Issue', sub: 'Describe any custom repair problem', icon: '🛠️' },
  ];

  // Pre-validated Customer-Safe Fixed Rate Cards (ZERO technician payout / spread bundled here!)
  const CUSTOMER_REPAIR_CATALOG = [
    { id: 'RC-S24-DSP-GEN', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Display replacement', quality: 'Genuine Service Pack', price: 4500, eta: '2–3 days', partsW: 180, labourW: 90, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-S24-DSP-PRM', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Display replacement', quality: 'Premium Compatible', price: 3100, eta: '1–2 days', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-S24-BAT-GEN', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Battery replacement', quality: 'Genuine Service Pack', price: 2499, eta: 'Same day', partsW: 180, labourW: 90, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-S24-BCK-ORI', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Back glass replacement', quality: 'Original Pulled / Refurbished', price: 1899, eta: '1 day', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-S24-BCK-PRM', category: 'smartphone', brand: 'Samsung', model: 'Galaxy S24', variant: '8GB / 256GB', repairType: 'Back glass replacement', quality: 'Premium Compatible', price: 1199, eta: 'Same day', partsW: 60, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-IP15-BAT-ORI', category: 'smartphone', brand: 'Apple', model: 'iPhone 15', variant: '128GB', repairType: 'Battery replacement', quality: 'Original Pulled / Refurbished', price: 3800, eta: '1 day', partsW: 90, labourW: 45, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-IP15-DSP-PRM', category: 'smartphone', brand: 'Apple', model: 'iPhone 15', variant: '128GB', repairType: 'Display replacement', quality: 'Premium Compatible', price: 6999, eta: '1–2 days', partsW: 90, labourW: 45, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-IP15-BCK-PRM', category: 'smartphone', brand: 'Apple', model: 'iPhone 15', variant: '128GB', repairType: 'Back glass replacement', quality: 'Premium Compatible', price: 3499, eta: '1–2 days', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-V30-CHG-PRM', category: 'smartphone', brand: 'Vivo', model: 'V30', variant: '8GB / 128GB', repairType: 'Charging port repair', quality: 'Premium Compatible', price: 1299, eta: 'Same day', partsW: 90, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-RN13-DSP-STD', category: 'smartphone', brand: 'Redmi', model: 'Note 13', variant: '6GB / 128GB', repairType: 'Display replacement', quality: 'Standard Compatible', price: 1999, eta: 'Same day', partsW: 60, labourW: 30, requiresDiagnosis: false, availability: 'Confirmed' },
    { id: 'RC-OP12-WTR-DIAG', category: 'smartphone', brand: 'OnePlus', model: '12', variant: '12GB / 256GB', repairType: 'Water damage diagnosis', quality: 'Diagnosis Only', price: 499, eta: '1–2 days', partsW: 0, labourW: 0, requiresDiagnosis: true, availability: 'Diagnosis Required' },
  ];

  // Rich brand/model picker so customers don't feel stuck on only 1 model
  const DEVICE_MODELS_BY_BRAND = {
    Samsung: ['Galaxy S24', 'Galaxy S23', 'Galaxy S24 Ultra', 'Galaxy A55', 'Galaxy A35', 'Galaxy M35'],
    Apple: ['iPhone 15', 'iPhone 15 Pro', 'iPhone 14', 'iPhone 13', 'iPhone 16'],
    Vivo: ['V30', 'V30 Pro', 'V29', 'T3 5G', 'Y200'],
    OnePlus: ['12', '12R', 'Nord CE 4', 'Nord 4', '11R'],
    Redmi: ['Note 13', 'Note 13 Pro', 'Note 14', '13C 5G'],
    Google: ['Pixel 8', 'Pixel 8a', 'Pixel 9'],
    Motorola: ['Edge 50 Pro', 'G85 5G', 'G86 Power'],
  };

  let state = {
    category: 'smartphone',
    brand: 'Samsung',
    model: 'Galaxy S24',
    repairType: '', // Empty by default so user CHOOSES what to repair BEFORE seeing prices!
    selectedOfferId: '',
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

    const brands = Object.keys(DEVICE_MODELS_BY_BRAND);
    if (!brands.includes(state.brand)) state.brand = brands[0];
    const models = DEVICE_MODELS_BY_BRAND[state.brand] || [];
    if (models.length && !models.includes(state.model)) state.model = models[0];

    // Offers ONLY for the selected Brand + Model + Repair Problem
    const matchingOffers = state.repairType
      ? CUSTOMER_REPAIR_CATALOG.filter(
          (r) => r.category === state.category && r.brand === state.brand && r.model === state.model && r.repairType === state.repairType
        )
      : [];

    if (matchingOffers.length && !matchingOffers.some((o) => o.id === state.selectedOfferId)) {
      state.selectedOfferId = matchingOffers[0].id;
    } else if (!matchingOffers.length) {
      state.selectedOfferId = '';
    }
    const activeOffer = matchingOffers.find((o) => o.id === state.selectedOfferId) || null;
    const selectedServiceMeta = REPAIR_SERVICES.find((s) => s.id === state.repairType) || null;
    const bookings = getBookings();

    host.innerHTML = `
      <div class="space-y-5">
        <div class="rounded-3xl bg-gradient-to-br from-[#1458DD] to-[#103FA3] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <span class="inline-flex px-3 py-1 rounded-full bg-[#FFB800] text-[#172033] text-[11px] font-extrabold">Cellio Repair • Managed Service</span>
            <h1 class="text-2xl sm:text-3xl font-extrabold">What needs repair today?</h1>
            <p class="text-xs sm:text-sm text-blue-100">Pick your device, choose the exact issue (display, back panel, battery, charging port &amp; more), then compare verified part quality &amp; pricing before booking.</p>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs shrink-0 space-y-1">
            <div class="font-bold">✓ Choose exact repair first</div>
            <div class="font-bold">✓ Transparent part quality</div>
            <div class="font-bold">✓ Book &amp; pay Cellio directly</div>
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
          <!-- LEFT: Step 1 (Device) -> Step 2 (Repair Problem Grid) -> Step 3 (Quality & Price ONLY after choosing!) -->
          <div class="lg:col-span-7 space-y-4">
            <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-4">
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-base font-extrabold text-[#172033]">1. Select Brand &amp; Model</h2>
                <span class="text-[11px] font-bold text-[#64748B]">Step 1 of 3</span>
              </div>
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
            </div>

            <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5">
              <div class="flex items-center justify-between gap-2">
                <h2 class="text-base font-extrabold text-[#172033]">2. What do you want to repair?</h2>
                ${state.repairType ? `<button type="button" id="crmClearRepair" class="text-[11px] font-bold text-[#1458DD] hover:underline cursor-pointer">Change</button>` : `<span class="text-[11px] font-bold text-[#1458DD]">Tap to select</span>`}
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${REPAIR_SERVICES.map((svc) => {
                  const active = state.repairType === svc.id;
                  return `
                    <button type="button" data-crm-svc="${esc(svc.id)}" class="rounded-2xl border-2 p-3 text-left cursor-pointer transition ${active ? 'border-[#1458DD] bg-[#EFF5FF] shadow-sm' : 'border-[#E2E8F0] bg-[#F8FAFD] hover:border-[#1458DD]/50 hover:bg-white'}">
                      <div class="text-lg leading-none mb-1.5">${svc.icon}</div>
                      <div class="text-xs font-extrabold text-[#172033]">${esc(svc.title)}</div>
                      <div class="text-[10px] text-[#64748B] mt-0.5 leading-snug">${esc(svc.sub)}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- STEP 3: Prices & Quality Grades ONLY reveal after customer selects a repair! -->
            ${state.repairType ? `
              <div class="bg-white border-2 border-[#DCE8FF] rounded-2xl p-5 space-y-3">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="text-base font-extrabold text-[#172033]">3. Quality &amp; Pricing — ${esc(selectedServiceMeta?.title || state.repairType)}</h2>
                  <span class="text-[11px] font-bold text-[#16865B]">${esc(state.brand)} ${esc(state.model)}</span>
                </div>

                ${matchingOffers.length > 0 ? `
                  <div class="space-y-2.5">
                    ${matchingOffers.map((o) => `
                      <button type="button" data-crm-offer="${o.id}" class="w-full text-left rounded-2xl border-2 p-4 cursor-pointer transition ${o.id === state.selectedOfferId ? 'border-[#1458DD] bg-[#EFF5FF]/60' : 'border-[#E2E8F0] bg-white hover:border-[#94A3B8]'}">
                        <div class="flex flex-wrap items-start justify-between gap-2">
                          <div>
                            <div class="font-extrabold text-sm text-[#172033]">${esc(o.quality)}</div>
                            <div class="text-xs text-[#475569] mt-0.5">${esc(o.repairType)} · ${esc(o.variant)}</div>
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
                ` : `
                  <div class="rounded-xl bg-[#FFF3D1]/60 border border-[#F6DF98] p-4 text-xs text-[#8A5A00] space-y-1">
                    <div class="font-extrabold">Inspection / Exact Quote Required</div>
                    <div>Pre-validated fixed price for <strong>${esc(state.brand)} ${esc(state.model)} — ${esc(selectedServiceMeta?.title || state.repairType)}</strong> is not published yet. Submit your request and Cellio Repair will send an approved quote before starting any work.</div>
                  </div>
                `}
              </div>
            ` : `
              <div class="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFD] px-5 py-4 text-xs text-[#64748B] text-center">
                👆 Select what you want to repair above (Display, Back Panel, Battery, Charging Port, etc.) to see matching part quality &amp; pricing.
              </div>
            `}
          </div>

          <!-- RIGHT: Booking Summary & Form -->
          <form id="crmBookingForm" class="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 text-xs h-fit lg:sticky lg:top-20">
            <h2 class="text-base font-extrabold text-[#172033]">Book with Cellio Repair</h2>
            ${state.repairType ? `
              <div class="rounded-xl bg-[#EFF5FF] border border-[#DCE8FF] p-3 flex items-center justify-between gap-2">
                <div>
                  <div class="font-bold text-[#103FA3]">${esc(state.brand)} ${esc(state.model)}</div>
                  <div class="text-[11px] text-[#475569]">${esc(selectedServiceMeta?.title || state.repairType)}${activeOffer ? ` · ${esc(activeOffer.quality)}` : ' · Quote on check'}</div>
                </div>
                <div class="font-extrabold text-base text-[#1458DD]">${activeOffer ? `₹${activeOffer.price.toLocaleString('en-IN')}` : 'Quote'}</div>
              </div>
            ` : `
              <div class="rounded-xl bg-slate-50 border border-[#E2E8F0] p-3 text-[#64748B]">
                Choose your <strong>Repair Issue</strong> on the left first to continue.
              </div>
            `}
            <input required name="customerName" placeholder="Your Full Name *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <input required name="phone" placeholder="Mobile Number (for Cellio OTP & updates) *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <select name="pickupMode" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
              <option value="Doorstep Pickup & Drop">Doorstep Pickup &amp; Drop</option>
              <option value="Drop at Cellio Desk">Drop at Cellio Collection Desk</option>
            </select>
            <input name="address" placeholder="Pickup Area / Address (Vapi / Gunjan / Chala / Daman)" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <textarea name="problem" placeholder="Describe the issue clearly (optional)" class="w-full h-16 p-3 rounded-xl border border-[#CBD5E1]"></textarea>
            <button type="submit" ${!state.repairType ? 'disabled' : ''} class="w-full min-h-[44px] rounded-xl ${state.repairType ? 'bg-[#1458DD] hover:bg-[#103FA3] cursor-pointer' : 'bg-slate-300 cursor-not-allowed'} text-white font-extrabold text-sm">
              ${state.repairType ? (activeOffer ? `Confirm Booking • ₹${activeOffer.price.toLocaleString('en-IN')}` : 'Request Quote from Cellio Repair') : 'Select Repair Issue First'}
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
                  <div class="text-[#475569]">Price: <strong>${b.customerPrice ? `₹${Number(b.customerPrice).toLocaleString('en-IN')}` : 'Quote pending'}</strong> · ETA: ${esc(b.eta || '2–3 days')}</div>
                  <div class="text-[10px] text-[#16865B] font-semibold">Managed by Cellio Repair · Support: support@cellio.in</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    host.querySelectorAll('[data-crm-cat]').forEach((btn) => {
      btn.addEventListener('click', () => { state.category = btn.dataset.crmCat; state.repairType = ''; state.selectedOfferId = ''; render(); });
    });
    host.querySelector('#crmBrandSel')?.addEventListener('change', (e) => { state.brand = e.target.value; state.model = ''; state.selectedOfferId = ''; render(); });
    host.querySelector('#crmModelSel')?.addEventListener('change', (e) => { state.model = e.target.value; state.selectedOfferId = ''; render(); });
    host.querySelectorAll('[data-crm-svc]').forEach((btn) => {
      btn.addEventListener('click', () => { state.repairType = btn.dataset.crmSvc; state.selectedOfferId = ''; render(); });
    });
    host.querySelector('#crmClearRepair')?.addEventListener('click', () => { state.repairType = ''; state.selectedOfferId = ''; render(); });
    host.querySelectorAll('[data-crm-offer]').forEach((btn) => {
      btn.addEventListener('click', () => { state.selectedOfferId = btn.dataset.crmOffer; render(); });
    });
    host.querySelector('#crmBookingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!state.repairType) return;
      const fd = new FormData(e.target);
      const id = `CLR-${Math.floor(1000 + Math.random() * 8999)}`;
      const booking = {
        id,
        brand: state.brand,
        model: state.model,
        variant: activeOffer ? activeOffer.variant : '',
        repairType: state.repairType,
        partQuality: activeOffer ? activeOffer.quality : 'Quote after inspection',
        customerPrice: activeOffer ? activeOffer.price : 0,
        eta: activeOffer ? activeOffer.eta : 'Quote in 1–2 hrs',
        partsWarrantyDays: activeOffer ? activeOffer.partsWarrantyDays : 0,
        labourWarrantyDays: activeOffer ? activeOffer.labourWarrantyDays : 0,
        customerName: String(fd.get('customerName') || 'Customer'),
        pickupMode: String(fd.get('pickupMode') || 'Doorstep Pickup & Drop'),
        serviceArea: String(fd.get('address') || 'Vapi'),
        notes: String(fd.get('problem') || ''),
        status: activeOffer ? 'Request Received' : 'Quote Requested',
        assignedTechId: null,
        timeline: [{ at: new Date().toISOString().slice(0, 16).replace('T', ' '), text: 'Booking received via Cellio Repair.' }],
      };
      saveBookings([booking, ...getBookings()]);
      const msgEl = host.querySelector('#crmBookingMsg');
      if (msgEl) {
        msgEl.classList.remove('hidden');
        msgEl.textContent = `Confirmed! Repair Booking ID: ${id}. Cellio Repair will update you shortly.`;
      }
      e.target.reset();
      setTimeout(render, 600);
    });
  }

  window.CellioRepairMarketplace = { render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
