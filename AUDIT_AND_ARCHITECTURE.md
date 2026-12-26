# Cellio — Audit, Architecture & Quality Record

**Updated:** 2026-12-26 (local audited build — **NOT** yet deployed to GitHub Pages; awaiting founder approval)
**Backup Checkpoint:** `/home/jayesh/.gemini/antigravity/brain/257140e9-999b-41f7-baf2-45ae16be1368/scratch/checkpoint_pre_audit/`
**Note on Review Method:** Three independent read-only subagent audits (Product/Marketplace/Trust, UX/IA/Content/WCAG 2.2 AA, and Engineering/Performance/Security/QA) were run in parallel against the pre-audit codebase. These are **structured AI specialist reviews**, not independent human experts or real user research.

---

## 1. Product Understanding & Stakeholder Ecosystem
- **Core Model:** Zero-inventory hyperlocal bridge marketplace for Vapi, Gujarat (expanding to Daman, Silvassa, Valsad). Connects customers with local shops for New Phones, Used Phones (direct shop stock), Sell Old Phone (C2B shop offers), Accessories, and Pilot Laptops/Tablets.
- **Confirmed Founder Constraints:**
  - Zero warehouse inventory; no Cashify-style refurbished sourcing.
  - No public "Lowest Price" sort — fair shop rotation prevents destructive local price wars.
  - Keep B2B monetization/wallet mechanics out of the customer-facing interface.
  - Keep Laptops and Tablets clearly labeled as pilot previews.
  - Desktop mega-nav supports hover preview + click-label navigation + accessible chevron menu toggle.
- **Key Stakeholders:**
  1. **First-time local buyers (mobile-first, low–medium tech comfort):** Need clear stock certainty, honest prices, working search, and zero fake ratings/promises.
  2. **Used phone buyers (high trust anxiety):** Need honest sample vs. real unit video distinction, clear condition grading, and counter inspection before paying.
  3. **Used phone sellers (value anxiety):** Need realistic depreciation rules, clear bill/ID safety requirements, and protection against bait-and-switch bids.
  4. **Local shop owners (supply side — future B2B portal):** Need accurate fair rotation, lead qualification, low-effort inventory updates, and clear quote workflows for unpriced models.
  5. **Platform operator:** Needs deploy safety, honest disclosures, XSS/URL hygiene, and clear separation between static prototype and production backend.

---

## 2. Prioritized Audit Backlog & Status

| ID | Sev | Area | Finding | Resolution Status |
|---|---|---|---|---|
| P0-1 | P0 | Security | Exploitable DOM XSS via `#sellModelName` → `createPass()` → unescaped `ordersList.innerHTML` | **FIXED** — `esc()` applied across `ordersList`, `detailShopsList`, `usedGrid`, `renderDir`, `renderAcc`; verified via VM XSS payload test (`<img src=x onerror=alert(1)>`). |
| P0-2 | P0 | Deploy | `deploy_to_github.py` only uploaded `index.html` & `README.md`, omitting `phones-data.js`, `shops-data.js`, and `videos/*` | **FIXED locally** — uploads full bundle + videos; `py_compile` passed (not executed against GitHub yet). |
| P0-3 | P0 | Performance | 16 `<video preload="auto">` elements mounted at initial load (~2.3+ MB range requests on 4G) | **FIXED** — switched to `preload="metadata"` + cleared `detailVid` buffer (`removeAttribute('src'); load()`) on close. |
| P0-4 | P0 | Trust/Data | `pickPhone(/iphone 16/i)` silently fell back to `Apple iPhone 18 Pro Max (₹1,75,990)` under hardcoded `"Apple iPhone 16"` label | **FIXED** — exact match renders real `p.name` & `fmtINR(p.price)` (confirmed `Apple iPhone 18 Pro Max`, `Ref. ₹1,75,990`). |
| P0-5 | P0 | Business Logic | `price === 0` (`Price on request`) phones showed `(In Stock)`, `Reserve at Shop`, `+ ₹199`, and `₹0` in `Orders` | **FIXED** — routed strictly to `Request exact quote`; `Orders` displays `o.priceLabel` (`Price on request`). |
| P0-6 | P0 | Trust/Data | `usedGradeScale` graded used phones by **price** (`Redmi Note 13 Pro` clean/90% got `Fair`) | **FIXED** — added explicit `grade` field (`Good`/`Superb`/`Sample`). |
| P0-7 | P0 | Trust/UX | Instant `"Confirmed"` hold pass with no shop reply, no cancel flow, and fake wallet deduction wording | **FIXED** — renamed to `Demo Hold Request — Awaiting Shop Reply`, `₹0 charged now`, added `Copy Code`, `Cancel Demo`, and `Remove`. |
| P1-1 | P1 | A11y | All 5 modals lacked `role="dialog"`, `aria-modal`, focus trap, focus restoration, and `Escape` close | **FIXED** — unified `openModal()` / `closeModal()` controller with focus trap, `Escape`, backdrop click, and reel keyboard/swipe navigation. |
| P1-2 | P1 | A11y/Nav | 8/9 mega-dropdowns unreachable via keyboard/touch; hover+click conflict closed dropdown immediately on desktop; mobile tap left menu open | **FIXED** — split label + chevron button (`aria-expanded`, `aria-controls`); restricted hover-open to `(hover: hover) and (pointer: fine)` + `>= 1024px`; hover→click pins menu open; added `max-h-[70vh] overflow-y-auto`. Browser-verified at `1440/768/390/360px`. |
| P1-3 | P1 | IA/Search | `#allHeroSearchForm` advertised `"MacBook"`/`"charger"`/`"Gunjan"` but redirected to New Phones with 0 results | **FIXED** — added unified cross-category `#allSearchResults` covering New, Used, Laptops, Tablets, Accessories, and Shops. |
| P1-4 | P1 | Data | 73 Daman/Silvassa/Dabhel/Dunetha Google Maps URLs incorrectly contained `Gujarat, India`; 6 Apple flagships tagged `"5G Budget"` | **FIXED locally** — corrected to `Dadra and Nagar Haveli and Daman and Diu, India`; Apple flagships retagged `["Flagship", "Camera"]`. |
| P1-5 | P1 | Logic | Estimator `₹1,500` floor priced ₹1,000 phones above purchase price; blank input silently used `₹17,000`; missing-bill capped at `₹800`; B2B wallet leak | **FIXED** — inline `#sellPriceErr` validation, proportional deductions, clamped strictly below purchase price, word-boundary brand regex, full preset resets, B2B wallet text removed. |
| P1-6 | P1 | Functional | `#ddSort` ignored `state.sort`; `Used Phones` reels ignored filters & lacked Pause/Resume control (WCAG 2.2.2) | **FIXED** — wired `nearest`/`delivery`/`emi` sorting; filtered reels sync with brand/price; added `#toggleAutoplayBtn`, `visibilitychange`, and `prefers-reduced-motion`. |
| P1-7 | P1 | Responsive | Mobile `360px` & `390px` horizontal overflow (+42px / +12px): clipped `Holds (1)` & protruding hero `Search` button | **FIXED** — compact mobile header + `max-w-[116px] min-w-0` zone select + `min-w-0 w-full` on `#allHeroSearch`. Browser-verified **0px overflow** across all 5 widths. |
| P1-8 | P1 | Honesty/UX | Fake `Spec Score`, `Benchmarks`, `4.6/5 Demo Ratings`, duplicate zoom-cropped `Angles`, fake `Real Video` / `Verified counter` / `Jo dekhoge wahi milega`, fictional shop names | **FIXED** — removed fake ratings/scores/benchmarks/crops, labeled sample videos & `Sample Shop A–F` honestly, added IMEI/ID safety note. |
| P2-1 | P2 | CSS/A11y | Tailwind v4-only classes (`shadow-xs`, `rounded-xs`, `backdrop-blur-xs`) ignored by v3 Play CDN; low contrast muted/orange/teal text; missing `rel="noopener noreferrer"` & `(opens in new tab)` | **FIXED** — replaced v4 classes, darkened key colors (`#C2410C`, `#115E59`, `#475569`), added `rel="noopener noreferrer"`, sr-only external indicators, `focus-visible` rings, skip link, and `localStorage` persistence. |
| P2-2 | P2 | Functional | Detail `backFromDetailBtn` opened from `All` jumped to `New`; `#reqForm` had no phone validation or saved history; duplicate `#ddType`/`#ddBrand`/`#ddSegment` controls; `alert()` on 4th compare | **FIXED** — `state.prevNav` tracking, 10-digit Indian mobile validation + saved `REQ-XXXX` entries, single-source-of-truth pills, `#toastBanner` replacing `alert()`, `debounce(150ms)`, dynamic `document.title`. |

---

## 3. Cross-Role Disagreements & CPO Resolutions
1. **Desktop Hover Mega-Menu vs. Strict Click-Only Accessibility:** UX/A11y pushed for click-only disclosure buttons everywhere; founder requirement wanted desktop hover preview + click-label navigation. **Resolution:** Hybrid split trigger — label navigates (`click`) and previews (`hover` on fine-pointer `>=1024px` screens only); separate chevron `<button>` (`aria-expanded`, `aria-controls`, `Escape`) pins/toggles menu for keyboard & touch.
2. **Visual Richness (`94% Spec Score`, `4.8★`, `Angles`) vs. Marketplace Trust:** Visual design originally kept dashboard-style score bars and star pills for scannability; Trust & Safety + End-User Advocate challenged them as fabricated claims. **Resolution:** Removed all unbacked scores, ratings, benchmarks, and duplicate cropped angles; replaced with crisp factual specs, single official photo + zoom toggle, and honest `Sample Demo` tags.
3. **Estimator `AI Valuation` Branding vs. Technical Honesty:** Product prompt asked for an AI module; Engineering & Trust flagged that static HTML has no LLM/vision model. **Resolution:** Renamed to **`Smart Price Estimator (Rule-Based Preview)`** with explicit notice that real photo-inspection AI requires a live backend.
4. **Autoplay Used Reels vs. WCAG 2.2.2 & Data Usage:** Product wanted one-by-one auto-play reels; Accessibility & Performance flagged motion sensitivity and cold-4G bandwidth. **Resolution:** Keep sequential previews with `preload="metadata"`, auto-pause when `prefers-reduced-motion` is set or tab is hidden, and provide an explicit `#toggleAutoplayBtn` (`Pause Auto` / `Resume Auto`).

---

## 4. Verification Results (Actual Executed Checks)
- **Static & Syntax Checks:** `python3 -m py_compile deploy_to_github.py` (`RC 0`); `node --check` on `shops-data.js`, `phones-data.js`, and extracted inline `<script>` (`RC 0`); `MISSING_DOM_IDS: []`; zero remaining `ddType`/`ddBrand`/`ddSegment`/`state.wallet`/`alert(`/`shadow-xs`/`rounded-xs`/`preload="auto"`/`Real Video`/`Verified counter`/`Jo dekhoge`/`onclick=` code hits.
- **Node VM Functional & Security Smoke Suite (`13/13 PASS`):** Dataset counts (`133`/`173`/`11`), exact `Apple iPhone 18 Pro Max` promo card check, all 133 new + 11 used `openDetail()`, `backFromDetailBtn` returning to `All`, `price === 0` quote routing, `u6` grade `'Good'`, unified search (`MacBook`, `charger`, `Gunjan`, empty), estimator edge cases (blank error, `₹1,000` ceiling, `₹17,000` Moto G86 Power, `₹1.5L` missing bill), filtered reels empty state, **XSS payload escaping** in `ordersList`, `#reqForm` phone validation, New Phones sorting, directory empty state + `noopener noreferrer`.
- **Real Browser QA (`http://127.0.0.1:8765/index.html`, re-verified after fixes):**
  - Desktop `1440×900` & `1024×768`: **0px** horizontal overflow; mega-nav hover+click pins open, second click & `Escape` close; offer carousel, brand strip, unified search, New/Used/Sell/Directory flows **PASS**.
  - Tablet `768×1024`: **0px** overflow; clicking `New Phones` navigates cleanly without leaving `#megaDropdown` open.
  - Mobile `390×844` & `360×800`: **0px** overflow; `Holds (1)` right edges `363px` (<= `375px`) and `333px` (<= `345px`); Home `Search` fits cleanly inside hero card (`335px`/`359px` and `305px`/`329px`); `#megaDropdown` scrolls internally (`max-h-[70vh] overflow-y-auto`).
  - Console errors: **0** across all checks. (Only expected `net::ERR_ABORTED` cancellations on video range requests during rapid tab switches.)

---

## 5. Honest Quality Gates (0–100, Evidence-Based — Not Inflated)

| Dimension | Score | Evidence / Why Not Higher |
|---|---:|---|
| User experience & ease of use | 84 | Clean flows, unified search, honest empty states, mobile-verified. Typing-live search on Home & blur-free Sell validation still polishable. |
| Visual design quality | 83 | Crisp light marketplace aesthetic, equal-height zoom-safe cards, no clutter. Product imagery relies on external GSMArena hotlinks. |
| Information architecture | 86 | Clear 8-tab hub + hybrid mega-nav + back-nav history. Mobile nav strip still scrolls horizontally past 3 tabs. |
| Marketplace practicality | 79 | Respects zero-inventory, fair rotation, and quote-only flows — **but** no merchant portal, live stock, or real WhatsApp loop yet. |
| Stakeholder alignment | 82 | Separates consumer vs. B2B concerns clearly; needs real Vapi shop-owner interviews to test willingness to update stock & pay. |
| Functional correctness | 88 | 13/13 VM tests + browser QA pass across major flows; still lacks real backend state transitions. |
| Responsive behaviour | 88 | **0px overflow** browser-verified at `360/390/768/1024/1440px`. |
| Accessibility (WCAG 2.2 AA) | 82 | Skip link, focus-trap modals, `Escape`, `aria-expanded`, `aria-live`, `prefers-reduced-motion`, Pause Autoplay, darkened key colors. No screen-reader (NVDA/VoiceOver) manual test yet. |
| Trust & transparency | 85 | Removed fake ratings/scores/real-video claims; explicit `Demo` & `Sample` notices and IMEI/ID warning. Real KYC/verification requires backend. |
| Security | 76 | Fixed DOM XSS & added `safeUrl()`/`rel="noopener noreferrer"`; still static client HTML with no CSP header, auth, CSRF, or rate limiting. |
| Performance | 74 | Switched videos to `preload="metadata"`, lazy images, debounced inputs, zero-error loads. Still uses ~350KB `cdn.tailwindcss.com` JIT + single-file HTML + unoptimized MP4 hosting. |
| Design consistency | 85 | Unified card/button/modal patterns and v3-valid classes. Some minor inline utility repetition remains. |
| Edge-case handling | 84 | Empty states, validation, `price === 0` routing, video error auto-advance, `localStorage` fallback. Offline/slow-3G throttling untested. |
| Code maintainability | 68 | Single 3,450-line `index.html` without modules, TypeScript, or build step. Acceptable for pilot demo, must split for production. |
| Business objective alignment | 78 | Strong investor/shop-pitch prototype; **cannot validate real conversion, inventory accuracy, or monetization without Vapi pilot**. |

> **Production Readiness Verdict:** **NOT production-ready** (static client-side prototype only). **Ready for founder review, GitHub Pages demo deployment (pending explicit approval), and in-person Vapi shop-owner walkthroughs.**

---

## 6. Remaining Limitations & Backend Dependencies (Cannot Fix in Static HTML)
1. Authentication / OTP / role permissions (customer vs. merchant vs. admin).
2. Real database & live inventory sync (API + freshness TTL so shops can confirm stock within 10 min).
3. Real payments, refundable hold escrow, UPI payouts, GST invoicing & refund automation (Razorpay/Cashfree).
4. SMS / WhatsApp confirmation codes & push alerts (`VM-XXXX` / `REQ-XXXX` currently stay in `localStorage`).
5. Real photo-inspection AI valuation (requires Vision/ML API + market resale comps DB).
6. Merchant KYC, real IMEI-matched video uploads, dispute resolution & verified review moderation.
7. Security headers (CSP), server-side validation, rate limiting, and audit logs.
8. Replacing `cdn.tailwindcss.com` with compiled CSS + modular component build (Vite/Next.js) + CDN/HLS video streaming.
9. 31 phone models and all pilot laptops/tablets still lack linked reference photos.
10. Real human usability testing (Vapi shop owners + Gujarati/Hindi/English speaking buyers) & screen-reader testing (NVDA/TalkBack).
