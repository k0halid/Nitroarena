import { Discount, Product, TargetField } from './types';

export interface PriceResult {
  original: number;
  final: number;
  hasDiscount: boolean;
  discountLabel?: string;
}

/**
 * Finds the best-matching active discount for a given product + price field,
 * and returns the original vs. final price. A discount is "active" only if
 * is_enabled = true AND (no schedule OR now is within starts_at..ends_at).
 */
export function computePrice(
  product: Product,
  field: TargetField,
  discounts: Discount[],
  now: Date = new Date()
): PriceResult {
  const original = (product as any)[field] as number | null;
  if (original == null) return { original: 0, final: 0, hasDiscount: false };

  const active = discounts.filter((d) => {
    if (!d.is_enabled) return false;
    if (d.product_id && d.product_id !== product.id) return false;
    if (d.category_id && d.category_id !== product.category_id) return false;
    if (!d.product_id && !d.category_id) return false;
    if (d.target_field !== 'all' && d.target_field !== field) return false;
    if (d.starts_at && now < new Date(d.starts_at)) return false;
    if (d.ends_at && now > new Date(d.ends_at)) return false;
    return true;
  });

  // Product-specific discounts win over category-wide ones; then largest saving wins.
  active.sort((a, b) => {
    const aSpecific = a.product_id ? 1 : 0;
    const bSpecific = b.product_id ? 1 : 0;
    if (aSpecific !== bSpecific) return bSpecific - aSpecific;
    return savingFor(b, original) - savingFor(a, original);
  });

  const best = active[0];
  if (!best) return { original, final: original, hasDiscount: false };

  const final = Math.max(0, original - savingFor(best, original));
  return {
    original,
    final: Math.round(final * 100) / 100,
    hasDiscount: final < original,
    discountLabel: best.name,
  };
}

function savingFor(d: Discount, base: number): number {
  return d.discount_type === 'percentage' ? (base * d.amount) / 100 : d.amount;
}
