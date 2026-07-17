import { Category, Discount, Product } from '@/lib/types';
import { computePrice } from '@/lib/pricing';
import PriceBadge from './PriceBadge';
import Image from 'next/image';

export default function TimeGamesPanel({
  category,
  products,
  discounts,
}: {
  category: Category;
  products: Product[];
  discounts: Discount[];
}) {
  return (
    <div className="border-2 border-neon-pink rounded-2xl shadow-neon-pink bg-bg-panel/80 backdrop-blur-sm p-3">
      <div className="text-center mb-3">
        <span className="inline-block bg-neon-pink/20 border border-neon-pink text-neon-pink font-bold rounded-full px-4 py-1 text-sm">
          ⏱ {category.name}
        </span>
      </div>
      <div className="flex flex-col gap-3">
        {products.map((p) => {
          const p30 = computePrice(p, 'price_30min', discounts);
          const p60 = computePrice(p, 'price_60min', discounts);
          return (
            <div
              key={p.id}
              className={`flex items-center gap-3 bg-bg-card/70 rounded-xl border border-neon-pink/30 p-2 ${
                !p.is_available ? 'opacity-40 grayscale' : ''
              }`}
            >
              <div className="relative w-16 h-16 shrink-0 rounded-lg overflow-hidden bg-black/40">
                {p.cover_image_url && (
                  <Image src={p.cover_image_url} alt={p.name} fill className="object-cover" />
                )}
              </div>
              <span className="flex-1 font-bold text-sm">{p.name}</span>
              <PriceBadge label="30 دقيقة" price={p30} variant="pink" />
              <PriceBadge label="60 دقيقة" price={p60} variant="pink" />
            </div>
          );
        })}
      </div>
    </div>
  );
}
