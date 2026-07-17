import { PriceResult } from '@/lib/pricing';

export default function PriceBadge({
  label,
  price,
  variant = 'pink',
}: {
  label: string;
  price: PriceResult;
  variant?: 'pink' | 'blue';
}) {
  const ring = variant === 'pink' ? 'border-neon-pink shadow-neon-pink' : 'border-neon-blue shadow-neon-blue';

  return (
    <div className="flex flex-col items-center gap-0.5">
      <span className="text-xs text-white/70">{label}</span>
      <div className={`rounded-full border-2 bg-bg-card px-3 py-1 flex flex-col items-center ${ring}`}>
        {price.hasDiscount && (
          <span className="text-[11px] price-strike text-white/60 leading-none">
            {price.original} ريال
          </span>
        )}
        <span className="text-lg font-extrabold text-neon-gold leading-tight">
          {price.final} <span className="text-xs">ريال</span>
        </span>
      </div>
    </div>
  );
}
