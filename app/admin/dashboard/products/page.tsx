'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase/client';
import { logChange } from '@/lib/changeLog';
import { Category, Product } from '@/lib/types';
import ProductForm from '@/components/admin/ProductForm';
import { toast } from 'sonner';

export default function ProductsPage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [filterCat, setFilterCat] = useState<string>('all');
  const [editing, setEditing] = useState<Product | null | 'new'>(null);

  async function load() {
    const [{ data: cats }, { data: prods }] = await Promise.all([
      supabase.from('categories').select('*').order('sort_order'),
      supabase.from('products').select('*, product_images(*)').order('sort_order'),
    ]);
    setCategories((cats ?? []) as Category[]);
    setProducts((prods ?? []) as Product[]);
  }
  useEffect(() => {
    load();
  }, []);

  async function remove(p: Product) {
    if (!confirm(`حذف "${p.name}"؟`)) return;
    await supabase.from('products').delete().eq('id', p.id);
    await logChange('products', p.id, 'delete', p, null);
    toast.success('تم الحذف');
    load();
  }

  async function toggle(p: Product, field: 'is_available' | 'is_visible') {
    await supabase.from('products').update({ [field]: !p[field] }).eq('id', p.id);
    load();
  }

  async function move(p: Product, dir: -1 | 1) {
    const siblings = products.filter((x) => x.category_id === p.category_id);
    const idx = siblings.findIndex((x) => x.id === p.id);
    const swap = siblings[idx + dir];
    if (!swap) return;
    await supabase.from('products').update({ sort_order: swap.sort_order }).eq('id', p.id);
    await supabase.from('products').update({ sort_order: p.sort_order }).eq('id', swap.id);
    load();
  }

  const filtered = filterCat === 'all' ? products : products.filter((p) => p.category_id === filterCat);

  if (editing) {
    return (
      <div className="max-w-2xl">
        <ProductForm
          categories={categories}
          product={editing === 'new' ? null : editing}
          onDone={() => {
            setEditing(null);
            load();
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <h1 className="text-2xl font-extrabold">المنتجات</h1>
        <button
          onClick={() => setEditing('new')}
          className="bg-neon-pink text-white font-bold rounded-lg px-4 py-2 text-sm shadow-neon-pink"
        >
          + إضافة منتج
        </button>
      </div>

      <select
        value={filterCat}
        onChange={(e) => setFilterCat(e.target.value)}
        className="bg-bg-card border border-white/20 rounded-lg px-3 py-2 max-w-xs"
      >
        <option value="all">كل الأقسام</option>
        {categories.map((c) => (
          <option key={c.id} value={c.id}>{c.name}</option>
        ))}
      </select>

      <div className="flex flex-col gap-2">
        {filtered.map((p) => (
          <div
            key={p.id}
            className={`flex items-center gap-3 bg-bg-panel border border-white/10 rounded-xl px-4 py-3 flex-wrap ${
              !p.is_visible ? 'opacity-50' : ''
            }`}
          >
            <div className="flex flex-col">
              <button onClick={() => move(p, -1)} className="text-xs">▲</button>
              <button onClick={() => move(p, 1)} className="text-xs">▼</button>
            </div>
            {p.cover_image_url && (
              <img src={p.cover_image_url} className="w-12 h-12 rounded-lg object-cover" />
            )}
            <div className="flex-1 min-w-[120px]">
              <p className="font-bold">{p.name}</p>
              <p className="text-xs text-white/50">
                {categories.find((c) => c.id === p.category_id)?.name}
              </p>
            </div>
            <button onClick={() => toggle(p, 'is_available')} className="text-sm">
              {p.is_available ? '✅ متوفر' : '⛔ غير متوفر'}
            </button>
            <button onClick={() => toggle(p, 'is_visible')} className="text-sm">
              {p.is_visible ? '👁 ظاهر' : '🚫 مخفي'}
            </button>
            <button onClick={() => setEditing(p)} className="text-sm text-neon-blue">تعديل</button>
            <button onClick={() => remove(p)} className="text-sm text-red-400">حذف</button>
          </div>
        ))}
        {filtered.length === 0 && <p className="text-white/50">لا توجد منتجات في هذا القسم بعد.</p>}
      </div>
    </div>
  );
}
