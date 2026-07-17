import { supabaseServer } from '@/lib/supabase/server';
import { Category, Discount, Product, SiteSettings } from '@/lib/types';
import TimeGamesPanel from '@/components/TimeGamesPanel';
import CoinGamesPanel from '@/components/CoinGamesPanel';
import SimpleItemsPanel from '@/components/SimpleItemsPanel';
import CountdownTimer from '@/components/CountdownTimer';
import Image from 'next/image';

export const revalidate = 30; // ISR: refresh storefront every 30s so admin edits show up fast

export default async function HomePage() {
  const supabase = supabaseServer();

  const [{ data: settings }, { data: categories }, { data: products }, { data: discounts }] =
    await Promise.all([
      supabase.from('site_settings').select('*').single(),
      supabase.from('categories').select('*').eq('is_visible', true).order('sort_order'),
      supabase.from('products').select('*').eq('is_visible', true).order('sort_order'),
      supabase.from('discounts').select('*').eq('is_enabled', true),
    ]);

  const s = (settings ?? {}) as SiteSettings;
  const cats = (categories ?? []) as Category[];
  const prods = (products ?? []) as Product[];
  const disc = (discounts ?? []) as Discount[];

  const byPanel = (panel: Category['panel']) => cats.filter((c) => c.panel === panel);
  const productsFor = (categoryId: string) => prods.filter((p) => p.category_id === categoryId);

  return (
    <main className="relative min-h-screen overflow-hidden">
      {s.background_url && (
        <Image
          src={s.background_url}
          alt=""
          fill
          className="object-cover -z-10 opacity-70"
          priority
        />
      )}
      <div className="absolute inset-0 -z-10 bg-radial-fade" />

      <div className="max-w-[1600px] mx-auto px-4 py-8 grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* LEFT: time-based games */}
        <div className="flex flex-col gap-6">
          {byPanel('left').map((c) => (
            <TimeGamesPanel key={c.id} category={c} products={productsFor(c.id)} discounts={disc} />
          ))}
        </div>

        {/* CENTER: hero / logo / socials / countdown */}
        <div className="flex flex-col items-center gap-6">
          <div className="relative w-full aspect-square max-w-[420px] neon-octagon-border rounded-3xl">
            <div className="neon-octagon w-full h-full bg-bg-panel flex items-center justify-center overflow-hidden">
              {s.hero_frame_url ? (
                <Image src={s.hero_frame_url} alt={s.site_title} fill className="object-contain p-6" />
              ) : (
                <span className="text-white/30 text-sm">شعار الصالة</span>
              )}
            </div>
          </div>

          <CountdownTimer target={s.countdown_target} label={s.countdown_label} />

          <div className="w-full flex flex-col gap-2 max-w-md">
            <div className="flex items-center gap-2 bg-bg-card border border-neon-blue/50 rounded-full px-4 py-2">
              <span>🌐</span>
              <span className="text-sm">{s.website_label ?? 'www.'}</span>
            </div>
            <div className="flex gap-2">
              <div className="flex-1 flex items-center gap-2 bg-bg-card border border-neon-gold/50 rounded-full px-4 py-2">
                <span>👻</span>
                <span className="text-sm">{s.snapchat_handle ?? '.......'}</span>
              </div>
              <div className="flex-1 flex items-center gap-2 bg-bg-card border border-white/30 rounded-full px-4 py-2">
                <span>🎵</span>
                <span className="text-sm">{s.tiktok_handle ?? '.......'}</span>
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT: coin-based games */}
        <div className="flex flex-col gap-6">
          {byPanel('right').map((c) => (
            <CoinGamesPanel key={c.id} category={c} products={productsFor(c.id)} discounts={disc} />
          ))}
        </div>

        {/* BOTTOM LEFT: drinks */}
        <div className="lg:col-span-1">
          {byPanel('bottom_left').map((c) => (
            <SimpleItemsPanel key={c.id} category={c} products={productsFor(c.id)} discounts={disc} accent="gold" />
          ))}
        </div>

        <div className="hidden lg:block" />

        {/* BOTTOM RIGHT: snacks */}
        <div className="lg:col-span-1">
          {byPanel('bottom_right').map((c) => (
            <SimpleItemsPanel key={c.id} category={c} products={productsFor(c.id)} discounts={disc} accent="purple" />
          ))}
        </div>
      </div>
    </main>
  );
}
