'use client';

import { useState } from 'react';
import { Category, Product } from '@/lib/types';
import { supabase } from '@/lib/supabase/client';
import { logChange } from '@/lib/changeLog';
import ImageUploader from './ImageUploader';
import { toast } from 'sonner';

export default function ProductForm({
  categories,
  product,
  onDone,
}: {
  categories: Category[];
  product: Product | null;
  onDone: () => void;
}) {
  const [form, setForm] = useState<any>(
    product ?? {
      category_id: categories[0]?.id ?? '',
      name: '',
      cover_image_url: '',
      price: null,
      price_30min: null,
      price_60min: null,
      price_1coin: null,
      price_2coin: null,
      price_3coin: null,
      is_available: true,
    }
  );
  const [gallery, setGallery] = useState<{ id?: string; image_url: string }[]>(
    product?.product_images?.map((g) => ({ id: g.id, image_url: g.image_url })) ?? []
  );
  const [saving, setSaving] = useState(false);

  const category = categories.find((c) => c.id === form.category_id);
  const mode = category?.pricing_mode ?? 'simple';

  function setField(k: string, v: any) {
    setForm((f: any) => ({ ...f, [k]: v }));
  }

  async function save() {
    if (!form.name.trim()) return toast.error('اسم المنتج مطلوب');
    if (!form.category_id) return toast.error('اختر القسم');
    setSaving(true);
    try {
      let productId = product?.id;
      if (product) {
        const { error } = await supabase.from('products').update(form).eq('id', product.id);
        if (error) throw error;
        await logChange('products', product.id, 'update', product, form);
      } else {
        const { data, error } = await supabase.from('products').insert(form).select().single();
        if (error) throw error;
        productId = data.id;
        await logChange('products', data.id, 'insert', null, data);
      }

      // Sync gallery images: remove old ones not present, insert new ones.
      if (productId) {
        const existingIds = product?.product_images?.map((g) => g.id) ?? [];
        const keptIds = gallery.filter((g) => g.id).map((g) => g.id);
        const removed = existingIds.filter((id) => !keptIds.includes(id));
        if (removed.length) await supabase.from('product_images').delete().in('id', removed as string[]);
        const toInsert = gallery.filter((g) => !g.id);
        if (toInsert.length) {
          await supabase.from('product_images').insert(
            toInsert.map((g, i) => ({ product_id: productId, image_url: g.image_url, sort_order: i }))
          );
        }
      }

      toast.success('تم الحفظ');
      onDone();
    } catch (err: any) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="bg-bg-panel border border-white/10 rounded-2xl p-5 flex flex-col gap-4">
      <h2 className="font-bold">{product ? 'تعديل منتج' : 'إضافة منتج جديد'}</h2>

      <select
        value={form.category_id}
        onChange={(e) => setField('category_id', e.target.value)}
        className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
      >
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <input
        placeholder="اسم المنتج"
        value={form.name}
        onChange={(e) => setField('name', e.target.value)}
        className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
      />

      <ImageUploader
        label="الصورة الرئيسية"
        currentUrl={form.cover_image_url}
        onUploaded={(url) => setField('cover_image_url', url)}
        folder="products"
      />

      {mode === 'simple' && (
        <input
          type="number"
          placeholder="السعر (ريال)"
          value={form.price ?? ''}
          onChange={(e) => setField('price', e.target.value ? Number(e.target.value) : null)}
          className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
        />
      )}

      {mode === 'time' && (
        <div className="grid grid-cols-2 gap-3">
          <input
            type="number"
            placeholder="سعر 30 دقيقة"
            value={form.price_30min ?? ''}
            onChange={(e) => setField('price_30min', e.target.value ? Number(e.target.value) : null)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="سعر 60 دقيقة"
            value={form.price_60min ?? ''}
            onChange={(e) => setField('price_60min', e.target.value ? Number(e.target.value) : null)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          />
        </div>
      )}

      {mode === 'coin' && (
        <div className="grid grid-cols-3 gap-3">
          <input
            type="number"
            placeholder="عملة واحدة"
            value={form.price_1coin ?? ''}
            onChange={(e) => setField('price_1coin', e.target.value ? Number(e.target.value) : null)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="عملتين"
            value={form.price_2coin ?? ''}
            onChange={(e) => setField('price_2coin', e.target.value ? Number(e.target.value) : null)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          />
          <input
            type="number"
            placeholder="3 عملات"
            value={form.price_3coin ?? ''}
            onChange={(e) => setField('price_3coin', e.target.value ? Number(e.target.value) : null)}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          />
        </div>
      )}

      <label className="flex items-center gap-2 text-sm">
        <input
          type="checkbox"
          checked={form.is_available}
          onChange={(e) => setField('is_available', e.target.checked)}
        />
        متوفر حالياً
      </label>

      <div className="flex flex-col gap-2">
        <p className="text-sm text-white/70">صور إضافية (معرض الصور)</p>
        <div className="flex flex-wrap gap-3">
          {gallery.map((g, i) => (
            <div key={g.id ?? i} className="relative">
              <img src={g.image_url} className="w-16 h-16 rounded-lg object-cover border border-white/10" />
              <button
                onClick={() => setGallery(gallery.filter((_, idx) => idx !== i))}
                className="absolute -top-2 -right-2 bg-red-500 rounded-full w-5 h-5 text-xs"
              >
                ×
              </button>
            </div>
          ))}
        </div>
        <ImageUploader
          label="إضافة صورة للمعرض"
          onUploaded={(url) => url && setGallery([...gallery, { image_url: url }])}
          folder="products/gallery"
        />
      </div>

      <div className="flex gap-2">
        <button
          onClick={save}
          disabled={saving}
          className="bg-neon-blue text-black font-bold rounded-lg px-4 py-2 text-sm disabled:opacity-50"
        >
          {saving ? '...جاري الحفظ' : 'حفظ'}
        </button>
        <button onClick={onDone} className="bg-white/10 rounded-lg px-4 py-2 text-sm">
          إلغاء
        </button>
      </div>
    </div>
  );
}
