import { Category, Discount, Product } from '@/lib/types';
import { computePrice } from '@/lib/pricing';
import Image from 'next/image';

export default function CoinGamesPanel({
  category,
  products,
  discounts,
}: {
  category: Category;
  products: Product[];
  discounts: Discount[];
}) {
  const tiers: { field: 'price_1coin' | 'price_2coin' | 'price_3coin'; label: string }[] = [
    { field: 'price_1coin', label: 'عملة واحدة' },
    { field: 'price_2coin', label: 'عملتين' },
    { field: 'price_3coin', label: '3 عملات' },
  ];

  return (
    <div className="border-2 border-neon-blue rounded-2xl shadow-neon-blue bg-bg-panel/80 backdrop-blur-sm p-3">
      <div className="text-center mb-3">
        <span className="inline-block bg-neon-blue/20 border border-neon-blue text-neon-blue font-bold rounded-full px-4 py-1 text-sm">
          🪙 {category.name}
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {products.map((p) => (
          <div
            key={p.id}
            className={`flex items-center gap-3 bg-bg-card/70 rounded-xl border border-neon-blue/30 p-2 ${
              !p.is_available ? 'opacity-40 grayscale' : ''
            }`}
          >
            <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-black/40">
              {p.cover_image_url && (
                <Image src={p.cover_image_url} alt={p.name} fill className="object-cover" />
              )}
            </div>
            <span className="w-16 shrink-0 font-bold text-sm">{p.name}</span>
            <div className="flex-1 flex flex-col gap-1">
              {tiers.map((t) => {
                const price = computePrice(p, t.field, discounts);
                return (
                  <div key={t.field} className="flex items-center justify-between text-sm bg-black/30 rounded px-2 py-0.5">
                    <span className="text-white/70">{t.label}</span>
                    <span className="flex items-center gap-1">
                      {price.hasDiscount && (
                        <span className="price-strike text-white/50 text-xs">{price.original}</span>
                      )}
                      <span className="text-neon-gold font-bold">{price.final} ريال</span>
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
