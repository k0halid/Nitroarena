# صالة الألعاب — Gaming Lounge Website + Admin Dashboard

A pixel-matched rebuild of the uploaded design, fully data-driven: every price,
image, discount, and piece of text lives in Supabase and is editable from
`/admin/dashboard` — nothing is hardcoded in the source.

## Stack
- **Next.js 14 (App Router) + React + TypeScript + Tailwind CSS** — storefront + admin UI
- **Supabase** — Postgres database, Auth (admin login), Storage (images), Row Level Security

---

## 1. Create the Supabase project
1. Go to https://supabase.com → New Project. Note the **Project URL** and **anon public key**
   (Settings → API).
2. Open the **SQL Editor** in Supabase, paste the entire contents of `supabase/schema.sql`,
   and run it. This creates every table, the storage bucket, RLS policies, and seeds the
   site with the exact games/drinks/snacks/prices from the original design.

## 2. Create your admin login
Supabase Auth stores the actual username/password; `admin_users` just marks who's an admin.

1. Supabase Dashboard → **Authentication → Users → Add user** → enter an email + password.
2. Copy that user's UUID, then in the SQL Editor run:
   ```sql
   insert into admin_users (id, full_name) values ('paste-the-uuid-here', 'Owner');
   ```
3. That email/password is now your Admin Dashboard login at `/admin/login`.
   (Add more admins the same way any time.)

## 3. Configure the app
```bash
cp .env.example .env.local
# then fill in NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_ANON_KEY
```

## 4. Install & run
```bash
npm install
npm run dev
```
- Storefront: http://localhost:3000
- Admin Dashboard: http://localhost:3000/admin/login

## 5. Deploy
Push to GitHub and import into **Vercel** (recommended for Next.js). Add the same two
environment variables in Vercel's project settings. Every push redeploys automatically.

---

## What's editable from the Admin Dashboard (no code required)

| Area | What you can do |
|---|---|
| **Products** | Add/edit/delete any game, drink, or snack. Upload & crop the cover photo, add a multi-image gallery, set prices per pricing mode (single price / 30-60 min / 1-2-3 coins), toggle "available now", show/hide, reorder with ▲▼ |
| **Categories** | Add new sections beyond the original four, rename them, choose their pricing style and which panel of the page they appear in, hide/reorder |
| **Discounts** | Create a % or fixed-amount discount, scope it to one product or a whole category, target a specific price tier or all of them, schedule a start/end date, and flip it on/off with one click. The storefront automatically shows the strikethrough original price next to the discounted price whenever a discount is active |
| **Settings** | Logo/hero image, page background, countdown timer target + label, social handles (Snapchat/TikTok), website label, dark mode |
| **Undo** | The dashboard home page has a one-click "Undo last change" that reverts your most recent edit (backed by the `change_log` table, which also gives you a full audit trail) |
| **Preview** | "👀 معاينة الموقع" in the sidebar opens the live storefront in a new tab — hide a product/category first if you want to stage it before making it public |

The storefront re-fetches data every 30 seconds (ISR), so admin changes appear
live within seconds without a manual rebuild.

---

## Design notes
- Colors, the neon pink/blue borders, the octagonal center frame, and the gold price
  badges are all defined in `tailwind.config.ts` to match the source image's palette.
- Layout: left column = time-priced games panel, right column = coin-priced games panel,
  center = logo/countdown/socials, bottom row = drinks + snacks — matching the original
  composition. Because every section now pulls from the database, you can freely add a
  5th, 6th, etc. category from the dashboard and it will render automatically.
- Font: Tajawal (Google Fonts, Arabic-optimized), full RTL via `dir="rtl"` on `<html>`.
- All images are served through Next/Image with automatic AVIF/WebP optimization from
  Supabase Storage.

## Extending
- Add more pricing tiers or categories entirely from the dashboard — no schema change needed
  for new categories/products, since pricing_mode + panel are just data.
- To add a true "draft vs published" staging flow (separate from is_visible), add a
  `published boolean` column to `products`/`categories` and filter the public queries in
  `app/page.tsx` on it — the admin UI pattern already used for `is_visible` extends directly.
