# Cellio — Direct Local Electronics Marketplace (Interactive Prototype)

Zero-inventory **hyperlocal bridge marketplace** prototype connecting Vapi customers (plus Silvassa, Daman, Valsad & nearby towns) directly with local mobile & electronics shops — with **no warehouse stock**, **no Cashify-style refurbishing**, and **fair anti-price-war shop rotation**.

> **Important Prototype Status:** All prices, sample shop offers (`Sample Shop A–F`), unit walkthrough videos, estimator outputs, and hold requests (`VM-XXXX` / `REQ-XXXX`) are **client-side demo data** stored locally in `localStorage`. No real payments, SMS, authentication, or live shop inventory connections exist yet.

## What's Inside
- **133 Unique New Phone Models (`phones-data.js`):** 100 Smartphones + 33 Feature Phones across 19 brands (`Apple`, `Google`, `HMD`, `Infinix`, `Jio`, `Lava`, `Motorola`, `Nokia`, `Nothing`, `OPPO`, `OnePlus`, `POCO`, `Realme`, `Samsung`, `TECNO`, `Vivo`, `Xiaomi / Redmi`, `iQOO`, `itel`).
  - **102 models** with verified reference photo URLs (sorted photos-first) + Google Images search link & clean typographic fallback for the remaining 31.
  - **126 priced / price-range models** + **7 `Price on request`** models (routed to quote requests rather than instant holds).
  - Pagination (24 initial + `Load more` / `Show all matching`).
- **173 Public Directory Shops (`shops-data.js`):** Leads across Vapi (53), Silvassa (38), Daman (35), Valsad (24), and nearby towns (23) with belt, category, and source filters plus `Call`, `Maps ↗`, and `Website ↗` links. (Daman/Silvassa Google Maps links corrected to `Dadra and Nagar Haveli and Daman and Diu, India`.)
- **6 Vertical 9:16 Sample MP4 Clips (`videos/`):** Silent H.264 faststart clips (~2.3 MB total) with `preload="metadata"`, sequential preview queue, `Pause Auto` / `Resume Auto` control (honors `prefers-reduced-motion` and tab visibility), and full-screen modal with keyboard/swipe navigation.
- **8 Customer-Facing Views + Product Detail Page:**
  1. `All` — Unified cross-category hub with real model offer carousel, 19-brand grid, category tiles, preview rows, and cross-category search (phones, used units, accessories, laptops, tablets, shops).
  2. `New Phones` — Type/price/need/brand filters, working sort (`Featured`, `Nearest`, `Same-day delivery`, `0% EMI`), side-by-side compare (2–3 phones), and 91mobiles-inspired Product Detail & Specs page with honest reference media and fair shop rotation.
  3. `Used Phones` — Shop-listed sample units with brand/price filtering synced across both the grid and the preview reel strip.
  4. `Sell Phone` — Transparent **rule-based estimator** (purchase price validation, age depreciation, condition/repair/battery rules, proportional accessory deductions) with sample shop offer flow.
  5. `Accessories` — Sample chargers, cases, audio/earbuds, tempered glass, power banks & cables.
  6. `Laptops` *(Pilot Preview)* — Dedicated category preview + enquiry routing.
  7. `Tablets` *(Pilot Preview)* — Dedicated category preview + enquiry routing.
  8. `Local Shops (173)` — Searchable public directory leads with clear source badges (`Web / Chain`, `Google Listed`, `Directory Lead`).

## Project Files
- `index.html` — Single-file frontend prototype (HTML, CSS tokens, Tailwind Play CDN, client-side state & rendering).
- `phones-data.js` — 133 phone models catalog (`window.PHONE_CATALOG`).
- `shops-data.js` — 173 public directory shops (`window.REAL_SHOPS`).
- `videos/` — 6 vertical MP4 preview clips.
- `deploy_to_github.py` — Uploads `index.html`, `phones-data.js`, `shops-data.js`, `README.md`, and `videos/*` via GitHub API (do **not** run without explicit approval).
- `AUDIT_AND_ARCHITECTURE.md` — Persistent audit findings, cross-role decisions, design rules, QA results, limitations, and quality gates.

## Local Preview
Run a static HTTP server from this folder (required so MP4 range requests behave properly):
```bash
python3 -m http.server 8765 --bind 127.0.0.1
```
Then open `http://127.0.0.1:8765/index.html`.

*B2B Merchant Portal features (ad booking, listing packs, commission wallet, real IMEI video uploads, GST invoice verification) are intentionally excluded from this customer-facing prototype.*
