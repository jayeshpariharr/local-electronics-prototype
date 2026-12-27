/**
 * Cellio Shared Hyperlocal Advertising & Campaign Engine (Prototype)
 * Single source of truth for Customer Marketplace (index.html) & Partner Portal (merchant-portal.html).
 * Stores campaigns & local demo metrics in localStorage (cellio_ad_campaigns_v1).
 * Features: Unique Placement IDs, contextual targeting, frequency cap, anti-dominance fairness,
 * organic fallback content, separate desktop/mobile creative support, and status history log.
 * NOTE: Prototype only — no live billing, no external ad server, no personal data tracking.
 */
(function (global) {
  const STORAGE_KEY = 'cellio_ad_campaigns_v1';
  const SESSION_CAP_DEFAULT = 3;

  const AREAS = [
    { id: 'all', label: 'All Areas' },
    { id: 'gunjan', label: 'Gunjan' },
    { id: 'chala', label: 'Chala' },
    { id: 'gidc', label: 'GIDC' },
    { id: 'vapi', label: 'Vapi (Full City)' },
    { id: 'daman', label: 'Daman' },
    { id: 'silvassa', label: 'Silvassa' },
    { id: 'valsad', label: 'Valsad' }
  ];

  const CATEGORIES = [
    { id: 'all', label: 'All Categories' },
    { id: 'new', label: 'New Phones' },
    { id: 'used', label: 'RePick' },
    { id: 'sell', label: 'Sell & Upgrade' },
    { id: 'accessories', label: 'Accessories' },
    { id: 'audio', label: 'Audio' },
    { id: 'laptops', label: 'Laptops' },
    { id: 'tablets', label: 'Tablets' },
    { id: 'repair', label: 'Repair' }
  ];

  const AD_INVENTORY = [
    { id: 'hero', placementId: 'HOME-HERO-01', label: 'Premium Homepage Banner', slot: 'Home Hero Carousel (2:1 desktop / 16:9 mobile)', maxPerShop: 1, models: ['Fixed Duration', 'CPM (Future)', 'CPC (Future)'], desc: 'Manual swipeable top carousel immediately after primary category navigation.', estNote: 'Commercial rate TBD' },
    { id: 'cat', placementId: 'CAT-HEADER-01', label: 'Category Header Banner', slot: 'Category Top (New, RePick, Acc., etc.)', maxPerShop: 1, models: ['Fixed Duration', 'CPM (Future)'], desc: 'Contextual artwork shown only when shoppers browse the matching category.', estNote: 'Commercial rate TBD' },
    { id: 'mid', placementId: 'HOME-MID-01', label: 'Festive & Mid-Feed Poster', slot: 'Homepage Between Organic Sections (3:1)', maxPerShop: 1, models: ['Fixed Duration'], desc: 'Full-width image-led seasonal, weekend, combo, or brand launch poster.', estNote: 'Seasonal package TBD' },
    { id: 'card', placementId: 'SEARCH-CTX-01', label: 'Sponsored Product Card', slot: 'Contextual Search & In-Feed Strip', maxPerShop: 1, models: ['CPC (Future)', 'Fixed Duration'], desc: 'Highlighted offer card matched strictly to search intent or category.', estNote: 'Commercial rate TBD' },
    { id: 'local', placementId: 'LOCAL-AREA-01', label: 'Local Area Promotion', slot: 'Gunjan / Chala / GIDC / Daman / Silvassa / Valsad', maxPerShop: 1, models: ['Fixed Duration'], desc: 'Hyperlocal shop promotion targeted by area radius without personal data.', estNote: 'Area-scoped rate TBD' },
    { id: 'festive', placementId: 'FESTIVE-PKG-01', label: 'Festive Advertising Package', slot: 'Multi-Slot Bundle (Home + Category)', maxPerShop: 1, models: ['Fixed Duration'], desc: 'Diwali, Navratri, New Year & Weekend launch package across placements.', estNote: 'Custom seasonal package TBD' }
  ];

  const THEMES = {
    'royal': 'bg-gradient-to-br from-[#103FA3] via-[#1458DD] to-[#15243B] text-white',
    'festive': 'bg-gradient-to-br from-[#451A03] via-[#9A3412] to-[#15243B] text-white',
    'amber': 'bg-gradient-to-br from-[#FFF3D1] via-[#FFE8A3] to-[#FFF9E6] text-[#172033] border border-[#F3DCA0]',
    'soft-blue': 'bg-gradient-to-br from-[#EFF5FF] via-[#DCE8FF] to-[#FFFFFF] text-[#172033] border border-[#DCE8FF]',
    'navy': 'bg-gradient-to-br from-[#15243B] via-[#1E3A5F] to-[#103FA3] text-white',
    'emerald': 'bg-gradient-to-br from-[#064E3B] via-[#16865B] to-[#15243B] text-white'
  };

  // Organic Cellio-owned fallback content when no paid ad matches a placement or area
  const ORGANIC_FALLBACKS = {
    hero: {
      id: 'CELLIO-GUIDE-01', placementId: 'HOME-HERO-01', shop: 'Cellio Guide', isOrganic: true,
      type: 'Platform Discovery', placement: 'hero', area: 'all', category: 'all',
      title: 'Inspect Locally. Decide With Confidence.',
      sub: 'Compare estimated prices, inspect RePick devices with video previews, and reserve to check in person before paying.',
      cta: 'Explore New Phones', targetTab: 'new', theme: 'soft-blue',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-ultra-5g-sm-s928.jpg'
    },
    used: {
      id: 'CELLIO-ORG-USED', placementId: 'CAT-REPICK-01', shop: 'Cellio Guide', isOrganic: true,
      type: 'Buyer Tip', placement: 'cat', area: 'all', category: 'used',
      title: 'Inspect Every RePick Phone Before Paying',
      sub: 'Check cosmetic condition, battery health, bill availability & repair history separately at the shop counter.',
      cta: 'Browse RePick', targetTab: 'used', theme: 'soft-blue',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13.jpg', img2: ''
    },
    sell: {
      id: 'CELLIO-ORG-SELL', placementId: 'CAT-SELL-01', shop: 'Cellio Guide', isOrganic: true,
      type: 'Seller Tip', placement: 'cat', area: 'all', category: 'sell',
      title: 'Your Phone Number Stays Private During Bidding',
      sub: 'Compare Shop Offers privately — contact details unlock only after you accept an offer.',
      cta: "Check Phone's Value", targetTab: 'sell', theme: 'amber',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14.jpg', img2: ''
    }
  };

  // Realistic, clearly-labeled prototype seed campaigns covering every requested ad format
  const SEED_CAMPAIGNS = [
    {
      id: 'CMP-101', placementId: 'HOME-HERO-01', shop: 'Gunjan Mobile Hub (Demo)', type: 'Brand Launch Banner', placement: 'hero',
      area: 'gunjan', category: 'new', brand: 'iQOO', budgetRange: '50k+',
      title: 'iQOO 15 & Flagship Launch Week',
      sub: 'Live display models in Gunjan & Chala. Check estimated price & reserve to inspect sealed stock.',
      cta: 'Explore New Phones', targetTab: 'new', theme: 'royal',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/vivo-iqoo-15.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-16.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 4500, spend: null, startDate: '2026-12-20', endDate: '2027-01-10',
      freqCap: 3, status: 'active', impressions: 412, clicks: 38, enquiries: 6, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-102', placementId: 'HOME-HERO-01', shop: 'Chala Tech Gallery (Demo)', type: 'Festive & Weekend Poster', placement: 'hero',
      area: 'all', category: 'new', brand: 'Samsung', budgetRange: '25-50k',
      title: 'Weekend & Festive Upgrade Days',
      sub: 'Ask nearby stores about seasonal exchange bonus, card offers & GST billing on Samsung & OnePlus.',
      cta: 'Browse Phones', targetTab: 'new', theme: 'festive',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-ultra-5g-sm-s928.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/oneplus-13.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 6000, spend: null, startDate: '2026-12-18', endDate: '2027-01-15',
      freqCap: 3, status: 'active', impressions: 530, clicks: 51, enquiries: 9, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-18', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-103', placementId: 'HOME-HERO-01', shop: 'Vapi RePick Counter (Demo)', type: 'RePick Dealer Promotion', placement: 'hero',
      area: 'vapi', category: 'used', brand: 'Apple', budgetRange: '25-50k',
      title: 'RePick Phones — Inspect Before You Pay',
      sub: 'Previously owned iPhone, Samsung & Pixel models with actual unit videos and separated battery notes.',
      cta: 'Browse RePick', targetTab: 'used', theme: 'soft-blue',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-15.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/google-pixel-8-pro.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 3200, spend: null, startDate: '2026-12-20', endDate: '2027-01-20',
      freqCap: 3, status: 'active', impressions: 318, clicks: 29, enquiries: 5, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-104', placementId: 'HOME-HERO-01', shop: 'GIDC Gadget Square (Demo)', type: 'Area-Specific Campaign', placement: 'hero',
      area: 'all', category: 'accessories', brand: 'All', budgetRange: 'under-15k',
      title: 'Same-Day Counter Pickup Around Vapi',
      sub: 'Local shops in Gunjan, Chala, GIDC, Daman & Silvassa ready for quick accessories & phone pickup.',
      cta: 'Shops Near You', targetTab: 'directory', theme: 'navy',
      img: 'https://image01-in.oneplus.net/media/202409/02/94234eb859fb2c66e39137e1d000eb89.png?x-amz-process=image/format,webp/quality,Q_80',
      img2: 'https://i03.appmifile.com/373_item_in/25/06/2026/d10ec3a6d26afc641892d8a02c4249db.png',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 2500, spend: null, startDate: '2026-12-22', endDate: '2027-01-31',
      freqCap: 3, status: 'active', impressions: 274, clicks: 22, enquiries: 4, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-22', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-105', placementId: 'HOME-MID-01', shop: 'Shree Ganesh Mobiles (Demo)', type: 'Exchange Bonus Banner', placement: 'mid',
      area: 'all', category: 'sell', brand: 'All', budgetRange: 'all',
      title: 'Festive Exchange Bonus — Upgrade Smarter',
      sub: 'Bring your current phone, compare Shop Offers privately, and ask about counter exchange top-ups.',
      cta: "Check Phone's Value", targetTab: 'sell', theme: 'amber',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-14.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s23-ultra-5g.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 3500, spend: null, startDate: '2026-12-19', endDate: '2027-01-19',
      freqCap: 3, status: 'active', impressions: 289, clicks: 31, enquiries: 7, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-19', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-106', placementId: 'CAT-ACC-01', shop: 'Sound & Shield Store (Demo)', type: 'Accessories Combo Poster', placement: 'cat',
      area: 'all', category: 'accessories', brand: 'OnePlus', budgetRange: 'under-15k',
      title: 'Charger + Case + Glass Combo Poster',
      sub: 'Ask participating local counters about starter protection bundles when buying a phone or earbuds.',
      cta: 'View Accessories', targetTab: 'accessories', theme: 'soft-blue',
      img: 'https://image01-in.oneplus.net/media/202605/09/964bfb5c99da7adf3389a342a4f2db6a.png',
      img2: 'https://image01-in.oneplus.net/media/202409/02/94234eb859fb2c66e39137e1d000eb89.png?x-amz-process=image/format,webp/quality,Q_80',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 1999, spend: null, startDate: '2026-12-20', endDate: '2027-01-20',
      freqCap: 3, status: 'active', impressions: 210, clicks: 19, enquiries: 3, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-107', placementId: 'CAT-LAPTOP-01', shop: 'Vapi Laptop Point (Demo)', type: 'Category Banner', placement: 'cat',
      area: 'all', category: 'laptops', brand: 'Apple', budgetRange: '50k+',
      title: 'MacBook & Student Laptop Desk',
      sub: 'Compare new and RePick laptops locally — ask about RAM upgrades, bags & GST invoice at counter.',
      cta: 'Browse Laptops', targetTab: 'laptops', theme: 'navy',
      img: 'https://cdsassets.apple.com/live/SZLF0YNV/images/sp/111867_SP869-2022-macbook-air-m2-colors.png',
      img2: 'https://hp.widen.net/content/njsgcb4hp9/webp/njsgcb4hp9.png',
      mobileImg: '',
      pricingModel: 'CPM (Future)', budget: 2800, spend: null, startDate: '2026-12-20', endDate: '2027-01-25',
      freqCap: 3, status: 'active', impressions: 165, clicks: 14, enquiries: 2, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-108', placementId: 'CAT-TABLET-01', shop: 'StudyTab Hub Chala (Demo)', type: 'Category Banner', placement: 'cat',
      area: 'all', category: 'tablets', brand: 'Apple', budgetRange: '25-50k',
      title: 'iPad & Galaxy Tab Study Season',
      sub: 'Stylus-ready tablets for students & work across Vapi, Daman & Silvassa shops.',
      cta: 'Browse Tablets', targetTab: 'tablets', theme: 'royal',
      img: 'https://cdsassets.apple.com/live/7WUAS350/images/tech-specs/ipad-air-11-inch-m2.png',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-tab-s9-fe-10-.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 2200, spend: null, startDate: '2026-12-20', endDate: '2027-01-20',
      freqCap: 3, status: 'active', impressions: 142, clicks: 11, enquiries: 2, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-109', placementId: 'CAT-REPAIR-01', shop: 'QuickFix Care Partner (Demo)', type: 'Repair Service Ad', placement: 'cat',
      area: 'all', category: 'repair', brand: 'All', budgetRange: 'all',
      title: 'Screen, Battery & Charging Care Nearby',
      sub: 'Connect with local repair technicians via Private Calling (calls may be recorded for safety).',
      cta: 'Request Repair', targetTab: 'repair', theme: 'emerald',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13.jpg',
      img2: '', mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 1499, spend: null, startDate: '2026-12-20', endDate: '2027-01-31',
      freqCap: 3, status: 'active', impressions: 196, clicks: 23, enquiries: 8, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-110', placementId: 'CAT-AUDIO-01', shop: 'Daman Sound Studio (Demo)', type: 'Audio Promo Card', placement: 'cat',
      area: 'all', category: 'audio', brand: 'Sony', budgetRange: 'under-15k',
      title: 'Earbuds, ANC Headphones & Neckbands',
      sub: 'Test comfort and sound in person at local audio counters before purchase.',
      cta: 'View Audio', targetTab: 'audio', theme: 'royal',
      img: 'https://www.sony.co.in/image/aecb44d1ed9d12d83c2736daa1786b75?fmt=png-alpha&wid=1578&hei=1050&bgcolor=F6F9FF',
      img2: 'https://image01-in.oneplus.net/media/202406/19/c75bad81143be557839190d5a663e5cf.png',
      mobileImg: '',
      pricingModel: 'CPC (Future)', budget: 1800, spend: null, startDate: '2026-12-21', endDate: '2027-01-20',
      freqCap: 3, status: 'pending', impressions: 0, clicks: 0, enquiries: 0, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-21', status: 'pending', note: 'Awaiting admin review' }]
    },
    {
      id: 'CMP-111', placementId: 'LOCAL-AREA-01', shop: 'Silvassa Mobile Mart (Demo)', type: 'Local Area Campaign', placement: 'local',
      area: 'silvassa', category: 'new', brand: 'Vivo', budgetRange: '15-25k',
      title: '5G Upgrade Offers in Silvassa',
      sub: 'Visit partner counters near Silvassa main road for live demos & exchange check.',
      cta: 'Explore 5G Phones', targetTab: 'new', theme: 'soft-blue',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/vivo-iqoo-13.jpg',
      img2: '', mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 1500, spend: null, startDate: '2026-12-20', endDate: '2027-01-10',
      freqCap: 3, status: 'active', impressions: 88, clicks: 7, enquiries: 1, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-20', status: 'active', note: 'Demo seed approved' }]
    },
    {
      id: 'CMP-112', placementId: 'CAT-REPICK-01', shop: 'Valsad Flagship Desk (Demo)', type: 'EMI Promotion', placement: 'cat',
      area: 'all', category: 'used', brand: 'Samsung', budgetRange: '25-50k',
      title: 'RePick Flagships — Ask About Easy EMI',
      sub: 'Compare actual unit videos & battery health on Galaxy S-series and iPhone models.',
      cta: 'Explore RePick', targetTab: 'used', theme: 'amber',
      img: 'https://fdn2.gsmarena.com/vv/bigpic/samsung-galaxy-s24-ultra-5g-sm-s928.jpg',
      img2: 'https://fdn2.gsmarena.com/vv/bigpic/apple-iphone-13.jpg',
      mobileImg: '',
      pricingModel: 'Fixed Duration', budget: 2400, spend: null, startDate: '2026-12-19', endDate: '2027-01-15',
      freqCap: 3, status: 'active', impressions: 173, clicks: 16, enquiries: 3, reservations: 0, conversions: 0, isSeed: true,
      history: [{ at: '2026-12-19', status: 'active', note: 'Demo seed approved' }]
    }
  ];

  // Track session frequency caps cleanly without personal data
  const sessionViews = {};

  function placementIdFor(placement, category) {
    if (placement === 'hero') return 'HOME-HERO-01';
    if (placement === 'mid') return 'HOME-MID-01';
    if (placement === 'local') return 'LOCAL-AREA-01';
    if (placement === 'card') return 'SEARCH-CTX-01';
    if (placement === 'festive') return 'FESTIVE-PKG-01';
    const catMap = { used: 'CAT-REPICK-01', sell: 'CAT-SELL-01', accessories: 'CAT-ACC-01', audio: 'CAT-AUDIO-01', laptops: 'CAT-LAPTOP-01', tablets: 'CAT-TABLET-01', repair: 'CAT-REPAIR-01', new: 'CAT-NEW-01' };
    return catMap[category] || 'CAT-HEADER-01';
  }

  function loadCampaigns() {
    try {
      const raw = global.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length) return parsed;
      }
    } catch (_) {}
    return SEED_CAMPAIGNS.map(c => ({ ...c }));
  }

  function saveCampaigns(list) {
    try { global.localStorage.setItem(STORAGE_KEY, JSON.stringify(list)); } catch (_) {}
  }

  function isAreaMatch(campArea, userZone) {
    if (!campArea || campArea === 'all') return true;
    if (!userZone || userZone === 'all') return true;
    if (campArea === 'vapi' && (userZone === 'gunjan' || userZone === 'chala' || userZone === 'gidc' || userZone === 'vapi')) return true;
    return campArea === userZone;
  }

  function getActiveCampaigns({ placement, category, area, brand, budgetRange, query } = {}) {
    const today = new Date().toISOString().slice(0, 10);
    const list = loadCampaigns();
    return list.filter(c => {
      if (c.status !== 'active') return false;
      if (c.startDate && c.startDate > today) return false;
      if (c.endDate && c.endDate < today) return false;
      if (placement && c.placement !== placement) return false;
      if (category && category !== 'all' && c.category !== 'all' && c.category !== category) return false;
      if (area && !isAreaMatch(c.area, area)) return false;
      if (brand && brand !== 'all' && c.brand && c.brand !== 'All' && c.brand.toLowerCase() !== String(brand).toLowerCase()) return false;
      if (budgetRange && budgetRange !== 'all' && c.budgetRange && c.budgetRange !== 'all' && c.budgetRange !== budgetRange) return false;
      if (query) {
        const q = String(query).toLowerCase().trim();
        const hay = `${c.title} ${c.sub} ${c.brand} ${c.category} ${c.type} ${c.shop}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }

  /**
   * Anti-dominance & frequency-capped fair campaign selector.
   * Ensures at most `maxPerShop` ads from the same merchant appear in one slot,
   * and skips campaigns that exceeded their session frequency cap (unless no others exist).
   */
  function selectFairCampaigns(opts = {}, maxItems = 4, maxPerShop = 1) {
    const pool = getActiveCampaigns(opts);
    const underCap = pool.filter(c => (sessionViews[c.id] || 0) < (Number(c.freqCap) || SESSION_CAP_DEFAULT));
    const source = underCap.length ? underCap : pool;
    const picked = [];
    const shopCounts = {};
    for (const c of source) {
      const k = (c.shop || c.id).toLowerCase();
      if ((shopCounts[k] || 0) >= maxPerShop) continue;
      shopCounts[k] = (shopCounts[k] || 0) + 1;
      picked.push(c);
      if (picked.length >= maxItems) break;
    }
    return picked;
  }

  function getOrganicFallback(key) {
    return ORGANIC_FALLBACKS[key] || ORGANIC_FALLBACKS.hero;
  }

  function recordMetric(id, field) {
    if (!id || String(id).startsWith('CELLIO-')) return;
    if (!['impressions', 'clicks', 'enquiries', 'reservations'].includes(field)) return;
    if (field === 'impressions') sessionViews[id] = (sessionViews[id] || 0) + 1;
    const list = loadCampaigns();
    const target = list.find(c => c.id === id);
    if (!target) return;
    target[field] = (Number(target[field]) || 0) + 1;
    saveCampaigns(list);
  }

  function addCampaign(data) {
    const list = loadCampaigns();
    const today = new Date().toISOString().slice(0, 10);
    const entry = {
      id: 'CMP-' + Math.floor(200 + Math.random() * 799),
      placementId: placementIdFor(data.placement, data.category),
      impressions: 0, clicks: 0, enquiries: 0, reservations: 0, conversions: 0,
      spend: null, freqCap: SESSION_CAP_DEFAULT, isSeed: false,
      status: 'pending',
      history: [{ at: today, status: 'pending', note: 'Submitted by merchant (prototype)' }],
      ...data
    };
    list.unshift(entry);
    saveCampaigns(list);
    return entry;
  }

  function updateCampaignStatus(id, status, note) {
    const allowed = ['active', 'pending', 'paused', 'rejected', 'expired'];
    if (!allowed.includes(status)) return null;
    const list = loadCampaigns();
    const c = list.find(x => x.id === id);
    if (!c) return null;
    c.status = status;
    if (note !== undefined) c.adminNote = String(note);
    if (!Array.isArray(c.history)) c.history = [];
    c.history.unshift({ at: new Date().toISOString().slice(0, 10), status, note: note || `Updated to ${status}` });
    saveCampaigns(list);
    return c;
  }

  function deleteCampaign(id) {
    const list = loadCampaigns().filter(x => x.id !== id);
    saveCampaigns(list);
    return list;
  }

  function resetDemoCampaigns() {
    saveCampaigns(SEED_CAMPAIGNS.map(c => ({ ...c })));
    return loadCampaigns();
  }

  global.CELLIO_ADS = {
    STORAGE_KEY,
    AREAS,
    CATEGORIES,
    AD_INVENTORY,
    THEMES,
    ORGANIC_FALLBACKS,
    placementIdFor,
    loadCampaigns,
    saveCampaigns,
    getActiveCampaigns,
    selectFairCampaigns,
    getOrganicFallback,
    recordMetric,
    addCampaign,
    updateCampaignStatus,
    deleteCampaign,
    resetDemoCampaigns
  };
})(typeof window !== 'undefined' ? window : globalThis);
