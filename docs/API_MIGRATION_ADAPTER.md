# Consumer Web → `cellio-backend` Migration Adapter Guide

This existing consumer website (`local-electronics-prototype`) currently runs standalone via `localStorage` (`vapi_market_demo_v1`, `cellio_ad_campaigns_v1`) so GitHub Pages demos work with zero backend hosting.

When migrating to the live authoritative `cellio-backend` (`/api/v1`):
1. Replace `PHONE_CATALOG` public reads with `GET /api/v1/b2c/listings?locality=<zone>`.
2. Replace `createPass()` demo holds with `POST /api/v1/b2c/reservations` using a unique `Idempotency-Key` header.
3. Replace Sell & Upgrade Step 4 simulated bids with `POST /api/v1/c2b/requests` and `POST /api/v1/c2b/requests/:id/accept`.
4. Replace `repairReqForm` demo unlock with `POST /api/v1/repair/leads` (server assigns masked IVR proxy number).
5. Preserve all existing trust/UI rules: never display seller `purchaseCost`, `imei1`, or direct contacts publicly.
