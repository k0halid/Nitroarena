export type PricingMode = 'time' | 'coin' | 'simple';
export type Panel = 'left' | 'right' | 'bottom_left' | 'bottom_right';
export type DiscountType = 'percentage' | 'fixed';
export type TargetField =
  | 'all' | 'price' | 'price_30min' | 'price_60min'
  | 'price_1coin' | 'price_2coin' | 'price_3coin';

export interface SiteSettings {
  id: number;
  site_title: string;
  logo_url: string | null;
  hero_frame_url: string | null;
  background_url: string | null;
  website_label: string | null;
  snapchat_handle: string | null;
  tiktok_handle: string | null;
  countdown_target: string | null;
  countdown_label: string | null;
  dark_mode: boolean;
}

export interface Category {
  id: string;
  name: string;
  slug: string;
  icon: string | null;
  pricing_mode: PricingMode;
  panel: Panel;
  sort_order: number;
  is_visible: boolean;
}

export interface Product {
  id: string;
  category_id: string;
  name: string;
  description: string | null;
  cover_image_url: string | null;
  is_available: boolean;
  is_visible: boolean;
  sort_order: number;
  price: number | null;
  price_30min: number | null;
  price_60min: number | null;
  price_1coin: number | null;
  price_2coin: number | null;
  price_3coin: number | null;
  product_images?: { id: string; image_url: string; sort_order: number }[];
}

export interface Discount {
  id: string;
  name: string;
  product_id: string | null;
  category_id: string | null;
  target_field: TargetField;
  discount_type: DiscountType;
  amount: number;
  starts_at: string | null;
  ends_at: string | null;
  is_enabled: boolean;
}
