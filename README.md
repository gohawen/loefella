# Loefella

Bakery website built with React 19, Vite, GSAP, and Supabase.

## Run locally

```bash
npm install
cp .env.example .env   # fill in VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY
npm run dev            # http://localhost:5173
npm run build          # static files in dist/
```

Without `.env`, the app falls back cleanly to local mock data in `src/data/mockData.js` so UI previews still work offline.

## Supabase setup (live demo & production)

1. **Create a Supabase project** at [supabase.com](https://supabase.com).
2. **Run the schema & RLS migration**: open the Supabase **SQL Editor** and run `supabase/migrations/001_schema_and_security.sql`.
3. **Seed the menu & shop settings**: run `supabase/seed.sql` in the **SQL Editor** (safe to re-run; uses `ON CONFLICT DO UPDATE`).
4. **Enable Anonymous Sign-Ins**: in Supabase Dashboard go to **Authentication → Providers → Anonymous Sign-Ins** (or **Auth → Sign In / Providers**) and turn on **Allow anonymous sign-ins**.
   - Every visitor on the Vercel live demo automatically gets a temporary, isolated Supabase Auth session (`auth.uid()`).
   - Visitors can only see their own "Buy again" order history and cannot view other visitors' orders, phone numbers, or delivery addresses.
5. **Deploy to Vercel**:
   - Connect the repository to Vercel and add two Environment Variables:
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Never add `SUPABASE_SERVICE_ROLE_KEY` to Vercel frontend environment variables.

## Security architecture

- **Read-only public catalog**: `shop_settings`, `categories`, `menu_items`, and `catering_packages` allow `SELECT` only via Row Level Security (`RLS`). Visitors cannot alter prices, discounts, or availability.
- **No direct table writes**: `INSERT`, `UPDATE`, and `DELETE` are completely revoked on `orders`, `order_items`, and `catering_bookings`.
- **Server-verified RPCs**: `create_order` and `create_catering_booking` (`SECURITY DEFINER`) recompute prices, discounts, delivery fees, and the 48-hour catering notice check on Postgres, and rate-limit rapid demo submissions per session.

## Where things live

| What | File |
| --- | --- |
| Supabase client & anonymous session helper | `src/lib/supabase.js` |
| Schema, RLS policies & server-verified RPCs | `supabase/migrations/001_schema_and_security.sql` |
| Initial catalog seed (7 categories, 52 items, 3 packages) | `supabase/seed.sql` |
| Data access layer (`fetchCatalog`, `fetchOrders`, `placeOrder`, `bookCatering`) | `src/api.js` |
| Reactive store (live catalog, persisted cart, orders, toast) | `src/store.jsx` |
| Fallback/reference data & pure formatters (`money`, `finalPrice`, `pack`) | `src/data/mockData.js`, `src/data/helpers.js` |
| Menu photos (52) / category covers (7) / hero cut-outs (8) | `src/assets/menu`, `src/assets/categories`, `src/assets/hero` |
| Checkout and catering confirmation | `src/components/PaymentModal.jsx`, `src/pages/Catering.jsx` |
| Vercel deployment headers | `vercel.json` |
