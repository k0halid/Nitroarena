'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { logChange } from '@/lib/changeLog';
import { Category, Discount, Product } from '@/lib/types';
import { computePrice } from '@/lib/pricing';
import { toast } from 'sonner';

const emptyForm = {
  name: '',
  scope: 'product' as 'product' | 'category',
  product_id: '',
  category_id: '',
  target_field: 'all',
  discount_type: 'percentage' as 'percentage' | 'fixed',
  amount: 10,
  starts_at: '',
  ends_at: '',
};

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [form, setForm] = useState<any>(emptyForm);

  async function load() {
    const [{ data: d }, { data: p }, { data: c }] = await Promise.all([
      supabase.from('discounts').select('*').order('created_at', { ascending: false }),
      supabase.from('products').select('*'),
      supabase.from('categories').select('*'),
    ]);
    setDiscounts((d ?? []) as Discount[]);
    setProducts((p ?? []) as Product[]);
    setCategories((c ?? []) as Category[]);
  }
  useEffect(() => {
    load();
  }, []);

  async function save() {
    if (!form.name.trim()) return toast.error('اسم الخصم مطلوب');
    if (form.scope === 'product' && !form.product_id) return toast.error('اختر المنتج');
    if (form.scope === 'category' && !form.category_id) return toast.error('اختر القسم');

    const payload = {
      name: form.name,
      product_id: form.scope === 'product' ? form.product_id : null,
      category_id: form.scope === 'category' ? form.category_id : null,
      target_field: form.target_field,
      discount_type: form.discount_type,
      amount: Number(form.amount),
      starts_at: form.starts_at || null,
      ends_at: form.ends_at || null,
      is_enabled: true,
    };
    const { data, error } = await supabase.from('discounts').insert(payload).select().single();
    if (error) return toast.error(error.message);
    await logChange('discounts', data.id, 'insert', null, data);
    toast.success('تم إنشاء الخصم');
    setForm(emptyForm);
    load();
  }

  async function toggleEnabled(d: Discount) {
    await supabase.from('discounts').update({ is_enabled: !d.is_enabled }).eq('id', d.id);
    load();
  }

  async function remove(d: Discount) {
    if (!confirm(`حذف خصم "${d.name}"؟`)) return;
    await supabase.from('discounts').delete().eq('id', d.id);
    await logChange('discounts', d.id, 'delete', d, null);
    load();
  }

  function targetName(d: Discount) {
    if (d.product_id) return products.find((p) => p.id === d.product_id)?.name ?? '—';
    if (d.category_id) return `كل قسم: ${categories.find((c) => c.id === d.category_id)?.name ?? '—'}`;
    return '—';
  }

  function previewPrice(d: Discount) {
    const product = d.product_id
      ? products.find((p) => p.id === d.product_id)
      : products.find((p) => p.category_id === d.category_id);
    if (!product) return null;
    const field = d.target_field === 'all' ? (product.price != null ? 'price' : product.price_30min != null ? 'price_30min' : 'price_1coin') : d.target_field;
    return computePrice(product, field as any, [d]);
  }

  return (
    <div className="flex flex-col gap-6 max-w-3xl">
      <h1 className="text-2xl font-extrabold">الخصومات</h1>

      <div className="bg-bg-panel border border-white/10 rounded-2xl p-5 flex flex-col gap-3">
        <h2 className="font-bold">إنشاء خصم جديد</h2>
        <input
          placeholder="اسم الخصم (مثال: عرض نهاية الأسبوع)"
          value={form.name}
          onChange={(e) => setForm({ ...form, name: e.target.value })}
          className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
        />

        <div className="flex gap-3">
          <label className="flex items-center gap-1 text-sm">
            <input type="radio" checked={form.scope === 'product'} onChange={() => setForm({ ...form, scope: 'product' })} />
            منتج محدد
          </label>
          <label className="flex items-center gap-1 text-sm">
            <input type="radio" checked={form.scope === 'category'} onChange={() => setForm({ ...form, scope: 'category' })} />
            قسم كامل
          </label>
        </div>

        {form.scope === 'product' ? (
          <select
            value={form.product_id}
            onChange={(e) => setForm({ ...form, product_id: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          >
            <option value="">اختر المنتج</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </select>
        ) : (
          <select
            value={form.category_id}
            onChange={(e) => setForm({ ...form, category_id: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
          >
            <option value="">اختر القسم</option>
            {categories.map((c) => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>
        )}

        <select
          value={form.target_field}
          onChange={(e) => setForm({ ...form, target_field: e.target.value })}
          className="bg-bg-card border border-white/20 rounded-lg px-3 py-2"
        >
          <option value="all">كل الأسعار</option>
          <option value="price">السعر العادي</option>
          <option value="price_30min">سعر 30 دقيقة فقط</option>
          <option value="price_60min">سعر 60 دقيقة فقط</option>
          <option value="price_1coin">سعر عملة واحدة فقط</option>
          <option value="price_2coin">سعر عملتين فقط</option>
          <option value="price_3coin">سعر 3 عملات فقط</option>
        </select>

        <div className="flex gap-3">
          <select
            value={form.discount_type}
            onChange={(e) => setForm({ ...form, discount_type: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 flex-1"
          >
            <option value="percentage">نسبة مئوية %</option>
            <option value="fixed">مبلغ ثابت (ريال)</option>
          </select>
          <input
            type="number"
            value={form.amount}
            onChange={(e) => setForm({ ...form, amount: e.target.value })}
            className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 flex-1"
          />
        </div>

        <div className="flex gap-3">
          <div className="flex-1">
            <label className="text-xs text-white/60">تاريخ البداية (اختياري)</label>
            <input
              type="datetime-local"
              value={form.starts_at}
              onChange={(e) => setForm({ ...form, starts_at: e.target.value })}
              className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2"
            />
          </div>
          <div className="flex-1">
            <label className="text-xs text-white/60">تاريخ النهاية (اختياري)</label>
            <input
              type="datetime-local"
              value={form.ends_at}
              onChange={(e) => setForm({ ...form, ends_at: e.target.value })}
              className="w-full bg-bg-card border border-white/20 rounded-lg px-3 py-2"
            />
          </div>
        </div>

        <button onClick={save} className="bg-neon-pink text-white font-bold rounded-lg px-4 py-2 text-sm shadow-neon-pink">
          إنشاء الخصم
        </button>
      </div>

      <div className="flex flex-col gap-2">
        {discounts.map((d) => {
          const preview = previewPrice(d);
          return (
            <div key={d.id} className={`bg-bg-panel border border-white/10 rounded-xl px-4 py-3 ${!d.is_enabled ? 'opacity-50' : ''}`}>
              <div className="flex items-center justify-between flex-wrap gap-2">
                <div>
                  <p className="font-bold">{d.name}</p>
                  <p className="text-xs text-white/50">
                    {targetName(d)} · {d.discount_type === 'percentage' ? `${d.amount}%` : `${d.amount} ريال`}
                    {d.starts_at && ` · من ${new Date(d.starts_at).toLocaleDateString('ar')}`}
                    {d.ends_at && ` إلى ${new Date(d.ends_at).toLocaleDateString('ar')}`}
                  </p>
                  {preview && (
                    <p className="text-xs mt-1">
                      معاينة: <span className="line-through text-white/50">{preview.original} ريال</span>{' '}
                      <span className="text-neon-gold font-bold">{preview.final} ريال</span>
                    </p>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button onClick={() => toggleEnabled(d)} className="text-sm">
                    {d.is_enabled ? '✅ مفعّل' : '⛔ معطّل'}
                  </button>
                  <button onClick={() => remove(d)} className="text-sm text-red-400">حذف</button>
                </div>
              </div>
            </div>
          );
        })}
        {discounts.length === 0 && <p className="text-white/50">لا توجد خصومات بعد.</p>}
      </div>
    </div>
  );
}
