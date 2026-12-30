/**
 * Cellio Repair Marketplace — Multi-Select Customer Service Flow (Principal Service Provider)
 *
 * Step-by-step UX:
 *   1. Select Category → Brand → Model
 *   2. MULTI-SELECT repair issues (Display, Back Panel, Battery, Port, Camera, etc.) — NO upfront price!
 *   3. For each selected repair, choose Verified Part Quality & view pre-validated price (or honest Quote Required)
 *   4. Book ALL selected repairs in ONE Cellio Repair Booking ID (zero technician PII or payout exposed)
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
    selectedRepairs: [],      // Multi-select array of repairType IDs!
    selectedOfferByRepair: {}, // { [repairType]: offerId }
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
  function getOffersForRepair(repairType) {
    return CUSTOMER_REPAIR_CATALOG.filter(
      (r) => r.category === state.category && r.brand === state.brand && r.model === state.model && r.repairType === repairType
    );
  }
  function getActiveOfferForRepair(repairType) {
    const offers = getOffersForRepair(repairType);
    if (!offers.length) return null;
    const chosenId = state.selectedOfferByRepair[repairType];
    return offers.find((o) => o.id === chosenId) || offers[0];
  }

  function render() {
    const host = document.getElementById('cellioRepairMarketplaceRoot');
    if (!host) return;

    const brands = Object.keys(DEVICE_MODELS_BY_BRAND);
    if (!brands.includes(state.brand)) state.brand = brands[0];
    const models = DEVICE_MODELS_BY_BRAND[state.brand] || [];
    if (models.length && !models.includes(state.model)) state.model = models[0];

    // Keep summary synchronized for all selected repairs
    const lineItems = state.selectedRepairs.map((rt) => {
      const meta = REPAIR_SERVICES.find((s) => s.id === rt);
      const offer = getActiveOfferForRepair(rt);
      return { repairType: rt, title: meta?.title || rt, offer };
    });
    const fixedTotal = lineItems.reduce((sum, li) => sum + (li.offer ? li.offer.price : 0), 0);
    const hasQuoteOnly = lineItems.some((li) => !li.offer);
    const bookings = getBookings();

    host.innerHTML = `
      <div class="space-y-5">
        <div class="rounded-3xl bg-gradient-to-br from-[#1458DD] to-[#103FA3] text-white p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div class="space-y-2 max-w-2xl">
            <span class="inline-flex px-3 py-1 rounded-full bg-[#FFB800] text-[#172033] text-[11px] font-extrabold">Cellio Repair • Managed Service</span>
            <h1 class="text-2xl sm:text-3xl font-extrabold">What needs repair today?</h1>
            <p class="text-xs sm:text-sm text-blue-100">Select <strong>one or multiple issues</strong> (Display + Back Panel + Battery together), pick verified part quality for each, and book in one single request.</p>
          </div>
          <div class="rounded-2xl bg-white/10 border border-white/20 px-4 py-3 text-xs shrink-0 space-y-1">
            <div class="font-bold">✓ Multi-select repairs together</div>
            <div class="font-bold">✓ Separate quality per part</div>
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
          <div class="lg:col-span-7 space-y-4">
            <!-- Step 1 -->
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

            <!-- Step 2: MULTI-SELECT Grid -->
            <div class="bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3.5">
              <div class="flex items-center justify-between gap-2">
                <div>
                  <h2 class="text-base font-extrabold text-[#172033]">2. What do you want to repair?</h2>
                  <p class="text-[11px] text-[#64748B]">Multi-select enabled — tap as many issues as you need.</p>
                </div>
                ${state.selectedRepairs.length > 0 ? `
                  <div class="flex items-center gap-2 shrink-0">
                    <span class="px-2.5 py-0.5 rounded-full bg-[#1458DD] text-white text-[11px] font-extrabold">${state.selectedRepairs.length} selected</span>
                    <button type="button" id="crmClearRepair" class="text-[11px] font-bold text-[#C93636] hover:underline cursor-pointer">Clear</button>
                  </div>
                ` : `<span class="text-[11px] font-bold text-[#1458DD]">Tap to select</span>`}
              </div>
              <div class="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                ${REPAIR_SERVICES.map((svc) => {
                  const active = state.selectedRepairs.includes(svc.id);
                  return `
                    <button type="button" data-crm-svc="${esc(svc.id)}" aria-pressed="${active}" class="relative rounded-2xl border-2 p-3 text-left cursor-pointer transition ${active ? 'border-[#1458DD] bg-[#EFF5FF] shadow-sm' : 'border-[#E2E8F0] bg-[#F8FAFD] hover:border-[#1458DD]/50 hover:bg-white'}">
                      ${active ? `<span class="absolute top-2.5 right-2.5 w-5 h-5 rounded-full bg-[#1458DD] text-white text-[11px] font-extrabold flex items-center justify-center">✓</span>` : `<span class="absolute top-2.5 right-2.5 w-5 h-5 rounded-full border border-[#CBD5E1] bg-white"></span>`}
                      <div class="text-lg leading-none mb-1.5">${svc.icon}</div>
                      <div class="text-xs font-extrabold text-[#172033] pr-5">${esc(svc.title)}</div>
                      <div class="text-[10px] text-[#64748B] mt-0.5 leading-snug">${esc(svc.sub)}</div>
                    </button>
                  `;
                }).join('')}
              </div>
            </div>

            <!-- Step 3: Per-Selected-Repair Quality & Pricing -->
            ${lineItems.length > 0 ? `
              <div class="bg-white border-2 border-[#DCE8FF] rounded-2xl p-5 space-y-4">
                <div class="flex items-center justify-between gap-2">
                  <h2 class="text-base font-extrabold text-[#172033]">3. Quality &amp; Pricing (${lineItems.length} selected)</h2>
                  <span class="text-[11px] font-bold text-[#16865B]">${esc(state.brand)} ${esc(state.model)}</span>
                </div>

                <div class="space-y-4">
                  ${lineItems.map((li) => {
                    const offers = getOffersForRepair(li.repairType);
                    const chosenId = li.offer?.id || '';
                    return `
                      <div class="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-3.5 space-y-2.5">
                        <div class="flex items-center justify-between gap-2">
                          <span class="text-xs font-extrabold text-[#172033]">${esc(li.title)}</span>
                          <button type="button" data-crm-remove="${esc(li.repairType)}" class="text-[10px] font-bold text-[#C93636] hover:underline cursor-pointer">Remove</button>
                        </div>
                        ${offers.length > 0 ? `
                          <div class="space-y-2">
                            ${offers.map((o) => `
                              <button type="button" data-crm-offer="${o.id}" data-crm-rt="${esc(li.repairType)}" class="w-full text-left rounded-xl border-2 p-3 cursor-pointer transition ${o.id === chosenId ? 'border-[#1458DD] bg-white shadow-sm' : 'border-[#E2E8F0] bg-white/70 hover:border-[#94A3B8]'}">
                                <div class="flex flex-wrap items-center justify-between gap-2">
                                  <div>
                                    <div class="font-extrabold text-xs text-[#172033]">${esc(o.quality)}</div>
                                    <div class="flex flex-wrap gap-1.5 mt-1 text-[10px] font-bold">
                                      <span class="px-2 py-0.5 rounded-full bg-[#EFF5FF] text-[#103FA3]">ETA: ${esc(o.eta)}</span>
                                      ${o.partsW > 0 ? `<span class="px-2 py-0.5 rounded-full bg-slate-100 text-[#475569]">Parts ${o.partsW}d / Labour ${o.labourW}d</span>` : `<span class="px-2 py-0.5 rounded-full bg-[#FFF3D1] text-[#8A5A00]">Diagnosis Required</span>`}
                                    </div>
                                  </div>
                                  <div class="text-base font-extrabold text-[#1458DD]">₹${o.price.toLocaleString('en-IN')}</div>
                                </div>
                              </button>
                            `).join('')}
                          </div>
                        ` : `
                          <div class="rounded-xl bg-[#FFF3D1]/70 border border-[#F6DF98] px-3 py-2 text-[11px] text-[#8A5A00]">
                            <strong>Quote after inspection:</strong> Fixed price not yet listed for this model. Cellio will send an approved quote before starting work.
                          </div>
                        `}
                      </div>
                    `;
                  }).join('')}
                </div>
              </div>
            ` : `
              <div class="rounded-2xl border border-dashed border-[#CBD5E1] bg-[#F8FAFD] px-5 py-4 text-xs text-[#64748B] text-center">
                👆 Select one or more repair issues above (Display, Back Panel, Battery, Charging Port, etc.) to see quality options &amp; pricing.
              </div>
            `}
          </div>

          <!-- RIGHT: Multi-Item Booking Summary & Form -->
          <form id="crmBookingForm" class="lg:col-span-5 bg-white border border-[#E2E8F0] rounded-2xl p-5 space-y-3 text-xs h-fit lg:sticky lg:top-20">
            <h2 class="text-base font-extrabold text-[#172033]">Book with Cellio Repair</h2>
            ${lineItems.length > 0 ? `
              <div class="rounded-xl bg-[#EFF5FF] border border-[#DCE8FF] p-3 space-y-2">
                <div class="font-extrabold text-[#103FA3]">${esc(state.brand)} ${esc(state.model)} (${lineItems.length} item${lineItems.length > 1 ? 's' : ''})</div>
                <div class="divide-y divide-[#DCE8FF] text-[11px]">
                  ${lineItems.map((li) => `
                    <div class="py-1.5 flex items-center justify-between gap-2">
                      <div class="min-w-0">
                        <div class="font-bold text-[#172033] truncate">${esc(li.title)}</div>
                        <div class="text-[10px] text-[#475569]">${li.offer ? esc(li.offer.quality) : 'Quote on check'}</div>
                      </div>
                      <span class="font-extrabold text-[#1458DD] shrink-0">${li.offer ? `₹${li.offer.price.toLocaleString('en-IN')}` : 'Quote'}</span>
                    </div>
                  `).join('')}
                </div>
                <div class="pt-2 border-t border-[#1458DD]/20 flex items-center justify-between text-sm font-extrabold text-[#172033]">
                  <span>Estimated Total</span>
                  <span class="text-[#1458DD]">${fixedTotal > 0 ? `₹${fixedTotal.toLocaleString('en-IN')}${hasQuoteOnly ? ' + Quote' : ''}` : 'Quote pending'}</span>
                </div>
              </div>
            ` : `
              <div class="rounded-xl bg-slate-50 border border-[#E2E8F0] p-3 text-[#64748B]">
                Select one or more <strong>Repair Issues</strong> on the left to build your booking.
              </div>
            `}
            <input required name="customerName" placeholder="Your Full Name *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <input required name="phone" placeholder="Mobile Number (for Cellio OTP & updates) *" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <select name="pickupMode" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
              <option value="Doorstep Pickup & Drop">Doorstep Pickup &amp; Drop</option>
              <option value="Drop at Cellio Desk">Drop at Cellio Collection Desk</option>
            </select>
            <input name="address" placeholder="Pickup Area / Address (Vapi / Gunjan / Chala / Daman)" class="w-full h-10 px-3 rounded-xl border border-[#CBD5E1]" />
            <textarea name="problem" placeholder="Any extra notes about the issues (optional)" class="w-full h-16 p-3 rounded-xl border border-[#CBD5E1]"></textarea>
            <button type="submit" ${lineItems.length === 0 ? 'disabled' : ''} class="w-full min-h-[44px] rounded-xl ${lineItems.length > 0 ? 'bg-[#1458DD] hover:bg-[#103FA3] cursor-pointer' : 'bg-slate-300 cursor-not-allowed'} text-white font-extrabold text-sm">
              ${lineItems.length > 0 ? `Confirm ${lineItems.length} Repair${lineItems.length > 1 ? 's' : ''}${fixedTotal > 0 ? ` • ₹${fixedTotal.toLocaleString('en-IN')}` : ''}` : 'Select Repair Issue(s) First'}
            </button>
            <div class="text-[10px] text-[#64748B] text-center">
              All communication, billing &amp; warranty claims stay strictly through <strong>Cellio Repair Support</strong>. Zero technician contact exposed.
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
      btn.addEventListener('click', () => { state.category = btn.dataset.crmCat; state.selectedRepairs = []; state.selectedOfferByRepair = {}; render(); });
    });
    host.querySelector('#crmBrandSel')?.addEventListener('change', (e) => { state.brand = e.target.value; state.model = ''; state.selectedOfferByRepair = {}; render(); });
    host.querySelector('#crmModelSel')?.addEventListener('change', (e) => { state.model = e.target.value; state.selectedOfferByRepair = {}; render(); });
    host.querySelectorAll('[data-crm-svc]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.crmSvc;
        if (state.selectedRepairs.includes(id)) {
          state.selectedRepairs = state.selectedRepairs.filter((x) => x !== id);
        } else {
          state.selectedRepairs = [...state.selectedRepairs, id];
        }
        render();
      });
    });
    host.querySelectorAll('[data-crm-remove]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.crmRemove;
        state.selectedRepairs = state.selectedRepairs.filter((x) => x !== id);
        render();
      });
    });
    host.querySelector('#crmClearRepair')?.addEventListener('click', () => { state.selectedRepairs = []; state.selectedOfferByRepair = {}; render(); });
    host.querySelectorAll('[data-crm-offer]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.selectedOfferByRepair[btn.dataset.crmRt] = btn.dataset.crmOffer;
        render();
      });
    });
    host.querySelector('#crmBookingForm')?.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!lineItems.length) return;
      const fd = new FormData(e.target);
      const id = `CLR-${Math.floor(1000 + Math.random() * 8999)}`;
      const booking = {
        id,
        brand: state.brand,
        model: state.model,
        repairType: lineItems.map((li) => li.title).join(' + '),
        services: lineItems.map((li) => ({
          repairType: li.repairType,
          title: li.title,
          quality: li.offer ? li.offer.quality : 'Quote after inspection',
          price: li.offer ? li.offer.price : 0,
        })),
        partQuality: lineItems.map((li) => (li.offer ? li.offer.quality : 'Quote')).join(', '),
        customerPrice: fixedTotal,
        eta: hasQuoteOnly ? 'Quote in 1–2 hrs' : '1–3 days',
        partsWarrantyDays: Math.max(0, ...lineItems.map((li) => li.offer?.partsW || 0)),
        labourWarrantyDays: Math.max(0, ...lineItems.map((li) => li.offer?.labourW || 0)),
        customerName: String(fd.get('customerName') || 'Customer'),
        pickupMode: String(fd.get('pickupMode') || 'Doorstep Pickup & Drop'),
        serviceArea: String(fd.get('address') || 'Vapi'),
        notes: String(fd.get('problem') || ''),
        status: hasQuoteOnly ? 'Quote Requested' : 'Request Received',
        assignedTechId: null,
        timeline: [{ at: new Date().toISOString().slice(0, 16).replace('T', ' '), text: `Booking received via Cellio Repair (${lineItems.length} service(s)).` }],
      };
      saveBookings([booking, ...getBookings()]);
      const msgEl = host.querySelector('#crmBookingMsg');
      if (msgEl) {
        msgEl.classList.remove('hidden');
        msgEl.textContent = `Confirmed! Repair Booking ID: ${id} (${lineItems.length} repair${lineItems.length > 1 ? 's' : ''}).`;
      }
      e.target.reset();
      state.selectedRepairs = [];
      state.selectedOfferByRepair = {};
      setTimeout(render, 700);
    });
  }

  window.CellioRepairMarketplace = { render };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', render);
  else render();
})();
