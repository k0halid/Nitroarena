-- ============================================================
-- Gaming Lounge — Supabase schema
-- Run this once in Supabase SQL Editor (or via `supabase db push`)
-- ============================================================

-- Extensions
create extension if not exists "uuid-ossp";

-- ------------------------------------------------------------
-- SITE SETTINGS (logo, banners, socials, countdown, texts)
-- ------------------------------------------------------------
create table if not exists site_settings (
  id int primary key default 1,
  site_title text default 'Gaming Lounge',
  logo_url text,
  hero_frame_url text,
  background_url text,
  website_label text default 'www.',
  snapchat_handle text,
  tiktok_handle text,
  countdown_target timestamptz,
  countdown_label text default 'العرض ينتهي خلال',
  dark_mode boolean default true,
  updated_at timestamptz default now(),
  constraint single_row check (id = 1)
);
insert into site_settings (id) values (1) on conflict (id) do nothing;

-- ------------------------------------------------------------
-- CATEGORIES  (e.g. "مجموعة الألعاب بالوقت", "قسم المشروبات")
-- ------------------------------------------------------------
create table if not exists categories (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  slug text unique not null,
  icon text,                         -- emoji or icon name
  pricing_mode text not null default 'time' check (pricing_mode in ('time','coin','simple')),
  panel text not null default 'left' check (panel in ('left','right','bottom_left','bottom_right')),
  sort_order int not null default 0,
  is_visible boolean not null default true,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- PRODUCTS  (games, drinks, snacks — everything sold)
-- ------------------------------------------------------------
create table if not exists products (
  id uuid primary key default uuid_generate_v4(),
  category_id uuid references categories(id) on delete cascade,
  name text not null,
  description text,
  cover_image_url text,
  is_available boolean not null default true,
  is_visible boolean not null default true,
  sort_order int not null default 0,

  -- SIMPLE pricing (drinks/snacks): single price
  price numeric(10,2),

  -- TIME pricing (games by time): two tiers, e.g. 30 min / 60 min
  price_30min numeric(10,2),
  price_60min numeric(10,2),

  -- COIN pricing (arcade games): 1 / 2 / 3 coin tiers
  price_1coin numeric(10,2),
  price_2coin numeric(10,2),
  price_3coin numeric(10,2),

  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Multiple images per product (gallery)
create table if not exists product_images (
  id uuid primary key default uuid_generate_v4(),
  product_id uuid references products(id) on delete cascade,
  image_url text not null,
  sort_order int not null default 0,
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- DISCOUNTS  (percentage or fixed amount, schedulable, toggleable)
-- Applies to a single product OR an entire category, and to a
-- specific price field (e.g. only the 60-minute tier) or "all".
-- ------------------------------------------------------------
create table if not exists discounts (
  id uuid primary key default uuid_generate_v4(),
  name text not null,
  product_id uuid references products(id) on delete cascade,
  category_id uuid references categories(id) on delete cascade,
  target_field text not null default 'all'
    check (target_field in ('all','price','price_30min','price_60min','price_1coin','price_2coin','price_3coin')),
  discount_type text not null check (discount_type in ('percentage','fixed')),
  amount numeric(10,2) not null,      -- e.g. 20 (%) or 5 (SAR)
  starts_at timestamptz,
  ends_at timestamptz,
  is_enabled boolean not null default true,
  created_at timestamptz default now(),
  check (product_id is not null or category_id is not null)
);

-- ------------------------------------------------------------
-- ADMIN USERS  (Supabase Auth handles credentials; this maps
-- an auth user to admin role so RLS can check it)
-- ------------------------------------------------------------
create table if not exists admin_users (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  role text not null default 'admin',
  created_at timestamptz default now()
);

-- ------------------------------------------------------------
-- CHANGE LOG (powers Undo/Redo + audit trail in the dashboard)
-- ------------------------------------------------------------
create table if not exists change_log (
  id uuid primary key default uuid_generate_v4(),
  table_name text not null,
  row_id uuid,
  action text not null check (action in ('insert','update','delete')),
  before jsonb,
  after jsonb,
  admin_id uuid references admin_users(id),
  created_at timestamptz default now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- Public (anon) can only READ visible/enabled data.
-- Writes require an authenticated admin_users row.
-- ============================================================
alter table site_settings enable row level security;
alter table categories enable row level security;
alter table products enable row level security;
alter table product_images enable row level security;
alter table discounts enable row level security;
alter table admin_users enable row level security;
alter table change_log enable row level security;

create or replace function is_admin() returns boolean as $$
  select exists (select 1 from admin_users where id = auth.uid());
$$ language sql security definer stable;

-- Public read policies
create policy "public read settings" on site_settings for select using (true);
create policy "public read categories" on categories for select using (is_visible = true);
create policy "public read products" on products for select using (is_visible = true);
create policy "public read product_images" on product_images for select using (true);
create policy "public read discounts" on discounts for select using (is_enabled = true);

-- Admin full access
create policy "admin all settings" on site_settings for all using (is_admin()) with check (is_admin());
create policy "admin all categories" on categories for all using (is_admin()) with check (is_admin());
create policy "admin all products" on products for all using (is_admin()) with check (is_admin());
create policy "admin all product_images" on product_images for all using (is_admin()) with check (is_admin());
create policy "admin all discounts" on discounts for all using (is_admin()) with check (is_admin());
create policy "admin read admin_users" on admin_users for select using (is_admin());
create policy "admin all change_log" on change_log for all using (is_admin()) with check (is_admin());

-- ============================================================
-- STORAGE BUCKET for images (run once)
-- ============================================================
insert into storage.buckets (id, name, public)
values ('site-images', 'site-images', true)
on conflict (id) do nothing;

create policy "public read images" on storage.objects
  for select using (bucket_id = 'site-images');

create policy "admin upload images" on storage.objects
  for insert with check (bucket_id = 'site-images' and is_admin());

create policy "admin update images" on storage.objects
  for update using (bucket_id = 'site-images' and is_admin());

create policy "admin delete images" on storage.objects
  for delete using (bucket_id = 'site-images' and is_admin());

-- ============================================================
-- SEED DATA — matches the original design exactly
-- (all editable afterwards from the admin dashboard)
-- ============================================================
insert into categories (name, slug, pricing_mode, panel, sort_order) values
  ('مجموعة الألعاب بالوقت', 'time-games', 'time', 'left', 1),
  ('مجموعة الألعاب بالعملة', 'coin-games', 'coin', 'right', 2),
  ('قسم المشروبات', 'drinks', 'simple', 'bottom_left', 3),
  ('قسم التسالي', 'snacks', 'simple', 'bottom_right', 4)
on conflict (slug) do nothing;

do $$
declare
  time_cat uuid; coin_cat uuid; drinks_cat uuid; snacks_cat uuid;
begin
  select id into time_cat from categories where slug = 'time-games';
  select id into coin_cat from categories where slug = 'coin-games';
  select id into drinks_cat from categories where slug = 'drinks';
  select id into snacks_cat from categories where slug = 'snacks';

  insert into products (category_id, name, price_30min, price_60min, sort_order) values
    (time_cat, 'محاكي السيارات', 25, 40, 1),
    (time_cat, 'ألعاب الكمبيوتر', 20, 35, 2),
    (time_cat, 'ألعاب السوني', 20, 35, 3),
    (time_cat, 'ألعاب البلياردو', 20, 35, 4);

  insert into products (category_id, name, price_1coin, price_2coin, price_3coin, sort_order) values
    (coin_cat, 'هوكي', 10, 18, 20, 1),
    (coin_cat, 'بوكستق', 10, 18, 20, 2),
    (coin_cat, 'سلة', 10, 18, 20, 3);

  insert into products (category_id, name, price, sort_order) values
    (drinks_cat, 'بيبسي', 3, 1),
    (drinks_cat, 'ديو', 3, 2),
    (drinks_cat, 'كود رد', 4, 3),
    (drinks_cat, 'مويه', 1, 4),
    (drinks_cat, 'كوكا كولا', 3, 5),
    (drinks_cat, 'سفن أب', 3, 6),
    (snacks_cat, 'شبس', 4, 1),
    (snacks_cat, 'كيك', 3, 2),
    (snacks_cat, 'شيتوسب', 3, 3),
    (snacks_cat, 'مكسرات', 1, 4),
    (snacks_cat, 'فول سوداني', 1, 5),
    (snacks_cat, 'بسكوت', 2, 6);
end $$;
