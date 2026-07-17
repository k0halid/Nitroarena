import { Category, Discount, Product } from '@/lib/types';
import { computePrice } from '@/lib/pricing';
import Image from 'next/image';

export default function SimpleItemsPanel({
  category,
  products,
  discounts,
  accent = 'gold',
}: {
  category: Category;
  products: Product[];
  discounts: Discount[];
  accent?: 'gold' | 'purple';
}) {
  const border = accent === 'gold' ? 'border-neon-gold shadow-neon-gold' : 'border-neon-purple';

  return (
    <div className={`border-2 rounded-2xl bg-bg-panel/80 backdrop-blur-sm p-3 ${border}`}>
      <div className="text-center mb-3">
        <span className="inline-block bg-white/10 border border-white/30 font-bold rounded-full px-4 py-1 text-sm">
          {category.name}
        </span>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-3">
        {products.map((p) => {
          const price = computePrice(p, 'price', discounts);
          return (
            <div
              key={p.id}
              className={`flex flex-col items-center gap-1 bg-bg-card/70 rounded-xl border border-white/10 p-2 ${
                !p.is_available ? 'opacity-40 grayscale' : ''
              }`}
            >
              <div className="relative w-14 h-14 rounded-lg overflow-hidden bg-black/40">
                {p.cover_image_url && (
                  <Image src={p.cover_image_url} alt={p.name} fill className="object-cover" />
                )}
              </div>
              <span className="text-xs font-bold text-center">{p.name}</span>
              <span className="flex items-center gap-1">
                {price.hasDiscount && (
                  <span className="price-strike text-white/50 text-[11px]">{price.original}</span>
                )}
                <span className="text-neon-gold font-extrabold text-sm">{price.final} ريال</span>
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
