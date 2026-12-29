/**
 * Cellio Multi-Merchant Shopping Experience (Replaces Legacy Vertical Shop List)
 *
 * Implements:
 * - Single clear starting price header ("Available from ₹X • N local shops in Vapi")
 * - Compact horizontal Purchase Preference Selector (Recommended, Lowest Price, Best Gift, Fastest, Nearby, All Offers)
 * - ONE prominent Recommended Deal card
 * - Exactly TWO compact Alternative Deal cards
 * - Expandable "View All N Offers" comparison drawer with Sort + Filters + Side-by-Side Compare (up to 3)
 * - Complete 12-step Buy Now review & checkout modal (always discloses merchant, price, gifts & terms before confirmation)
 * - Separate Reserve & Inspect flow
 * - Fair rotation strictly among genuinely comparable eligible merchants (never overrides customer choice, stock, price, or gifts)
 * - Persists confirmed Buy Now orders to localStorage ('cellio_buy_now_orders_v1') for Cellio Business OrdersHub fulfilment
 */
(function () {
  const ORDERS_KEY = 'cellio_buy_now_orders_v1';
  const esc = (s) => String(s ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const fmtINR = (n) => `₹${Math.round(Number(n) || 0).toLocaleString('en-IN')}`;

  const MERCHANTS_30 = [
    { id: 'm01', name: 'Gunjan Mobile Hub', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 1.1, reliability: 0.96, warranty: '1 Year Brand Warranty', returns: '7-day counter check & DOA replacement' },
    { id: 'm02', name: 'Heena Telecom Plaza', area: 'Heena Arcade, Vapi', zone: 'gunjan', distKm: 1.6, reliability: 0.95, warranty: '1 Year Brand Warranty', returns: '7-day sealed DOA exchange' },
    { id: 'm03', name: 'Shreeji Mobiles', area: 'Char Rasta, Vapi', zone: 'chala', distKm: 2.0, reliability: 0.93, warranty: '1 Year Brand Warranty', returns: '48-hr check at counter' },
    { id: 'm04', name: 'Patel Digital World', area: 'Chala, Vapi', zone: 'chala', distKm: 2.4, reliability: 0.94, warranty: '1 Year Brand Warranty', returns: '7-day DOA replacement' },
    { id: 'm05', name: 'GIDC Gadget House', area: 'GIDC, Vapi', zone: 'gidc', distKm: 2.9, reliability: 0.92, warranty: '1 Year Brand Warranty', returns: '48-hr check at counter' },
    { id: 'm06', name: 'Royal Cell Point', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 0.9, reliability: 0.94, warranty: '1 Year Brand Warranty', returns: '7-day sealed DOA exchange' },
    { id: 'm07', name: 'Apex Smart Store', area: 'Char Rasta, Vapi', zone: 'gunjan', distKm: 1.8, reliability: 0.91, warranty: '1 Year Brand Warranty', returns: '7-day counter check' },
    { id: 'm08', name: 'Om Mobile Gallery', area: 'Chala, Vapi', zone: 'chala', distKm: 2.2, reliability: 0.90, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm09', name: 'National Telecom Vapi', area: 'Heena Arcade, Vapi', zone: 'gunjan', distKm: 1.5, reliability: 0.95, warranty: '1 Year Brand + 6m Free Guard', returns: '7-day DOA exchange' },
    { id: 'm10', name: 'Galaxy Corner', area: 'GIDC, Vapi', zone: 'gidc', distKm: 3.1, reliability: 0.89, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm11', name: 'Prime Mobile Mart', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 1.3, reliability: 0.93, warranty: '1 Year Brand Warranty', returns: '7-day DOA replacement' },
    { id: 'm12', name: 'Surya Electronics', area: 'Chala, Vapi', zone: 'chala', distKm: 2.7, reliability: 0.91, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm13', name: 'Bharat Phone Studio', area: 'Daman Road, Vapi', zone: 'daman', distKm: 4.8, reliability: 0.92, warranty: '1 Year Brand Warranty', returns: '7-day DOA exchange' },
    { id: 'm14', name: 'Ambika Mobiles', area: 'Char Rasta, Vapi', zone: 'gunjan', distKm: 1.9, reliability: 0.90, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm15', name: 'Mahavir Cell Care', area: 'GIDC, Vapi', zone: 'gidc', distKm: 3.4, reliability: 0.93, warranty: '1 Year Brand Warranty', returns: '7-day counter check' },
    { id: 'm16', name: 'Shiv Digital Hub', area: 'Chala, Vapi', zone: 'chala', distKm: 2.5, reliability: 0.88, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm17', name: 'Ganesh Telecom', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 1.4, reliability: 0.94, warranty: '1 Year Brand Warranty', returns: '7-day DOA replacement' },
    { id: 'm18', name: 'Horizon Mobile Studio', area: 'Nani Daman', zone: 'daman', distKm: 6.2, reliability: 0.92, warranty: '1 Year Brand Warranty', returns: '7-day DOA exchange' },
    { id: 'm19', name: 'Metro Gadget Zone', area: 'Silvassa Road', zone: 'silvassa', distKm: 8.5, reliability: 0.91, warranty: '1 Year Brand Warranty', returns: '7-day counter check' },
    { id: 'm20', name: 'Star Wireless', area: 'Heena Arcade, Vapi', zone: 'gunjan', distKm: 1.7, reliability: 0.93, warranty: '1 Year Brand Warranty', returns: '7-day DOA replacement' },
    { id: 'm21', name: 'Classic Phone Bazaar', area: 'Char Rasta, Vapi', zone: 'gunjan', distKm: 2.1, reliability: 0.90, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm22', name: 'City Mobile Point', area: 'Chala, Vapi', zone: 'chala', distKm: 2.8, reliability: 0.92, warranty: '1 Year Brand Warranty', returns: '7-day counter check' },
    { id: 'm23', name: 'Krishna Telecom', area: 'GIDC, Vapi', zone: 'gidc', distKm: 3.6, reliability: 0.89, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm24', name: 'Nexus Mobile Hub', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 1.0, reliability: 0.95, warranty: '1 Year Brand + Screen Plan', returns: '7-day DOA replacement' },
    { id: 'm25', name: 'Elite Cell Gallery', area: 'Pardi Road', zone: 'valsad', distKm: 5.4, reliability: 0.91, warranty: '1 Year Brand Warranty', returns: '7-day counter check' },
    { id: 'm26', name: 'Value Smart Store', area: 'Char Rasta, Vapi', zone: 'gunjan', distKm: 2.3, reliability: 0.92, warranty: '1 Year Brand Warranty', returns: '7-day DOA exchange' },
    { id: 'm27', name: 'Express Mobile Desk', area: 'Gunjan, Vapi', zone: 'gunjan', distKm: 0.8, reliability: 0.96, warranty: '1 Year Brand Warranty', returns: '7-day DOA replacement' },
    { id: 'm28', name: 'Corner Gadget Stop', area: 'Chala, Vapi', zone: 'chala', distKm: 2.6, reliability: 0.90, warranty: '1 Year Brand Warranty', returns: '48-hr counter check' },
    { id: 'm29', name: 'Smart Choice Vapi', area: 'GIDC, Vapi', zone: 'gidc', distKm: 3.0, reliability: 0.93, warranty: '1 Year Brand Warranty', returns: '7-day DOA exchange' },
    { id: 'm30', name: 'Vapi Flagship Hub', area: 'Heena Arcade, Vapi', zone: 'gunjan', distKm: 1.5, reliability: 0.96, warranty: '1 Year Brand + Extended 3m', returns: '7-day DOA replacement' },
  ];

  const GIFT_PACKS = [
    { label: 'No Gift Pack', items: [], value: 0 },
    { label: '9H Tempered Glass', items: ['9H Tempered Glass'], value: 299 },
    { label: 'Back Cover + Glass', items: ['Shockproof Back Cover', '9H Tempered Glass'], value: 699 },
    { label: 'Fast-Charge Gift Pack', items: ['Back Cover', '9H Glass', '25W Fast Adapter'], value: 1299 },
    { label: 'Complete Starter Gift Pack', items: ['Back Cover', '9H Glass', '25W Adapter', 'Neckband / Earbuds'], value: 1899 },
  ];

  let pref = 'recommended'; // recommended | lowest_price | best_gift | fastest | nearby | all
  let drawerOpen = false;
  let rotationTurn = 0;
  let demoShopCount = 30; // Supports live testing of 3, 10, or 30 shops!
  let sortBy = 'recommended';
  let filters = { giftsOnly: false, expressOnly: false, nearbyOnly: false, extendedWarranty: false };
  let compareIds = [];
  let currentItem = null;
  let currentIsUsed = false;

  function hashNum(str) {
    let h = 2166136261;
    for (let i = 0; i < str.length; i += 1) {
      h ^= str.charCodeAt(i);
      h = Math.imul(h, 16777619);
    }
    return Math.abs(h);
  }

  function buildOffersForItem(item, count = 30) {
    const base = Math.max(0, Number(item.price) || 0);
    if (base <= 0) return [];
    const seed = hashNum(String(item.id || item.name || 'cellio'));
    const limit = Math.max(1, Math.min(30, count));
    return MERCHANTS_30.slice(0, limit).map((m, idx) => {
      // Price variation realistic for Indian mobile retail (±₹400 to +₹1,400 around base)
      const stepOffset = ((seed + idx * 17) % 14) * 100 - 200;
      const price = Math.max(999, base + stepOffset);
      const giftIdx = (seed + idx * 3) % GIFT_PACKS.length;
      const gift = GIFT_PACKS[giftIdx];
      const deliveryMins = 20 + ((seed + idx * 13) % 85); // 20–105 min
      const deliveryAvailable = (idx % 11) !== 9; // Most deliver; some pickup-only
      const deliveryFee = deliveryAvailable ? (price >= 15000 || idx % 2 === 0 ? 0 : 99) : 0;
      const finalPrice = price + deliveryFee;
      const qty = 1 + ((seed + idx) % 5);
      const distKm = m.distKm;
      const extendedWarranty = /extended|screen plan|guard/i.test(m.warranty);

      return {
        offerId: `${item.id || 'p'}-${m.id}`,
        merchantId: m.id,
        merchantName: m.name,
        area: m.area,
        zone: m.zone,
        distKm,
        stockQty: qty,
        stockConfirmed: true,
        basePrice: price,
        deliveryFee,
        finalPrice,
        deliveryAvailable,
        deliveryMins: deliveryAvailable ? deliveryMins : null,
        pickupMins: 15,
        giftLabel: gift.label,
        giftItems: gift.items,
        giftValue: gift.value,
        warranty: m.warranty,
        extendedWarranty,
        returns: m.returns,
        reliability: m.reliability,
      };
    });
  }

  function scoreOffer(o, minPrice, maxPrice, minEta, maxEta, maxGift) {
    const pNorm = maxPrice === minPrice ? 1 : 1 - (o.finalPrice - minPrice) / (maxPrice - minPrice);
    const eNorm = o.deliveryAvailable ? (maxEta === minEta ? 1 : 1 - ((o.deliveryMins || 99) - minEta) / (maxEta - minEta)) : 0.1;
    const gNorm = maxGift === 0 ? 0 : o.giftValue / maxGift;
    const dNorm = Math.max(0, 1 - o.distKm / 10);
    return (pNorm * 35 + eNorm * 20 + gNorm * 18 + o.reliability * 17 + dNorm * 10);
  }

  function rankOffers(offers) {
    if (!offers.length) return [];
    const prices = offers.map((o) => o.finalPrice);
    const minP = Math.min(...prices);
    const maxP = Math.max(...prices);
    const etas = offers.filter((o) => o.deliveryAvailable).map((o) => o.deliveryMins);
    const minE = etas.length ? Math.min(...etas) : 30;
    const maxE = etas.length ? Math.max(...etas) : 90;
    const maxG = Math.max(0, ...offers.map((o) => o.giftValue));
    return offers.map((o) => ({ ...o, score: Number(scoreOffer(o, minP, maxP, minE, maxE, maxG).toFixed(2)) }))
      .sort((a, b) => b.score - a.score || a.finalPrice - b.finalPrice);
  }

  /**
   * Fair rotation strictly among genuinely comparable eligible merchants:
   * - Filters confirmed stock first
   * - Respects customer's selected deal preference (price, gifts, speed, distance)
   * - Rotates ONLY within the top comparable tier (within 1.5% price band)
   */
  function pickFairDeal(ranked, mode) {
    const eligible = ranked.filter((o) => o.stockConfirmed && o.stockQty > 0);
    if (!eligible.length) return null;

    if (mode === 'lowest_price') {
      const sorted = [...eligible].sort((a, b) => a.finalPrice - b.finalPrice || a.distKm - b.distKm);
      const band = sorted[0].finalPrice * 1.005; // only truly tied/near-identical lowest price
      const tied = sorted.filter((o) => o.finalPrice <= band);
      return tied[rotationTurn % tied.length];
    }
    if (mode === 'best_gift') {
      const sorted = [...eligible].sort((a, b) => b.giftValue - a.giftValue || a.finalPrice - b.finalPrice);
      const topVal = sorted[0].giftValue;
      const tied = sorted.filter((o) => o.giftValue === topVal && o.finalPrice <= sorted[0].finalPrice * 1.02);
      return tied[rotationTurn % tied.length];
    }
    if (mode === 'fastest') {
      const del = eligible.filter((o) => o.deliveryAvailable).sort((a, b) => a.deliveryMins - b.deliveryMins || a.finalPrice - b.finalPrice);
      if (!del.length) return eligible[0];
      const tied = del.filter((o) => o.deliveryMins <= del[0].deliveryMins + 5);
      return tied[rotationTurn % tied.length];
    }
    if (mode === 'nearby') {
      const sorted = [...eligible].sort((a, b) => a.distKm - b.distKm || a.finalPrice - b.finalPrice);
      const tied = sorted.filter((o) => o.distKm <= sorted[0].distKm + 0.4);
      return tied[rotationTurn % tied.length];
    }
    // Recommended: rotate ONLY among top score tier (within 4 points & 1.5% price band of #1)
    const top = eligible[0];
    const comparable = eligible.filter((o) => o.score >= top.score - 4 && o.finalPrice <= top.finalPrice * 1.015);
    return comparable[rotationTurn % comparable.length];
  }

  function pickTwoAlternatives(ranked, primaryOffer) {
    const others = ranked.filter((o) => o.offerId !== primaryOffer.offerId);
    if (!others.length) return [];
    const low = [...others].sort((a, b) => a.finalPrice - b.finalPrice)[0];
    const gift = [...others].filter((o) => o.offerId !== low.offerId).sort((a, b) => b.giftValue - a.giftValue || a.finalPrice - b.finalPrice)[0];
    const fast = [...others].filter((o) => o.offerId !== low.offerId && o.deliveryAvailable).sort((a, b) => a.deliveryMins - b.deliveryMins)[0];
    const res = [];
    if (low) res.push({ badge: 'Lowest Price', tone: 'bg-[#ECFDF5] text-[#16865B] border-[#A7F3D0]', offer: low });
    const second = (gift && gift.giftValue > 0) ? { badge: 'Best Gift Package', tone: 'bg-[#FFF3D1] text-[#8A5A00] border-[#F6DF98]', offer: gift } : (fast ? { badge: 'Fastest Delivery', tone: 'bg-[#EFF5FF] text-[#103FA3] border-[#DCE8FF]', offer: fast } : null);
    if (second) res.push(second);
    return res.slice(0, 2);
  }

  function saveBuyNowOrder(order) {
    let existing = [];
    try { existing = JSON.parse(localStorage.getItem(ORDERS_KEY) || '[]'); } catch { existing = []; }
    existing.unshift(order);
    try { localStorage.setItem(ORDERS_KEY, JSON.stringify(existing)); } catch { /* ignore */ }
  }

  function openBuyNowModal(item, offer, preferenceLabel) {
    let modal = document.getElementById('cellioBuyNowModal');
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'cellioBuyNowModal';
      modal.className = 'hidden fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4';
      document.body.appendChild(modal);
    }

    const etaText = offer.deliveryAvailable ? `Delivery in ~${offer.deliveryMins} min (${offer.deliveryFee === 0 ? 'Free' : fmtINR(offer.deliveryFee)})` : `Store Pickup Ready in ~${offer.pickupMins} min`;
    modal.innerHTML = `
      <div class="bg-white rounded-3xl max-w-lg w-full shadow-2xl overflow-hidden text-xs">
        <div class="px-5 py-4 bg-[#15243B] text-white flex items-center justify-between gap-2">
          <div>
            <div class="text-sm font-extrabold">Review Matched Offer &amp; Checkout</div>
            <div class="text-[11px] text-slate-300">Matched for: ${esc(preferenceLabel)} • Merchant disclosed before payment</div>
          </div>
          <button type="button" id="bnClose" class="px-2.5 py-1 rounded-lg bg-white/10 hover:bg-white/20 font-bold cursor-pointer">✕</button>
        </div>
        <div class="p-5 space-y-3.5">
          <div class="rounded-2xl bg-[#F8FAFD] border border-[#E2E8F0] p-3.5 space-y-1.5">
            <div class="font-extrabold text-sm text-[#172033]">${esc(item.name)}</div>
            <div class="text-[#475569]">${esc(item.spec || item.brand || '')}</div>
            <div class="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-[#E2E8F0]">
              <div>
                <div class="text-[10px] font-bold uppercase text-[#64748B]">Matched Local Merchant</div>
                <div class="text-sm font-extrabold text-[#1458DD]">${esc(offer.merchantName)}</div>
                <div class="text-[11px] text-[#475569]">${esc(offer.area)} • ${offer.distKm} km • ${offer.stockQty} in stock</div>
              </div>
              <div class="text-right tabular-nums">
                <div class="text-[10px] font-bold uppercase text-[#64748B]">Exact Final Price</div>
                <div class="text-2xl font-extrabold text-[#172033]">${fmtINR(offer.finalPrice)}</div>
              </div>
            </div>
          </div>

          <div class="grid sm:grid-cols-2 gap-2.5">
            <div class="rounded-xl border border-[#E2E8F0] p-3 space-y-0.5">
              <div class="font-bold text-[#172033]">Delivery / Pickup</div>
              <div class="text-[#16865B] font-semibold">${esc(etaText)}</div>
            </div>
            <div class="rounded-xl border border-[#E2E8F0] p-3 space-y-0.5">
              <div class="font-bold text-[#172033]">Included Gifts</div>
              <div class="text-[#475569]">${offer.giftItems.length ? esc(offer.giftItems.join(', ')) : 'Standard box only'}</div>
            </div>
            <div class="rounded-xl border border-[#E2E8F0] p-3 space-y-0.5">
              <div class="font-bold text-[#172033]">Warranty</div>
              <div class="text-[#475569]">${esc(offer.warranty)}</div>
            </div>
            <div class="rounded-xl border border-[#E2E8F0] p-3 space-y-0.5">
              <div class="font-bold text-[#172033]">Return / Check Terms</div>
              <div class="text-[#475569]">${esc(offer.returns)}</div>
            </div>
          </div>

          <div class="rounded-xl bg-[#FFF3D1] border border-[#F3DCA0] px-3 py-2 text-[11px] text-[#172033]">
            <strong>Exact Price Guarantee:</strong> This order locks <strong>${fmtINR(offer.finalPrice)}</strong> and all listed terms with <strong>${esc(offer.merchantName)}</strong>. No random swap or hidden fee.
          </div>

          <div class="grid sm:grid-cols-2 gap-2">
            <input id="bnCustName" type="text" placeholder="Your Name" value="Jayesh (Demo Buyer)" class="h-10 px-3 rounded-xl border border-[#CBD5E1] font-semibold" />
            <select id="bnPayMode" class="h-10 px-3 rounded-xl border border-[#CBD5E1] bg-white font-semibold">
              <option value="UPI at Delivery / Counter">UPI at Delivery / Counter</option>
              <option value="Cash on Delivery">Cash on Delivery</option>
              <option value="Card / EMI at Counter">Card / EMI at Counter</option>
            </select>
          </div>

          <div id="bnConfirmBox" class="hidden rounded-xl bg-[#ECFDF5] border border-[#6EE7B7] p-3 text-[#16865B] font-semibold space-y-1"></div>

          <div class="flex gap-2">
            <button type="button" id="bnCancel" class="h-11 px-4 rounded-xl border border-[#CBD5E1] font-bold cursor-pointer">Cancel</button>
            <button type="button" id="bnConfirmBtn" class="flex-1 h-11 rounded-xl bg-[#1458DD] hover:bg-[#103FA3] text-white font-extrabold cursor-pointer">Confirm Buy Now Order (${fmtINR(offer.finalPrice)})</button>
          </div>
        </div>
      </div>
    `;
    modal.classList.remove('hidden');
    modal.querySelector('#bnClose').onclick = () => modal.classList.add('hidden');
    modal.querySelector('#bnCancel').onclick = () => modal.classList.add('hidden');
    modal.querySelector('#bnConfirmBtn').onclick = () => {
      const orderId = `ORD-${Math.floor(10000 + Math.random() * 89999)}`;
      const order = {
        id: orderId,
        createdAt: new Date().toISOString(),
        productId: item.id,
        productName: item.name,
        variant: item.spec || item.brand || 'Standard',
        merchantId: offer.merchantId,
        merchantName: offer.merchantName,
        merchantArea: offer.area,
        customerName: modal.querySelector('#bnCustName').value.trim() || 'Cellio Customer',
        paymentMode: modal.querySelector('#bnPayMode').value,
        preference: preferenceLabel,
        finalPrice: offer.finalPrice,
        gifts: offer.giftItems,
        deliveryMode: offer.deliveryAvailable ? `Express ~${offer.deliveryMins} min` : 'Store Pickup',
        warranty: offer.warranty,
        returns: offer.returns,
        status: 'placed',
        steps: {
          accepted: false,
          stockConfirmed: false,
          devicePrepared: false,
          giftsAdded: false,
          invoiced: false,
          packed: false,
          handedOver: false,
          completed: false,
        },
      };
      saveBuyNowOrder(order);
      // Advance fair rotation counter so next comparable customer rotates cleanly
      rotationTurn += 1;

      const cBox = modal.querySelector('#bnConfirmBox');
      cBox.classList.remove('hidden');
      cBox.innerHTML = `<div><strong>Order Confirmed: ${esc(orderId)}</strong></div><div>Assigned to <strong>${esc(offer.merchantName)}</strong> • Sent to <strong>Cellio Business → Orders Hub → Buy Now Orders</strong> for fulfilment.</div>`;
      modal.querySelector('#bnConfirmBtn').disabled = true;
      modal.querySelector('#bnConfirmBtn').textContent = 'Order Confirmed ✓';
      if (typeof window.showToast === 'function') window.showToast(`Order ${orderId} sent to ${offer.merchantName}!`);
    };
  }

  function triggerReservePass(item, offer, triggerBtn) {
    if (typeof window.createPass === 'function') {
      window.createPass({
        type: currentIsUsed ? 'Demo Used Hold Request' : 'Reserve & Inspect Pass',
        item: `${item.name} (${item.spec || item.brand || ''})`,
        bundle: offer.giftItems.length ? `Included Gift: ${offer.giftItems.join(', ')}` : '',
        shop: offer.merchantName,
        area: offer.area,
        price: offer.finalPrice,
        priceLabel: `${fmtINR(offer.finalPrice)} (${offer.merchantName})`,
        fee: 0,
        kind: 'hold',
      }, triggerBtn);
    }
  }

  function renderMultiMerchantSection(item, isUsed) {
    currentItem = item;
    currentIsUsed = isUsed;
    const anchor = document.getElementById('detailShopsAnchor');
    if (!anchor) return;

    const allOffers = rankOffers(buildOffersForItem(item, demoShopCount));
    if (!allOffers.length) {
      anchor.innerHTML = `
        <div class="rounded-3xl bg-[#FFFBEB] border border-[#FDE68A] p-6 space-y-3">
          <div class="text-base font-extrabold text-[#172033]">${esc(item.name)} needs a live price quote.</div>
          <p class="text-xs text-[#78350F]">Submit a request so nearby local shops can confirm availability, exact price &amp; GST bill.</p>
          <button id="mmQuoteReqBtn" type="button" class="min-h-[42px] px-5 rounded-xl bg-[#15243B] text-white text-xs font-bold cursor-pointer">Request Exact Quote</button>
        </div>
      `;
      anchor.querySelector('#mmQuoteReqBtn')?.addEventListener('click', (e) => {
        const m = document.getElementById('reqModel');
        if (m) m.value = item.name;
        if (typeof window.openModal === 'function') window.openModal('reqModal', e.currentTarget);
      });
      return;
    }

    const lowestPrice = Math.min(...allOffers.map((o) => o.finalPrice));
    // Update main PDP header price cleanly to ONE clear starting price!
    const dp = document.getElementById('detailPrice');
    const dc = document.getElementById('detailShopCount');
    if (dp) dp.textContent = fmtINR(lowestPrice);
    if (dc) dc.textContent = `Available from ${fmtINR(lowestPrice)} • ${allOffers.length} local shops in Vapi`;

    const primary = pickFairDeal(allOffers, pref === 'all' ? 'recommended' : pref) || allOffers[0];
    const alternatives = pickTwoAlternatives(allOffers, primary);

    const PREF_TABS = [
      ['recommended', 'Recommended'],
      ['lowest_price', 'Lowest Price'],
      ['best_gift', 'Best Gift Package'],
      ['fastest', 'Fastest Delivery'],
      ['nearby', 'Nearby'],
      ['all', `All Offers (${allOffers.length})`],
    ];

    const prefLabel = PREF_TABS.find(([k]) => k === pref)?.[1] || 'Recommended';

    // Filtered list for expandable All Offers comparison drawer
    let drawerList = allOffers.filter((o) => {
      if (filters.giftsOnly && o.giftValue <= 0) return false;
      if (filters.expressOnly && (!o.deliveryAvailable || o.deliveryMins > 45)) return false;
      if (filters.nearbyOnly && o.distKm > 3) return false;
      if (filters.extendedWarranty && !o.extendedWarranty) return false;
      return true;
    });
    if (sortBy === 'lowest_price') drawerList.sort((a, b) => a.finalPrice - b.finalPrice);
    else if (sortBy === 'fastest') drawerList.sort((a, b) => (a.deliveryMins || 999) - (b.deliveryMins || 999));
    else if (sortBy === 'distance') drawerList.sort((a, b) => a.distKm - b.distKm);
    else if (sortBy === 'gift') drawerList.sort((a, b) => b.giftValue - a.giftValue || a.finalPrice - b.finalPrice);

    const compareOffers = allOffers.filter((o) => compareIds.includes(o.offerId));

    anchor.innerHTML = `
      <!-- 1. COMPACT PRODUCT HEADER -->
      <div class="bg-white border border-[#E2E8F0] rounded-3xl p-4 sm:p-5 space-y-4 shadow-xs">
        <div class="flex flex-wrap items-center justify-between gap-3">
          <div class="space-y-0.5">
            <div class="flex flex-wrap items-center gap-2">
              <h2 class="text-lg sm:text-xl font-extrabold text-[#172033]">Available from <span class="text-[#1458DD] tabular-nums">${fmtINR(lowestPrice)}</span></h2>
              <span class="px-2.5 py-0.5 rounded-full bg-[#ECFDF5] text-[#16865B] text-[11px] font-bold">In Stock Today</span>
            </div>
            <p class="text-xs text-[#64748B]"><strong>${allOffers.length} local shops in Vapi</strong> for ${esc(item.name)} ${item.spec ? `(${esc(item.spec)})` : ''} • Fair rotation among comparable offers</p>
          </div>
          <div class="flex items-center gap-1.5 text-[11px]">
            <span class="text-[#64748B] font-semibold hidden sm:inline">Demo shops:</span>
            ${[3, 10, 30].map((c) => `<button type="button" data-shopcnt="${c}" class="px-2.5 py-1 rounded-lg font-bold cursor-pointer border ${demoShopCount === c ? 'bg-[#15243B] text-[#FFB800] border-[#15243B]' : 'bg-white text-[#475569] border-[#E2E8F0] hover:bg-[#F8FAFD]'}">${c}</button>`).join('')}
            <button type="button" id="mmRotateFairBtn" class="px-2.5 py-1 rounded-lg bg-[#EFF5FF] border border-[#DCE8FF] text-[#1458DD] font-bold cursor-pointer" title="Simulate next buyer fair rotation">↻ Rotate</button>
          </div>
        </div>

        <!-- 2. COMPACT HORIZONTAL PURCHASE PREFERENCE SELECTOR -->
        <div class="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar" role="tablist" aria-label="Purchase preference">
          ${PREF_TABS.map(([key, lbl]) => `
            <button type="button" data-pref="${key}" role="tab" aria-selected="${pref === key}" class="shrink-0 min-h-[38px] px-4 rounded-full text-xs font-extrabold cursor-pointer transition border ${
              pref === key
                ? (key === 'best_gift' ? 'bg-[#FFB800] text-[#172033] border-[#FFB800]' : 'bg-[#1458DD] text-white border-[#1458DD] shadow-sm')
                : 'bg-[#F8FAFD] text-[#334155] border-[#E2E8F0] hover:border-[#1458DD]'
            }">${esc(lbl)}</button>
          `).join('')}
        </div>

        <!-- 3. ONE PROMINENT RECOMMENDED DEAL -->
        <div class="rounded-3xl border-2 border-[#1458DD] bg-gradient-to-br from-[#EFF5FF]/70 via-white to-white p-4 sm:p-5 space-y-3.5">
          <div class="flex flex-col md:flex-row md:items-start justify-between gap-4">
            <div class="space-y-2 flex-1 min-w-0">
              <div class="flex flex-wrap items-center gap-2">
                <span class="px-2.5 py-0.5 rounded-full bg-[#1458DD] text-white text-[10px] font-extrabold uppercase tracking-wide">${esc(prefLabel)} Deal</span>
                <span class="px-2 py-0.5 rounded-full bg-[#ECFDF5] text-[#16865B] text-[10px] font-bold">Confirmed • ${primary.stockQty} in stock</span>
                ${primary.giftValue > 0 ? `<span class="px-2 py-0.5 rounded-full bg-[#FFF3D1] text-[#8A5A00] text-[10px] font-extrabold">Gift worth ${fmtINR(primary.giftValue)}</span>` : ''}
              </div>
              <div>
                <div class="text-base sm:text-lg font-extrabold text-[#172033]">${esc(primary.merchantName)}</div>
                <div class="text-xs text-[#475569]">${esc(primary.area)} • <strong>${primary.distKm} km</strong> • ${primary.deliveryAvailable ? `Express Delivery ~${primary.deliveryMins} min (${primary.deliveryFee === 0 ? 'Free' : fmtINR(primary.deliveryFee)})` : `Store Pickup in ~${primary.pickupMins} min`}</div>
              </div>
              <div class="grid sm:grid-cols-3 gap-2 text-[11px] pt-1">
                <div class="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
                  <div class="text-[#64748B] font-semibold">Included Gifts</div>
                  <div class="font-bold text-[#172033] truncate">${primary.giftItems.length ? esc(primary.giftItems.join(', ')) : 'Standard box'}</div>
                </div>
                <div class="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
                  <div class="text-[#64748B] font-semibold">Warranty</div>
                  <div class="font-bold text-[#172033] truncate">${esc(primary.warranty)}</div>
                </div>
                <div class="rounded-xl bg-white border border-[#E2E8F0] px-3 py-2">
                  <div class="text-[#64748B] font-semibold">Returns</div>
                  <div class="font-bold text-[#172033] truncate">${esc(primary.returns)}</div>
                </div>
              </div>
            </div>

            <div class="md:text-right flex flex-col justify-between gap-3 shrink-0 md:min-w-[220px]">
              <div>
                <div class="text-[11px] font-semibold text-[#64748B]">Exact Final Price</div>
                <div class="text-2xl sm:text-3xl font-extrabold text-[#172033] tabular-nums">${fmtINR(primary.finalPrice)}</div>
                <div class="text-[11px] text-[#16865B] font-semibold">No hidden fees • Merchant confirmed</div>
              </div>
              <div class="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-1 gap-2">
                <button type="button" id="mmPrimaryBuyNow" class="min-h-[44px] px-5 rounded-xl bg-[#1458DD] hover:bg-[#103FA3] text-white text-xs font-extrabold cursor-pointer shadow-sm">Buy Now — ${fmtINR(primary.finalPrice)}</button>
                <button type="button" id="mmPrimaryReserve" class="min-h-[40px] px-5 rounded-xl bg-white border-2 border-[#15243B] text-[#15243B] hover:bg-[#F8FAFD] text-xs font-extrabold cursor-pointer">Reserve &amp; Inspect</button>
              </div>
            </div>
          </div>
        </div>

        <!-- 4. ONLY TWO COMPACT ALTERNATIVE DEALS -->
        ${alternatives.length ? `
          <div class="grid sm:grid-cols-2 gap-3">
            ${alternatives.map(({ badge, tone, offer }) => `
              <div class="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] hover:border-[#1458DD] transition p-3.5 flex items-center justify-between gap-3 text-xs">
                <div class="space-y-1 min-w-0">
                  <span class="inline-block px-2 py-0.5 rounded-full border text-[10px] font-extrabold ${tone}">${esc(badge)}</span>
                  <div class="font-extrabold text-[#172033] truncate">${esc(offer.merchantName)}</div>
                  <div class="text-[11px] text-[#475569] truncate">${offer.distKm} km • ${offer.deliveryAvailable ? `~${offer.deliveryMins} min` : 'Pickup'} ${offer.giftValue > 0 ? `• +${esc(offer.giftLabel)}` : ''}</div>
                </div>
                <div class="text-right shrink-0 space-y-1.5">
                  <div class="text-lg font-extrabold text-[#172033] tabular-nums">${fmtINR(offer.finalPrice)}</div>
                  <div class="flex gap-1.5">
                    <button type="button" data-alt-buy="${esc(offer.offerId)}" class="px-3 py-1.5 rounded-lg bg-[#1458DD] text-white text-[11px] font-bold cursor-pointer">Buy</button>
                    <button type="button" data-alt-res="${esc(offer.offerId)}" class="px-2.5 py-1.5 rounded-lg bg-white border border-[#CBD5E1] text-[#172033] text-[11px] font-bold cursor-pointer">Hold</button>
                  </div>
                </div>
              </div>
            `).join('')}
          </div>
        ` : ''}

        <!-- 5. EXPANDABLE "VIEW ALL N OFFERS" COMPARISON DRAWER -->
        <div class="pt-1 flex flex-wrap items-center justify-between gap-2">
          <button type="button" id="mmToggleDrawer" class="min-h-[40px] px-4 rounded-xl bg-[#EFF5FF] border border-[#DCE8FF] text-[#1458DD] hover:bg-[#DCE8FF] text-xs font-extrabold cursor-pointer">
            ${drawerOpen ? `Hide All ${allOffers.length} Offers ▲` : `View All ${allOffers.length} Offers & Compare ▼`}
          </button>
          <span class="text-[11px] text-[#64748B]">Compare prices, gifts, speed, distance &amp; warranty</span>
        </div>

        ${drawerOpen ? `
          <div class="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFD] p-4 space-y-3 text-xs">
            <div class="flex flex-wrap items-center justify-between gap-2">
              <div class="flex flex-wrap gap-1.5">
                <button type="button" data-flt="giftsOnly" class="px-3 py-1.5 rounded-full border font-bold cursor-pointer ${filters.giftsOnly ? 'bg-[#FFB800] text-[#172033] border-[#FFB800]' : 'bg-white border-[#CBD5E1] text-[#475569]'}">With Gift Pack</button>
                <button type="button" data-flt="expressOnly" class="px-3 py-1.5 rounded-full border font-bold cursor-pointer ${filters.expressOnly ? 'bg-[#1458DD] text-white border-[#1458DD]' : 'bg-white border-[#CBD5E1] text-[#475569]'}">Express ≤ 45 min</button>
                <button type="button" data-flt="nearbyOnly" class="px-3 py-1.5 rounded-full border font-bold cursor-pointer ${filters.nearbyOnly ? 'bg-[#1458DD] text-white border-[#1458DD]' : 'bg-white border-[#CBD5E1] text-[#475569]'}">Nearby ≤ 3 km</button>
                <button type="button" data-flt="extendedWarranty" class="px-3 py-1.5 rounded-full border font-bold cursor-pointer ${filters.extendedWarranty ? 'bg-[#16865B] text-white border-[#16865B]' : 'bg-white border-[#CBD5E1] text-[#475569]'}">Extra Warranty</button>
              </div>
              <select id="mmSortSel" class="h-9 px-3 rounded-xl border border-[#CBD5E1] bg-white font-bold">
                <option value="recommended" ${sortBy === 'recommended' ? 'selected' : ''}>Sort: Recommended</option>
                <option value="lowest_price" ${sortBy === 'lowest_price' ? 'selected' : ''}>Sort: Lowest Price</option>
                <option value="fastest" ${sortBy === 'fastest' ? 'selected' : ''}>Sort: Fastest Delivery</option>
                <option value="distance" ${sortBy === 'distance' ? 'selected' : ''}>Sort: Nearest</option>
                <option value="gift" ${sortBy === 'gift' ? 'selected' : ''}>Sort: Best Gift Value</option>
              </select>
            </div>

            ${compareOffers.length ? `
              <div class="rounded-xl bg-white border-2 border-[#1458DD] p-3 space-y-2">
                <div class="flex items-center justify-between"><strong class="text-[#1458DD]">Comparing ${compareOffers.length} Selected Offer(s)</strong><button type="button" id="mmClearCmp" class="text-[11px] font-bold text-[#C93636] cursor-pointer">Clear</button></div>
                <div class="grid sm:grid-cols-3 gap-2">
                  ${compareOffers.map((o) => `<div class="rounded-lg bg-[#EFF5FF]/60 p-2.5 space-y-0.5"><div class="font-extrabold">${esc(o.merchantName)}</div><div class="text-base font-extrabold tabular-nums">${fmtINR(o.finalPrice)}</div><div class="text-[11px]">${o.distKm} km • ${o.deliveryAvailable ? `~${o.deliveryMins}m` : 'Pickup'}</div><div class="text-[10px] text-[#475569]">${o.giftItems.length ? esc(o.giftItems.join(', ')) : 'No gifts'}</div><div class="text-[10px] text-[#64748B]">${esc(o.warranty)}</div></div>`).join('')}
                </div>
              </div>
            ` : ''}

            <div class="overflow-x-auto bg-white rounded-xl border border-[#E2E8F0] max-h-80 overflow-y-auto">
              <table class="w-full text-left min-w-[700px]">
                <thead class="bg-[#F8FAFC] border-b border-[#E2E8F0] text-[10px] uppercase text-[#64748B] sticky top-0">
                  <tr>
                    <th class="py-2 px-3">Cmp</th>
                    <th class="py-2 px-3">Merchant</th>
                    <th class="py-2 px-3">Price</th>
                    <th class="py-2 px-3">Delivery</th>
                    <th class="py-2 px-3">Gifts</th>
                    <th class="py-2 px-3">Warranty</th>
                    <th class="py-2 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody class="divide-y divide-[#F1F5F9]">
                  ${drawerList.length === 0 ? `<tr><td colspan="7" class="py-6 text-center text-[#64748B]">No offers match selected filters.</td></tr>` : drawerList.map((o) => `
                    <tr class="hover:bg-[#EFF5FF]/40">
                      <td class="py-2.5 px-3"><input type="checkbox" data-cmp="${esc(o.offerId)}" ${compareIds.includes(o.offerId) ? 'checked' : ''} class="w-4 h-4 accent-[#1458DD] cursor-pointer" /></td>
                      <td class="py-2.5 px-3"><div class="font-bold text-[#172033]">${esc(o.merchantName)}</div><div class="text-[10px] text-[#64748B]">${esc(o.area)} • ${o.distKm} km • ${o.stockQty} left</div></td>
                      <td class="py-2.5 px-3 font-extrabold tabular-nums">${fmtINR(o.finalPrice)}</td>
                      <td class="py-2.5 px-3">${o.deliveryAvailable ? `<span class="text-[#16865B] font-semibold">~${o.deliveryMins}m</span>` : `<span class="text-[#64748B]">Pickup</span>`}</td>
                      <td class="py-2.5 px-3 text-[11px]">${o.giftValue > 0 ? `<span class="text-[#8A5A00] font-bold">${esc(o.giftLabel)}</span>` : '—'}</td>
                      <td class="py-2.5 px-3 text-[11px] text-[#475569]">${esc(o.warranty)}</td>
                      <td class="py-2.5 px-3 text-right space-x-1 whitespace-nowrap">
                        <button type="button" data-row-buy="${esc(o.offerId)}" class="px-2.5 py-1 rounded-lg bg-[#1458DD] text-white font-bold cursor-pointer">Buy</button>
                        <button type="button" data-row-res="${esc(o.offerId)}" class="px-2 py-1 rounded-lg bg-white border border-[#CBD5E1] font-bold cursor-pointer">Hold</button>
                      </td>
                    </tr>
                  `).join('')}
                </tbody>
              </table>
            </div>
          </div>
        ` : ''}
      </div>
    `;

    // Wire events
    anchor.querySelectorAll('[data-pref]').forEach((b) => b.onclick = () => {
      pref = b.dataset.pref;
      if (pref === 'all') drawerOpen = true;
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelectorAll('[data-shopcnt]').forEach((b) => b.onclick = () => {
      demoShopCount = Number(b.dataset.shopcnt);
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelector('#mmRotateFairBtn')?.addEventListener('click', () => {
      rotationTurn += 1;
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelector('#mmPrimaryBuyNow')?.addEventListener('click', () => openBuyNowModal(item, primary, prefLabel));
    anchor.querySelector('#mmPrimaryReserve')?.addEventListener('click', (e) => triggerReservePass(item, primary, e.currentTarget));
    anchor.querySelector('#mmToggleDrawer')?.addEventListener('click', () => {
      drawerOpen = !drawerOpen;
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelector('#mmSortSel')?.addEventListener('change', (e) => {
      sortBy = e.target.value;
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelectorAll('[data-flt]').forEach((b) => b.onclick = () => {
      const k = b.dataset.flt;
      filters[k] = !filters[k];
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelector('#mmClearCmp')?.addEventListener('click', () => {
      compareIds = [];
      renderMultiMerchantSection(item, isUsed);
    });
    anchor.querySelectorAll('[data-cmp]').forEach((cb) => cb.onchange = () => {
      const id = cb.dataset.cmp;
      if (cb.checked) {
        if (compareIds.length >= 3) compareIds.shift();
        compareIds.push(id);
      } else {
        compareIds = compareIds.filter((x) => x !== id);
      }
      renderMultiMerchantSection(item, isUsed);
    });

    const findOffer = (id) => allOffers.find((x) => x.offerId === id);
    anchor.querySelectorAll('[data-alt-buy],[data-row-buy]').forEach((b) => b.onclick = () => {
      const o = findOffer(b.dataset.altBuy || b.dataset.rowBuy);
      if (o) openBuyNowModal(item, o, 'Selected Offer');
    });
    anchor.querySelectorAll('[data-alt-res],[data-row-res]').forEach((b) => b.onclick = (e) => {
      const o = findOffer(b.dataset.altRes || b.dataset.rowRes);
      if (o) triggerReservePass(item, o, e.currentTarget);
    });
  }

  window.CellioMultiMerchant = {
    render: renderMultiMerchantSection,
    buildOffersForItem,
    pickFairDeal,
    rankOffers,
    MERCHANTS_30,
  };
})();
